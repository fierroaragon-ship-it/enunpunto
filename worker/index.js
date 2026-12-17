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
async function handle(req,env){
  if(new URL(req.url).origin!==origin || new URL(req.url).pathname!=='/api/contact')return reply(404);
  if(req.method!=='POST')return reply(405);
  if(req.headers.get('Origin')!==origin)return reply(403);
  if(!/^application\/json(?:;\s*charset=utf-8)?$/i.test(req.headers.get('Content-Type')))return reply(415);
  const length=Number(req.headers.get('Content-Length'));
  if(!length||length>12288||req.headers.has('Content-Encoding'))return reply(413);
  const ip=req.headers.get('CF-Connecting-IP');
  if(!ip || !await gate(env,'ip:'+ip,10,60000))return reply(429);
  const data=await req.json().catch(()=>null);
  if(!valid(data))return reply(400);
  if(!env.TURNSTILE_SECRET)return reply(503);
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
    method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:data.token,remoteip:ip}),
    signal:AbortSignal.timeout(8000)
  });
  if(!check.ok)return reply(503);
  const verdict=await check.json();
  if(!verdict.success||verdict.hostname!=='enunpunto.com'||verdict.action!=='contact')return reply(403);
  const {name,email,project,message}=data;
  if(!await gate(env,JSON.stringify([email.trim().toLowerCase(),project,message.trim()]),1,600000))return reply(409);
  const topics=['WiFi','Automatización','Negocio','Cuidado residencial','Adultos mayores','Mantenimiento','Otro'];
  const body=[name,email,topics[Number(project)-1],message].filter(Boolean).join('\n\n');
  const encoded=btoa(String.fromCharCode(...new TextEncoder().encode(body))).match(/.{1,76}/g).join('\r\n');
  const from='contacto@enunpunto.com',to='fierroaragon@gmail.com';
  const raw=['From: ENUNPUNTO <'+from+'>','To: '+to,'Subject: Consulta ENUNPUNTO',
    'Date: '+new Date().toUTCString(),'Message-ID: <'+crypto.randomUUID()+'@enunpunto.com>',
    'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encoded,''].join('\r\n');
  await env.MAIL.send(new EmailMessage(from,to,raw));
  return reply(202);
}
const handler = {async fetch(req,env){try{return await handle(req,env)}catch{return reply(503)}}};
export default handler;
