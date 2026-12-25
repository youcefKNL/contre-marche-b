// Calculs sans affichage : testés par outils/test.mjs
function lireTrains(J){
  const V=J.Siri.ServiceDelivery.EstimatedTimetableDelivery[0].EstimatedJourneyVersionFrame?.[0]?.EstimatedVehicleJourney||[];
  const arret=passe=>c=>({gare:c.StopPointName?.[0]?.value||'',passe,quai:!!c.VehicleAtStop,sup:[c.ArrivalStatus,c.DepartureStatus].includes('CANCELLED'),voie:(c.ArrivalPlatformName||c.DeparturePlatformName)?.value||'',
    prevu:Date.parse(c.AimedArrivalTime||c.AimedDepartureTime),part:Date.parse(c.ActualDepartureTime||c.ExpectedDepartureTime||c.ActualArrivalTime||c.ExpectedArrivalTime||c.AimedArrivalTime),reel:Date.parse(c.ActualArrivalTime||c.ExpectedArrivalTime||c.ActualDepartureTime||c.ExpectedDepartureTime||c.AimedArrivalTime||c.AimedDepartureTime)});
  return V.map(j=>({nom:j.TrainNumbers?.TrainNumberRef?.[0]||'',court:/short/i.test(j.VehicleFeatureRef),arrets:[...(j.RecordedCalls?.RecordedCall||[]).map(arret(true)),...(j.EstimatedCalls?.EstimatedCall||[]).map(arret(false))]}));
}
// La ligne du nord au sud, noms du direct : ils servent au sens des trains et au plan.
const LIGNE_LIVE=[['Branche Mitry',['Mitry - Claye','Villeparisis - Mitry-le-Neuf','Vert Galant','Sevran - Livry']],
['Branche Aéroport',['Aéroport Charles de Gaulle Terminal 3-4-5-6 TGV','Aéroport Charles de Gaulle 1 (Terminal 3)','Parc des Expositions','Villepinte','Sevran Beaudottes']],['Tronc commun',['Aulnay-sous-Bois','Le Blanc-Mesnil','Drancy','Le Bourget','La Courneuve - Aubervilliers','La Plaine Stade de France','Paris Gare du Nord','Châtelet Les Halles','Saint-Michel Notre-Dame','Luxembourg','Port-Royal','Denfert Rochereau','Cité Universitaire','Gentilly','Laplace','Arcueil - Cachan','Bagneux','Bourg-la-Reine']],
['Branche Robinson',['Sceaux','Fontenay-aux-Roses','Robinson']],['Branche Saint-Rémy',['Parc de Sceaux','La Croix de Berny','Antony','Fontaine Michalon','Les Baconnets','Massy - Verrières','Massy-Palaiseau','Palaiseau','Palaiseau-Villebon','Lozère','Le Guichet','Orsay-Ville','Bures-sur-Yvette','La Hacquinière','Gif-sur-Yvette','Courcelle sur Yvette','Saint-Rémy-lès-Chevreuse']]];
const RANG=new Map(LIGNE_LIVE.flatMap(b=>b[1]).map((g,i)=>[g,i]));
const sensLive=A=>RANG.get(A[0].gare)<RANG.get(A.at(-1).gare)?'S':'N',retardLive=c=>Math.round((c.reel-c.prevu)/6e4);
// Trains attendus à une gare, le plus proche d'abord. fin : terminus réel ; arrivee : il s'arrête là.
function prochains(T,gare,t){
  return T.flatMap(({nom,court,arrets:A})=>{const i=A.findIndex(c=>c.gare===gare),c=A[i];if(!c||c.passe||c.reel<t-6e4&&!c.quai)return[];
    const suite=A.slice(i).filter(x=>!x.sup),fin=suite.at(-1)||A.at(-1);
    return[{nom,court,sens:sensLive(A),reel:c.reel,retard:retardLive(c),voie:c.voie,quai:c.quai,sup:c.sup,fin:fin.gare,arrivee:!c.sup&&fin===c}]}).sort((a,b)=>a.reel-b.reel);
}
// Gares traversées de a à b, dans l'ordre, en passant par la bonne branche.
const BLOC=new Map(LIGNE_LIVE.flatMap(([,L],k)=>L.map(g=>[g,k])));
function chemin(a,b){
  const A=BLOC.get(a),B=BLOC.get(b);if(A==null||B==null||A!==B&&(A<2&&B<2||A>2&&B>2))return[a,b];
  const L=[Math.min(A,B)<2&&Math.min(A,B),2,Math.max(A,B)>2&&Math.max(A,B)].filter(k=>k!==false).flatMap(k=>LIGNE_LIVE[k][1]),i=L.indexOf(a),j=L.indexOf(b);
  return i<=j?L.slice(i,j+1):L.slice(j,i+1).reverse();
}
// Trains en ligne : à quai au départ, ou partis, pas arrivés et vus depuis moins de 20 min. de, vers : gares qui encadrent le train ; part : fraction du trajet.
function enLigne(T,t){
  return T.flatMap(({nom,arrets:A})=>{const vu=A.findLast(c=>c.passe),quai=A.find(c=>c.quai&&!c.sup),suite=A.filter(c=>!c.passe&&!c.sup),de=quai||vu,n=suite.find(c=>c!==quai);if(!de||!suite.length||!quai&&t-vu.part>12e5)return[];
    const a=!n?0:quai&&t<quai.part?0:Math.min(.94,Math.max(0,(t-de.part)/Math.max(3e4,n.reel-de.part)));
    return[{nom,sens:sensLive(A),de:de.gare,vers:(n||de).gare,part:a,quai:!!quai&&!a,fin:suite.at(-1).gare,retard:retardLive(suite[0])}]});
}
// Écarte des positions triées pour laisser au moins `pas` entre elles, chaque groupe restant centré sur sa vraie place.
function ecarte(Y,pas){
  const G=[];Y.forEach((y,i)=>{G.push({s:y-i*pas,n:1});while(G.length>1&&G.at(-2).s/G.at(-2).n>G.at(-1).s/G.at(-1).n){const g=G.pop();G.at(-1).s+=g.s;G.at(-1).n+=g.n}});
  return G.flatMap(g=>Array(g.n).fill(g.s/g.n)).map((z,i)=>z+i*pas);
}
// Gares où tous les passages de l'heure qui vient sont supprimés.
// Gares citées dans une annonce, dans l'ordre du texte.
const norme=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const COURTS={'gare du nord':'Paris Gare du Nord','chatelet':'Châtelet Les Halles','saint michel':'Saint-Michel Notre-Dame','denfert':'Denfert Rochereau','massy':'Massy-Palaiseau','saint remy':'Saint-Rémy-lès-Chevreuse','st remy':'Saint-Rémy-lès-Chevreuse','mitry':'Mitry - Claye','aulnay':'Aulnay-sous-Bois','orsay':'Orsay-Ville','la plaine':'La Plaine Stade de France'};
const NOMS_G=new Map([...Object.entries(COURTS),...[...RANG.keys()].map(g=>[norme(g),g])]);
const RE_G=new RegExp(`\\b(?:((?:aerop\\w*|roissy|cdg)(?: (?:c|ch|charles|de|gaulle|roissy|cdg|terminal|tgv|\\d))*)|(${[...NOMS_G.keys()].sort((a,b)=>b.length-a.length).join('|')}))\\b`,'g');
const garesCitees=x=>[...norme(x).matchAll(RE_G)].map(m=>m[1]?/(cdg|gaulle) 1/.test(m[1])?'Aéroport Charles de Gaulle 1 (Terminal 3)':'Aéroport Charles de Gaulle Terminal 3-4-5-6 TGV':NOMS_G.get(m[2]));
const BOUTS_L=new Set(['Mitry - Claye','Aéroport Charles de Gaulle Terminal 3-4-5-6 TGV','Robinson','Saint-Rémy-lès-Chevreuse']);
// Gares à l'intérieur des coupures annoncées ; les deux gares citées restent desservies, sauf un bout de ligne.
function coupuresAnnoncees(infos){
  const R=new Set();
  for(const n of infos)if(n.actif&&n.coupe)for(const[,x]of(n.titre+'\n'+n.texte).matchAll(/(?:interrompu|interruption)(.*?)(?=perturb|\n|$)/gi)){
    const G=garesCitees(x);for(let i=0;i<G.length;i+=2){const[a,b]=G[i+1]?[G[i],G[i+1]]:[G[i-2],G[i]];if(a)chemin(a,b).forEach((g,k,L)=>{if(k&&k<L.length-1||BOUTS_L.has(g))R.add(g)})}}
  return R;
}
// Gare -> ce qu'on en dit. Un train attendu depuis plus de 3 min sans être vu ne prouve pas que la gare est desservie.
function garesCoupees(T,t,infos=[]){
  const n=new Map(),R=new Map();
  for(const{arrets}of T){const suivant=arrets.find(c=>!c.passe&&!c.sup),perdu=suivant&&!suivant.quai&&suivant.reel<t-18e4;
    for(const c of arrets)if(!c.passe&&c.reel>=t&&c.reel<t+36e5&&(c.sup||!perdu))n.set(c.gare,(n.get(c.gare)??true)&&c.sup)}
  for(const g of coupuresAnnoncees(infos))R.set(g,n.get(g)===false?'Trains rares':'Non desservie');
  for(const[g,sup]of n)if(sup)R.set(g,'Non desservie');
  return R;
}
const ENTITES={lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',amp:'&'};
const texteSimple=h=>h.replace(/<br\s*\/?>|<\/(p|li|div)>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi,(m,d,x,n)=>n?ENTITES[n]??m:String.fromCodePoint(d?+d:parseInt(x,16))).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
// Infos trafic : une par événement, en cours d'abord, la plus récente en tête. maintenant : AAAAMMJJTHHMMSS, heure de Paris.
function lireInfos(J,maintenant){
  const vus=new Map();
  for(const d of J.disruptions||[]){
    if(d.tags?.includes('Ascenseur'))continue;
    const P=(d.application_periods||[]).filter(p=>p.end>maintenant).sort((a,b)=>a.begin<b.begin?-1:1);if(!P.length)continue;
    const msg=t=>d.messages?.find(m=>m.text&&m.channel?.types?.includes(t))?.text,texte=texteSimple(msg('web')||msg('email')||'');
    const n={id:d.disruption_id||d.id,titre:(msg('title')||msg('notification')||d.cause||'Information').replace(/^RER B\s*:\s*/,'').replace(/<-?>/g,'↔').replace(/\s*-?\s*(Toute l'année|\d\d\/\d\d-\d\d\/\d\d)$/,''),texte,motif:(texte.match(/Motif\s*:\s*(.+)/)?.[1]||'').replace(/\.$/,''),maj:d.updated_at||'',debut:P[0].begin,fin:P[0].end,suite:P.length>1,actif:P[0].begin<=maintenant};
    const m=(n.motif||d.cause||'')+' '+n.titre;n.genre=d.cause==='travaux'||/travaux/i.test(m)?'travaux':/bagage|colis/i.test(m)?'bagage':/malaise|voyageur|personne/i.test(m)?'voyageur':'incident';
    n.coupe=/interrompu|interruption/i.test(texte+n.titre);n.bus=/bus de (remplacement|substitution)/i.test(texte);
    const v=vus.get(n.id);if(!v||n.debut<v.debut)vus.set(n.id,n);
  }
  return[...vus.values()].sort((a,b)=>b.actif-a.actif||(a.actif?b.maj.localeCompare(a.maj):a.debut.localeCompare(b.debut)));
}
// Itinéraires en temps réel (Navitia), le premier arrivé en tête, sans les trajets tout à pied.
const dateN=t=>+new Date(+t.slice(0,4),t.slice(4,6)-1,+t.slice(6,8),+t.slice(9,11),+t.slice(11,13),+t.slice(13,15));
function lireItineraires(J){
  const lieu=x=>(x?.name||'').replace(/ \([^()]*\)$/,'');
  return(J.journeys||[]).filter(j=>j.sections?.some(s=>s.type==='public_transport')).map(j=>({dep:dateN(j.departure_date_time),arr:dateN(j.arrival_date_time),
    etapes:j.sections.map(s=>{const i=s.display_informations||{},bus=/bus/i.test(i.commercial_mode||''),pt=s.type==='public_transport';
      return{genre:pt?bus?'bus':'train':s.type==='waiting'?'attente':'marche',nom:!pt?'':bus&&i.label==='B'?'Bus de remplacement':`${(i.commercial_mode||'').replace('Train ','')} ${i.label||i.code||''}`.trim(),vers:lieu({name:i.direction}),de:lieu(s.from),a:lieu(s.to),dep:dateN(s.departure_date_time),arr:dateN(s.arrival_date_time)}}).filter(e=>e.arr-e.dep>=6e4)}))
    .sort((a,b)=>a.arr-b.arr||b.dep-a.dep);
}
function offreDu(iso){
  const j=new Date(iso+'T12:00').getDay();
  if(['2026-12-25','2026-12-27','2027-01-01'].includes(iso))return'LBDIINES_GF_27';
  if(iso==='2026-12-26')return'LBSAINES_GF_27';
  if(iso==='2026-12-31')return'LBJODORETTE_NF_26';
  if(iso>='2026-12-28'&&iso<='2026-12-30')return'LBJODORETTE_S53';
  if(j===0)return iso==='2026-12-20'||iso>='2027-01-03'&&iso<='2027-02-07'?'LBDIDAENERYS_2027':null;
  if(j===6)return iso>='2027-01-02'&&iso<='2027-02-06'?'LBSADAENERYS_2027':null;
  return iso>='2027-01-04'&&iso<='2027-03-03'?(j===5?'LBJOCHARLINE_UM_27':'LBJOCHARLINE_US_27'):null;
}
export{lireTrains,LIGNE_LIVE,RANG,sensLive,prochains,BLOC,chemin,enLigne,ecarte,norme,COURTS,NOMS_G,RE_G,garesCitees,BOUTS_L,coupuresAnnoncees,garesCoupees,ENTITES,texteSimple,lireInfos,dateN,lireItineraires,offreDu};
