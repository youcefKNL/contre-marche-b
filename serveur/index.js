import{DurableObject}from'cloudflare:workers';
import{Relais,lireDemande,entetes}from'./relais.js';
// Une seule mémoire pour tous les téléphones. Les réponses sont découpées : une valeur est limitée à 2 Mo.
const PART=5e5;
export class Memoire extends DurableObject{
  constructor(ctx,env){super(ctx,env);const S=ctx.storage;
    this.relais=new Relais(env.PRIM_CLE,{
      lire:async k=>{const v=await S.get(k);if(!v?.parts)return v;const P=await Promise.all(Array.from({length:v.parts},(_,i)=>S.get(`${k}:${i}`)));return P.includes(undefined)?undefined:{recu:v.recu,corps:P.join('')}},
      ecrire:async(k,v)=>{if(!v.corps)return S.put(k,v);const n=Math.ceil(v.corps.length/PART);await Promise.all([S.put(k,{recu:v.recu,parts:n}),...Array.from({length:n},(_,i)=>S.put(`${k}:${i}`,v.corps.slice(i*PART,(i+1)*PART)))])}})}
  demande(d,qui){return this.relais.demande(d,qui)}
}
export default{async fetch(req,env){
  const H=entetes(env.ORIGINE);if(req.method!=='GET')return new Response('{}',{status:405,headers:H});
  const d=lireDemande(req.url);if(!d)return new Response('{}',{status:400,headers:H});
  const r=await env.MEMOIRE.getByName('ligne-b').demande(d,req.headers.get('cf-connecting-ip')||'');
  return new Response(r.status===204?null:r.corps||'{}',{status:r.status,headers:r.recu?{...H,'x-recu':String(r.recu)}:H});
}};
