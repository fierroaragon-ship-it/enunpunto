import {EventEmitter} from 'node:events';
import {HomeError} from './home.js';

const supported=new Set(['light','switch','cover','climate','binary_sensor','sensor']);
const icons={light:'lightbulb',switch:'plug',cover:'blinds',climate:'thermometer',binary_sensor:'door',sensor:'door'};
const clone=v=>structuredClone(v);
const cleanUrl=url=>{
  const result=new URL(url);
  if(!['http:','https:'].includes(result.protocol)||result.username||result.password||result.search||result.hash)throw new Error('URL de Home Assistant inválida');
  result.pathname=result.pathname.replace(/\/+$/,'');return result.toString().replace(/\/$/,'');
};
function normalize(entity){
 const kind=entity.entity_id.split('.')[0];
 const attr=entity.attributes||{};
 const v={id:entity.entity_id,name:String(attr.friendly_name||entity.entity_id),room:'Sin asignar',kind:kind==='binary_sensor'||kind==='sensor'?'sensor':kind,icon:icons[kind]||'plug',available:!['unavailable','unknown'].includes(entity.state),rawState:entity.state};
 if(kind==='binary_sensor'){v.open=entity.state==='on';return v}
 if(kind==='sensor'){v.reading=entity.state;v.unit=attr.unit_of_measurement||'';return v}
 if(kind==='cover'){v.position=Number.isFinite(Number(attr.current_position))?Number(attr.current_position):entity.state==='open'?100:0;return v}
 v.on=entity.state==='on'||(kind==='climate'&&entity.state!=='off'&&v.available);
 if(kind==='light')v.brightness=typeof attr.brightness==='number'?Math.round(attr.brightness/255*100):v.on?100:0;
 if(kind==='climate'){v.on=entity.state!=='off'&&v.available;v.temperature=typeof attr.current_temperature==='number'?attr.current_temperature:null;v.target=typeof attr.temperature==='number'?attr.temperature:22}
 return v;
}
export class HomeAssistantHome extends EventEmitter{
 constructor({url,token,entityIds,allowControl=false,pollMs=3000,fetchImpl=fetch}){
  super();if(!url||!token)throw new Error('HA_URL y HA_TOKEN obligatorios');
  this.url=cleanUrl(url);this.token=token;this.ids=new Set(entityIds.filter(id=>/^(light|switch|cover|climate|binary_sensor|sensor)\.[a-z0-9_]+$/.test(id)));
  if(this.ids.size===0)throw new Error('Configura HA_ENTITY_IDS explícitamente');
  this.allowControl=allowControl;this.pollMs=Math.max(1000,pollMs);this.fetchImpl=fetchImpl;
  this.devices=[];this.connected=false;this.updatedAt=null;this.error=null;this.lastScene=null;this.events=[];this.scenes=[];this.timer=null;
 }
 async request(route,{method='GET',payload}={}){
  const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),5000);
  try{const resp=await this.fetchImpl(`${this.url}${route}`,{method,headers:{Authorization:`Bearer ${this.token}`,Accept:'application/json',...(payload?{'Content-Type':'application/json'}:{})},body:payload?JSON.stringify(payload):undefined,signal:controller.signal});
   if(!resp.ok)throw new HomeError(resp.status===401||resp.status===403?502:503,`Home Assistant no respondió correctamente (HTTP ${resp.status})`);
   return await resp.json();
  }finally{clearTimeout(timeout)}
 }
 async refresh(){
  try{const all=await this.request('/api/states');if(!Array.isArray(all))throw new Error('Respuesta de estados inválida');
   const next=all.filter(e=>this.ids.has(e.entity_id)).map(normalize);this.devices=next;this.connected=true;this.error=null;this.updatedAt=new Date().toISOString();this.emit('update',this.snapshot());
  }catch(e){this.connected=false;this.error='Sin conexión con Home Assistant';this.updatedAt=new Date().toISOString();this.emit('update',this.snapshot());throw e}
 }
 snapshot(){return {mode:'home-assistant',connected:this.connected,controlEnabled:this.allowControl,updatedAt:this.updatedAt,lastScene:this.lastScene,temperature:null,humidity:null,energyToday:null,devices:clone(this.devices),scenes:clone(this.scenes),events:clone(this.events),error:this.error};}
 start(){this.refresh().catch(()=>{});this.timer=setInterval(()=>this.refresh().catch(()=>{}),this.pollMs);this.timer.unref?.()}
 stop(){if(this.timer)clearInterval(this.timer)}
 async setDevice(id,changes){
  if(!this.allowControl)throw new HomeError(403,'Laboratorio en modo solo lectura');
  if(!this.connected)throw new HomeError(503,'Home Assistant no está conectado');
  if(!this.ids.has(id))throw new HomeError(403,'Dispositivo fuera de la lista permitida');
  const d=this.devices.find(x=>x.id===id);if(!d||!d.available)throw new HomeError(409,'Dispositivo no disponible');
  if(!changes||typeof changes!=='object'||Array.isArray(changes)||Object.keys(changes).length!==1)throw new HomeError(400,'Enviar un solo ajuste permitido');
  const [[key,value]]=Object.entries(changes);const domain=id.split('.')[0];let service;let data={entity_id:id};
  if(key==='on'&&typeof value==='boolean'&&['light','switch','climate'].includes(domain)){
   if(domain==='climate'){service='set_hvac_mode';data.hvac_mode=value?'heat':'off';if(value)throw new HomeError(400,'Activar clima requiere configuración de modo HVAC; deshabilitado por seguridad')}
   else service=value?'turn_on':'turn_off';
  }else if(key==='brightness'&&domain==='light'&&Number.isInteger(value)&&value>=0&&value<=100){service='turn_on';data.brightness_pct=value}
  else if(key==='position'&&domain==='cover'&&Number.isInteger(value)&&value>=0&&value<=100){service='set_cover_position';data.position=value}
  else if(key==='target'&&domain==='climate'&&typeof value==='number'&&Number.isFinite(value)&&value>=16&&value<=30){service='set_temperature';data.temperature=value}
  else throw new HomeError(400,'Orden no permitida o fuera de rango');
  await this.request(`/api/services/${domain}/${service}`,{method:'POST',payload:data});
  this.events.unshift({id:crypto.randomUUID(),at:new Date().toISOString(),action:'device',label:d.name});this.events=this.events.slice(0,20);
  await this.refresh();return clone(this.devices.find(x=>x.id===id));
 }
 async runScene(){throw new HomeError(403,'Las escenas reales no están habilitadas en esta versión de laboratorio')}
}
export {normalize};
