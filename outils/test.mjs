import assert from'node:assert/strict';
import*as L from'../docs/app/logique.js';
import{Relais,lireDemande}from'../serveur/relais.js';
import{readdirSync,readFileSync}from'node:fs';
const H=Date.parse('2026-12-25T17:40:00Z');
/* logique */
{const n=texte=>[{actif:true,coupe:true,titre:'',texte}],a=(gare,m,o)=>({gare,reel:H+m*6e4,passe:false,quai:false,sup:false,...o});
const g=L.garesCoupees([{arrets:[a('Antony',-11,{passe:true}),a('Massy-Palaiseau',-5),a('Lozère',2)]},{arrets:[a('Lozère',20,{sup:true})]},{arrets:[a('Massy-Palaiseau',10),a('Antony',15)]}],H,n('Trafic interrompu entre Antony et Le Guichet'));
assert.equal(g.get('Lozère'),'Non desservie');assert.equal(g.get('Massy-Palaiseau'),'Trains rares');assert.ok(!g.has('Antony'));
assert.equal(L.coupuresAnnoncees(n('Le trafic est interrompu entre Châtelet les Halles et Aéroport Charles de Gaulle/Mitry-Claye')).size,16);
assert.deepEqual(L.ecarte([10,100,100,100,300],30),[10,70,100,130,300]);assert.equal(L.chemin('Mitry - Claye','Saint-Rémy-lès-Chevreuse').length,39);
assert.deepEqual(L.lireTrains({Siri:{ServiceDelivery:{EstimatedTimetableDelivery:[{}]}}}),[]);assert.deepEqual(L.lireItineraires({}),[]);
assert.equal(L.offreDu('2026-12-26'),'LBSAINES_GF_27');assert.equal(L.offreDu('2028-01-01'),null)}
/* serveur : demandes acceptées */
const u=q=>lireDemande('https://x.dev/api/'+q);
assert.equal(u('trains').nom,'trains');assert.equal(u('trajet?de=rem&vers=den&avant=1&quand=20261226T042531').p.quand,'20261226T042500');
for(const q of['','../secret','trajet','trajet?de=rem&vers=rem&avant=1&quand=20261226T042500','trajet?de=__proto__&vers=den&avant=1&quand=20261226T042500','trajet?de=rem&vers=den&avant=1&quand=20261226T042500%26count=99','trajet?de=rem%26x&vers=den&avant=0&quand=20261226T042500'])assert.equal(u(q),null,q);
/* serveur : partage, quota, panne */
{const M=new Map(),boite={lire:async k=>M.get(k),ecrire:async(k,v)=>M.set(k,v)};let t=H,n=0,etat=200,vue;
const f=async(url,o)=>{n++;vue=[url,o.headers.apikey];return{ok:etat===200,status:etat,text:async()=>'{"n":'+n+'}'}},R=()=>new Relais('SECRET',boite,{fetch:f,maintenant:()=>t}),r=R(),T=u('trains');
const P=await Promise.all(Array.from({length:50},()=>r.demande(T)));assert.equal(n,1);assert.ok(P.every(x=>x.status===200&&x.corps==='{"n":1}'));assert.equal(vue[1],'SECRET');assert.ok(!vue[0].includes('SECRET'));
t+=6e4;await R().demande(T);assert.equal(n,1); // réveil du serveur : pas de nouvelle demande
t+=9e4;assert.equal((await r.demande(T)).corps,'{"n":2}');
t+=3e5;etat=401;assert.equal((await r.demande(T)).corps,'{"n":2}');assert.equal((await r.demande(u('infos'))).status,502);etat=200;
M.set('compte:trains',{jour:'2026-12-25',n:660});t+=3e5;const avant=n;assert.equal((await r.demande(T)).status,200);assert.equal(n,avant);
const vide=new Relais('S',{lire:async k=>k==='compte:trains'?{jour:'2026-12-25',n:660}:undefined,ecrire:async()=>{}},{fetch:f,maintenant:()=>t});assert.equal((await vide.demande(T)).status,429);
const tr=i=>u(`trajet?de=rem&vers=den&avant=0&quand=20261226T04${String(i).padStart(2,'0')}00`);let refus=0;for(let i=0;i<15;i++)if((await r.demande(tr(i),'1.2.3.4')).status===429)refus++;assert.equal(refus,3);assert.equal((await r.demande(tr(20),'5.6.7.8')).status,200)}
/* hors ligne : internet d'abord, sinon la dernière version vue */
{const E={},M=new Map();let net='v1';const q=url=>({url,method:'GET'}),va=async url=>{let r;E.fetch({request:q(url),respondWith:x=>r=x});return r&&await r};
new Function('self','caches','fetch','location','clients',readFileSync(new URL('../docs/app/sw.js',import.meta.url),'utf8'))({addEventListener:(n,f)=>E[n]=f},{open:async()=>({put:async(k,v)=>M.set(k.url,v),match:async k=>M.get(k.url)})},async()=>{if(!net)throw Error('hors ligne');const r={ok:true,v:net,clone:()=>r};return r},{origin:'https://a.fr'},{});
assert.equal((await va('https://a.fr/x')).v,'v1');net='v2';assert.equal((await va('https://a.fr/x')).v,'v2');net='';assert.equal((await va('https://a.fr/x')).v,'v2');await assert.rejects(va('https://a.fr/y'));assert.equal(await va('https://serveur.workers.dev/api/trains'),undefined)}
/* rien d'interne ni de secret dans le dépôt */
const D=new URL('..',import.meta.url),F=readdirSync(D,{recursive:true}).filter(f=>!/^(\.git|node_modules)([\\/]|$)/.test(f));
assert.deepEqual(F.filter(f=>/\.(pdf|p12|jks)$|(^|[\\/])(cle\.js|\.dev\.vars)$/.test(f)),[]);
for(const f of F.filter(f=>/\.(js|mjs|html|css|md|jsonc?|ya?ml|xml|java|gradle)$/.test(f)&&!f.endsWith('test.mjs'))){const s=readFileSync(new URL(f.replaceAll('\\','/'),D),'utf8');
  assert.ok(!/CLE_PRIM\s*=|const (SERVICES|TRAINS|ACCES|GARAGE|RETOURS|ARRETS)\b/.test(s),f);assert.ok(s.length<6e4,f+' : trop gros, donnée oubliée ?')}
console.log('Tout est bon.');
