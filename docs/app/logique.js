// Données recopiées des PDF + calculs purs (testés par test.mjs).
const GARES_S=['Gare du Nord','Châtelet-Les Halles','Saint-Michel','Luxembourg','Port-Royal','Denfert-Rochereau','Cité Universitaire','Gentilly','Laplace','Arcueil-Cachan','Bagneux','Bourg-la-Reine','Parc de Sceaux','La Croix de Berny','Antony','Fontaine Michalon','Les Baconnets','Massy-Verrières','Massy-Palaiseau','Palaiseau','Palaiseau-Villebon','Lozère','Le Guichet','Orsay-Ville','Bures-sur-Yvette','La Hacquinière','Gif-sur-Yvette','Courcelle-sur-Yvette','Saint-Rémy-lès-Chevreuse'];
const GARES={S:GARES_S,R:[...GARES_S.slice(0,12),'Sceaux','Fontenay-aux-Roses','Robinson']};
// SPF 206 ann. 3, secondes : [arrêt-arrêt, arrêt-passage, passage-arrêt, passage-passage], du nord au sud
const V1S=[[166.8,154.5],[81.9,68.2,69,55.3],[82.5,69.4,67.1,54],[64.2,52.6,52.5,40.9],[78.9,69.2,66.9,57.1],[108.9,94,98.3,83.4],[66.3,50.7,53.1,37.4],[76.6,58.6,58.8,40.3],[88.4,69.4,70.8,51.6],[68.4,49.7,51.6,31.9],[118.9,102.4,104,88.1],[88.1,69.8,72.2,54.6],[78.4,59.2,61.2,41.8],[70.2,49.9,53.9,33.2],[95.4,79.9,79.4,63.8],[64.5,49,48.1,32.3],[84.7,69,68.3,49],[105.6,89.5,89.3,73.1],[102.7,85,86.9,69.1],[80.8,65.3,63.9,48.4],[122.6,103.8,106,87.1],[96.3,78.1,78.6,60.4],[93.3,77.1,75.4,59.1],[87.1,72.5,71.7,57],[82.3,63.4,65.6,44.8],[83.2,64.7,66.6,48],[158.4,136.5,141.88,119.9],[142.6,,123.4]];
// voie 2 : même rangement (nord en premier), temps du sens sud vers nord
const V2S=[[164.4,,151.4],[79,65.9,67.4,53.3],[96.3,85.4,86.7,75.9],[64.6,51.8,53.4,40.6],[77.3,64,66.7,53.7],[110.1,93,95.9,78.7],[66.1,52.4,50.9,37.2],[76.3,58.6,60.4,42.7],[87.6,69.4,69.1,51.6],[69.4,51.9,51.1,32.8],[118.6,102.9,103.6,88.2],[89.1,72.1,71.1,54.4],[77.6,60.2,59.2,41.6],[70.6,55.2,53.8,38.3],[95.4,78,80.6,63.2],[64.6,47.3,50,32.6],[87.6,70.2,72.8,55.4],[104.7,86.9,91.5,73.7],[103.3,86.7,85.7,69],[81.6,64.3,66.4,48.9],[124,105.7,105.4,87.1],[96.8,78.9,79.1,61.3],[102.9,84.7,93.1,75],[87.6,74.2,73,59.5],[82,65.3,63.4,46.7],[84.3,68.2,67.2,50.2],[157,139.7,134.1,117.7],[114.4,96]];
const V1={S:V1S,R:[...V1S.slice(0,10),[123.7,112.4,108.8,97.4],[87.7,74.8,75.4,62.4],[75,63.6,61.4,50],[116.4,,104.1]]};
const V2={S:V2S,R:[...V2S.slice(0,10),[124.3,108.9,113.3,97.6],[87.8,75,75.1,62.3],[74.1,60.2,62.8,48.9],[96.4,83.8]]};
// SPF 206 ann. 8, secondes d'arrêt : [voie 1 | voie 2], marches dans l'ordre B A C D
const ARRETS={};`Châtelet-Les Halles 50,50,50,30 50,50,50,30
Saint-Michel 35,35,30,25 35,35,30,25
Luxembourg 35,35,30,25 35,35,30,25
Port-Royal 28,28,25,25 28,28,25,25
Denfert-Rochereau 50,50,50,50 50,50,50,50
Cité Universitaire 25,30,25,25 30,25,25,25
Gentilly 22,27,22,20 27,22,22,20
Laplace 25,30,25,20 30,25,25,20
Arcueil-Cachan 22,25,22,20 25,22,22,20
Bagneux 25,30,25,20 30,25,25,20
Bourg-la-Reine 30,35,30,25 35,30,30,25
Parc de Sceaux 18,23,18,15 23,18,18,15
La Croix de Berny 20,25,20,20 25,20,20,20
Antony 25,40,25,25 40,25,25,25
Fontaine Michalon 20,25,20,20 25,20,20,20
Les Baconnets 25,30,20,20 30,25,20,20
Massy-Verrières 20,25,20,18 25,20,20,18
Massy-Palaiseau 50,50,50,50 50,50,50,50
Palaiseau 22,30,22,20 30,22,22,20
Palaiseau-Villebon 22,30,22,20 30,22,22,20
Lozère 20,25,20,20 25,20,20,20
Le Guichet 22,25,22,20 25,22,22,20
Orsay-Ville 30,35,30,25 35,30,30,25
Bures-sur-Yvette 22,25,22,20 25,22,22,20
La Hacquinière 20,25,20,20 25,20,20,20
Gif-sur-Yvette 20,25,20,20 25,20,20,20
Courcelle-sur-Yvette 20,20,20,18 20,20,20,18
Sceaux 22,25,22,20 25,22,22,20
Fontenay-aux-Roses 22,25,22,20 25,22,22,20`.split('\n').forEach(l=>{const[,g,a,b]=l.match(/^(.*) (\S+) (\S+)$/);ARRETS[g]=[a,b].map(x=>x.split(',').map(Number))});
// SPF 206 ann. 5, secondes : gare, manœuvre, voyageurs, parcours, cabine, parcours, voyageurs, total imprimé
const RETOURS=[['Gare du Nord','à quai',0,0,360,0,0,360],['Saint-Rémy-lès-Chevreuse','à quai',0,0,360,0,0,360],['Massy-Palaiseau','quai A, trottoir, quai 2',60,53.7,275,54.5,50,493.2],['Orsay-Ville','quai 1 vers voie Z',60,46.8,340,57.1,35,538.9],['Orsay-Ville','voie Z vers quai 1',60,68.1,340,51.7,35,554.8],['Laplace','quai 2 vers quai Z',60,63.6,340,49,30,542.6],
['Bourg-la-Reine','quai 2 bis vers 1 bis',60,47.9,340,59.8,35,542.7],['Bourg-la-Reine','quai 1 vers 2',60,57.3,340,59.4,35,551.7],['Palaiseau','quai 2 vers 1',60,57.7,340,55.7,30,543.4],['La Croix de Berny','quai 1 vers 2',60,54,340,66.7,25,545.7],['Port-Royal','quai 2 vers 1',60,61.4,340,60.2,28,549.6],['Arcueil-Cachan','quai 2 vers 1',60,75.1,340,55.6,25,555.7],['Gif-sur-Yvette','quai 1 vers 2',60,69.1,340,64,25,558.1],['Cité Universitaire','quai 2 vers 1',60,83.8,340,61.6,30,575.4],['Gare du Nord','voie 43, VDR, voie 44',60,53.9,340,72.7,60,586.6],['Palaiseau-Villebon','quai 1 vers 2',60,92.2,340,88,30,610.2],['Denfert-Rochereau','quai 1 vers 2',60,90.5,340,86.6,50,627.1],['Lozère','quai 2 vers 1',60,100.9,340,106.8,25,632.7],['Châtelet-Les Halles','quai 2B vers 1B',60,77,340,108.1,50,635.1],['Antony','quai 2 vers 1',60,102.2,340,93,40,635.2],['Bagneux','quai 1 vers 2',60,101,340,105,30,636],['Gare du Nord','voie 43, VRO, voie 44',60,118.5,340,61,60,639.5]];
// NT B 520, minutes : [gare, D|G, situation, page, note, [[voie, [1 élément par position], [2 éléments]]]]
const GARAGE=[
['Denfert-Rochereau','D','Vers le nord, depuis l\'attachement',6,'Compté jusqu\'au départ du train quai 2 vers le nord.',[['Voie 3',[27,29],[29]],['Voie 4',[34,36],[38]],['Voie 9 sans renfort',[37,39,42,43],[44,47]],['Voie 9 avec renfort',[30,32,34,36],[34,38]]]],
['Denfert-Rochereau','D','Vers le nord, depuis Cité Universitaire',6,'Compté de ton arrivée à Cité Universitaire jusqu\'au départ du train voie 4. Ajoute 3 min si le train part du quai 2 de Denfert.',[['Voie 4, arrivée quai 1',[23,22],[22]],['Voie 4, arrivée quai 2',[19,17],[17]]]],
['Denfert-Rochereau','D','Vers le nord à contre-sens, depuis l\'attachement',7,'Compté jusqu\'au départ du train de la position 1-9.',[['Voie 9',[23,25,28,29],[27,32]]]],
['Denfert-Rochereau','D','Vers le sud, depuis l\'attachement',8,'Compté jusqu\'au départ : voie 3 pour les voies 3 et 9, voie Z pour la voie 4.',[['Voie 3',[17,19],[17]],['Voie 4',[38,40],[44]],['Voie 9 sans renfort',[31,32,35,37],[36,40]],['Voie 9 avec renfort',[27,29,31,33],[31,35]]]],
['Denfert-Rochereau','D','Vers le sud, depuis Cité Universitaire',8,'Compté de ton arrivée à Cité Universitaire quai 1 jusqu\'au départ du train voie Z.',[['Voie 4',[28,30],[32]]]],
['Denfert-Rochereau','G','Depuis le nord, retour à l\'attachement',9,'Compté depuis l\'arrivée du train quai 1.',[['Voie 3 sans renfort',[15,16],[22]],['Voie 3 avec renfort',[9,10],[13]],['Voie 4 sans renfort',[19,20],[23]],['Voie 9',[15,17,19,21],[19,23]]]],
['Denfert-Rochereau','G','Depuis le nord, retour à Cité Universitaire',9,'Compté de l\'arrivée du train quai 1 à Denfert jusqu\'à ton retour à Cité Universitaire quai 2.',[['Voie 4',[18,17],[20]]]],
['Denfert-Rochereau','G','Depuis le sud, retour à l\'attachement',10,'Voie 3 : compté depuis l\'arrivée quai 3. Voie 4 : depuis l\'arrivée voie Z. Voie 9 : depuis le départ de la voie Z. Avec renfort, le titulaire laisse le train quai 3 et le renfort va le garer.',[['Voie 3',[7,8],[12]],['Voie 4',[25,27],[31]],['Voie 9 sans renfort',[18,20,22,24],[23,28]],['Voie 9 avec renfort, titulaire',[2,2,2,2],[2,2]],['Voie 9 avec renfort, l\'agent de renfort',[17,19,21,23],[22,26]]]],
['Denfert-Rochereau','G','Depuis le sud, retour à Cité Universitaire',11,'Compté de l\'arrivée du train à Cité Universitaire quai 2 jusqu\'à ton retour au même quai.',[['Voie 4',[14,16],[22]]]],
['Laplace','D','Vers le sud',12,'Compté de ton arrivée à Laplace quai 1 jusqu\'au départ du train voie 4T.',[['Voie 4T',[23,22],[22]]]],
['Laplace','G','Depuis le sud',12,'Compté de l\'arrivée du train voie 4T jusqu\'à ton retour quai 2.',[['Voie 4T',[13,11],[17]]]],
['Bourg-la-Reine','D','Vers le nord',13,'Compté de ton arrivée en queue quai 1 jusqu\'au départ voie B. Ajoute 4 min si tu arrives en tête quai 1 ou quai 2, 5 min en tête quai 2 bis.',[['Voies 3 et 5',[21,20],[19]],['Voie 3T',[35,37],[40]]]],
['Bourg-la-Reine','D','Vers le sud',13,'Compté de ton arrivée quai 1 ou 2 jusqu\'au départ vers Massy ou Robinson. Ajoute 1 min si tu arrives en tête quai 2 bis.',[['Voies 3 et 5',[32,31],[33]],['Voie 3T',[29,30],[33]]]],
['Bourg-la-Reine','G','Depuis le nord',14,'Compté de l\'arrivée du train voie B jusqu\'à ton retour quai 1 ou 2. Si le train vient du sud, ajoute 5 min (1 élément) ou 6 min (2 éléments).',[['Voies 3 et 5',[15,14],[20]],['Voie 3T',[24,26],[30]]]],
['La Croix de Berny','D','Vers le nord',15,'Compté de ton arrivée quai 1 jusqu\'au départ du train vide quai 2. Ajoute 5 min si tu arrives quai 2, 1 min si le train part avec voyageurs.',[['Voie 3T',[32,34],[39]],['Voies 3 et 5',[43,45],[50]]]],
['La Croix de Berny','D','Vers le sud',15,'Compté de ton arrivée quai 1 jusqu\'au départ voie 3T. Ajoute 5 min si tu arrives quai 2.',[['Voie 3T',[22,24],[28]],['Voies 3 et 5',[33,35],[39]]]],
['La Croix de Berny','G','Depuis le nord',16,'Compté de l\'arrivée du train vide quai 1 jusqu\'à ton retour quai 1. Ajoute 5 min si tu reviens quai 2.',[['Voie 3T',[11,13],[17]],['Voies 3 et 5',[9,10],[13]]]],
['La Croix de Berny','G','Depuis le sud',16,'Compté de l\'arrivée du train voie 3T jusqu\'à ton retour quai 2. Retire 5 min si tu reviens quai 1.',[['Voie 3T',[13,11],[17]],['Voies 3 et 5',[20,22],[26]]]],
['Massy-Palaiseau','D','Vers le nord',17,'Compté jusqu\'au départ du train, service voyageurs compris.',[['Voies A, B et 2',[20,19],[24]],['Voie Z',[23,25],[27]],['Voie 4',[32,34],[38]],['Voie 6',[32,34],[38]],['Voie 8',[30,31],[36]],['Voie 10',[30,32],[36]],['Voie 4T et voies 46 à 64',[28,29],[32]]]],
['Massy-Palaiseau','D','Vers le sud',18,'Compté jusqu\'au départ du train, service voyageurs compris. Voies 1, A et B : départ à contre-sens par la voie 2, train vide. Voies 4, 6, 8 et 10 à contre-sens voie 2 : retire 12 min (1 élément) ou 16 min (2 éléments).',[['Voies 1, A et B',[20,19],[24]],['Voie Z',[29,30],[34]],['Voie 4',[35,37],[43]],['Voie 6',[35,37],[43]],['Voie 8',[33,34],[41]],['Voie 10',[34,35],[41]],['Voie 4T et voies 46 à 64',[33,35],[39]]]],
['Massy-Palaiseau','G','Depuis le nord',19,'Compté depuis l\'arrivée du train quai A (point de départ non précisé pour les voies 1, A et B).',[['Voies 1, A et B',[9,8],[13]],['Voie Z',[12,14],[16]],['Voie 4',[19,21],[25]],['Voie 6',[19,21],[25]],['Voie 8',[17,18],[22]],['Voie 10',[17,19],[23]],['Voie 4T et voies 46 à 64',[17,18],[21]]]],
['Massy-Palaiseau','G','Depuis le sud',20,'Compté depuis l\'arrivée du train quai B. Voies 4, 6, 8 et 10 avec un train vide : retire 10 min (1 élément) ou 13 min (2 éléments).',[['Voies A, B et 2',[9,8],[13]],['Voie Z',[15,17],[21]],['Voie 4',[22,24],[30]],['Voie 6',[22,24],[30]],['Voie 8',[20,21],[27]],['Voie 10',[20,22],[28]],['Voie 4T et voies 46 à 64',[20,22],[26]]]],
['Orsay-Ville','D','Vers le nord',21,'Compté de ton arrivée à quai jusqu\'au départ, service voyageurs compris.',[['Voies 2 et Z, arrivée quai 1',[20,20],[19]],['Voie 3, arrivée quai 1',[26,28],[31]],['Voie 3, arrivée quai 2/Z',[30,31],[35]]]],
['Orsay-Ville','D','Vers le sud',21,'Compté de ton arrivée à quai jusqu\'au départ du train.',[['Voie 3, arrivée quai 1',[16,18],[20]],['Voie 3, arrivée quai 2/Z',[21,23],[25]]]],
['Orsay-Ville','G','Depuis le nord',21,'Compté depuis l\'arrivée du train, service voyageurs compris, jusqu\'à ton retour à quai.',[['Voie 2, train quai 1, retour quai 1',[15,13],[18]],['Voie Z, train quai 1, retour quai 1',[15,13],[18]],['Voie Z, train quai Z, retour quai 1',[11,9],[15]],['Voie 3, train quai 1, retour quai 1',[13,15],[18]],['Voie 3, train quai 1, retour quai 2/Z',[17,19],[23]]]],
['Orsay-Ville','G','Depuis le sud, sens normal',22,'Compté depuis l\'arrivée du train, service voyageurs compris.',[['Voie 3, retour quai 1',[16,18],[23]],['Voie 3, retour quai 2/Z',[21,22],[28]]]],
['Orsay-Ville','G','Depuis le sud, à contre-sens',22,'Compté depuis l\'arrivée du train.',[['Voie 3, retour quai 1',[5,7],[9]],['Voie 3, retour quai 2/Z',[10,11],[14]]]],
['Saint-Rémy-lès-Chevreuse','D','Vers le nord, avec voyageurs',23,'Compté jusqu\'au départ du train, service voyageurs compris.',[['Voies 1 et 3',[20,18],[24]],['Voie 2',[18,17],[22]],['Voie 5T',[31,33],[37]],['Voies 5 à 13',[35,33],[42]],['Voie 4',[28,30],[34]]]],
['Saint-Rémy-lès-Chevreuse','D','Vers le nord, train vide (HLP)',23,'Compté jusqu\'au départ du train vide.',[['Voie 4',[20,22],[24]],['Voie 5',[21,19],[19]],['Voie 7',[21,19],[19]],['Voies 9 à 11',[21,20],[20]],['Voie 13',[21,20],[20]]]],
['Saint-Rémy-lès-Chevreuse','G','Depuis le nord, avec voyageurs',23,'Le document ne précise pas le point de départ du décompte.',[['Voies 1 et 3',[9,7],[13]],['Voie 2',[7,6],[11]],['Voie 5T',[18,20],[23]],['Voies 5 à 13',[21,20],[28]],['Voie 4',[15,16],[21]]]],
['Saint-Rémy-lès-Chevreuse','G','Depuis le nord, train vide (HLP)',23,'Le document ne précise pas le point de départ du décompte.',[['Voie 4',[9,11],[13]],['Voie 5',[10,9],[14]],['Voie 7',[10,9],[15]],['Voies 9 à 11',[11,9],[15]],['Voie 13',[11,9],[15]]]],
['Robinson','D','Vers le nord',24,'Compté jusqu\'au départ du train, service voyageurs compris.',[['Voie 1',[21,19],[19]],['Voies 2 et 4',[20,19],[19]],['Voies 6 et 8',[33,32],[35]],['Voie 4T',[27],[]]]],
['Robinson','G','Depuis le nord',24,'Le document ne précise pas le point de départ du décompte.',[['Voie 1',[11,9],[15]],['Voies 2 et 4',[7,8],[11]],['Voies 6 et 8',[18,19],[25]],['Voie 4T',[13],[]]]]];
const FIN_REPOS={A:750,B:810,C:1140,D:1200,E:1260,F:90,G:0,H:150},DEB_REPOS={A:270,B:360,C:700,D:750,E:750,F:1110,G:960,H:1140}; // RER C 15 ann. 7
function trajet(br,de,vers,marche,sautees=new Set()){
  const sud=vers>de,pas=sud?1:-1,segs=(sud?V1:V2)[br],arret=i=>i===de||i===vers||!sautees.has(i);
  let t=0,roule=0,stat=0;const pts=[{i:de,arr:0,dep:0}];
  for(let i=de;i!==vers;i+=pas){
    const n=i+pas,s=segs[sud?i:n][(arret(i)?0:2)+(arret(n)?0:1)];t+=s;roule+=s;
    const a=n!==vers&&arret(n)?ARRETS[GARES[br][n]][sud?0:1]['BACD'.indexOf(marche)]:0;
    pts.push({i:n,arr:t,dep:t+a});t+=a;stat+=a;
  }
  return{total:t,roule,stat,pts};
}
const ecart=(a,b)=>((b-a)%1440+1440)%1440; // minutes de a vers b, minuit compris
function typeService(deb,fin){
  const f=deb+ecart(deb,fin);
  if(deb>=1380&&f<=1830)return'TN';
  if(f<=810)return deb<390?'A':'B';
  if(f<=1260)return deb<750?'C':deb<840?'D':'E';
  return f<=1380?'G':f<=1545?'F':'H'; // 23 h 00 = G et 1 h 45 = F, comme les réserves de l'annexe 5
}
function journee({a1,b1,veille}){ // RER C 15 ann. 6 ; sur la B, un service se fait toujours en une fois
  const P=ecart(a1,b1),C2=veille==null?null:ecart(veille,a1);
  const lignes=[['Présence au-delà de 6 h 30',Math.max(0,P-390)],['Repos sous 11 h, compté double',C2==null?0:Math.max(0,660-C2)*2]].filter(l=>l[1]>0);
  return{P,C2,lignes,total:lignes.reduce((s,l)=>s+l[1],0),type:typeService(a1,b1)};
}
function retard(prise,prevue,reelle,we){
  let sup=ecart(prevue,reelle);if(sup>720)sup=0; // plus de 12 h = fini en avance
  const maj=Math.max(0,sup-10),dn=we?150:90;let nuit=0;
  for(const j of[0,1440])nuit+=Math.max(0,Math.min(prevue+sup,270+j)-Math.max(prevue,dn+j));
  return{sup,maj,nuit,total:sup+maj+nuit,presence:ecart(prise,prevue)+sup};
}
function reposEcourte(qui,quand,prevu,reel){
  const ref=qui==='R'?prevu:(quand==='v'?FIN_REPOS:DEB_REPOS)[qui],d=quand==='v'?ecart(ref,reel):ecart(reel,ref);
  return{ref,du:d>720?0:d};
}
const SERVICES=DONNEES.SERVICES/*FIN*/;
const estTrain=n=>/^[A-Z]{4}\d\d$/.test(n);
// Découpe un service en segments qui se suivent, du début à la fin, sans trou.
function decoupe([,,d,f,ev]){
  const S=[];let t=d,voyage='';
  const pose=(type,nom,b,x)=>{if(b>t)S.push({type,nom,a:t,b,lieu:'',de:'',...x});t=Math.max(t,b)};
  ev.forEach(([n,a,b,lieu,de],i)=>{
    if(a==null){voyage=lieu;return}
    pose(voyage?'voyage':'attente','',a,{lieu:voyage});voyage='';
    const suite=()=>(ev.slice(i+1).find(e=>e[1]!=null)||[0,f])[1];
    if(estTrain(n))pose('conduite',n,b??suite(),{lieu,de,flou:b==null}); // flou : arrivée absente des documents
    else if(n==='D'||n==='G')pose('manoeuvre',n,suite(),{place:de});
    else pose('forfait',n,b);
  });
  pose(voyage?'voyage':'attente','',f,{lieu:voyage});
  return S;
}
// Trains réels de chaque offre, arrêts seulement (cases vertes des fiches horaires) : [gare, minute, gare, minute...]
const NOEUDS=['rem','mpa','bou','rob','den','nor','aul','myc','ryr'],TRAINS=DONNEES.TRAINS/*FIN*/;
const arrets=o=>(TRAINS[o]||[]).map(l=>{const m={};for(let i=0;i<l.length;i+=2)m[NOEUDS[l[i]]]=l[i+1];return m});
// Arrivée la plus tôt de a vers b en partant après t : direct, ou un changement d'au moins `corr` minutes.
// Direct du RER B : réponses de l'API PRIM d'Île-de-France Mobilités.
const GARES_LIVE={rem:/^Saint-R/,rob:/^Robinson/,mpa:/^Massy-P/,den:/^Denfert/,nor:/Gare du Nord/,myc:/^Mitry/,ryr:/Terminal 3-4-5-6|Gaulle 2/,rsy:/Gaulle 1/,ors:/^Orsay/,aul:/^Aulnay/,lpn:/^La Plaine/,chl:/^Ch.telet/,lap:/^Laplace/,pex:/^Parc des E/,bou:/^Bourg-la/,lbt:/^Le Bourget/,bag:/^Bagneux/,ber:/Berny/};
function lireTrains(J){
  const V=J.Siri.ServiceDelivery.EstimatedTimetableDelivery[0].EstimatedJourneyVersionFrame?.[0]?.EstimatedVehicleJourney||[];
  const arret=passe=>c=>({gare:c.StopPointName?.[0]?.value||'',passe,quai:!!c.VehicleAtStop,sup:[c.ArrivalStatus,c.DepartureStatus].includes('CANCELLED'),voie:(c.ArrivalPlatformName||c.DeparturePlatformName)?.value||'',
    prevu:Date.parse(c.AimedArrivalTime||c.AimedDepartureTime),part:Date.parse(c.ActualDepartureTime||c.ExpectedDepartureTime||c.ActualArrivalTime||c.ExpectedArrivalTime||c.AimedArrivalTime),reel:Date.parse(c.ActualArrivalTime||c.ExpectedArrivalTime||c.ActualDepartureTime||c.ExpectedDepartureTime||c.AimedArrivalTime||c.AimedDepartureTime)});
  // L'API mélange parfois gares franchies et gares à venir. On remet l'ordre de la ligne ; franchie = notée comme telle et heure passée, ou située avant une gare franchie.
  const R=Date.parse(J.Siri.ServiceDelivery.ResponseTimestamp);
  const range=(F,E)=>{const A=[...F,...E];if(!A.length||A.some(c=>!RANG.has(c.gare)))return A;for(const c of F)if(c.part>R+6e4)c.passe=false;
    const s=sensLive(E.length>1?E:A)==='S'?1:-1;A.sort((a,b)=>s*(RANG.get(a.gare)-RANG.get(b.gare)));const k=A.findLastIndex(c=>c.passe);A.forEach((c,i)=>{if(i<k&&!c.sup)c.passe=true});return A};
  return V.map(j=>({nom:j.TrainNumbers?.TrainNumberRef?.[0]||'',maj:Date.parse(j.RecordedAtTime),court:/short/i.test(j.VehicleFeatureRef),arrets:range((j.RecordedCalls?.RecordedCall||[]).map(arret(true)),(j.EstimatedCalls?.EstimatedCall||[]).map(arret(false)))}));
}
// Où en est le train d'une étape de conduite, entre la gare où tu le prends et celle où tu le quittes. null : absent du direct.
function suivi(T,x,minuit){
  const min=t=>Math.floor((t-minuit)/6e4);
  for(const{arrets}of T.filter(t=>t.nom===x.nom&&t.arrets.length)){
    const ou=l=>arrets.findIndex(c=>GARES_LIVE[l]?.test(c.gare)),i=Math.max(0,ou(x.de)),k=ou(x.lieu),P=arrets.slice(i,k<i?undefined:k+1),S=P.filter(c=>!c.sup),fin=S.at(-1);
    if(Math.abs(min(P.at(-1).prevu)-x.b)>180)continue; // même code, autre jour
    if(!fin||P.length>1&&S.length<2)return{etat:'supprime'};
    const depuis=P[0].sup?S[0].gare:'',jusqua=P.at(-1).sup?fin.gare:'',vu=arrets.findLast(c=>c.passe);
    return{etat:depuis||jusqua?'limite':'roule',depuis,jusqua,arr:min(fin.reel),voie:fin.voie,arrive:fin.passe,vu:vu&&{gare:vu.gare,h:min(vu.reel)},
      retard:jusqua||x.flou||k<i?Math.round((fin.reel-fin.prevu)/6e4):min(fin.reel)-x.b};
  }
  return null;
}
// La ligne du nord au sud, noms du direct : ils servent au sens des trains et au plan.
const LIGNE_LIVE=[['Branche Mitry',['Mitry - Claye','Villeparisis - Mitry-le-Neuf','Vert Galant','Sevran - Livry']],
['Branche Aéroport',['Aéroport Charles de Gaulle Terminal 3-4-5-6 TGV','Aéroport Charles de Gaulle 1 (Terminal 3)','Parc des Expositions','Villepinte','Sevran Beaudottes']],['Tronc commun',['Aulnay-sous-Bois','Le Blanc-Mesnil','Drancy','Le Bourget','La Courneuve - Aubervilliers','La Plaine Stade de France','Paris Gare du Nord','Châtelet Les Halles','Saint-Michel Notre-Dame','Luxembourg','Port-Royal','Denfert Rochereau','Cité Universitaire','Gentilly','Laplace','Arcueil - Cachan','Bagneux','Bourg-la-Reine']],
['Branche Robinson',['Sceaux','Fontenay-aux-Roses','Robinson']],['Branche Saint-Rémy',['Parc de Sceaux','La Croix de Berny','Antony','Fontaine Michalon','Les Baconnets','Massy - Verrières','Massy-Palaiseau','Palaiseau','Palaiseau-Villebon','Lozère','Le Guichet','Orsay-Ville','Bures-sur-Yvette','La Hacquinière','Gif-sur-Yvette','Courcelle sur Yvette','Saint-Rémy-lès-Chevreuse']]];
const RANG=new Map(LIGNE_LIVE.flatMap(b=>b[1]).map((g,i)=>[g,i]));
const sensLive=A=>RANG.get(A[0].gare)<RANG.get(A.at(-1).gare)?'S':'N',retardLive=c=>Math.round((c.reel-c.prevu)/6e4);
// Où en est un train. de : dernière gare vue, ou gare où il est à quai ; n : gare suivante ; tenu : à quai alors qu'il devait être reparti.
// glisse : temps perdu depuis la dernière prévision, à ajouter aux gares suivantes. null : arrivé, ou sans nouvelles 10 min après l'heure de sa prochaine gare.
function etatLive({arrets:A,maj},t,recu=t){
  const vu=A.findLast(c=>c.passe),quai=A.find(c=>c.quai&&!c.sup),suite=A.filter(c=>!c.passe&&!c.sup),de=quai||vu,n=suite.find(c=>c!==quai);
  if(!de||!suite.length||t-Math.max(maj||de.part,n?n.reel:0)>6e5||!quai&&n===suite.at(-1)&&t-n.reel>12e4)return null;
  const tenu=!!quai&&!!n&&recu-quai.part>6e4,g=tenu?t-quai.part:n?t-n.reel:0;
  return{de,n,quai,suite,tenu,glisse:g>6e4?g:0};
}
// Trains attendus à une gare, le plus proche d'abord. fin : terminus réel ; arrivee : il s'arrête là.
function prochains(T,gare,t,recu=t){
  return T.flatMap(x=>{const{nom,court,arrets:A}=x,i=A.findIndex(c=>c.gare===gare),c=A[i],g=!c||c.quai?0:etatLive(x,t,recu)?.glisse||0;if(!c||c.passe||c.reel+g<t-6e4&&!c.quai)return[];
    const suite=A.slice(i).filter(x=>!x.sup),fin=suite.at(-1)||A.at(-1);
    return[{nom,court,sens:sensLive(A),reel:c.reel+g,retard:retardLive(c)+Math.round(g/6e4),voie:c.voie,quai:c.quai,sup:c.sup,fin:fin.gare,arrivee:!c.sup&&fin===c}]}).sort((a,b)=>a.reel-b.reel);
}
// Gares traversées de a à b, dans l'ordre, en passant par la bonne branche.
const BLOC=new Map(LIGNE_LIVE.flatMap(([,L],k)=>L.map(g=>[g,k])));
function chemin(a,b){
  const A=BLOC.get(a),B=BLOC.get(b);if(A==null||B==null||A!==B&&(A<2&&B<2||A>2&&B>2))return[a,b];
  const L=[Math.min(A,B)<2&&Math.min(A,B),2,Math.max(A,B)>2&&Math.max(A,B)].filter(k=>k!==false).flatMap(k=>LIGNE_LIVE[k][1]),i=L.indexOf(a),j=L.indexOf(b);
  return i<=j?L.slice(i,j+1):L.slice(j,i+1).reverse();
}
// Relève : où en est la mission x pour la gare où tu la prends.
// absent, avenir (pas partie), roule, quai, passe, supprime (jusqua : terminus avancé ; saute : gare non desservie), perdu (sans nouvelles).
function etatReleve(x,gare,t,recu=t){
  if(!x)return{etat:'absent'};
  const A=x.arrets,i=A.findIndex(c=>c.gare===gare),c=A[i],vu=A.findLast(c=>c.passe),k=A.findLastIndex(c=>!c.sup);
  if(!c||c.sup)return{etat:'supprime',jusqua:c&&k>=0&&k<i?A[k].gare:'',saute:!c||k>i};
  if(c.quai)return{etat:'quai',voie:c.voie,retard:retardLive(c)};
  if(c.passe)return{etat:'passe',reel:c.part,fin:i===k};
  const e=etatLive(x,t,recu),parti=vu||A.some(c=>c.quai),d=A.find(c=>!c.sup),g=e?.glisse||0,reel=c.reel+g;
  if(parti?!e:t-d.reel>6e5)return{etat:'perdu',vu};
  return{etat:parti?'roule':'avenir',depart:d,reel,min:Math.max(0,Math.floor((reel-t)/6e4)),retard:retardLive(c)+Math.round(g/6e4),voie:c.voie};
}
// Gare de relève proposée : la tienne si la mission y passe encore, sinon le prochain attachement, sinon le terminus.
const ATTACHES=['Denfert Rochereau','Massy-Palaiseau','Robinson','Saint-Rémy-lès-Chevreuse'];
function gareReleve({arrets:A},pref){const R=A.filter(c=>!c.passe||c.quai);return(R.find(c=>c.gare===pref)||R.find(c=>ATTACHES.includes(c.gare))||R.at(-1)||A.at(-1)).gare}
// Trains en ligne. de, vers : gares qui encadrent le train ; part : fraction du trajet. Un train tenu à quai y reste jusqu'à ce que le direct le dise parti.
function enLigne(T,t,recu=t){
  return T.flatMap(x=>{const e=etatLive(x,t,recu);if(!e)return[];const{de,n,quai,suite,tenu,glisse}=e;
    const a=!n||tenu||quai&&t<quai.part?0:Math.min(.94,Math.max(0,(t-de.part)/Math.max(3e4,n.reel-de.part)));
    return[{nom:x.nom,sens:sensLive(x.arrets),de:de.gare,vers:(n||de).gare,part:a,quai:!!quai&&!a,tenu,glisse,depuis:de.reel,fin:suite.at(-1).gare,retard:retardLive(n||suite[0])+Math.round(glisse/6e4)}]});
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
// Dernier départ qui arrive au plus tard à cible.
function arriverAvant(A,a,b,cible,corr){
  for(const t of[...new Set(A.map(x=>x[a]))].filter(t=>t<cible&&t>cible-240).sort((x,y)=>y-x)){const r=itineraire(A,a,b,t,corr);if(r&&r.dep===t&&r.arr<=cible)return r}
  return null;
}
function itineraire(A,a,b,t,corr){
  let m=null;const mieux=(...J)=>{const x={dep:J[0].dep,arr:J.at(-1).arr,J};if(!m||x.arr<m.arr||x.arr===m.arr&&J.length===m.J.length&&x.dep>m.dep)m=x};
  const pris=A.filter(x=>x[a]>=t&&x[a]<t+180).sort((x,y)=>x[a]-y[a]),finaux=A.filter(y=>y[b]>t&&y[b]<t+360);
  for(const x of pris)if(x[b]>x[a])mieux({de:a,a:b,dep:x[a],arr:x[b]});
  for(const x of pris)if(!m||x[a]<m.arr)for(const v of['bou','den','nor','aul','mpa'])if(v!==b&&x[v]>x[a]&&(!m||x[v]<m.arr))for(const y of finaux)if(y[v]>=x[v]+corr&&y[b]>y[v])mieux({de:a,a:v,dep:x[a],arr:x[v]},{de:v,a:b,dep:y[v],arr:y[b]});
  return m;
}
// Minutes entre l'attachement et le quai, minimum des tableaux de service. pris : prise de service -> départ du train que tu conduis.
// rendu : arrivée du train -> fin de service. va, vient : la marche seule. shortcut: relevé à la main, à refaire si les tableaux changent.
const ACCES={rem:{pris:10,rendu:7,va:5,vient:4},rob:{pris:10,rendu:10,va:5,vient:6},mpa:{pris:10,rendu:7,va:5,vient:4},den:{pris:9,rendu:6,va:5,vient:4},nor:{pris:18,rendu:15,va:14,vient:12},myc:{pris:18,rendu:15,va:14,vient:12}};
const moment=s=>{const t=typeService(s[2]%1440,s[3]%1440);return'AB'.includes(t)?'matin':'CDE'.includes(t)?'midi':'nuit'};
// Offre du jour (calendrier SIROCCO). null : aucune offre accessible.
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
// Une demande faite à un conducteur de réserve : points de la RER C 15 qui s'appliquent.
const CATEG=t=>t==='TN'?'grande nuit':'AB'.includes(t)?'jour':'CDE'.includes(t)?'mixte':'nuit';
function demande({type,debRes,deb,fin,nature,repos,deja}){
  const R=[],P=ecart(deb,fin),t=nature==='P'?'A':typeService(deb,fin),de=CATEG(type),vers=CATEG(t),rel=m=>(m-180+1440)%1440;
  const change=de!==vers,plusLong=repos==='v'?rel(deb)+P<rel(debRes)+420:rel(deb)>rel(debRes);
  if(repos==='l'&&nature==='P'&&de==='jour')R.push(['non','Prévu de jour, tu ne peux pas être mis en préchauffage le lendemain d\'un repos.','03-15']);
  if(change&&deja)R.push(['non',`Passer de ${de} à ${vers} serait ton deuxième changement de catégorie entre deux repos. Un seul est permis, pour une seule journée.`,'03-15']);
  if(change&&repos!=='n'&&!plusLong)R.push(['non',`Passer de ${de} à ${vers} ${repos==='v'?'la veille':'au retour'} d'un repos n'est permis que si ton absence devient plus longue. Ici elle ne l'est pas.`,'03-15']);
  if(change&&!R.length)R.push(['oui',`Passer de ${de} à ${vers} est permis en cas de nécessité, une seule fois entre deux repos et pour une seule journée.`,'03-15']);
  if(P>420)R.push(['non',`${Math.floor(P/60)} h ${String(P%60).padStart(2,'0')} de présence : une réserve dure 7 h, un service 6 h 30 au plus.`,'annexes 1 et 5']);
  else if(P>390)R.push(['si','Plus de 6 h 30 : possible seulement si tu restes de réserve. Si tu conduis au moins 1 h en ligne, tu dois finir à 6 h 30, sauf si ta première conduite arrive trop tard. Dans ce cas, ce qui dépasse t\'est dû.','03-17']);
  const du=!change&&repos!=='n'?reposEcourte(type,repos,0,repos==='v'?fin:deb).du:0;
  if(du)R.push(['du',`Ton repos est écourté : ${du} min à te rendre.`,'annexe 7']);
  if(!R.length)R.push(['oui',t===type?'Même type que ta réserve : rien à redire.':`Type ${t}, même catégorie que ta réserve (${de}) : permis.`,'03-09']);
  return R;
}
