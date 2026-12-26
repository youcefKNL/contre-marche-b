import assert from'node:assert/strict';
import{Relais,lireDemande}from'../serveur/relais.js';
import{createHash}from'node:crypto';import{readdirSync,readFileSync}from'node:fs';
const lis=f=>readFileSync(new URL('../docs/app/'+f,import.meta.url),'utf8');
const L=new Function(lis('donnees.js')+lis('logique.js')+';return{PDF:DONNEES.PDF,SERVICES,TRAINS,decoupe,trajet,journee,retard,reposEcourte,demande,arrets,arriverAvant,garesCoupees,coupuresAnnoncees,ecarte,chemin,lireTrains,lireItineraires,offreDu}')();
const H=Date.parse('2026-12-25T17:40:00Z');
/* logique */
{const n=texte=>[{actif:true,coupe:true,titre:'',texte}],a=(gare,m,o)=>({gare,reel:H+m*6e4,passe:false,quai:false,sup:false,...o});
const g=L.garesCoupees([{arrets:[a('Antony',-11,{passe:true}),a('Massy-Palaiseau',-5),a('Lozère',2)]},{arrets:[a('Lozère',20,{sup:true})]},{arrets:[a('Massy-Palaiseau',10),a('Antony',15)]}],H,n('Trafic interrompu entre Antony et Le Guichet'));
assert.equal(g.get('Lozère'),'Non desservie');assert.equal(g.get('Massy-Palaiseau'),'Trains rares');assert.ok(!g.has('Antony'));
assert.equal(L.coupuresAnnoncees(n('Le trafic est interrompu entre Châtelet les Halles et Aéroport Charles de Gaulle/Mitry-Claye')).size,16);
assert.deepEqual(L.ecarte([10,100,100,100,300],30),[10,70,100,130,300]);assert.equal(L.chemin('Mitry - Claye','Saint-Rémy-lès-Chevreuse').length,39);
assert.deepEqual(L.lireTrains({Siri:{ServiceDelivery:{EstimatedTimetableDelivery:[{}]}}}),[]);assert.deepEqual(L.lireItineraires({}),[]);
assert.equal(L.offreDu('2026-12-26'),'LBSAINES_GF_27');assert.equal(L.offreDu('2028-01-01'),null)}
/* calculs des onglets Temps et Droits */
{const h=(a,b=0)=>a*60+b;assert.equal(L.trajet('S',0,1,'C').total,166.8);assert.equal(L.journee({a1:h(5),b1:h(11,50),veille:null}).total,20);
const r=L.retard(h(18,30),h(0,50),h(1,15),false);assert.deepEqual([r.sup,r.maj,r.nuit],[25,15,0]);assert.equal(L.reposEcourte('A','v',0,h(13)).du,30);
assert.equal(L.demande({type:'C',debRes:700,deb:h(11,40),fin:h(19),nature:'L',repos:'n',deja:false})[0][0],'non');
const a=L.arriverAvant(L.arrets('LBJOCHARLINE_US_27'),'rem','den',600,2);assert.ok(a.arr<=600&&a.dep<a.arr)}
/* services : journées sans trou, et jamais la position d'un train garé */
let nb=0;for(const O of Object.values(L.SERVICES))for(const l of Object.values(O))for(const s of l){nb++;const S=L.decoupe(s);assert.equal(S[0].a,s[2]);assert.equal(S.at(-1).b,s[3]);S.slice(1).forEach((x,i)=>assert.equal(x.a,S[i].b));for(const e of s[4])if(e[0]==='D'||e[0]==='G')assert.equal(e.length,4)}
assert.ok(nb>1500);assert.ok(!/\d-[VQ]\w+\/\d-/.test(lis('donnees.js')));
/* chaque service a ses trois PDF, chacun son numéro */
{const n=new Set();for(const[o,S]of Object.entries(L.SERVICES))for(const[k,l]of Object.entries(S)){for(let i=0;i<3;i++)n.add(L.PDF[o][i][k]);for(const s of l)assert.ok(s[5].every(p=>p>0),o+k+s[0])}assert.equal(n.size,144);assert.ok([...n].every(Number.isInteger))}
/* serveur : demandes acceptées */
const u=q=>lireDemande('https://x.dev/api/'+q);
assert.equal(u('trains').nom,'trains');assert.equal(u('trajet?de=rem&vers=den&avant=1&quand=20261226T042531').p.quand,'20261226T042500');
for(const q of['','../secret','trajet','trajet?de=rem&vers=rem&avant=1&quand=20261226T042500','trajet?de=__proto__&vers=den&avant=1&quand=20261226T042500','trajet?de=rem&vers=den&avant=1&quand=20261226T042500%26count=99','trajet?de=rem%26x&vers=den&avant=0&quand=20261226T042500'])assert.equal(u(q),null,q);
/* serveur : partage, quota, panne */
{const M=new Map(),boite={lire:async k=>M.get(k),ecrire:async(k,v)=>M.set(k,v)};let t=H,n=0,etat=200,vue;
const f=async(url,o)=>{n++;vue=[url,o.headers.apikey];return{ok:etat===200,status:etat,text:async()=>'{"n":'+n+'}'}},R=()=>new Relais('SECRET',boite,{fetch:f,maintenant:()=>t}),r=R(),T=u('trains');
const P=await Promise.all(Array.from({length:50},()=>r.demande(T)));assert.equal(n,1);assert.ok(P.every(x=>x.status===200&&x.corps==='{"n":1}'));assert.equal(vue[1],'SECRET');assert.ok(!vue[0].includes('SECRET'));
t+=5e4;await R().demande(T);assert.equal(n,1); // réveil du serveur : pas de nouvelle demande
t+=9e4;assert.equal((await r.demande(T)).corps,'{"n":2}');
/* suivi d'une mission : 30 s, rien de renvoyé si le téléphone l'a déjà, réserve de 300 */
{const V=u('trains?suivi=1');t+=2e4;assert.equal((await r.demande(V)).corps,'{"n":2}');t+=11e3;const x=await r.demande(V);assert.equal(x.corps,'{"n":3}');assert.equal(M.get('compte:trains').rapides,1);
 const y=await r.demande(u('trains?suivi=1&depuis='+x.recu));assert.deepEqual([y.status,y.corps],[204,undefined]);n=1;t+=2e5;await r.demande(T);
 const c={jour:new Date(t).toISOString().slice(0,10)},s=n,neuf=()=>new Relais('S',{lire:async k=>k==='compte:trains'?{...c}:{recu:t-4e4,corps:'v'},ecrire:async()=>{}},{fetch:f,maintenant:()=>t});
 Object.assign(c,{n:300,rapides:299});assert.notEqual((await neuf().demande(V)).corps,'v');Object.assign(c,{n:300,rapides:300});assert.equal((await neuf().demande(V)).corps,'v');
 const D=new Relais('S',boite,{fetch:f,maintenant:()=>t}),d=async(n,rapides,h)=>{D.comptes.clear();M.set('compte:trains',{jour:'2026-12-27',n,rapides});return Math.round(await D.duree(T,{max:900,rapides:300},Date.parse('2026-12-27T00:00Z')+h*36e5)/1e3)};
 assert.deepEqual([await d(0,0,3),await d(100,0,20),await d(599,0,3)],[126,60,180]);n=2}
t+=3e5;etat=401;assert.equal((await r.demande(T)).corps,'{"n":2}');assert.equal((await r.demande(u('infos'))).status,502);etat=200;
r.comptes.clear();M.set('compte:trains',{jour:'2026-12-25',n:900});t+=3e5;const avant=n;assert.equal((await r.demande(T)).status,200);assert.equal(n,avant);
const vide=new Relais('S',{lire:async k=>k==='compte:trains'?{jour:'2026-12-25',n:900}:undefined,ecrire:async()=>{}},{fetch:f,maintenant:()=>t});assert.equal((await vide.demande(T)).status,429);
const tr=i=>u(`trajet?de=rem&vers=den&avant=0&quand=20261226T04${String(i).padStart(2,'0')}00`);let refus=0;for(let i=0;i<15;i++)if((await r.demande(tr(i),'1.2.3.4')).status===429)refus++;assert.equal(refus,3);assert.equal((await r.demande(tr(20),'5.6.7.8')).status,200)}
/* hors ligne : internet d'abord, sinon la dernière version vue */
{const E={},M=new Map();let net='v1';const q=url=>({url,method:'GET'}),va=async url=>{let r;E.fetch({request:q(url),respondWith:x=>r=x});return r&&await r};
new Function('self','caches','fetch','location','clients',readFileSync(new URL('../docs/app/sw.js',import.meta.url),'utf8'))({addEventListener:(n,f)=>E[n]=f},{open:async()=>({delete:async k=>{for(const u of M.keys())if(u.split('?')[0]===k.url.split('?')[0])M.delete(u)},put:async(k,v)=>M.set(k.url,v),match:async k=>M.get(k.url)})},async()=>{if(!net)throw Error('hors ligne');const r={ok:true,v:net,clone:()=>r};return r},{origin:'https://a.fr'},{});
assert.equal((await va('https://a.fr/x')).v,'v1');net='v2';assert.equal((await va('https://a.fr/x')).v,'v2');net='';assert.equal((await va('https://a.fr/x')).v,'v2');await assert.rejects(va('https://a.fr/y'));assert.equal(await va('https://serveur.workers.dev/api/trains'),undefined)}
/* ni PDF ni secret dans le dépôt */
const D=new URL('..',import.meta.url),F=readdirSync(D,{recursive:true}).filter(f=>!/^(\.git|node_modules)([\\/]|$)/.test(f));
assert.deepEqual(F.filter(f=>/\.(pdf|p12|jks)$|(^|[\\/])(cle\.js|\.dev\.vars)$/.test(f)),[]);
for(const f of F.filter(f=>/\.(js|mjs|html|css|md|jsonc?|ya?ml|xml|java|gradle)$/.test(f)&&!f.endsWith('test.mjs'))){const s=readFileSync(new URL(f.replaceAll('\\','/'),D),'utf8');
  assert.ok(!/CLE_PRIM\s*=|%PDF-/.test(s),f)}
for(const n of['style.css','donnees.js','logique.js','app.js'])assert.ok(lis('index.html').includes(`${n}?v=${createHash('sha256').update(lis(n).replaceAll('\r\n','\n')).digest('hex').slice(0,10)}`),n+' : relancer publier.mjs');
const C=lis('index.html').match(/connect-src ([^;]*)/)[1];assert.equal(C,"'self' https://contre-marche-b.contremarcheb.workers.dev");
console.log('Tout est bon.');
