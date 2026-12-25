import{lireTrains,LIGNE_LIVE,RANG,BLOC,prochains,chemin,enLigne,garesCoupees,ecarte,lireInfos,lireItineraires,offreDu}from'./logique.js';
import{SERVEUR}from'./config.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches,large=matchMedia('(min-width:720px)');
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const hm=m=>{const h=Math.floor(m/60),r=m%60;return h?`${h}\u00a0h\u00a0${String(r).padStart(2,'0')}`:`${r}\u00a0min`};
const heure=m=>`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`;
const garde=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
const local=['localhost','127.0.0.1'].includes(location.hostname),api=local?'':SERVEUR,pret=local||!!SERVEUR;

/* serveur : il garde la clé et partage les réponses entre tous les téléphones */
const appel=async u=>{if(!pret)throw'pret';const r=await fetch(api+u,{signal:AbortSignal.timeout(25e3)});if(!r.ok)throw r.status;return{j:await r.json(),recu:Math.min(Date.now(),+r.headers.get('x-recu')||Date.now())}};
const dit=e=>e==='pret'?'Le direct n\'est pas encore en service.':e===429?'Trop de demandes aujourd\'hui. Réessaie plus tard.':typeof e==='number'?`Le direct ne répond pas (erreur ${e}).`:'Pas de réponse. Vérifie ta connexion internet.';

/* navigation */
const ONGLETS=[['live','Live','M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 11h14M8 16l-3 5M16 16l3 5'],['aller','Trajet','M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4'],['docs','Documents','M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7']];
$('#nav').innerHTML=ONGLETS.map(([id,n,d])=>`<button data-id="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
function ouvre(){const h=location.hash.slice(1),id=ONGLETS.some(o=>o[0]===h)?h:'live';$$('main>section').forEach(s=>s.hidden=s.id!==id);
  $$('#nav button').forEach(b=>b.dataset.id===id?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0);if(id==='aller')trajet();if(id==='docs')peintDocs()}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)location.hash=b.dataset.id};

/* live */
const nomLive=g=>esc(g.replace(/^(Aéroport) Charles de Gaulle (?:(1)|T).*/,(m,a,un)=>`${a} CDG ${un||2}`));
let trains=null,infos=null,recu=0,essai=0,essaiInfos=0,panne='',panneInfos='',bloque=false,enCours=false,vuDirect='';
const maintenantDe=t=>{const d=new Date(t);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,19).replace(/[-:]/g,'')},maintenant=()=>maintenantDe(Date.now()),heureDe=t=>{const d=new Date(t);return heure(d.getHours()*60+d.getMinutes())};
const dateNav=t=>{const d=new Date(t.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d).*/,'$1-$2-$3T$4:$5'));return isNaN(d)?'':`${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})} à ${heureDe(d)}`};
const GENRES={travaux:'Travaux',bagage:'Bagage oublié',voyageur:'Incident voyageur',incident:'Incident'};
const picto=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${{travaux:'M10 4h4l4 16H6zM8.6 10h6.8M7.4 15h9.2M3 20h18',bagage:'M4 9h16v11H4zM9 9V5h6v4M4 14h16',voyageur:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',incident:'M12 3l10 18H2zM12 10v5M12 18v.01',train:'M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 11h14M8 16l-3 5M16 16l3 5',marche:'M13 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 8l-1 6 4 3 1 5M11 14l-3 7M12 8l-4 2-1 4M12 8l3 3 3 1',attente:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',bus:'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14v.01M16 14v.01'}[k]}"/></svg>`;
const creneau=n=>{const d=dateNav(n.debut),f=dateNav(n.fin);return(f?`${d.replace(' à ',', de ')} à ${f.split(' à ')[1]}`:d).replace(/ h /g,'\u00a0h\u00a0')};
function peintDirect(){const D=$('#direct');let h;$('#majD').disabled=enCours;
  const L=infos||[],A=L.filter(n=>n.actif),V=L.filter(n=>!n.actif),ligne=n=>`<details data-id="${esc(n.id)}"><summary><i class="panneau g-${n.genre}">${picto(n.genre)}</i><span><b>${GENRES[n.genre]}${n.coupe?' : trafic interrompu':n.genre==='travaux'?'':' en cours'}</b><span>${esc(n.titre)}</span>${n.actif?n.motif&&n.genre!=='travaux'?`<small>${esc(n.motif)}</small>`:'':`<small>${creneau(n)}${n.suite?', puis d\'autres dates':''}</small>`}${n.bus?`<small class="busD">${picto('bus')}Bus de remplacement</small>`:''}</span></summary><p class="texteD">${esc(n.texte||'Pas de détail.')}${n.actif&&n.maj?`\n<small>Mis à jour ${dateNav(n.maj)}</small>`:''}</p></details>`;
    h=`<div class="carte"><div class="teteD"><span><b>Infos trafic</b>${recu?'':`<small>${enCours?'Chargement…':'Rien reçu pour l\'instant'}</small>`}</span></div>
    <div role="status">${[panne,panneInfos].filter(Boolean).map(p=>`<p class="non">${p}</p>`).join('')}</div>
    ${infos?`${A.length?A.map(ligne).join(''):'<p>Aucun incident signalé en ce moment.</p>'}${V.length?`<details data-id="avenir"><summary>${V.every(n=>n.genre==='travaux')?'Travaux à venir':'À venir'} (${V.length})</summary>${V.map(ligne).join('')}</details>`:''}`:''}</div>`;
  if(h===vuDirect)return;vuDirect=h;const ouverts=[...D.querySelectorAll('details[open]')].map(d=>d.dataset.id),foyer=document.activeElement?.closest('#direct')&&document.activeElement.id;
  D.innerHTML=h;D.querySelectorAll('details[data-id]').forEach(d=>d.open=ouverts.includes(d.dataset.id));if(foyer)D.querySelector('#'+foyer)?.focus({preventScroll:true})}
/* plan de la ligne */
const GARES_P=[...RANG.keys()],FOURCHE_N=RANG.get('Aulnay-sous-Bois'),FOURCHE_S=RANG.get('Bourg-la-Reine');
let XB,X0,LN;// voies : Mitry et Saint-Rémy à droite, Aéroport et Robinson à gauche
let choix={gare:'Saint-Rémy-lès-Chevreuse'},HP=44;const trainsP=new Map();try{const g=localStorage.getItem('gareLive');if(RANG.has(g))choix={gare:g}}catch{}
const yG=g=>(RANG.get(g)+.5)*HP;
// Abscisse de la voie d'une branche à la hauteur y : elle rejoint le tronc sur la hauteur d'une gare.
function xV(k,y){const a=k<2?((FOURCHE_N+.5)*HP-y)/HP:k>2?(y-(FOURCHE_S+.5)*HP)/HP:0,u=Math.min(1,Math.max(0,a));return X0+(XB[k]-X0)*u*u*(3-2*u)}
const troncon=(a,b)=>BLOC.get(a)===2?BLOC.get(b):BLOC.get(a);
function dessinePlan(coupees){HP=large.matches?34:44;const P=$('#plan');LN=Math.min(230,P.clientWidth-92-(innerWidth<360?96:104));X0=LN+36;XB=[LN+54,LN+18,X0,LN+18,LN+54];P.style.setProperty('--n',LN+'px');
  const seg=[];for(const k of[0,1,2,3,4]){const L=[...(k>2?['Bourg-la-Reine']:[]),...LIGNE_LIVE[k][1],...(k<2?['Aulnay-sous-Bois']:[])];
    L.slice(1).forEach((b,i)=>{const a=L[i],y=yG(a),d=yG(b)-y;let c='';for(let j=0;j<=12;j++)c+=`${j?'L':'M'}${xV(k,y+d*j/12).toFixed(1)} ${(y+d*j/12).toFixed(1)}`;seg.push([c,coupees.has(a)||coupees.has(b)?' coupe':''])})}
  const bouts=new Set(['Saint-Rémy-lès-Chevreuse','Robinson','Mitry - Claye','Aéroport Charles de Gaulle Terminal 3-4-5-6 TGV','Aulnay-sous-Bois','Bourg-la-Reine','Paris Gare du Nord']);
  return`<svg aria-hidden="true"><g></g>${[...seg].sort((a,b)=>!!a[1]-!!b[1]).map(([d,c])=>`<path class="rail${c}" d="${d}"/>`).join('')}${GARES_P.map(g=>`<circle class="${coupees.has(g)?'coupe':''}" cx="${xV(BLOC.get(g),yG(g))}" cy="${yG(g)}" r="${bouts.has(g)?7.5:5}"/>`).join('')}</svg>`
    +GARES_P.map((g,i)=>`<button class="gare${bouts.has(g)?' bout':''}${coupees.has(g)?' coupe':''}" data-gare="${g}" style="top:${i*HP}px">${nomLive(g)}${coupees.has(g)?`<small>${coupees.get(g)}</small>`:''}</button>`).join('')}
function lieuTrain(e){const C=chemin(e.de,e.vers),n=C.length-1,f=e.part*n,i=Math.min(n-1,Math.floor(f)),a=C[Math.max(0,i)],b=C[Math.max(0,i)+1]||a,y=yG(a)+(yG(b)-yG(a))*(n?f-i:0);return{y,x:xV(troncon(a,b),y),entre:n&&e.part?[a,b]:null}}
// Chaque seconde : les trains glissent, les étiquettes s'écartent si elles se touchent.
function avance(){const E=enLigne(trains,Date.now()).filter(e=>RANG.has(e.de)&&RANG.has(e.vers)).map(e=>({...e,...lieuTrain(e)})).sort((a,b)=>a.y-b.y||(a.nom<b.nom?-1:1)),vus=new Set(),cotes=ecarte(E.map(e=>e.y),30);
  for(const k of['N','S']){const M=E.filter(e=>e.sens===k),Y=ecarte(M.map(e=>e.y),20);M.forEach((e,i)=>e.y=Y[i])}
  $('#enRoute').textContent=`${E.length} trains en ligne`;
  E.forEach((e,i)=>{vus.add(e.nom);let o=trainsP.get(e.nom);
    if(!o){const b=document.createElement('button');b.dataset.train=e.nom;b.innerHTML=`<i><svg viewBox="0 0 24 24"><path d="${e.sens==='N'?'M5 15l7-7 7 7':'M5 9l7 7 7-7'}"/></svg></i><span></span>`;o={b,i:b.firstChild,s:b.lastChild,l:document.createElementNS('http://www.w3.org/2000/svg','path')};$('#plan>svg>g').append(o.l);trainsP.set(e.nom,o);$('#plan').append(b)}
    const cote=cotes[i],x=e.x+(e.sens==='N'?-9:9),tard=e.retard>=2,txt=o.i.innerHTML+esc(e.nom)+(tard?`<b>+${e.retard}</b>`:'');o.l.setAttribute('class',`lien2${tard?' tard':''}${choix.train===e.nom?' vu':''}`);o.l.setAttribute('d',`M${x.toFixed(1)} ${e.y.toFixed(1)}L${LN+80} ${cote.toFixed(1)}H${LN+92}`);
    o.b.className='train'+(tard?' tard':'');o.b.style.transform=`translateY(${e.y.toFixed(1)}px)`;o.i.style.transform=`translateX(${x.toFixed(1)}px)`;o.s.style.transform=`translateY(${(cote-e.y).toFixed(1)}px)`;
    if(o.txt!==txt){o.txt=txt;o.s.innerHTML=txt}
    const dit=`Train ${e.nom} vers ${nomLive(e.fin)}, ${tard?`${e.retard} min de retard`:'à l\'heure'}, ${e.entre?`entre ${nomLive(e.entre[0])} et ${nomLive(e.entre[1])}`:nomLive(e.de)}`;if(o.dit!==dit){o.dit=dit;o.b.setAttribute('aria-label',dit)}
    o.b.setAttribute('aria-pressed',choix.train===e.nom)});
  for(const[n,o]of trainsP)if(!vus.has(n)){trainsP.delete(n);o.l.remove();o.b.classList.add('part');setTimeout(()=>o.b.remove(),300)}}
function peintVolet(){const t=Date.now(),V=$('#volet');let h;if(!large.matches&&!V.classList.contains('flotte'))return;
  if(choix.train){const T=trains.find(x=>x.nom===choix.train),e=enLigne(trains,t).find(x=>x.nom===choix.train&&RANG.has(x.de)&&RANG.has(x.vers));
    if(!T)h=`<button class="fermeV" aria-label="Fermer">×</button><h2 tabindex="-1">${esc(choix.train)}</h2><p class="vide">Ce train n'est plus dans le direct.</p>`;
    else{const l=e&&lieuTrain(e),A=T.arrets.filter((c,i,L)=>!c.passe||c===L.findLast(x=>x.passe));
      h=`<button class="fermeV" aria-label="Fermer">×</button><h2 tabindex="-1">${esc(T.nom)}</h2><p>${e?`Vers <b>${nomLive(e.fin)}</b><br>${l.entre?`Entre ${nomLive(l.entre[0])} et ${nomLive(l.entre[1])}`:`${e.quai?'À quai à':'À'} ${nomLive(e.de)}`}<br><b class="${e.retard>=2?'tard':'ok'}">${e.retard>=2?`${e.retard} min de retard`:'À l\'heure'}</b>`:'Arrivé, ou plus de nouvelles depuis 20 min.'}</p>
      <ul class="arretsT">${A.map(c=>`<li class="${c.sup?'non':c.passe?'passe':''}"><span class="num">${heureDe(c.reel)}</span><b>${nomLive(c.gare)}</b><small>${c.passe?'passé':c.sup?'supprimé':c.voie?`voie ${esc(c.voie)}`:''}</small></li>`).join('')}</ul>`}}
  else{const P=prochains(trains,choix.gare,t);
    const un=p=>{const m=Math.max(0,Math.floor((p.reel-t)/6e4));return`<li><b class="num ${p.sup?'non':''}">${p.sup?'Supprimé':p.quai?'À quai':m?`${m} min`:'Imminent'}</b><span><b>${p.arrivee?'Terminus ici':nomLive(p.fin)}</b><small>${heureDe(p.reel)}, ${esc(p.nom)}${p.voie?`, voie ${esc(p.voie)}`:''}${p.court?', train court':''}${!p.sup&&p.retard>=2?`<br><span class="tard">${p.retard} min de retard</span>`:''}</small></span></li>`};
    h=`<button class="fermeV gareV" aria-label="Fermer">×</button><h2 tabindex="-1">Prochains trains</h2><label>Gare<select id="gareL">${LIGNE_LIVE.map(([b,L])=>`<optgroup label="${b}">${L.map(g=>`<option value="${g}" ${g===choix.gare?'selected':''}>${nomLive(g)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="sensD">${[['N','Vers le nord'],['S','Vers le sud']].map(([k,n])=>{const L=P.filter(p=>p.sens===k).slice(0,3);return`<div><h3>${n}</h3>${L.length?`<ul class="proch">${L.map(un).join('')}</ul>`:'<p class="vide">Aucun train annoncé.</p>'}</div>`}).join('')}</div>`}
  if(V.dataset.h===h||document.activeElement?.id==='gareL'&&V.dataset.c===JSON.stringify(choix))return;V.dataset.h=h;V.dataset.c=JSON.stringify(choix);$('#voletC').innerHTML=h}
let traceP='';
function peintLigne(){const ok=trains&&Date.now()-recu<6e5;$('#ligneD').hidden=!ok;if(!ok||$('#live').hidden)return;
  const c=garesCoupees(trains,Date.now(),infos||[]),cle2=large.matches+$('#plan').clientWidth+[...c].join();
  if(cle2!==traceP){traceP=cle2;trainsP.clear();$('#plan').innerHTML=dessinePlan(c);$('#plan').style.height=GARES_P.length*HP+'px'}
  $$('#plan .gare').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gare===choix.gare));avance();peintVolet();repere()}
// Sur téléphone, le volet monte du bas ; sur grand écran, il reste à côté du plan.
function choisit(c,flotte){choix=c;const V=$('#volet');if(c.gare)try{localStorage.setItem('gareLive',c.gare)}catch{}
  if(flotte!=null&&!large.matches&&flotte!==V.classList.contains('flotte'))V.classList.toggle('flotte',flotte)
  document.activeElement?.id==='gareL'&&V.removeAttribute('data-c');peintLigne();V.scrollTop=0}
let rendre=null;
$('#plan').onclick=e=>{const b=e.target.closest('button');if(!b)return;rendre=b;choisit(b.dataset.train?{train:b.dataset.train}:{gare:b.dataset.gare},true);$('#volet h2').focus({preventScroll:true});
  if(!large.matches){const d=(b.querySelector('span')||b).getBoundingClientRect().bottom-(innerHeight-$('nav').offsetHeight-$('#volet').offsetHeight-16);if(d>0)scrollBy({top:d,behavior:calme?'auto':'smooth'})}};
const gareGardee=()=>{try{const g=localStorage.getItem('gareLive');if(RANG.has(g))return g}catch{}return'Saint-Rémy-lès-Chevreuse'};
$('#prochB').onclick=e=>{rendre=e.target;choisit({gare:choix.gare||gareGardee()},true);$('#volet h2').focus({preventScroll:true})};
const fermeVolet=()=>{choisit({gare:choix.gare||gareGardee()},false);rendre?.isConnected&&rendre.focus({preventScroll:true})};
$('#volet').onclick=e=>{if(e.target.closest('.fermeV'))fermeVolet()};$('#volet').onchange=e=>{if(e.target.id==='gareL'){choisit({gare:e.target.value});$('#gareL').focus({preventScroll:true})}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#live').hidden&&(choix.train||$('#volet').classList.contains('flotte')))fermeVolet()});
// Le volet suit le doigt vers le bas ; lâché assez loin ou assez vite, il se ferme.
{const V=$('#volet');let g=null;const fin=e=>{if(!g)return;const d=g.d,vite=d/Math.max(1,e.timeStamp-g.t);g=null;V.style.transition=V.style.transform='';if(e.type==='pointerup'&&(d>90||d>24&&vite>.5))fermeVolet()};
  V.onpointerdown=e=>{if(large.matches||!e.target.closest('.poignee,h2'))return;g={y:e.clientY,t:e.timeStamp,d:0};V.setPointerCapture(e.pointerId);V.style.transition='none'};
  V.onpointermove=e=>{if(g)V.style.transform=`translateY(${g.d=Math.max(0,e.clientY-g.y)}px)`};V.onpointerup=V.onpointercancel=fin}
const hautPlan=()=>large.matches?140:76;
$('#allerA').onclick=e=>{const b=e.target.closest('button');if(b)scrollTo({top:$('#plan').getBoundingClientRect().top+scrollY+b.dataset.g*HP-hautPlan(),behavior:calme?'auto':'smooth'})};
// Le sélecteur montre la partie de la ligne qu'on regarde.
function repere(){if($('#ligneD').hidden||$('#live').hidden)return;const g=(hautPlan()+HP*2-$('#plan').getBoundingClientRect().top)/HP,B=$$('#allerA button'),n=Math.max(0,B.findLastIndex(b=>g>=+b.dataset.g));B.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
addEventListener('scroll',repere,{passive:true});
large.addEventListener('change',()=>{$('#volet').classList.remove('flotte');peintLigne()});
let tour=0;
function seconde(){charge();tour++;if($('#live').hidden||document.hidden)return;
  const s=Math.round((Date.now()-recu)/1e3),P=$('#pouls');P.hidden=!recu;if(recu){P.classList.toggle('vieux',s>300);P.lastChild.textContent=s>300?`Dernières données à ${heureDe(recu)}`:'Actualisé toutes les 2 minutes'}
  if(!$('#ligneD').hidden&&trains){avance();if(tour%5===0)peintLigne()}}
// Trains toutes les 2 min, infos toutes les 10 min, seulement quand l'écran est regardé : c'est aussi le rythme du serveur.
async function charge(force){
  if(enCours||!force&&(document.hidden||$('#live').hidden))return;
  const t=Date.now(),vT=force||t-essai>=12e4,vI=force||t-essaiInfos>=6e5;if(!vT&&!vI)return;
  enCours=true;if(vT)essai=t;if(vI)essaiInfos=t;peintDirect();
  const[a,b]=await Promise.allSettled([vT?appel('/api/trains').then(x=>({recu:x.recu,T:lireTrains(x.j)})):null,vI?appel('/api/infos').then(x=>lireInfos(x.j,maintenant())):null]);
  enCours=false;
  if(a.reason)panne=dit(a.reason);else if(a.value){trains=a.value.T;recu=a.value.recu;panne=''}
  if(b.reason)panneInfos=`Infos trafic : ${dit(b.reason)}`;else if(b.value){infos=b.value;panneInfos=''}
  if(panne&&panneInfos.endsWith(panne))panneInfos='';
  peintDirect();peintLigne()}
$('#versAller').onclick=()=>location.hash='aller';$('#majD').onclick=()=>charge(true);

/* trajet */
const TERM={rem:'Saint-Rémy',rob:'Robinson',mpa:'Massy-Palaiseau',den:'Denfert-Rochereau',nor:'Gare du Nord',myc:'Mitry-Claye',ryr:'Aéroport CDG 2'};
const options=(x,sauf)=>Object.entries(TERM).filter(([k])=>k!==sauf).map(([k,n])=>`<option value="${k}" ${k===x?'selected':''}>${n}</option>`).join('');
const met=()=>{const m=maintenant();$('#tJour').value=`${m.slice(0,4)}-${m.slice(4,6)}-${m.slice(6,8)}`;$('#tHeure').value=`${m.slice(9,11)}:${m.slice(11,13)}`};
let quand='N',tourT=0,de=garde('de'),vers=garde('vers');if(!TERM[de])de='rem';if(!TERM[vers]||vers===de)vers=de==='den'?'rem':'den';
const cacheT=new Map();$('#tMarche').value=garde('marche')??5;
// Une étape = une ligne : l'heure où on monte, ce qu'on prend, d'où à où.
const etapesT=i=>{const E=i.etapes.filter(x=>x.nom),nu=x=>esc(x.replace(/^Gare d(e |u |')/,''));
  return`<ol class="route">${E.map(x=>`<li class="r-${x.genre}"><b class="num">${heureDe(x.dep)}</b><i>${picto(x.genre)}</i><span><b>${esc(x.nom)}</b><small>${nu(x.de)} → ${nu(x.a)}</small></span></li>`).join('')}<li class="r-fin"><b class="num">${heureDe(E.at(-1).arr)}</b><i></i><span><b>${nu(E.at(-1).a)}</b></span></li></ol>`};
async function trajet(){
  const tour=++tourT,avant=quand==='V',Z=$('#reponse');if(quand==='N')met();$('#quandC').hidden=quand==='N';
  $$('#quand button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===quand));
  $('#tDe').innerHTML=options(de,'');$('#tVers').innerHTML=options(vers,de);garde('de',de);garde('vers',vers);
  if(!$('#tJour').value||!$('#tHeure').value)return Z.innerHTML='<p class="vide">Choisis un jour et une heure.</p>';
  const marche=Math.min(60,Math.max(0,+$('#tMarche').value||0))*6e4,q=+new Date(`${$('#tJour').value}T${$('#tHeure').value}`)+(avant?0:marche);garde('marche',marche/6e4);
  if(q<Date.now()-3e5)return Z.innerHTML='<p>Cette heure est passée.</p><button class="voir" data-now>Partir maintenant</button>';
  const u=`/api/trajet?de=${de}&vers=${vers}&avant=${+avant}&quand=${maintenantDe(q)}`;
  Z.innerHTML='<p class="vide">Recherche du trajet…</p>';
  await new Promise(x=>setTimeout(x,400));if(tour!==tourT)return; // laisse finir la saisie
  try{let c=cacheT.get(u);if(!c||Date.now()-c.t>6e4)cacheT.set(u,c={t:Date.now(),I:lireItineraires((await appel(u)).j)});if(tour!==tourT)return;
    const I=[...c.I];if(avant)I.sort((x,z)=>z.dep-x.dep);if(!I.length)throw 404;
    const i=I[0],debut=(avant?i.dep:q)-marche,tard=avant&&debut<Date.now()-6e4;
    Z.innerHTML=`<p class="doux">${avant?'Pars à':'Tu arrives à'}</p><p class="grandH num">${heureDe(avant?debut:i.arr)}</p>
      <p class="sousH">${avant?`Arrivée à ${heureDe(i.arr)}`:`${hm(Math.ceil((i.arr-debut)/6e4))} en tout`}</p>
      ${tard?'<p class="non">Trop tard, cette heure est passée.</p><button class="voir" data-now>Partir maintenant</button>':''}
      ${etapesT(i)}${I[1]?`<details class="autre"><summary>Autre possibilité</summary>${etapesT(I[1])}</details>`:''}<small>Temps réel, vu à ${heureDe(c.t)}. Marche jusqu'au quai comprise.</small>`}
  catch(x){if(tour===tourT)Z.innerHTML=`<p class="non">${x===404?'Aucun trajet trouvé à cette heure.':dit(x)}</p><button class="voir" data-encore>Réessayer</button>`}}
$('#trajet').oninput=e=>{if(e.target.id==='tDe'){const x=e.target.value;if(x===vers)vers=de;de=x}else if(e.target.id==='tVers')vers=e.target.value;trajet()};
$('#inverse').onclick=()=>{[de,vers]=[vers,de];trajet()};
$('#quand').onclick=e=>{const b=e.target.closest('button');if(b){quand=b.dataset.v;trajet()}};
$('#reponse').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.now!=null)quand='N';trajet()};

/* documents : l'appli n'en contient aucun, elle ouvre l'intranet RATP qui demande l'identification */
const RATP='https://guepard.ratp.net/OTCS/llisapi.dll/Open/',jourDe=iso=>new Date(iso+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const lienD=(u,t,p)=>`<a class="source" href="${u}" target="_blank" rel="noopener noreferrer"><span><b>${t}</b><small>${p}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5H5v14h14v-4M13 5h6v6M19 5l-9 9"/></svg></a>`;
function peintDocs(){if(!$('#dJour').value)$('#dJour').value=maintenant().replace(/^(\d{4})(\d\d)(\d\d).*/,'$1-$2-$3');const j=$('#dJour').value,o=j&&offreDu(j);
  $('#dFiches').innerHTML=o?lienD(RATP+'rer_offre_'+o,'Fiches horaires et fiches de travail',`Dossier du ${jourDe(j)}`):`<p class="vide">Pas de dossier connu pour ce jour. Passe par la documentation de la ligne B.</p>`}
$('#dJour').onchange=peintDocs;
$('#dAutres').innerHTML=lienD(RATP+'RERB','Documentation de la ligne B','Règles, consignes, tableaux')+lienD('https://urbangroup.ratp.net/ratp-group/siroccoligneb','Sirocco ligne B','Espace de la ligne sur Urban Group');

/* démarrage */
setInterval(seconde,1e3);addEventListener('hashchange',()=>{ouvre();charge();peintLigne()});
// Toujours la dernière version : au retour dans l'appli après 6 h, la page se recharge.
const ne=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine&&Date.now()-ne>216e5)location.reload();else charge()});
if('serviceWorker'in navigator&&!local)navigator.serviceWorker.register('sw.js').catch(()=>{}); // sans lui, l'appli marche quand même en ligne
ouvre();peintDirect();charge();
