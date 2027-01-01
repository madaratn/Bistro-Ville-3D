/* =========================================================
   LA FIN DE CHAPITRE (v0.99.91) — une petite scène en salle, qui se joue toute seule
   Demande de Sally (1er janvier) : « une petite histoire, quelque chose qui se passe […] sans avoir à appuyer, […] qui montre qu'on vient
   de finir un chapitre et qui ouvre le prochain ».
   Quatre temps, enchaînés sans toucher l'écran (un toucher passe au suivant, « Passer » les saute tous) :
     0. quelqu'un du quartier entre, le souvenir du chapitre dans les mains, et rejoint Odette devant le vaisselier ;
     1. le souvenir vole jusqu'à son étagère, la salle fait la fête, les gains s'affichent ;
     2. le carnet s'ouvre sur la page retrouvée ;
     3. la page se tourne : le chapitre suivant, dont la première scène démarre aussitôt.
   C'est une scène comme une autre (scOn, src/scene.js) : le service est en pause, rien n'est joué ni gagné ici (voir sstep).
   Un nouveau chapitre n'a rien à déclarer : FIN_QUI ne sert qu'à choisir un autre porteur que celui qui parle en dernier lieu.
   ========================================================= */
const FIN_QUI={13:'s',17:'j',20:'b',26:'a',34:'o',40:'o'};      // chapitre (à partir de 0) : qui apporte le souvenir
let finA=[], finS=null;
const finDoux=x=>{ x=clamp(x,0,1); return x*x*(3-2*x); };
// celui qui apporte le souvenir : le premier qui parle à la fin du chapitre
function finPorteur(ch){ if(FIN_QUI[ch]) return FIN_QUI[ch]; for(const l of SAGA[ch].outro){ const k=String(l[0]).split('/')[0]; if(WHO_LOOK[k]&&SAGA_WHO[k]) return k; } return 'o'; }
const finDernier=ch=>ch+1>=SAGA.length, finSaison=ch=>finDernier(ch)||SAGA[ch+1].s!==SAGA[ch].s;

// ---------- les gens et l'objet ----------
function finActeur(k,x,y){ const a=mkAgent({id:uid++,kind:'cust',st:'ev',look:Object.assign(randLook(),{hat:null,fit:WHO_LOOK[k].outfit}),x:Math.round(x),y:Math.round(y),fx:x,fy:y,rot:Math.PI,rotT:Math.PI}); finA.push(a); return a; }
function finLieu(){ const f=state.furn.find(f=>f.t==='odette'), pris=(x,y)=>crew.concat(custs).some(a=>!a.dead&&!a.hide&&Math.hypot(a.fx-x,a.fy-y)<.6), dep=[OX(),S-1];
 const r=f?furnRot(f)*Math.PI/2:Math.PI/4, c=f?[f.x+Math.sin(r),f.y+Math.cos(r)]:[S/2-.5,S/2-.5], L=[];
 for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const d=Math.hypot(x-c[0],y-c[1]); if(d<4&&inRest(x,y)&&!blocked(x,y)&&!inKitchen(x,y)&&!isDoorC(x,y)&&!pris(x,y)) L.push([x,y,d]); }
 L.sort((a,b)=>a[2]-b[2]);
 for(const A of L.slice(0,8)){ let p=null; try{ p=bfs(dep[0],dep[1],(x,y)=>x===A[0]&&y===A[1],false); }catch(e){} if(!p||p.some(q=>q[1]>=S)) continue;
  const B=L.find(q=>Math.abs(q[0]-A[0])+Math.abs(q[1]-A[1])===1)||L.find(q=>q!==A)||null; return {f,r,A,B,ch:[dep].concat(p).map(q=>[q[0]+(q[2]||0),q[1]+(q[3]||0)])}; }
 return {f,r,A:L[0]||[Math.floor(S/2),Math.floor(S/2)],B:L[1]||null,ch:null}; }
// où se pose le souvenir n° i, dans le repère de la salle (mêmes étagères que souvBuild, src/souv.js)
function finPlace(F){ const i=F.ch, v=new THREE.Vector3(); if(!F.L.f){ v.set(F.L.A[0]+.5,1.35,F.L.A[1]+.5); return v; }
 const ys=[.535,.79,1.03,1.27], r=Math.floor(i/7), c=i%7; if(i>=35){ const k=i-35, d=k%2; v.set(-.33+Math.floor(k/2)*.13+(d?.065:0),.535,-.2+(d?.21:.12)); } else v.set(-.36+c*.12,r<4?ys[3-r]:1.572,-.26+(r===3?.08:r===4?.05:0));
 v.applyAxisAngle(new THREE.Vector3(0,1,0),F.L.r); v.x+=F.L.f.x+.5; v.z+=F.L.f.y+.5; return v; }
const finMeuble=F=>F.L.f?fObjs.get(F.L.f.id):null;
function finMontre(F,on){ const o=finMeuble(F), u=o&&o.g.userData.souvLast; if(u&&F.ch===souvN()-1) u.visible=on; }
function finFete(F,n){ const L=crew.concat(custs).filter(a=>!a.dead&&!a.hide&&inRest(Math.round(a.fx),Math.round(a.fy))); for(const a of L){ if(!a.sitting) a.hop=.5; if(Math.random()<.6) chCoeurs(a.fx+.5,1.15,a.fy+.5,1); } for(const a of finA) a.hop=.5;
 const p=F.but; evConf(p.x,p.y+.15,p.z,LITE?Math.round(n/2):n); }

// ---------- la caméra : elle vise un point de la salle, à une certaine hauteur ----------
function finVise(F,x,h,z,larg,yaw,pit,k){ const d=clamp(Math.max(larg/(.4617*VW/VH),larg*4.3),5.5,26), r=h/Math.tan(pit), C=F.c, T=[x-Math.sin(yaw)*r,z-Math.cos(yaw)*r,d,yaw,pit]; if(F.calme||!C){ F.c=T; } else for(let i=0;i<5;i++) C[i]+=(i===3?angNorm(T[3]-C[3]):T[i]-C[i])*k;
 const c=F.c; cam.tx=c[0]; cam.tz=c[1]; cam.dist=c[2]; cam.yaw=cam.yawT=c[3]; cam.pitch=cam.pitchT=c[4]; }

// ---------- ce qui s'affiche par-dessus ----------
function finHtml(ch,rw){ const C=SAGA[ch], se=SAGA_SEASONS[C.s], S0=SOUV[ch], N=SAGA[ch+1], fs=finSaison(ch); let w='o'; if(N) for(const l of N.intro){ const k=String(l[0]).split('/')[0]; if(WHO_LOOK[k]&&SAGA_WHO[k]){ w=k; break; } }
 const g=rw===null?[]:['+'+fmt(rw)+' pièces','+5 énergie','Plats +2 %',...(souvPlaced()?['Pourboires +2 %']:[]),'1 leçon d’Odette',...(C.item?[FURN[C.item].n]:[])];
 return `<div class="fnT"><small>Saison ${C.s+1} · ${se[0]}</small><b>${fs?'Saison '+(C.s+1)+' terminée':'Chapitre '+(ch+1)+' terminé'}</b><span>${C.t}</span></div>`
 +`<div class="fnB"><div class="fnG">${g.map((t,i)=>`<i style="--i:${i}">${t}</i>`).join('')}</div>${S0?`<div class="fnS"><em>Souvenir ${ch+1} sur ${SOUV.length}</em><b>${S0[2]}</b><p>${S0[3]}</p></div>`:''}${rw===null?'':nbNewHTML(ch)}</div>`
 +`<div class="fnL"><div class="fnBk"><div class="fnP fnP2">${N?`<small>${N.s!==C.s?'Saison '+(N.s+1)+' · '+SAGA_SEASONS[N.s][0]:'Et maintenant…'}</small><span class="fnV" style="--wc:${SAGA_WHO[w][1]}"><img src="${scFace(w)}" alt=""></span><em>Chapitre ${ch+2}</em><b>${scT(N.t)}</b><p>${scT(N.sub)}</p>`:'<b>Fin</b><p>Tu as terminé l’histoire. Bravo, et merci d’avoir pris ton temps.</p>'}</div>`
 +`<div class="fnP fnP1"><div class="fnR"><small>Le carnet de Mamie Odette</small><em>Page ${ch+1}</em><b>${C.page[0]}</b><p>${C.page[1]}</p><u>Retrouvée</u></div><div class="fnD"></div></div></div></div>`; }

// ---------- le déroulé ----------
function finStart(S0,o){ const e=scEl(), ch=o.fin.ch, F=finS={S:S0,ch,a:-1,t:0,lt:performance.now(),calme:FL.calme(),cam:Object.assign({},cam),c:null,caches:[],it:null,L:null,but:null};
 S0.q=[]; S0.wait='fin'; S0.fin=F; e.classList.add('fin'); let el=e.querySelector('.scFin'); if(!el){ el=document.createElement('div'); el.className='scFin'; e.insertBefore(el,e.querySelector('.scSkip')); } el.innerHTML=finHtml(ch,o.fin.rw); F.el=el;
 try{ finDecor(F); }catch(err){ console.warn('fin',err); F.rate=1; }
 finActe(F.rate?2:0); requestAnimationFrame(function b(t){ if(finS!==F) return; try{ finTick(F,t); }catch(err){ console.warn('fin',err); return finStop(); } if(finS===F) requestAnimationFrame(b); }); }
function finDecor(F){ const k=F.k=finPorteur(F.ch), L=F.L=finLieu(); F.c=[cam.tx,cam.tz,cam.dist,cam.yaw,cam.pitch]; F.but=finPlace(F);
 const r=L.r; F.yaw=r+clamp(angNorm(cam.yaw-r),-.5,.5);
 // personne n'est là deux fois : le même voisin déjà en salle s'efface le temps de la scène
 const qui=[k,'o']; for(const c of custs) if(!c.hide&&qui.includes(hdWho(c))){ c.hide=true; F.caches.push(c); }
 let P=L.ch; if(P&&P.length>9) P=P.slice(-9); F.P=P&&P.length>1?P:[[L.A[0]+.01,L.A[1]],[L.A[0],L.A[1]]]; F.lg=[0]; for(let i=1;i<F.P.length;i++) F.lg.push(F.lg[i-1]+Math.hypot(F.P[i][0]-F.P[i-1][0],F.P[i][1]-F.P[i-1][1]));
 const tot=F.lg[F.lg.length-1]; F.dur=clamp(tot/1.9,.2,4.6); F.g=finActeur(k,F.P[0][0],F.P[0][1]); { const q=F.P[1]; F.g.rot=F.g.rotT=Math.atan2(q[0]-F.P[0][0],q[1]-F.P[0][1]); }
 if(k!=='o'&&L.B){ F.o=finActeur('o',L.B[0],L.B[1]); F.o.rot=F.o.rotT=Math.atan2(F.P[0][0]-L.B[0],F.P[0][1]-L.B[1]); }
 // à la fin d'une saison, le quartier vient voir
 if(finSaison(F.ch)){ const pr=[L.A,L.B].filter(Boolean), V=['a','l','r','z','y'].filter(x=>x!==k).slice(0,3); for(const v of V){ let m=null, md=9; for(let y=1;y<S;y++) for(let x=0;x<S;x++){ const d=Math.hypot(x-L.A[0],y-L.A[1]); if(d<md&&inRest(x,y)&&!blocked(x,y)&&!inKitchen(x,y)&&!isDoorC(x,y)&&!pr.some(q=>q[0]===x&&q[1]===y)&&!crew.concat(custs).some(a=>!a.dead&&Math.hypot(a.fx-x,a.fy-y)<.6)){ m=[x,y]; md=d; } } if(!m) break; pr.push(m);
   for(const c of custs) if(!c.hide&&hdWho(c)===v){ c.hide=true; F.caches.push(c); } const a=finActeur(v,m[0],m[1]); a.rot=a.rotT=Math.atan2(L.A[0]-m[0],L.A[1]-m[1]); } }
 const s=SOUV[F.ch]; if(s){ F.it=souvObj(scene,s[0],s[1],0,0,0); F.it.scale.setScalar(2.3); } finMontre(F,false);
 F.g.tient=()=>F.don?(F.a===1?{R:[.2,.8,.06,GSF.haut,DEV,.2],L:[.2,.8,.06,GSF.haut,DEV,.2]}:{}):{R:[.075,.37,.2,[-.2,.1,1],HAUT,.35],L:[.075,.37,.2,[-.2,.1,1],HAUT,.35]};
 if(F.o) F.o.tient=()=>F.a===1?{R:[.06,.5,.15,[-.3,.9,.3],IN,.2],L:[.06,.5,.15,[-.3,.9,.3],IN,.2]}:{}; }
function finActe(a){ const F=finS; F.a=a; F.t=0; F.t0=performance.now(); const e=F.el; e.className='scFin a'+a+(F.calme?' calme':'');
 if(a===0){ sfx('bell'); }
 else if(a===1){ F.don=1; finArrive(F,1); F.de=F.it?F.it.position.clone():null; }
 else if(a===2){ if(!F.rate) finPose(F); scSfx('page'); }
 else if(a===3){ scSfx('page'); vib(12); }
 else finStop(); }
function finSuivant(){ const F=finS; if(F) finActe(F.a+1); }
// le porteur avance sur son trajet (k de 0 à 1)
function finArrive(F,k){ const g=F.g, n=F.P.length-1, d=F.lg[n]*k; let i=1; while(i<n&&F.lg[i]<d) i++; const A=F.P[i-1], B=F.P[i], q=clamp((d-F.lg[i-1])/Math.max(1e-6,F.lg[i]-F.lg[i-1]),0,1);
 g.fx=A[0]+(B[0]-A[0])*q; g.fy=A[1]+(B[1]-A[1])*q; g.x=Math.round(g.fx); g.y=Math.round(g.fy); g.moving=k<1; g.v=k<1?1:0; if(k<1) g.rot=g.rotT=Math.atan2(B[0]-A[0],B[1]-A[1]);
 else { const t=F.o&&F.a===0?[F.o.fx,F.o.fy]:F.L.f?[F.L.f.x,F.L.f.y]:[g.fx+Math.sin(F.yaw),g.fy+Math.cos(F.yaw)]; g.rotT=Math.atan2(t[0]-g.fx,t[1]-g.fy); } }
// le souvenir est posé : le vrai objet du meuble prend la relève
function finPose(F){ if(F.pose) return; F.pose=1; finArrive(F,1); if(F.L.f){ if(F.it) F.it.visible=false; finMontre(F,true); popAt.set(F.L.f.id,performance.now()); } }
function finTick(F,now){ const dt=Math.min(.1,Math.max(0,(now-F.lt)/1000||0)); F.lt=now; F.t+=dt; const g=F.g, t=F.t;
 if(F.a===0){ const k=clamp((t-.5)/F.dur,0,1); finArrive(F,k); if(F.o) F.o.rotT=Math.atan2(g.fx-F.o.fx,g.fy-F.o.fy);
  const m=F.L.A, q=finDoux(k); finVise(F,(g.fx*(1-.5*q)+m[0]*.5*q)+.5,.55,(g.fy*(1-.5*q)+m[1]*.5*q)+.5,3.1,F.yaw,.5,1-Math.exp(-dt*(t<.5?1.6:3)));
  if(F.it){ const o=aObjs.get(g), c=g.rot, sc=o?o.root.scale.x:1; F.it.position.set((o&&o.vx!==undefined?o.vx:g.fx)+.5+Math.sin(o?o.ry:c)*.24*sc,.37*sc,(o&&o.vz!==undefined?o.vz:g.fy)+.5+Math.cos(o?o.ry:c)*.24*sc); F.it.rotation.y=o?o.ry:c; }
  if(t>F.dur+1.5) finActe(1); }
 else if(F.a===1){ const b=F.but, k=finDoux(t/.95); /* le bas de l'écran est pris par les gains : la salle se regarde au-dessus */ finVise(F,b.x*.5+(F.L.A[0]+.5)*.5,.5,b.z*.5+(F.L.A[1]+.5)*.5,2.9,F.yaw,.56,1-Math.exp(-dt*2.6));
  const r=F.L.f?[F.L.f.x,F.L.f.y]:null; if(r) for(const a of [g,F.o]) if(a) a.rotT=t<1.1?Math.atan2(r[0]-a.fx,r[1]-a.fy):F.yaw;
  if(F.it&&F.de&&!F.pose){ F.it.position.lerpVectors(F.de,b,k); F.it.position.y+=Math.sin(k*Math.PI)*.45; F.it.rotation.y=F.it.rotation.y*(1-k)+(F.L.r+k*6.2832)*k; F.it.scale.setScalar(2.3+((F.L.f?1.12:2.6)-2.3)*k); if(Math.random()<.5) spawnPart(STAR,'#ffe08a',F.it.position.x,F.it.position.y+.05,F.it.position.z,rnd(-.1,.1),rnd(-.1,.2),rnd(-.1,.1),.6,.1,0,true); }
  if(k>=1&&!F.pose){ finPose(F); spawnPart(GLOW,'#ffe08a',b.x,b.y+.06,b.z,0,0,0,1.6,.7,.3,true); scSfx('heart'); vib(18); finFete(F,finSaison(F.ch)?70:36); F.f2=t+1.1; }
  if(F.f2&&t>F.f2&&finSaison(F.ch)){ F.f2=0; finFete(F,60); }
  if(t>(F.el.querySelector('.nbNew')?8:6.6)) finActe(2); }
 else if(F.a===2){ if(t>3.4+String(SAGA[F.ch].page[1]).length*.035) finActe(3); }
 else if(F.a===3&&t>(SAGA[F.ch+1]?4.6:5.5)) finActe(4); }
// fin de la scène : tout est rangé, la caméra revient d'où elle était
function finStop(){ const F=finS; if(!F) return; finS=null; for(const c of F.caches) c.hide=false; finA=[]; if(F.it){ scene.remove(F.it); disposeTree(F.it); } try{ finMontre(F,true); }catch(e){}
 for(const k of ['tx','tz','dist','yaw','yawT','pitch','pitchT']) cam[k]=F.cam[k];
 const e=scEl(); if(scOn===F.S) sceneEnd(); setTimeout(()=>{ if(!finS){ e.classList.remove('fin'); F.el.innerHTML=''; } },400); }

// ---------- raccords avec l'histoire ----------
// la dernière scène du chapitre, la petite histoire, puis le chapitre suivant
function finSuite(ch,rw){ const C=SAGA[ch]; if(!state.story.outF) sceneQ({lines:C.outro,title:C.t,story:1,mus:C.musO,auto:1,after:()=>{ if(state.story) state.story.outF=1; save(); }});      // outF : ces répliques sont déjà dites, seule la petite histoire reste à voir
  sceneQ({title:C.t,fin:{ch,rw:rw===undefined?storyReward(ch):rw},mus:{mn:0,en:.8,bpm:finSaison(ch)?120:104},after:()=>{ const st=state.story; if(st){ delete st.out; delete st.outF; } save(); finOuvre(); }}); }
// rien d'autre n'attend : le chapitre suivant s'ouvre tout de suite, sans répéter son titre
function finOuvre(){ const st=state.story; if(!st||storyEnd()||st.seen===st.ch||modalQ.length||mode!=='play') return; storyIntro.suite=1; try{ storyIntro(); }finally{ storyIntro.suite=0; } }
// le dernier objectif est atteint : le chapitre se termine tout seul, dès que le joueur a les mains libres
function finAuto(){ const st=state.story, s=st&&st.step===2&&st.seen===st.ch&&state.tuto&&!tutS&&mode==='play'&&!warming&&!cine&&!titleOn&&!ui.panel&&!modalQ.length&&!scBusy()&&!rush&&!visit.on&&!mgOn&&!rwS&&!ptrs.size&&!(ev&&ev.k==='ovni')?storyStep():null;
 if(!s||!s.ok){ finAuto.t=0; return; } if(!finAuto.t){ finAuto.t=performance.now(); return; } if(performance.now()-finAuto.t>1500){ finAuto.t=0; ACT.sstep(); } }
// « Mes scènes » : revoir une fin déjà vécue (rien n'est gagné une deuxième fois)
ACT.finRevoir=v=>{ const ch=+v; if(!SAGA[ch]||!state.story||ch>=(state.story.pages||0)) return; closeModal(); sceneQ({title:SAGA[ch].t,fin:{ch,rw:null},mus:{mn:0,en:.8,bpm:104}}); };
function finInit(vieux){ if(state.fin91) return ''; state.fin91=1; return vieux?'<div class="row"><div class="emo">📖</div><div class="info"><div class="t">Chaque chapitre a sa fin</div><div class="sub">Dernier objectif atteint ? La scène se joue toute seule : un voisin t’apporte un souvenir, le carnet s’ouvre et le chapitre suivant commence. Pour revoir une fin : Histoire, puis Mes scènes.</div></div></div>':''; }
