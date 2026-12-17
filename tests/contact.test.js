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
