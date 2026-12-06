import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DemoHome, HomeError} from './home.js';
import {HomeAssistantHome} from './ha.js';
import {residenceTemplate,referenceEntities,summarizeReference} from './residence.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../public');
const host=process.env.HOST || '127.0.0.1';
const port=Number(process.env.PORT || 4173);
if(host!=='127.0.0.1' && host!=='localhost' && host!=='::1' && !process.env.ENUNPUNTO_ALLOW_LAN){throw new Error('LAN no habilitada: ENUNPUNTO_ALLOW_LAN=1 requerido');}
const haMode=process.env.ENUNPUNTO_MODE==='ha';
const home=haMode?new HomeAssistantHome({url:process.env.HA_URL,token:process.env.HA_TOKEN,entityIds:(process.env.HA_ENTITY_IDS||'').split(',').map(s=>s.trim()),allowControl:process.env.HA_ALLOW_CONTROL==='true'}):new DemoHome();
if(haMode&&process.env.ENUNPUNTO_ALLOW_LAN)throw new Error('Modo HA de laboratorio solo se puede publicar en loopback');
if(haMode)home.start();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
const clients=new Set();
function headers(extra={}){return {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',...extra};}
function json(res,status,value){res.writeHead(status,headers({'Content-Type':'application/json; charset=utf-8'}));res.end(JSON.stringify(value));}
async function body(req){let data='';for await(const chunk of req){data+=chunk;if(data.length>16_384)throw new HomeError(413,'Solicitud demasiado grande');}try{return JSON.parse(data||'{}')}catch{throw new HomeError(400,'JSON inválido')}}
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname.startsWith('/api/')){
      if(req.method==='GET'&&url.pathname==='/api/v1/residence/reference')return json(res,200,{template:residenceTemplate,summary:summarizeReference(referenceEntities),entities:referenceEntities});
      if(req.method==='GET'&&url.pathname==='/api/v1/home')return json(res,200,home.snapshot());
      if(req.method==='GET'&&url.pathname==='/api/v1/events'){
        res.writeHead(200,headers({'Content-Type':'text/event-stream; charset=utf-8','Connection':'keep-alive','X-Accel-Buffering':'no'}));
        res.write(`event: home\ndata: ${JSON.stringify(home.snapshot())}\n\n`);clients.add(res);req.on('close',()=>clients.delete(res));return;
      }
      if(req.method==='POST'&&url.pathname==='/api/v1/scenes/run'){
        const payload=await body(req);return json(res,200,{scene:await home.runScene(payload.id),home:home.snapshot()});
      }
      if(req.method==='PATCH'&&url.pathname.startsWith('/api/v1/devices/')){
        const id=decodeURIComponent(url.pathname.substring('/api/v1/devices/'.length));const payload=await body(req);
        return json(res,200,{device:await home.setDevice(id,payload),home:home.snapshot()});
      }
      return json(res,404,{error:'Ruta de API no encontrada'});
    }
    if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Método no permitido'});
    const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const target=path.resolve(root,name);
    if(!target.startsWith(root+path.sep)&&target!==root)return json(res,403,{error:'Acceso denegado'});
    const metadata=await stat(target);
    if(!metadata.isFile())throw new HomeError(404,'No encontrado');
    const data=await readFile(target);
    res.writeHead(200,headers({'Content-Type':mime[path.extname(target)]||'application/octet-stream'}));res.end(req.method==='HEAD'?undefined:data);
  }catch(err){json(res,err.status|| (err.code==='ENOENT'?404:500),{error:err.status||err.code==='ENOENT'?err.message:'Error interno'});}
});
home.on('update',snapshot=>{for(const client of clients){try{client.write(`event: home\ndata: ${JSON.stringify(snapshot)}\n\n`)}catch{clients.delete(client)}}});
const ping=setInterval(()=>{for(const client of clients){try{client.write(': heartbeat\n\n')}catch{clients.delete(client)}}},25000);ping.unref();
if(process.env.NODE_ENV!=='test')server.listen(port,host,()=>console.log(`ENUNPUNTO demo: http://${host}:${port}`));
export {server,home};
