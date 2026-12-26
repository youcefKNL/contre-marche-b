const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const hm=m=>{m=Math.round(m*2)/2;const h=Math.floor(m/60),r=m%60;return h?`${h}\u00a0h\u00a0${String(Math.floor(r)).padStart(2,'0')}${r%1?',5':''}`:`${String(r).replace('.',',')}\u00a0min`};
const heure=m=>{m=(m%1440+1440)%1440;return`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`};
const ms=s=>{s=Math.round(s);return`${Math.floor(s/60)} min${s%60?` ${String(s%60).padStart(2,'0')} s`:''}`};
const val=id=>{const v=$('#'+id).value;return v?+v.slice(0,2)*60+ +v.slice(3,5):null};
const etat={repos:'n',sens:'A',quandT:'N',quand:'v',branche:'S',marche:'C',action:'D',elem:'2'},maj={};
const barre=(nom,txt,part,c,i=0,rep)=>`<div class="ligne"><span>${nom}</span><b class="num">${txt}</b><div class="piste"><div class="barre" style="--c:var(--${c});--i:${i};transform:scaleX(${Math.min(1,part)})"></div>${rep?`<div class="repere" style="left:${rep*100}%"></div>`:''}</div></div>`;

/* navigation */
// 5 onglets ; ceux qui regroupent plusieurs écrans affichent un sélecteur en haut.
const ONGLETS=[['Services','M4 6h10M8 12h12M4 18h9',{services:'Services'}],['Live','M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 11h14M8 16l-3 5M16 16l3 5',{live:'Live'}],['Temps','M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',{journee:'Journée',rouler:'Rouler',aller:'Trajet',garer:'Garer'}],['Droits','M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6',{droits:'Mes heures',reserve:'Réserve'}],['Repères','M4 5h6a2 2 0 0 1 2 2v13a3 3 0 0 0-3-2H4zM20 5h-6a2 2 0 0 0-2 2v13a3 3 0 0 1 3-2h5z',{reperes:'Repères'}]];
const dernier=ONGLETS.map(o=>Object.keys(o[2])[0]);
$('#nav').innerHTML=ONGLETS.map(([n,d],i)=>`<button data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
// Rubriques longues : chaque titre devient un volet à ouvrir.
for(const S of['#garer','#reserve','#reperes'])$$(S+'>h2').forEach(h=>{const d=document.createElement('details'),t=document.createElement('summary');d.className='pli';h.before(d);while(d.nextSibling&&(d.nextSibling===h||d.nextSibling.nodeName!=='H2'))d.append(d.nextSibling);t.append(h);d.prepend(t);d.open=!!d.querySelector('#verif')});
function ouvre(){const[h,no]=location.hash.slice(1).split('/'),k=Math.max(0,ONGLETS.findIndex(o=>h in o[2])),G=ONGLETS[k][2],id=h in G?h:'services',N=$('#sousNav');dernier[k]=id;
  $$('main>section').forEach(s=>s.hidden=s.id!==id);$$('#nav button').forEach((b,i)=>i===k?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#nav').style.setProperty('--i',k);N.hidden=Object.keys(G).length<2;N.innerHTML=Object.entries(G).map(([c,n])=>`<button data-id="${c}" ${c===id?'aria-current="page"':''}>${n}</button>`).join('');
  scrollTo(0,0);if(id==='services')ouvreSv(no);if(id==='aller')maj.sens();if(id==='journee')dessine();else pause()}
$('#nav').onclick=e=>{const b=e.target.closest('button');if(b)location.hash=dernier[b.dataset.i]};
$('#sousNav').onclick=e=>{const b=e.target.closest('button');if(b){location.hash=b.dataset.id;requestAnimationFrame(()=>setTimeout(()=>$('#sousNav [aria-current]')?.focus({preventScroll:true})))}};
addEventListener('hashchange',ouvre);
$$('[data-seg]').forEach(s=>{const k=s.dataset.seg,peint=()=>s.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===etat[k]));
  peint();s.onclick=e=>{const b=e.target.closest('button');if(!b)return;etat[k]=b.dataset.v;peint();maj[k]()}});

/* 1. graphique de marche */
const FIN_L=GARES.S.length-1,aller=trajet('S',FIN_L,0,'C'),retourT=trajet('S',0,FIN_L,'C');
let t0=0;const PHASES=[['Prise de service',3,'forfait',FIN_L,'Forfait fixe : tu émarges et tu prends connaissance des infos utiles à la circulation.','DIR 040, § 11'],
['Dégarage',22,'manoeuvre',FIN_L,'Marche jusqu\'au train, vérifications, mise en service et accueil des voyageurs. Saint-Rémy, voie 2, 2 éléments.','NT B 520, p. 23'],
['Conduite vers Paris',aller.total/60,'conduite',aller.pts,`${ms(aller.roule)} à rouler et ${ms(aller.stat)} d'arrêts en gare.`,'SPF 206, annexes 3 et 8'],
['Retournement',6,'retour',0,'Tu changes de cabine à Gare du Nord : 6 minutes, sans bouger le train.','SPF 206, annexe 5'],
['Conduite vers Saint-Rémy',retourT.total/60,'conduite',retourT.pts,`${ms(retourT.roule)} à rouler et ${ms(retourT.stat)} d'arrêts en gare.`,'SPF 206, annexes 3 et 8'],
['Garage',11,'manoeuvre',FIN_L,'Service voyageurs, vérifications, fermeture du train et retour à pied. Voie 2, 2 éléments.','NT B 520, p. 23'],
['Fin de service',2,'forfait',FIN_L,'Forfait fixe : tu émarges et tu signales les incidents.','DIR 040, § 9']].map(([nom,d,c,y,txt,src])=>{const p={nom,d,c,txt,src,deb:t0};p.pts=Array.isArray(y)?y.flatMap(q=>[[t0+q.arr/60,q.i],[t0+q.dep/60,q.i]]):[[t0,y],[t0+d,y]];t0+=d;return p});
const TOTAL=t0;$('#legende').innerHTML=[['forfait','Forfaits'],['manoeuvre','Garer, dégarer'],['conduite','Conduite'],['retour','Retournement']].map(([c,n])=>`<span style="--c:var(--${c})">${n} : ${hm(Math.round(PHASES.filter(p=>p.c===c).reduce((s,p)=>s+p.d,0)))}</span>`).join('');
let X,Y,anim=0;
function dessine(){const g=$('#graphe'),W=g.clientWidth,H=g.clientHeight,gauche=W<500?78:104;if(!W)return;
  g.setAttribute('viewBox',`0 0 ${W} ${H}`);X=t=>gauche+t/TOTAL*(W-gauche-12);Y=i=>16+i/FIN_L*(H-50);
  let s='';for(const[i,n]of[[0,'Gare du Nord'],[5,'Denfert'],[11,'Bg-la-Reine'],[18,'Massy'],[23,'Orsay'],[28,'Saint-Rémy']])s+=`<line x1="${gauche}" x2="${W-12}" y1="${Y(i)}" y2="${Y(i)}" stroke="var(--trait)"/><text x="0" y="${Y(i)+4}">${n}</text>`;
  for(let t=0;t<=TOTAL;t+=30)s+=`<line x1="${X(t)}" x2="${X(t)}" y1="16" y2="${H-34}" stroke="var(--trait)" stroke-dasharray="2 4"/><text x="${X(t)}" y="${H-12}" text-anchor="middle">${t?hm(t):'0'}</text>`;
  const lignes=o=>PHASES.map(p=>`<polyline points="${p.pts.map(([t,i])=>X(t)+','+Y(i)).join(' ')}" fill="none" stroke="var(--${p.c})" stroke-width="${p.c==='conduite'?4:9}" opacity="${o}" stroke-linejoin="round"/>`).join('');
  g.innerHTML=s+lignes(.4)+`<clipPath id="cl"><rect id="clr" x="0" y="0" height="${H}" width="0"/></clipPath><g clip-path="url(#cl)">${lignes(1)}</g><circle id="pt" r="8" fill="var(--encre)" stroke="var(--carte)" stroke-width="3"/>`;place()}
let phaseVue;
function place(){const t=$('#temps').value/1000*TOTAL,p=PHASES.find(p=>t<p.deb+p.d)||PHASES.at(-1);
  let k=p.pts.findIndex(q=>q[0]>=t);k=k<1?1:k;const[a,b]=[p.pts[k-1],p.pts[k]],f=b[0]>a[0]?(t-a[0])/(b[0]-a[0]):0;
  $('#clr').setAttribute('width',X(t));$('#pt').setAttribute('cx',X(t));$('#pt').setAttribute('cy',Y(a[1]+(b[1]-a[1])*Math.max(0,f)));
  if(p!==phaseVue){phaseVue=p;$('#phase').style.setProperty('--c',`var(--${p.c})`);$('#phase').innerHTML=`<h3>${p.nom} : <span class="num">${p.c==='conduite'?ms(p.d*60):p.d+' min'}</span></h3><p style="margin:0">${p.txt}</p><span class="src">${p.src}</span>`}
  $('#temps').setAttribute('aria-valuetext',`${hm(Math.round(t))}, ${p.nom}`)}
function pause(){cancelAnimationFrame(anim);anim=0;$('#lire').textContent=$('#temps').value>=1000?'Revoir':'Lire'}
function lire(){const r=$('#temps');if(r.value>=1000)r.value=0;let av=performance.now(),v=+r.value;$('#lire').textContent='Pause';
  const f=n=>{v=Math.min(1000,v+(n-av)/16);av=n;r.value=v;place();v<1000?anim=requestAnimationFrame(f):pause()};anim=requestAnimationFrame(f)}
$('#lire').onclick=()=>anim?pause():lire();$('#temps').oninput=()=>{pause();place()};
new ResizeObserver(()=>dessine()).observe($('#graphe'));
$('#limites').innerHTML=[['Durée moyenne d\'une journée',450],['Durée d\'un service, au plus',390],['Repos entre 2 journées, au moins',660,1]].map(([n,m,min],i)=>barre(n,hm(m),m/660,min?'forfait':'conduite',i)).join('');

/* 2. droits */
const lignesDu=(L,total)=>L.length?`<div>${L.map(([n,m])=>`<div class="ligne"><span>${n}</span><b class="num">+ ${hm(m)}</b></div>`).join('')}</div><div class="gros num">${hm(total)}</div><small>de temps à te rendre</small>`:'<p class="ok"><b>Rien à compenser.</b></p>';
const manque='<p class="vide">Remplis toutes les heures pour voir le résultat.</p>';
maj.jour=()=>{const v={a1:val('a1'),b1:val('b1'),veille:val('veille')};if([v.a1,v.b1].includes(null))return $('#resJour').innerHTML=manque;
  const r=journee(v),j=(nom,m,lim,min)=>{const mal=min?m<lim:m>lim,e=Math.max(m,lim)*1.15;return barre(`${nom} <small>(${min?'minimum':'maximum'} ${hm(lim)})</small>`,`<span class="${mal?'non':''}">${mal?'Hors règle : ':''}${hm(m)}</span>`,m/e,mal?'alerte':'forfait',0,lim/e)};
  $('#resJour').innerHTML=`<p>Service de type <b class="num">${r.type}</b></p>`+j('Présence',r.P,390)+(r.C2!=null?j('Repos avant ce service',r.C2,660,1):'')+'<h3 style="margin-top:16px">Compensation</h3>'+lignesDu(r.lignes,r.total)+'<p class="src">Estimation, annexe 6. Une réserve non utilisée fait 7 h : ce dépassement de 6 h 30 n\'est alors pas une anomalie.</p>'};
const calcRetard=()=>{const p=val('rp'),f=val('rf'),e=val('rr');if([p,f,e].includes(null))return $('#resRetard').innerHTML=manque;
  const r=retard(p,f,e,$('#we').checked);$('#resRetard').innerHTML=lignesDu([['Temps en plus',r.sup],['Majoration après 10 min',r.maj],['Bonus arrêt de service (nuit)',r.nuit]].filter(l=>l[1]),r.total)+`<p>Présence totale : <b>${hm(r.presence)}</b>. ${r.presence>420?'<span class="non"><b>Au-delà de 7 h :</b></span> si c\'était prévisible, il était interdit de te renvoyer en ligne.':'La limite de 7 h pour te renvoyer en ligne n\'est pas dépassée.'}</p>`};
$('#qui').innerHTML+='ABCDEFGH'.split('').map(t=>`<option value="${t}">de réserve ${t}</option>`).join('');
maj.quand=()=>{const q=$('#qui').value,v=etat.quand==='v',quoi=v?'Fin':'Prise';$('#lprevu').hidden=q!=='R';$('#lprevu span').textContent=quoi+' prévue';$('#lreel span').textContent=quoi+' réelle';
  const p=val('ep'),e=val('er');if(e==null||q==='R'&&p==null)return $('#resRepos').innerHTML=manque;
  const r=reposEcourte(q,etat.quand,p,e);$('#resRepos').innerHTML=(q!=='R'?`<p>Heure de référence, réserve ${q} : <b>${heure(r.ref)}</b></p>`:'')+lignesDu(r.du?[[v?'Fini plus tard que la référence':'Commencé plus tôt que la référence',r.du]]:[],r.du)};
$('#droits').oninput=()=>{maj.jour();calcRetard();maj.quand()};

/* 3. rouler */
let de=0,vers=FIN_L,sautees=new Set(),roule=0;
function listeGares(){const o=GARES[etat.branche].map((g,i)=>`<option value="${i}">${g}</option>`).join('');$('#de').innerHTML=$('#vers').innerHTML=o;$('#de').value=de;$('#vers').value=vers}
maj.branche=()=>{de=0;vers=GARES[etat.branche].length-1;sautees.clear();listeGares();maj.marche()};
maj.marche=()=>{stopTrain();if(de===vers){$('#resTrajet').innerHTML='<p class="vide">Choisis deux gares différentes.</p>';$('#gares').innerHTML='';$('#rouleBtn').disabled=true;return}
  $('#rouleBtn').disabled=false;const r=trajet(etat.branche,de,vers,etat.marche,sautees);
  $('#resTrajet').innerHTML=`<div class="gros num">${ms(r.total)}</div><div class="empile"><i style="--c:var(--conduite);flex:${r.roule}"></i><i style="--c:var(--forfait);flex:${r.stat}"></i></div><div class="leg"><span style="--c:var(--conduite)">Roulage ${ms(r.roule)}</span><span style="--c:var(--forfait)">Arrêts ${ms(r.stat)}</span></div>`;
  $('#gares').innerHTML='<div id="train" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 2h10a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3l2 3H5l2-3a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zm0 4v5h10V6zm1 8v2h2v-2zm6 0v2h2v-2z"/></svg></div>'+r.pts.map(p=>{const bout=p.i===de||p.i===vers,s=!bout&&sautees.has(p.i);return`<li><button data-i="${p.i}" ${bout?'disabled style="cursor:default;color:inherit"':`aria-pressed="${!s}" aria-label="Arrêt à ${GARES[etat.branche][p.i]}"`} class="${s?'saute':''}"><span>${GARES[etat.branche][p.i]}</span><span class="num doux">${p.i===de?'départ':'+ '+ms(p.arr)}</span></button></li>`}).join('')};
const stopTrain=()=>{cancelAnimationFrame(roule);roule=0;$('#rouleBtn').textContent='Faire rouler le train'};
$('#de').onchange=e=>{de=+e.target.value;sautees.clear();maj.marche()};$('#vers').onchange=e=>{vers=+e.target.value;sautees.clear();maj.marche()};
$('#gares').onclick=e=>{const b=e.target.closest('button:not(:disabled)');if(!b)return;const i=+b.dataset.i;sautees.has(i)?sautees.delete(i):sautees.add(i);maj.marche();$(`#gares [data-i="${i}"]`).focus({preventScroll:true})};
$('#rouleBtn').onclick=()=>{const etait=roule;stopTrain();if(etait)return;const r=trajet(etat.branche,de,vers,etat.marche,sautees),tr=$('#train'),pas=$('#gares li').offsetHeight,d=calme?0:Math.max(2500,r.pts.length*320),t1=performance.now();
  $('#rouleBtn').textContent='Arrêter';if(innerWidth<720)$('#gares').scrollIntoView({behavior:calme?'auto':'smooth'});
  const f=n=>{const t=d?Math.min(1,(n-t1)/d)*r.total:r.total;let k=r.pts.findIndex(p=>p.dep>=t);if(k<0)k=r.pts.length-1;const p=r.pts[k],q=r.pts[k-1],y=q&&t<p.arr?k-1+(t-q.dep)/(p.arr-q.dep):k;
    tr.style.transform=`translateY(${y*pas}px)`;t<r.total?roule=requestAnimationFrame(f):stopTrain()};roule=requestAnimationFrame(f)};
$('#retours').innerHTML=RETOURS.map(([g,m,a,b,c,d,e,t])=>`<div class="ligne"><span>${g} <small>${m}</small></span><b class="num">${ms(t)}</b><div class="empile" style="width:${t/6.395}%">${[[a,'forfait'],[b,'conduite'],[c,'retour'],[d,'conduite'],[e,'forfait']].filter(x=>x[0]).map(([s,k])=>`<i style="--c:var(--${k});flex:${s}" title="${ms(s)}"></i>`).join('')}</div></div>`).join('');

/* 4. garer */
$('#gGare').innerHTML=[...new Set(GARAGE.map(g=>g[0]))].map(g=>`<option>${g}</option>`).join('');
maj.action=()=>{const L=GARAGE.filter(g=>g[0]===$('#gGare').value&&g[1]===etat.action);$('#gSit').innerHTML=L.map(g=>`<option value="${GARAGE.indexOf(g)}">${g[2]}</option>`).join('');maj.elem()};
maj.elem=()=>{const[,act,,page,note,voies]=GARAGE[$('#gSit').value],deg=act==='D',f=$('#forf').checked?(deg?3:2):0,un=etat.elem==='1';
  $('#forfT').textContent=deg?'Ajouter les 3 min de prise de service':'Ajouter les 2 min de fin de service';
  const L=voies.flatMap(([v,a,b])=>(un?a:b).map((m,k)=>[v+(un?a.length>1?`, position ${k+1}`:'':b.length>1?`, positions ${2*k+1} et ${2*k+2}`:''),m+f])),max=Math.max(...L.map(l=>l[1]));
  $('#resGare').innerHTML='<div class="entre">'+L.map(([n,m],i)=>barre(n,m+' min',m/max,'manoeuvre',i)).join('')+'</div>'+voies.filter(v=>!un&&!v[2].length).map(v=>`<p class="vide">${v[0]} : 1 seul élément possible.</p>`).join('');
  $('#noteGare').innerHTML=`${note} <span class="src"><a href="${GUEPARD+DOCS.b520[0]}#page=${page}" target="_blank" rel="noopener noreferrer">NT B 520, p. ${page}</a>. MI79 et MI84 seulement.</span>`};
$('#gGare').onchange=maj.action;$('#gSit').onchange=$('#forf').onchange=maj.elem;
const releve=()=>{const n=id=>Math.max(0,+$('#'+id).value||0),pied=n('met')*.9+n('mar')*.6;$('#resReleve').innerHTML=barre('Tu prends le train <small>(3 min + marche + 1 min de consignes)</small>',ms(240+pied),1,'conduite')+barre('Tu laisses le train <small>(1 min de consignes + marche + 2 min)</small>',ms(180+pied),(180+pied)/(240+pied),'forfait')+`<small>Dont ${ms(pied)} à pied, à 4 km/h.</small>`};
$('#resCouple').innerHTML=[['Coupler seul, train préparé',480],['Coupler seul, train non préparé',720],['Coupler avec un renfort',360],['Découpler seul',620],['Découpler avec un renfort',460]].map(([n,s],i)=>barre(n,ms(s),s/720,'manoeuvre',i)).join('');
$('#resCabine').innerHTML=[['Changer de cabine à quai',260,360],['Changer de cabine au trottoir de manœuvre',215,275],['Changer de cabine au faisceau',245,340],['Mettre en service, bonne cabine en premier',900,1140],['Mettre en service, autre cabine en premier',960,960],['Mettre hors service',240,480]].map(([n,a,b])=>`<div class="ligne"><span>${n}</span><b class="num">${ms(a)}${a===b?'':' / '+ms(b)}</b></div>`).join('');
$('#met').oninput=$('#mar').oninput=releve;

/* services */
const SITES={sr:'Saint-Rémy',ro:'Robinson',mp:'Massy-Palaiseau',dr:'Denfert-Rochereau',gn:'Gare du Nord',mc:'Mitry-Claye'};
const LIEUX={rem:'Saint-Rémy',rob:'Robinson',mpa:'Massy-Palaiseau',den:'Denfert',nor:'Gare du Nord',myc:'Mitry-Claye',ryr:'Aéroport CDG 2',ors:'Orsay-Ville',aul:'Aulnay',lpn:'La Plaine',chl:'Châtelet',lap:'Laplace',rsy:'Aéroport CDG 1',pex:'Parc des Expositions',bou:'Bourg-la-Reine',lbt:'Le Bourget',bag:'Bagneux',ber:'La Croix de Berny'};
const GARAGES={bo:'Le Bourget',br:'Bourg-la-Reine',lc:'La Croix de Berny',r2:'Aéroport CDG 2',ry:'Aéroport CDG 1'};
const CODES={D:'Aller chercher un train garé',G:'Garer le train',ION:'Instruction',RM:'Renfort manœuvre'},MOMENTS={matin:['Matin','finit au plus tard à 13 h 30'],midi:['Après-midi','finit au plus tard à 21 h'],nuit:['Nuit','finit après 21 h']};
const OFFRES={LBJOCHARLINE_US_27:'horaire du lundi au jeudi',LBJOCHARLINE_UM_27:'horaire du vendredi',LBSADAENERYS_2027:'horaire du samedi',LBDIDAENERYS_2027:'horaire du dimanche',LBDIINES_GF_27:'horaire des dimanches et jours de fête',LBSAINES_GF_27:'horaire du samedi de Noël',LBJODORETTE_S53:'horaire de la dernière semaine de l\'année',LBJODORETTE_NF_26:'horaire du 31 décembre'};
const somme=(S,t)=>S.filter(x=>x.type===t&&!x.flou).reduce((n,x)=>n+x.b-x.a,0),ouLieu=l=>LIEUX[l]||l.toUpperCase(),large=matchMedia('(min-width:720px)');
let cat='matin',sv=null,defil=0;
const listeSv=()=>[...(SERVICES[offreDu($('#dateSv').value)]?.[$('#site').value]||[])].sort((a,b)=>a[2]-b[2]);
$('#site').innerHTML=Object.entries(SITES).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
// La journée de service va jusqu'à 3 h du matin.
const jourService=()=>{const d=new Date(Date.now()-3*36e5);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
{const iso=jourService();$('#dateSv').value=offreDu(iso)?iso:'2027-01-04'}
function site(){const L=listeSv(),v=$('#dateSv').value,o=v&&offreDu(v),n=c=>L.filter(s=>moment(s)===c).length;
  $('#offreSv').innerHTML=!v?'Choisis un jour.':`<b>${new Date(v+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase())}</b><br><span class="doux">${o?`${L.length} services, ${OFFRES[o]}`:'Pas de tableau pour ce jour. L\'appli couvre du 25 décembre 2026 au 3 mars 2027, sauf les week-ends à partir du 13 février, pas encore accessibles.'}</span>`;
  if(L.length&&!n(cat))cat=Object.keys(MOMENTS).find(n);
  $('#catSv').hidden=!L.length;$('#catSv').innerHTML=Object.entries(MOMENTS).map(([k,[t]])=>`<button data-v="${k}" aria-pressed="${k===cat}" ${n(k)?'':'disabled'}>${t} <span class="num">${n(k)}</span></button>`).join('');
  const vus=L.filter(s=>moment(s)===cat);if(!vus.some(s=>s[0]===sv))sv=vus[0]?.[0];
  $('#listeSv').innerHTML=vus.map(s=>{const S=decoupe(s),t=new Set(S.filter(x=>x.type==='conduite').map(x=>x.nom)).size;
    return`<li><button data-n="${s[0]}"><span class="no num">${s[0]}</span><span><span class="h num">${heure(s[2])} → ${heure(s[3])}</span><small class="doux">${t?`${t} train${t>1?'s':''}, ${hm(somme(S,'conduite'))} de conduite`:'Sans conduite en ligne'}</small></span></button></li>`}).join('');
  montre()}
function etape(x,i,S){const d=hm(x.b-x.a),der=i===S.length-1;
  if(x.type==='conduite')return[`${ouLieu(x.de)||'Départ'} → ${ouLieu(x.lieu)}`,x.flou?`Train ${x.nom}. Heure d'arrivée absente des documents.`:`Tu conduis le train ${x.nom}, ${d}. Arrivée à ${heure(x.b)}.`];
  if(x.type==='manoeuvre'){const[g,n,pos,t]=x.place||[];return[CODES[x.nom],`${x.nom==='D'?'Dégarage':'Garage'}, ${d}${g?`<span class="place"><b>Voie ${pos.match(/-(\w+)/)[1]}</b>, ${n} élément${n>1?'s':''}, à ${GARAGES[g]||SITES[g]}</span>Train ${t}, position prévue ${pos}`:''}`]}
  if(x.type==='forfait')return CODES[x.nom]?[CODES[x.nom],`${x.nom}, ${d}`]:[`${x.nom} (code du tableau)`,d];
  if(x.type==='voyage')return[`Tu voyages jusqu'à ${ouLieu(x.lieu)}`,`Sans conduire, ${d}`];
  return[!i?'Prise de service':der?'Fin de journée':'Entre deux étapes',d]}
// Un picto par document : on reconnaît le bon sans lire.
const PIC={horaire:'M5 3h14v18H5zM5 8h14M9 12h2M14 12h2M9 16h2M14 16h2',travail:'M7 5v14M4.5 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0M4.5 19a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0M13 5h7M13 12h7M13 19h7',presence:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6 1.5 0 3 .3 4 1M15 18l2.500 2.500L22 15.500',regle:'M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',garage:'M3 21V9l9-6 9 6v12M8 21v-9h8v9M8 16h8',chrono:'M12 6a8 8 0 1 0 .01 0M12 10v4l3 2M9 2h6M12 2v4',materiel:'M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 11h14M8 16l-3 5M16 16l3 5',parcours:'M6 18a2 2 0 1 0 .01 0M18 4a2 2 0 1 0 .01 0M8 20h7a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h7',ecran:'M3 4h18v12H3zM8 21h8M12 16v5M7 12l3-3 2 2 4-4'};
const bouton=(u,pic,n,t)=>`<a href="${u}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PIC[pic]}"/></svg><span>${n}<small>${t}</small></span></a>`;
const FICHES=[['Fiche horaire','Fiche_horaire','horaire'],['Fiche de travail','Fiche_de_travail','travail'],['Tableau de présence','Tableau_de_presence','presence']];
// Les fiches ne sont pas distribuées : chaque lien ouvre le bon PDF sur l'intranet RATP, qui demande l'identification.
const pdf=f=>GUEPARD+DONNEES.PDF[offreDu($('#dateSv').value)][f][$('#site').value];
const vraies=s=>FICHES.map(([n,,pic],i)=>s[5][i]?bouton(`${pdf(i)}#page=${s[5][i]}`,pic,n,`PDF, page ${s[5][i]}`):'').join('')+(s[5][1]?'':'<small>Fiche de travail : page non trouvée pour ce service.</small>')+'<small>Sur l\'intranet RATP, avec ton identification.</small>';
// Documents de référence, sur l'intranet RATP (numéro du document, vérifié le 25 décembre 2026).
const GUEPARD='https://guepard.ratp.net/OTCS/llisapi.dll/Open/',DOCS={c15:[2445296,'regle','RER C 15','Conditions d\'utilisation'],b520:[2467330,'garage','NT B 520','Garage et dégarage'],d040:[2451325,'chrono','DIR 040','Calcul des temps'],r033:[2451359,'materiel','REC 033','Temps des matériels'],s206:[2657217,'parcours','SPF 206','Temps de parcours'],s454:[24487543,'ecran','SPF 454','SAE+ et conducteurs']};
for(const[e,L]of Object.entries({journee:'c15 d040 b520 s206',rouler:'s206',garer:'b520 d040 r033',aller:'c15',droits:'c15',reserve:'c15 d040',reperes:'c15 b520 d040 r033 s206 s454'}))$('#'+e).insertAdjacentHTML('beforeend',`<div class="officiels"><h2>${L.includes(' ')?'Les documents officiels':'Le document officiel'}</h2><div class="vraies">${L.split(' ').map(k=>{const[n,pic,t,d]=DOCS[k];return bouton(GUEPARD+n,pic,t,d)}).join('')}<small>PDF sur l'intranet RATP, avec ton identification.</small></div></div>`);
// Une mission de ton service du jour, pas encore finie, se suit depuis la gare où tu la prends.
const suivable=x=>estTrain(x.nom)&&$('#dateSv').value===jourService()&&(Date.now()-new Date(jourService()+'T00:00'))/6e4<x.b;
function montre(){const s=listeSv().find(s=>s[0]===sv),F=$('#ficheSv');
  $$('#listeSv button').forEach(b=>large.matches&&b.dataset.n===sv?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  if(!s)return F.innerHTML='<button class="retourSv">‹ Tous les services</button><p class="vide">Aucun service à montrer pour ce choix.</p>';
  const S=decoupe(s),c=somme(S,'conduite'),p=s[3]-s[2],codes=[...new Set(S.filter(x=>x.type==='forfait'&&!CODES[x.nom]).map(x=>x.nom))];
  F.innerHTML=`<button class="retourSv">‹ Tous les services</button><h2 tabindex="-1">Service ${s[0]}</h2><span class="doux">${SITES[$('#site').value]}, ${MOMENTS[moment(s)][0].toLowerCase()}, type ${s[1]||typeService(s[2]%1440,s[3]%1440)}</span>
    <div class="chiffres"><div style="--c:var(--encre)"><b class="num">${hm(p)}</b><small>au travail</small></div><div class="t-conduite"><b class="num">${hm(c)}</b><small>à conduire</small></div><div class="t-attente"><b class="num">${hm(p-c)}</b><small>autre chose</small></div></div>
    <div class="empile" aria-hidden="true">${S.map(x=>`<i class="t-${x.type}" style="flex:${x.b-x.a}"></i>`).join('')}</div>
    <div class="vraies" role="group" aria-label="Vraies fiches du service">${vraies(s)}</div><p id="apercu" role="status"></p>
    <ol id="etapes">${S.map((x,i)=>{const[t,d]=etape(x,i,S);return`<li class="t-${x.type}" style="--m:${x.b-x.a};--i:${i}"><span class="q num">${heure(x.a)}</span><div class="bloc"><b>${t}</b><small class="doux">${d}</small>${x.type==='conduite'?`<div class="live" data-i="${i}"></div>${suivable(x)?`<button class="lien" data-suivre="${x.nom}" data-de="${x.de}">Suivre en direct</button>`:''}`:''}</div></li>`}).join('')}<li class="fin" style="--i:${S.length}"><span class="q num">${heure(s[3])}</span><b>Tu as fini</b></li></ol>
    ${codes.length?`<p class="src">${codes.join(', ')} : écrit ainsi dans le tableau. Le sens n'est donné dans aucun document consulté, demande-le à la répartition.</p>`:''}${S.some(x=>x.type==='manoeuvre')?`<p class="src">Position du train garé : elle est dans les fiches, sur l'intranet.</p>`:''}<p class="src">Tableau de présence et fiche horaire ${offreDu($('#dateSv').value)}.</p>`;F.scrollTop=0;peintTrains()}
// Téléphone : la liste, puis la fiche en plein écran (retour du téléphone compris). Grand écran : les deux côte à côte.
function ouvreSv(no){const ouverte=!!no&&!large.matches,avant=$('#services').classList.contains('ouverte');
  if(no){const s=listeSv().find(s=>s[0]===decodeURIComponent(no));if(s){sv=s[0];cat=moment(s);site()}}
  $('#services').classList.toggle('ouverte',ouverte);
  if(ouverte)$('#ficheSv h2')?.focus({preventScroll:true});else if(avant){scrollTo(0,defil);$(`#listeSv [data-n="${sv}"]`)?.focus({preventScroll:true})}}
large.onchange=()=>{site();if(!$('#services').hidden)ouvreSv(location.hash.split('/')[1])};
$('#site').onchange=$('#dateSv').onchange=site;
const decale=n=>{const d=new Date(($('#dateSv').value||'2027-01-04')+'T12:00Z');d.setUTCDate(d.getUTCDate()+n);$('#dateSv').value=d.toISOString().slice(0,10);site();peintDirect()};
$('#hier').onclick=()=>decale(-1);$('#demain').onclick=()=>decale(1);
$('#catSv').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.v;site();$(`#catSv [data-v="${cat}"]`).focus()}};
$('#listeSv').onclick=e=>{const b=e.target.closest('button');if(!b)return;sv=b.dataset.n;if(large.matches)montre();else{defil=scrollY;location.hash='services/'+encodeURIComponent(sv)}};
let aSuivre=null;$('#ficheSv').onclick=e=>{const b=e.target.closest('[data-suivre]');if(b){aSuivre=[b.dataset.suivre,GARES_P.find(g=>GARES_LIVE[b.dataset.de]?.test(g))];location.hash='live'}else if(e.target.closest('.retourSv'))location.hash='services'};

/* direct : trains du jour et infos trafic. Le serveur garde la clé et partage les réponses entre tous les téléphones. */
const SERVEUR=['localhost','127.0.0.1'].includes(location.hostname)?'':'https://contre-marche-b.contremarcheb.workers.dev',esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let recuT=0;
const nomLive=g=>esc(g.replace(/^(Aéroport) Charles de Gaulle (?:(1)|T).*/,(m,a,un)=>`${a} CDG ${un||2}`));
let trains=null,infos=null,recu=0,essai=0,essaiInfos=0,panne='',panneInfos='',bloque=false,enCours=false,vuDirect='';
const maintenantDe=t=>{const d=new Date(t);return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,19).replace(/[-:]/g,'')},maintenant=()=>maintenantDe(Date.now()),heureDe=t=>{const d=new Date(t);return heure(d.getHours()*60+d.getMinutes())};
const dateNav=t=>{const d=new Date(t.replace(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d).*/,'$1-$2-$3T$4:$5'));return isNaN(d)?'':`${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})} à ${heureDe(d)}`};
function ligneLive(S,i,minuit){const x=S[i],t=suivi(trains,x,minuit),m=(Date.now()-minuit)/6e4,p=(k,a,b)=>`<span class="puce p-${k}">${a}</span>${b}`;
  if(!t)return m>x.a-30&&m<x.b+15?'<span class="doux">Train absent du direct en ce moment.</span>':'';
  if(t.etat==='supprime')return p('non','Supprimé','Le direct ne prévoit plus ce trajet. Demande ce que tu dois faire.');
  const vu=t.vu&&!t.arrive?` Dernière gare passée : ${nomLive(t.vu.gare)}, ${heure(t.vu.h)}.`:'';
  if(t.etat==='limite')return p('non','Limité',`${[t.depuis&&`Premier arrêt desservi : ${nomLive(t.depuis)}.`,t.jusqua&&`Terminus avancé : ${nomLive(t.jusqua)}, ${heure(t.arr)}.`].filter(Boolean).join(' ')}${vu}`);
  const suite=S.slice(i+1).find(y=>y.type==='conduite'||y.type==='manoeuvre'),reste=suite&&suite.a-t.arr,r=t.retard;
  if(!t.arrive&&t.arr<m-3)return p('si','Pas confirmé',`Arrivée attendue à ${heure(t.arr)}, aucun passage reçu depuis.${vu}`);
  return p(r>=2?'si':'oui',r>=2?`+ ${hm(r)}`:r<=-2?`− ${hm(-r)}`:'À l\'heure',`${t.arrive?'Arrivé':'Arrivée estimée'} à <b class="num" style="display:inline">${heure(t.arr)}</b>${t.voie?`, voie ${esc(t.voie)}`:''}.${vu}${r>=2&&suite?` ${reste>=0?`Il te reste ${hm(reste)} avant l'étape suivante, au lieu de ${hm(suite.a-x.b)}.`:'L\'étape suivante devait déjà avoir commencé.'}`:''}`)}
function peintTrains(){const jour=$('#dateSv').value,s=listeSv().find(s=>s[0]===sv),ok=trains&&Date.now()-recu<6e5&&jour===jourService()&&s,S=ok&&decoupe(s);
  $$('#etapes .live').forEach(e=>e.innerHTML=ok?ligneLive(S,+e.dataset.i,new Date(jour+'T00:00').getTime()):'')}
const GENRES={travaux:'Travaux',bagage:'Bagage oublié',voyageur:'Incident voyageur',incident:'Incident'};
const picto=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${{travaux:'M10 4h4l4 16H6zM8.6 10h6.8M7.4 15h9.2M3 20h18',bagage:'M4 9h16v11H4zM9 9V5h6v4M4 14h16',voyageur:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',incident:'M12 3l10 18H2zM12 10v5M12 18v.01',train:'M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 11h14M8 16l-3 5M16 16l3 5',marche:'M13 5.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 8l-1 6 4 3 1 5M11 14l-3 7M12 8l-4 2-1 4M12 8l3 3 3 1',attente:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',bus:'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14v.01M16 14v.01'}[k]}"/></svg>`;
const creneau=n=>{const d=dateNav(n.debut),f=dateNav(n.fin);return(f?`${d.replace(' à ',', de ')} à ${f.split(' à ')[1]}`:d).replace(/ h /g,'\u00a0h\u00a0')};
function peintDirect(){const D=$('#direct');let h;$('#majD').disabled=enCours;
  {const L=infos||[],A=L.filter(n=>n.actif),V=L.filter(n=>!n.actif),ligne=n=>`<details data-id="${esc(n.id)}"><summary><i class="panneau g-${n.genre}">${picto(n.genre)}</i><span><b>${GENRES[n.genre]}${n.coupe?' : trafic interrompu':n.genre==='travaux'?'':' en cours'}</b><span>${esc(n.titre)}</span>${n.actif?n.motif&&n.genre!=='travaux'?`<small>${esc(n.motif)}</small>`:'':`<small>${creneau(n)}${n.suite?', puis d\'autres dates':''}</small>`}${n.bus?`<small class="busD">${picto('bus')}Bus de remplacement</small>`:''}</span></summary><p class="texteD">${esc(n.texte||'Pas de détail.')}${n.actif&&n.maj?`\n<small>Mis à jour ${dateNav(n.maj)}</small>`:''}</p></details>`;
    h=`<div class="carte"><div class="teteD"><span><b>Infos trafic</b>${recu?'':`<small>${enCours?'Chargement…':'Rien reçu pour l\'instant'}</small>`}</span></div>
    <div role="status">${[panne,panneInfos].filter(Boolean).map(p=>`<p class="non">${p}</p>`).join('')}</div>
    ${infos?`${A.length?A.map(ligne).join(''):'<p>Aucun incident signalé en ce moment.</p>'}${V.length?`<details data-id="avenir"><summary>${V.every(n=>n.genre==='travaux')?'Travaux à venir':'À venir'} (${V.length})</summary>${V.map(ligne).join('')}</details>`:''}`:''}</div>`}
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
const voie=(a,b,y=yG(a))=>Array.from({length:13},(_,j)=>{const z=y+(yG(b)-y)*j/12;return`${j?'L':'M'}${xV(troncon(a,b),z).toFixed(1)} ${z.toFixed(1)}`}).join('');
function dessinePlan(coupees){HP=large.matches?34:44;const P=$('#plan');LN=Math.min(230,P.clientWidth-84-(innerWidth<360?105:118));X0=LN+36;XB=[LN+54,LN+18,X0,LN+18,LN+54];P.style.setProperty('--n',LN+'px');
  const seg=[];for(const k of[0,1,2,3,4]){const L=[...(k>2?['Bourg-la-Reine']:[]),...LIGNE_LIVE[k][1],...(k<2?['Aulnay-sous-Bois']:[])];
    L.slice(1).forEach((b,i)=>{const a=L[i];seg.push([voie(a,b),coupees.has(a)||coupees.has(b)?' coupe':''])})}
  const bouts=new Set(['Saint-Rémy-lès-Chevreuse','Robinson','Mitry - Claye','Aéroport Charles de Gaulle Terminal 3-4-5-6 TGV','Aulnay-sous-Bois','Bourg-la-Reine','Paris Gare du Nord']);
  return`<svg aria-hidden="true"><g></g>${[...seg].sort((a,b)=>!!a[1]-!!b[1]).map(([d,c])=>`<path class="rail${c}" d="${d}"/>`).join('')}<path class="routeR"/>${GARES_P.map(g=>`<circle class="${coupees.has(g)?'coupe':''}" cx="${xV(BLOC.get(g),yG(g))}" cy="${yG(g)}" r="${bouts.has(g)?7.5:5}"/>`).join('')}</svg>`
    +GARES_P.map((g,i)=>`<button class="gare${bouts.has(g)?' bout':''}${coupees.has(g)?' coupe':''}" data-gare="${g}" style="top:${i*HP}px">${nomLive(g)}${coupees.has(g)?`<small>${coupees.get(g)}</small>`:''}</button>`).join('')}
const TRAIN=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PIC.materiel}"/></svg>`,GOUTTE='M-8.4-7.1L0-17 8.4-7.1A11 11 0 1 1-8.4-7.1z',BEC=`<svg class="bec" viewBox="-20 -24 40 44" aria-hidden="true">${['tour','bord','fond'].map(k=>`<path class="${k}" d="${GOUTTE}"/>`).join('')}</svg>`; // rond et pointe d'un seul tenant : le contour fait tout le tour
// À l'entrée d'une branche dessinée plus loin, le train reste près de l'une de ses deux gares, jamais en face d'une gare de l'autre branche.
function lieuTrain(e){const C=chemin(e.de,e.vers),n=C.length-1,f=e.part*n,i=Math.min(n-1,Math.floor(f)),a=C[Math.max(0,i)],b=C[Math.max(0,i)+1]||a,u=n?f-i:0,d=yG(b)-yG(a),y=Math.abs(d)<=HP?yG(a)+d*u:u<.5?yG(a)+Math.sign(d)*HP*u:yG(b)-Math.sign(d)*HP*(1-u);return{y,x:xV(troncon(a,b),y),entre:n&&e.part?[a,b]:null}}
// Le chemin qu'il reste à la mission suivie jusqu'à ta relève ; le reste du plan s'efface.
function traceR(e){const S=etatSuivi(),ok=S&&['roule','quai','avenir'].includes(S.etat),P=$('#plan');P.classList.toggle('suivi',!!S?.x);
  $$('#plan .gare').forEach(b=>b.classList.toggle('rel',!!S?.x&&b.dataset.gare===suivre.gare));$$('#plan circle').forEach((c,i)=>c.classList.toggle('rel',!!S?.x&&GARES_P[i]===suivre.gare));
  let d='';if(ok&&S.etat!=='quai'){const de=e?e.entre?.[0]||e.de:S.depart.gare,C=chemin(de,suivre.gare);d=C.slice(1).map((b,i)=>voie(C[i],b,i||!e?.entre?undefined:e.y)).join('')}
  $('#plan .routeR').setAttribute('d',d)}
// Chaque seconde : les trains glissent, les étiquettes s'écartent si elles se touchent.
function avance(){const E=enLigne(trains,Date.now(),recu).filter(e=>RANG.has(e.de)&&RANG.has(e.vers)).map(e=>({...e,...lieuTrain(e)})).sort((a,b)=>a.y-b.y||(a.nom<b.nom?-1:1)),vus=new Set(),cotes=ecarte(E.map(e=>e.y),30);
  for(const k of['N','S']){const M=E.filter(e=>e.sens===k),Y=ecarte(M.map(e=>e.y),24);M.forEach((e,i)=>e.y=Math.min(e.y+10,Math.max(e.y-10,Y[i])))} // jamais loin de sa vraie place
  traceR(E.find(e=>e.nom===choix.train));
  $('#enRoute').textContent=`${E.length} trains en ligne`;
  E.forEach((e,i)=>{vus.add(e.nom);let o=trainsP.get(e.nom);
    if(!o){const b=document.createElement('button');b.dataset.train=e.nom;b.innerHTML=`<i class="${e.sens}">${BEC}${TRAIN}</i><span></span>`;o={b,i:b.firstChild,s:b.lastChild,l:document.createElementNS('http://www.w3.org/2000/svg','path')};$('#plan>svg>g').append(o.l);trainsP.set(e.nom,o);$('#plan').append(b)}
    const cote=cotes[i],x=e.x+(e.sens==='N'?-11:11),tard=e.retard>=2,txt=`<svg viewBox="0 0 24 24"><path d="${e.sens==='N'?'M5 15l7-7 7 7':'M5 9l7 7 7-7'}"/></svg>`+esc(e.nom)+(tard?`<b>+${e.retard}</b>`:'');o.l.setAttribute('class',`lien2${tard?' tard':''}${choix.train===e.nom?' vu':''}`);o.l.setAttribute('d',`M${x.toFixed(1)} ${e.y.toFixed(1)}L${LN+74} ${cote.toFixed(1)}H${LN+84}`);
    o.b.className='train'+(tard?' tard':'');o.b.style.transform=`translateY(${e.y.toFixed(1)}px)`;o.i.style.transform=`translateX(${x.toFixed(1)}px)`;o.s.style.transform=`translateY(${(cote-e.y).toFixed(1)}px)`;
    if(o.txt!==txt){o.txt=txt;o.s.innerHTML=txt}
    const dit=`Train ${e.nom} vers ${nomLive(e.fin)}, ${tard?`${e.retard} min de retard`:'à l\'heure'}, ${e.entre?`entre ${nomLive(e.entre[0])} et ${nomLive(e.entre[1])}`:nomLive(e.de)}`;if(o.dit!==dit){o.dit=dit;o.b.setAttribute('aria-label',dit)}
    o.b.setAttribute('aria-pressed',choix.train===e.nom)});
  for(const[n,o]of trainsP)if(!vus.has(n)){trainsP.delete(n);o.l.remove();o.b.classList.add('part');setTimeout(()=>o.b.remove(),300)}}
// Suivi d'une mission : celle que tu touches, tapes, ou lances depuis ton service.
let suivre=null,vite=false,endormi=false,geste=Date.now(),verrou=null;
const gareAMoi=()=>{try{const g=localStorage.getItem('gareReleve');if(RANG.has(g))return g}catch{}return'Saint-Rémy-lès-Chevreuse'};
function etatSuivi(){if(!suivre)return null;const x=trains?.find(x=>x.nom===suivre.nom&&x.arrets.length);if(x)suivre.gare||=gareReleve(x,gareAMoi());return{x,...etatReleve(x,suivre.gare,Date.now(),recu)}}
// Heure du premier parcours de cette mission dans les tableaux du jour.
function prevue(nom){let m=null;for(const L of Object.values(SERVICES[offreDu(jourService())]||{}))for(const s of L)for(const x of decoupe(s))if(x.type==='conduite'&&x.nom===nom&&(!m||x.a<m.a))m=x;return m}
const RADIO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11.5v1M12 13v8"/><path class="onde" d="M8.500 15a5 5 0 1 1 7 0M5.500 18a9.500 9.500 0 1 1 13 0"/></svg>',PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
function voyant(){const s=(Date.now()-recu)/1e3,[k,t]=endormi?['pause','EN PAUSE']:panne||s>300?['non','PAS DE NOUVELLES']:s>75?[suivre||s>180?'vieux':'moyen',`IL Y A ${Math.floor(s/60)} MIN`]:['ok','EN DIRECT'];return`<span class="voyant v-${k}">${endormi?PAUSE:RADIO}${t}</span>`}
function peintReleve(S){if(endormi)return'<div class="dirV"><b>Suivi en pause</b>Touche Reprendre pour revoir l\'heure d\'arrivée.</div>';const g=suivre.gare&&nomLive(suivre.gare),et=[S.reel&&heureDe(S.reel),S.voie&&`voie ${esc(S.voie)}`].filter(Boolean).join(', '),tard=S.retard>=2?` <span class="tard">${S.retard} min de retard</span>`:S.retard!=null?', à l\'heure':'',p=suivre.prevu,
  avant=p&&(Date.now()-new Date(jourService()+'T00:00'))/6e4<p.a+15;
  const[t,d]={roule:()=>[S.min?`<small>${g} dans </small>${hm(S.min)}`:`<small>${g} </small>Elle arrive`,et+tard],quai:()=>[`À quai : ${g}`,(et||'Voie non indiquée')+tard],
    avenir:()=>['Pas encore partie',`Départ ${nomLive(S.depart.gare)} : ${heureDe(S.depart.reel)}.${S.depart.gare===suivre.gare?'':`<br>${g} : ${et}`}${tard}`],
    passe:()=>[`${g} : ${S.fin?'arrivée':'partie'} à ${heureDe(S.reel)}`,'Suivi terminé.'],
    supprime:()=>S.jusqua?[`S'arrête avant ${g}`,`Terminus avancé : ${nomLive(S.jusqua)}. Demande ce que tu dois faire.`]:S.saute?[`Ne dessert pas ${g}`,'Choisis une autre gare de relève, ou demande ce que tu dois faire.']:['Mission supprimée','Demande ce que tu dois faire.'],
    perdu:()=>['Pas de nouvelles de ce train',S.vu?`Dernière gare passée : ${nomLive(S.vu.gare)}, ${heureDe(S.vu.reel)}.`:'Son départ n\'est pas confirmé.'],
    absent:()=>avant?['Pas encore annoncée',`Prévue à ${heure(p.a)}${p.de?`, départ ${ouLieu(p.de)}`:''}. Je continue de la chercher.`]:['Absente du direct',p?`Elle était prévue à ${heure(p.a)}.`:'Vérifie le code. Je continue de la chercher.']}[S.etat]();
  return`<div class="dirV ${S.etat}${S.etat==='quai'||S.min<=5&&S.etat==='roule'?' proche':''}"><b class="num">${t}</b>${d}</div>`}
// 5 min puis 2 min avant, à quai, ou supprimée : le téléphone vibre (Android) et la phrase est lue aux lecteurs d'écran.
function alerte(S){if(!S)return;const p=S.etat==='roule'?S.min<=2?'2':S.min<=5?'5':'':S.etat,avant=suivre.palier;suivre.palier=p;
  if(avant==null||avant===p||!['5','2','quai','supprime'].includes(p)||avant==='2'&&p==='5')return;
  navigator.vibrate?.(p==='5'?200:[250,120,250]);const t=document.createElement('template');t.innerHTML=peintReleve(S);$('#annonce').textContent=`${suivre.nom}. ${t.content.querySelector('b').textContent}`}
// L'écran reste allumé pendant l'approche, sinon le téléphone se met en veille et le suivi s'arrête.
async function veille(on){if(on&&!verrou&&navigator.wakeLock){verrou=true;try{const v=await navigator.wakeLock.request('screen');verrou=v;v.onrelease=()=>verrou=null}catch{verrou=false;setTimeout(()=>verrou=null,3e4)}}else if(!on&&verrou?.release)verrou.release()}
function metPause(v){if(!v)geste=Date.now();if(endormi===v)return;endormi=v;$('#pause').hidden=!v;$('#live').classList.toggle('enPause',v);$('#planBoite').inert=v;if(v)$('#annonce').textContent='Le direct est en pause.';else charge();peintPouls();if(trains)peintVolet()}
const peintPouls=()=>{const v=recu?voyant():'';$$('.pouls').forEach(P=>{if(P.dataset.v!==v){P.dataset.v=v;P.innerHTML=v}});$('#pouls').hidden=!recu||!$('#ligneD').hidden};
function peintVolet(){const t=Date.now(),V=$('#volet');let h;if(!large.matches&&!V.classList.contains('flotte'))return;
  if(choix.train){const T=trains.find(x=>x.nom===choix.train),e=enLigne(trains,t,recu).find(x=>x.nom===choix.train&&RANG.has(x.de)&&RANG.has(x.vers));
    const tete=`<button class="fermeV" aria-label="Arrêter de suivre">×</button><h2 tabindex="-1">${esc(choix.train)} ${voyant()}</h2>${peintReleve(etatSuivi())}`;if(!T)h=`<div class="teteV">${tete}</div>`;
    else{const ici=`<i class="picT ${sensLive(T.arrets)}">${BEC}${TRAIN}</i>`,l=e&&lieuTrain(e),i0=e?T.arrets.findIndex(c=>c.gare===e.de):T.arrets.findLastIndex(c=>c.passe),g=e?.glisse||0;
      const A=T.arrets.slice(Math.max(0,i0)).map((c,i)=>{const la=e&&!i,passe=c.passe||la&&!e.quai;
        return`<li class="${c.sup?'non':passe?'passe':la?'ici':''}${c.gare===suivre?.gare?' rel':''}"><span class="num">${heureDe(c.reel+(la||c.passe||c.sup?0:g))}</span><b>${nomLive(c.gare)}</b><small>${passe?'passé':c.sup?'supprimé':la?`à quai${ici}`:c.voie?`voie ${esc(c.voie)}`:''}</small></li>`});
      if(l?.entre){const C=chemin(e.de,e.vers),G=T.arrets.slice(Math.max(0,i0)).map(c=>c.gare); // gares traversées, sans heure dans le direct
        C.forEach((x,k)=>{if(!G.includes(x)){const p=G.indexOf(C[k-1])+1;G.splice(p,0,x);A.splice(p,0,`<li class="passe"><span></span><b>${nomLive(x)}</b><small></small></li>`)}});
        A.splice(G.indexOf(l.entre[0])+1,0,`<li class="ici"><span></span><b>Le train est ici</b><small>${ici}</small></li>`)}
      if(sensLive(T.arrets)==='N')A.reverse(); // même sens que le plan : le nord en haut
      h=`<div class="teteV">${tete}<label class="relV">Relève à<select id="gareR">${T.arrets.filter(c=>!c.passe||c.quai||c.gare===suivre.gare).map(c=>`<option value="${esc(c.gare)}" ${c.gare===suivre.gare?'selected':''}>${nomLive(c.gare)}</option>`).join('')}</select></label>
      ${e?`<p class="ouV">Vers <b>${nomLive(e.fin)}</b>. ${l.entre?`Entre ${nomLive(l.entre[0])} et ${nomLive(l.entre[1])}`:`${e.quai?'À quai à':'À'} ${nomLive(e.de)}${e.tenu?` depuis ${heureDe(e.depuis)}`:''}`}.</p>`:''}</div>
      <ul class="arretsT">${A.join('')}</ul><small>Heures estimées, garde une marge pour ta relève.</small>`}}
  else{const P=prochains(trains,choix.gare,t,recu);
    const un=p=>{const m=Math.max(0,Math.floor((p.reel-t)/6e4));return`<li><b class="num ${p.sup?'non':''}">${p.sup?'Supprimé':p.quai?'À quai':m?`${m} min`:'Imminent'}</b><span><b>${p.arrivee?'Terminus ici':nomLive(p.fin)}</b><small>${heureDe(p.reel)}, ${esc(p.nom)}${p.voie?`, voie ${esc(p.voie)}`:''}${p.court?', train court':''}${!p.sup&&p.retard>=2?`<br><span class="tard">${p.retard} min de retard</span>`:''}</small></span></li>`};
    h=`<button class="fermeV gareV" aria-label="Fermer">×</button><h2 tabindex="-1">Prochains trains</h2><label>Gare<select id="gareL">${LIGNE_LIVE.map(([b,L])=>`<optgroup label="${b}">${L.map(g=>`<option value="${g}" ${g===choix.gare?'selected':''}>${nomLive(g)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="sensD">${[['N','Vers le nord'],['S','Vers le sud']].map(([k,n])=>{const L=P.filter(p=>p.sens===k).slice(0,3);return`<div><h3>${n}</h3>${L.length?`<ul class="proch">${L.map(un).join('')}</ul>`:'<p class="vide">Aucun train annoncé.</p>'}</div>`}).join('')}</div>`}
  // Liste des gares ouverte : on rafraîchit autour, sans la refermer.
  if(document.activeElement?.id==='gareR'&&V.dataset.c===JSON.stringify(choix)){const t=document.createElement('template');t.innerHTML=h;if(t.content.querySelector('#gareR')){for(const q of['.voyant','.dirV','.ouV','.arretsT']){const a=V.querySelector(q),b=t.content.querySelector(q);if(a&&b)a.replaceWith(b)}return}}
  if(V.dataset.h===h||document.activeElement?.id==='gareL'&&V.dataset.c===JSON.stringify(choix))return;V.dataset.h=h;V.dataset.c=JSON.stringify(choix);$('#voletC').innerHTML=h}
let traceP='';
function peintLigne(){const ok=trains&&Date.now()-recu<6e5;$('#ligneD').hidden=!ok;if(!ok||$('#live').hidden)return;
  const c=garesCoupees(trains,Date.now(),infos||[]),cle2=large.matches+$('#plan').clientWidth+[...c].join();
  if(cle2!==traceP){traceP=cle2;trainsP.clear();$('#plan').innerHTML=dessinePlan(c);$('#plan').style.height=GARES_P.length*HP+'px'}
  $$('#plan .gare').forEach(b=>b.setAttribute('aria-pressed',b.dataset.gare===choix.gare));{const o=trains.map(x=>x.nom).sort().map(n=>`<option>${esc(n)}</option>`).join('');if($('#codes').innerHTML!==o)$('#codes').innerHTML=o}avance();peintVolet();repere()}
// Sur téléphone, le volet monte du bas ; sur grand écran, il reste à côté du plan.
function choisit(c,flotte){choix=c.train?{train:c.train}:c;if(!c.train)suivre=null;else if(suivre?.nom!==c.train)suivre={nom:c.train,gare:c.releve,prevu:prevue(c.train)};const V=$('#volet');if(c.gare)try{localStorage.setItem('gareLive',c.gare)}catch{}
  if(flotte!=null&&!large.matches&&flotte!==V.classList.contains('flotte')){V.classList.toggle('flotte',flotte);if(flotte)V.classList.remove('haute')}
  document.activeElement?.id==='gareL'&&V.removeAttribute('data-c');peintLigne();const ici=c.train&&V.querySelector('.ici');V.scrollTop=ici&&innerHeight>480?ici.offsetTop+ici.offsetHeight*2-V.clientHeight:0}
let rendre=null;
// Le train ou la gare choisis restent visibles au-dessus du volet.
function degage(b){const r=(b.querySelector('span')||b).getBoundingClientRect(),bas=innerHeight-(large.matches?20:$('#volet').offsetHeight+16),haut=hautPlan();if(r.top<haut||r.bottom>bas)scrollBy({top:r.top<haut||r.bottom-bas>300?r.top-haut-60:r.bottom-bas,behavior:calme?'auto':'smooth'})}
$('#plan').onclick=e=>{const b=e.target.closest('button');if(!b)return;rendre=b;choisit(b.dataset.train?{train:b.dataset.train}:{gare:b.dataset.gare},true);$('#volet h2').focus({preventScroll:true});if(!large.matches)degage(b)};
const suit=(nom,gare)=>{choisit({train:nom,releve:gare},true);$('#volet h2')?.focus({preventScroll:true});const o=trainsP.get(nom);if(o)degage(o.b)};
matchMedia('(orientation:portrait)').onchange=()=>setTimeout(()=>{const o=suivre&&trainsP.get(suivre.nom);if(o)degage(o.b)},400); // téléphone tourné : le train suivi reste en vue
$('#cherche').onsubmit=e=>{e.preventDefault();const n=$('#code').value.trim().toUpperCase(),ok=estTrain(n);$('#codeNon').textContent=ok?'':'Un code de mission a 4 lettres et 2 chiffres, comme SOLI48.';if(ok){rendre=$('#code');$('#code').blur();suit(n)}};
const gareGardee=()=>{try{const g=localStorage.getItem('gareLive');if(RANG.has(g))return g}catch{}return'Saint-Rémy-lès-Chevreuse'};
$('#prochB').onclick=e=>{rendre=e.target;choisit({gare:choix.gare||gareGardee()},true);$('#volet h2').focus({preventScroll:true})};
const fermeVolet=()=>{choisit({gare:choix.gare||gareGardee()},false);rendre?.isConnected&&rendre.focus({preventScroll:true})};
$('#volet').onclick=e=>{if(e.target.closest('.fermeV'))fermeVolet()};$('#volet').onchange=e=>{if(e.target.id==='gareL'){choisit({gare:e.target.value});$('#gareL').focus({preventScroll:true})}
  if(e.target.id==='gareR'){suivre.gare=e.target.value;delete suivre.palier;try{localStorage.setItem('gareReleve',suivre.gare)}catch{}e.target.blur();avance();peintVolet()}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#live').hidden&&(choix.train||$('#volet').classList.contains('flotte')))fermeVolet()});
// Le volet suit le doigt, même rattrapé en plein mouvement. L'élan décide : vers le bas il se réduit puis se ferme, vers le haut il s'agrandit.
{const V=$('#volet');let g=null;const fin=e=>{if(!g)return;const{d,v}=g,vise=d+v*180;g=null;V.style.transition=V.style.transform='';if(e.type!=='pointerup')return;
    if(vise<-50)V.classList.add('haute');else if(vise>110){if(V.classList.contains('haute')&&vise<320)V.classList.remove('haute');else fermeVolet()}};
  V.onpointerdown=e=>{if(large.matches||e.target.closest('button')||!e.target.closest('.poignee,h2'))return;const y=new DOMMatrix(getComputedStyle(V).transform).m42;g={y:e.clientY-y,d:y,v:0,py:e.clientY,t:e.timeStamp};V.setPointerCapture(e.pointerId);V.style.transition='none';V.style.transform=`translateY(${y}px)`};
  V.onpointermove=e=>{if(!g)return;const d=e.clientY-g.y,dt=Math.max(1,e.timeStamp-g.t);g.v=.6*g.v+.4*(e.clientY-g.py)/dt;g.py=e.clientY;g.t=e.timeStamp;g.d=d;V.style.transform=`translateY(${d<0?d*.25:d}px)`};V.onpointerup=V.onpointercancel=fin}
const hautPlan=()=>large.matches?166:106;
$('#allerA').onclick=e=>{const b=e.target.closest('button');if(b)scrollTo({top:$('#plan').getBoundingClientRect().top+scrollY+b.dataset.g*HP-hautPlan(),behavior:calme?'auto':'smooth'})};
// Le sélecteur montre la partie de la ligne qu'on regarde.
function repere(){if($('#ligneD').hidden||$('#live').hidden)return;const g=(hautPlan()+HP*2-$('#plan').getBoundingClientRect().top)/HP,B=$$('#allerA button'),n=Math.max(0,B.findLastIndex(b=>g>=+b.dataset.g));B.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
addEventListener('scroll',repere,{passive:true});
large.addEventListener('change',()=>{$('#volet').classList.remove('flotte');peintLigne()});new ResizeObserver(()=>peintLigne()).observe($('#plan')); // téléphone tourné : le plan se redessine tout de suite
let tour=0;
const COURT=6e5,LONG=27e5; // sans toucher l'écran : pause après 10 min, ou 45 min pendant un suivi
function seconde(){const S=etatSuivi();alerte(S);if(!endormi&&Date.now()-geste>(S&&!['passe','supprime'].includes(S.etat)?LONG:COURT))metPause(true);
  vite=!endormi&&!$('#live').hidden&&['roule','quai'].includes(S?.etat);veille(vite);
  charge();if(++tour%15===0)peintTrains();if($('#live').hidden||document.hidden)return;
  peintPouls();if(!endormi&&!$('#ligneD').hidden&&trains){avance();if(tour%5===0)peintLigne()}}
for(const n of['pointerdown','keydown','scroll'])addEventListener(n,()=>{if(!endormi)geste=Date.now();else if($('#live').hidden)metPause(false)},{passive:true,capture:true});
$('#reprendre').onclick=()=>metPause(false);
const appel=async u=>{const r=await fetch(SERVEUR+'/api/'+u,{signal:AbortSignal.timeout(25e3)});if(!r.ok)throw r.status;if(r.status===204)return null;if(u.startsWith('trains'))recuT=Math.min(Date.now(),+r.headers.get('x-recu')||Date.now());return r.json()};
const dit=e=>e===429?'Trop de demandes pour le moment. Réessaie plus tard.':typeof e==='number'?`Le direct ne répond pas (erreur ${e}).`:'Pas de réponse. Vérifie ta connexion internet.';
// Trains : dès que le serveur peut en avoir de plus frais, toutes les 30 s pendant un suivi, entre 1 et 3 min sinon. Infos toutes les 2 min. Rien quand personne ne regarde.
async function charge(force){
  if(force)metPause(false);if(enCours||!force&&(endormi||bloque||document.hidden||$('#live').hidden&&$('#services').hidden))return;
  const t=Date.now(),vT=force||t-essai>=(vite?1e4:2e4)&&t-recuT>=(vite?3e4:6e4),vI=force||t-essaiInfos>=12e4;if(!vT&&!vI)return;
  enCours=true;if(vT)essai=t;if(vI)essaiInfos=t;peintDirect();
  const[a,b]=await Promise.allSettled([vT?appel(`trains?depuis=${recuT}${vite?'&suivi=1':''}`).then(j=>j&&lireTrains(j)):null,vI?appel('infos').then(j=>lireInfos(j,maintenant())):null]);
  enCours=false;
  if(a.reason)panne=dit(a.reason);else if(a.value){trains=a.value;recu=recuT;panne=''}
  if(b.reason)panneInfos=`Infos trafic : ${dit(b.reason)}`;else if(b.value){infos=b.value;panneInfos=''}
  bloque=[a.reason,b.reason].some(e=>[401,403,429].includes(e));if(panne&&panneInfos.endsWith(panne))panneInfos='';
  peintDirect();peintTrains();peintLigne()}
$('#versAller').onclick=()=>location.hash='aller';$('#majD').onclick=()=>charge(true);
setInterval(seconde,1e3);document.addEventListener('visibilitychange',()=>{if(!document.hidden){metPause(false);charge()}});addEventListener('hashchange',()=>{metPause(false);charge();peintLigne();if(aSuivre&&!$('#live').hidden){const a=aSuivre;aSuivre=null;rendre=null;requestAnimationFrame(()=>suit(...a))}});
$('#dateSv').addEventListener('change',peintDirect);
site();peintDirect();

/* 5. réserve */
const RES={'Saint-Rémy-lès-Chevreuse':[1110,1170],'Robinson':[1115,1175],'Massy-Palaiseau':[1115,1175],'Denfert-Rochereau':[1110,1170]};
$('#rGare').innerHTML=Object.keys(RES).map(g=>`<option>${g}</option>`).join('');
const resv=()=>{const[F,H]=RES[$('#rGare').value],d=$('#util').checked?390:420,L=[['A',270,'manoeuvre'],['B',390,'manoeuvre'],['C',700,'conduite'],['D',750,'conduite'],['E',840,'conduite'],['G',960,'retour'],['F',F,'retour'],['H',H,'retour']],z=$('#resReserve');
  if(!z.innerHTML)z.innerHTML='<div class="axe"><span>4 h</span><span>10 h</span><span>16 h</span><span>22 h</span><span>4 h</span></div>'+L.map(([t,,c])=>`<div class="jour"><b class="num">${t}</b><div class="piste"><div class="bloc" style="--c:var(--${c})"></div></div></div>`).join('');
  z.querySelectorAll('.bloc').forEach((b,i)=>{const s=L[i][1];b.style.left=(s-240)/14.4+'%';b.style.width=d/14.4+'%';b.textContent=`${heure(s)}–${heure(s+d)}`.replace(/\s*h\s*/g,"h")})};
$('#util').onchange=resv;$('#rGare').onchange=()=>{resv();maj.repos()};
const PUCE={non:'Non',oui:'Oui',si:'À voir',du:'Dû'},avis=(k,t,a)=>`<div class="avis"><span class="puce p-${k}">${PUCE[k]}</span><p>${t} <span class="src">${/^\d/.test(a)?'Article ':''}${a.replace(/^a/,'A')}.</span></p></div>`;
$('#vType').innerHTML='ABCDEFGH'.split('').map(t=>`<option>${t}</option>`).join('');
maj.repos=()=>{const deb=val('vDeb'),fin=val('vFin'),type=$('#vType').value,[F,H]=RES[$('#rGare').value],debRes={A:270,B:390,C:700,D:750,E:840,F,G:960,H}[type];
  $('#resVerif').innerHTML=deb==null||fin==null?manque:`<p class="doux" style="margin:10px 0 0">Ta réserve ${type} : ${heure(debRes)} à ${heure(debRes+420)}.</p>`+demande({type,debRes,deb,fin,nature:$('#vNat').value,repos:etat.repos,deja:$('#vDeja').checked}).map(x=>avis(...x)).join('')};
$('#verif').oninput=maj.repos;
const TERM={rem:'Saint-Rémy',rob:'Robinson',mpa:'Massy-Palaiseau',den:'Denfert-Rochereau',nor:'Gare du Nord',myc:'Mitry-Claye',ryr:'Aéroport CDG 2'};
$('#tDe').innerHTML=Object.entries(TERM).slice(0,6).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
const cacheT={};
$('#resAcces').innerHTML=Object.entries(ACCES).map(([g,x])=>`<div class="ligne trajet"><span><b>${TERM[g]}</b></span><span></span><ul><li>Prise de service → départ de ton train : <b class="num">${hm(x.pris)}</b></li><li>Arrivée de ton train → fin de service : <b class="num">${hm(x.rendu)}</b></li></ul><small style="grid-column:1/-1">${x.pris<15?`Dont marche : environ ${hm(x.va)} à l'aller, ${hm(x.vient)} au retour.`:'Détail de la marche inconnu.'}</small></div>`).join('');
const ZONE={rem:62978,rob:427230,mpa:63244,den:71056,nor:71410,myc:69065,ryr:73699},cacheR=new Map();
const met=()=>{const m=maintenant();$('#tJour').value=`${m.slice(0,4)}-${m.slice(4,6)}-${m.slice(6,8)}`;$('#tHeure').value=`${m.slice(9,11)}:${m.slice(11,13)}`};
let marcheDe='',tourT=0;
maj.quandT=()=>maj.sens();
// Une étape = une ligne : l'heure où on monte, ce qu'on prend, d'où à où.
const etapesT=i=>{const E=i.etapes.filter(x=>x.nom),nu=x=>esc(x.replace(/^Gare d(e |u |')/,''));
  return`<ol class="route">${E.map(x=>`<li class="r-${x.genre}"><b class="num">${heureDe(x.dep)}</b><i>${picto(x.genre)}</i><span><b>${esc(x.nom)}</b><small>${nu(x.de)} → ${nu(x.a)}</small></span></li>`).join('')}<li class="r-fin"><b class="num">${heureDe(E.at(-1).arr)}</b><i></i><span><b>${nu(E.at(-1).a)}</b></span></li></ol>`};
maj.sens=async()=>{
  const tour=++tourT,ici=$('#tDe').value,aller=etat.sens==='A',avant=etat.quandT==='V',Z=$('#reponse'),n=id=>Math.max(0,+$('#'+id).value||0);
  if(etat.quandT==='N'||!$('#tJour').value&&!$('#tHeure').value)met();
  $('#quandC').hidden=etat.quandT==='N';
  const dest=$('#tVers').value;$('#tVers').innerHTML=Object.entries(TERM).filter(([k])=>k!==ici).map(([k,x])=>`<option value="${k}">${x}</option>`).join('');$('#tVers').value=dest&&dest!==ici?dest:ici==='den'?'rem':'den';
  const[l1,l2]=aller?[$('#lDe'),$('#lVers')]:[$('#lVers'),$('#lDe')];if($('#deVers').firstElementChild!==l1)$('#deVers').prepend(l1,l2);
  l1.firstElementChild.textContent='Départ';l2.firstElementChild.textContent='Arrivée';$('#lDe').firstElementChild.textContent+=', mon attachement';
  if(ici+etat.sens!==marcheDe){marcheDe=ici+etat.sens;$('#tMarche').value=ACCES[ici][aller?'va':'vient']}
  const g=$('#tVers').value,[a,b]=aller?[ici,g]:[g,ici],t0=val('tHeure'),marche=n('tMarche'),corr=n('tCor'),av=aller?3+marche:0,apres=aller?0:marche+2;
  if(t0==null||!$('#tJour').value){$('#compteL').innerHTML='';return Z.innerHTML='<p class="vide">Choisis un jour et une heure.</p>'}
  // Avant 3 h, la fiche horaire est celle de la veille.
  const[y,m,d]=$('#tJour').value.split('-'),nuit=t0<180,jour=new Date(y,m-1,d-nuit),deux=x=>String(x).padStart(2,'0'),min=x=>+new Date(jour.getFullYear(),jour.getMonth(),jour.getDate(),0,x);
  const t1=nuit?t0+1440:t0,ref=avant?t1-apres:t1+av,q=min(ref),o=offreDu(`${jour.getFullYear()}-${deux(jour.getMonth()+1)}-${deux(jour.getDate())}`),A=o&&(cacheT[o]??=arrets(o)),r=A&&(avant?arriverAvant(A,a,b,ref,corr):itineraire(A,a,b,ref,corr));
  const prevu=r&&{dep:min(r.dep),arr:min(r.arr),etapes:r.J.map((x,k)=>({genre:'train',nom:'RER B',de:k?ouLieu(r.J[k-1].a):TERM[a],a:TERM[x.a]||ouLieu(x.a),dep:min(x.dep),arr:min(x.arr)}))};
  const debut=i=>(avant?i.dep:q)-av*6e4,fin=i=>i.arr+apres*6e4,duree=i=>Math.ceil((fin(i)-debut(i))/6e4);
  const montre=(I,vrai,note='')=>{const i=I[0],ecart=vrai&&prevu?Math.round((avant?debut(prevu)-debut(i):fin(i)-fin(prevu))/6e4):0,tard=avant&&debut(i)<Date.now()-6e4;
    Z.innerHTML=`<p class="doux">${avant?'Pars à':aller?'Tu arrives à':'Tu finis à'}</p><p class="grandH num">${heureDe(avant?debut(i):fin(i))}</p>
      <p class="sousH">${avant?`${aller?'Arrivée':'Fin de service'} à ${heureDe(fin(i))}`:`${hm(duree(i))} en tout`}</p>
      ${tard?'<p class="non">Trop tard, cette heure est passée.</p><button class="voir" data-now>Partir maintenant</button>':ecart>1?`<span class="tard">${hm(ecart)} ${avant?'plus tôt':'de plus'} que prévu</span>`:vrai&&prevu?'<span class="ok">Comme prévu</span>':''}
      ${etapesT(i)}${I[1]?`<details class="autre"><summary>Autre possibilité</summary>${etapesT(I[1])}</details>`:''}<small>${vrai?`Temps réel, vu à ${heureDe(Date.now())}`:note}</small>`;
    const L=[aller&&['Prise de service',3],aller&&['Marche jusqu\'au quai',marche],['Trains et attente',duree(i)-av-apres],!aller&&['Marche depuis le quai',marche],!aller&&['Fin de service',2],['Total',duree(i)],vrai&&prevu&&['Prévu à la fiche horaire',duree(prevu)]].filter(Boolean);
    $('#compteL').innerHTML=L.map(([k,x])=>`<div class="ligne"><span>${k}</span><b class="num">${hm(x)}</b></div>`).join('')};
  const repli=(note,encore)=>{if(prevu)montre([prevu],false,note+' Voici l\'horaire prévu.');else{$('#compteL').innerHTML='';Z.innerHTML=`<p class="vide">${note} ${o?'Aucun RER prévu à cette heure.':'Pas de fiche horaire pour ce jour.'}</p>`}
    if(encore)Z.insertAdjacentHTML('beforeend','<p><button class="voir" data-encore>Réessayer</button></p>')};
  if($('#aller').hidden)return;
  if(q<Date.now()-3e5)return repli('Heure passée.');
  const u=`trajet?de=${a}&vers=${b}&avant=${+avant}&quand=${maintenantDe(q)}`;
  Z.innerHTML='<p class="vide">Recherche du trajet…</p>';
  await new Promise(x=>setTimeout(x,400));if(tour!==tourT)return; // laisse finir la saisie, épargne le quota
  try{let c=cacheR.get(u);if(!c||Date.now()-c.t>6e4)cacheR.set(u,c={t:Date.now(),I:lireItineraires(await appel(u))});
    if(tour!==tourT)return;const I=[...c.I];if(avant)I.sort((x,z)=>z.dep-x.dep);
    I.length?montre(I,true):repli('Aucun trajet en temps réel.')}
  catch(x){if(tour===tourT)x===404?repli('Aucun trajet en temps réel.'):repli(dit(x),true)}};
$('#trajet').oninput=()=>maj.sens();$('#inverse').onclick=()=>{etat.sens=etat.sens==='A'?'R':'A';maj.sens()};
$('#reponse').onclick=e=>{const b=e.target.closest('button');if(b)b.dataset.encore!=null?maj.sens():$('#trajet [data-v=N]').click()};

$('#demandes').innerHTML=[
['non','Repartir en ligne alors qu\'un retard me ferait dépasser 7 h','Interdit si, au moment où on te le demande, la durée prévisible dépasse 7 h. C\'est la durée prévisible qui compte, pas l\'heure affichée à ta montre.','05-04','Je suis à … de présence, ce train me mène au-delà de 7 h. Article 05-04, je ne peux pas repartir en ligne.'],
['non','Rester 7 h après avoir conduit','Utilisé à l\'improviste au moins 1 h en ligne, avec ou sans voyageurs, tu ne dépasses pas 6 h 30. Seule exception : ta première conduite arrive trop tard pour te libérer. Tu ne dépasses alors pas ton heure de fin normale, et la différence t\'est due.','03-17 et annexe 6','J\'ai conduit plus d\'une heure en ligne. Article 03-17, je termine à 6 h 30.'],
['non','Me changer de catégorie deux fois','Jour, mixte, nuit : un seul changement entre deux repos, et pour une seule journée. Il faut aussi une vraie nécessité.','03-15','On m\'a déjà changé de catégorie le …. Article 03-15, c\'est une seule fois entre deux repos.'],
['si','Me changer de catégorie la veille ou au retour d\'un repos','Seulement si ton absence devient plus longue. Exemple permis : mixte vers jour la veille d\'un repos. L\'inverse ne l\'est pas.','03-15','Ce changement raccourcit mon repos. Article 03-15, il doit l\'allonger.'],
['non','Un préchauffage au retour de repos','Interdit si tu étais prévu de jour.','03-15','Je rentre de repos et je suis prévu de jour. Article 03-15, pas de préchauffage.'],
['si','Rester faire du temps supplémentaire','Le texte parle des agents qui « acceptent » d\'en faire une fois le service fini ou presque. Un retard en ligne est un autre cas : il se compte d\'office, et ce qui dépasse 10 min compte double.','05-02 et 05-03','C\'est du temps supplémentaire au sens de l\'article 05-02 : je n\'accepte pas aujourd\'hui.'],
['si','Un chauffage de nuit','Ordre prévu : agents de transport de nuit, puis réserves H, F et G. À chaque fois l\'habilité d\'abord, le volontaire ensuite. Ni habilité ni volontaire, tu n\'es pas dans la liste.','03-08','Je ne suis ni habilité ni volontaire. Quel point de l\'article 03-08 me désigne ?'],
['si','Des manœuvres spéciales','Réservées aux conducteurs autorisés, inscrits sur une liste. La circulaire cite Massy-Palaiseau et une liste commune à Denfert et Robinson. Aucune pour Saint-Rémy.','02-02 et 03-12 à 03-14','Je ne suis pas inscrit sur la liste des remplacements de manœuvres spéciales.'],
['oui','Aller travailler dans une autre gare','C\'est possible, et ton trajet compte comme du temps de présence. Sur la B, les réserves prennent ou finissent à Denfert, Massy, Robinson et Saint-Rémy.','06-05, annexes 3 et 4','D\'accord. Le trajet compte dans ma présence, je le note sur mon bulletin.'],
['oui','Faire autre chose que conduire','Oui, si c\'est une tâche prévue aux tableaux de présence ou utile au service des trains : agent de sécurité sur un train, pilote, préchauffage, chauffage. Cet article ne passe jamais avant les autres.','03-20','Quelle tâche exactement ? L\'article 03-20 vise le service des trains.'],
['oui','Changer mon service au dernier moment','La répartition l\'établit 6 jours avant, puis peut le modifier jusqu\'au jour même. Elle doit respecter la circulaire, sauf si cela entraîne « trop de remaniement en cascade ». C\'est la porte de sortie du texte : demande quelle cascade. Un changement arrivé avant ta fin de service doit t\'être montré avant que tu partes.','03-01 et 03-04','Quel remaniement en cascade empêche d\'appliquer la règle ? Je voudrais que ce soit noté.'],
['si','Me donner d\'autres heures parce que mon service est supprimé','Tu avais un service désigné et il disparaît : tu gardes les mêmes heures de présence que ce service.','03-19','Mon service était de … à …. Article 03-19, je garde ces heures.']
].map(([k,q,t,a,d])=>`<details><summary><span class="puce p-${k}">${PUCE[k]}</span><span>${q}</span></summary><p>${t} <span class="src">Article ${a}.</span></p><p class="dire"><small>À dire</small><br>« ${d} »</p>${q.includes('autre gare')?'<button class="btn" id="versAcces" style="margin-bottom:12px">Temps alloué jusqu\'au quai</button> <button class="btn" id="versTrajets" style="margin-bottom:12px">Temps vers chaque terminus</button>':''}</details>`).join('')+'<p class="src">RER C 15, septembre 2013, toujours affichée en vigueur. Une note plus récente ou un accord local peut changer un point.</p>';

/* cas concrets : [étiquette, titre, situation, texte, lecture, réponse possible, à dire] */
$('#cas').innerHTML=[
['oui','On me donne un train qui finit trop juste','Tu es de réserve A à Massy, fin à 11 h 30. On te propose un train qui arrive à quai à 11 h 26.','Quand tu rends un train, on compte 1 min de consignes, la marche jusqu\'au local et 2 min de fin de service. DIR 040, articles 9 et 27.','À Massy, cela fait au moins 7 min dans les tableaux de présence. Tu finirais à 11 h 33, pas à 11 h 26 : c\'est cette heure qu\'il faut comparer à ta fin de réserve.','« L\'arrivée du train est avant 11 h 30. » Mais ton service ne s\'arrête pas quand le train s\'arrête.','Avec la marche et la fin de service, je termine à 11 h 33. DIR 040, article 27.'],
['si','Incident : on change mon train','Un incident perturbe la ligne. La régulation supprime ta mission ou l\'envoie ailleurs.','Après un incident, la régulation peut modifier ou supprimer un ou plusieurs trains, sur tout ou partie du parcours. ISF 211, article 22.','L\'article parle des trains, pas de ta fiche de travail. On change la mission en cours, puis tu reprends ta fiche là où elle en est.','Que l\'article ne dit pas non plus que ta fiche reste intacte. C\'est vrai : le texte se tait.','J\'assure la modification de ce train. Pour la suite, je reprends ma fiche de travail. Qui la modifie, et sur quel texte ?'],
['du','Réserve : on me demande une remise à l\'heure','Après un incident, on te demande de partir de Saint-Rémy ou de Robinson pour combler un trou.','L\'accord ligne B du 5 mai 2014 le permet si l\'intervalle entre deux départs atteint 20 min. La mission va d\'un terminus RATP à un terminus SNCF. Elle ne sert pas à remplacer un conducteur manquant de la SNCF. Le RER C 15 reste valable.','Sens sud vers nord seulement, puis retour en voyageur. Dès 1 h de conduite, la limite de 6 h 30 de l\'article 03-17 s\'applique, retour compris.','Que l\'accord ne parle pas du retour. C\'est vrai : le retour en voyageur est une lecture.','Quel incident, quel intervalle, depuis quel terminus ? Et à quelle heure suis-je de retour à mon attachement ?'],
['du','Retard de nuit un soir de Stade de France','Service de nuit de 6 h 28, fin prévue à 1 h 07. Tu finis à 1 h 43, soit 36 min de retard.','Un accord de 1998, propre à la ligne B, compense 5 fois le retard après 1 h 15, et 5 fois ce qui dépasse 6 h 45 de travail.','28 min après 1 h 15, soit 140 min. 19 min au-delà de 6 h 45, soit 95 min. Le livret additionne les deux, en plus des compensations du RER C 15.','Que les deux ne s\'ajoutent pas, ou que la soirée n\'est pas classée « manifestation exceptionnelle ».','Ce soir est-il classé manifestation exceptionnelle ? Je note mon retard sur mon bulletin.'],
['du','On me rajoute une tâche pendant ION, RM ou DON','Ta fiche porte une instruction, un renfort manœuvre ou une disposition, et on te demande autre chose.','Le RER C 15 ne définit aucun de ces trois mots. L\'article 03-20 permet d\'autres tâches utiles aux trains, mais il parle des conducteurs de réserve.','ION : instruction seulement, pas de manœuvre ni de train à ramener. RM : aide à la manœuvre de gare. DON : un temps pour souffler. Le livret cite une décision de la Cour de cassation du 20 février 2013.','Que tu es en service, donc disponible. Il faut alors te montrer le texte.','Ma fiche indique … jusqu\'à …. Quel texte prévoit cette tâche pendant ce temps ?']
].map(([k,q,...T])=>`<details><summary><span class="puce p-${k}">${{oui:'Écrit',si:'Lecture',du:'Délégué'}[k]}</span><span>${q}</span></summary>${['La situation','Ce que dit le texte','Notre lecture','Ce qu\'on peut te répondre'].map((t,i)=>`<p><b>${t}</b><br>${T[i]}</p>`).join('')}<p class="dire"><small>À dire</small><br>« ${T[4]} »</p></details>`).join('')+'<p style="margin:14px 0 0"><b>Pas d\'accord ?</b> Cite l\'article, fais noter ton désaccord, appelle un délégué. Un refus sur-le-champ peut se retourner contre toi.</p>';
/* 6. repères */
$('#flou').innerHTML=[['Le type de matériel','Les temps de garage ne valent que pour les MI79 et MI84. Aucun de ces documents ne donne de temps pour un autre matériel de la ligne B.'],
['La veille d\'un repos, quand tu es de réserve','La compensation ne part pas de ta fin normale mais d\'une heure plus tardive. Réserve A : fin normale à 11 h 30, compensation à partir de 12 h 30. Même écart pour C (20 min), D (30 min) et G (1 h). La circulaire n\'explique pas pourquoi. Annexes 5 et 7.'],
['La moyenne de 7 h 30','Un service est limité à 6 h 30, donc plus court que la durée moyenne affichée. Le mode de calcul de cette moyenne n\'est pas donné.'],
['Finir pile à 23 h','Le type G finit « avant 23 h » et le type F « après 23 h ». L\'appli classe 23 h 00 en G, comme la réserve G de l\'annexe 5.'],
['Le retournement minimum','Un passage au tiroir ne peut pas descendre sous 7 min, mais la réduction de 3 min 35 s pour glissement peut mener plus bas. SPF 206, page 21.'],
['Vérifications, changement de cabine, couplement','DIR 040 donne les étapes et REC 033 un total. Aucun des deux ne dit clairement si les essais de frein (45 s) et de veille automatique (1 min 45) sont déjà dans ce total.'],
['Une distance incohérente','Gif / Courcelle : 2 969 m dans un sens, 2 049 m dans l\'autre, pour un temps quasi identique. L\'une est sûrement une faute de frappe. L\'appli n\'utilise pas les distances.']].map(([t,d])=>`<details><summary>${t}</summary><p>${d}</p></details>`).join('');

// Chacun retrouve son attachement à l'ouverture.
for(const id of['site','tDe','rGare']){const e=$('#'+id);let v;try{v=localStorage.getItem('choix-'+id)}catch{}if(v&&[...e.options].some(o=>o.value===v||o.text===v))e.value=v;e.addEventListener('change',()=>{try{localStorage.setItem('choix-'+id,e.value)}catch{}})}
site();maj.jour();calcRetard();$('#versTrajets').onclick=()=>location.hash='aller';$('#versAcces').onclick=()=>{$('#acces').closest('details').open=true;$('#acces').scrollIntoView({behavior:calme?'auto':'smooth'})};maj.quand();maj.repos();maj.branche();maj.action();releve();resv();ouvre();charge();
if(calme){$('#temps').value=1000;place();pause()}else if(!$('#journee').hidden)lire();
// Toujours la dernière version : au retour dans l'appli après 6 h, la page se recharge.
const ne=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine&&Date.now()-ne>216e5)location.reload()});
if('serviceWorker'in navigator&&SERVEUR)navigator.serviceWorker.register('sw.js').catch(()=>{}); // sans lui, l'appli marche quand même en ligne
