// Essai sur l'ordinateur : PRIM_CLE=… node outils/local.mjs, puis http://127.0.0.1:8796/
import{createServer}from'node:http';import{readFile}from'node:fs/promises';import{extname,join,normalize}from'node:path';import{fileURLToPath}from'node:url';
import{Relais,lireDemande,entetes}from'../serveur/relais.js';
const D=fileURLToPath(new URL('../docs/',import.meta.url)),M=new Map(),R=new Relais(process.env.PRIM_CLE,{lire:async k=>M.get(k),ecrire:async(k,v)=>M.set(k,v)});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
createServer(async(q,s)=>{const u=new URL(q.url,'http://127.0.0.1:8796');
  if(u.pathname.startsWith('/api/')){const d=lireDemande(u),r=d?await R.demande(d,'local'):{status:400};s.writeHead(r.status,{...entetes('*'),...(r.recu&&{'x-recu':r.recu})});return s.end(r.corps||'{}')}
  let p=normalize(join(D,decodeURIComponent(u.pathname)));if(!p.startsWith(D))return s.writeHead(403).end();if(p.endsWith('\\')||p.endsWith('/'))p+='index.html';
  try{const b=await readFile(p);s.writeHead(200,{'content-type':T[extname(p)]||'application/octet-stream','cache-control':'no-store'});s.end(b)}catch{s.writeHead(404).end()}
}).listen(8796,'127.0.0.1');
