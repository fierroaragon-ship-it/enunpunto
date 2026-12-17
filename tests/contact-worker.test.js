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
  const env={TURNSTILE_SECRET:'test',MAIL:{send:m=>sent.push(m)},LIMIT:{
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
  assert.equal(sent.length,1);
  assert.equal(sent[0].to,'fierroaragon@gmail.com');
  assert.match(sent[0].raw,/Content-Type: text\/plain/);
});
