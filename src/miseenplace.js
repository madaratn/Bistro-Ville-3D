// ===================== LA MISE EN PLACE (v0.99.7) =====================
// Chaque matin (à partir du jour 4), le bistrot ne peut pas ouvrir tant que la mise en place n'est pas faite :
// descendre les chaises, ranger la livraison, balayer, allumer les fourneaux, remplir le frigo…
// Les tâches changent chaque jour. L'horloge tourne pendant ce temps, et un compte à rebours donne un bonus de ponctualité.

const MEP_K={
 chairs:{n:'Descendre les chaises',s:'Chaises',i:'🪑',w:5},
 crates:{n:'Ranger la livraison',s:'Livraison',i:'📦',w:3},
 sweep:{n:'Balayer la salle',s:'Balai',i:'🧹',w:3},
 stoves:{n:'Allumer les fourneaux',s:'Fourneaux',i:'🔥',w:3},
 veg:{n:'Éplucher les légumes',s:'Légumes',i:'🔪',w:2},
 fridge:{n:'Remplir le frigo',s:'Frigo',i:'🧊',w:2},
 plants:{n:'Arroser les plantes',s:'Plantes',i:'🪴',w:2},
 windows:{n:'Faire les vitres',s:'Vitres',i:'✨',w:2},
 till:{n:'Préparer la caisse',s:'Caisse',i:'💰',w:2}};
const mepD=()=>{ try{ return incDiff(); }catch(e){ return 1; } };
const mepWin=()=>[90,60,45][mepD()];                       // secondes (réelles) pour le bonus de ponctualité complet
let mepEls=new Map(), mepBox=null, mepBar=null, mepFxT=0, mepBuilt=null;

// ---------- état (dans la journée : il est sauvegardé avec elle) ----------
function mepWanted(){ return !!state.tuto&&dayOf().n>=4&&!(typeof visit!=='undefined'&&visit.on); }
function mepCur(){ const d=dayOf(), P=d.prep; return P&&P.n===d.n&&!P.opened&&!d.night&&!d.closing?P:null; }
const mepOn=()=>!!mepCur();
// l'horloge avance pendant la mise en place, mais pas pendant qu'on décore ou qu'on lit un menu ; à 11 h, elle attend (on ne perd pas toute la journée)
const MEP_TMAX=3*HOUR_S;   // 11 h
const mepClock=()=>mepOn()&&mepLive()&&dayOf().t<MEP_TMAX;
const mepLeft=P=>P.L.filter(s=>!s.done);
const mepDone=P=>P.L.every(s=>s.done);
function mepLive(){ return mode==='play'&&!ui.panel&&!scOn&&!cine&&!titleOn&&!document.body.classList.contains('watch')&&!(typeof visit!=='undefined'&&visit.on); }

// ---------- les tâches du jour ----------
function mepCells(ok){ const L=[]; for(let y=0;y<S;y++) for(let x=0;x<S;x++) if(inRest(x,y)&&!inKitchen(x,y)&&!blocked(x,y)&&!isDoorC(x,y)&&ok(x,y)) L.push([x,y]); return L; }
function mepAvail(){ const F=state.furn, A={};
 const tabs=F.filter(t=>kindOf(t)==='table'&&inRest(t.x,t.y)&&F.some(c=>kindOf(c)==='chair'&&seatTable(c)===t)); if(tabs.length) A.chairs=tabs;
 A.crates=1; A.sweep=1;
 const st=F.filter(f=>kindOf(f)==='stove'||kindOf(f)==='oven'); if(st.length) A.stoves=st;
 const pr=F.filter(f=>kindOf(f)==='prep'); if(pr.length) A.veg=pr;
 const fr=F.filter(f=>kindOf(f)==='fridge'); if(fr.length) A.fridge=fr;
 const pl=F.filter(f=>kindOf(f)==='plant'||kindOf(f)==='flowers'); if(pl.length) A.plants=pl;
 const W=wallLayout(), wn=[]; for(const sd of ['N','W']) W[sd].forEach((t,i)=>{ if(t&&WOBJ[t]&&WOBJ[t].win) wn.push({sd,i}); }); if(wn.length) A.windows=wn;
 A.till=1; return A; }
const mepShuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
function mepGen(){ const D=mepD(), A=mepAvail(), L=[]; let id=1;
 const pool=Object.keys(MEP_K).filter(k=>A[k]), pick2=[];
 if(pool.includes('chairs')) pick2.push('chairs');
 while(pick2.length<[3,4,5][D]&&pick2.length<pool.length){ const rest=pool.filter(k=>!pick2.includes(k)); let r=Math.random()*rest.reduce((s,k)=>s+MEP_K[k].w,0); for(const k of rest){ r-=MEP_K[k].w; if(r<=0){ pick2.push(k); break; } } if(r>0) pick2.push(rest[rest.length-1]); }
 const add=(k,o,need)=>L.push(Object.assign({k,id:id++,n:0,need:D===2?(need||1):1,done:false},o));   // plusieurs coups par bulle en chef seulement
 for(const k of pick2){
  if(k==='chairs') for(const t of mepShuffle(A.chairs.slice()).slice(0,[3,4,5][D])) add(k,{fid:t.id,x:t.x,y:t.y});
  else if(k==='crates'){ const C=mepCells((x,y)=>y<=S-2&&Math.abs(x-DX)+Math.abs(y-(S-1))>=1).sort((a,b)=>(Math.abs(a[0]-DX)+Math.abs(a[1]-S+1))-(Math.abs(b[0]-DX)+Math.abs(b[1]-S+1))).slice(0,[2,3,4][D]+1); for(const [x,y] of C.slice(0,[2,3,4][D])) add(k,{x,y}); }
  else if(k==='sweep'){ const C=mepShuffle(mepCells((x,y)=>Math.abs(x-DX)+Math.abs(y-(S-1))>=3)), got=[]; for(const c of C){ if(got.length>=[3,4,5][D]) break; if(got.some(g=>Math.abs(g[0]-c[0])+Math.abs(g[1]-c[1])<3)) continue; got.push(c); } for(const [x,y] of got) add(k,{x,y,r:Math.random()*6.28}); }
  else if(k==='stoves') for(const f of A.stoves.slice(0,[2,3,4][D])) add(k,{fid:f.id,x:f.x,y:f.y});
  else if(k==='veg') for(const f of A.veg.slice(0,2)) add(k,{fid:f.id,x:f.x,y:f.y},[2,3,3][D]);
  else if(k==='fridge'){ const f=A.fridge[0]; add(k,{fid:f.id,x:f.x,y:f.y},[3,4,5][D]); }
  else if(k==='plants') for(const f of mepShuffle(A.plants.slice()).slice(0,[2,3,3][D])) add(k,{fid:f.id,x:f.x,y:f.y});
  else if(k==='windows') for(const w of mepShuffle(A.windows.slice()).slice(0,[2,3,3][D])) add(k,{sd:w.sd,i:w.i,x:w.sd==='N'?w.i:0,y:w.sd==='N'?0:w.i},2);
  else if(k==='till'){ const b=state.furn.find(f=>kindOf(f)==='bar')||state.furn.find(f=>kindOf(f)==='counter'); add(k,b?{fid:b.id,x:b.x,y:b.y}:{x:DX,y:S-1},[2,3,4][D]); } }
 return L; }
function mepStart(){ const d=dayOf(); const P=d.prep={n:d.n,L:mepGen(),el:0,t0:d.t,ready:0,opened:0,ks:[]}; P.ks=[...new Set(P.L.map(s=>s.k))]; mepBuilt=null;
 const first=!state.mepI; if(first){ state.mepI=1; mepIntro(P); } else setTimeout(()=>toast('Jour '+d.n+' · 8 h. La mise en place d’abord : '+P.ks.length+' tâches avant d’ouvrir.'),700);
 sfx('pop'); return P; }
// la porte reste fermée tant que tout n'est pas prêt
function mepGate(fresh){ const d=dayOf(); if(d.night) return false; let P=d.prep&&d.prep.n===d.n?d.prep:null;
 if(fresh&&mepWanted()&&!P){ mepStart(); return true; }
 if(!P||P.opened) return false;
 if(!mepDone(P)){ mepNag(P); return true; }
 mepOpened(P); return false; }
function mepNag(P){ const L=mepLeft(P), ks=[...new Set(L.map(s=>s.k))]; toast('Pas encore ! Il reste : '+ks.map(k=>MEP_K[k].n.toLowerCase()).join(', ')+'.'); sfx('pop'); vib([20,30,20]);
 const b=document.getElementById('mepBar'); if(b){ b.classList.remove('nag'); void b.offsetWidth; b.classList.add('nag'); } mepGoNext(); }
function mepGoNext(k){ const P=mepCur(); if(!P) return; const L=mepLeft(P).filter(s=>!k||s.k===k); if(!L.length) return; const c=[cam.tx,cam.tz]; L.sort((a,b)=>{ const A=mepAnchor(a), B=mepAnchor(b); return Math.hypot(A[0]-c[0],A[2]-c[1])-Math.hypot(B[0]-c[0],B[2]-c[1]); }); const a=mepAnchor(L[0]); incPan=[a[0],a[2]]; }
function mepOpened(P){ P.opened=1; { const Q=mepQL(); P.qOk=Q.length; for(const c of Q) c.pat=Math.min(100,c.pat+20); } const s=Math.round(P.el), W=mepWin(), full=s<=W, half=!full&&s<=W*2, L=state.level||1, D=mepD();
 const co=full?Math.round((20+6*L)*(D===2?1.5:1)*DAYK):half?Math.round((10+3*L)*(D===2?1.5:1)*DAYK):0, en=full?3:half?1:0; P.om=Math.round(dayOf().t/HOUR_S*60); P.bon=co;
 if(co){ earn(co); dayAdd('tip',co); dailyAdd('earned',co); } if(en){ try{ energyTick(); state.en.v=Math.min(EN_MAX,state.en.v+en); }catch(e){} }
 setTimeout(()=>{ toast(full?'Ouvert à '+mepHour(P.om)+', pile à l’heure ! +'+co+' pièces, +'+en+' d’énergie.':half?'Ouvert à '+mepHour(P.om)+', juste à temps : +'+co+' pièces.':'Ouvert à '+mepHour(P.om)+'. Les clients du matin sont allés ailleurs…'); },900);
 try{ stAdd('mep'); if(full) stAdd('mepFast'); if(s<=20) achSecret('s_dawn'); }catch(e){}
 try{ sfx(full?'level':'coin'); vib(full?[15,30,15]:12); addXP(full?6:3); }catch(e){ console.warn(e); } }
const mepHour=m=>{ const h=8+Math.floor(m/60), mm=m%60; return h+' h '+String(mm).padStart(2,'0'); };

// ---------- la file devant la porte (v0.99.8) ----------
// pendant la mise en place, des clients arrivent et attendent dehors ; ils s'impatientent et repartent si on traîne
const mepQPat=()=>mepLive()?[.45,.55,.65][mepD()]:0;        // impatience dans la file, porte fermée (0 quand le jeu attend : menu, déco…)
const mepQL=()=>custs.filter(c=>c.mepQ&&!c.dead&&c.st==='queue');
function mepQSpawn(P){ const sx=Math.random()<.5?0:S-1, ex=Math.random()<.5?0:S-1, gs=Math.random()<.3&&maxTableCap()>=2?2:1, qT=qSeq++, g=gs>1?{id:uid++,m:[]}:null, sp=rnd(.95,1.1);
 for(let i=0;i<gs;i++){ const c=mkAgent({id:uid++,kind:'cust',look:randLook(),x:sx,y:S+1,fx:sx,fy:S+1,speed:sp,ex,pat:100}); c.mepQ=1; if(g){ c.grp=g; g.m.push(c); c.pause=i*.6; c.spawnWait=i>0; } custs.push(c); joinQueue(c,qT); }
 if(g) g.lead=g.m[0]; P.qIn=(P.qIn||0)+gs;
 if(!P.qMsg){ P.qMsg=1; setTimeout(()=>{ if(mepCur()) toast('Des clients attendent déjà devant la porte ! Ne les fais pas trop attendre.'); },300); sfx('bell'); } }
function mepTick(dt){ const P=mepCur(); if(!P) return;
 for(const c of custs) if(c.mepQ&&!c.mepL&&c.st==='leave'){ c.mepL=1; P.qLost=(P.qLost||0)+1; }
 if(!mepLive()||dayOf().t>=MEP_TMAX) return;
 if(P.qT===undefined) P.qT=rnd(6,10);
 P.qT-=dt; if(P.qT>0) return; P.qT=rnd(10,16)/(mepD()===2?1.3:1);
 if(mepQL().length<[3,4,5][mepD()]) mepQSpawn(P); }

// ---------- toucher une bulle ----------
function mepTap(id){ const P=mepCur(); if(!P||!mepLive()) return; const s=P.L.find(x=>x.id===id); if(!s||s.done) return;
 s.n++; const el=mepEls.get('m'+id); if(el){ el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
 const a=mepAnchor(s), gx=a[0]-.5, gy=a[2]-.5; vib(8);
 if(s.n<s.need){ mepSfx(s.k,0); mepPuff(s,false); return; }
 s.done=true; s.dt=performance.now(); mepSfx(s.k,1); mepPuff(s,true); try{ dailyAdd('gest',1); }catch(e){} hud();
 // détente et normale : un geste suffit pour toute la tâche, les autres bulles de la même tâche se règlent d'elles-mêmes (v0.99.32)
 if(mepD()<2){ let i=0; for(const o of P.L){ if(o.k!==s.k||o.done) continue; o.done=true; o.n=o.need; o.dt=performance.now(); const o2=o; setTimeout(()=>{ try{ if(mepCur()===P||P.opened) mepPuff(o2,true); }catch(e){} },(++i)*110); } }
 floatAt(gx,gy,['C’est fait !','Et voilà !','Impeccable !','Hop !'][Math.floor(Math.random()*4)],'#2f9e63');
 if(mepDone(P)) mepReady(P); }
function mepReady(P){ P.ready=1; toast('Tout est prêt ! Retourne la pancarte « Ouvrir » en bas à gauche.'); sfx('level'); vib([15,30,15]); hud(); }

// ---------- les petits effets ----------
function mepSfx(k,done){ if(!state.sound||!AC) return; try{
 if(k==='chairs'){ tone(196,0,.07,'square',.03); if(done){ tone(147,.08,.07,'square',.03); tone(220,.16,.09,'triangle',.04); } }
 else if(k==='crates'){ tone(130,0,.09,'triangle',.06); tone(98,.07,.12,'triangle',.05); }
 else if(k==='sweep'){ for(let i=0;i<4;i++) tone(2400-i*300,i*.03,.04,'sawtooth',.012); }
 else if(k==='stoves'){ tone(110,0,.25,'sawtooth',.03); tone(220,.05,.2,'triangle',.03); }
 else if(k==='veg'){ tone(1400,0,.03,'square',.025); tone(1300,.06,.03,'square',.02); }
 else if(k==='fridge'){ tone(1568,0,.06,'sine',.05); tone(2093,.05,.08,'sine',.04); }
 else if(k==='plants'){ tone(523,0,.08,'sine',.04); tone(392,.07,.1,'sine',.04); }
 else if(k==='windows'){ tone(1760,0,.05,'sine',.04); tone(2349,.05,.07,'sine',.03); }
 else if(k==='till'){ sfx('coin'); }
 if(done&&k!=='till') tone(880,.12,.08,'triangle',.04); }catch(e){} }
function mepPuff(s,done){ const a=mepAnchor(s), x=a[0], y=a[1], z=a[2];
 try{
  if(s.k==='sweep'||s.k==='crates'||s.k==='chairs'){ for(let i=0;i<(done?10:4);i++) spawnPart(GLOW,pick(['#cbb89a','#e2d3b8','#a89478']),x+rnd(-.25,.25),.15,z+rnd(-.25,.25),rnd(-.6,.6),rnd(.3,.9),rnd(-.6,.6),rnd(.5,.9),rnd(.18,.3),1.4,false); }
  else if(s.k==='stoves'){ for(let i=0;i<(done?14:5);i++) spawnPart(GLOW,pick(['#ff7a1a','#ffb020','#ffd23f']),x+rnd(-.15,.15),y-.35,z+rnd(-.15,.15),rnd(-.3,.3),rnd(1,2),rnd(-.3,.3),rnd(.3,.55),rnd(.2,.34),.5,true); }
  else if(s.k==='plants'){ for(let i=0;i<(done?12:5);i++) spawnPart(GLOW,pick(['#7fd0ff','#bfe9ff','#4fb3ee']),x+rnd(-.2,.2),y,z+rnd(-.2,.2),rnd(-.2,.2),rnd(-1.4,-.6),rnd(-.2,.2),rnd(.4,.7),rnd(.1,.16),0,true); }
  else if(s.k==='fridge'||s.k==='windows') sparkle(x-.5,z-.5,done?10:4,s.k==='fridge'?'#bfe9ff':'#ffffff');
  else if(s.k==='veg'){ for(let i=0;i<(done?10:4);i++) spawnPart(GLOW,pick(['#7cc96b','#f08a3c','#e8d07a']),x+rnd(-.15,.15),y-.4,z+rnd(-.15,.15),rnd(-.8,.8),rnd(.6,1.2),rnd(-.8,.8),rnd(.35,.6),rnd(.08,.13),2.2,true); }
  else sparkle(x-.5,z-.5,done?8:3,'#ffd23f');
 }catch(e){} }

// ---------- les objets du matin : cagettes, poussière, chaises retournées ----------
let mepG=null, mepGeo=null; const mepGs=new Map();   // les objets 3D restent hors de la sauvegarde
function mepMats(){ if(mepGeo) return mepGeo; const G={};
 G.box=new THREE.BoxGeometry(1,1,1); G.sph=new THREE.SphereGeometry(.5,10,8); G.disc=new THREE.CircleGeometry(.5,18);
 G.wood=new THREE.MeshStandardMaterial({color:'#c8955a',roughness:.75}); G.dark=new THREE.MeshStandardMaterial({color:'#8a5a34',roughness:.8});
 G.veg=['#e2483d','#f28c28','#6fbf4a','#f2d04b','#8e4fb5'].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.6}));
 G.dust=new THREE.MeshStandardMaterial({color:'#9c8a70',roughness:1,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
 G.crumb=new THREE.MeshStandardMaterial({color:'#6f5a40',roughness:1});
 return mepGeo=G; }
function mepBuild(P){ mepClearG(); const G=mepMats(); mepG=new THREE.Group(); fxRoot.add(mepG);
 for(const s of P.L){ if(s.done) continue;
  if(s.k==='crates'){ const g=new THREE.Group(); const b=(w,h,d,m,x,y,z,sh)=>{ const e=new THREE.Mesh(G.box,m); e.scale.set(w,h,d); e.position.set(x,y,z); e.castShadow=!!sh; g.add(e); };
   b(.5,.05,.38,G.dark,0,.025,0,1); for(const sx of [-.24,.24]) b(.03,.24,.38,G.wood,sx,.15,0,1); for(const [yy,zz] of [[.09,.18],[.2,.18],[.09,-.18],[.2,-.18]]) b(.48,.06,.025,G.wood,0,yy,zz);
   const r=seeded(s.id*31+7); for(let i=0;i<5;i++){ const e=new THREE.Mesh(G.sph,G.veg[Math.floor(r()*5)]); const sc=.11+r()*.05; e.scale.setScalar(sc); e.position.set(-.15+r()*.3,.27+r()*.03,-.1+r()*.2); g.add(e); }
   g.position.set(s.x+.5,0,s.y+.5); g.rotation.y=(s.id%3-1)*.25; mepG.add(g); mepGs.set(s.id,g); }
  else if(s.k==='sweep'){ const g=new THREE.Group(); const d=new THREE.Mesh(G.disc,G.dust); d.rotation.x=-Math.PI/2; d.scale.set(.62,.42,1); d.position.y=.006; d.renderOrder=2; g.add(d);
   const r=seeded(s.id*17+3); for(let i=0;i<6;i++){ const e=new THREE.Mesh(G.box,G.crumb); const sc=.025+r()*.03; e.scale.set(sc,sc*.6,sc); e.position.set((r()-.5)*.5,.012,(r()-.5)*.32); e.rotation.y=r()*3; g.add(e); }
   g.position.set(s.x+.5,0,s.y+.5); g.rotation.y=s.r||0; mepG.add(g); mepGs.set(s.id,g); } }
 mepBuilt=P; }
function mepClearG(){ if(mepG){ try{ fxRoot.remove(mepG); }catch(e){} mepG=null; } mepGs.clear(); }
// les chaises dorment à l'envers sur les tables ; on les descend d'un toucher
const _mq=new THREE.Quaternion(), _ma=new THREE.Vector3(), _mp=new THREE.Vector3(), _mq0=new THREE.Quaternion();
function mepChairs(){ const P=mepCur(); if(!P||mode!=='play') return; const now=performance.now();
 for(const s of P.L){ if(s.k!=='chairs') continue; if(s.done&&(!s.dt||now-s.dt>520||now<s.dt)) continue;      // now<s.dt : la tâche a été faite avant de quitter le jeu (l'horloge de la page est repartie de zéro)
  const t=state.furn.find(f=>f.id===s.fid); if(!t) continue;
  const to=fObjs.get(t.id), top=(to&&to.g.userData.top)||.4; let k=0; for(const c of state.furn){ if(kindOf(c)!=='chair'||seatTable(c)!==t) continue; const o=fObjs.get(c.id); if(!o) continue; const g=o.g;
   const bx=c.x-t.x, by=c.y-t.y; _ma.set(bx,0,by).normalize(); _mq.setFromAxisAngle(_ma,Math.PI); const up=top+.245+(k++%2)*.035;
   const fx=t.x+.5+bx*.2, fz=t.y+.5+by*.2;
   if(!s.done){ g.position.set(fx,up,fz); g.quaternion.copy(_mq); }
   else { const e=Math.min(1,(now-s.dt)/520), q=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2; _mp.copy(g.position); _mq0.copy(g.quaternion); g.position.set(fx+(_mp.x-fx)*q, up+(_mp.y-up)*q+Math.sin(q*Math.PI)*.35, fz+(_mp.z-fz)*q); g.quaternion.copy(_mq).slerp(_mq0,q); } } } }
// tout ce qui bouge dans la mise en place, à chaque image
function mepFx(dt){ const P=mepCur();
 if(!P){ if(mepG) mepClearG(); mepBuilt=null; return; }
 if(mepBuilt!==P) mepBuild(P);
 if(mepG) mepG.visible=mode==='play';
 const now=performance.now(), rd=Math.min(1,Math.max(0,(now-(mepFxT||now))/1000)); mepFxT=now; if(mepLive()&&!P.ready) P.el+=rd;   // vraies secondes (le jeu peut ralentir sur un vieux téléphone)
 if(mepLive()&&!P.ready){ const t=dayOf().t; if(t>=HOUR_S&&!P.w9){ P.w9=1; toast('9 h et la porte est toujours fermée : les clients du matin passent leur chemin !'); sfx('pop'); } if(t>=MEP_TMAX&&!P.w11){ P.w11=1; toast('11 h ! L’horloge t’attend : finis la mise en place pour ouvrir.'); } }
 for(const s of P.L){ const g=mepGs.get(s.id); if(!g) continue; if(s.done){ const e=(now-(s.dt||0))/380; if(e>=1){ mepG&&mepG.remove(g); mepGs.delete(s.id); } else { g.scale.setScalar(1-e); g.position.y=Math.sin(e*Math.PI)*.25; } } } }

// ---------- bulles, flèches et barre du matin ----------
function mepAnchor(s){ if(s.k==='chairs'){ const t=state.furn.find(f=>f.id===s.fid); return t?[t.x+.5,1.05,t.y+.5]:[s.x+.5,1.05,s.y+.5]; }
 if(s.k==='crates') return [s.x+.5,.75,s.y+.5]; if(s.k==='sweep') return [s.x+.5,.42,s.y+.5];
 if(s.k==='windows') return s.sd==='N'?[s.i+.5,1.35,.25]:[.25,1.35,s.i+.5];
 const f=s.fid!==undefined?state.furn.find(f=>f.id===s.fid):null; if(f){ const o=fObjs.get(f.id); let h=1.25; if(o&&o.g.userData.steamAt) h=Math.max(1.1,o.g.userData.steamAt.y+.45); return [f.x+.5,h,f.y+.5]; }
 return [s.x+.5,1.2,s.y+.5]; }
function mepValid(P){ for(const s of P.L){ if(s.done) continue; if(s.fid!==undefined?!state.furn.some(f=>f.id===s.fid):(s.k==='crates'||s.k==='sweep')&&blocked(s.x,s.y)){ s.done=true; s.dt=0; } } if(!P.ready&&mepDone(P)) mepReady(P); }
let mepVT=0;
function mepDraw(){
 if(!mepBox){ mepBox=document.getElementById('incov'); if(!mepBox){ try{ incDraw(); }catch(e){} mepBox=document.getElementById('incov'); } if(!mepBox) return;
  mepBox.addEventListener('pointerdown',e=>{ const b=e.target.closest('button[data-mep],button[data-mepgo]'); if(!b) return; e.preventDefault(); e.stopPropagation(); try{ audioInit(); }catch(_){} if(b.dataset.mepgo){ const P=mepCur(); const s=P&&P.L.find(x=>x.id===+b.dataset.mepgo); if(s){ const a=mepAnchor(s); incPan=[a[0],a[2]]; sfx('pop'); } } else mepTap(+b.dataset.mep); },true); }
 const P=mepCur(); const vis=!!P&&mode==='play'&&!(typeof visit!=='undefined'&&visit.on)&&!document.body.classList.contains('watch')&&!cine&&!scOn&&!titleOn&&!ui.panel;
 if(P&&performance.now()-mepVT>500){ mepVT=performance.now(); mepValid(P); }
 mepBarDraw(P,vis);
 const used=new Set();
 if(vis){ const W=innerWidth, H=innerHeight, HU=incHudRects(), L=Math.min(W*.4,Math.max(30,HU.l+28)), R=Math.max(W*.6,Math.min(W-30,HU.r-28)), T=Math.min(H*.4,Math.max(110,HU.t+34)), B=Math.max(H*.55,Math.min(H-150,HU.b-34)), PS=[], AS=[];
  // une flèche seulement pour les tâches dont aucune bulle n'est à l'écran (la plus proche)
  const ord=P.L.filter(s=>!s.done).map(s=>{ const a=mepAnchor(s), q=toScreen(a[0],a[1],a[2]); return {s,a,q,d:Math.hypot(a[0]-cam.tx,a[2]-cam.tz),off:q[2]>1||q[0]<16||q[0]>W-16||q[1]<24||q[1]>H-24||incUnder(HU,q[0],q[1])}; }).sort((A,B)=>A.d-B.d);
  const arK=new Set(ord.filter(o=>!o.off).map(o=>o.s.k));
  for(const o of ord){ const s=o.s, [sx,sy,sz]=o.q, off=o.off, key='m'+s.id;
   if(!off){ let el=mepEls.get(key); if(!el){ el=document.createElement('button'); el.className='inc mep k-'+s.k; el.dataset.mep=s.id; el.setAttribute('aria-label',MEP_K[s.k].n); el.innerHTML='<i>'+deEmo(MEP_K[s.k].i)+'</i>'+(s.need>1?'<span class="pp">'+'<b></b>'.repeat(s.need)+'</span>':''); mepBox.appendChild(el); mepEls.set(key,el); }
    used.add(key); const pk=s.n+'|'; if(el._k!==pk){ el._k=pk; el.style.setProperty('--p',(s.need>1?100*s.n/s.need:100).toFixed(0)+'%'); if(s.need>1) el.querySelectorAll('.pp b').forEach((b,i)=>b.classList.toggle('on',i<s.n)); } PS.push({el,x:sx,y:sy}); }
   else if(!arK.has(s.k)){ arK.add(s.k); const cx=(L+R)/2, cy=(T+B)/2; let dx=sx-cx, dy=sy-cy; if(sz>1){ dx=-dx; dy=-dy; } const k=Math.min(Math.abs((dx>0?R-cx:cx-L)/(dx||1e-6)),Math.abs((dy>0?B-cy:cy-T)/(dy||1e-6))), ak='ma'+s.id;
    let ar=mepEls.get(ak); if(!ar){ ar=document.createElement('button'); ar.className='incA mep'; ar.dataset.mepgo=s.id; ar.setAttribute('aria-label','Aller voir : '+MEP_K[s.k].n); ar.innerHTML='<u></u><i>'+deEmo(MEP_K[s.k].i)+'</i>'; mepBox.appendChild(ar); mepEls.set(ak,ar); }
    used.add(ak); AS.push({el:ar,x:cx+dx*k,y:cy+dy*k}); ar.style.setProperty('--a',(Math.atan2(dy,dx)*180/Math.PI).toFixed(0)+'deg'); } }
  for(let it=0;it<4;it++) for(let i=0;i<PS.length;i++) for(let j=i+1;j<PS.length;j++){ const A=PS[i], B2=PS[j]; let dx=B2.x-A.x, dy=B2.y-A.y; const d=Math.hypot(dx,dy); if(d>=52) continue; if(d<.5){ dx=1; dy=0; } const k=(52-Math.max(d,.5))/2/Math.max(d,.5); A.x-=dx*k; A.y-=dy*k; B2.x+=dx*k; B2.y+=dy*k; }
  for(const p of PS) p.el.style.transform=`translate(${(p.x-27).toFixed(1)}px,${(p.y-27).toFixed(1)}px)`;
  const AS2=AS;
  for(let it=0;it<4;it++) for(let i=0;i<AS2.length;i++) for(let j=i+1;j<AS2.length;j++){ const A=AS2[i], B2=AS2[j]; let dx=B2.x-A.x, dy=B2.y-A.y; const d=Math.hypot(dx,dy); if(d>=48) continue; if(d<.5){ dx=0; dy=1; } const k=(48-Math.max(d,.5))/2/Math.max(d,.5); A.x-=dx*k; A.y-=dy*k; B2.x+=dx*k; B2.y+=dy*k; }
  for(const p of AS2) p.el.style.transform=`translate(${(p.x-22).toFixed(1)}px,${(p.y-22).toFixed(1)}px)`; }
 for(const [k,el] of mepEls) if(!used.has(k)){ el.remove(); mepEls.delete(k); } }
function mepBarDraw(P,vis){ let b=mepBar;
 if(!b){ b=mepBar=document.createElement('div'); b.id='mepBar'; document.body.appendChild(b); b.addEventListener('click',e=>{ const c=e.target.closest('[data-mk]'); try{ audioInit(); }catch(_){} if(c) mepGoNext(c.dataset.mk); else mepGoNext(); }); }
 const show=vis&&!!P; b.classList.toggle('on',show); if(!show){ if(!P){ b.classList.remove('ready'); b._k=''; } return; }
 const W=mepWin(), left=Math.max(0,Math.ceil(W-P.el)), left2=Math.max(0,Math.ceil(W*2-P.el)), cnt=P.ks.map(k=>{ const L=P.L.filter(s=>s.k===k); return [k,L.filter(s=>s.done).length,L.length]; });
 const Q=mepQL(), qn=Q.length, imp=Q.some(c=>c.pat<45)?1:0, key=cnt.map(c=>c[1]).join()+'|'+(P.ready?1:0)+'|'+left+'|'+left2+'|'+qn+imp;
 if(b._k===key) return; b._k=key;
 const clk=left>0?`<em class="mT"><i>${deEmo('⏰')}</i>Bonus ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}</em>`:left2>0?`<em class="mT half"><i>${deEmo('⏰')}</i>Demi-bonus ${Math.floor(left2/60)}:${String(left2%60).padStart(2,'0')}</em>`:`<em class="mT late">Plus de bonus</em>`;
 const qh=qn?`<em class="mQ${imp?' imp':''}" aria-label="${qn} client${qn>1?'s':''} attend${qn>1?'ent':''} dehors"><i>${deEmo('👥')}</i>${qn}</em>`:'';
 b.innerHTML=`<div class="mH"><b>${P.ready?'Tout est prêt !':'Mise en place'}</b>${P.ready?'<em class="mT ok">Ouvre vite !</em>':clk}${qh}</div><div class="mC">${cnt.map(([k,d,n])=>`<button data-mk="${k}" class="${d>=n?'ok':''}" aria-label="${MEP_K[k].n}"><i>${deEmo(MEP_K[k].i)}</i><span>${d>=n?'✓':d+'/'+n}</span></button>`).join('')}</div>`;
 b.classList.toggle('ready',!!P.ready); }
// la pancarte du bas : fermée pendant la mise en place, elle invite à ouvrir quand tout est prêt
function mepBtn(bo,o){ const P=mepCur(), d=dayOf(); bo.classList.remove('mepL','mepR'); if(o) return;
 if(d.night){ bo.lastChild.textContent='Matin'; return; }
 if(!P) return; const L=P.L.length, n=L-mepLeft(P).length;
 if(P.ready){ bo.classList.add('mepR'); bo.firstChild.firstChild.textContent='OUVRIR'; bo.lastChild.textContent='Ouvrir !'; }
 else { bo.classList.add('mepL'); bo.lastChild.textContent=n+'/'+L; } }

// ---------- la première fois, Odette explique ----------
function mepIntro(P){ queueModal(()=>({title:'La mise en place',html:`<div class="dlg"><div class="dlgA" style="width:64px;height:64px;border-color:${SAGA_WHO.o[1]}">${whoImg('o')}</div><div class="dlgT">${scT('« Un bistrot, {{N}}, ça ne s’ouvre pas comme une boîte de sardines. Chaque matin, on prépare tout avant de tourner la pancarte. Pas de mise en place, pas de clients ! »')}</div></div>
 <div class="mepCh">${P.ks.map(k=>`<span><i>${deEmo(MEP_K[k].i)}</i>${MEP_K[k].n}</span>`).join('')}</div>
 <p class="center sub">${mepD()<2?'Touche une bulle de chaque tâche dans la salle : toute la tâche est faite d’un coup. Tant que tout n’est pas fait, la porte reste fermée, et l’horloge tourne. Ouvre vite pour toucher le bonus de ponctualité.':'Touche les bulles dans la salle. Tant que tout n’est pas fait, la porte reste fermée, et l’horloge tourne. Ouvre vite pour toucher le bonus de ponctualité.'}</p><p class="center"><button class="b green" data-a="close">Au travail !</button></p>`})); }

// ---------- le bilan du soir ----------
function mepDayHTML(d){ const P=d.prep; if(!P||P.n!==d.n) return ''; const r=(l,v)=>`<div class="bl"><span>${l}</span><b>${v}</b></div>`;
 if(!P.opened) return r('Ouverture','pas ouvert aujourd’hui');
 const q=P.qIn?r('File du matin',(P.qOk||0)+' entré'+((P.qOk||0)>1?'s':'')+(P.qLost?' · '+P.qLost+' reparti'+(P.qLost>1?'s':'')+', fâché'+(P.qLost>1?'s':''):'')):'';
 return r('Ouverture',mepHour(P.om||0)+(P.bon?' · +'+fmt(P.bon)+' pièces':''))+q; }

// ---------- succès ----------
try{ ACH.push({k:'mep',c:'srv',i:'🧹',n:'Mise en place',d:'ouvertures préparées',t:[5,30,100,365],v:()=>aS('mep')},{k:'mepFast',c:'srv',i:'⏰',n:'Pile à l’heure',d:'ouvertures avec le bonus complet',t:[3,20,75,250],v:()=>aS('mepFast')});
 ACH_SEC.push({k:'s_dawn',i:'☀',n:'Lève-tôt',d:'Ouvrir moins de 20 secondes après le début de la mise en place',h:'Le premier café de la ville…'});
 for(const a of ACH.slice(-2)) ACHM[a.k]=a; ACHM.s_dawn=ACH_SEC[ACH_SEC.length-1]; }catch(e){ console.warn(e); }
// v0.99.8 : les demandes spéciales
try{ ACH.push({k:'bday',c:'inc',i:'🎂',n:'Joyeux anniversaire',d:'anniversaires fêtés',t:[3,15,50,150],v:()=>aS('bday')},{k:'alg',c:'inc',i:'🔔',n:'Bonne mémoire',d:'allergies signalées à la cuisine',t:[5,25,80,250],v:()=>aS('alg')});
 for(const a of ACH.slice(-2)) ACHM[a.k]=a; }catch(e){ console.warn(e); }
try{ INC_HUD.push('#mepBar'); }catch(e){}
