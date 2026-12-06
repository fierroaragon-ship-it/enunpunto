export const clients = [
 {id:'c1',name:'Familia Valadez',contact:'Mariana Valadez',email:'mariana@example.test',plan:'Integral'},
 {id:'c2',name:'Familia Robles',contact:'Diego Robles',email:'diego@example.test',plan:'Esencial'},
 {id:'c3',name:'Grupo Horizonte',contact:'Ana Torres',email:'ana@example.test',plan:'Integral'},
 {id:'c4',name:'Familia Mendoza',contact:'Luis Mendoza',email:'luis@example.test',plan:'Integral'}
];
export const residences = [
 {id:'r1',name:'Casa Valadez',client:'c1',location:'San Pedro Garza García',status:'warning',devices:159,available:158,last:'Hace 15 segundos',latency:24},
 {id:'r2',name:'Casa del Lago',client:'c2',location:'Valle de Bravo',status:'warning',devices:48,available:45,last:'Hace 30 segundos',latency:86},
 {id:'r3',name:'Penthouse Horizonte',client:'c3',location:'Ciudad de México',status:'offline',devices:72,available:0,last:'Hace 42 minutos',latency:null},
 {id:'r4',name:'Residencia Olivos',client:'c4',location:'Monterrey',status:'online',devices:96,available:96,last:'Hace 12 segundos',latency:18},
 {id:'r5',name:'Loft Horizonte',client:'c3',location:'Ciudad de México',status:'online',devices:32,available:32,last:'Hace 20 segundos',latency:31},
 {id:'r6',name:'Casa de Campo',client:'c1',location:'Santiago, Nuevo León',status:'warning',devices:64,available:63,last:'Hace 40 segundos',latency:112}
];
export const incidents = [
 {id:'INC-VDZ-01',residence:'r1',device:'VDZ-11-01',title:'Luminaria de sala sin respuesta',severity:'critical',state:'Abierta',time:'01 nov 2026 · 09:00 (ficticio)',detail:'Tres sondeos sintéticos sin respuesta. Revisar alimentación y enlace local; causa no confirmada.'},
 {id:'INC-VDZ-02',residence:'r1',device:'VDZ-42-01',title:'Persiana requiere calibración',severity:'warning',state:'En seguimiento',time:'01 nov 2026 · 09:15 (ficticio)',detail:'Variación simulada en el recorrido. Inspección y calibración pendientes, sin comandos ejecutados.'},
 {id:'INC-1042',residence:'r3',title:'Servidor de residencia sin conexión',severity:'critical',state:'Abierta',time:'Hace 42 min',detail:'El escenario simula la pérdida de comunicación con el servidor local. Revisar alimentación y red en una futura operación real.'},
 {id:'INC-1041',residence:'r2',title:'Tres dispositivos sin respuesta',severity:'warning',state:'En seguimiento',time:'Hace 1 h',detail:'Dos luminarias y una persiana presentan disponibilidad intermitente en esta simulación.'},
 {id:'INC-1040',residence:'r6',title:'Latencia superior al umbral',severity:'warning',state:'Abierta',time:'Hace 2 h',detail:'Latencia ficticia de 112 ms. El umbral de ejemplo es de 100 ms.'},
 {id:'INC-1039',residence:'r4',title:'Revisión preventiva completada',severity:'info',state:'Resuelta',time:'Hace 3 h',detail:'Verificación de ejemplo completada. Todos los dispositivos simulados están disponibles.'}
];
export const labels={online:'En línea',warning:'Con advertencias',offline:'Sin conexión'};
export function filterResidences(items,query='',status='all'){const q=query.trim().toLocaleLowerCase('es');return items.filter(r=>(status==='all'||r.status===status)&&`${r.name} ${r.location} ${clients.find(c=>c.id===r.client)?.name}`.toLocaleLowerCase('es').includes(q));}
export function metrics(items,issues){return {clients:clients.length,total:items.length,online:items.filter(r=>r.status==='online').length,warnings:items.filter(r=>r.status==='warning').length,offline:items.filter(r=>r.status==='offline').length,open:issues.filter(i=>i.state!=='Resuelta').length};}

// Escenario sintético fechado; no procede de Residence ni de telemetría real.
export const technicalReferenceDate='2026-11-01';
export const valadezZones=[
 {floor:'Planta baja',zone:'Sala',lights:24,covers:4,media:6},
 {floor:'Planta baja',zone:'Cocina y comedor',lights:22,covers:2,media:3},
 {floor:'Planta baja',zone:'Acceso y jardín',lights:18,covers:0,media:2},
 {floor:'Planta alta',zone:'Recámara principal',lights:20,covers:4,media:5},
 {floor:'Planta alta',zone:'Recámaras secundarias',lights:24,covers:4,media:6},
 {floor:'Azotea',zone:'Terraza',lights:10,covers:2,media:3}
];
export const valadezDevices=valadezZones.flatMap((z,zi)=>[
 ['Iluminación',z.lights],['Persiana',z.covers],['Multimedia',z.media]
].flatMap(([type,count],ti)=>Array.from({length:count},(_,n)=>({
 id:`VDZ-${zi+1}${ti+1}-${String(n+1).padStart(2,'0')}`,name:`${type} ${String(n+1).padStart(2,'0')}`,type,floor:z.floor,zone:z.zone,
 connection:zi===0&&ti===0&&n===0?'offline':'online',
 health:zi===0&&ti===0&&n===0?'failure':zi===3&&ti===1&&n===0?'warning':'healthy',
 installed:'2025-06-15',warrantyUntil:ti===2?'2026-06-15':'2027-06-15',
 lastMaintenance:'2026-09-12',nextMaintenance:'2026-12-12',
 diagnostic:zi===0&&ti===0&&n===0?'Sin respuesta en 3 sondeos ficticios. Hipótesis: alimentación o enlace local. Validación pendiente.':zi===3&&ti===1&&n===0?'Tiempo de recorrido irregular simulado. Hipótesis: calibración pendiente; requiere inspección.':'Respuesta normal en el escenario sintético. Sin anomalías de ejemplo.'
}))));
export const valadezMaintenance=[
 {date:'2026-09-12',type:'Preventivo',technician:'Técnico Demo A',result:'Revisión de 159 registros, limpieza y comprobación simulada. Sin equipos reales intervenidos.'},
 {date:'2026-06-15',type:'Correctivo',technician:'Técnico Demo B',result:'Calibración ficticia de persianas en recámaras. Prueba de recorrido satisfactoria en el ejemplo.'},
 {date:'2025-06-15',type:'Instalación',technician:'Equipo Demo',result:'Alta sintética de inventario y puesta en marcha de ejemplo.'}
];
export function filterDevices(items,{floor='all',zone='all',health='all',query=''}={}){const q=query.trim().toLocaleLowerCase('es');return items.filter(d=>(floor==='all'||d.floor===floor)&&(zone==='all'||d.zone===zone)&&(health==='all'||d.health===health)&&`${d.id} ${d.name} ${d.zone} ${d.type}`.toLocaleLowerCase('es').includes(q));}
export function deviceSummary(items){return {total:items.length,online:items.filter(d=>d.connection==='online').length,failures:items.filter(d=>d.health==='failure').length,warnings:items.filter(d=>d.health==='warning').length,expired:items.filter(d=>d.warrantyUntil<technicalReferenceDate).length};}
