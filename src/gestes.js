/* =========================================================
   LES GESTES (v0.99.52) — le squelette au travail
   ---------------------------------------------------------
   Avant, un geste était une suite d'angles d'épaule : les mains passaient à côté des objets et les pieds glissaient. Ici, un geste dit
   où vont les mains et les pieds, et le squelette s'arrange pour y arriver (coude, genou, épaule, dos) :
     1. gsPose()  décide : la marche, la tenue, le geste du moment (D = ce qu'on demande au corps) ;
     2. des ressorts y mènent en douceur (gsR) : un geste démarre, dépasse un peu, se pose ;
     3. gsCorps() pose le bassin, le dos, les épaules, puis les bras et les jambes (gsDeux : deux os, une cible).
   Toutes les positions sont dans le repère du personnage : x vers sa gauche, y vers le haut, z devant lui, sol à 0, épaules à 0,49.
   Un nouveau geste = une ligne dans gsTravail, gsAssis ou GS_PETITS.
   ========================================================= */
const GS={max:1.3,V:THREE.Vector3,Q:THREE.Quaternion};
const gsV=()=>new THREE.Vector3(), gsQ=()=>new THREE.Quaternion(), GSX=new THREE.Vector3(1,0,0);
const gsLis=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const gsBosse=(a,b,c,d,x)=>gsLis(a,b,x)*(1-gsLis(c,d,x));      // monte de a à b, tient, redescend de c à d
const gsFrac=x=>x-Math.floor(x);

// ---------- deux os, une cible : où plier le coude ou le genou ----------
const _gd=gsV(), _gp=gsV(), _gx=gsV(), _gy=gsV(), _gz=gsV(), _gM=gsV(), _gE=gsV(), _gm4=new THREE.Matrix4();
function gsBase(q,X,Y){ _gz.crossVectors(X,Y).normalize(); _gm4.makeBasis(X,Y,_gz); return q.setFromRotationMatrix(_gm4); }
// H épaule ou hanche, E cible, a et b longueurs, P côté où pointe l'articulation, sg = 1 genou, -1 coude. Rend l'allongement.
function gsDeux(H,E,a,b,P,sg,mx,q1,q2){ _gd.subVectors(E,H); let L=_gd.length()||1e-4; _gd.multiplyScalar(1/L); const lim=(a+b)*.998; let st=1; if(L>lim){ st=Math.min(mx,L/lim); L=Math.min(L,lim*st); a*=st; b*=st; } else if(L<Math.abs(a-b)+.035) L=Math.abs(a-b)+.035;
 _gp.copy(P).addScaledVector(_gd,-P.dot(_gd)); if(_gp.lengthSq()<1e-6) _gp.set(0,0,sg).addScaledVector(_gd,-sg*_gd.z); _gp.normalize();
 const c=clamp((a*a+L*L-b*b)/(2*a*L),-1,1), s=Math.sqrt(1-c*c); _gM.copy(H).addScaledVector(_gd,a*c).addScaledVector(_gp,a*s); _gE.copy(H).addScaledVector(_gd,L);
 _gx.crossVectors(_gp,_gd).multiplyScalar(sg).normalize(); _gy.subVectors(H,_gM).normalize(); gsBase(q1,_gx,_gy); _gy.subVectors(_gM,_gE).normalize(); gsBase(q2,_gx,_gy); return st; }

// ---------- les ressorts ----------
// r = [position, vitesse] ; w = vivacité, z = amortissement (moins de 1 : dépasse un peu avant de se poser)
function gsR(r,t,w,z,dt){ if(dt>.2){ r[0]=t; r[1]=0; return t; } const n=Math.max(1,Math.ceil(dt*w/.4)), h=dt/n; for(let i=0;i<n;i++){ r[1]+=(w*w*(t-r[0])-2*z*w*r[1])*h; r[0]+=r[1]*h; } return r[0]; }
const gsMain=()=>({w:0,on:0,lk:0,x:[0,0],y:[0,0],z:[0,0],q:gsQ(),pos:gsV(),pol:gsV(),cu:.4,dq:0});
function gsEtat(o){ return o.gs||(o.gs={R:gsMain(),L:gsMain(),lean:[0,0],tw:[0,0],rl:[0,0],bx:[0,0],by:[0,0],bz:[0,0],sh:[0,0],acc:0,v0:0,ry0:null,om:0,tour:0,app:Math.random()<.5?-1:1,apT:rnd(1,5),ap:[0,0],pg:null,pgT:rnd(1.5,6),pgu:0,ob:{k:null,t:0,x:[0,0],y:[0,0],z:[0,0],rx:0,rz:0},pit:0,yaw:0,rol:0,nez:0}); }

// ---------- ce qu'on demande au corps ----------
const D_=()=>({on:0,x:0,y:0,z:0,F:[0,0,0],N:[0,0,0],cu:.4,dur:0,px:0,py:0,pz:0,mx:1.3});
const GSD={R:D_(),L:D_(),lean:0,tw:0,rl:0,bx:0,by:0,bz:0,sh:0,pit:null,yaw:null,rol:0,outil:null,outil2:null,serv:false,ob:null,pied:0,talon:0,vif:0};
function gsVide(D){ D.R.on=D.L.on=0; D.lean=D.tw=D.rl=D.bx=D.by=D.bz=D.sh=0; D.pit=D.yaw=null; D.rol=0; D.outil=D.outil2=D.ob=null; D.serv=false; D.pied=D.talon=D.vif=D.bal=0; D.R.cu=D.L.cu=.45; return D; }
// une main va là : F = où pointent les doigts, N = où regarde la paume, cu = doigts (0 tendus, 1 serrés), dur = tenir l'objet sans le lâcher
const GSF={dev:[0,0,1],bas:[0,-1,0],haut:[0,1,0],plat:[0,-.25,1],pince:[0,-.75,.65]};
function gsVa(m,s,x,y,z,F,N,cu,dur,p){ m.on=1; m.x=x*s; m.y=y; m.z=z; m.F[0]=F[0]*s; m.F[1]=F[1]; m.F[2]=F[2]; m.N[0]=N[0]*s; m.N[1]=N[1]; m.N[2]=N[2]; m.cu=cu===undefined?.4:cu; m.dur=dur||0; m.px=(p?p[0]:.55)*s; m.py=p?p[1]:-.8; m.pz=p?p[2]:-.45; m.mx=GS.max; }
// gR et gL parlent la même langue : x est compté vers l'extérieur du corps, pour l'une comme pour l'autre ; N=[-1,0,0] : la paume regarde vers l'intérieur
const gR=(...a)=>gsVa(GSD.R,-1,...a), gL=(...a)=>gsVa(GSD.L,1,...a);
const IN=[-1,0,0], BAS=[0,-1,0], HAUT=[0,1,0], DEV=[0,0,1], VERS=[0,0,-1];

// ---------- les objets tenus dans une main ----------
// repère de la main : les doigts pointent vers -y, la paume regarde vers +x (main droite), le pouce est en +z
const GSO={
 spatule(s){ const g=new THREE.Group(), b=M('#8a5730'), i=M('#c9ced6',{metalness:.7,roughness:.3}); g.add(mesh(CY(.0085,.0085,.12,7),b,0,-.075,0,false),mesh(CY(.005,.005,.05,6),i,0,-.155,0,false),mesh(new THREE.BoxGeometry(.008,.055,.05),i,0,-.2,0,false)); g.position.set(.012*s,0,.012); return g; },
 chiffon(s){ const g=new THREE.Group(), a=M('#f4f1ea',{roughness:.95}), b=M('#d8483a',{roughness:.95}); const c=mesh(SP(1,12,8),a,0,0,0,false); c.scale.set(.014,.058,.062); g.add(c); for(const y of [-.024,.024]){ const l=mesh(SP(1,10,6),b,0,y,0,false); l.scale.set(.0152,.007,.056); g.add(l); } g.position.set(.026*s,-.04,.004); return g; },
 eponge(s){ const g=new THREE.Group(); g.add(mesh(RB(.022,.055,.07,.008),M('#ffd23f',{roughness:.95}),0,0,0,false),mesh(RB(.01,.056,.071,.004),M('#3f9b57',{roughness:1}),.013*s,0,0,false)); g.position.set(.03*s,-.04,.004); return g; },
 assiette(s){ const g=new THREE.Group(), p=mesh(CY(.095,.07,.014,22).clone().rotateZ(Math.PI/2),M(vsCoul('#ffffff'),{roughness:.22}),0,0,0,false); if(s>0) p.rotation.y=Math.PI; g.add(p); const r=mesh(TO(.078,.005),M(vsCoul('#5b8fc4',1),{roughness:.3}),-.008*s*-1,0,0,false); r.rotation.y=Math.PI/2; g.add(r); g.position.set(.034*s,-.055,.0); return g; },
 verre(s){ const g=new THREE.Group(); g.add(mesh(CY(.024,.02,.075,14).clone().rotateX(Math.PI/2),M('#e8f4fb',{transparent:true,opacity:.45,roughness:.05}),0,0,0,false),mesh(CY(.0205,.0185,.048,12).clone().rotateX(Math.PI/2),M('#e8a13a',{roughness:.2}),0,0,-.01,false)); g.position.set(.026*s,-.045,.012); return g; },
 shaker(s){ const g=new THREE.Group(), i=M('#d7dce2',{metalness:.85,roughness:.18}); g.add(mesh(CY(.036,.043,.13,14).clone().rotateX(Math.PI/2),i,0,0,.0,false),mesh(CY(.022,.036,.045,14).clone().rotateX(Math.PI/2),M('#c3c9d0',{metalness:.85,roughness:.2}),0,0,.085,false),mesh(SP(.016,10,8),i,0,0,.112,false)); g.position.set(.048*s,-.045,-.01); return g; },
 papier(s){ const g=new THREE.Group(), p=mesh(SP(.034,7,5),M('#fbf6ea',{roughness:.95,flatShading:true}),0,0,0,false); p.scale.set(1,.8,1.1); g.add(p); g.position.set(.022*s,-.055,.006); return g; },
 carnet(s){ const g=new THREE.Group(); g.add(mesh(RB(.01,.17,.13,.004),M('#8a5730'),0,0,0,false),mesh(new THREE.BoxGeometry(.004,.15,.112),M('#fffdf6',{roughness:.9}),.006*s,.003,0,false),mesh(RB(.012,.022,.05,.004),M('#c9ced6',{metalness:.7,roughness:.3}),.006*s,.078,0,false)); for(let i=0;i<4;i++) g.add(mesh(new THREE.BoxGeometry(.001,.006,.08-(i%2)*.02),M('#8d93a3'),.0085*s,.04-i*.027,0,false)); g.position.set(.02*s,-.085,.012); return g; },
 stylo(s){ const g=new THREE.Group(); g.add(mesh(CY(.0055,.0055,.085,7),M('#b8323a',{roughness:.3}),0,-.075,0,false),mesh(CY(.0055,.001,.014,7),M('#22252b'),0,-.124,0,false)); g.position.set(.014*s,0,.012); return g; },
 carte(s){ const g=new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(.004,.05,.075),M('#2f6fb0',{roughness:.3}),0,0,0,false),mesh(new THREE.BoxGeometry(.0045,.008,.0755),M('#ffd98a',{roughness:.3}),0,.014,0,false)); g.position.set(.014*s,-.075,.004); return g; }
};
function gsSoude(g,k){ try{ if(SD.on) sdBloc(g,'tenu|'+k); }catch(e){ console.warn('gestes',k,e); } return g; }
function gsOutil(o,nom,k,os,s){ const T=o.gsT||(o.gsT={}), id=k+(nom||''), c=o[k]; if(c&&c.gsId===id){ c.visible=true; return; } if(c){ c.visible=false; o[k]=null; } if(!nom) return; let g=T[id]; if(!g){ g=T[id]=gsSoude(GSO[nom](s),nom+(s>0?'R':'L')+(nom==='assiette'?vsCle():'')); g.gsId=id; os.add(g); } g.visible=true; o[k]=g; }
// la serviette du serveur, posée sur l'avant-bras gauche
function gsServ(o,on){ if(!on){ if(o.serv) o.serv.visible=false; return; } if(!o.serv){ const g=new THREE.Group(), a=M('#ffffff',{roughness:.95}), b=M('#c8423a',{roughness:.95}); g.add(mesh(RB(.082,.07,.014,.006),a,0,0,.036,false),mesh(RB(.014,.07,.1,.006),a,.036,0,-.006,false),mesh(RB(.014,.07,.1,.006),a,-.036,0,-.006,false)); for(const x of [-.0365,.0365]) g.add(mesh(RB(.0152,.071,.01,.003),b,x,0,-.045,false)); g.position.set(0,-.045,0); o.B.foreL.add(g); o.serv=gsSoude(g,'serv'); } o.serv.visible=true; }

// ---------- la marche ----------
// cadence : combien le cycle avance pour cette vitesse (un cycle = deux pas). Le pied posé recule exactement comme le sol : il ne glisse pas.
const gsAp=v=>.6-.17*gsLis(.6,2.3,v);                                   // part du cycle où le pied est au sol : on marche, puis on trottine
const gsEnj=v=>.075+.07*gsLis(.15,1.3,v);                              // demi-longueur d'un appui
const gsCycle=(v,sc)=>2*gsEnj(v)/gsAp(v)*sc;                            // distance parcourue par cycle
const _gf={y:0,z:0,p:0,o:0};
function gsPied(ph,v,mv,tour){ const be=gsAp(v), A=gsEnj(v); let z,p=0,y=0,or=0;
 if(ph<be){ const u=ph/be; z=A*(1-2*u); const tl=1-gsLis(0,.2,u), pt=gsLis(.58,1,u); p=-.36*tl+.85*pt*pt; }
 else { const u=(ph-be)/(1-be), e=u*u*(3-2*u); z=-A+2*A*(e*.85+u*.15); const lev=1-gsLis(0,.5,u); p=.85*lev*lev-.36*gsLis(.45,.95,u); y=Math.sin(u*Math.PI)*(.03+.022*gsLis(.8,2,v)); }
 y+=p>0?Math.sin(p)*.052:Math.sin(-p)*.026; z+=p>0?(1-Math.cos(p))*.05:0; or=-Math.max(0,p)*.85;
 const tr=ph>be?Math.sin((ph-be)/(1-be)*Math.PI)*.034*tour:0;
 _gf.z=z*mv; _gf.y=y*mv+tr*(1-mv)+(ph>be?.05*mv*(1-mv):0); _gf.p=p*mv; _gf.o=or*mv; return _gf; }

// ---------- les petits gestes de quelqu'un qui attend ----------
// u avance de 0 à 1 ; d = durée en secondes
const GS_PETITS={
 montre:{d:2.6,f(D,u,T){ const e=gsBosse(0,.2,.78,1,u); if(e<.05) return; gL(-.02,.47,.175,[-1,.05,.25],BAS,.7,0,[.7,-.6,.1]); D.pit=.36*e; D.yaw=.16*e; D.lean=.03; if(u>.3&&u<.62) gR(.03,.505,.2,[-.75,-.35,.4],[0,-1,-.2],.8); }},
 menton:{d:3.6,f(D,u,T){ if(u<.04||u>.95) return; gR(.055,.575,.178,[-.35,.9,-.15],[-.3,.2,-.9],.75,0,[.5,-.9,.1]); gL(-.015,.395,.165,[-1,.1,.2],VERS,.5,0,[.75,-.6,.0]); D.rol=-.1; D.pit=-.04; D.yaw=Math.sin(u*7)*.22; D.lean=.03; }},
 hanche:{d:5,f(D,u,T){ gR(.178,.31,.035,[-.35,-.75,.5],IN,.35,0,[1,.05,-.45]); D.bx=.014; D.rl=-.03; }},
 hanches:{d:4.6,f(D,u,T){ gR(.178,.31,.035,[-.35,-.75,.5],IN,.35,0,[1,.05,-.45]); gL(.178,.31,.035,[-.35,-.75,.5],IN,.35,0,[1,.05,-.45]); D.sh=.004; D.lean=-.03; D.yaw=Math.sin(u*6.3)*.3; }},
 talons:{d:2.2,f(D,u,T){ const e=gsBosse(0,.1,.85,1,u); D.talon=e*Math.max(0,Math.sin(u*Math.PI*4-.5)); D.sh=.004*D.talon; }},
 etire:{d:2.8,f(D,u,T){ const e=gsBosse(.05,.4,.7,.95,u); if(e<.04){ D.lean=.05; return; } gR(.24,.52+.13*e,-.01,[.5,.85,-.1],DEV,.75,0,[1,.1,-.5]); gL(.2,.5+.17*e,.0,[.25,.95,-.1],DEV,.75,0,[1,.1,-.5]); D.lean=-.13*e; D.sh=.02*e; D.pit=-.2*e; D.rol=.09*Math.sin(u*9)*e; D.talon=.35*e; }},
 nuque:{d:2.4,f(D,u,T){ if(u<.06||u>.9) return; gL(.115,.6,-.03,[-.7,.55,-.45],[-.5,0,-.85],.45,0,[1,.25,-.3]); D.pit=.12; D.rol=.12+Math.sin(u*26)*.02; D.tw=.06; }},
 col:{d:2.4,f(D,u,T){ if(u<.05||u>.93) return; const q=Math.sin(u*22)*.007; gR(.035+q,.535,.115,[-.5,.75,-.3],VERS,.75,0,[1,-.5,.1]); gL(.035-q,.535,.115,[-.5,.75,-.3],VERS,.75,0,[1,-.5,.1]); D.pit=-.13; D.sh=.004; }},
 souffle:{d:2.4,f(D,u,T){ const e=gsBosse(.02,.4,.45,.8,u); D.sh=.02*e; D.lean=-.05*e+.05*gsBosse(.45,.7,.75,1,u); D.pit=-.1*e+.08*gsBosse(.5,.7,.75,1,u); }},
 lisse:{d:2.2,f(D,u,T){ if(u<.05||u>.93) return; const g=gsFrac(u*2.2), y=.42-.13*g; gR(.075,y,.155,[-.15,-1,.1],VERS,.15); gL(.075,y,.155,[-.15,-1,.1],VERS,.15); D.pit=.3; D.lean=.04; }},
 essuie:{d:3.4,f(D,u,T){ if(u<.03||u>.96) return; const a=T*7; gL(.03,.4,.17,[-.75,-.1,.6],HAUT,.6,0,[.8,-.7,0]); gR(-.0+Math.cos(a)*.03,.425+Math.sin(a)*.012,.185+Math.sin(a)*.02,[-.5,-.35,.75],BAS,.7,0,[.8,-.5,-.1]); D.outil='chiffon'; D.pit=.26; }}
};
const GS_QUI={waiter:['col','talons','lisse','montre','souffle','essuie'],chef:['essuie','hanches','nuque','etire','souffle','lisse'],barman:['essuie','col','hanches','talons'],cleaner:['etire','hanches','nuque','souffle'],client:['montre','hanche','menton','talons','nuque','souffle'],rue:['hanche','menton','montre','etire','souffle']};
function gsPetit(a,o,G,D,dt,T,liste,rythme){
 if(!G.pg){ G.pgT-=dt; if(G.pgT>0) return; const L=liste.filter(k=>k!==G.pgd); G.pg=G.pgd=L[Math.floor(Math.random()*L.length)]||liste[0]; G.pgu=0; }
 const p=GS_PETITS[G.pg]; G.pgu+=dt/p.d; if(G.pgu>=1){ G.pg=null; G.pgT=rnd(2.2,6)*(rythme||1); return; } p.f(D,G.pgu,T,a,o); }

// ---------- où sont les choses : du monde au repère du personnage ----------
const _gw=gsV(), _go=gsV();
function gsDans(o,v){ const r=o.root, dx=v.x-r.position.x, dz=v.z-r.position.z, c=Math.cos(r.rotation.y), s=Math.sin(r.rotation.y), k=1/r.scale.x; v.set((dx*c-dz*s)*k,(v.y-r.position.y)*k,(dx*s+dz*c)*k/(r.scale.z/r.scale.x)); return v; }
const gsHaut=(o,h)=>(h-o.root.position.y)/o.root.scale.x;                // une hauteur de la salle, vue par lui
// un point d'un ustensile du fourneau ou du plan de travail (prise = [objet, x, y, z]), s'il est à portée de main
function gsPrise(o,p){ if(!p) return null; p[0].updateWorldMatrix(true,false); _gw.set(p[1],p[2],p[3]).applyMatrix4(p[0].matrixWorld); gsDans(o,_gw); if(_gw.z<-.12||_gw.z>.5||Math.abs(_gw.x)>.4||_gw.y>.95) return null; if(_gw.z<.05) _gw.z=.05; return _gw; }
// le meuble où il travaille, tourné vers lui (src/render3d.js : plan de travail et fourneau)
function gsPoste(a,o,st){ const f=st&&fObjs.get(st.id); if(!f) return null; const g=f.g; g.userData.loin=Math.hypot(o.root.position.x-g.position.x,o.root.position.z-g.position.z); g.userData.cap=Math.atan2(o.root.position.x-g.position.x,o.root.position.z-g.position.z)-g.rotation.y; return g; }

// ---------- le travail ----------
function gsTravail(a,o,G,D,dt,T,C){ const job=a.job, id=a.id||0, s=job&&job.s; let d;
 const poste=C.stK&&(s==='work'||s==='wash'||s==='mix'||s==='tosink')?gsPoste(a,o,job.st||job.sink):null, ud=poste&&poste.userData;
 if(a.pkN>0){ const q=T*9.5; gR(.17,.44+Math.sin(q)*.05,.2,[0,.05,1],HAUT,.25); gL(.17,.44-Math.sin(q)*.05,.2,[0,.05,1],HAUT,.25); D.by=-.008+Math.abs(Math.sin(q*.5))*.012; D.pit=-.24; D.yaw=Math.sin(q*.5)*.12; return true; }
 if(a.carry||a.tub||a.tab) return false;                               // (les mains sont prises : gsPorte)
 if(!C.still) return false;
 if(s==='work'){
  const pr=ud&&gsPrise(o,ud.pR), k=job.T?1-job.t/job.T:gsFrac(T*.2);
  if(C.stK==='stove'){ d=C.pot=!!(ud&&ud.geste==='louche'); D.lean=.2; D.pit=.3; D.bx=.008*Math.sin(T*1.6+id);
   if(d){ if(pr){ gR(-pr.x,pr.y,pr.z,[-.35,-.6,.7],IN,.95,1); D.R.mx=1.45; D.tw=Math.cos(T*3.2)*.05; } else gR(.06+Math.cos(T*3.2)*.05,.56,.24+Math.sin(T*3.2)*.04,[0,-.6,.8],IN,.95);
    gL(.17,gsHaut(o,.68),.2,[-.55,-.1,.8],IN,.35); const g=gsFrac(T*.13+id*.37); if(g>.8){ D.pit=.36; D.lean=.26; } return true; }
   const u=ud&&ud.saute||0; const pl=ud&&gsPrise(o,ud.pL); if(pl){ gL(pl.x,pl.y,pl.z,[-.1,-.35,.95],BAS,1,1); D.L.mx=1.4; } else gL(.1,.55,.24,[0,-.3,1],BAS,1);
   if(u>0){ gR(.17,.5,.16,[-.1,-.2,1],IN,.9); D.by=-.018*Math.sin(Math.min(1,u*2.2)*Math.PI)+.012*Math.sin(clamp(u*2-.6,0,1)*Math.PI); D.lean=.12; D.pit=.3-.42*Math.sin(u*Math.PI); D.sh=.012*Math.sin(u*Math.PI); D.vif=1; }
   else { const c=T*4.4+id; gR(.03+Math.cos(c)*.045,gsHaut(o,.735)+Math.max(0,Math.sin(c))*.012,.23+Math.sin(c)*.025,[-.12,-.8,.6],IN,.9); D.tw=-.03+Math.cos(c)*.03; } D.outil='spatule'; return true; }
  if(C.stK==='oven'){ const inn=k<.17, out=k>.8; D.pit=.2; if(inn||out){ const q=inn?gsLis(0,.17,k):1-gsLis(.84,1,k); const h=pr?pr.y:gsHaut(o,.5), z=pr?Math.min(.3,pr.z):.27-.07*(1-q); gR(.055,h,z,[-.1,-.15,1],IN,1,pr?1:0); gL(.05,h,z-.055,[-.1,-.15,1],IN,1); D.lean=.16+.2*q; D.by=-.022*q; D.pit=.22; return true; }
   const g=gsFrac(T*.16+id*.31); if(g<.5){ gR(.178,.31,.035,[-.35,-.75,.5],IN,.35,0,[1,.05,-.45]); gL(.178,.31,.035,[-.35,-.75,.5],IN,.35,0,[1,.05,-.45]); D.lean=.02; D.pit=.12; } else { const e=gsBosse(.5,.62,.86,.99,g); D.lean=.05+.36*e; D.by=-.045*e; D.pit=.12+.02*e; gL(.12,.33,.13,[-.2,-.8,.5],VERS,.3); gR(.12,.33,.13,[-.2,-.8,.5],VERS,.3); } return true; }
  // plan de travail : la main suit l'ustensile, l'autre tient ce qu'on coupe
  const y=gsHaut(o,.625), ge=ud&&ud.geste; D.lean=.17; D.pit=.27;
  if(ge==='rouleau'){ const pl=gsPrise(o,ud.pL), lx=pl?pl.x:.13, ly=pl?pl.y:y, lz=pl?pl.z:.25, p2=gsPrise(o,ud.pR); if(p2) gR(-p2.x,p2.y+.012,p2.z,[-.15,-.25,1],BAS,.75,1); else gR(.13,y,.25,[0,-.2,1],BAS,.75); gL(lx,ly+.012,lz,[-.15,-.25,1],BAS,.75,pl?1:0); D.lean=.22+((p2?p2.z:.25)-.25)*1.1; D.bz=((p2?p2.z:.25)-.25)*.12; return true; }
  if(ge==='fouet'){ if(pr) gR(-pr.x,pr.y,pr.z,[-.2,-.75,.6],IN,1,1); else gR(.05+Math.cos(T*13)*.02,y+.06,.24+Math.sin(T*13)*.02,[0,-.7,.7],IN,1); const pl=gsPrise(o,ud&&ud.pL); if(pl) gL(pl.x,pl.y,pl.z,[-.55,-.35,.75],IN,.4,1); D.tw=Math.cos(T*13)*.012; D.sh=.004; return true; }
  if(ge==='pincee'){ const q=T*8; if(pr) gR(-pr.x+Math.cos(q)*.012,Math.min(.72,pr.y),pr.z+Math.sin(q)*.012,[-.2,-1,.25],[-.2,0,-1],.8); else gR(.05+Math.cos(q)*.012,y+.12,.26,[-.2,-1,.25],[-.2,0,-1],.8); gL(.12,y,.2,[-.3,-.3,.9],BAS,.3); D.pit=.36; return true; }
  if(ge==='roulette'&&pr){ gR(-pr.x,pr.y,pr.z,[-.1,-.7,.7],IN,1,1); D.R.mx=1.4; gL(.12,y,.2,[-.3,-.3,.9],BAS,.3); D.lean=.2+(pr.z-.28)*.7; return true; }
  if(pr) gR(-pr.x,pr.y,pr.z,[-.12,-.3,.95],[-.8,-.6,0],1,1); else { const c=gsFrac(T*2.6); gR(.06,y+.035*(1-gsLis(0,.3,c)+gsLis(.5,1,c)),.25,[-.1,-.3,.95],[-.8,-.6,0],1); }
  const pl=gsPrise(o,ud&&ud.pL); if(pl) gL(pl.x,pl.y,pl.z,[-.6,-.55,.6],BAS,.75,1); else gL(.05,y,.25,[-.6,-.55,.6],BAS,.75); D.L.mx=1.4; return true; }
 if(s==='wash'){ // on frotte l'assiette, on la passe sous l'eau, on recommence
  const y=gsHaut(o,.67), c=gsFrac(T*.34+id*.21), r=gsBosse(.66,.76,.9,.98,c), q=T*13; D.lean=.17+.1*r; D.pit=.28;
  gL(.05-.02*r,y+.01-.035*r,.215+.075*r,[-.45,.1,.85],[-.55,.75,.1],.55,0,[.8,-.7,-.1]); D.outil2='assiette';
  gR(-.015+Math.cos(q)*.032*(1-r)+.09*r,y+.055+Math.sin(q)*.018*(1-r),.235+Math.sin(q)*.018*(1-r),[-.55,-.25,.7],[.35,-.9,0],.55,0,[.8,-.4,-.1]); D.outil='eponge'; D.tw=Math.cos(q)*.02*(1-r); D.rol=.05*r; return true; }
 if(s==='mix'){ // shaker : deux mains, près de l'épaule, par rafales
  const c=gsFrac(T*.42+id*.13), e=gsBosse(.04,.12,.8,.9,c), q=T*24; const w=Math.sin(q)*.034*e; D.outil='shaker'; D.vif=1;
  gR(.12-w*.3,.525+w,.165+w*.6,[-.55,.15,.8],IN,.8,0,[.9,-.5,0]); gL(-.045+w*.3,.545+w,.17+w*.6,[-.7,.2,.65],IN,.7,0,[1,-.4,0]); D.tw=.12*e; D.rol=.06*e; D.pit=.02; D.yaw=-.12; D.bx=Math.sin(q*.5)*.004*e; D.sh=.006*e; return true; }
 if(s==='trash'&&job.ph!=='bin'&&a.arr>0){ // il se baisse, ramasse, se relève
  const e=gsBosse(0,.3,.5,.72,a.arr); D.by=-.075*e; D.lean=.78*e; D.bz=-.03*e; D.pit=.1; gR(.05,.42-.33*e,.17+.06*e,[-.1,-1,.35],VERS,a.arr>.34?.95:.15); gL(.14,.32-.07*e,.13,[-.1,-.8,.6],VERS,.35); if(a.arr>.36) D.outil='papier'; return true; }
 if(s==='trash'&&job.ph==='bin'){ const u=a.arr||0; if(u<.45) D.outil='papier'; const e=gsBosse(0,.35,.55,.8,u); gR(.05,.45+.04*e,.17+.1*e,[-.1,-.35+.0*e,1],BAS,u<.42?.95:.05); D.lean=.12*e; D.pit=.22; return true; }
 if(a.wipe){ // grands ronds sur la table, l'autre main en appui
  const y=gsHaut(o,.424), q=T*5.2, bx=Math.sin(q*.5)*.1; gR(.02-bx+Math.cos(q)*.045,y,.27+Math.sin(q)*.045,[-.2-bx,-.12,1],BAS,.12); D.R.mx=1.5; gL(.16,y+.005,.2,[-.15,-.2,1],BAS,.1); D.L.mx=1.4; D.outil='chiffon'; D.lean=.46; D.by=-.03; D.tw=bx*1.3; D.pit=.22; return true; }
 if(a.wave>0){ if(job&&job.svc==='greet'){ // bonjour : la main levée qui salue, et un petit signe de tête
   const q=T*11; gR(.235+Math.sin(q)*.022,.625,.07,[.12+Math.sin(q)*.32,1,.05],DEV,.02,0,[.9,-.8,.1]); D.R.mx=1.2; D.rol=-.09; D.lean=.05+.05*Math.sin(clamp(a.wave,0,1)*Math.PI); D.pit=.06; D.sh=.006; }
  else { const e=Math.sin(clamp(a.wave/.8,0,1)*Math.PI); gR(.21,.40,.15,[.45,-.05,.85],HAUT,.05,0,[.6,-.9,-.3]); gL(.0,.4,.155,[-1,0,.2],VERS,.4,0,[.8,-.7,0]); D.lean=.2*e; D.pit=.12*e; D.tw=-.16*e; } return true; }      // « après vous »
 if(job&&job.svc==='lead'&&a.arr>0){ gR(.23,.42,.17,[.35,-.1,.95],HAUT,.05,0,[.6,-.9,-.3]); D.tw=-.18; D.lean=.08; D.yaw=.3; return true; }      // « voici votre table »
 if(a.arr>0){ gR(.075,.44,.24,GSF.plat,IN,.35); gL(.075,.44,.24,GSF.plat,IN,.35); D.lean=.18; D.pit=.2; return true; }
 return false; }

// ---------- ce qu'on porte ----------
// L'objet a sa propre place, menée par un ressort ; les mains le tiennent où il est.
function gsPorte(a,o,G,D,dt,T,C){ const sq=C.sq, W=G.ob, k=a.carry?'tray':a.tub&&!a.wipe?'tub':a.tab===1?'tab':a.tab===2?'tpe':a.st==='menu'&&a.sitting&&C.k>.6?'menuB':null; let x=0,y=.42,z=.26,rx=0,rz=0,two=true;
 if(!k){ W.k=null; return false; }
 if(W.k!==k){ const fin=!W.k; W.k=k; W.t=0; if(fin||!W.x){ const y0=k==='menuB'?.34:.45; W.x=[0,0]; W.y=[y0,0]; W.z=[.29,0]; } W.rx=k==='tab'||k==='tpe'?.4:0; W.rz=0; } W.t+=dt;
 const pose=a.arr>0&&!a.moving;                                          // il pose ce qu'il porte
 if(k==='tray'){ // à deux mains pour prendre et poser ; entre les deux, le plateau monte sur la main droite, à hauteur d'épaule
  if(pose){ y=.43; z=.285; D.lean+=.24; D.pit=.26; } else if(W.t<.38&&!C.mv2){ y=.44; z=.25; D.lean+=.08; }
  else { two=false; x=-.175; y=.505+Math.sin((o.wph||0)*2)*.004*C.mv; z=.17; D.rl+=.035; D.sh+=.004; }
  if(sq>0){ x*=1-sq; y+=(.95-y)*sq; z+=(.03-z)*sq; two=two||sq>.4; D.sh+=.03*sq; } }
 else if(k==='tub'){ y=.375; z=.255; D.lean+=-.05; D.by+=-.004; if(pose){ y=.42; z=.29; D.lean+=.22; D.pit=.26; } if(sq>0){ y+=(.95-y)*sq; z+=(.04-z)*sq; D.sh+=.03*sq; } }
 else if(k==='tab'){ x=.03; y=.44; z=.215; rx=.75; two=false; }
 else if(k==='tpe'){ x=-.02; y=.43; z=.25; rx=.6; two=false; }
 else { x=0; y=.435; z=.205; rx=1.02; }
 const w=k==='tray'||k==='tub'?13:16; gsR(W.x,x,w,.82,dt); gsR(W.y,y,w,.82,dt); gsR(W.z,z,w,.82,dt); W.rx+=(rx-W.rx)*Math.min(1,dt*9);
 // le plateau penche à peine quand on démarre ou qu'on tourne
 W.rz+=(clamp((G.om||0)*.03,-.09,.09)*(k==='tray'?1:.4)-W.rz)*Math.min(1,dt*6); const ta=clamp(-(G.acc||0)*.02,-.08,.08)*(k==='tray'||k==='tub'?1:0);
 const X=W.x[0], Y=W.y[0], Z=W.z[0], p=o[k]; p.position.set(X,Y,Z); p.rotation.set(W.rx+ta,0,W.rz);
 if(k==='tray'){ if(two||sq>.3){ const h=sq>.3; gR(.118-X,Y-.012,Z-(h?0:.07),h?[-.3,.9,0]:[-.25,0,1],HAUT,.15,1); gL(.118+X,Y-.012,Z-(h?0:.07),h?[-.3,.9,0]:[-.25,0,1],HAUT,.15,1); if(h) D.R.mx=D.L.mx=1.9; }
  else { gR(-X+.0,Y-.022,Z-.035,[-.12,.12,1],HAUT,.08,1,[.6,-.9,-.05]); if(a.s&&a.s.role==='waiter'){ D.serv=true; gL(.03,.375,.16,[-1,.05,.3],VERS,.55,0,[.8,-.75,-.1]); } } D.R.mx=Math.max(D.R.mx,1.35); }
 else if(k==='tub'){ const h=sq>.3; gR(.172,Y+.028,Z-(h?0:.05),h?[-.1,1,.1]:[-.05,-.1,1],IN,.55,1); gL(.172,Y+.028,Z-(h?0:.05),h?[-.1,1,.1]:[-.05,-.1,1],IN,.55,1); D.R.mx=D.L.mx=h?1.9:1.4; }
 else if(k==='tab'){ gL(.085+X,Y-.03,Z-.02,[-.75,.1,.65],[-.25,.9,-.35],.35,1,[.7,-.9,-.2]); // le doigt touche l'écran, par petites séries, puis il relit et regarde le client
  const c=gsFrac(T*.36+(a.id||0)*.2); if(c<.72){ const n=Math.floor(c/.12), q=gsFrac(c/.12), e=gsLis(0,.35,q)*(1-gsLis(.45,.8,q)), tx=[-.04,.01,.04,-.02,.03,.0][n%6], tz=[.02,-.02,.015,-.03,.03,0][n%6]; gR(-X+.03-tx,Y+.062-.024*e+tz*.4,Z-.028+tz*.4,[-.35,-.62,.7],[-.25,-.75,-.6],.5,0,[.9,-.6,-.1]); D.pit=.36; } else { gR(.075,.42,.19,[-.4,-.2,.9],IN,.55); D.pit=.02; } D.lean+=.04; }
 else if(k==='tpe'){ gR(-X+.035,Y-.022,Z-.02,[-.25,.0,1],[-.3,.9,-.2],.5,1); gL(.06,.42,.18,[-.6,-.1,.8],IN,.4); const c=gsFrac(T*.4); D.pit=c<.55?.3:.0; D.lean+=.1; }
 else { const pg=gsFrac(T*.16+(a.id||0)*.37), t=gsBosse(.0,.02,.07,.1,pg), u=gsLis(0,.1,pg); gL(.098,Y-.018,Z-.012,[-.4,.45,.8],[-.75,.1,.6],.5,1); gR(.098-(t>0?.15*Math.sin(u*Math.PI):0),Y-.018+.035*t,Z-.012+.03*t,[-.4,.45,.8],[-.75,.1,.6],.5,t>0?0:1); D.pit=.3+Math.sin(T*.8+(a.id||0))*.05; D.yaw=Math.sin(T*.55+(a.id||0))*.14; }
 return true; }

// ---------- à table ----------
function gsAssis(a,o,G,D,dt,T,C){ const id=a.id||0, tb=!!(a.table&&a.seatGeo!==undefined||a.table)&&a.st!=='queue', y=tb?gsHaut(o,.42)+.012:.268, P=o.root.position; D.by-=.0;
 const repos=()=>{ if(tb){ gR(.085,y,.205,[-.55,-.1,.85],BAS,.3); gL(.075,y,.215,[-.6,-.1,.8],BAS,.3); } else { gR(.075,.262,.115,[-.15,-.25,1],BAS,.25); gL(.075,.262,.115,[-.15,-.25,1],BAS,.25); } };
 D.lean+=tb?.05:.0; if(a.belPiano) return false;
 if(a.st==='queue'){ repos(); if(a.pat<45){ D.pied=1; } else gsPetit(a,o,G,D,dt,T,['montre','souffle','menton'],1.4); return true; }
 repos();
 if(a.hand>0&&(a.st==='order'||a.st==='bill')){ // il appelle : le bras se tend, la main fait signe
  const q=T*9; gR(.17+Math.sin(q)*.02,.70,.08,[.05+Math.sin(q)*.25,1,.1],DEV,.05,0,[.8,-.4,.3]); D.R.mx=1.45; D.sh=.018; D.rl=.07; D.pit=-.08; return true; }
 if(C.laughing){ const e=Math.sin(T*17); D.lean=-.13+e*.012; D.sh=.012+e*.006; D.pit=-.16; gR(.03,.40,.17,[-.8,-.2,.4],VERS,.3); return true; }
 if(C.talking){ // les mains parlent : l'une ouvre, l'autre répond, puis elles se reposent
  const c=gsFrac(T*.27+id*.31), e=gsBosse(.02,.14,.42,.56,c), f=gsBosse(.4,.52,.74,.88,c), b=Math.sin(T*6.2+id)*.018; if(e>.05) gR(.12+.05*e,y+.13*e+b,.2+.03*e,[.1,.25,.95],[-.35,.9,0],.12); if(f>.05) gL(.12+.05*f,y+.11*f-b,.2+.03*f,[.1,.25,.95],[-.35,.9,0],.12);
  D.lean=.1+.03*e; D.tw=(f-e)*.09; D.pit=.02+Math.sin(T*5+id)*.035; D.rol=Math.sin(T*1.3+id)*.06; return true; }
 if(a.thankT>0) D.lean+=Math.max(0,Math.sin(a.thankT*7))*.06;
 // une gorgée : le verre quitte la table, monte, redescend
 o.boit=false; if(a.drinkOn&&(a.st==='wait'||a.st==='eat')){ const s=(T*.11+id*.43)%1; if(s>.8){ const u=(s-.8)/.2, h=gsBosse(.12,.4,.58,.84,u); o.boit=u>.12&&u<.86; gL(.12-.095*h,y+.03+(.565-y-.03)*h,.245-.045*h,[-.75+.3*h,.05+.2*h,.65-.75*h],[-.65,-.05,-.75*h],.75,0,[.8,-.7,.1]); D.L.mx=1.35; if(o.boit) D.outil2='verre'; D.pit=-.13*h; D.lean+=.02; return true; } }
 if(a.st==='eat'&&a.t>1){ gsPetit(a,o,G,D,dt,T,VI_REPAS,1.7); if(G.pg) return true; }      // un coup de serviette entre deux bouchées
 if(a.st==='eat'){ // fourchette : piquer, porter à la bouche, mâcher
  const c=gsFrac(T*.34+(a.ph||0)*.16+id*.17), pi=gsBosse(.04,.12,.18,.24,c), h=gsBosse(.24,.44,.54,.72,c), q=Math.sin(c*60)*.004*pi; D.mange=h>.75;
  gR(.055-.01*h+q,y+.075-.035*pi+(.575-y-.075)*h,.235-.03*h,[-.12-.05*h,-.85+1.15*h,.65-1.15*h],[-.75,-.35+.2*h,-.45],.9,0,[.85,-.75,.05]); D.R.mx=1.35; D.lean+=.07+.07*h; D.pit=.2-.1*h; return true; }
 if(a.phone&&a.st==='wait'){ const sc=gsFrac(T*.7+id*.3), e=gsLis(0,.35,sc)-gsLis(.55,.95,sc); gR(.05,.43,.2,[-.25,.65,.7],[-.35,.25,-.9],.6,0,[.8,-.8,0]); gL(.0,.455-.028*e,.205,[-.75,.2,.55],[-.2,-.3,-.95],.55,0,[.8,-.8,0]); D.pit=.42; D.lean+=.05; return true; }
 if(a.lookAt&&a.st==='bill'){ gR(.09,y+.1,.27,[-.1,.1,1],IN,.65); D.outil='carte'; D.lean+=.08; return true; }
 if(a.lookAt){ D.pit=.02+Math.max(0,Math.sin(T*3.2+id))*.09; const c=gsFrac(T*.3+id*.2); if(c>.35&&c<.8) gR(.07,y+.09,.24,[-.2,.05,1],[-.6,-.75,0],.55); return true; }      // il montre un plat au serveur
 if(a.st==='wait'||a.st==='bill'||a.st==='order'||a.st==='host'){ if(a.pat<35){ D.pied=1; const q=T*7; gR(.07,y+Math.max(0,Math.sin(q))*.018,.215,[-.45,-.35,.85],BAS,.25+.2*Math.sin(q)); D.pit=-.02; return true; }
  if(G.pg){ gsPetit(a,o,G,D,dt,T,VI_ATTENTE,.9); return true; }
  const c=(T*.045+id*.27)%1; if(c<.22){ gL(.05,.565,.165,[-.3,.9,-.2],[-.35,.1,-.9],.6,0,[.6,-1,.35]); D.L.mx=1.35; D.lean+=.11; D.rol=.13; D.yaw=Math.sin(T*.5+id)*.3; } else if(c>.5&&c<.62){ gR(.02,y+.004,.21,[-.75,-.1,.6],BAS,.5); gL(.02,y+.03,.205,[-.75,-.1,.6],BAS,.5); } else if(c>.8&&c<.93){ D.lean-=.09; D.pit=-.08; D.yaw=Math.sin(c*40)*.5; } else gsPetit(a,o,G,D,dt,T,VI_ATTENTE,.9); }
 if(a.st==='done') gsPetit(a,o,G,D,dt,T,VI_FINI,.5);
 return true; }

// ---------- la chaise : la tirer, la remettre, s'y poser ----------
// Les deux mains tiennent le haut du dossier (ou le bord d'un tabouret) et ne le lâchent pas pendant que la chaise bouge.
function gsDossier(a,o,G,D){ const S=a.seatGeo, ch=S&&S.ch, f=ch&&fObjs.get(ch.id); if(!f||!S.l) return false; const g=f.g, u=g.userData; if(u.hD===undefined){ g.updateMatrixWorld(true); u.hD=clamp(new THREE.Box3().setFromObject(g).max.y-.02,.2,.47); }
 const bas=clamp((.4-u.hD)/.2,0,1), duo=Math.abs(angDiff(S.face,S.fg))>.5, M=[]; for(const v of duo?[.15,.06]:[.12,-.09]){ _gw.set(g.position.x-S.d[0]*.145+S.l[0]*v,u.hD,g.position.z-S.d[1]*.145+S.l[1]*v); gsDans(o,_gw); M.push([_gw.x,_gw.y,Math.max(.08,_gw.z)]); }
 M.sort((p,q)=>p[0]-q[0]); gR(-M[0][0],M[0][1],M[0][2],[-.1,-.55,.85],BAS,.9,1); gL(M[1][0],M[1][1],M[1][2],[-.1,-.55,.85],BAS,.9,1); D.R.mx=D.L.mx=1.45;
 const t=a.tire||0; D.lean+=(.2+.36*bas)*a.reachW-.2*(1-.7*bas)*t; D.by-=.05*bas*a.reachW+.012*Math.abs(t); D.bz-=.02*t; D.pit=.26; D.yaw=0; D.vif=1; return true; }
function gsSiege(a,o,D,k){ const q=a.seq, y=gsHaut(o,.225), ph=q&&(q.ph==='stand'?q.sub:q.ph), t=q?q.t:0, bord=(z,cu)=>{ gR(.165,y,z,[-.1,-1,.25],IN,cu); gL(.165,y,z,[-.1,-1,.25],IN,cu); };
 if(ph==='scoot'||ph==='back'){ const s=(a.scoot||0)*(ph==='back'?-1:1); bord(.03,.85); D.lean+=.1+.16*s; D.by+=.012*(a.scoot||0); D.pit=.2; D.sh=.012*(a.scoot||0); return; }      // il tient le siège sous lui et l'amène
 if(ph==='sit'&&t<.5){ D.yaw=.75*Math.sin(Math.min(1,t*2.2)*Math.PI); D.pit=.25; }                                                                   // un coup d'œil derrière lui
 if(ph==='sit'&&k>.45||ph==='up'&&k>.55){ bord(.0,.6); return; }                                                                                     // en appui sur le siège
 gR(.1,.27+.05*(1-k),.1,[-.15,-.45,.9],BAS,.25); gL(.1,.27+.05*(1-k),.1,[-.15,-.45,.9],BAS,.25); }                                                     // puis les mains sur les cuisses

// ---------- debout, dans la rue ou en visite ----------
function gsDebout(a,o,G,D,dt,T,C){
 if(o.umb&&o.umb.visible){ o.umb.position.set(.07,.02,.15); gL(.15,.5,.15,[-.75,.1,.65],IN,1,0,[.7,-.9,-.1]); return true; }
 if(a.tient){ const t=a.tient(T,C.mv); if(t.R) gR(...t.R); if(t.L) gL(...t.L); if(t.lean!==undefined) D.lean=t.lean; if(t.pit!==undefined) D.pit=t.pit; if(t.yaw!==undefined) D.yaw=t.yaw; if(t.outil) D.outil=t.outil; if(t.outil2) D.outil2=t.outil2; return true; }
 if(a.belHold){ gR(.15,.48,.2,[-.15,0,1],[-.7,.7,0],.45); gL(.15,.48,.2,[-.15,0,1],[-.7,.7,0],.45); if(C.still&&a.wait>0&&a.face) D.lean=.22; return true; }
 if(!C.still) return false;
 if(a.reachW>.02&&gsDossier(a,o,G,D)) return true;
 if(a.peint){ const u=gsFrac(T*.19); gL(.09,.42,.18,[-.5,.1,.85],HAUT,.4); if(u<.72){ const q=T*4.2; gR(.02+Math.sin(T*1.7)*.09,.56+Math.sin(q)*.035,.245,[-.05,.1,1],IN,.95); D.R.mx=1.4; D.tw=Math.sin(T*1.7)*.08; D.pit=.02; D.lean=.05; } else { gR(-.03+Math.cos(T*9)*.02,.475,.2+Math.sin(T*9)*.015,[-.5,-.6,.5],IN,.95); D.pit=.32; } return true; }
 if(a.belCook){ const m=gsFrac(T*.1+(a.id||0)*.37), y=.55; D.lean=.18; D.pit=.32; if(m<.55){ const c=T*4.4; gR(.04+Math.cos(c)*.05,y+.05,.24+Math.sin(c)*.03,[-.1,-.75,.65],IN,.9); gL(.13,y,.23,[-.2,-.3,.95],BAS,.9); D.outil='spatule'; } else { const c=gsFrac(T*2.8); gR(.05,y+.02+.03*(1-gsLis(0,.3,c)+gsLis(.5,1,c)),.24,[-.1,-.3,.95],[-.8,-.6,0],1); gL(.05,y,.24,[-.6,-.5,.6],BAS,.75); } return true; }
 if(a.belInspect){ gR(.05,.575,.18,[-.35,.9,-.15],[-.3,.2,-.9],.7,0,[.5,-.9,.1]); gL(-.015,.4,.165,[-1,.1,.2],VERS,.5,0,[.75,-.6,0]); D.lean=.18+Math.sin(T*.9)*.04; D.pit=.26; return true; }
 if(a.belBow>0){ const e=Math.sin(Math.min(1,a.belBow)*Math.PI); gR(.02,.41,.165,[-1,.05,.25],VERS,.35,0,[.8,-.7,0]); D.lean=.42*e; D.pit=.12*e; return true; }
 if(a.belPour){ const e=.5+.5*Math.sin(T*2.2); gR(.12,.5+.03*e,.22,[-.2,-.1,1],IN,.9); gL(.02,.375,.16,[-1,.05,.3],VERS,.5,0,[.8,-.75,-.1]); D.serv=true; D.lean=.16; D.pit=.26; D.rl=.05*e; return true; }
 if(a.st==='look'){ gR(.055,.575,.178,[-.35,.9,-.15],[-.3,.2,-.9],.75,0,[.5,-.9,.1]); gL(-.015,.395,.165,[-1,.1,.2],VERS,.5,0,[.75,-.6,.0]); D.pit=-.1; D.yaw=Math.sin(T*.9+(a.id||0))*.28; D.rol=-.07; return true; }
 return false; }

// ---------- décider ----------
function gsPose(a,o,G,D,dt,T,k,C){ const mv=C.mv, v=C.v, ph=C.ph, c1=Math.cos(ph*6.2832), c2=Math.cos((ph-.29)*6.2832), v1=gsLis(.3,2.2,v), G2=gsVide(D); D.mange=false;
 // la marche : le bassin tourne avec la jambe qui avance, passe d'un appui à l'autre ; les épaules répondent à l'envers
 D.tw=-.24*Math.cos(ph*6.2832-.35)*mv; D.wb=.16*c1*mv; D.wr=-.055*c2*mv; D.bx=-.015*(1-.4*v1)*c2*mv; D.by=(-.012-.011*Math.cos(12.566*(ph-.03-.12*v1)))*mv-.004; D.rl=.04*c2*mv; D.lean=(.03+.07*v1)*mv+clamp(G.acc*.035,-.12,.14);
 D.rl+=clamp(G.om*v*.022,-.1,.1)*mv;                                      // il se penche dans le virage
 viAllure(a,o,G,D,T,C);                                                     // chacun sa façon de se tenir et de marcher (src/vivant.js)
 if(o.S.px) pxMarche(a,o,G,D,T,C);                                          // les premium ont leur démarche (src/premium.js)
 const debout=!C.seated&&k<.35; let pris=false; if(!!G.as!==!!C.seated){ G.as=C.seated?1:0; G.pg=null; G.pgT=Math.max(G.pgT,1.5); }      // assis ou debout, ce ne sont pas les mêmes petits gestes
 if(C.seated) { pris=gsPorte(a,o,G,D,dt,T,C)||gsAssis(a,o,G,D,dt,T,C); }
 else if(debout||a.reachW>0){ if(gsPorte(a,o,G,D,dt,T,C)) pris=true; else if(a.s&&gsTravail(a,o,G,D,dt,T,C)) pris=true; else if(gsDebout(a,o,G,D,dt,T,C)) pris=true; }
 else { G.ob.k=null; if(a.seq||a.sitDir){ const e=Math.sin(k*Math.PI); gsSiege(a,o,D,k); D.lean+=.12*e; } }      // s'asseoir, se lever
 if(pris&&!C.seated) G.pg=null;
 if(!pris&&debout){
  if(C.still){ // il attend : son poids passe d'une jambe à l'autre
   if(a.s&&!a.job&&a.s.role==='waiter'){ D.serv=true; gL(.03,.375,.16,[-1,.05,.3],VERS,.55,0,[.8,-.75,-.1]); }
   if(!a.s&&a.pat<35&&(a.st==='queue'||a.st==='wait')){ D.pied=1; GS_PETITS.hanches.f(D,.2,T); D.yaw=null; }
   else if(!(a.hop>0)&&!C.calme){ gsPetit(a,o,G,D,dt,T,o.S.px?GS_QUI[o.S.px]:a.s?GS_QUI[a.s.role]||GS_QUI.barman:a.st==='queue'||a.st==='enter'||a.st==='host'?GS_QUI.client:GS_QUI.rue,o.S.px?.55:1); if(D.outil||D.outil2) D.serv=false; } }
  else G.pg=null; }
 if(!C.seated&&(!C.still||pris)) G.pgT=Math.max(G.pgT,1.2); }

// ---------- poser le squelette ----------
const _e=new THREE.Euler(), _qb=gsQ(), _qs=gsQ(), _qc=gsQ(), _qe=gsQ(), _qa=gsQ(), _qf=gsQ(), _qh=gsQ(), _q1=gsQ(), _q2=gsQ(), _qi=gsQ(), _pb=gsV(), _ps=gsV(), _pc=gsV(), _pe=gsV(), _pa=gsV(), _pf=gsV(), _ph=gsV(), _pt=gsV(), _pp=gsV(), _pm=gsV(), _fx=gsV(), _fy=gsV();
// l'os reçoit sa rotation telle quelle. En pleine partie, ses angles (b.rotation) ne sont pas recalculés : personne ne les lit, et
// ce serait vingt fois par personnage et par image. Les acteurs des scènes (src/bust.js) retouchent les angles : eux les gardent à jour.
let gsAngles=false;
const gsPq=(b,q)=>{ const r=b.quaternion; if(gsAngles) r.copy(q); else { r._x=q._x; r._y=q._y; r._z=q._z; r._w=q._w; } b.hdT=false; };
function gsBras(a,o,G,D,dt,s,sw,k){ const B=o.B, m=s<0?D.R:D.L, H=s<0?G.R:G.L, P=o.P, A=s<0?P.aR:P.aL, Zz=s<0?P.zR:P.zL, n=s<0?'R':'L', ep=B['ep'+n], arm=B['arm'+n], fore=B['fore'+n], hand=B['hand'+n], ua=HDL.ua, fa=HDL.fa;
 // l'épaule : elle monte avec le bras et respire
 const up=H.w*clamp((H.pos.y-.5)*1.6,0,.5); _e.set(0,s*-.12*H.w*(H.pos.z>.12?1:0),s*(up*.55)); _q1.setFromEuler(_e); ep.position.y=o.epY+G.sh[0]; gsPq(ep,_q1); _qe.copy(_qc).multiply(_q1); _pe.copy(ep.position).applyQuaternion(_qc).add(_pc); _pa.copy(arm.position).applyQuaternion(_qe).add(_pe);
 // le bras libre : il se balance, le coude suit avec un temps de retard
 const be=Math.max(0,Math.sin(Math.min(A,2.3)))*1.05+.2+Math.max(0,sw)*.55*o.mv; _e.set(-(A-be*.5),0,s*Zz); _q1.setFromEuler(_e); _qa.copy(_qe).multiply(_q1); _e.set(-be,0,0); _q2.setFromEuler(_e); _qf.copy(_qa).multiply(_q2);
 _pf.set(0,-ua,0).applyQuaternion(_qa).add(_pa); _ph.set(0,-fa,0).applyQuaternion(_qf).add(_pf); let st=1;
 const on=m.on?1:0; if(on&&!H.on){ if(H.w<.02) H.pos.copy(_ph); H.x[0]=H.pos.x; H.y[0]=H.pos.y; H.z[0]=H.pos.z; H.x[1]=H.y[1]=H.z[1]=0; H.lk=0; if(H.w<.02){ H.q.copy(_qf); H.pol.set(m.px,m.py,m.pz); } } H.on=on;
 H.w=clamp(H.w+(on?dt*7:-dt*4.2),0,1); const w=H.w*H.w*(3-2*H.w);
 if(on){ const vf=D.vif?26:15, z=.8; gsR(H.x,m.x,vf,z,dt); gsR(H.y,m.y,vf,z,dt); gsR(H.z,m.z,vf,z,dt); H.lk=clamp(H.lk+(m.dur?dt*4.5:-dt*6),0,1); const l=H.lk*H.lk*(3-2*H.lk); H.pos.set(H.x[0]+(m.x-H.x[0])*l,H.y[0]+(m.y-H.y[0])*l,H.z[0]+(m.z-H.z[0])*l); if(!m.dur&&H.lk>0){ H.x[0]=H.pos.x; H.y[0]=H.pos.y; H.z[0]=H.pos.z; H.lk=0; }
  // la paume : les doigts vers F, le dessous vers N
  _fy.set(-m.F[0],-m.F[1],-m.F[2]).normalize(); _fx.set(m.N[0],m.N[1],m.N[2]).multiplyScalar(-s); _fx.addScaledVector(_fy,-_fx.dot(_fy)); if(_fx.lengthSq()>1e-5){ _fx.normalize(); gsBase(_qh,_fx,_fy); H.q.slerp(_qh,1-Math.exp(-dt*(D.vif?26:13))); }
  _pp.set(m.px,m.py,m.pz); H.pol.lerp(_pp,Math.min(1,dt*8)); H.mx=m.mx; }
 if(w>.001){ _pt.copy(_ph).lerp(H.pos,w); _pp.addVectors(_pa,_ph).multiplyScalar(.5).sub(_pf).negate(); if(_pp.lengthSq()<1e-6) _pp.set(0,0,-1); _pp.normalize(); _pm.copy(H.pol).normalize(); _pp.lerp(_pm,w); st=gsDeux(_pa,_pt,ua,fa,_pp,-1,1+((H.mx||GS.max)-1)*w,_qa,_qf); }
 gsPq(arm,_qi.copy(_qe).invert().multiply(_qa)); gsPq(fore,_qi.copy(_qa).invert().multiply(_qf)); fore.position.y=-ua*st; hand.position.y=-fa*st;
 // le poignet : libre, il traîne un peu derrière le bras
 _e.set(-.12-sw*.16*o.mv,0,s*-.05); _q1.setFromEuler(_e); _q2.copy(_qf).multiply(_q1); if(w>.001) _q2.slerp(H.q,w); gsPq(hand,_qi.copy(_qf).invert().multiply(_q2));
 H.cu+=((on?m.cu:.42)-H.cu)*Math.min(1,dt*12); const c=H.cu; _e.set(0,0,-s*(.1+c*1.5)); _q1.setFromEuler(_e); gsPq(B['doi'+n],_q1); _e.set(-c*.45,0,-s*(-.15+c*.95)); _q1.setFromEuler(_e); gsPq(B['pou'+n],_q1); }
function gsJambe(o,G,D,k,s,F,T,tape){ const B=o.B, n=s<0?'R':'L', leg=B['leg'+n], shin=B['shin'+n], foot=B['foot'+n], ort=B['ort'+n], L=HDL, li=G.ap[0]*s;      // li > 0 : c'est sur cette jambe qu'il s'appuie
 _pa.copy(leg.position).applyQuaternion(_qb).add(_pb); const rep=(1-o.mv)*(1-k), rl=Math.max(0,-li)*rep;      // la jambe qui se repose : genou souple, pied un peu en avant
 const tl=G.tl||0; let pit=F.p+rl*.0-tape*.42+tl*.62, y=L.an+F.y+(tape>0?tape*.012:0)+Math.sin(tl*.62)*.052, z=F.z+rl*.022, or=F.o-tl*.55; _pt.set(s*(.071+.006*rl-.012*o.mv),y,z);
 _pp.set(s*(.12+.25*rl),0,1); let st=gsDeux(_pa,_pt,L.th,L.sh,_pp,1,1.16,_qa,_qf); let th=L.th*st, sh=L.sh*st;
 if(k>.001){ // assis : la cuisse à l'horizontale s'allonge jusqu'au bord du siège, le mollet pend
  const e=k*k*(3-2*k); _e.set(-1.45,s*.06,0); _q1.setFromEuler(_e); _q2.copy(_qb).multiply(_q1); _qa.slerp(_q2,e); _e.set(-.06+(D.bal?Math.sin(T*3.6+(s>0?2.6:0)+(o.S.w||1)*9)*.34:0),0,0); _q1.setFromEuler(_e); _qf.slerp(_q1,e); th+=(L.th*1.42-th)*e; sh+=(L.sh*1.12-sh)*e; pit=pit*(1-e)+e*(.1-tape*.45); or*=1-e; }
 gsPq(leg,_qi.copy(_qb).invert().multiply(_qa)); gsPq(shin,_qi.copy(_qa).invert().multiply(_qf)); shin.position.y=-th; foot.position.y=-sh;
 _e.set(pit,s*.1*(1-o.mv*.6),0); _q1.setFromEuler(_e); gsPq(foot,_qi.copy(_qf).invert().multiply(_q1)); _e.set(or,0,0); _q1.setFromEuler(_e); gsPq(ort,_q1); }
const _F1={y:0,z:0,p:0,o:0}, _F2={y:0,z:0,p:0,o:0};
// C : ce que animCharC sait déjà (assis, immobile, bavarde…) ; sans C (les acteurs des scènes, src/bust.js), seuls les bras et la respiration jouent
function hdLimbs(a,o,dt,T,k,sw,mv,sp,breathe,C){ const B=o.B, G=gsEtat(o), D=GSD, id=a.id||0; if(o.epY===undefined) o.epY=B.epR.position.y; gsAngles=!C;
 if(C&&o.S.px) pxVrille(a,o,dt);
 const v=(o.spd||0)/o.root.scale.x*1.1, ph=gsFrac((o.wph||0)/6.2832);
 if(C){ // vitesse, virage : le corps les accompagne
  if(dt>0){ const ac=clamp(((o.spd||0)-G.v0)/dt,-6,6); G.v0=o.spd||0; G.acc+=(ac-G.acc)*Math.min(1,dt*7); const ry=o.root.rotation.y, om=G.ry0===null?0:clamp(angDiff(G.ry0,ry)/dt,-8,8); G.ry0=ry; G.om+=(om-G.om)*Math.min(1,dt*9); }
  const piv=C.still&&k<.1?gsLis(.5,2.2,Math.abs(G.om)):0; G.tour+=(piv-G.tour)*Math.min(1,dt*9); if(G.tour>.02&&mv<.3) o.wph=(o.wph||0)+dt*11*G.tour;      // demi-tour sur place : il piétine au lieu de pivoter comme une toupie
  C.mv=mv; C.v=v; C.ph=ph; C.k=k; C.mv2=mv>.3; gsPose(a,o,G,D,dt,T,k,C); }
 else { gsVide(D); D.lean=o.P.lean; D.wb=D.wr=0; }
 if(D.wb===undefined) D.wb=D.wr=0;
 // le poids du corps passe d'une jambe à l'autre, de temps en temps
 G.apT-=dt; if(G.apT<=0){ G.app=-G.app; G.apT=rnd(3.5,8); } gsR(G.ap,G.app*(1-mv)*(1-k)*(1-G.tour)*(C&&a.s&&a.job?.45:1),4.2,.9,dt); G.tl=(G.tl||0)+(D.talon-(G.tl||0))*Math.min(1,dt*14);
 const ap=G.ap[0], bas=o.P.lean!==undefined&&C?(a.lean||0)+(a.sitting&&k>.5?0:0):0;
 gsR(G.lean,D.lean+bas,D.vif?18:9.5,.8,dt); gsR(G.bx,D.bx+ap*.017,mv>.3?40:9,.9,dt); gsR(G.by,D.by-Math.abs(ap)*.003*(1-mv),mv>.3?40:D.vif?22:11,.9,dt); gsR(G.bz,D.bz-D.lean*.035*(1-mv)*(1-k),10,.9,dt); gsR(G.tw,D.tw,mv>.3?26:12,.85,dt); gsR(G.rl,D.rl-ap*.035,mv>.3?26:9,.85,dt); gsR(G.sh,D.sh,13,.8,dt);
 const le=G.lean[0], br=breathe-1, wb=D.wb*1, wr=D.wr+ap*.045, dk=1-k;
 // bassin, bas du dos, poitrine
 _pb.set(G.bx[0]*(k>.5?.3:1),HDL.hy+G.by[0]*dk+Math.sin((G.tl||0)*.62)*.05,G.bz[0]*dk); B.body.position.copy(_pb); _e.set(le*.38,wb,wr); _qb.setFromEuler(_e); gsPq(B.body,_qb);
 _e.set(le*.34,(G.tw[0]-wb)*.45,(G.rl[0]-wr)*.5); _q1.setFromEuler(_e); gsPq(B.spine,_q1); _ps.copy(B.spine.position).applyQuaternion(_qb).add(_pb); _qs.copy(_qb).multiply(_q1);
 _e.set(le*.28-br*1.2,(G.tw[0]-wb)*.55,(G.rl[0]-wr)*.5); _q1.setFromEuler(_e); gsPq(B.chest,_q1); _pc.copy(B.chest.position).applyQuaternion(_qs).add(_ps); _qc.copy(_qs).multiply(_q1); B.chest.scale.set(1+br*1.2,1+br*.6,1+br*2);
 G.sh[0]+=0; const sh0=G.sh[0]; G.sh[0]=sh0+br*.28;
 const sR=-Math.cos(ph*6.2832-.25), sL=-sR; gsBras(a,o,G,D,dt,-1,C?sR:0,k); gsBras(a,o,G,D,dt,1,C?sL:0,k); G.sh[0]=sh0;
 if(o.S.px||o.S.tnT) pxTissu(a,o,G,D,dt,T,mv,ph,v);
 // jambes
 const tape=C&&D.pied?Math.max(0,Math.sin(T*10+id)):0; Object.assign(_F1,gsPied(ph,v,mv,G.tour)); Object.assign(_F2,gsPied(gsFrac(ph+.5),v,mv,G.tour)); gsJambe(o,G,D,k,-1,_F1,T,G.app<0?0:tape); gsJambe(o,G,D,k,1,_F2,T,G.app<0?tape:0);
 if(C){ gsOutil(o,D.outil,'outil',B.handR,1); gsOutil(o,D.outil2,'outil2',B.handL,-1); gsServ(o,D.serv); } }
// ---------- la tête : elle garde les yeux à l'horizontale pendant que le dos bouge ----------
function gsTete(a,o,dt,T,hT,pit){ const G=gsEtat(o), D=GSD, id=a.id||0; hT+=clamp(G.om*.14,-.5,.5)*o.mv; hT=viRegard(a,o,dt,T,hT,pit,_gsc); G.rol+=(D.rol-G.rol)*Math.min(1,dt*5);
 const hoche=Math.sin((o.wph||0)*2-.6)*.018*o.mv; _e.set(o.pit+G.lean[0]*.3+hoche+Math.sin(T*.83+id)*.012,o.yaw,G.rol+Math.sin(T*.6+id)*.018-G.ap[0]*.03,'YXZ'); _q1.setFromEuler(_e); _e.order='XYZ'; _q2.copy(_qc).invert().multiply(_q1); _qi.identity().slerp(_q2,.4); gsPq(o.B.neck,_qi); gsPq(o.B.head,_qi.invert().multiply(_q2)); return hT; }
