import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import * as data from '../public/data.js';

test('inventario Valadez: 159 identificadores únicos y totales por tipo, piso y zona',()=>{
 const ds=data.valadezDevices;
 assert.equal(ds.length,159);assert.equal(new Set(ds.map(d=>d.id)).size,159);
 assert.equal(new Set(ds.map(d=>d.floor)).size,3);assert.equal(new Set(ds.map(d=>d.zone)).size,6);
 for(const [type,total] of [['Iluminación',118],['Persiana',16],['Multimedia',25]])assert.equal(ds.filter(d=>d.type===type).length,total);
 for(const z of data.valadezZones)assert.equal(ds.filter(d=>d.floor===z.floor&&d.zone===z.zone).length,z.lights+z.covers+z.media);
});
test('salud, incidencias y resumen residencial coinciden sin confundir servidor y equipos',()=>{
 const m=data.deviceSummary(data.valadezDevices),r=data.residences.find(r=>r.id==='r1');
 assert.deepEqual(m,{total:159,online:158,failures:1,warnings:1,expired:25});
 assert.equal(r.devices,m.total);assert.equal(r.available,m.online);assert.equal(r.status,'warning');
 for(const i of data.incidents.filter(i=>i.residence==='r1')){const d=data.valadezDevices.find(d=>d.id===i.device);assert.ok(d);assert.notEqual(d.health,'healthy');}
 assert.equal(data.valadezDevices.find(d=>d.health==='warning').connection,'online');
});
test('filtros combinados por piso, zona, salud e identificador y resultados vacíos',()=>{
 const ds=data.valadezDevices;
 assert.equal(data.filterDevices(ds,{floor:'Planta baja'}).length,81);
 assert.equal(data.filterDevices(ds,{zone:'Sala',health:'failure'}).length,1);
 assert.equal(data.filterDevices(ds,{query:' vdz-42-01 ',health:'warning'}).length,1);
 assert.equal(data.filterDevices(ds,{floor:'Azotea',zone:'Sala'}).length,0);
 assert.equal(data.filterDevices(ds,{query:'inexistente'}).length,0);
});
test('fechas sintéticas válidas y ordenadas para instalación, mantenimiento y garantías',()=>{
 for(const d of data.valadezDevices){for(const key of ['installed','warrantyUntil','lastMaintenance','nextMaintenance'])assert.ok(Number.isFinite(Date.parse(d[key])));assert.ok(d.installed<d.warrantyUntil);assert.ok(d.installed<=d.lastMaintenance);assert.ok(d.lastMaintenance<data.technicalReferenceDate);assert.ok(d.nextMaintenance>data.technicalReferenceDate);assert.ok(d.diagnostic.length>20);}
 assert.equal(data.valadezMaintenance.length,3);
});
test('flujo de render: abrir Valadez, filtrar, ficha, guardar incidencia y volver',async()=>{
 // Adaptador de DOM mínimo para probar el flujo de render sin dependencias.
 const elements=new Map(),handlers={};
 function element(selector){if(!elements.has(selector))elements.set(selector,{innerHTML:'',textContent:'',value:'',open:false,classList:{toggle(){},add(){},remove(){}},setAttribute(){},focus(){},showModal(){this.open=true;},close(){this.open=false;}});return elements.get(selector);}
 const context=vm.createContext({...data,structuredClone,Intl,Date,setTimeout:()=>0,clearTimeout(){},window:{scrollTo(){}},document:{querySelector:element,querySelectorAll:()=>[],addEventListener(type,fn){(handlers[type]??=[]).push(fn);}}});
 const source=(await readFile(new URL('../public/app.js',import.meta.url),'utf8')).replace(/^import .*?;\n/,'');
 vm.runInContext(source,context);
 const click=button=>handlers.click.forEach(fn=>fn({target:{closest:()=>button}}));
 click({dataset:{residence:'r1'}});
 assert.equal(element('#title').textContent,'Casa Valadez');
 assert.match(element('#content').innerHTML,/Historial de mantenimiento/);assert.match(element('#content').innerHTML,/Diagnóstico técnico de ejemplo/);
 assert.match(element('#deviceCount').textContent,/159 de 159/);
 handlers.change.forEach(fn=>fn({target:{id:'deviceHealth',value:'failure'}}));
 assert.match(element('#deviceCount').textContent,/1 de 159/);assert.match(element('#deviceRows').innerHTML,/VDZ-11-01/);
 click({dataset:{device:'VDZ-11-01'}});assert.ok(element('#detail').open);assert.match(element('#detailContent').innerHTML,/Garantía ficticia/);
 click({dataset:{issue:'INC-VDZ-01'}});element('#issueState').value='Resuelta';click({dataset:{save:'INC-VDZ-01'}});
 assert.equal(element('#detail').open,false);assert.equal(element('#title').textContent,'Casa Valadez');assert.match(element('#content').innerHTML,/Resuelta/);
 click({dataset:{go:'residences'}});assert.equal(element('#title').textContent,'Tus residencias.');
});
