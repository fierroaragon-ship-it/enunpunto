import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

function database(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../worker/schema.sql',import.meta.url),'utf8'));
  return {db,prepare(sql){
    const stmt=db.prepare(sql);
    const bind=(...values)=>({
      first:()=>stmt.get(...values),run:()=>stmt.run(...values),all:()=>({results:stmt.all(...values)})
    });
    return {...bind(),bind};
  }};
}
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// Replace Cloudflare-only classes inside this isolated Node test process.
const hooks=registerHooks({
  resolve(name,context,next){
    const mocks={
      'cloudflare:workers':'export class DurableObject { constructor(ctx){this.ctx=ctx} }',
      'cloudflare:email':'export class EmailMessage { constructor(from,to,raw){Object.assign(this,{from,to,raw})} }'
    };
    return mocks[name]?{url:'data:text/javascript,'+encodeURIComponent(mocks[name]),shortCircuit:true}:next(name,context);
  }
});
const {default:worker,Gate}=await import('../worker/index.js');
hooks.deregister();

test('La verificación, la reserva y el límite se aplican antes del envío',async t=>{
  const gates=new Map(),sent=[];
  const DB=database();
  const env={DB,TURNSTILE_SECRET:'test',MAIL:{send:m=>{
    assert.equal(DB.db.prepare('SELECT count(*) n FROM inquiries').get().n,1);
    sent.push(m);
    if(m.to==='fierroomar@gmail.com' && sent.length<=2)throw Error('offline');
  }},LIMIT:{
    getByName(key){
      if(!gates.has(key)){
        const data=new Map();
        gates.set(key,new Gate({storage:{
          transaction:cb=>cb({get:k=>data.get(k),put:(k,v)=>data.set(k,v)}),
          setAlarm:()=>{}
        }}));
      }
      return gates.get(key);
    }
  }};
  const origin='https://enunpunto.com';
  const request=()=>{
    const body=JSON.stringify({name:'Ana',email:'a@example.com',message:'Prueba',project:'1',token:'example',consent:true});
    return worker.fetch(new Request(origin+'/api/contact',{method:'POST',body,headers:{
      Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1','Content-Length':String(body.length)
    }}),env).then(r=>r.status);
  };
  const verdict={success:false,hostname:'enunpunto.com',action:'contact'};
  t.mock.method(globalThis,'fetch',async()=>Response.json(verdict));
  assert.equal(await request(),403);
  verdict.success=true;
  verdict.action='other';
  assert.equal(await request(),403);
  verdict.action='contact';
  assert.equal(await request(),202);
  for(let i=0;i<7;i++)assert.equal(await request(),409);
  assert.equal(await request(),429);
  const states=()=>DB.db.prepare('SELECT recipient,state,attempts,error FROM deliveries ORDER BY recipient').all()
    .map(row=>Object.values(row));
  assert.equal(sent.length,2);
  assert.deepEqual(states(),[['fierroaragon@gmail.com','sent',1,null],['fierroomar@gmail.com','pending',1,'mail_failed']]);
  DB.db.exec('UPDATE deliveries SET due=0');
  await Promise.all([worker.scheduled({},env),worker.scheduled({},env)]);
  assert.equal(sent.length,3);
  sent.sort((a,b)=>a.to.localeCompare(b.to));
  assert.deepEqual(states(),[['fierroaragon@gmail.com','sent',1,null],['fierroomar@gmail.com','sent',2,null]]);
  assert.equal(sent[2].to,'fierroomar@gmail.com');
  const mid=m=>m.raw.match(/Message-ID: (.+)/)[1];
  assert.notEqual(mid(sent[0]),mid(sent[1]));
  assert.equal(mid(sent[1]),mid(sent[2]));
  assert.equal(DB.db.prepare('SELECT submissions FROM funnel').get().submissions,1);
  assert.match(sent[0].raw,/Reply-To: a@example.com/);
  assert.equal(sent[0].to,'fierroaragon@gmail.com');
  assert.match(sent[0].raw,/Content-Type: text\/plain/);
});

test('Métricas sin datos de contacto y abandono estimado',async()=>{
  const DB=database();
  const env={DB,LIMIT:{getByName:()=>({allow:()=>true})}};
  const origin='https://enunpunto.com';
  async function record(event,extra={}){
    const body=JSON.stringify({lang:'ru',project:'5',event,...extra});
    return (await worker.fetch(new Request(origin+'/api/contact',{method:'POST',body,headers:{
      Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1','Content-Length':String(body.length)
    }}),env)).status;
  }
  assert.equal(await record('saved'),400);
  assert.equal(await record('start',{email:'a@example.com'}),400);
  for(const event of ['view','start','error','whatsapp'])assert.equal(await record(event),204);
  const row=DB.db.prepare('SELECT * FROM funnel').get();
  assert.equal(row.estimated_abandonments,1);
  assert.equal(row.whatsapp,1);
  assert.equal(row.errors,1);
});
