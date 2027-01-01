/* =========================================================
   LA VIE DES PERSONNAGES (v0.99.92) : le regard, le visage, l'humeur, et une allure à chacun
   ---------------------------------------------------------
   Demande de Sally (1er janvier) : « ajouter un petit peu plus de vie aux personnages, un petit peu plus de réalisme ».
     1. viCar()    le caractère : dos, balancement des bras, vivacité, paupières. Toujours le même pour une même personne ;
     2. viRegard() qui ou quoi il regarde : les yeux partent d'abord, la tête suit, puis le buste ;
     3. viHumeur() ce qu'il ressent, de 0 à 1, qui monte et redescend au lieu de sauter d'un visage à l'autre ;
     4. hdFace()   le visage qui en découle : paupières, sourcils, bouche.
   Rien ici ne change le jeu : ni patience, ni vitesse, ni sauvegarde.
   ========================================================= */
const VI={haut:1-VI_OS,bas:1.5};
// ---------- les paupières ----------
// c : paupière du haut (0 grande ouverte, 1 fermée) ; l : paupière du bas (0 au repos, 1 remontée). c=VI_RIRE et l=1 : les yeux rieurs, en arc.
const VI_RIRE=.385;
function viPaup(B,c,l){ c=clamp(c,-.06,1); l=clamp(Math.max(l,(c-.6)*.7),0,1); const zc=.0105*Math.sin(Math.max(0,c)*Math.PI), zl=.009*Math.min(1,l*1.6), ferme=clamp((c+l*.62-.74)/.25,0,1); for(const s of ['R','L']){ const h=B['cil'+s], b=B['bas'+s]; h.scale.y=1-VI.haut*c; h.position.z=zc; b.scale.y=1-VI.bas*l; b.position.z=zl; B['iris'+s].position.z=-.012*ferme; } }      // (l'iris rentre sous la paupière qui se ferme)
// un clignement : 50 millièmes pour fermer, le double pour rouvrir ; parfois deux de suite
function viCligne(o,dt,viv){ o.blinkT-=dt; if(o.blinkT<=0) o.blinkT=Math.random()<.16?.3:rnd(1.8,5.6)/(viv||1); const t=o.blinkT; return t>.17?0:Math.min(1,(.17-t)/.045+.25,t/.1+.12); }

// ---------- le caractère ----------
function viCar(a,o){ const S=o.S, r=seeded((a.id||(a.s?a.s.id:3)||1)*53+17), e=()=>r()*2-1; r(); const c={dos:e()*.03,bras:1+e()*.24,pen:e()*.045,viv:1+e()*.17,rire:.1+r()*.3,pau:S.fem?.05+r()*.07:.08+r()*.1,rou:e(),cur:.7+r()*.6};
 if(S.age===2){ c.dos+=.075; c.bras*=.68; c.viv*=.8; c.pau+=.1; } if(S.kid){ c.dos-=.015; c.bras*=1.25; c.viv*=1.3; c.pau=.02; c.rire+=.15; c.cur*=1.5; } return c; }
function viEtat(a,o){ return o.vi||(o.vi={c:viCar(a,o),q:null,qT:0,t:rnd(.5,3),mx:0,my:0,mT:0,ex:0,ey:0,dy:0,dp:0,ev:0,evT:rnd(.5,2),hoc:0,hoD:1,hoT:rnd(1,3),sal:-99,sou:0,tr:0,eff:0,J:0,C:0,P:0,S:0,ri:0,sur:0,del:0,th:0,mg:false,mo:0,mw:1,vT:0,vw:1,vh:0,pa:0,paT:1,as:0,asT:rnd(2,6),hv:0}); }

// ---------- le regard ----------
const viTaille=(a,o)=>o.root.position.y+(a.sitting?.66:.78)*o.sc;
// où est-il, vu d'ici ? [angle, hauteur, distance]
const _vr=[0,0,0];
function viVers(a,o,q){ const p=aObjs.get(q); if(!p||p.on===false||!p.root||!p.sc) return null; const dx=p.root.position.x-o.root.position.x, dz=p.root.position.z-o.root.position.z, d=Math.hypot(dx,dz); if(d<.25) return null; _vr[0]=angDiff(o.root.rotation.y,Math.atan2(dx,dz)); _vr[1]=clamp(-Math.atan2(viTaille(q,p)-viTaille(a,o),d)*.75,-.4,.35); _vr[2]=d; return _vr; }
// qui mérite un coup d'œil ? Quelqu'un qui bouge ou qui porte un plat attire plus que les autres
function viChoix(a,o,loin,large){ let best=null, bs=0; for(const L of [crew,custs]) for(const q of L){ if(q===a||q.dead||q.hide||q.spawnWait) continue; const dx=q.fx-a.fx, dz=q.fy-a.fy; if(Math.abs(dx)>loin||Math.abs(dz)>loin) continue; const r=viVers(a,o,q); if(!r||r[2]>loin||Math.abs(r[0])>large) continue; const s=(1.4-r[2]/loin)*(q.moving?1.7:1)*(q.carry?1.6:1)*(q.hop>0||q.pkN>0?2.2:1)*(.35+Math.random()); if(s>bs){ bs=s; best=q; } } return best; }
function viRegard(a,o,dt,T,hT,pit,C){ const V=viEtat(a,o), D=GSD, c=V.c, impose=D.yaw!==null||D.pit!==null; if(D.yaw!==null) hT=D.yaw; if(D.pit!==null) pit=D.pit;
 const cause=!!(a.lookAt&&a.sitting), ecoute=cause&&!a.talk&&!!a.lookAt.talk, occupe=!!(a.s&&a.job), mains=D.R.dur||D.L.dur; V.t-=dt; V.mT-=dt; V.sou=Math.max(0,V.sou-dt); V.hoc=Math.max(0,V.hoc-dt);
 // il choisit qui regarder ; au travail, ce n'est qu'un coup d'œil
 if(V.q&&((V.qT-=dt)<=0||V.q.dead||a.seq)) V.q=null;
 if(!V.q&&V.t<=0&&!a.seq&&!cause&&!D.vif){ const mv=C.mv>.5; V.q=occupe||mv?viChoix(a,o,3,1):viChoix(a,o,a.sitting?4.2:6,1.15); V.qT=occupe||mv?rnd(.55,1.1):rnd(.9,2.6); V.t=V.qT+(occupe?rnd(3.5,8):mv?rnd(1.2,3):rnd(.8,3.4))/c.cur; }
 let y=hT, p=pit, franc=false; const r=V.q&&viVers(a,o,V.q); if(r){ if(Math.abs(r[0])>1.3) V.q=null; else { y=r[0]; p=r[1]; franc=true;
   // deux regards qui se croisent de près : un petit signe de tête et un sourire, pas plus d'une fois toutes les quinze secondes
   if(r[2]<2.3&&T-V.sal>15&&!a.sitting&&(a.s||V.q.s)&&!(a.pat<45)){ const o2=aObjs.get(V.q), V2=o2&&o2.vi, r2=V2&&viVers(V.q,o2,a); if(r2&&Math.abs(r2[0])<1.1&&!(V.q.pat<45)&&V.q.mood!=='angry'){ V.sal=T; V.sou=1.5; V.hoc=V.hoD=.7; V.qT=Math.max(V.qT,1); if(T-V2.sal>6){ V2.sal=T; V2.sou=1.5; if(!V.q.seq&&!o2.gs.pg&&V.q.st!=='eat'){ V2.q=a; V2.qT=1.1; V2.hoc=V2.hoD=.7; } } } } } }
 // en parlant, on cherche ses mots en regardant ailleurs ; en écoutant, presque jamais. Celui qui écoute hoche la tête
 if(cause){ V.evT-=dt; if(V.evT<=0){ if(V.ev){ V.ev=0; V.evT=a.talk?rnd(.9,2.2):rnd(2.5,5); } else { V.ev=(Math.random()<.5?-1:1)*rnd(.22,.5); V.evP=rnd(-.16,.1); V.evT=rnd(.4,1); } } if(V.ev){ y+=V.ev; p+=V.evP; }
  if(ecoute){ V.hoT-=dt; if(V.hoT<=0){ V.hoT=rnd(1.6,4); V.hoc=V.hoD=Math.random()<.4?1.1:.6; } } } else V.ev=0;
 if(V.hoc>0){ const u=1-V.hoc/V.hoD; p+=Math.sin(u*Math.PI*(V.hoD>1?4:2))*.11*Math.sin(u*Math.PI); }
 if(V.del>0) p-=.05;
 // les petits sauts de l'œil : il ne reste jamais fixe plus d'une seconde et demie
 if(V.mT<=0){ V.mT=rnd(.25,1.5); const k=mains&&!franc?.5:1; V.mx=(Math.random()+Math.random()-1)*.17*k; V.my=(Math.random()+Math.random()-1)*.1*k; }
 // l'œil part d'un coup, la tête fait le reste du chemin
 const qe=Math.min(1,dt*30); V.ex+=(clamp((y+V.mx-o.yaw)/.5,-1,1)-V.ex)*qe; V.ey+=(clamp((o.pit-p-V.my)/.42,-1,1)-V.ey)*qe;
 const G=o.gs, part=impose&&!franc?1:Math.abs(y)<.2?.6:.88, w=7.2*c.viv; if(!V.hy){ V.hy=[o.yaw,0]; V.hp=[o.pit,0]; } const y0=o.yaw; gsR(V.hy,y*part,w,.86,dt); gsR(V.hp,p,w*1.1,.9,dt); o.yaw=V.hy[0]; o.pit=V.hp[0];
 if(dt>0) V.hv+=(clamp((o.yaw-y0)/dt,-4,4)-V.hv)*Math.min(1,dt*9);
 V.tr+=((mains||C.mv>.3?0:clamp(o.yaw*.24,-.2,.2))-V.tr)*Math.min(1,dt*3);      // le buste accompagne (gsPose, à l'image suivante)
 return y; }

// ---------- l'humeur ----------
function viHumeur(a,o,dt,F){ const V=viEtat(a,o), c=V.c, att=!a.s&&a.pat!==undefined&&(a.st==='wait'||a.st==='order'||a.st==='queue'||a.st==='bill'), pa=att?clamp((62-a.pat)/62,0,1):0;
 if(a.thankT>0&&!(V.th>0)){ V.sur=.42; } V.th=a.thankT>0?a.thankT:0; V.sur=Math.max(0,V.sur-dt);
 // la bouchée qui fait plaisir : il ferme les yeux un instant
 const mg=!!GSD.mange&&F.eatSt; if(V.mg&&!mg&&V.del<=0&&Math.random()<.34) V.del=rnd(.8,1.3); V.mg=mg; V.del=F.eatSt?Math.max(0,V.del-dt):0;
 let J=c.rire, C=0, P=0, S=V.sur>0?1:0, ri=0;
 if(a.s){ const m=(a.s.mo===undefined?70:a.s.mo); J+=(m-60)/170; if(m<35) P=.35; if(a.wave>0) J=.85; if(a.job&&!a.moving) J*=.6; }
 if(a.mood==='happy') J=.8; else if(a.mood==='angry'){ J=0; C=.9; } else if(a.mood==='sad'){ J=0; P=.85; }
 if(F.talking||a.lookAt&&a.sitting) J=Math.max(J,.42); if(F.eatSt) J=Math.max(J,.4); if(V.sou>0) J=Math.max(J,.8);
 if(att&&a.mood!=='happy'){ J*=1-Math.min(1,pa*1.6); if(a.pat<35) C=Math.max(C,.3+(35-a.pat)/50); else if(pa>.2) P=Math.max(P,pa*.5); }
 if(a.st==='look'&&a.t>.6) S=Math.max(S,.5);
 if(F.laughing||a.pkN>0||o.pxH||V.th>0&&V.sur<=0) ri=1; else if(V.del>0) ri=.9;
 const q=Math.min(1,dt*5), v=Math.min(1,dt*13); V.J+=((ri?1:J)-V.J)*q; V.C+=(C-V.C)*q; V.P+=(P-V.P)*q; V.S+=(S-V.S)*v; V.ri+=(ri-V.ri)*v; return V; }

// ---------- le visage (le corps, lui, est animé par src/gestes.js) ----------
// les formes que prend une bouche qui parle : [largeur, ouverture]
const VI_SONS=[[1,.8],[.68,.95],[1.1,.45],[.56,.6],[.95,.06],[1.04,.62],[.74,.3]];
function hdFace(a,o,dt,T,F){ const B=o.B, id=a.id||(a.s?a.s.id:3); F.eatSt=a.st==='eat'&&a.sitting; const V=viHumeur(a,o,dt,F), c=V.c, hid=.001, cl=viCligne(o,dt,c.viv);
 // les yeux : la paupière suit le regard, s'alourdit de fatigue, se plisse de joie ou d'agacement
 const las=a.s&&a.s.mo<45?(45-a.s.mo)/45*.2:0, r=V.ri; let h=c.pau+las+V.C*.13+V.P*.1+Math.max(0,-V.ey)*.2-Math.max(0,V.ey)*.05-V.S*.16, b=V.J*.3+V.C*.24; h+=(VI_RIRE-h)*r; b+=(1-b)*r; h=Math.max(h,cl*(1-r));
 const gx=V.ex*.0112*(1-r), gy=V.ey*.0088*(1-r); B.irisR.position.set(gx,gy,0); B.irisL.position.set(gx,gy,0); viPaup(B,h,b*(1-cl*.4));
 // les sourcils : ils montent d'étonnement, appuient les mots, et parfois un seul se lève
 V.asT-=dt; if(V.asT<=0){ V.as=V.as?0:(a.talk||a.lookAt||V.q)&&Math.random()<.6?(c.rou>0?1:-1):0; V.asT=V.as?rnd(.5,1.2):rnd(2,6); } V.asv=(V.asv||0)+(V.as-(V.asv||0))*Math.min(1,dt*10);
 const q=Math.min(1,dt*9), bz=V.C*.36-V.P*.3-V.S*.07-V.J*.03, by=V.J*.0035+V.S*.013-V.C*.0065+(F.talking?Math.max(0,Math.sin(T*2.1+id)*Math.sin(T*.9))*.006:0)+V.ey*.002; o.bz=(o.bz||0)+(bz-(o.bz||0))*q; o.by=(o.by||0)+(by-(o.by||0))*q;
 B.browL.rotation.z=o.bz; B.browR.rotation.z=-o.bz; B.browL.position.y=o.by0+o.by+Math.max(0,V.asv)*.0075; B.browR.position.y=o.by0+o.by+Math.max(0,-V.asv)*.0075;
 // la bouche : des syllabes et des silences quand il parle, une vraie bouchée quand il mange
 let mo=0, mw=1; if(F.laughing){ mo=1.05+.14*Math.sin(T*17); mw=1.16; } else if(F.talking){ V.paT-=dt; if(V.paT<=0){ V.pa=!V.pa; V.paT=V.pa?rnd(.2,.5):rnd(.9,2.3); } V.vT-=dt; if(V.vT<=0){ const s=VI_SONS[Math.floor(Math.random()*VI_SONS.length)]; V.vT=rnd(.08,.17); V.vw=s[0]; V.vh=s[1]; } if(!V.pa){ mo=V.vh; mw=V.vw; } } else if(F.eating){ mo=.85; mw=.84; } else if(V.S>.2){ mo=.55*V.S; mw=.62; } else if(a.pkCh>0){ mo=.5+.4*Math.sin(T*9+id); mw=1.1; }
 const qm=Math.min(1,dt*24); V.mo+=(mo-V.mo)*qm; V.mw+=(mw-V.mw)*qm; const mache=F.chew&&V.mo<.15&&V.del<=0||F.chew&&V.del>0&&Math.sin(T*3)>0;
 if(V.mo>.13){ B.mOpen.scale.set(V.mw,V.mo,1); B.mSmile.scale.setScalar(hid); }
 else { const s=V.J*1.05-V.C*.75-V.P*.7+.12, k=Math.abs(s); B.mOpen.scale.setScalar(hid); B.mSmile.scale.set((s<0?.82:.84+.34*Math.min(1,k))+(mache?Math.sin(T*6.5+id)*.07:0),.26+.8*Math.min(1,k)+(mache?Math.sin(T*6.5+id)*.16:0),1); B.mSmile.rotation.z=(s<0?Math.PI:0)+c.rou*.05; B.mSmile.position.x=mache?Math.sin(T*3.25+id)*.0045:0; }
 // les cheveux suivent le mouvement, et la tête qui tourne
 const hs=clamp(-(o.spd||0)*.22,-.5,0)+Math.sin((o.wph||0)*2)*.07*o.mv+Math.sin(T*1.3+id)*.025; B.hair1.rotation.x=hs+(o.S.hr==='long'?clamp(-(o.pit+(o.P.lean||0))*.62,-.45,.3):0); B.hair2.rotation.x=hs; const hz=Math.sin(T*1.1+id)*.03, hv=clamp(V.hv*.07,-.2,.2); B.hair1.rotation.z=hz+hv; B.hair2.rotation.z=-hz+hv; }

// ---------- l'allure ----------
// le souffle : on inspire, on expire plus lentement, et plus fort après avoir marché
function viSouffle(a,o,dt,T){ const V=viEtat(a,o), id=a.id||(a.s?a.s.id:3); V.eff+=((o.mv>.5?1:0)-V.eff)*Math.min(1,dt*(o.mv>.5?.25:.12)); V.sp=(V.sp===undefined?id*1.7:V.sp)+dt*(1.5+.9*V.eff)*(.85+.15*V.c.viv); return 1+(Math.sin(V.sp+.35*Math.sin(V.sp)))*(.0115+.008*V.eff); }
// appelé par gsPose après la marche : chacun se tient et marche à sa façon
function viAllure(a,o,G,D,T,C){ const V=viEtat(a,o), c=V.c, mv=C.mv, ph=C.ph*6.2832; D.tw+=V.tr; if(o.S.px) return; D.lean+=c.dos*(C.seated?.5:1); D.rol+=c.pen; D.rl+=c.rou*.014*(1-mv);
 if(mv>.05&&!C.seated){ if(o.S.kid){ D.by+=.012*Math.abs(Math.sin(ph))*mv; D.rol+=.05*Math.cos(ph)*mv; } else if(o.S.age===2){ D.bx*=1.35; D.wr*=1.3; } else { D.bx*=1+c.rou*.3; D.tw*=1+c.rou*.22; } }
 if(C.seated&&o.S.kid&&a.pat>40) D.bal=1; }

// ---------- à table, entre deux choses ----------
const viTable=o=>gsHaut(o,.42)+.012;
Object.assign(GS_PETITS,{
 a_cheveux:{d:2.3,f(D,u,T,a,o){ const e=gsBosse(.06,.26,.6,.86,u), g=gsLis(.3,.62,u); gR(.12+.055*e,.44+.155*e,.19-.1*e-.05*g*e,[-.45,.85,-.2-.3*g],[-.75,0,-.6],.35,0,[1,-.5,-.1]); D.R.mx=1.3; D.rol+=-.1*e; D.pit=.06*e; }},      // une mèche derrière l'oreille
 a_tapote:{d:2.8,f(D,u,T,a,o){ const y=viTable(o), q=gsFrac(u*7); gR(.07,y+.006,.225,[-.35,-.25,.9],BAS,.18+.34*Math.abs(Math.sin(q*Math.PI))); gL(.06,y,.205,[-.6,-.1,.8],BAS,.35); }},      // les doigts pianotent
 a_accoude:{d:5.2,f(D,u,T,a,o){ const y=viTable(o), e=gsBosse(0,.14,.86,1,u); gR(.0,y+.012,.2,[-.9,0,.35],BAS,.25); gL(-.02,y+.035,.215,[-.9,0,.3],BAS,.3); D.lean+=.12*e; D.sh=.006*e; }},      // les bras croisés sur la table
 a_recule:{d:4.6,f(D,u,T,a,o){ const e=gsBosse(0,.16,.84,1,u); gR(.07,.27,.12,[-.3,-.2,1],BAS,.3); gL(.07,.27,.12,[-.3,-.2,1],BAS,.3); D.lean-=.15*e; D.sh=.014*gsBosse(.08,.24,.28,.5,u); }},      // il s'adosse et souffle
 a_ventre:{d:3,f(D,u,T,a,o){ const e=gsBosse(.04,.18,.84,.98,u); gR(.03,.335+.008*Math.sin(u*30),.175,[-.9,-.2,.2],VERS,.2); gL(.07,.27,.12,[-.3,-.2,1],BAS,.3); D.lean-=.12*e; }},      // qu'est-ce qu'on a bien mangé
 a_serviette:{d:2.1,f(D,u,T,a,o){ const y=viTable(o), e=gsBosse(.1,.34,.68,.9,u); gL(.09-.075*e,y+.03+(.548-y-.03)*e+Math.sin(u*34)*.007*e,.24-.04*e,[-.6,.35*e,.6-.6*e],[-.5,-.2,-.8],.7,0,[.8,-.7,.1]); D.L.mx=1.35; gR(.085,y+.03,.215,[-.3,-.3,.9],[-.75,-.35,0],.9); D.outil2='serviette'; D.pit=.06; }}
});
const VI_ATTENTE=['a_cheveux','a_tapote','a_accoude','a_recule'], VI_FINI=['a_ventre','a_recule','a_accoude'], VI_REPAS=['a_serviette'];
GSO.serviette=s=>{ const g=new THREE.Group(), a=M('#fffdf8',{roughness:.95}), c=mesh(SP(1,10,7),a,0,0,0,false); c.scale.set(.016,.046,.042); const l=mesh(SP(1,9,6),M('#c8423a',{roughness:.95}),0,-.03,0,false); l.scale.set(.0165,.006,.03); g.add(c,l); g.position.set(.024*s,-.052,.004); return g; };

// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function viInit(vieux){ if(state.vi92) return ''; state.vi92=1; return vieux?'<div class="row"><div class="emo">🙂</div><div class="info"><div class="t">Des personnages plus vivants</div><div class="sub">Ils se regardent, se saluent, clignent des yeux pour de vrai et montrent ce qu’ils ressentent. Zoome sur une table pour les voir de près.</div></div></div>':''; }
