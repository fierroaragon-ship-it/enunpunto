// Plantilla de referencia Valadez: datos sintéticos, NO inventario exportado de Home Assistant.
// El motor no depende de esta plantilla: otras residencias se configuran con su propio catálogo.
export const residenceTemplate = Object.freeze({
 id:'valadez-reference',name:'Residencia de referencia · Valadez',demo:true,
 notice:'MODELO DEMOSTRATIVO basado en conteos históricos; áreas, nombres y estados de cada entidad son sintéticos. No hay conexión a Casa Valadez.',
 zones:[
  {id:'pb',name:'Planta Baja',icon:'⌂',rooms:['Sala principal','Comedor','Cocina','Vestíbulo','Oficina']},
  {id:'pa',name:'Planta Alta',icon:'▤',rooms:['Recámara principal','Recámara 2','Recámara 3','Pasillo','Sala TV']},
  {id:'ex',name:'Exterior',icon:'♧',rooms:['Jardín','Terraza','Acceso','Cochera']},
  {id:'infra',name:'Infraestructura',icon:'⚙',rooms:['Cuarto de equipos','Comunicaciones']}
 ]
});
const names={light:['Luz principal','Luz ambiental','Luz indirecta','Iluminación plafón','Luz de acento'],cover:['Persiana principal','Cortina motorizada','Persiana secundaria'],media:['Zona de audio','Fuente multimedia','Control de volumen']};
export function createReferenceInventory(template=residenceTemplate){
 const entities=[];const specs=[['light',118],['cover',16],['media',25]];
 let index=0;
 const rooms=template.zones.flatMap(zone=>zone.rooms.map(room=>({zoneId:zone.id,room})));
 for(const [kind,count] of specs){for(let i=0;i<count;i++){
  const assigned=index<100;const place=assigned?rooms[(index*7)%rooms.length]:null;
  const available=index%17!==0; // Aviso: estado artificial, no es lectura ni histórico de fallas.
  entities.push({id:`reference.${kind}.${String(i+1).padStart(3,'0')}`,kind,
   name:`${names[kind][i%names[kind].length]} ${i+1}`,zoneId:place?.zoneId??null,
   room:place?.room??null,available,status:available?'available':'unavailable',simulated:true});index++;
 }}
 return entities;
}
export function summarizeReference(items){
 const categories={light:0,cover:0,media:0};
 for(const e of items)categories[e.kind]=(categories[e.kind]||0)+1;
 return {total:items.length,assigned:items.filter(e=>e.zoneId).length,unassigned:items.filter(e=>!e.zoneId).length,unavailable:items.filter(e=>!e.available).length,categories};
}
export const referenceEntities=createReferenceInventory();
