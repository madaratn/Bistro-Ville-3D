/* =========================================================
   LA MÉTÉO DU JOUR ET LA TERRASSE (v0.99.16)
   - chaque journée a sa météo (soleil, nuages, pluie), selon la saison réelle
     soleil : pas d'averse, boissons fraîches et coupe glacée demandées, la terrasse se remplit
     nuages : la terrasse ouvre, une averse de temps en temps (elle ferme le temps de l'averse)
     pluie  : terrasse fermée, mais les passants se réfugient chez toi (+12 % de clients) et prennent la soupe
   - la terrasse : des tables sur le trottoir, devant la façade (2, puis 3, puis 4). Les passants s'y assoient
     et commandent une boisson ; l'équipe sert toute seule, ou tu touches la bulle pour servir tout de suite (pourboire)
   ========================================================= */
const MT_ICO={
 soleil:'<circle cx="12" cy="12" r="4.6" fill="#ffc53d" stroke="#e08a00" stroke-width="1.2"/><g stroke="#f2a20c" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g>',
 nuages:'<circle cx="8.5" cy="9" r="3.6" fill="#ffc53d" stroke="#e08a00" stroke-width="1"/><path d="M7 19.5h10.5a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 8.4 11.6 4 4 0 0 0 7 19.5z" fill="#eef2f6" stroke="#8a97a6" stroke-width="1.2" stroke-linejoin="round"/>',
 pluie:'<path d="M6.5 14h11a3.6 3.6 0 0 0 .4-7.2A5 5 0 0 0 8 6.2 4 4 0 0 0 6.5 14z" fill="#dfe5ec" stroke="#7d8a99" stroke-width="1.2" stroke-linejoin="round"/><g stroke="#3a8de0" stroke-width="1.8" stroke-linecap="round"><path d="M8 16.5l-1 3M12 16.5l-1 3M16 16.5l-1 3"/></g>'};
const mtSvg=k=>`<svg class="mtI" viewBox="0 0 24 24" aria-hidden="true">${MT_ICO[k]||MT_ICO.nuages}</svg>`;
const MT_N={soleil:'Grand soleil',nuages:'Quelques nuages',pluie:'Pluie'};
function meteoK(){ if(typeof state==='undefined'||!state) return 'nuages'; let d=1; try{ d=dayOf().n; }catch(e){}
 const M=state.meteo||(state.meteo={}); if(!M.s) M.s=1+Math.floor(Math.random()*99991);
 if(M.d!==d){ M.d=d; const mo=new Date().getMonth(), P=mo<=1||mo===11?[.3,.38]:mo<=4?[.48,.32]:mo<=7?[.68,.22]:[.42,.32];
  const r=seeded((d*7919+M.s)%2147483647)(); M.k=d===1?'nuages':r<P[0]?'soleil':r<P[0]+P[1]?'nuages':'pluie'; M.said=0; }
 return M.k; }
function meteoFlow(){ return meteoK()==='pluie'?1.12:1; }
function meteoDrinkW(d){ const k=meteoK(); if(k==='soleil'&&['jus','frappe','theglace','soda','eau'].includes(d.id)) return 1.8; if(k==='pluie'&&d.id==='choco') return 1.8; return 1; }
function meteoQuiet(){ if(meteoK()!=='pluie') return false; const M=state.meteo; if(M.rt===M.d) return true; M.rt=M.d; return false; }   // les jours de pluie, une seule annonce d'averse
{ const f=pickDish; pickDish=function(c){ try{ const k=meteoK(), L=k==='soleil'?['glace','salade']:k==='pluie'?['soupe','ramen','curry']:null; if(L){ const m=menuNow().filter(id=>L.includes(id)); if(m.length&&Math.random()<.22) return pick(m); } }catch(e){} return f(c); }; }

// ---------- la terrasse ----------
const TERR={root:null,key:'',seats:[],spawnT:5,sp:new Map(),today:0,day:0};
const TERR_COST=[1500,2500,4000], TERR_LV=[4,7,10];
const terrN=()=>(state&&state.terr&&state.terr.n)||0;
// Où poser les tables (v0.99.38, retour d'un joueur : « la terrasse gêne, elle est juste devant la porte et dans le banc d'attente »).
// Avant : à 2,6 cases de part et d'autre de l'entrée, c'est-à-dire pile devant la porte de sortie et sur les bancs d'attente.
// Maintenant : jamais devant une porte ni sur un banc. D'abord le bout droit de la façade, puis le trottoir qui la prolonge
// (avant Le Belmont), puis le reste de la façade s'il y a de la place.
const TERR_W=.75, TERR_PAS=1.65;      // demi-largeur d'une table avec ses deux chaises ; écart entre deux tables (les parasols ne se touchent pas)
function terrXs(){
 const pris=[[DX-.35,DX+1.35]]; if(DXO!==DX) pris.push([DXO-.35,DXO+1.35]);      // les portes, avec la place de passer
 for(const bx of [DX-2,DX-3]) if(bx>=0&&bx<S) pris.push([bx-.1,bx+1.1]);      // les bancs d'attente
 const xs=[], libre=x=>!pris.some(([a,b])=>x+TERR_W>a&&x-TERR_W<b)&&!xs.some(v=>Math.abs(v-x)<TERR_PAS-.01), put=x=>{ x=+x.toFixed(2); if(libre(x)) xs.push(x); };
 const sortie=Math.max(DX,DXO)+1.35;
 for(let x=S-.9;x-TERR_W>=sortie;x-=TERR_PAS) put(x);      // à droite de la sortie, contre la façade
 put(S+.75);                                                // le trottoir, juste après le coin
 for(let x=.9;x<=S-.9;x+=.05) put(x);                       // le reste de la façade, s'il y a de la place entre les portes et les bancs
 put(S+2.4);                                                // plus loin sur le trottoir (ensuite, c'est Le Belmont ; à gauche du coin, la boîte aux lettres)
 return xs; }
function terrLane(){ try{ return terrN()>0&&TERR.seats.length>0; }catch(e){ return false; } }   // les passants marchent un peu plus loin du mur quand il y a des tables
function terrBuild(){ const n=Math.min(terrN(),terrXs().length), key=S+':'+n;
 if(key===TERR.key) return; TERR.key=key;
 if(TERR.root){ scene.remove(TERR.root); TERR.root=null; }
 for(const s of TERR.seats){ if(s.w&&s.w.sit){ s.w.sitT=0; } } TERR.seats=[];
 if(!n) return; const g=new THREE.Group(), z=S+.95, um=['#c8553d','#2f7d4a','#e5a33b','#3f6fb0'];
 terrXs().slice(0,n).forEach((x,i)=>{ terraceTable(g,x,z,um[i%4]); for(const sd of [-1,1]){ const rot=sd<0?Math.PI/2:-Math.PI/2; terraceChair(g,x+sd*.42,z,rot); TERR.seats.push({x:x+sd*.42,z,rot,tx:x,busy:null,ours:1,i:TERR.seats.length}); } });
 g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } }); scene.add(g); TERR.root=g; }
function terrOpenNow(){ if(!terrN()||!TERR.seats.length||!isOpen()||mode!=='play'||visit.on) return false; const d=dayOf(); if(d.night) return false; const h=gameHour();
 return h>=10&&h<21&&meteoK()!=='pluie'&&!(lifeW&&lifeW.rain>0); }
function terrDrink(){ const L=DRINKS.filter(d=>(d.u||1)<=state.level&&DRINKM[d.id]); if(!L.length) return null; const w=L.map(d=>meteoDrinkW(d)); let r=Math.random()*w.reduce((a,b)=>a+b,0); for(let i=0;i<L.length;i++){ r-=w[i]; if(r<=0) return L[i].id; } return L[0].id; }
function terrServe(s,tap){ const o=s.ord; if(!o||o.served) return; o.served=1; o.tap=!!tap; if(s.w&&s.w.sit) s.w.sitT=rnd(12,20); try{ sfx(tap?'coin':'pop'); }catch(e){} if(tap) try{ floatAt(s.x-.5,s.z-.5,'Servi !','#2f7d4a'); }catch(e){} }
function terrPay(s){ const o=s.ord; s.ord=null; if(!o||!o.served) return; const D=DRINKM[o.k]; const p=Math.max(4,Math.round(((D?D.p:5)+2)*1.25*(o.tap?1.3:1)));
 earn(p); state.served++; dailyAdd('earned',p); dailyAdd('drinks',1); try{ addXP(1); }catch(e){}   // (les objectifs « clients servis » restent ceux de la salle)
 const T=state.terr; T.tot=(T.tot||0)+1; if(TERR.day!==dayOf().n){ TERR.day=dayOf().n; TERR.today=0; } TERR.today++;
 try{ floatAt(s.x-.5,s.z-.5,'+'+p+' 🪙','#ffd23f'); }catch(e){} try{ hud(); }catch(e){} }
function meteoFx(dt){
 if(typeof state==='undefined'||!state||warming||mode!=='play'||scOn||titleOn||cine) return;
 const g=dt*gameSpeed(), k=meteoK();
 // les averses suivent la météo du jour (sauf la tempête d'un chapitre)
 try{ const am=storyAmb(); if(am!=='rain'&&lifeW){ if(k==='soleil'&&lifeW.rain<=0&&lifeW.t<60) lifeW.t=60+Math.random()*40; else if(k==='pluie'&&lifeW.rain<=0&&lifeW.t>45) lifeW.t=rnd(12,40); } }catch(e){}
 // l'annonce du matin
 const M=state.meteo; if(state.tuto&&!M.said&&!tutS&&!ui.panel&&!modalQ.length&&dayOf().n>=2&&gameHour()<11){ M.said=1;
  toast(`Météo du jour : ${MT_N[k].toLowerCase()}. `+(k==='soleil'?(terrN()?'La terrasse va faire le plein !':'Les boissons fraîches vont partir vite.'):k==='pluie'?'Les passants vont se réfugier chez toi.':(terrN()?'La terrasse ouvre à 10 h.':'Un temps de saison.'))); }
 terrBuild(); if(TERR.root) TERR.root.visible=!cine;
 if(!TERR.seats.length) return;
 const open=terrOpenNow();
 if(open){ TERR.spawnT-=g*imFlux(); if(TERR.spawnT<=0){ TERR.spawnT=rnd(14,24)/Math.max(1,TERR.seats.length/4); const free=TERR.seats.filter(s=>!s.busy); if(free.length&&city.ready){ const s=pick(free), L=Math.random()<.5, lz=laneZ(L?1:-1,false); s.busy=true; s.ord=null; s.w=null; makeGroup([[L?W_END_L:W_END_R(),lz]],[[s.x,lz],[s.x,s.z]],'sit',1,s); } } }
 for(const s of TERR.seats){
  if(s.busy&&!s.w){ const w=city.walkers.find(w=>w.venue===s&&w.sit); if(w){ s.w=w; s.drink=null; w.sitT=999; const d=terrDrink(); s.ord=d?{k:d,t:0,pat:100,auto:rnd(13,20)}:null; if(!d) w.sitT=rnd(8,14); } }
  if(s.w&&s.w.sit&&s.ord&&!s.ord.served){ const o=s.ord; o.t+=g; o.pat=Math.max(0,100-o.t/28*100); if(o.t>=o.auto&&crew.length) terrServe(s,false); else if(o.pat<=0){ s.ord=null; s.w.sitT=.4; try{ floatAt(s.x-.5,s.z-.5,'Parti…','#a8463a'); }catch(e){} } }
  if(s.w&&!s.w.sit&&!s.busy){ terrPay(s); s.w=null; }   // le client est parti : il paie s'il a été servi
  // sa boisson sur la table
  let sp=TERR.sp.get(s); const e=s.ord&&s.ord.served&&DRINKM[s.ord.k]?DRINKM[s.ord.k].e:null;
  if(e&&!sp){ sp=emoSprite(e,.22); fxRoot.add(sp); TERR.sp.set(s,sp); }
  if(sp){ sp.visible=!!e; if(e){ setEmo(sp,e); sp.position.set(s.tx+(s.x-s.tx)*.45,.78,s.z); } } } }
function terrOv(){ for(const s of TERR.seats){ const o=s.ord; if(!o||o.served||!s.w||!s.w.sit) continue; const D=DRINKM[o.k];
 const e=ovPut('tr'+s.i,s.x,1.25,s.z,'ob',`<div class="bb"><span>${D?D.e:'🥤'}</span></div>`); if(e){ e.style.setProperty('--p',o.pat.toFixed(0)+'%'); e.style.setProperty('--c',`${patC(o.pat,1.2,62,52)}`); } } }
{ const f=tap; tap=function(sx,sy){ try{ if(mode==='play'&&!visit.on){ for(const s of TERR.seats){ if(s.ord&&!s.ord.served&&s.w&&s.w.sit&&near(sx,sy,s.x,1.25,s.z,Math.max(34,innerHeight*.05))){ terrServe(s,true); return; } } } }catch(e){ console.warn(e); } return f(sx,sy); }; }

// ---------- le panneau, le badge météo, le menu Plus ----------
function terrPanel(){ const k=meteoK(), n=terrN(), cap=terrXs().length, T=state.terr||{}, open=terrOpenNow(), h=gameHour();
 const why=!n?'':open?'Ouverte : les passants s’installent.':meteoK()==='pluie'?'Fermée : il pleut.':(lifeW&&lifeW.rain>0)?'Fermée le temps de l’averse.':(h<10||h>=21||dayOf().night)?'Fermée : elle ouvre de 10 h à 21 h.':!isOpen()?'Fermée : le bistrot est fermé.':'Fermée pour l’instant.';
 let html=`<div class="mtCard">${mtSvg(k)}<div><b>Météo du jour : ${MT_N[k].toLowerCase()}</b><span>${k==='soleil'?'Pas une goutte. Les boissons fraîches et la coupe glacée partent vite, et la terrasse se remplit.':k==='pluie'?'La terrasse reste fermée, mais les passants se réfugient chez toi (+12 % de clients) et prennent la soupe.':'La terrasse ouvre ; une averse de temps en temps la ferme le temps de passer.'}</span></div></div>`;
 if(!n){ const ok=state.level>=TERR_LV[0];
  html+=`<p>Des tables sur le trottoir, devant ta façade. Les passants s’y assoient pour boire un verre : ton équipe les sert, ou tu touches leur bulle pour les servir tout de suite (et le pourboire grimpe).</p>
  <p class="center"><button class="b green" data-a="terrBuy"${ok&&state.coins>=TERR_COST[0]?'':' disabled'}>${ok?`Installer 2 tables · ${TERR_COST[0]} pièces`:`Au niveau ${TERR_LV[0]}`}</button></p>`; }
 else { const m=Math.min(n,cap);
  html+=`<div class="row"><div class="info"><div class="t">${m} table${m>1?'s':''} · ${m*2} places</div><div class="sub">${why} ${T.tot||0} client${(T.tot||0)>1?'s':''} servi${(T.tot||0)>1?'s':''} en terrasse${TERR.day===dayOf().n&&TERR.today?`, dont ${TERR.today} aujourd’hui`:''}.</div></div></div>`;
  if(n<4){ const c=TERR_COST[n-1], lv=TERR_LV[n-1], room=cap>n;
   html+=`<p class="center"><button class="b" data-a="terrBuy"${state.level>=lv&&state.coins>=c&&room?'':' disabled'}>${!room?'Agrandis la salle pour une table de plus':state.level<lv?`Une table de plus au niveau ${lv}`:`Une table de plus · ${c} pièces`}</button></p>`; }
  if(cap<n) html+=`<p class="sub center">Ta façade n’a de la place que pour ${cap} table${cap>1?'s':''} : agrandis la salle pour les autres.</p>`; }
 return {title:'La terrasse',html}; }
ACT.terrBuy=()=>{ const n=terrN(); if(n>=4) return; const c=TERR_COST[Math.max(0,n-1)], lv=TERR_LV[Math.max(0,n-1)]; if(state.level<lv||state.coins<c) return; if(n&&terrXs().length<=n) return;
 state.coins-=c; state.terr=state.terr||{}; state.terr.n=n?n+1:2; sfx('level'); toast(n?'Une table de plus en terrasse !':'La terrasse est installée ! Elle ouvre de 10 h à 21 h, quand il ne pleut pas.'); save(); try{ hud(); renderPanel(); }catch(e){} };
PANELS.terrasse=terrPanel;
ICONS.sun='<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>';
PICON.terrasse=['sun','#ffe08a','#f2b33d','#b9772e'];
MORE.push(['terrasse','La terrasse','sun','#ffe08a','#f2b33d','#b9772e']);
function meteoBadge(){ let b=document.getElementById('sMeteo'); const j=document.getElementById('sJour');
 if(!b){ b=document.createElement('button'); b.id='sMeteo'; b.setAttribute('aria-label','Météo du jour et terrasse'); document.body.appendChild(b); b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); openPanel('terrasse'); }); }
 const k=meteoK(); if(b._k!==k){ b._k=k; b.innerHTML=mtSvg(k); }
 const hide=!j||mode!=='play'||!state.tuto||j.classList.contains('hide')||getComputedStyle(j).display==='none'; b.classList.toggle('hide',hide);
 if(!hide){ const r=j.getBoundingClientRect(); b.style.left=Math.round(Math.max(4,r.left-40))+'px'; b.style.top=Math.round(r.top+(r.height-34)/2)+'px'; } }
setInterval(()=>{ try{ if(state) meteoBadge(); }catch(e){} },700);
try{ INC_HUD.push('#sMeteo'); }catch(e){}
try{ TIPS.push({k:'meteo',q:'#sMeteo',when:()=>dayOf().n>=2&&gameHour()>=10,t:'La météo du jour. Le soleil fait vendre les boissons fraîches, la pluie pousse les passants chez toi. Touche-la pour voir ta terrasse.'}); }catch(e){}
