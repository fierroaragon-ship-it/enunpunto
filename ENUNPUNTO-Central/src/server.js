import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../public/',import.meta.url));
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.js':'app.js','/data.js':'data.js','/assets/logo.png':'assets/logo.png'};
export function createServer(){return http.createServer(async(req,res)=>{
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; connect-src 'none'; img-src 'self'; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'none'"};
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,headers);return res.end('Método no permitido');}
 const file=files[new URL(req.url,'http://localhost').pathname];
 if(!file){res.writeHead(404,headers);return res.end('No encontrado');}
 try{const data=await readFile(path.join(root,file));const type={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png'}[path.extname(file)];res.writeHead(200,{...headers,'Content-Type':type});res.end(req.method==='HEAD'?undefined:data);}catch{res.writeHead(500,headers);res.end('No se pudo cargar el panel');}
 });}
if(process.argv[1]===fileURLToPath(import.meta.url))createServer().listen(4174,'127.0.0.1',()=>console.log('ENUNPUNTO Central: http://localhost:4174'));
