import { EmailMessage } from 'cloudflare:email';
import { DurableObject } from 'cloudflare:workers';
import { valid } from './validate.js';

const origin='https://enunpunto.com';
const reply=status=>new Response(null,{status,headers:{
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
  'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
  ...(status===405?{Allow:'POST'}:{})
}});

// One short-lived counter per hashed IP or submission. No names or message bodies.
export class Gate extends DurableObject {
  async allow(max,ttl) {
    const storage=this.ctx.storage;
    const accepted=await storage.transaction(async tx=>{
      const now=Date.now();
      const old=await tx.get('window');
      const state=old?.end>now?old:{count:0,end:now+ttl};
      if(state.count>=max)return false;
      state.count++;
      await tx.put('window',state);
      return true;
    });
    if(accepted)await storage.setAlarm(Date.now()+ttl);
    return accepted;
  }
  async alarm(){await this.ctx.storage.deleteAll()}
}

async function gate(env,key,max,ttl){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
  return env.LIMIT.getByName(btoa(String.fromCharCode(...new Uint8Array(hash)))).allow(max,ttl);
}
async function handle(req,env,ctx){
  if(new URL(req.url).origin!==origin || new URL(req.url).pathname!=='/api/contact')return reply(404);
  if(req.method!=='POST')return reply(405);
  if(req.headers.get('Origin')!==origin)return reply(403);
  if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(req.headers.get('Content-Type')))return reply(415);
  const length=Number(req.headers.get('Content-Length'));
  if(!length||length>12288||req.headers.has('Content-Encoding'))return reply(413);
  const ip=req.headers.get('CF-Connecting-IP');
  const data=await req.json().catch(()=>null);
  if(data?.event){
    const {event,lang,project}=data;
    if(Object.keys(data).length!==3 || !['view','start','error','email','whatsapp','call'].includes(event)
      || !['es','en','de','ru'].includes(lang) || typeof project!=='string' || !/^[1-7]$/.test(project))return reply(400);
    if(!ip || !await gate(env,'metrics:'+ip,40,60000))return reply(429);
    await env.DB.prepare("INSERT INTO metrics VALUES(date('now'),?,?,?,1) ON CONFLICT DO UPDATE SET total=total+1")
      .bind(lang,project,event).run();
    return reply(204);
  }
  if(!ip || !await gate(env,'ip:'+ip,10,60000))return reply(429);
  if(!valid(data))return reply(400);
  if(!env.TURNSTILE_SECRET)return reply(503);
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
    method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:data.token,remoteip:ip}),
    signal:AbortSignal.timeout(8000)
  });
  if(!check.ok)return reply(503);
  const verdict=await check.json();
  if(!verdict.success||verdict.hostname!=='enunpunto.com'||verdict.action!=='contact')return reply(403);
  const {name,email,project,message,phone='',callback=false,lang='es'}=data;
  const id=crypto.randomUUID();
  const key=JSON.stringify([email.toLowerCase(),project,message.trim(),phone.replace(/\D/g,''),callback]);
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
  const fingerprint=btoa(String.fromCharCode(...new Uint8Array(digest)));
  // One atomic statement reserves the duplicate window only on successful storage.
  const saved=await env.DB.prepare(`INSERT INTO inquiries
    (id,name,email,phone,callback,lang,project,message,consent_version,fingerprint)
    SELECT ?,?,?,?,?,?,?,?,'2026-12-17',? WHERE NOT EXISTS
    (SELECT 1 FROM inquiries WHERE fingerprint=? AND created>unixepoch()-600) RETURNING id`)
    .bind(id,name,email,phone,Number(callback),lang,project,message,fingerprint,fingerprint).first();
  if(!saved)return reply(409);
  if(ctx)ctx.waitUntil(deliver(env,id));
  else await deliver(env,id);
  return reply(202);
}

async function deliver(env,id){
  const {results}=await env.DB.prepare("SELECT recipient FROM deliveries WHERE id=? AND state='pending'").bind(id).all();
  await Promise.all(results.map(({recipient})=>sendOne(env,id,recipient)));
}

async function sendOne(env,id,to){
  const claim=await env.DB.prepare(`UPDATE deliveries SET state='sending',attempts=attempts+1,updated=unixepoch()
    WHERE id=? AND recipient=? AND state='pending' AND due<=unixepoch() RETURNING attempts`).bind(id,to).first();
  if(!claim)return;
  const {name,email,project,message,phone,callback,lang}=await env.DB.prepare('SELECT * FROM inquiries WHERE id=?').bind(id).first();
  const topics=['WiFi','Automatización','Negocio','Cuidado residencial','Adultos mayores','Mantenimiento','Otro'];
  const body=[name,email,topics[Number(project)-1],'Idioma: '+lang,phone,callback?'Solicita llamada':'',message].filter(Boolean).join('\n\n');
  const encoded=btoa(String.fromCharCode(...new TextEncoder().encode(body))).match(/.{1,76}/g).join('\r\n');
  const from='contacto@enunpunto.com';
  const raw=['From: ENUNPUNTO <'+from+'>','To: '+to,'Reply-To: '+email,'Subject: Consulta ENUNPUNTO',
    'Date: '+new Date().toUTCString(),'Message-ID: <'+id+'-'+to.split('@')[0]+'@enunpunto.com>',
    'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encoded,''].join('\r\n');
  try{
    await env.MAIL.send(new EmailMessage(from,to,raw));
  }catch{
    await env.DB.prepare(`UPDATE deliveries SET state=?,error='mail_failed',updated=unixepoch(),
      due=unixepoch()+? WHERE id=? AND recipient=? AND state='sending'`)
      .bind(claim.attempts>=5?'failed':'pending',300*4**(claim.attempts-1),id,to).run();
    return;
  }
  await env.DB.prepare("UPDATE deliveries SET state='sent',error=NULL,updated=unixepoch() WHERE id=? AND recipient=? AND state='sending'").bind(id,to).run();
}
export default {
  async fetch(req,env,ctx){try{return await handle(req,env,ctx)}catch{return reply(503)}},
  async scheduled(controller,env){
    // An interrupted send may already be accepted. Flag for review instead of resending blindly.
    await env.DB.prepare("UPDATE deliveries SET state='uncertain',error='interrupted' WHERE state='sending' AND updated<unixepoch()-900").run();
    const {results}=await env.DB.prepare("SELECT id,recipient FROM deliveries WHERE state='pending' AND due<=unixepoch() ORDER BY due LIMIT 10").all();
    await Promise.all(results.map(({id,recipient})=>sendOne(env,id,recipient)));
  }
};
