// Relais vers l'API gratuite d'Île-de-France Mobilités (PRIM) : garde la clé, partage les réponses, tient les quotas.
const PRIM='https://prim.iledefrance-mobilites.fr/marketplace/';
const ZONES={rem:62978,rob:427230,mpa:63244,den:71056,nor:71410,myc:69065,ryr:73699};
// ttl en ms, max de demandes par jour. Quotas PRIM, un par service : 1 000 trains, 4 000 infos, 1 000 trajets (prim.iledefrance-mobilites.fr/fr/notre-offre).
// On s'arrête à 900 : la même clé sert aussi à l'appli privée. Trains : 300 demandes gardées pour les suivis de mission (toutes les 30 s),
// les 600 autres étalées sur ce qui reste de la journée, entre 1 et 3 min.
const ROUTES={
  trains:{ttl:12e4,max:900,rapides:300,url:()=>'requete-ligne?LineRef=STIF:Line::C01743:'},
  infos:{ttl:12e4,max:900,url:()=>'v2/navitia/line_reports/lines/line:IDFM:C01743/line_reports?depth=0&disable_geojson=true'},
  trajet:{ttl:12e4,max:900,url:p=>`v2/navitia/journeys?from=stop_area:IDFM:${ZONES[p.de]}&to=stop_area:IDFM:${ZONES[p.vers]}&datetime_represents=${p.avant==='1'?'arrival':'departure'}&datetime=${p.quand}&data_freshness=realtime&count=3`}};
// Seules ces trois demandes existent. Rien de ce que le téléphone envoie n'est recopié sans contrôle.
export function lireDemande(url){
  const u=new URL(url),nom=u.pathname.match(/^\/api\/(trains|infos|trajet)$/)?.[1];if(!nom)return null;
  if(nom!=='trajet')return{nom,cle:nom,p:{},vite:u.searchParams.get('suivi')==='1',depuis:+u.searchParams.get('depuis')||0};
  const p=Object.fromEntries(['de','vers','avant','quand'].map(k=>[k,u.searchParams.get(k)||'']));
  if(!Object.hasOwn(ZONES,p.de)||!Object.hasOwn(ZONES,p.vers)||p.de===p.vers||!/^[01]$/.test(p.avant)||!/^20\d{6}T[0-2]\d[0-5]\d00$/.test(p.quand=p.quand.replace(/\d\d$/,'00')))return null;
  return{nom,p,cle:['trajet',p.de,p.vers,p.avant,p.quand].join(':')};
}
export class Relais{
  // boite : {lire(cle), ecrire(cle, valeur)}, garde le compte et les deux réponses communes quand le serveur s'endort.
  constructor(cle,boite,{fetch:f=(...a)=>fetch(...a),maintenant=()=>Date.now()}={}){Object.assign(this,{cle,boite,f,maintenant,vues:new Map(),encours:new Map(),visites:new Map(),comptes:new Map()})}
  async compte(nom,t){const jour=new Date(t).toISOString().slice(0,10);let c=this.comptes.get(nom)||await this.boite.lire('compte:'+nom);if(c?.jour!==jour)c={jour,n:0};this.comptes.set(nom,c);return c}
  // Durée de vie d'une réponse. Rapide pendant un suivi, tant qu'il reste de la réserve.
  async duree(d,R,t){if(!R.rapides)return R.ttl;const c=await this.compte(d.nom,t),r=c.rapides||0;if(d.vite&&r<R.rapides)return 3e4;
    return Math.min(18e4,Math.max(6e4,(864e5-t%864e5)/Math.max(1,R.max-R.rapides-(c.n-r))))}
  async demande(d,qui=''){
    const t=this.maintenant(),R=ROUTES[d.nom],commun=d.nom!=='trajet';
    let v=this.vues.get(d.cle);if(!v&&commun){v=await this.boite.lire(d.cle);if(v)this.vues.set(d.cle,v)}
    const servir=v=>d.depuis&&d.depuis===v.recu?{status:204,recu:v.recu}:{status:200,...v}; // déjà sur le téléphone : on ne renvoie rien
    if(v&&t-v.recu<await this.duree(d,R,t))return servir(v);
    // Une même personne ne peut pas vider le quota des trajets : 12 recherches nouvelles par 10 min.
    if(!commun){const L=(this.visites.get(qui)||[]).filter(x=>t-x<6e5);if(L.length>=12)return{status:429};if(this.visites.size>5e3)this.visites.clear();this.visites.set(qui,[...L,t])}
    let e=this.encours.get(d.cle);
    if(!e){e=this.cherche(d,R,t,commun).finally(()=>this.encours.delete(d.cle));this.encours.set(d.cle,e)}
    const r=await e;return r.status===200||!v?r:servir(v); // en panne : la dernière réponse connue, avec son heure
  }
  async cherche(d,R,t,commun){
    const c=await this.compte(d.nom,t),rapide=d.vite&&R.rapides&&t-(this.vues.get(d.cle)?.recu||0)<6e4;
    if(c.n>=R.max)return{status:429};
    const c2={...c,n:c.n+1,...(R.rapides&&{rapides:(c.rapides||0)+(rapide?1:0)})};this.comptes.set(d.nom,c2);await this.boite.ecrire('compte:'+d.nom,c2);
    let r;try{r=await this.f(PRIM+R.url(d.p),{headers:{apikey:this.cle},signal:AbortSignal.timeout(2e4)})}catch{return{status:504}}
    if(!r.ok)return{status:r.status===404?404:r.status===429?429:502}; // 401 et 403 restent entre le serveur et moi
    const v={corps:await r.text(),recu:t};if(this.vues.size>300)this.vues.clear();this.vues.set(d.cle,v);
    if(commun)await this.boite.ecrire(d.cle,v);return{status:200,...v};
  }
}
export const entetes=origine=>({'access-control-allow-origin':origine,'access-control-expose-headers':'x-recu','vary':'origin','cache-control':'no-store','x-content-type-options':'nosniff','content-type':'application/json; charset=utf-8'});
