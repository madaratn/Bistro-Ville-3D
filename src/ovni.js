// ===================== LA SOUCOUPE VOLANTE (v0.99.28) =====================
// Pendant le service, une soucoupe volante se pose devant le bistrot. Un extraterrestre lance un défi :
// gagner tant de pièces en 2 minutes. Réussi : récompense, la soucoupe repart. Raté : les extraterrestres
// remontent le temps et la journée recommence depuis le début (la partie revient à la copie prise quand
// la journée a commencé).
// Pendant le défi, des curieux s'attroupent devant le bistrot et paient pour photographier la soucoupe :
// le joueur touche leurs bulles pour encaisser. La somme demandée suit ce que rapporte la salle
// (trois quarts de ses recettes habituelles en 2 minutes, plus les photos) : un joueur attentif réussit,
// un joueur qui laisse faire échoue.
// Jamais le premier jour, jamais deux jours de suite ; la première visite arrive tôt (10 h à 12 h) pour être vue.
const OV_T=120;                                   // durée du défi, en secondes de jeu (le temps reste en vitesse normale)
const OV_SN='bv_ovni_n', OV_SS='bv_ovni_s', OV_BACK='bv_ovni_retour';
EVS.ovni={n:'Une soucoupe volante !',t:'Elle se pose devant le bistrot…',d:OV_T,c:'#2a9a4b',w:0};
ACH_SEC.push({k:'s_ovni',i:'🛸',n:'Rencontre du troisième type',d:'Relever le défi d’une soucoupe volante',h:'Une drôle de lumière au-dessus du bistrot…'}); ACHM.s_ovni=ACH_SEC[ACH_SEC.length-1];
// pictogrammes dessinés (le jeu remplace les emojis par ses propres icônes)
ICO_P.alien='<path d="M12 2.5c-4.6 0-8 3.2-8 7.6 0 5.2 4.6 11.4 8 11.4s8-6.2 8-11.4c0-4.4-3.4-7.6-8-7.6z" fill="#7bd66c" stroke="currentColor" stroke-width="1.5"/><path d="M6.6 10.6c1.6-.3 3.6.5 4 2.6-1.7.6-3.8-.1-4-2.6zM17.4 10.6c-1.6-.3-3.6.5-4 2.6 1.7.6 3.8-.1 4-2.6z" fill="#1c2420"/><path d="M10.4 17.2c1 .6 2.2.6 3.2 0" stroke="#1c2420" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
ICO_P.ufo='<path d="M9 19 7.4 22M15 19l1.6 3" stroke="#3fcf6a" stroke-width="1.7" stroke-linecap="round"/><ellipse cx="12" cy="14.5" rx="10" ry="3.8" fill="#c9d2dc" stroke="currentColor" stroke-width="1.4"/><path d="M7.4 13a4.6 4.6 0 0 1 9.2 0" fill="#8fe9ff" stroke="currentColor" stroke-width="1.4"/><circle cx="7" cy="15" r="1" fill="#f2b33d"/><circle cx="12" cy="15.8" r="1" fill="#f2b33d"/><circle cx="17" cy="15" r="1" fill="#f2b33d"/>';
ICO_OF['👽']='alien'; ICO_OF['🛸']='ufo';
MOM_SVG.photo='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 4 7.5 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L15 4zm3 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>';
function ovS(){ return state.ovni||(state.ovni={}); }
const ovInc=()=>{ const I=dayOf().inc||{}; return (I.food||0)+(I.drink||0)+(I.tip||0); };
const ovFmt=s=>{ s=Math.max(0,Math.ceil(s)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
const ovOn=()=>typeof ev!=='undefined'&&!!ev&&ev.k==='ovni';
const OV_OFF=(()=>{ try{ return localStorage.getItem('bv_ovni_off')==='1'; }catch(e){ return false; } })();   // tests automatiques : pas de soucoupe

// ---------- la journée qui commence est mise de côté : c'est elle que les extraterrestres rejouent ----------
function ovniSnap(d){ try{ localStorage.setItem(OV_SS,JSON.stringify(state)); localStorage.setItem(OV_SN,String(d.n)); }catch(e){} }
function ovniSnapOK(){ try{ return +localStorage.getItem(OV_SN)===dayOf().n&&!!localStorage.getItem(OV_SS); }catch(e){ return false; } }

// ---------- ce que la salle rapporte : relevé toutes les 10 s de service, sur les 5 dernières minutes ----------
let ovR=[], ovRT=0;
function ovRec(dt){ const d=dayOf(); if(d.night||!isOpen()) return; ovRT+=dt; if(ovRT<10) return; ovRT=0;
 if(ovR.length&&ovR[0].n!==d.n) ovR=[]; ovR.push({n:d.n,t:d.t,v:ovInc()}); if(ovR.length>31) ovR.shift(); }
function ovniRate(){ const d=dayOf(), a=ovR[0], b=ovR[ovR.length-1], floor=seatCount()*5;
 if(a&&b&&a.n===d.n&&b.t-a.t>=120) return Math.max(floor,(b.v-a.v)/(b.t-a.t)*OV_T);
 if(d.t>240) return Math.max(floor,ovInc()/d.t*OV_T);
 return Math.max(floor,seatCount()*7); }
// la somme demandée : 3/4 des recettes habituelles en 2 minutes + l'équivalent de 24 photos encaissées
function ovniGoal(){ const R=ovniRate(), v=Math.max(2,Math.round(R/40)); return {goal:Math.max(60,Math.round((R*.75+24*v)/10)*10),v}; }

// ---------- quand passe-t-elle ? décidé une fois par jour ----------
function ovniPlan(){ const d=dayOf(), O=ovS(); if(O.pn===d.n) return O.ph||0; O.pn=d.n; O.ph=0;
 if(d.n<2||O.fail===d.n||O.last===d.n-1) return 0;
 if(!O.seen) O.ph=10+Math.random()*2;                       // la première fois : en fin de matinée
 else if(Math.random()<.3) O.ph=10+Math.random()*9;         // ensuite : un jour sur trois environ, entre 10 h et 19 h
 return O.ph; }
function ovniSched(dt){ ovRec(dt||0); if(OV_OFF) return false; const O=ovS(), d=dayOf(); if(d.night||d.closing||!isOpen()||O.last===d.n) return false;
 try{ if(mepCur()) return false; }catch(e){}
 const h=ovniPlan(); if(!h) return false; const gh=gameHour(); if(gh<h) return false;
 if(gh>20.5){ O.last=d.n; return false; }                   // trop tard : ce sera pour un autre jour
 if(rush||visit.on||ui.panel||tutS||modalQ.length||scOn||custs.filter(c=>!c.dead&&c.st!=='pass').length<2) return false;
 if(!ovniSnapOK()){ O.last=d.n; return false; }              // pas de début de journée mis de côté (mise à jour en cours de journée)
 ovniStart(); return true; }

function ovniStart(){ const O=ovS(), d=dayOf(), G=ovniGoal(); O.last=d.n; O.seen=(O.seen||0)+1;
 evStart('ovni'); Object.assign(ev,{ph:'arr',pt:0,goal:G.goal,v:G.v,i0:0,got:0,dn:d.n,pn:1.5}); ovniBanner(); try{ ovniSfx(); }catch(e){} }
// la soucoupe se pose (4 s), puis le message ; le compte à rebours part quand le message est lu
function ovniTick(dt){ const E=ev; E.pt+=dt;
 if(E.ph==='arr'){ if(E.pt>4.2){ E.ph='msg'; queueModal(ovniMsg); } }
 else if(E.ph==='msg'){ if(modalQ.includes(ovniMsg)&&!ui.panel&&!scOn){ const now=performance.now(); if(!E.qw) E.qw=now; else if(now-E.qw>800){ E.qw=0; nextModal(); } } else E.qw=0;
  // le message attend son tour alors que rien n'est affiché : on le montre, mais après 0,8 s seulement (l'affichage normal passe en 0,15 s, deux appels feraient sauter une fenêtre)
  if(!(ui.panel==='custom'&&ui.custom===ovniMsg)&&!modalQ.includes(ovniMsg)){ E.ph='go'; E.i0=ovInc(); E.got=0;
   toast((state.speed|0)>1?'Le défi commence ! Pendant 2 minutes, le temps reste en vitesse normale.':'Le défi commence : les curieux affluent !'); sfx('level');
   const b=$('#evb'); if(b){ b.classList.remove('mini'); clearTimeout(b._t); b._t=setTimeout(()=>{ if(ovOn()) b.classList.add('mini'); },5000); } } }
 else if(E.ph==='go'){ E.t-=dt; E.got=Math.max(0,ovInc()-E.i0);
  // les curieux paient pour photographier la soucoupe : une bulle toutes les 3 secondes environ
  E.pn-=dt; if(E.pn<=0&&E.t>4){ E.pn=2.4+Math.random()*1.2; const s=ovniSpot(); if(s) momAdd('photo',s[0],1.45,s[1],5,{v:E.v}); }
  if(E.got>=E.goal) return evEnd('win');
  if(E.t<=0){ moms=moms.filter(m=>m.k!=='photo'); return evEnd('time'); } }
 E.bt=(E.bt||0)+dt; if(E.bt>.25){ E.bt=0; ovniBanner(); } }
// une place devant le bistrot, près d'un curieux s'il y en a
function ovniSpot(){ const F=evFx&&evFx.k==='ovni'?evFx:null, L=F&&F.cur?F.cur.filter(a=>!a.dead&&!a.hide&&!a.path.length):[];
 const busy=moms.filter(m=>m.k==='photo');
 for(let i=0;i<6;i++){ const p=L.length?(()=>{ const a=pick(L); return [a.fx+.5,a.fy+.5]; })():[DX+.5+rnd(-2.5,4),S+1+rnd(.3,1.6)];
  if(!busy.some(m=>Math.hypot(m.x-p[0],m.z-p[1])<.9)) return p; } return null; }
function ovniFlow(){ return ovOn()&&ev.ph==='go'?2:1; }
function ovniBanner(){ const E=ev; if(!ovOn()) return; const b=$('#evb'); if(!b) return; b.classList.add('ov');
 const go=E.ph==='go', left=Math.max(0,E.goal-E.got), pct=go?Math.min(100,100*E.got/E.goal):0;
 const sub=go?`Encore ${left} pièce${left>1?'s':''}`:E.ph==='msg'?`Gagne ${E.goal} pièces en 2 minutes`:'Elle se pose devant le bistrot…';
 const html=`<span class="evP ovP" aria-hidden="true">${icoSVG('alien')}</span><div><b>${go?'Défi des extraterrestres':'Une soucoupe volante !'}</b><span>${sub}</span>${go?`<em class="${E.t<20?'urg':''}" translate="no">${E.got} / ${E.goal} · ${ovFmt(E.t)}</em>`:''}<i class="evBar"><u style="width:${pct}%"></u></i></div>`;
 if(b._ov!==html){ b._ov=html; b.innerHTML=html; } }
function ovniMsg(){ const E=ev||{goal:0};
 return {title:'Message de l’espace',html:`<div class="tmC ovM"><div class="tmP ovPor" aria-hidden="true">${icoSVG('alien')}</div><div><b style="color:#23753c">Un extraterrestre</b><p>« Terriens ! Notre vaisseau a faim de vos pièces. Gagnez-en ${E.goal} en 2 minutes. Sinon, nous remontons le temps et votre journée recommence depuis le début ! »</p></div></div><p class="sub">Des curieux s’attroupent pour photographier la soucoupe : touche leurs bulles pour encaisser, et fais tourner la salle.</p><div class="avB"><button class="b" data-a="ovnigo">Relever le défi</button></div>`}; }
ACT.ovnigo=()=>{ closeModal(); };
// une photo encaissée (bulle touchée) : compte comme un pourboire, donc dans le défi
function ovniPhoto(m,gx,gy){ const v=m.v||2; earn(v); dayAdd('tip',v); try{ dailyAdd('earned',v); }catch(e){} floatAt(gx,gy,'+'+v,null,true); sparkle(gx,gy,5,'#8dffb0'); sfx('coin');
 spawnPart(GLOW,'#ffffff',m.x,1.1,m.z,0,0,0,.25,1.1,0,true); return true; }

// ---------- la fin ----------
function ovniEnd(E,why){ const O=ovS(); try{ $('#evb').classList.remove('ov'); }catch(e){} moms=moms.filter(m=>m.k!=='photo');
 if(why==='win'){ O.wins=(O.wins||0)+1; const rw=Math.max(25,Math.round(E.goal*.5/5)*5); earn(rw); addXP(30); try{ energyTick(); state.en.v=Math.min(EN_MAX,state.en.v+3); }catch(e){}
  try{ stAdd('ovni'); achSecret('s_ovni'); }catch(e){} sfx('level'); hud(); save();
  rewardShow({chest:false,title:'Défi réussi !',sub:'« Bravo, Terriens ! Le meilleur bistrot de la galaxie. Nous reviendrons. »',items:[{coin:1,n:'+'+rw+' pièces'},{xp:1,n:'+30 XP, +3 d’énergie'}]}); return; }
 if(why!=='time') return;
 // raté : la journée est rembobinée tout de suite (même si le joueur quitte le jeu avant d'avoir lu le message)
 O.fails=(O.fails||0)+1; const n=E.dn||dayOf().n, got=E.got||0, goal=E.goal;
 let ok=false; try{ const s=localStorage.getItem(OV_SS); if(s&&+localStorage.getItem(OV_SN)===n){ wiping=true; localStorage.setItem(SAVE_KEY,s); localStorage.setItem(OV_BACK,String(n)); ok=true; } }catch(e){ wiping=false; }
 if(!ok){ toast('La soucoupe repart en grognant. Ouf, elle n’a pas pu remonter le temps.'); return; }
 sfx('bad'); try{ vib([60,40,60]); }catch(e){}
 const fin=()=>({title:'Trop tard, Terriens !',html:`<div class="tmC ovM"><div class="tmP ovPor" aria-hidden="true">${icoSVG('alien')}</div><div><b style="color:#23753c">Un extraterrestre</b><p>« ${got} pièce${got>1?'s':''} sur ${goal}… Nous remontons le temps ! »</p></div></div><p class="sub">La journée ${n} recommence depuis le début : tout ce qui s’est passé aujourd’hui est effacé.</p><div class="avB"><button class="b" data-a="ovniback">Remonter le temps</button></div>`});
 queueModal(fin);
 // la fenêtre fermée autrement (bouton retour…) : on remonte le temps quand même
 const t=setInterval(()=>{ if((ui.panel==='custom'&&ui.custom===fin)||modalQ.includes(fin)) return; clearInterval(t); ovniRewind(); },500); }
ACT.ovniback=()=>{ try{ closeModal(); }catch(e){} ovniRewind(); };
function ovniRewind(){ if(ovniRewind.on) return; ovniRewind.on=1; wiping=true;
 let w=$('#ovW'); if(!w){ w=document.createElement('div'); w.id='ovW'; document.body.appendChild(w); }
 w.innerHTML='<i aria-hidden="true">'+icoSVG('hour')+'</i><b>Les extraterrestres remontent le temps…</b>'; void w.offsetWidth; w.className='on'; try{ ovniSfx(true); }catch(e){}
 setTimeout(()=>{ try{ location.reload(); }catch(e){} },2300); }
// après le rembobinage : le message, et la soucoupe ne revient pas ce jour-là
function ovniBack(){ let n=0; try{ n=+localStorage.getItem(OV_BACK)||0; }catch(e){} if(!n) return; try{ localStorage.removeItem(OV_BACK); }catch(e){}
 const O=ovS(); O.fail=n; O.last=n; O.pn=n; O.ph=0; O.seen=Math.max(1,O.seen||0); O.fails=(O.fails||0)+1; save();
 queueModal(()=>({title:'La journée recommence',html:`<div class="tmC ovM"><div class="tmP ovPor" aria-hidden="true">${icoSVG('hour')}</div><div><p>Retour au matin du jour ${n}. La soucoupe est repartie, et elle ne reviendra pas aujourd’hui.</p></div></div><div class="avB"><button class="b" data-a="close">Au travail !</button></div>`})); }
{ const t=setInterval(()=>{ try{ if(typeof state==='undefined'||!state||titleOn||scOn||mode!=='play'||document.getElementById('splash')) return; clearInterval(t); ovniBack(); }catch(e){} },800); }

// ---------- un son venu d'ailleurs ----------
function ovniSfx(back){ if(!state||!state.sound||!AC) return;
 if(back){ [880,740,620,520,440,370].forEach((f,i)=>tone(f,i*.11,.16,'sine',.05)); return; }
 [0,.32,.64].forEach((t,i)=>{ tone(660+i*90,t,.22,'sine',.05); tone(990+i*120,t+.12,.2,'triangle',.035); }); }

// ---------- la soucoupe en 3D ----------
function ovniSaucer(){ const g=new THREE.Group(), body=evM('#c9d2dc',{metalness:.6,roughness:.3}), dark=evM('#6f7c89',{metalness:.55,roughness:.35});
 const glass=new THREE.MeshStandardMaterial({color:'#8fe9ff',transparent:true,opacity:.6,roughness:.08,metalness:.1,emissive:'#2bb6d6',emissiveIntensity:.35});
 const disc=mesh(SP(1,28,14),body,0,0,0); disc.scale.set(1.15,.24,1.15); g.add(disc);
 const rim=mesh(new THREE.TorusGeometry(1.1,.055,10,40),dark,0,-.01,0); rim.rotation.x=Math.PI/2; g.add(rim);
 g.add(mesh(new THREE.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2),glass,0,.14,0));
 g.add(mesh(SP(.17,14,10),evM('#7bd66c'),0,.3,0,false));
 for(const x of [-.06,.06]) g.add(mesh(SP(.045,10,8),evM('#151820',{roughness:.2}),x,.33,.13,false));
 const L=[]; for(let i=0;i<10;i++){ const a=i/10*Math.PI*2, l=mesh(SP(.07,8,6),new THREE.MeshStandardMaterial({color:'#ffe27a',emissive:'#ffcc33',emissiveIntensity:2}),Math.cos(a)*1.02,-.03,Math.sin(a)*1.02,false); g.add(l); L.push(l); }
 g.add(mesh(CY(.36,.5,.08,24),new THREE.MeshStandardMaterial({color:'#9ff7b0',emissive:'#5dff8a',emissiveIntensity:1.6}),0,-.21,0,false));
 g.userData.L=L; return g; }
function ovniBeam(){ const m=new THREE.MeshBasicMaterial({color:'#8dffb0',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.AdditiveBlending});
 const b=mesh(new THREE.CylinderGeometry(.34,.85,1,28,1,true),m,0,0,0,false); b.renderOrder=3; return b; }
function ovniAntennae(){ const g=new THREE.Group(), st=evM('#7bd66c'), bl=new THREE.MeshStandardMaterial({color:'#fff59d',emissive:'#ffeb3b',emissiveIntensity:1.4});
 for(const x of [-.07,.07]){ const s=mesh(CY(.012,.012,.2,6),st,x,.98,0,false); s.rotation.z=x>0?-.25:.25; g.add(s); g.add(mesh(SP(.035,8,6),bl,x*1.36,1.08,0,false)); } g.userData.tete=1; return g; }
function ovniFxStart(F){ const ax=DX+.5+2.1, az=S+2.2;
 F.ax=ax; F.az=az; F.cur=[]; F.ufo=ovniSaucer(); F.ufo.position.set(ax-9,10,az-6); fxRoot.add(F.ufo); F.objs.push(F.ufo);
 F.beam=ovniBeam(); fxRoot.add(F.beam); F.objs.push(F.beam); F.beam.visible=false;
 const a=evActor({skin:'#86d96b',hair:'#86d96b',body:'#c9d2dc',pants:'#9aa4b0',tenue:{shoes:'#c9d2dc',hat:null,extras:[],w:.96,h:.94},no:9870,hd:{fem:false,bt:'m',age:0,wr:false,frk:false,lips:null,ear:null,hr:'bald',mous:null,beard:0,glasses:null,eye:'#151820',smile:2,fit:'tee',sl:'long',bot:'pants',col:'ring',btn:0,vest:null,sleeveC:null,lap:false,neckw:null,tail:false,belt:true,neckl:false,sock:null}},ax-.5,S+1,ovniAntennae); a.hide=true; F.acts.push(a); F.al=a;
 evWait(a,3.6,q=>{ q.hide=false; for(let i=0;i<10;i++) spawnPart(GLOW,'#8dffb0',q.fx+.5+rnd(-.3,.3),rnd(.2,1.2),q.fy+.5+rnd(-.3,.3),0,rnd(.3,.9),0,.8,.5,1.2,true); });
 evGo(a,[[DX+1,S+1]],1.1); evWait(a,.1,q=>{ q.rotT=Math.PI; q.hop=.5; });
 try{ incPan=[ax-1,az-2.2]; }catch(e){} }
// les curieux arrivent des deux côtés de la rue avec leur appareil photo
function ovniCrowd(F){ const spots=[[DX-1.6,S+1.6],[DX-.4,S+2.3],[DX+3.4,S+1.4],[DX+4.4,S+2.2],[DX+1.6,S+2.6]];
 spots.forEach((p,i)=>{ const from=i%2?DX+12:DX-11, cols=['#ff5d8f','#ffd23f','#4fc3f7','#ff9a3d','#b388ff'];
  const a=evActor({body:cols[i],hat:null},from,S+1+(i%2?.4:.9),evCam); evPhoto(a); F.acts.push(a); F.cur.push(a);
  evWait(a,i*.9); evGo(a,[[p[0],p[1]]],1.5+Math.random()*.4); evWait(a,.1,q=>{ q.rotT=Math.atan2(F.ax-(q.fx+.5),F.az-(q.fy+.5)); }); }); }
function ovniFxTick(F,dt,T){ const u=F.ufo, ax=F.ax, az=F.az, a=F.al;
 for(const [i,l] of u.userData.L.entries()) l.material.emissiveIntensity=(Math.sin(T*8+i*1.3)>0?2.2:.4);
 u.rotation.y+=dt*(F.out?3:1.2);
 if(!F.out){ const k=Math.min(1,F.t/3.4), e=1-Math.pow(1-k,3);
  u.position.set(ax-9+9*e,10-6.8*e+Math.sin(T*2.2)*.06*k,az-6+6*e);
  const go=ovOn()&&ev.ph==='go', bon=F.t>2.6, bo=bon?Math.min(.32,(F.t-2.6)*.5):0; F.beam.visible=bon; F.beam.material.opacity=go?.1+Math.sin(T*3)*.04:bo;
  if(go&&!F.crowd){ F.crowd=1; ovniCrowd(F); }
  // flashs des appareils photo, et l'extraterrestre qui encourage (ou presse) le joueur
  for(const c of F.cur) if(!c.dead&&!c.path.length&&Math.random()<dt*.5) spawnPart(GLOW,'#ffffff',c.fx+.5,.75,c.fy+.5,0,0,0,.18,.9,0,true);
  if(go&&a&&!a.dead&&!a.path.length&&Math.random()<dt*.22){ a.hop=.45; floatAt(a.fx,a.fy-.8,pick(ev.t<25?['Vite, Terriens !','Tic tac…']:['Bip bip !','Encore des pièces !','Miam…']),'#2c8a47'); } }
 else { if(!F.up){ F.up=1; if(a&&!a.dead){ a.plan.length=0; a.path.length=0; evGo(a,[[ax-.5,S+1]],1.4); evWait(a,.4,q=>{ q.hide=true; for(let i=0;i<8;i++) spawnPart(GLOW,'#8dffb0',q.fx+.5,rnd(.3,1.4),q.fy+.5,0,rnd(.8,1.6),0,.7,.45,1,true); }); }
   for(const c of F.cur){ if(c.dead) continue; c.plan.length=0; c.path.length=0; evWait(c,2.6+Math.random()); evGo(c,[[c.fx<DX?DX-12:DX+13,S+1+(c.fx<DX?.9:.4)]],1.6); } }
  F.beam.visible=F.ot<2.4; F.beam.material.opacity=.28;
  if(F.ot>2.4){ const k=F.ot-2.4; u.position.y+=dt*(2+k*9); u.position.x+=dt*k*7; if(Math.random()<dt*20) spawnPart(GLOW,'#b9ffd0',u.position.x,u.position.y-.2,u.position.z,0,-.6,0,.5,.6,1.5,true); }
  if(F.ot>9) return evFxEnd(); }
 F.beam.position.set(u.position.x,(u.position.y-.25)/2,u.position.z); F.beam.scale.set(1,Math.max(.01,u.position.y-.25),1); }
