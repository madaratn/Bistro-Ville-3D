/* =========================================================
   LE JARDIN À GAUCHE DU RESTO (v0.99.72)
   Demande de Sally : « mets le jardin à gauche du resto », « comme ça on peut planter directement depuis là-bas et récupérer aussi ».
   Le potager n'existait que dans une fenêtre. Ses parcelles sont maintenant dehors, le long du mur de gauche. Ce sont les mêmes
   (state.garden) : ce qui poussait déjà y est. Toucher une parcelle vide ouvre le choix des graines, une parcelle mûre se récolte.
   Chaque parcelle n'est refaite que lorsqu'elle change d'étape (terre, pousse, plant, mûre).
   ========================================================= */
const JD={root:null,P:[],k:[],t:0,vite:-1}, JD_C=3, JD_X=-2.6, JD_Z=.75, JD_P=1.15;
const jdXZ=i=>[JD_X-(i%JD_C)*JD_P,JD_Z+Math.floor(i/JD_C)*JD_P];
const jdPart=p=>{ const I=p&&ING[p.k]; return I&&I.g?clamp((Date.now()-p.at)/1000/I.g.t,0,1):0; };
const jdEtape=i=>{ const G=state.garden||[], p=G[i]; if(i>=G.length) return i===G.length&&i<maxPlots()?'plus':''; if(!p||!ING[p.k]) return 'vide'; const r=jdPart(p); return p.k+':'+(r>=1?3:r>=.5?2:r>=.15?1:0); };
const jdVu=()=>!cine&&!visit.on&&!MP.vis&&mode!=='show';
// la clôture, l'allée et la pancarte à la carotte
function jdCadre(){ const g=new THREE.Group(), bois=M('#b98a5a',{roughness:.9}), fonce=M('#8a5a36',{roughness:.9}), x1=JD_X+.75, x0=JD_X-(JD_C-1)*JD_P-.75, z0=JD_Z-.75, z1=JD_Z+3*JD_P+.75;
 g.add(mesh(RB(x1-x0,.03,z1-z0,.01),M('#d8bd8a',{roughness:1}),(x0+x1)/2,.012,(z0+z1)/2,false));
 const pieu=(x,z)=>g.add(mesh(RB(.09,.46,.09,.02),fonce,x,.23,z)), long=(xa,za,xb,zb)=>{ for(const y of [.18,.34]) g.add(mesh(new THREE.BoxGeometry(Math.abs(xb-xa)||.035,.05,Math.abs(zb-za)||.035),bois,(xa+xb)/2,y,(za+zb)/2)); };
 for(let k=0;k<=4;k++){ const z=z0+(z1-z0)*k/4; pieu(x0,z); if(k<4) pieu(x0+(x1-x0)*k/4,z0); } pieu(x1,z0); pieu(x1,z1); pieu(x0+1.1,z1); pieu(x1-1.1,z1);
 long(x0,z0,x1,z0); long(x0,z0,x0,z1); long(x0,z1,x0+1.1,z1); long(x1-1.1,z1,x1,z1);
 const s=new THREE.Group(); s.add(mesh(CY(.035,.035,.95,8),fonce,0,.47,0)); s.add(mesh(RB(.56,.42,.05,.03),bois,0,.95,.02)); const c=new THREE.Group(); ING_BUILD.carotte(c); c.scale.setScalar(2); c.rotation.x=.5; c.position.set(-.02,.88,.08); s.add(c); s.position.set(x0+1.1,0,z1+.02); s.rotation.y=.45; g.add(s);
 return g; }
// des feuillages simples, dans le ton du jeu
function jdFeuilles(g,x,z,h,n,c){ for(let i=0;i<n;i++){ const a=i*2.4+x*7, l=mesh(IC(.07,0),leafM(c||(i%2?'#5fae48':'#7cc45e')),x+Math.cos(a)*h*.28,.17+h*(.45+.4*(i%3)/2),z+Math.sin(a)*h*.28); l.scale.set(1+h,.6+h*1.3,1+h); l.rotation.y=a; g.add(l); } }
function jdPlante(g,k,et){ const pos=[[-.24,-.2],[.24,-.2],[-.24,.2],[.24,.2]], ING3=(x,y,z,s,r)=>{ const f=ING_BUILD[k]; if(!f) return; const q=new THREE.Group(); f(q); q.scale.setScalar(s); q.position.set(x,y,z); q.rotation.y=r||0; g.add(q); };
 if(et===0){ for(const [x,z] of pos) jdFeuilles(g,x,z,.08,2,'#9ad872'); return; }
 const ku=et===1?.55:1, mur=et===3;
 if(k==='ble'){ const m=M(mur?'#e8bf4a':'#9cc65a',{roughness:.9}); for(let i=0;i<16;i++){ const x=-.33+(i%4)*.22, z=-.3+Math.floor(i/4)*.2, h=.42*ku; g.add(mesh(CY(.01,.013,h,5),m,x,.16+h/2,z)); if(et>1){ const e=mesh(SP(.034,8,6),m,x,.2+h,z); e.scale.set(1,2.3,1); g.add(e); } } return; }
 if(k==='pomme'||k==='citron'){ const h=.55*ku; g.add(mesh(CY(.035,.05,h,8),M('#7a5234'),0,.16+h/2,0)); for(const [x,y,z,r] of [[0,.2,0,.27],[-.16,.06,.08,.19],[.16,.08,-.05,.2]]) g.add(mesh(IC(r*ku,1),leafM(k==='pomme'?'#5aa648':'#6fb84a'),x*ku,.16+h+y*ku,z*ku)); if(mur) for(let i=0;i<6;i++){ const a=i*1.05+.3; ING3(Math.cos(a)*.27,h+.13+(i%3)*.12,Math.sin(a)*.27,1.25,a); } return; }
 if(k==='tomate'||k==='piment'){ for(const [x,z] of pos){ g.add(mesh(CY(.012,.012,.6*ku,5),M('#b98a5a'),x,.16+.3*ku,z)); jdFeuilles(g,x,z,.3*ku,5); if(mur){ ING3(x+.09,.25,z+.09,1.35,x*9); ING3(x-.04,.42,z+.11,1.2,z*9); } } return; }
 if(k==='champi'){ for(const [x,z] of pos) ING3(x,.15,z,mur?2.3:et===2?1.4:.8,x*8); return; }
 if(k==='laitue'||k==='basilic'){ for(const [x,z] of pos) ING3(x,.15,z,(mur?2.5:et===2?1.8:1.1)*(k==='basilic'?1.05:1),x*8+z); return; }
 for(const [x,z] of pos){ jdFeuilles(g,x,z,.24*ku,5); if(mur) ING3(x+.03,.17,z+.12,k==='carotte'?1.7:1.6,x*5); } }      // carotte, oignon, pomme de terre, fraise
function jdParcelle(i,et){ const g=new THREE.Group(), [x,z]=jdXZ(i); g.position.set(x,0,z);
 if(et==='plus'){ const b=M('#e9cfa8'), v=M('#3fae62'); g.add(mesh(RB(.92,.05,.86,.02),M('#c9ad7c',{roughness:1}),0,.03,0,false)); g.add(mesh(CY(.03,.03,.4,6),M('#8a5a36'),0,.2,0)); g.add(mesh(RB(.36,.32,.05,.03),b,0,.46,.01)); g.add(mesh(RB(.2,.05,.03,.01),v,0,.46,.05,false)); g.add(mesh(RB(.05,.2,.03,.01),v,0,.46,.05,false)); g.children.slice(1).forEach(o=>{ o.position.applyAxisAngle(new THREE.Vector3(0,1,0),.6); o.rotation.y=.6; }); return g; }
 g.add(mesh(RB(.98,.16,.92,.03),M('#a8713f',{roughness:.9}),0,.08,0)); g.add(mesh(RB(.88,.05,.82,.02),M(et==='vide'?'#7a5238':'#65432d',{roughness:1}),0,.145,0,false));
 for(const s of [-.24,0,.24]) g.add(mesh(RB(.82,.035,.1,.015),M('#8a5f42',{roughness:1}),0,.17,s,false));
 if(et!=='vide'){ const [k,n]=et.split(':'); jdPlante(g,k,+n); } return g; }
function jdMaj(){ if(!JD.root){ JD.root=new THREE.Group(); const c=jdCadre(); JD.root.add(c); scene.add(JD.root); if(SD.on) sdBloc(c,null); }
 for(let i=0;i<12;i++){ const et=jdEtape(i); if(JD.k[i]===et) continue; JD.k[i]=et; if(JD.P[i]){ JD.root.remove(JD.P[i]); JD.P[i]=null; } if(!et) continue;
  const g=JD.P[i]=jdParcelle(i,et); g.traverse(o=>{ if(o.isMesh) o.receiveShadow=true; }); JD.root.add(g); if(SD.on) sdBloc(g,null); } }
function jdTick(dt){ if(!state||warming) return; const vu=jdVu(); if(JD.root) JD.root.visible=vu; if(!vu) return; JD.t-=dt; if(JD.t<=0||JD.root===null){ JD.t=.5; jdMaj();
  // une parcelle mûre scintille de temps en temps : on la repère sans rien ouvrir
  if(mode==='play'&&!ui.panel) (state.garden||[]).forEach((p,i)=>{ if(p&&jdPart(p)>=1&&Math.random()<.35){ const [x,z]=jdXZ(i); spawnPart(STAR,'#ffe27a',x+rnd(-.35,.35),rnd(.4,.75),z+rnd(-.3,.3),0,.25,0,.9,.17,0,true); } }); } }
{ const f=syncAgents; syncAgents=function(dt){ try{ jdTick(dt||0); }catch(e){ if(!JD.err){ JD.err=1; console.warn('jardin',e); } } return f.apply(this,arguments); }; }

// ---------- le doigt ----------
// la parcelle sous le doigt ; le mur de gauche la cache : ce qu'on touche derrière lui ne compte pas
function jdSous(sx,sy){ const p=groundAt(sx,sy); if(!p) return -1; let i=-1;
 for(let n=0;n<12;n++){ if(!jdEtape(n)) continue; const [x,z]=jdXZ(n); if(Math.abs(p.x-x)<JD_P/2&&Math.abs(p.z-z)<JD_P/2) i=n; }
 if(i<0) return -1; const o=ray.ray.origin, d=ray.ray.direction, t=-o.x/d.x; if(o.x>0&&t>0){ const y=o.y+d.y*t, z=o.z+d.z*t; if(y<WH&&z>0&&z<S) return -1; } return i; }
function jdTouche(i){ const et=jdEtape(i), p=state.garden[i], [x,z]=jdXZ(i); if(!et) return;
 if(et==='plus'||et==='vide'){ openPanel('garden','potager'); if(ui.panel!=='garden') return; if(et==='vide'){ ui.plot=i; JD.vite=i; renderPanel(); } sfx('pop'); return; }
 const I=ING[p.k], r=jdPart(p); if(r<1){ sfx('pop'); toast(I.n+' : encore '+fmtT(I.g.t*(1-r))); return; }
 ACT.harvest(i); JD.t=0; floatAt(x-.5,z-.5,'+'+I.g.y+' '+I.e,'#2f9e63'); for(let k=0;k<8;k++) spawnPart(STAR,k%2?'#ffe27a':'#9ad872',x,.5,z,rnd(-.8,.8),rnd(.6,1.5),rnd(-.8,.8),.8,.18,1.5,true); hud(); save(); }
{ const f=lifeTap; lifeTap=function(sx,sy){ if(mode==='play'&&!picked&&jdVu()&&JD.root){ const i=jdSous(sx,sy); if(i>=0){ jdTouche(i); return true; } } return f.apply(this,arguments); }; }
// la graine choisie depuis le jardin : la fenêtre se ferme, on la voit pousser
{ const f=ACT.seed; ACT.seed=function(k){ const i=ui.plot; f.apply(this,arguments); if(ui.plot===null){ JD.t=0; if(JD.vite===i) closeModal(); JD.vite=-1; } }; }
{ const f=closeModal; closeModal=function(){ JD.vite=-1; return f.apply(this,arguments); }; }
