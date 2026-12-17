import test from 'node:test';
import assert from 'node:assert/strict';
import { valid } from '../worker/validate.js';

const sample={name:'María José',email:'contacto@example.org',project:'2',message:'Línea uno\nLínea dos',consent:true,token:'example'};
test('La validación admite Unicode y texto multilínea',()=>assert.equal(valid(sample),true));
test('Se rechazan entradas inválidas, encabezados, inyecciones y destinos externos',()=>{
  for(const patch of [{email:'a@b.com\r\nBcc: x@y.com'},{name:'A\nTest'},{email:'a@b'},
    {message:'<script>'},{message:' '.repeat(20)},{name:[]},{project:'9'},{project:1},
    {token:''},{token:'a'.repeat(2049)},{message:'x'.repeat(1501)},{consent:false},
    {consent:'true'},{to:'other@example.org'}]){
    assert.equal(valid({...sample,...patch}),false);
  }
});
test('El mensaje es opcional y no admite más de 500 caracteres',()=>{
  assert.equal(valid({...sample,message:''}),true);
  assert.equal(valid({...sample,message:'a'.repeat(500)}),true);
  assert.equal(valid({...sample,message:'a'.repeat(501)}),false);
  assert.equal(valid({...sample,location:'private'}),false);
});

test('Teléfono opcional y devolución de llamada',()=>{
  assert.ok(valid({...sample,lang:'de',callback:true,phone:'+52 55 1234 5678'}));
  for(const patch of [{lang:'xx'},{callback:true},{phone:'123'},{phone:'12345678\r\nBcc:'},{callback:1}])
    assert.equal(valid({...sample,...patch}),false);
});

import { render } from '../commercial/page.mjs';
import { pathForPage } from '../commercial/navigation.mjs';

for (const lang of ['es','en','de','ru']) test('Canales y preselección en '+lang,()=>{
  const page=key=>render(lang,'https://enunpunto.com','',key);
  const form=page('contact');
  for(const number of ['525627860899','525521702541']){
    assert.ok(form.includes('href="tel:+'+number+'"'));
    assert.ok(form.includes('href="https://wa.me/'+number+'"'));
  }
  for(const field of ['phone','callback','consent','project'])assert.ok(form.includes('name="'+field+'"'));
  for(const [key,topic] of Object.entries({business:3,engineering:1,automation:2,senior:5,services:7,ecosystem:7})){
    const target=pathForPage(lang,'contact');
    const html=page(key);
    assert.ok(!html.includes('href="'+target+'"'));
    assert.ok(html.includes(target+'?project='+topic+'#inquiry'));
  }
  const links = [...page('senior').matchAll(/href="[^"]*\?project=(\d+)#inquiry"/g)];
  assert.ok(links.length >= 6 && links.every(link => link[1] === '5'));
});
