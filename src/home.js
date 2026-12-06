import { EventEmitter } from 'node:events';

const START_DEVICES = [
  { id:'light.sala_principal', name:'Luz principal', room:'Sala', kind:'light', on:true, brightness:80, icon:'lightbulb' },
  { id:'light.sala_ambiental', name:'Luz ambiental', room:'Sala', kind:'light', on:false, brightness:45, icon:'lightbulb' },
  { id:'light.cocina', name:'Luz cocina', room:'Cocina', kind:'light', on:true, brightness:100, icon:'lightbulb' },
  { id:'light.recamara', name:'Luz recámara', room:'Recámara', kind:'light', on:false, brightness:65, icon:'lightbulb' },
  { id:'switch.cafetera', name:'Cafetera', room:'Cocina', kind:'switch', on:false, icon:'plug' },
  { id:'cover.sala', name:'Persianas sala', room:'Sala', kind:'cover', position:60, icon:'blinds' },
  { id:'climate.termostato', name:'Clima principal', room:'Sala', kind:'climate', on:true, temperature:24, target:23, icon:'thermometer' },
  { id:'binary_sensor.puerta', name:'Puerta principal', room:'Entrada', kind:'sensor', open:false, icon:'door' },
];
const START_SCENES = [
  { id:'bienvenida',name:'Bienvenida',description:'Iluminación de llegada',icon:'home'},
  { id:'noche',name:'Modo noche',description:'Descanso y tranquilidad',icon:'moon'},
  { id:'salir',name:'Salir de casa',description:'Apagar dispositivos',icon:'footprints'},
  { id:'cine',name:'Cine en casa',description:'Ambiente de película',icon:'tv'}
];
const copy = v => structuredClone(v);
export class DemoHome extends EventEmitter {
  constructor(){super();this.devices=copy(START_DEVICES);this.scenes=copy(START_SCENES);this.lastScene=null;this.updatedAt=new Date().toISOString();this.events=[];}
  snapshot(){return {mode:'demo', connected:true, updatedAt:this.updatedAt, lastScene:this.lastScene, temperature:24, humidity:52, energyToday:12.4, devices:copy(this.devices), scenes:copy(this.scenes), events:copy(this.events.slice(0,12))};}
  notify(action,label){this.updatedAt=new Date().toISOString();this.events.unshift({id:crypto.randomUUID(),at:this.updatedAt,action,label});this.events=this.events.slice(0,30);this.emit('update',this.snapshot());}
  setDevice(id,changes){
    const device=this.devices.find(d=>d.id===id);
    if(!device)throw new HomeError(404,'Dispositivo no encontrado');
    if(device.kind==='sensor')throw new HomeError(403,'Los sensores son de solo lectura');
    if(!changes || typeof changes!=='object' || Array.isArray(changes))throw new HomeError(400,'Cambios inválidos');
    const permitted = device.kind==='cover' ? ['position'] : device.kind==='climate' ? ['on','target'] : device.kind==='switch' ? ['on'] : ['on','brightness'];
    const keys=Object.keys(changes);
    if(!keys.length || keys.some(k=>!permitted.includes(k)))throw new HomeError(400,'Propiedad no permitida');
    for(const [key,value] of Object.entries(changes)){
      if(key==='on'&&typeof value!=='boolean')throw new HomeError(400,'Valor de encendido inválido');
      if(['brightness','position'].includes(key)&&(!Number.isInteger(value)||value<0||value>100))throw new HomeError(400,'Porcentaje inválido');
      if(key==='target'&&(typeof value!=='number'||!Number.isFinite(value)||value<16||value>30))throw new HomeError(400,'Temperatura fuera de rango');
    }
    Object.assign(device,changes);this.notify('device',device.name);return copy(device);
  }
  runScene(id){
    const scene=this.scenes.find(s=>s.id===id);
    if(!scene)throw new HomeError(404,'Escena no encontrada');
    const lights=this.devices.filter(d=>d.kind==='light');
    const power=this.devices.find(d=>d.id==='switch.cafetera');
    if(id==='bienvenida'){lights.find(d=>d.id==='light.sala_principal').on=true;lights.find(d=>d.id==='light.sala_principal').brightness=80;}
    if(id==='noche'){lights.forEach(d=>d.on=false);}
    if(id==='salir'){lights.forEach(d=>d.on=false);power.on=false;}
    if(id==='cine'){lights.forEach(d=>d.on=false);const ambient=lights.find(d=>d.id==='light.sala_ambiental');ambient.on=true;ambient.brightness=25;}
    this.lastScene=id;this.notify('scene',scene.name);return copy(scene);
  }
}
export class HomeError extends Error {constructor(status,message){super(message);this.status=status;}}
