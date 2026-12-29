/* =========================================================
   LE JOUEUR D'ABORD (v0.99.64)
   Retours de joueurs : « on ne comprend pas pourquoi on joue », « trop simple », « on a laissé le jeu jouer tout seul ».
   Mesuré avant : sans rien toucher, 64 clients servis le premier jour, aucun de perdu, et le chapitre 1 se remplissait seul.
   Pour une NOUVELLE partie seulement (state.im, posé par debutFresh ; une ancienne partie ne l'a pas et ne change pas) :
   - le prologue tient en trois pages, et chacune se tourne par un geste (déchirer l'avis de saisie…) ;
   - à la porte, c'est le joueur qui accueille ; sans lui, les clients repartent. Après deux tablées perdues sans un seul toucher,
     le jeu se met en pause et Odette demande s'il est là. Le serveur prend le relais à la fin du chapitre 1 (au plus tard le jour 4) ;
   - de temps en temps, un client demande conseil : deux plats, un bon choix, un mauvais ;
   - le but reste à l'écran : 500 pièces pour M. Pinson le premier soir, puis la dette d'Odette.
   state.im = { acc:1 (le serveur accueille), ech:1 (première échéance payée), q:conseils donnés }
   ========================================================= */
const IM_ECH=500, IM_ATT=30;      // première échéance ; secondes (réelles) avant qu'un client repart faute d'accueil
const IM_PRO=['M. Pinson, de la banque, cloue un avis de saisie sur la porte du bistrot de Mamie Odette. Demain, il change les serrures.',
 'Odette est tombée malade et a tout dépensé pour se soigner. Mais il y a trois ans, elle a mis le bistrot à ton nom : personne ne peut le saisir si tu reprends la dette.',
 '« Voilà ce que c’était. Rembourse la banque, retrouve les pages de mon carnet, et fais revenir la foule. »'];
const imAvis=()=>{ const f='<span>Chez Odette</span><b>AVIS DE SAISIE</b><u>50 000 pièces</u>'; return `<div class="imAvis"><div class="imA">${f}</div><div class="imB" aria-hidden="true">${f}</div></div>`; };
const imActe=()=>'<div class="inDeed"><u>Acte de propriété</u><span>Établissement</span><b>Bistrot « Chez Odette »</b><span>Propriétaire</span><b class="inYou">Toi</b><em>Signé : Odette, il y a trois ans</em></div><div class="inDebt">Dette à reprendre<b data-cnt="50000">0</b></div>';
// une page du prologue se tourne : l'avis se déchire d'abord
function imGeste(el,s,go){ audioInit(); if(!s||el._im) return; if(!s.tear){ sfx('pop'); return go(); }
 el._im=1; const a=el.querySelector('.imAvis'); if(a) a.classList.add('rip'); sfx('bad'); if(navigator.vibrate) try{ navigator.vibrate(30); }catch(e){} setTimeout(()=>{ el._im=0; if(el.isConnected&&!el.classList.contains('out')) go(); },750); }

// ---------- l'accueil ----------
const imOn=()=>!!(state&&state.im)&&!warming&&!cine;
const imAcc=()=>imOn()&&!state.im.acc&&!rush&&!TG.solo;
let imGel=false, imSeuls=0;
addEventListener('pointerdown',()=>{ imSeuls=0; },true);
{ const f=update; update=function(){ if(imGel) return; return f.apply(this,arguments); }; }
{ const f=greetJob; greetJob=function(){ if(imAcc()) return false; return f.apply(this,arguments); }; }
// un client attend à la porte (appelé par updCust à chaque image) : vrai tant qu'il faut l'attendre
function imHost(c,dt){ if(!imAcc()||c.hostBy) return false; if(TG.on||tutS||ui.panel) return true;
 c.imT=(c.imT||0)+dt/gameSpeed(); if(c.imT<IM_ATT) return true;
 const g=c.grp?c.grp.m.filter(m=>!m.dead&&(m.st==='host'||m.st==='look')):[c]; for(const m of g) angry(m); floatAt(c.fx,c.fy-.6,'Personne ?','#c0392b');
 if(++imSeuls>=2) imPause(); return true; }
const imPart=c=>Math.max(0,100-100*(c.imT||0)/IM_ATT);
function imCarte(html,fini){ const el=document.createElement('div'); el.className='imC'; el.setAttribute('role','dialog'); el.innerHTML='<div class="imBox">'+html+'</div>'; document.body.appendChild(el); document.body.classList.add('imc'); imGel=true;
 el.addEventListener('click',e=>{ const b=e.target.closest('[data-i]'); if(!b) return; el.remove(); document.body.classList.remove('imc'); imGel=false; audioInit(); fini(+b.dataset.i); }); return el; }
const imQui=(k,t)=>`<div class="imWho"><img src="${foodThumbs['who:'+k]||''}" alt=""><p>${t}</p></div>`;
function imPause(){ if(imGel) return; imSeuls=0; imCarte(imQui('o','Tu es là ? Il n’y a personne à la porte, et les clients repartent. J’ai arrêté l’horloge en t’attendant.')+'<div class="imBt"><button class="b green" data-i="0">Je suis là !</button></div>',()=>sfx('pop')); }

// ---------- le conseil : quel plat pour ce client ? ----------
const IM_ENV={Plat:['J’ai marché toute la journée. Je meurs de faim !','Je n’ai rien avalé depuis hier. Il me faut du solide !'],'Entrée':['Je voudrais quelque chose de léger, s’il vous plaît.','Une petite faim, pas plus. Que me conseillez-vous ?'],Dessert:['J’ai envie de sucré. Vous avez quelque chose ?','C’est l’heure du goûter ! Qu’est-ce que vous me proposez ?']};
function imChoix(){ let m=menuNow(); const cs=L=>[...new Set(L.map(id=>DISHM[id].c))].filter(k=>IM_ENV[k]); if(cs(m).length<2) m=state.menu; const C=cs(m); if(C.length<2) return null;
 const k=pick(C), bon=pick(m.filter(id=>DISHM[id].c===k)), non=pick(m.filter(id=>DISHM[id].c!==k&&IM_ENV[DISHM[id].c])); return {t:pick(IM_ENV[k]),bon,L:Math.random()<.5?[bon,non]:[non,bon]}; }
let imQT=20; const IM_ACC=8;      // tablées accueillies avant que le serveur prenne le relais (v0.99.66 : « trop de touchers » ; avant, tout le chapitre 1)
function imTick(dt){ if(!imOn()) return;
 if(!state.im.acc&&state.tuto&&((state.im.a||0)>=IM_ACC||(state.story&&state.story.ch>=1)||dayOf().n>=4)&&!ui.panel&&!scBusy()&&!modalQ.length){ state.im.acc=1; save(); const w=state.staff.find(s=>s.role==='waiter');
  if(w) queueModal(()=>({title:'Ton équipe progresse',html:`<div class="hero"><img class="fi" style="width:96px;height:96px" src="${staffImg(w)}" alt=""></div><p class="center"><b>L’accueil est assuré</b></p><p class="center">Ton serveur t’a bien regardé faire : il accueille maintenant les clients à la porte. Tu peux toujours y aller avant lui.</p><p class="center"><button class="b green" data-a="close">Bravo !</button></p>`})); }
 for(const c of custs) if(c.imQ>0&&(c.imQ-=dt/gameSpeed())<=0) c.imQ=0;      // on ne l'a pas conseillé : le serveur prend la commande, sans suite fâcheuse
 if(TG.on||rush||mode!=='play') return; imQT-=dt/gameSpeed(); if(imQT>0) return;
 const c=custs.find(c=>c.st==='order'&&!c.orderBy&&!c.grp&&!c.dead&&c.table&&c.imQ===undefined&&!c.nb&&!c.vip); if(!c||!imChoix()){ imQT=3; return; }
 c.imQ=18; imQT=dayOf().n<=3?70:150; }
const imDem=c=>!!(c&&c.imQ>0&&c.st==='order');
{ const f=update; update=function(dt){ try{ imTick(dt); }catch(e){ console.warn(e); } return f.apply(this,arguments); }; }
{ const f=orderJob; orderJob=function(a,only){ if(only&&imDem(only)) return false; return f.apply(this,arguments); }; }
// le joueur touche un client qui demande conseil ; rend vrai si la carte s'ouvre
function imTap(c){ if(!imOn()||imGel) return false; if(TG.on&&c.tg===1&&!c.imD) c.imQ=1; if(!imDem(c)) return false; const Q=imChoix(); if(!Q){ c.imQ=0; return false; }
 imCarte('<small>Que lui conseilles-tu ?</small><p class="imDit">'+Q.t+'</p><div class="imPl">'+Q.L.map((id,i)=>`<button data-i="${i}" data-ok="${id===Q.bon?1:0}">${foodIcon(DISHM[id].e)}<b>${DISHM[id].n}</b></button>`).join('')+'</div>',i=>{
  if(c.dead||c.st!=='order') return; const ok=Q.L[i]===Q.bon; c.imQ=0; c.imD=Q.L[i]; c.imOk=ok?1:-1; state.im.q=(state.im.q||0)+1; dailyAdd('help',1); if(ok){ addXP(2); sparkle(c.fx,c.fy,8); }
  sfx(ok?'level':'bad'); floatAt(c.fx,c.fy,ok?'Parfait !':'Bof…',ok?'#2f9e63':'#b26a00'); placeOrder(c); });
 return true; }
{ const f=pickDish; pickDish=function(c){ return c&&c.imD?c.imD:f.apply(this,arguments); }; }
{ const f=onlyDrink; onlyDrink=function(c){ return c&&c.imD?false:f.apply(this,arguments); }; }
{ const f=evSat; evSat=function(c){ return f(c)+(c.imOk?c.imOk*15:0); }; }
{ const f=evBonus; evBonus=function(c,d){ return f(c,d)+(c.imOk>0&&d?Math.max(5,Math.round(dishPrice(d)*.5)):0); }; }

// ---------- le but, toujours visible ----------
function imBut(){ if(!state||!state.im) return null; const left=debtLeft(); if(!state.im.ech) return {k:'ech',t:'M. Pinson, ce soir',v:Math.max(0,Math.min(IM_ECH,Math.floor(state.coins))),n:IM_ECH}; return left>0?{k:'dette',t:'Dette d’Odette',v:DEBT0-left,n:DEBT0}:null; }
const imButTxt=B=>B.k==='ech'?fmt(B.v)+' / '+fmt(B.n):fmt(B.n-B.v);
const imButHTML=()=>{ const B=imBut(); return B?`<span class="imG"><b>${B.t}</b><i class="coin sm"></i><em>${imButTxt(B)}</em></span>`:''; };
function imPourquoi(){ if(!state.im) return ''; const left=debtLeft(), p=(state.story&&state.story.pages)||0, n=SAGA.length, L=(t,v,m,x)=>`<div class="imL"><span>${t}</span><b>${x}</b><div class="bar"><i style="width:${Math.min(100,100*v/m)}%"></i></div></div>`;
 return `<div class="imP"><b>Sauve le bistrot de Mamie Odette</b>${state.im.ech?'':L('Pour M. Pinson, ce soir',Math.max(0,state.coins),IM_ECH,imButTxt(imBut()))}${L('Dette remboursée',DEBT0-left,DEBT0,fmt(DEBT0-left)+' / '+fmt(DEBT0))}${L('Pages du carnet retrouvées',p,n,p+' / '+n)}</div>`; }
{ const f=PANELS.today; PANELS.today=function(){ const r=f.apply(this,arguments); r.html=imPourquoi()+r.html; return r; }; }
// le soir : M. Pinson passe avant le bilan
{ const f=dayEnd; dayEnd=function(){ if(!state.im||state.im.ech) return f.apply(this,arguments); const p=ui.panel; ui.panel='im'; let r; try{ r=f.apply(this,arguments); }finally{ ui.panel=p; } try{ imEcheance(); }catch(e){ console.warn(e); nextModal(); } return r; }; }      // le bilan attend derrière la visite
function imEcheance(){ const ok=state.coins>=IM_ECH&&debtLeft()>=IM_ECH, c=Math.max(0,Math.floor(state.coins));
 if(ok){ state.coins-=IM_ECH; state.debt=debtLeft()-IM_ECH; state.day.c0=state.coins; state.im.ech=1; save(); hud(); }
 queueFirst(()=>({title:'La visite de M. Pinson',html:imQui('p',ok?'« Cinq cents pièces, le compte y est. Je range l’avis de saisie… pour l’instant. »':'« Il me fallait 500 pièces. Je repasserai demain soir. Ne me faites pas ressortir les serrures. »')+(ok?`<div class="imTam">PAYÉ</div><p class="center">Première échéance réglée. La dette descend à <b>${fmt(debtLeft())}</b></p>`:`<p class="center">En caisse ce soir : <b>${fmt(c)}</b></p><p class="center sub">Accueille vite, conseille bien et touche les pourboires : chaque client content rapporte plus.</p>`)+`<p class="center"><button class="b green" data-a="close">Voir le bilan</button></p>`})); }

/* ---------- LE BISTROT SANS LE JOUEUR (v0.99.65, revu en v0.99.66), pour toutes les parties ----------
   v0.99.65 : presque plus rien au bout d'une minute sans toucher. Retour des joueurs : « on ne peut pas laisser le jeu tourner tout seul
   15 minutes et faire autre chose ». Trois temps, comptés à la montre (pas au temps du jeu) :
   - imRal=0 : le joueur est là (dernier toucher il y a moins de IM_VEILLE) ;
   - imRal=1 : pendant IM_SEUL (15 minutes), l'équipe tient la salle. Moins de clients, elle règle les imprévus, mais ni pourboire du
     patron, ni défi, ni événement : jouer rapporte nettement plus. Les fenêtres et les scènes attendent le retour du joueur ;
   - imRal=2 : ensuite, le ralenti de la v0.99.65 (presque plus de clients, horloge dix fois plus lente).
   L'appli passée en arrière-plan compte pareil (imAbsence) : 15 minutes au plus, et la journée avance d'autant.
   Rien de tout cela pendant le tutoriel, un coup de feu ou une visite, ni tant que le joueur accueille lui-même (là, c'est imPause). */
let IM_VEILLE=90000, IM_SEUL=900000, imVu=performance.now(), imRal=0, imS0=null;
const IM_LENT=.1, IM_FLUX=[1,.6,.05], IM_SALLE=.33;      // l'horloge au ralenti ; les arrivées selon imRal ; la part de la salle que l'équipe seule remplit
const imLent=()=>imRal===2?IM_LENT:1, imFlux=()=>IM_FLUX[imRal], imEquipe=()=>imRal>0;
const imPlaces=()=>imRal===1?Math.max(2,Math.ceil(seatCount()*IM_SALLE)):seatCount()+queueCap();      // (le débit suit les places, pas les arrivées : la salle est presque toujours pleine)
const imReveil=()=>{ imVu=performance.now(); if(imRal) imRalenti(0); };
for(const e of ['pointerdown','keydown','wheel']) addEventListener(e,imReveil,true);
const imVeillePas=()=>!state||!state.tuto||warming||cine||mode!=='play'||!isOpen()||rush||TG.on||tutS||visit.on||VZ.on||imGel||imAcc();
function imRalenti(o){ const av=imRal; imRal=o; let el=document.getElementById('imRal');
 if(o&&!el){ el=document.createElement('div'); el.id='imRal'; el.setAttribute('role','status'); document.body.appendChild(el); }
 if(o) el.innerHTML=o===1?'<b>Ton équipe tient la salle</b>':'<b>Service au ralenti</b><span>Touche l’écran pour relancer la salle</span>';
 if(el){ el.classList.toggle('on',o>0); el.classList.toggle('p',o===1); }
 if(!av&&o) imS0={t:performance.now(),e:state.earned};
 if(o===1) for(const I of incs) if(!I.done) incEnd(I);      // l'équipe s'en occupe : ni récompense, ni punition
 if(!o){ spawnT=Math.min(spawnT,1.5); const S=imS0; imS0=null; if(S&&performance.now()-S.t>60000) imRetour((performance.now()-S.t)/60000,state.earned-S.e); if(modalQ.length) setTimeout(nextModal,700); } }
// un peu après : le toucher du retour peut lui-même annoncer quelque chose (un client, un employé), qui effacerait ce message
const imRetour=(mn,g)=>{ if(g>=1) setTimeout(()=>toast('Ton équipe a tenu la salle : +'+fmt(Math.floor(g))+' pièces en '+Math.max(1,Math.round(mn))+' min.'),600); };
{ const f=update; update=function(){ if(imVeillePas()){ imVu=performance.now(); if(imRal) imRalenti(0); } else { const t=performance.now()-imVu, n=t<IM_VEILLE?0:t<IM_VEILLE+IM_SEUL?1:2; if(n>imRal) imRalenti(n); } return f.apply(this,arguments); }; }
// sans le joueur : pas de nouvel événement ni de défi, et les fenêtres attendent son retour
{ const f=evTick; evTick=function(){ if(imEquipe()&&!ev) return; return f.apply(this,arguments); }; }
{ const f=dxTick; dxTick=function(){ if(imEquipe()&&!dx&&!dxMsg) return; return f.apply(this,arguments); }; }
{ const f=nextModal; nextModal=function(){ if(imEquipe()&&!dayOf().night) return; return f.apply(this,arguments); }; }
// l'appli en arrière-plan (ou l'écran éteint) : le jeu est arrêté ; au retour, l'équipe rend ses comptes, à moitié de ce que rapporte la journée
function imAbsence(s){ s=Math.min(s,IM_SEUL/1000); if(s<60||imVeillePas()||ev) return 0; const d=dayOf(); if(d.night||d.closing) return 0;
 s=Math.min(s,DAY_LEN-60-d.t); if(s<30) return 0; const I=d.inc||{}, H=(d.hist||[]).slice(-1)[0], jour=(I.food||0)+(I.drink||0)+(I.tip||0);
 const r=d.t>180?jour/d.t:H?H.rev*.6/DAY_LEN:0, g=Math.floor(r*.5*s); if(g<1) return 0;
 earn(g); dayAdd('food',g); dailyAdd('earned',g); d.t+=s; save(); hud(); imRetour(s/60,g); return g; }
let imBg=0;
{ const f=appPause; appPause=function(){ if(!appBg) imBg=Date.now(); return f.apply(this,arguments); }; }
{ const f=appResume; appResume=function(){ const b=appBg?imBg:0; const r=f.apply(this,arguments); if(b){ imReveil(); imBg=0; try{ imAbsence((Date.now()-b)/1000); }catch(e){ console.warn(e); } } return r; }; }

/* ---------- MOINS DE TOUCHERS (v0.99.66), sauf en difficulté Chef ----------
   La caisse demandait à elle seule près de 190 touchers par journée de 20 minutes. Après un encaissement, l'équipe tient la caisse
   IM_CAISSE secondes et met de côté le pourboire du patron (state.inc.pot) : le toucher suivant le rapporte en entier, avec les tables qui attendent. */
const IM_CAISSE=30; let imCz=0;
const imCaisse=()=>imCz>0&&incDiff()===1&&!rush&&!TG.on&&!tutS;
{ const f=incCashTick; incCashTick=function(rt,live){ if(imCz>0&&live) imCz-=rt; const seul=imEquipe()&&incDiff()===1;
 if((seul||imCaisse())&&incCash()) for(const c of custs) if(c.st==='bill'&&!c.dead&&!c.dash&&!c.cashOff&&!c.nb&&c.cashT===undefined){ incStaffPays(c); if(!seul) c.pot=1; }
 return f.apply(this,arguments); }; }
{ const f=momTip; momTip=function(c,price){ if(c&&c.pot){ c.pot=0; const s=incS(); s.pot=(s.pot||0)+Math.max(1,Math.round(price*.25)); return; } return f.apply(this,arguments); }; }
{ const f=incCashTap; incCashTap=function(c){ const n=state.coins, r=f.apply(this,arguments); if(state.coins===n||incDiff()!==1) return r; imCz=IM_CAISSE; const s=incS(), p=s.pot||0;
 if(p>0){ s.pot=0; earn(p); dayAdd('tip',p); dailyAdd('earned',p); floatAt(c.fx,c.fy-1.9,'Pourboires : +'+fmt(p),null,true); hud(); } return r; }; }
// un seul toucher ramasse tous les pourboires posés sur les tables
{ const f=momTap; momTap=function(id){ const m=moms.find(m=>m.id===id); if(m&&m.k==='tip') for(const x of moms) if(x!==m&&x.k==='tip'&&x.t>0){ m.v+=x.v; x.v=0; x.t=0; dailyAdd('gest',1); } return f.apply(this,arguments); }; }
