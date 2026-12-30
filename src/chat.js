/* =========================================================
   LE CHAT DU BISTROT (v0.99.84)
   Choix de Sally (30 décembre), après l'étude des jeux de bistrot : adopter le chat de la rue, lui donner un nom, le voir vivre dans
   la salle et le caresser. Tout est gratuit.
   - Au niveau 2, à partir du deuxième jour, le chat du muret vient s'asseoir devant la porte (chatVient). Le toucher ouvre la fenêtre
     d'adoption. Tant qu'il n'est pas adopté, il attend là.
   - state.chat={n:nom, r:pelage, c:collier, a:accessoire, j:dernier jour de caresse, k:jours de câlins}. Absent : pas encore adopté.
     Une ancienne partie s'ouvre comme avant, avec le chat devant la porte. Ne pas renommer les clés de CH_R, CH_C et CH_A.
   - Il ne gêne personne : il n'occupe aucune case, rend sa chaise dès qu'un client la prend, et n'entre pas en cuisine.
   - Première caresse du jour : 3 d'énergie, et un jour de câlins de plus (les accessoires en demandent 3, 7 et 14).
   - Près d'un client assis, il ronronne : ce client patiente un peu mieux (CH_PAT).
   ========================================================= */
// pelage : nom, robe, clair (museau, poitrail, pattes), foncé (rayures, bout de la queue), motif
const CH_R={roux:['Roux','#e58a2e','#fff3dc','#bd6416','raye'],noir:['Noir','#2f2f38','#f6f2ea','#202027','uni'],gris:['Gris','#929aa6','#f1f3f5','#666e7b','raye'],blanc:['Blanc','#f4eee2','#ffffff','#e3a765','tache'],siam:['Siamois','#e9d8bd','#f6ecda','#5b4133','siam']};
const CH_C={rouge:['Rouge','#d8433b'],bleu:['Bleu','#3a7fd0'],vert:['Vert','#3f9f6a'],violet:['Violet','#8a5cf0']};
const CH_A={rien:['Rien',0],noeud:['Nœud papillon',3],foulard:['Foulard',7],toque:['Petite toque',14]};
const CH_NOMS=['Moustache','Biscotte','Réglisse','Pistache','Caramel','Noisette','Brioche','Filou','Truffe','Gribouille'];
const CH_EN=3, CH_PAT=12, CH_VIT=.85;
const chOui=()=>!!(state&&state.chat&&state.chat.n), chEt=()=>state.chat||{};
const chCle=(T,k,d)=>Object.prototype.hasOwnProperty.call(T,k)?k:d;
const chR=()=>chCle(CH_R,chOui()?chEt().r:'roux','roux'), chC=()=>chCle(CH_C,chEt().c,'rouge'), chJ=()=>Math.max(0,chEt().k|0);
const chA=()=>{ const k=chCle(CH_A,chEt().a,'rien'); return chJ()>=CH_A[k][1]?k:'rien'; };
// il est venu devant la porte (ou il est déjà adopté)
const chatVient=()=>chOui()||!!(state&&state.tuto&&state.level>=2&&dayOf().n>=2);

// ---------- le dessin : quelques morceaux, une seule matière (la couleur voyage avec les sommets) ----------
let _chM=null; const chMat=()=>_chM||(_chM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}));
const chE=new THREE.Euler(), chQ=new THREE.Quaternion(), chM4=new THREE.Matrix4(), chCo=new THREE.Color();
function chP(g,col,p,r,s){ const o=g.clone(), n=o.attributes.position.count, a=new Float32Array(n*3); chCo.set(col); for(let i=0;i<n;i++){ a[i*3]=chCo.r; a[i*3+1]=chCo.g; a[i*3+2]=chCo.b; }
 for(const k of Object.keys(o.attributes)) if(!['position','normal','uv'].includes(k)) o.deleteAttribute(k); o.setAttribute('color',new THREE.BufferAttribute(a,3)); o.userData={};
 chM4.compose(new THREE.Vector3(...(p||[0,0,0])),chQ.setFromEuler(chE.set(...(r||[0,0,0]))),new THREE.Vector3(...(s||[1,1,1]))); o.applyMatrix4(chM4); return o; }
function chMesh(L){ const g=mergeGeometries(L,false); L.forEach(x=>x.dispose()); const m=new THREE.Mesh(g,chMat()); m.castShadow=m.receiveShadow=true; return m; }
function chCorps(R){ const [,c,w,d,mo]=R, H=Math.PI/2, L=[chP(CA(.078,.15),c,[0,0,0],[H,0,0],[1,1,1.04]),chP(SP(.06,14,10),w,[0,-.018,.115],0,[.92,1,.95])];
 if(mo==='raye') for(const z of [-.09,-.03,.03]) L.push(chP(TO(.0735,.008,Math.PI*.9),d,[0,.007,z],[0,0,Math.PI*.05],[1,1,1.6]));
 if(mo==='tache') L.push(chP(SP(.05,12,8),d,[.035,.043,-.05],0,[1,.75,1.3]),chP(SP(.035,12,8),d,[-.045,.04,.04],0,[1,.8,1.2]));
 return chMesh(L); }
function chTete(R,ferme){ const [,c,w,d,mo]=R, si=mo==='siam', or=si?d:mo==='tache'?d:c, L=[chP(SP(.086,20,14),c,[0,0,0],0,[1.08,.94,.95])];
 for(const s of [-1,1]){ L.push(chP(new THREE.ConeGeometry(.036,.075,4,1),or,[s*.055,.082,-.005],[0,Math.PI/4,-s*.28],[1,1,.62]),chP(new THREE.ConeGeometry(.021,.05,4,1),'#f3a9b5',[s*.054,.079,.0075],[.06,Math.PI/4,-s*.28],[1,1,.5]));
  L.push(chP(SP(.03,12,8),si?d:w,[s*.021,-.026,.07],0,[1,.8,.75]));
  if(ferme) L.push(chP(TO(.0165,.0042,Math.PI),'#2a1a12',[s*.038,.01,.0795],[-.1,s*.42,0],[1,.75,1]));
  else L.push(chP(SP(.0195,12,10),si?'#5aa9e6':'#8fbf4a',[s*.037,.013,.068],[0,s*.4,0],[1,1.12,.6]),chP(SP(.0135,10,8),'#1c130e',[s*.0385,.013,.0755],[0,s*.4,0],[.82,1.2,.6]),chP(SP(.005,8,6),'#ffffff',[s*.0385+.006,.0215,.0835]));
  for(const a of [-.12,.16]) L.push(chP(CY(.0016,.0016,.075,4),mo==='uni'?'#d9d5cc':'#fffaf0',[s*.072,-.022+a*.05,.07],[0,s*-.35,Math.PI/2+s*a])); }
 L.push(chP(SP(.011,10,8),'#d9707f',[0,-.009,.089],0,[1.25,.8,.8]));
 if(mo==='raye') for(const x of [-.024,0,.024]) L.push(chP(CA(.0055,.026),d,[x,.066,.046],[-.75,0,0]));
 if(si) L.push(chP(SP(.05,14,10),d,[0,-.006,.047],0,[1,.85,.75]));
 return chMesh(L); }
function chPatte(R,av){ const [,c,w,d,mo]=R; return chMesh([chP(CA(.0205,.07),mo==='siam'?d:c,[0,-.045,0]),chP(SP(.026,10,8),mo==='siam'?d:w,[0,-.092,.008],0,[1,.72,1.25]),...(av?[]:[chP(SP(.04,12,8),c,[0,-.008,.006],0,[.75,1.15,1.1])])]); }
// ce qu'il porte au cou et sur la tête
function chParure(col,a){ const L=[chP(TO(.062,.0095),col,[0,-.062,-.022],[Math.PI/2-.45,0,0]),chP(SP(.0155,12,10),'#f0c23c',[0,-.093,.043])];
 if(a==='noeud'){ for(const s of [-1,1]) L.push(chP(new THREE.ConeGeometry(.03,.055,10),col,[s*.031,-.083,.055],[0,0,s*Math.PI/2],[1,1,.6])); L.push(chP(SP(.014,10,8),shade(col,-.2),[0,-.083,.062])); }
 if(a==='foulard') L.push(chP(TO(.062,.02),col,[0,-.066,-.02],[Math.PI/2-.45,0,0],[1.05,1.05,.8]),chP(new THREE.ConeGeometry(.05,.085,3,1),col,[0,-.112,.05],[Math.PI-.25,0,0],[1.15,1,.3]),...[-.018,.018].map(x=>chP(SP(.006,8,6),'#ffffff',[x,-.098,.064])));
 if(a==='toque') L.push(chP(CY(.04,.037,.04,18),'#ffffff',[0,.1,-.008],[-.12,0,0]),...[0,1,2,3,4].map(i=>chP(SP(.028,12,8),'#ffffff',[Math.cos(i*1.257)*.026,.133,-.012+Math.sin(i*1.257)*.026])),chP(SP(.032,12,8),'#ffffff',[0,.146,-.013]));
 return chMesh(L); }

// ---------- ses attitudes : [corps y, z, bascule, tête y, z, penchée, pattes avant y, z, longueur, pattes arrière y, z, couchées, longueur, queue y, z, levée, enroulée] ----------
const CH_POSE={
 marche:[.168,0,0,.262,.17,.05, .135,.1,1, .135,-.095,0,1, .19,-.155,.75,.1],
 assis: [.158,-.035,-.88,.335,.055,.06, .2,.075,1.72, .036,-.075,1,.9, .036,-.15,1.57,.72],
 pain:  [.082,0,0,.165,.135,.1, .03,.12,.25, .03,-.07,.2,.2, .035,-.15,1.57,.85],
 dodo:  [.076,-.01,0,.082,.165,.24, .03,.1,.25, .03,-.07,.2,.2, .03,-.15,1.57,.95],
};
const CH={g:null,cle:'',on:false,st:'assis',t:3,x:0,z:0,y:0,rot:0,rv:0,P:CH_POSE.assis.slice(),L:[],cell:null,ch:null,saut:null,suite:null,refaire:true,pas:0,clin:3,cli:0,dehors:false,bulle:0,mi:9,c0:-9};
function chBatir(){ const k=chR()+'|'+(chOui()?chC()+'|'+chA():''); if(CH.g&&CH.cle===k) return; CH.cle=k; if(CH.g){ scene.remove(CH.g); CH.g.traverse(o=>{ if(o.isMesh) o.geometry.dispose(); }); }
 const R=CH_R[chR()], g=CH.g=new THREE.Group(); g.scale.setScalar(1.15); const pi=(m)=>{ const p=new THREE.Group(); p.add(m); g.add(p); return p; };
 CH.co=pi(chCorps(R)); CH.te=pi(CH.to=chTete(R,0)); CH.te.add(CH.tf=chTete(R,1)); CH.tf.visible=false; if(chOui()) CH.te.add(chParure(CH_C[chC()][1],chA()));
 CH.pa=[-1,1].map(s=>pi(chPatte(R,1))); CH.pr=[-1,1].map(s=>pi(chPatte(R,0)));
 CH.q=[]; let p=g; for(let i=0;i<5;i++){ const s=new THREE.Group(); s.position.y=i?.05:0; const d=R[4]==='siam'||i>3; s.add(chMesh([chP(CA(.0165-i*.0012,.045),d?R[3]:R[1],[0,.025,0])])); p.add(s); CH.q.push(s); p=s; }
 scene.add(g); }
function chPose(T){ const P=CH.P, st=CH.st, m=st==='marche'&&!CH.saut, ph=CH.pas, B=st==='dodo'?Math.sin(T*1.5):Math.sin(T*2.4)*.5; CH.g.position.set(CH.x,CH.y,CH.z); CH.g.rotation.y=CH.rot;
 CH.co.position.set(0,P[0]+(m?Math.abs(Math.sin(ph))*.006:0),P[1]); CH.co.rotation.x=P[2]; CH.co.scale.setScalar(1+B*.018);
 const ca=st==='calin'; CH.te.position.set(0,P[3]+(m?Math.sin(ph*2)*.004:0)+(ca?.008*Math.sin(T*9):0),P[4]); CH.te.rotation.set(P[5]-(ca?.3:0),st==='dodo'?.35:ca?Math.sin(T*2.6)*.3:Math.sin(T*.6)*(m?.12:.4),ca?Math.sin(T*2.6)*.28:st==='toilette'?.3:0);
 if(st==='toilette') CH.te.rotation.x=.45+Math.sin(T*8)*.13;
 [-1,1].forEach((s,i)=>{ const a=CH.pa[i], r=CH.pr[i], w=m?Math.sin(ph+(i?Math.PI:0))*.5:0; a.position.set(s*.043,P[6],P[7]); a.scale.set(1,P[8],1); a.rotation.x=w; r.position.set(s*(.045+.03*P[11]),P[9],P[10]); r.rotation.x=-w-P[11]*1.5; r.scale.set(1,P[12],1);
  if(st==='toilette'&&i){ a.rotation.x=-1.5+Math.sin(T*8)*.12; a.scale.y=1.1; a.position.y=P[6]+.02; } });
 const q=CH.q, dv=P[15]>1.3; q[0].position.set(0,P[13],P[14]); q[0].rotation.set(-P[15]-(dv?0:Math.sin(T*3)*.08),0,dv?0:Math.sin(T*2.2)*.15);
 for(let i=1;i<5;i++) q[i].rotation.set(dv?0:(ca?-.08:.3)*(i>2?1.5:1)*(m?.7:1),0,dv?P[16]*.75+(st==='dodo'?0:Math.sin(T*1.7-i)*.07):P[16]*Math.sin(T*2.2-i*.7)*2);
 const ferme=st==='dodo'||ca||st==='toilette'||CH.cli>0; CH.to.visible=!ferme; CH.tf.visible=ferme; }

// ---------- sa vie dans la salle ----------
const chLibre=(x,y)=>inRest(x,y)&&!blocked(x,y)&&!inKitchen(x,y);
function chPlace(x,y){ if(!chLibre(x,y)) [x,y]=nearestFree(x,y); CH.cell=[x,y]; CH.x=x+.5; CH.z=y+.5; CH.y=0; CH.ch=null; CH.saut=null; CH.L=[]; CH.suite=null; }
function chEtat(s,t){ CH.st=s; CH.t=t; }
function chVa(but,suite){ const [x,y]=CH.cell, p=bfs(x,y,(a,b)=>inRest(a,b)&&!blocked(a,b)&&but(a,b),false,'d'); if(!p||p.length>26||p.some(q=>q[1]>=S)) return false; if(!p.length){ CH.suite=null; suite(); return true; }
 CH.L=p.map(q=>[q[0]+.5+(q[2]||0),q[1]+.5+(q[3]||0),q[0],q[1]]); CH.suite=suite; chEtat('marche',30); return true; }
const chChaises=()=>{ if(mepCur()) return []; const T=takenSeats(); return state.furn.filter(f=>kindOf(f)==='chair'&&!T.has(f.id)&&!f.pull&&!duoMate(f)&&Math.abs(f.x-CH.cell[0])+Math.abs(f.y-CH.cell[1])<9); };
function chSaute(x,y,z,fin){ CH.saut={x0:CH.x,y0:CH.y,z0:CH.z,x,y,z,k:0,fin}; CH.rv=Math.atan2(x-CH.x,z-CH.z); chEtat('marche',9); }
function chMonte(f){ const o=fObjs.get(f.id); if(!o||takenSeats().has(f.id)||!state.furn.includes(f)) return chEtat('assis',3); const p=o.g.position; CH.ch=f;
 chSaute(p.x,seatTop({seat:f}),p.z,()=>{ const t=seatTable(f); if(t){ const r=Math.atan2(t.x-f.x,t.y-f.y)+Math.PI/2; CH.rv=Math.cos(r-cam.yaw)<0?r+Math.PI:r; }   /* de côté : le museau ni dans le dossier, ni sous la table */ chEtat('pain',rnd(4,7)); CH.dors=1; }); }
function chDescend(){ const f=CH.ch; CH.ch=null; if(!f) return; let [x,y]=CH.cell; if(!chLibre(x,y)) [x,y]=nearestFree(f.x,f.y); CH.cell=[x,y]; chSaute(x+.5,0,y+.5,()=>chEtat('assis',rnd(1.5,3))); }
// près d'un client assis : il s'assoit à ses pieds et ronronne
function chSalue(c){ if(c.dead||!c.sitting) return chEtat('assis',3); CH.rv=Math.atan2(c.fx+.5-CH.x,c.fy+.5-CH.z); chEtat('assis',rnd(5,8)); chCoeurs(c.fx+.5,1.05,c.fy+.5,3); if(typeof c.pat==='number') c.pat=Math.max(c.pat,Math.min(100,c.pat+CH_PAT)); c.hop=.3; }
function chSuite(){ if(CH.ch){ if(CH.dors){ CH.dors=0; chEtat('dodo',rnd(25,55)); } else chDescend(); return; }
 const r=Math.random(), n=dayOf().night;
 if(r<(n?.8:.4)){ const L=chChaises(); if(L.length){ const f=pick(L); if(chVa((a,b)=>Math.abs(a-f.x)+Math.abs(b-f.y)===1,()=>chMonte(f))) return; } }
 else if(r<.65&&isOpen()){ const L=custs.filter(c=>!c.dead&&c.sitting&&c.table&&['menu','order','wait','eat'].includes(c.st)&&Math.abs(c.fx-CH.x)+Math.abs(c.fy-CH.z)<9); if(L.length){ const c=pick(L), x=Math.round(c.fx), y=Math.round(c.fy); if(chVa((a,b)=>Math.max(Math.abs(a-x),Math.abs(b-y))===1,()=>chSalue(c))) return; } }
 else if(r<.75) return chEtat('toilette',rnd(4,7));
 else if(r<.83) return chEtat('pain',rnd(8,16));
 const L=[]; for(let i=0;i<30&&L.length<1;i++){ const x=ri(0,S-1), y=ri(0,S-1); if(chLibre(x,y)&&!isDoorC(x,y)&&Math.abs(x-CH.cell[0])+Math.abs(y-CH.cell[1])<8) L.push([x,y]); }
 if(L.length&&chVa((a,b)=>a===L[0][0]&&b===L[0][1],()=>chEtat(Math.random()<.3?'toilette':'assis',rnd(4,10)))) return;
 chEtat('assis',rnd(4,8)); }
function chCoeurs(x,y,z,n){ for(let i=0;i<n;i++) spawnPart(heartTex(),pick(['#ff5d8f','#ff8fb6','#e5487a']),x+rnd(-.12,.12),y+rnd(0,.1),z+rnd(-.08,.08),rnd(-.18,.18),rnd(.45,.8),rnd(-.1,.1),rnd(.9,1.4),.15,0,false); }
function chatTick(dt,T){ if(!state) return; const ici=chatVient(), L=life; if(L&&L.cat) L.cat.visible=!ici;
 const vu=ici&&!visit.on&&!cine&&mode!=='edit'&&mode!=='show'&&!VZ.on&&!showBak; CH.on=vu; if(!vu){ if(CH.g) CH.g.visible=false; CH.refaire=true; return; }
 chBatir(); CH.g.visible=true; dt=Math.min(dt,.1);
 if(!chOui()){ if(!CH.dehors||CH.refaire){ CH.dehors=true; CH.refaire=false; CH.ch=null; CH.saut=null; CH.L=[]; CH.x=DXO+2.1; CH.y=0; CH.z=S+.72; CH.rot=CH.rv=.15; chEtat('assis',1e9); CH.P=CH_POSE.assis.slice(); }
  CH.mi-=dt; if(CH.mi<=0){ CH.mi=rnd(14,26); if(mode==='play'&&!ui.panel) floatAt(CH.x-.5,CH.z-.5,'Miaou !','#c9772e'); } }
 else { if(CH.dehors||CH.refaire||!CH.cell){ const [x,y]=CH.dehors||!CH.cell?[OX(),S-2]:CH.cell; CH.dehors=false; CH.refaire=false; chPlace(x,y); CH.rot=CH.rv=0; chEtat('assis',3); }
  // la salle a changé sous ses pattes, ou un client prend sa chaise
  if(CH.ch){ const f=CH.ch, o=fObjs.get(f.id); if(!o||!state.furn.includes(f)) chPlace(f.x,f.y),chEtat('assis',3); else if((!CH.saut||CH.saut.y>0)&&(takenSeats().has(f.id)||mepCur())) chDescend(); }
  else if(!CH.saut&&!CH.L.length&&blocked(...CH.cell)) chPlace(...CH.cell);
  if(CH.saut){ const s=CH.saut; s.k=Math.min(1,s.k+dt/.42); const e=s.k*s.k*(3-2*s.k); CH.x=s.x0+(s.x-s.x0)*e; CH.z=s.z0+(s.z-s.z0)*e; CH.y=s.y0+(s.y-s.y0)*e+Math.sin(s.k*Math.PI)*.16; if(s.k>=1){ CH.saut=null; CH.y=s.y; s.fin(); } }
  else if(CH.st==='marche'){ const p=CH.L[0]; if(!p){ const f=CH.suite; CH.suite=null; if(f) f(); else chEtat('assis',3); }
   else { const dx=p[0]-CH.x, dz=p[1]-CH.z, d=Math.hypot(dx,dz), v=dt*CH_VIT; if(d<=v){ CH.x=p[0]; CH.z=p[1]; CH.cell=[p[2],p[3]]; CH.L.shift(); if(CH.L[0]&&blocked(CH.L[0][2],CH.L[0][3])&&CH.L[0][0]%1===.5&&CH.L[0][1]%1===.5){ CH.L=[]; CH.suite=null; chEtat('assis',2); } } else { CH.x+=dx/d*v; CH.z+=dz/d*v; CH.rv=Math.atan2(dx,dz); } CH.pas+=dt*13; } }
  else { CH.t-=dt; if(CH.st==='dodo'&&(CH.zz=(CH.zz||0)-dt)<=0){ CH.zz=rnd(5,8); if(mode==='play'&&!ui.panel) floatAt(CH.x-.5,CH.z-.9,'Zzz…','#8a7a9a'); }
   if(CH.t<=0){ if(CH.st==='calin'){ if(CH.ch){ CH.dors=1; chEtat('pain',rnd(3,5)); } else chEtat('assis',rnd(2,4)); } else chSuite(); } } }
 CH.rot=lerpAng(CH.rot,CH.rv,Math.min(1,dt*8)); CH.clin-=dt; if(CH.clin<=0){ CH.clin=rnd(2,5); CH.cli=.14; } CH.cli-=dt;
 const V=CH_POSE[CH.st]||CH_POSE.assis, k=1-Math.exp(-dt*(CH.saut||CH.st==='marche'?14:7)); for(let i=0;i<V.length;i++) CH.P[i]+=(V[i]-CH.P[i])*k; chPose(T); }
{ const f=lifeTick; lifeTick=function(dt,T){ f.apply(this,arguments); try{ chatTick(dt,T); }catch(e){ if(!CH.err){ CH.err=1; console.warn('chat',e); } } }; }

// ---------- le toucher (tap, src/render3d.js : après les clients, les tables et les trouvailles) ----------
function chatTouche(sx,sy){ if(mode!=='play'||!CH.on||tutS||!near(sx,sy,CH.x,CH.y+.2,CH.z,chOui()?27:34)) return false; if(!chOui()){ sfx('pop'); openPanel('chat'); return true; } chCaresse(); return true; }
function chRonron(){ if(!state.sound||!AC) return; try{ for(let i=0;i<9;i++) tone(i%2?74:86,i*.13,.15,'triangle',.09); if(Math.random()<.5){ tone(620,.05,.16,'sine',.035); tone(760,.16,.2,'sine',.03); } }catch(e){} }
function chCaresse(){ const now=performance.now()/1000; if(now-CH.c0<.7) return; CH.c0=now; if(!CH.saut){ CH.L=[]; CH.suite=null; if(!CH.ch){ CH.x=CH.cell[0]+.5; CH.z=CH.cell[1]+.5; } chEtat('calin',2.8); CH.rv=cam.yaw; }
 chCoeurs(CH.x,CH.y+.42,CH.z,5); chRonron(); vib([12,40,12]); const s=chEt(), n=dayOf().n;
 if(s.j===n){ floatAt(CH.x-.5,CH.z-.5,s.n+' : ronron…','#c9477a'); return; }
 s.j=n; s.k=chJ()+1; energyTick(); const e=Math.min(EN_MAX,state.en.v+CH_EN)-state.en.v; if(e>0) state.en.v+=e; floatAt(CH.x-.5,CH.z-.5,e>0?s.n+' : ronron… +'+e+' ⚡':s.n+' : ronron…','#c9477a'); hud(); save();
 const a=Object.keys(CH_A).find(k=>CH_A[k][1]===s.k&&s.k>0); if(a){ s.a=a; save(); rewardShow({chest:false,title:'Un cadeau pour le chat',sub:'Merci pour tous ces câlins. Il le porte déjà !',items:[{img:chUrl(chR(),chC(),a),n:CH_A[a][0],r:2}]}); } }
// la bulle au-dessus de lui tant qu'il attend devant la porte (updOverlay, src/render3d.js)
ICO_P.matou='<path d="M4.200 11 4.800 3.600 9.300 6.500h5.400l4.500-2.900.6 7.400c.7 5.300-2.900 9.400-7.800 9.400S3.500 16.300 4.200 11z" fill="#e58a2e" stroke="currentColor" stroke-width="1.300" stroke-linejoin="round"/><circle cx="9" cy="12" r="1.200" fill="#2a1a12"/><circle cx="15" cy="12" r="1.200" fill="#2a1a12"/><path d="M12 14.200v1.200M10 16.500c.8.8 1.600.6 2-.6.4 1.200 1.200 1.400 2 .6" fill="none" stroke="#2a1a12" stroke-width="1.200" stroke-linecap="round"/>'; ICO_OF['🐱']='matou';
ICO_P.des='<rect x="3.500" y="3.500" width="17" height="17" rx="4.500" fill="#fff" stroke="#8a4b20" stroke-width="1.800"/><g fill="#d8433b"><circle cx="8.200" cy="8.200" r="1.700"/><circle cx="15.800" cy="8.200" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8.200" cy="15.800" r="1.700"/><circle cx="15.800" cy="15.800" r="1.700"/></g>'; ICO_OF['🎲']='des';
function chatBulle(){ if(!CH.on||chOui()||mode!=='play'||tutS||rush||mepCur()||dayOf().night) return; const e=ovPut('chat',CH.x,.62,CH.z,'ob','<div class="bb"><span>🐱</span></div>'); if(e){ ovVar(e,'--p','100%'); ovVar(e,'--c','#e58a2e'); } }

// ---------- son portrait ----------
const chUrls={};
function chUrl(r,c,a){ const k=[r,c,a].join(); return chUrls[k]||(chUrls[k]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(chSvg(r,c,a))); }
function chSvg(r,co,a){ const [,c,w,d,mo]=CH_R[r], k=co?CH_C[co][1]:'', si=mo==='siam', o=si||mo==='tache'?d:c; let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="g" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#fdf3dd"/><stop offset="1" stop-color="#f3cf93"/></radialGradient></defs><rect width="200" height="200" fill="url(#g)"/>`;
 s+=`<path d="M48 204q0-52 52-52t52 52z" fill="${c}"/><path d="M76 204q0-40 24-40t24 40z" fill="${w}"/>`;
 for(const x of [-1,1]){ const X=v=>100+x*v; s+=`<path d="M${X(18)} 62L${X(60)} 22Q${X(70)} 58 ${X(62)} 96Z" fill="${o}"/><path d="M${X(34)} 60L${X(55)} 38Q${X(60)} 60 ${X(54)} 80Z" fill="#f6b3bf"/>`; }
 s+=`<path d="M36 106Q36 54 100 54T164 106Q164 162 100 162T36 106Z" fill="${c}"/>`;
 if(mo==='raye') s+=`<path d="M100 58v20M82 60l4 16M118 60l-4 16M42 98l18 4M41 114l18 0M158 98l-18 4M159 114l-18 0" stroke="${d}" stroke-width="7" stroke-linecap="round"/>`;
 if(mo==='tache') s+=`<path d="M112 56Q160 60 163 104Q136 108 122 90Q112 74 112 56Z" fill="${d}"/>`;
 if(si) s+=`<ellipse cx="100" cy="122" rx="44" ry="36" fill="${d}"/>`;
 s+=`<ellipse cx="84" cy="136" rx="19" ry="15" fill="${si?shade(d,.18):w}"/><ellipse cx="116" cy="136" rx="19" ry="15" fill="${si?shade(d,.18):w}"/>`;
 for(const x of [70,130]) s+=`<ellipse cx="${x}" cy="108" rx="13" ry="14" fill="${si?'#6bb6ee':'#a4cf5c'}"/><ellipse cx="${x}" cy="108" rx="7" ry="11.500" fill="#1c130e"/><circle cx="${x+4}" cy="103" r="3.600" fill="#fff"/>`;
 s+=`<path d="M91 121h18q0 8-9 10-9-2-9-10z" fill="#e07f8c"/><path d="M100 131v6M86 139q7 8 14 0q7 8 14 0" fill="none" stroke="${si?'#1c130e':'#4a2a1c'}" stroke-width="3.500" stroke-linecap="round"/><path d="M62 134l-34-5M62 141l-33 5M138 134l34-5M138 141l33 5" stroke="${mo==='uni'||si?'#fff8ea':'#8a6a4a'}" stroke-width="2.200" stroke-linecap="round" opacity=".85"/>`;
 if(k){ s+=`<path d="M56 158q44 24 88 0l3 13q-47 24-94 0z" fill="${k}"/>`; if(a==='foulard') s+=`<path d="M58 164q42 20 84 0l-42 36z" fill="${k}"/><circle cx="90" cy="180" r="3.500" fill="#fff"/><circle cx="110" cy="180" r="3.500" fill="#fff"/><circle cx="100" cy="190" r="3" fill="#fff"/>`; else if(a==='noeud') s+=`<path d="M100 178l-28-14v28zM100 178l28-14v28z" fill="${shade(k,.14)}" stroke="${shade(k,-.25)}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="100" cy="178" r="7" fill="${shade(k,-.2)}"/>`; else s+='<circle cx="100" cy="182" r="9.500" fill="#f2c53d" stroke="#b98a1c" stroke-width="2.500"/><path d="M93 183h14M100 184v6" stroke="#8a6412" stroke-width="2.500"/>'; }
 if(k&&a==='toque') s+='<path d="M74 62V42q-16-3-13-18 5-13 20-9 7-13 19-13t19 13q15-4 20 9 3 15-13 18v20q-26-8-52 0z" fill="#fff" stroke="#d9cdbb" stroke-width="3"/><path d="M74 50q26-8 52 0" fill="none" stroke="#d9cdbb" stroke-width="3"/>';
 return s+'</svg>'; }

// ---------- la fenêtre ----------
const chChoix=(T,cur,act,im)=>`<div class="chG">${Object.keys(T).map(k=>{ const f=act==='chacc'&&chJ()<T[k][1]; return `<button class="${k===cur?'on':''}${f?' lk':''}" data-a="${act}" data-v="${k}" aria-pressed="${k===cur}"${f?' disabled':''}>${im(k)}<span>${T[k][0]}</span>${f?`<small>${T[k][1]} jours</small>`:''}</button>`; }).join('')}</div>`;
const chImg=(r,c,a)=>`<img src="${chUrl(r,c,a)}" alt="">`;
function chNom(){ const i=document.getElementById('chNom'); return i?pfNet(i.value,12,/[<>&"'{}|\\\/]/g):''; }
PANELS.chat=()=>{ const champ=v=>`<label for="chNom">Son nom</label><div class="chN"><input type="text" id="chNom" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" translate="no" value="${mpEsc(v)}"><button class="b alt sm" data-a="chdes" aria-label="Un autre nom">🎲</button></div>`;
 if(!chatVient()) return {title:'Le chat',html:`<div class="chH">${chImg('roux')}<p>Un petit chat se promène sur le muret de la place. Il viendra peut-être te voir au niveau 2.</p></div>`};
 if(!chOui()){ const r=ui.chR||'roux'; return {title:'Un chat devant la porte',html:`<div class="chH">${chImg(r)}<p>« Ce petit chat attend devant la porte depuis ce matin. On lui fait une place ? »<b>Mamie Odette</b></p></div><h3>Son pelage</h3>${chChoix(CH_R,r,'chrob',k=>chImg(k))}<div class="chF">${champ(ui.chN||(ui.chN=pick(CH_NOMS)))}</div><p class="center"><button class="b green chB" data-a="chadopt">L’adopter</button></p>`}; }
 const j=chJ(), s=Object.values(CH_A).find(a=>a[1]>j), fait=chEt().j===dayOf().n;
 return {title:'Le chat du bistrot',html:`<div class="chH">${chImg(chR(),chC(),chA())}<div class="chF">${champ(chEt().n)}</div></div><p class="center"><button class="b green chB" data-a="chva">Aller le caresser</button></p><p class="sub center">${fait?'Câlin du jour : c’est fait. Il en redemande quand même !':'La première caresse du jour te rend 3 d’énergie.'}</p>
<div class="chJ"><div><b>Jours de câlins : ${j}</b>${s?`<span>Prochain cadeau : ${s[1]} jours</span>`:'<span>Il a tous ses cadeaux</span>'}</div><div class="acBar big"><i style="width:${s?Math.min(100,100*j/s[1]).toFixed(0):100}%;--tc:#e5487a"></i></div></div>
<h3>Son accessoire</h3>${chChoix(CH_A,chA(),'chacc',k=>chImg(chR(),chC(),k))}<h3>Son collier</h3>${chChoix(CH_C,chC(),'chcol',k=>`<i style="background:${CH_C[k][1]}"></i>`)}<h3>Son pelage</h3>${chChoix(CH_R,chR(),'chrob',k=>chImg(k))}`}; };
PICON.chat=['matou','#ffd9a0','#f0a04a','#b5641c']; ICONS.matou=ICO_P.matou; MORE.push(['chat','Le chat','matou','#ffd9a0','#f0a04a','#b5641c']);
function chGarde(){ const n=chNom(); if(!n) return; if(chOui()){ if(n!==chEt().n){ state.chat.n=n; save(); } } else ui.chN=n; }
const chRefait=()=>{ const m=$('#mc'), y=m.scrollTop; renderPanel(); m.scrollTop=y; };
ACT.chrob=k=>{ if(!CH_R[k]) return; chGarde(); if(chOui()){ state.chat.r=k; save(); } else ui.chR=k; sfx('pop'); chRefait(); };
ACT.chcol=k=>{ if(!chOui()||!CH_C[k]) return; chGarde(); state.chat.c=k; save(); sfx('pop'); chRefait(); };
ACT.chacc=k=>{ if(!chOui()||!CH_A[k]||chJ()<CH_A[k][1]) return; chGarde(); state.chat.a=k; save(); sfx('pop'); chRefait(); };
ACT.chdes=()=>{ const a=chNom(), n=pick(CH_NOMS.filter(x=>x!==a)), i=document.getElementById('chNom'); if(i) i.value=n; chGarde(); sfx('pop'); };
ACT.chadopt=()=>{ if(chOui()||!chatVient()) return; chGarde(); state.chat={n:ui.chN||pick(CH_NOMS),r:ui.chR||'roux',c:'rouge',a:'rien',j:0,k:0}; save(); closeModal(); sfx('level'); vib(25); CH.refaire=true; chatTick(0,performance.now()/1000); chCoeurs(CH.x,.5,CH.z,10); incPan=[CH.x,CH.z+.6]; toast('Bienvenue au bistrot ! Touche-le pour le caresser. Ses affaires sont dans Plus, Place et voisins.'); };
ACT.chva=()=>{ chGarde(); closeModal(); if(!CH.on) return; incPan=[CH.x,CH.z+.6]; setTimeout(()=>{ if(CH.on&&chOui()&&mode==='play'&&!ui.panel) chCaresse(); },450); };
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='chNom'){ const a=chEt().n; chGarde(); if(chOui()){ e.target.value=chEt().n; if(a!==chEt().n){ sfx('pop'); toast('Son nom est enregistré'); } } } });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target&&e.target.id==='chNom'){ e.preventDefault(); e.target.blur(); } });
{ const f=closeModal; closeModal=function(){ if(ui.panel==='chat') chGarde(); return f.apply(this,arguments); }; }
// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function chInit(vieux){ if(state.ct84) return ''; state.ct84=1; return vieux?'<div class="row"><div class="emo">🐱</div><div class="info"><div class="t">Un chat devant la porte</div><div class="sub">Le chat de la place voudrait vivre au bistrot. Touche-le pour l’adopter et lui donner un nom : il dormira sur tes chaises et aimera les caresses.</div></div></div>':''; }
