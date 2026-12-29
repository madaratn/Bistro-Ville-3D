/* =========================================================
   LES GENS DE LA RUE CONTOURNENT LES OBSTACLES (v0.99.50)
   Retour d'un joueur : « ils marchent à travers la fontaine ». Dehors, chacun allait en ligne droite d'un point à l'autre : les flâneurs
   de la place passaient un cinquième de leur temps dans la fontaine, un banc ou un étal.
   La ville dresse maintenant la carte de ce qui gêne le passage (tout ce qui est posé entre la cheville et la taille), une fois, quand
   elle se construit. Un trajet dégagé reste une ligne droite ; sinon, le passant cherche le plus court chemin autour.
   ========================================================= */
const RUE={g:null,b:null,sup:{},s:'',w:0,h:0,x0:-24,z0:0,p:.2,r:.2,G:null,F:null,V:null,n:0};
function rueCarte(){ const L=life; RUE.g=null; if(!L) return; const P=RUE.p, R=RUE.r, X0=RUE.x0, Z0=RUE.z0=S+.45, W=RUE.w=Math.ceil((S+56)/P), H=RUE.h=Math.ceil(17.5/P), X1=X0+W*P, Z1=Z0+H*P, B=new Uint8Array(W*H); let G=B;
 // ce qui bouge n'est pas un obstacle : on ne note que le décor
 const mob=new Set([L.dog,L.cat,L.bal,L.flockG,L.water,L.sec,L.flag,L.bike,L.mill].filter(Boolean)); for(const k of ['birds','ducks','hens','boules','cloth','cows','hor']) for(const o of L[k]||[]) if(o&&o.isObject3D) mob.add(o);
 const inv=new THREE.Matrix4(), v=new THREE.Vector3(), b=new THREE.Box3(); cityRoot.updateMatrixWorld(true);
 const note=o=>{ if(mob.has(o)) return; if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!(o.material&&o.material.transparent&&o.material.depthWrite===false)){ const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox(); const l=g.boundingBox; b.copy(l).applyMatrix4(o.matrixWorld);
   if(b.max.y>.17&&b.min.y<.95&&b.max.x>X0&&b.min.x<X1&&b.max.z>Z0&&b.min.z<Z1){ const e=o.matrixWorld.elements, sx=Math.hypot(e[0],e[1],e[2]), sy=Math.hypot(e[4],e[5],e[6]), sz=Math.hypot(e[8],e[9],e[10]), droit=Math.abs(e[5])>.97*sy, rond=/Cylinder|Sphere|Cone|Capsule|Lathe/.test(g.type);
    const cx=(l.max.x+l.min.x)/2, cz=(l.max.z+l.min.z)/2, hx=(l.max.x-l.min.x)/2*sx, hz=(l.max.z-l.min.z)/2*sz, bx=(b.max.x+b.min.x)/2, bz=(b.max.z+b.min.z)/2, kx=(b.max.x-b.min.x)/2, kz=(b.max.z-b.min.z)/2; if(droit) inv.copy(o.matrixWorld).invert();
    for(let j=Math.max(0,Math.floor((b.min.z-R-Z0)/P)), j1=Math.min(H-1,Math.floor((b.max.z+R-Z0)/P));j<=j1;j++) for(let i=Math.max(0,Math.floor((b.min.x-R-X0)/P)), i1=Math.min(W-1,Math.floor((b.max.x+R-X0)/P));i<=i1;i++){ if(G[j*W+i]) continue; const x=X0+(i+.5)*P, z=Z0+(j+.5)*P; let dx, dz, mx=hx, mz=hz;
     if(droit){ v.set(x,(b.max.y+b.min.y)/2,z).applyMatrix4(inv); dx=Math.abs(v.x-cx)*sx; dz=Math.abs(v.z-cz)*sz; } else { dx=Math.abs(x-bx); dz=Math.abs(z-bz); mx=kx; mz=kz; }
     if(droit&&rond?(dx/(mx+R))**2+(dz/(mz+R))**2<=1:Math.hypot(Math.max(0,dx-mx),Math.max(0,dz-mz))<=R) G[j*W+i]=1; } } }
  for(const k of o.children) note(k); };
 // ce que les projets du quartier ajoutent (manège, jeux, statue) ne gêne qu'une fois construit
 const P3={manege:[L.gCar],jeux:L.gPlay||[],statue:[L.gStatue],kiosque:[L.gKios],lanternes:[L.gLant]}; for(const k in P3) for(const o of P3[k]) if(o) mob.add(o);
 for(const o of cityRoot.children) note(o); RUE.b=B; RUE.sup={}; for(const k in P3){ G=new Uint8Array(W*H); for(const o of P3[k]) if(o){ mob.delete(o); note(o); } const N=[]; G.forEach((v,i)=>{ if(v) N.push(i); }); RUE.sup[k]=N; } RUE.G=new Float32Array(W*H); RUE.F=new Int32Array(W*H); RUE.V=new Uint32Array(W*H); RUE.n=0; rueProjets(true); }
function rueProjets(neuf){ if(!RUE.b) return; const s=Object.keys(RUE.sup).filter(k=>projHas(k)).join(); if(!neuf&&s===RUE.s) return; RUE.s=s; const G=RUE.b.slice(); for(const k of s?s.split(','):[]) for(const i of RUE.sup[k]) G[i]=1; RUE.g=G; }
const rueI=x=>Math.floor((x-RUE.x0)/RUE.p), rueJ=z=>Math.floor((z-RUE.z0)/RUE.p), rueLibre=(i,j)=>i<0||j<0||i>=RUE.w||j>=RUE.h||!RUE.g[j*RUE.w+i];
function rueVoit(x0,z0,x1,z1){ const d=Math.hypot(x1-x0,z1-z0), n=Math.ceil(d/(RUE.p*.45)); for(let k=0;k<=n;k++){ const t=n?k/n:0; if(!rueLibre(rueI(x0+(x1-x0)*t),rueJ(z0+(z1-z0)*t))) return false; } return true; }
// la case libre la plus proche (un point visé au milieu d'un étal devient un point juste devant)
function rueProche(i,j){ if(rueLibre(i,j)) return [i,j]; for(let r=1;r<14;r++){ let m=null, md=1e9; for(let a=-r;a<=r;a++) for(const [x,y] of [[i+a,j-r],[i+a,j+r],[i-r,j+a],[i+r,j+a]]){ if(x<0||y<0||x>=RUE.w||y>=RUE.h||!rueLibre(x,y)) continue; const d=Math.hypot(x-i,y-j); if(d<md){ md=d; m=[x,y]; } } if(m) return m; } return null; }
// le chemin de (x0,z0) à (x1,z1) : la liste des points où tourner, le dernier étant l'arrivée ; null si la ligne droite convient
function rueChemin(x0,z0,x1,z1){ if(!RUE.g) return null; const W=RUE.w, H=RUE.h, P=RUE.p, dans=(x,z)=>x>RUE.x0&&z>RUE.z0-.9&&x<RUE.x0+W*P&&z<RUE.z0+H*P; if(!dans(x0,z0)||!dans(x1,z1)||rueVoit(x0,z0,x1,z1)) return null;
 const cl=(v,m)=>Math.max(0,Math.min(m-1,v)), A=rueProche(cl(rueI(x0),W),cl(rueJ(z0),H)), B=rueProche(cl(rueI(x1),W),cl(rueJ(z1),H)); if(!A||!B) return null; const but=B[1]*W+B[0], dep=A[1]*W+A[0], G=RUE.G, F=RUE.F, V=RUE.V, n=(RUE.n+=2), tas=[], cle=[];      // V : n-1 ouvert, n fermé
 const mis=(c,k)=>{ let i=tas.length; tas.push(c); cle.push(k); while(i>0){ const p=(i-1)>>1; if(cle[p]<=k) break; tas[i]=tas[p]; cle[i]=cle[p]; i=p; } tas[i]=c; cle[i]=k; };
 const pris=()=>{ const c=tas[0], x=tas.pop(), k=cle.pop(), m=tas.length; if(m){ let i=0; for(;;){ let f=2*i+1; if(f>=m) break; if(f+1<m&&cle[f+1]<cle[f]) f++; if(cle[f]>=k) break; tas[i]=tas[f]; cle[i]=cle[f]; i=f; } tas[i]=x; cle[i]=k; } return c; };
 const reste=c=>{ const dx=Math.abs(c%W-B[0]), dy=Math.abs((c/W|0)-B[1]); return Math.max(dx,dy)+.4142*Math.min(dx,dy); }; G[dep]=0; F[dep]=-1; V[dep]=n-1; mis(dep,reste(dep)); let ok=false, vus=0;
 while(tas.length&&vus++<9000){ const c=pris(); if(V[c]===n) continue; V[c]=n; if(c===but){ ok=true; break; } const x=c%W, y=c/W|0;
  for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const i=x+dx, j=y+dy; if(i<0||j<0||i>=W||j>=H||!rueLibre(i,j)||(dx&&dy&&(!rueLibre(x+dx,y)||!rueLibre(x,y+dy)))) continue; const q=j*W+i; if(V[q]===n) continue; const g=G[c]+(dx&&dy?1.4142:1); if(V[q]===n-1&&g>=G[q]) continue; G[q]=g; F[q]=c; V[q]=n-1; mis(q,g+reste(q)); } }
 if(!ok) return null; const L=[]; for(let c=but;c>=0;c=F[c]) L.push([RUE.x0+(c%W+.5)*P,RUE.z0+((c/W|0)+.5)*P]); L.reverse();
 // on tend le fil : seuls restent les points où il faut tourner
 const vise=rueLibre(rueI(x1),rueJ(z1)); if(vise) L[L.length-1]=[x1,z1]; const R=[]; let i=0; if(rueLibre(rueI(x0),rueJ(z0))) L[0]=[x0,z0]; else R.push(L[0]);
 while(i<L.length-1){ let j=Math.min(L.length-1,i+40); while(j>i+1&&!rueVoit(L[i][0],L[i][1],L[j][0],L[j][1])) j--; R.push(L[j]); i=j; } if(!R.length) R.push(L[L.length-1]); return R; }      // (déjà au plus près d'un point occupé : on s'arrête là)
// un nouveau trajet dehors : on y ajoute les détours. Les défilés gardent leur alignement.
function rueTour(a){ const p=a.path; a._rp=p; if(!RUE.g||a.par||!p.length) return; let x=a.fx+.5, z=a.fy+.5; const N=[]; let neuf=false; for(const q of p){ const qx=q[0]+(q[2]||0)+.5, qz=q[1]+(q[3]||0)+.5, L=rueChemin(x,z,qx,qz); if(L&&L.length){ neuf=true; for(const r of L) N.push([r[0]-.5,r[1]-.5,0,0]); x=L[L.length-1][0]; z=L[L.length-1][1]; } else { N.push(q); x=qx; z=qz; } } if(neuf) a.path=a._rp=N; }
{ const f=buildCity; buildCity=function(root){ const r=f.apply(this,arguments); if(root===cityRoot) try{ rueCarte(); }catch(e){ console.warn('rue',e); RUE.g=null; } return r; }; }
{ const f=lifeProjVis; lifeProjVis=function(){ const r=f.apply(this,arguments); try{ rueProjets(); }catch(e){} return r; }; }
{ const f=lifeTick; lifeTick=function(){ for(const a of lifeA) if(a.path&&a.path.length&&a.path!==a._rp) rueTour(a); for(const a of evA) if(a.path&&a.path.length&&a.path!==a._rp&&a.fy>S-.2) rueTour(a); return f.apply(this,arguments); }; }
{ const f=walkerStep; walkerStep=function(w){ const t=w.route&&w.route[0]; if(t&&!t.vu&&!w.sit&&!(w.wait>0)){ t.vu=1; const L=rueChemin(w.fx+.5,w.fy+.5,t[0],t[1]); if(L&&L.length){ for(const r of L) r.vu=1; w.route.splice(0,1,...L); } } return f.apply(this,arguments); }; }
