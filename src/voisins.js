/* ===== v0.99.42 : les bistrots voisins vivent, et ils arrivent déjà construits =====
   Retour d'un joueur : « les bistrots voisins sont vides, ils n'ont pas de personnel, c'est pas vivant » et « quand on rentre dans un
   nouveau resto, on voit qu'il est en train de charger ».

   1. Un bistrot visité reçoit une équipe à sa mesure (selon son niveau, ses places, son matériel) et des clients. Ce n'est pas un
      décor : c'est le vrai service du jeu qui tourne (on accueille, on commande, la cuisine travaille, on sert, on encaisse).
   2. Rien de cela ne touche à la partie du joueur :
      - l'état sauvegardé est remplacé, le temps de la visite, par un état provisoire (comme pour le grand bistrot du prologue).
        La sauvegarde et l'envoi à la Ville sont déjà coupés pendant une visite (showBak) ;
      - le monde en cours (clients, commandes, boissons, tables sales, déchets, pourboires…) est mis de côté tel quel et remis au retour ;
      - seul le cœur du service tourne : ni journée qui avance, ni imprévus, ni événements, ni succès, ni objets trouvés ;
      - pendant chaque pas de simulation, messages, fenêtres, récompenses, sons et pièces qui volent sont coupés.
   3. Une carte de voyage couvre l'écran pendant que le bistrot se construit, à l'aller comme au retour : on n'arrive que dans une
      salle prête. Les données d'un bistrot de joueur sont demandées dès qu'on ouvre sa fiche, sans attendre « Visiter ». */
const VZ={on:false,run:false,bag:null,real:null,carte:null,terr:null,cache:new Map(),sale:new Map(),t:0,err:0};

/* ---------- la carte de voyage ---------- */
function vzCarte(titre,nom,sous){ let el=document.getElementById('vzc'); if(!el){ el=document.createElement('div'); el.id='vzc'; el.setAttribute('aria-live','polite'); document.body.appendChild(el); }
 el.innerHTML='<div class="vzI"><small>'+mpEsc(titre)+'</small><b>'+mpEsc(nom)+'</b>'+(sous?'<span>'+mpEsc(sous)+'</span>':'')+'<i class="vzP" aria-hidden="true"><u></u><u></u><u></u></i></div>';
 el.className='on'; VZ.carte={t0:performance.now()}; try{ const t=document.getElementById('toast'); if(t) t.classList.remove('on'); }catch(e){} }      // un message encore affiché ne suit pas le joueur chez le voisin
function vzCarteFin(){ const el=document.getElementById('vzc'); VZ.carte=null;
 try{ if(!MP.vis&&!ui.panel&&modalQ.length) setTimeout(nextModal,400); }catch(e){}      // trajet annulé : la file des fenêtres en attente repart
 if(!el||!el.classList.contains('on')) return; el.classList.add('out'); setTimeout(()=>{ if(!VZ.carte){ el.className=''; el.innerHTML=''; } },360); }
// La carte se lève quand les images sont redevenues régulières (le bistrot est construit, les textures et les programmes de la puce
// graphique sont prêts), jamais avant 0,6 s (elle ne doit pas clignoter), au plus tard après 4 s.
function vzPret(fin){ let n=0, bons=0, der=0, t=performance.now(); const t1=t, min=VZ.carte?VZ.carte.t0+600:0; let fait=false; const ok=()=>{ if(fait) return; fait=true; try{ fin(); }catch(e){ console.warn(e); } };
 const att=()=>{ if(fait) return; const now=performance.now(), d=now-t; t=now; n++; bons=d<90?bons+1:0; const calme=n>=5&&d<der*1.4; der=d;
  if((((n>=4&&bons>=3)||calme)&&now>=min)||now-t1>4000) ok(); else requestAnimationFrame(att); };
 requestAnimationFrame(att); setTimeout(ok,6000); }      // filet : si l'appli passe en arrière-plan, plus aucune image ne vient
// laisse la carte s'afficher (deux images) avant un travail qui fige l'écran
function vzApres(f){ requestAnimationFrame(()=>requestAnimationFrame(()=>{ try{ f(); }catch(e){ console.warn('voisins',e); vzCarteFin(); } })); }
// les données d'un bistrot de joueur, demandées une seule fois (gardées une minute)
function vzDonnees(id){ const c=VZ.cache.get(id), now=Date.now(); if(c&&now-c.t<60000) return c.p; const p=String(id).startsWith('rg')&&rgFiche(id)?rgVisite(id):NET.drv.get('bistros/'+id); VZ.cache.set(id,{t:now,p}); p.catch(()=>{ VZ.cache.delete(id); });
 if(VZ.cache.size>12){ const vieux=[...VZ.cache].sort((a,b)=>a[1].t-b[1].t)[0]; VZ.cache.delete(vieux[0]); } return p; }
function vzPrecharge(id){ try{ const p=MP.byId.get(id); if(!p||p.npc||p.me||MP.vis) return; vzDonnees(id).catch(()=>{}); }catch(e){} }

/* ---------- le monde du joueur, mis de côté puis remis ---------- */
function vzPrend(){
 const B={orders,drinkOrders,trash,items,floaters,moms,rwQ,picked,rush,ev,rating,rParts,spawnT,itemT,homeT,simT,qSeq,momScanT,momCombo:Object.assign({},momCombo),
  dirty:new Map(dirty),stoveBusy:new Set(stoveBusy),cleaning:new Set(cleaning),barBusy:new Set(barBusy),fridgeOpen:new Map(fridgeOpen),dishStack:new Map(dishStack),freeSince:new Map(freeSince),binOpen:new Map(binOpen),popAt:new Map(popAt),
  mq:modalQ.length,aq:achQ.length,
  // la rue : les passants du joueur (ceux qui venaient chez lui, ceux de sa terrasse) l'attendent tels quels ; le voisin a les siens
  passants:city.walkers,
  // l'événement en cours chez le joueur (car de touristes, anniversaire, critique, panne…) : ses figurants et ses objets restent chez lui
  evFx,evA,evBusOn,evVus:evFx?evFx.objs.map(o=>o.visible):null,noir:document.body.classList.contains('blackout')};
 orders=[]; drinkOrders=[]; trash=[]; items=[]; floaters=[]; moms=[]; rwQ=[]; picked=null; rush=null; ev=null; spawnT=1; homeT=0;
 dirty.clear(); stoveBusy.clear(); cleaning.clear(); barBusy.clear(); fridgeOpen.clear(); dishStack.clear(); freeSince.clear(); binOpen.clear(); popAt.clear();
 city.walkers=[]; if(evFx) for(const o of evFx.objs) o.visible=false; evFx=null; evA=[]; evBusOn=false; document.body.classList.remove('blackout');
 return B; }
function vzRend(B){
 orders=B.orders; drinkOrders=B.drinkOrders; trash=B.trash; items=B.items; floaters=B.floaters; moms=B.moms; rwQ=B.rwQ; picked=B.picked; rush=B.rush; ev=B.ev;
 rating=B.rating; rParts=B.rParts; spawnT=B.spawnT; itemT=B.itemT; homeT=B.homeT; simT=B.simT; qSeq=B.qSeq; momScanT=B.momScanT; Object.assign(momCombo,B.momCombo);
 const remets=(C,V)=>{ C.clear(); if(C instanceof Map){ for(const [k,v] of V) C.set(k,v); } else for(const k of V) C.add(k); };
 remets(dirty,B.dirty); remets(stoveBusy,B.stoveBusy); remets(cleaning,B.cleaning); remets(barBusy,B.barBusy); remets(fridgeOpen,B.fridgeOpen); remets(dishStack,B.dishStack); remets(freeSince,B.freeSince); remets(binOpen,B.binOpen); remets(popAt,B.popAt);
 if(modalQ.length>B.mq) modalQ.length=B.mq; if(achQ.length>B.aq) achQ.length=B.aq;
 city.walkers=B.passants; evFx=B.evFx; evA=B.evA; evBusOn=B.evBusOn; if(evFx&&B.evVus) evFx.objs.forEach((o,i)=>{ if(i<B.evVus.length) o.visible=B.evVus[i]; }); document.body.classList.toggle('blackout',!!B.noir);
 for(const a of evA) if(a.prop) a.propOk=0; }      // les figurants retrouvent un modèle neuf : leur accessoire (chapeau, appareil photo) est à reposer
// La terrasse du joueur ne le suit pas chez le voisin (ses tables resteraient plantées devant, ou dans, la salle d'un autre) :
// elle est cachée le temps de la visite, ses clients attablés attendent avec les autres passants du joueur.
function vzTerrasse(cache){ try{
  if(cache){ if(VZ.terr) return; VZ.terr={vu:TERR.root?TERR.root.visible:true,sp:[...TERR.sp.values()].map(o=>[o,o.visible])}; if(TERR.root) TERR.root.visible=false; for(const o of TERR.sp.values()) o.visible=false; }
  else if(VZ.terr){ if(TERR.root) TERR.root.visible=VZ.terr.vu; for(const [o,v] of VZ.terr.sp) o.visible=v; VZ.terr=null; }
 }catch(e){ console.warn('voisins',e); VZ.terr=null; } }

/* ---------- l'équipe et la carte d'un voisin ---------- */
// la carte du voisin : les plats de son niveau que sa cuisine sait faire (un plat au four sans four ni feu resterait commandé pour toujours)
function vzMenu(lv){ const a=k=>state.furn.some(f=>kindOf(f)===k), faisable=d=>{ try{ return dishSteps(d.id).every(s=>stationKinds(s.k).some(a)); }catch(e){ return false; } };
 const L=DISH.filter(d=>d.u<=lv&&faisable(d)).sort((x,y)=>y.u-x.u).slice(0,7).map(d=>d.id); return L.length?L:['salade']; }
function vzEquipe(lv){
 const places=seatCount(), feux=state.furn.filter(f=>['stove','oven'].includes(kindOf(f))).length, plans=state.furn.filter(f=>kindOf(f)==='prep').length||1;
 // jamais plus de cuisiniers que la cuisine ne peut en occuper : chaque plat commence et finit sur un plan de travail
 const nc=clamp(Math.min(Math.ceil(places/10),feux,plans*2),1,3), nw=clamp(Math.ceil(places/7),1,5), q=lv<6?0:lv<14?1:2;      // la taille de l'équipe suit la salle, son savoir-faire suit le niveau
 for(const r of [...Array(nc).fill('chef'),...Array(nw).fill('waiter')]){ const s=mkStaffData(r); s.q=q; s.xp=40*lv; state.staff.push(s); } }

/* ---------- entrer, vivre, sortir ---------- */
// appelé par mpVisit une fois l'aménagement du voisin en place : `state` est encore l'état du joueur
function vzEntre(p){
 if(VZ.on||VZ.bag) return false; const real=state; let pris=false;
 try{
  // même ville, même ciel : il est chez le voisin l'heure qu'il est chez moi, ramenée dans les heures de service (la nuit, on arrive pour le service du soir)
  let heure=12.3; try{ heure=clamp(gameHour(),9,21.5); }catch(e){}
  setSize();
  if(!seatCount()||!hasKind('counter')||!state.furn.some(f=>['stove','oven'].includes(kindOf(f)))) return false;      // une salle sans places ou sans cuisine : on la visite vide, comme avant
  VZ.bag=vzPrend(); VZ.real=real; VZ.sale.clear(); pris=true;
  const g=newState(), lv=clamp(Math.round(+p.lv||1),1,30);
  Object.assign(g,{name:real.name,size:real.size,floor:real.floor,wall:real.wall,tiles:real.tiles,wallObj:real.wallObj,rugs:real.rugs||[],kz:real.kz,furn:real.furn,nid:950000,
   level:lv,coins:5000,tuto:true,prolog:1,open:true,sat:92,ownF:[real.floor],ownW:[real.wall],bar:1,svc:1,bin:1,city:1,kit:1,staff:[],
   story:{v:2,ch:0,step:0,seen:0,base:{},pages:0,started:1}});
  // les réglages du joueur (son, musique, langue, options) et son profil de la Ville (un coup de cœur donné en visite doit rester)
  if(!real.mp) real.mp={};
  for(const k of ['sound','music','daynight','opt','lang','vib','mp','me']) if(real[k]!==undefined) g[k]=real[k];
  // des copies, pour que rien ne s'écrive dans les compteurs du joueur : ses compteurs du jour, son énergie, la météo de sa journée
  try{ for(const k of ['daily','en','meteo']) if(real[k]) g[k]=JSON.parse(JSON.stringify(real[k])); }catch(e){}
  state=g; crew=[]; custs=[]; setSize(); rebuildOcc();
  try{ citySync(); }catch(e){ console.warn('voisins',e); }      // une salle d'une autre taille : la rue est rebâtie avant d'y faire marcher du monde
  g.menu=vzMenu(lv); vzEquipe(lv); buildCrew(); calcRating();
  const d=dayOf(); d.n=real.day&&real.day.n||1; d.t=DAY_LEN*(heure-8)/15;      // le même jour (donc la même météo), à la même heure
  VZ.on=true; VZ.err=0; VZ.t=0; document.body.classList.add('vzvie');
  // mise en route : près de deux minutes de service, pour arriver dans une salle déjà en train de vivre (des tables qui mangent,
  // d'autres qui commandent ou qui paient, la cuisine lancée)
  warming=true; VZ.run=true; try{ for(let i=0;i<1100&&VZ.err<3;i++){ try{ vzCoeur(.1); }catch(e){ VZ.err++; console.warn('voisins',e); } } }finally{ warming=false; VZ.run=false; }
  floaters=[]; items=[]; trash=[]; moms=[]; if(modalQ.length>VZ.bag.mq) modalQ.length=VZ.bag.mq;
  if(VZ.err>=3){ vzSort(); crew=[]; custs=[]; return false; }
  return true;
 }catch(e){ console.warn('voisins',e); if(pris) vzSort(); else state=real; crew=[]; custs=[]; try{ setSize(); rebuildOcc(); }catch(e2){} return false; }
}
// le cœur du service, et rien d'autre
function vzCoeur(dt){
 simT+=dt; buildTraffic();
 homeT-=dt; if(homeT<=0){ homeT=2; assignHomes(); }
 spawnT-=dt; if(spawnT<=0){ spawnT=rnd(.8,1.3)*8/(.3+rating*.46);
  const actifs=custs.filter(c=>c.st!=='pass'&&c.st!=='leave').length;
  // pendant la mise en route, les clients arrivent tout de suite devant la porte (ensuite, comme dans le jeu, ils viennent du bout de la rue)
  if(state.menu.length&&actifs<seatCount()+queueCap()&&!(pendingResto()>0&&custs.some(c=>c.st==='queue'))&&(warming||!spawnRestoParty())) spawnCust(false); }
 cityUpdate(dt);
 for(const c of custs) updCust(c,dt); updGroups(dt); avoidPass(dt); custs=custs.filter(c=>!c.dead);
 for(const a of crew) updStaff(a,dt);
 orders=orders.filter(o=>!o.cancel&&o.st!=='served'); drinkOrders=drinkOrders.filter(d=>!d.cancel&&d.st!=='served');
 vzMains(dt); }
// Personne ne touche l'écran chez le voisin : sans les gestes d'un joueur, les clients finiraient par s'impatienter. Des « mains
// invisibles » les font donc à sa place quand l'équipe tarde (accueil, commande, addition, table débarrassée).
function vzMains(dt){
 for(const c of custs){ if(c.dead) continue; if(c.vqS!==c.st){ c.vqS=c.st; c.vqT=0; } c.vqT+=dt; if(c.pat!==undefined&&c.pat<55) c.pat=55;
  try{
   if(c.st==='host'){ if(!c.hostBy&&c.vqT>3) goSeat(c); }
   else if(c.st==='order'){ if(c.sitting&&!c.orderBy&&c.vqT>5){ const g=c.grp?c.grp.m.filter(m=>!m.dead):[c]; if(!g.some(m=>m.sitting&&m.st==='menu')) placeOrder(c); } }
   else if(c.st==='bill'){ if(!c.billBy&&c.vqT>5) finishMeal(c); }
   else if(c.st==='eat'&&!c.vqE){ c.vqE=1; c.t+=12; c.eatT+=12; }      // on prend son temps à table : une salle où l'on mange se regarde mieux qu'une salle où l'on attend
  }catch(e){} }
 for(const id of [...dirty.keys()]){ const t=state.furn.find(f=>f.id===id); if(!t||tableOccupied(t)||cleaning.has(id)){ VZ.sale.delete(id); continue; }
  const v=(VZ.sale.get(id)||0)+dt; if(v>9){ dirty.delete(id); freeSince.delete(id); VZ.sale.delete(id); } else VZ.sale.set(id,v); }
}
// une image de plus chez le voisin
function vzPas(){ if(!VZ.on) return; const now=performance.now(), dt=VZ.t?Math.min(.1,Math.max(0,(now-VZ.t)/1000)):0; VZ.t=now; if(!dt||document.hidden||VZ.err>40) return;
 VZ.run=true; try{ vzCoeur(dt); }catch(e){ VZ.err++; if(VZ.err<4) console.warn('voisins',e); } VZ.run=false;
 if(VZ.bag&&modalQ.length>VZ.bag.mq) modalQ.length=VZ.bag.mq; }
// appelé par mpVisExit avant de remettre l'aménagement du joueur
function vzSort(){ const B=VZ.bag, real=VZ.real; VZ.on=false; VZ.run=false; VZ.bag=null; VZ.real=null; VZ.t=0; warming=false; document.body.classList.remove('vzvie');
 if(real) state=real; if(B){ try{ vzRend(B); }catch(e){ console.warn('voisins',e); } } }

/* ---------- branchements ---------- */
// une image de plus chez le voisin à chaque image dessinée
{ const f=render; render=function(){ if(VZ.on){ try{ vzPas(); }catch(e){} } return f.apply(this,arguments); }; }
// pendant un pas de simulation du voisin : ni message, ni fenêtre, ni récompense, ni son, ni vibration, ni pièce qui vole, ni sauvegarde
{ const f=toast; toast=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=queueModal; queueModal=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=queueFirst; queueFirst=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=rewardShow; rewardShow=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=openPanel; openPanel=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=sfx; sfx=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=vib; vib=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=coinFly; coinFly=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=save; save=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
{ const f=hud; hud=function(){ if(VZ.run) return; return f.apply(this,arguments); }; }
// Une fenêtre ou une scène de l'histoire en attente (niveau gagné, « Du nouveau au bistrot »…) ne s'ouvre ni pendant le trajet ni
// chez le voisin : elle attend le retour. Fermer la fiche du voisin relançait la file 150 ms plus tard, en pleine visite.
{ const f=nextModal; nextModal=function(){ if(VZ.carte||MP.vis) return; return f.apply(this,arguments); }; }
// chez le voisin, pas de succès à gagner, et les points de la semaine ne bougent pas
{ const f=achTick; achTick=function(){ if(VZ.on) return; return f.apply(this,arguments); }; }
{ const f=mpTick; mpTick=function(){ if(VZ.on||VZ.bag) return; return f.apply(this,arguments); }; }
