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
let imQT=20;
function imTick(dt){ if(!imOn()) return;
 if(!state.im.acc&&state.tuto&&((state.story&&state.story.ch>=1)||dayOf().n>=4)&&!ui.panel&&!scBusy()&&!modalQ.length){ state.im.acc=1; save(); const w=state.staff.find(s=>s.role==='waiter');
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

/* ---------- LE BISTROT NE GAGNE PLUS TOUT SEUL (v0.99.65), pour toutes les parties ----------
   Choix de Sally : le jeu reste facile, mais il ne rapporte presque rien quand personne ne touche l'écran.
   Après IM_VEILLE sans un toucher, le service tourne au ralenti : presque plus de clients (salle et terrasse), et l'horloge ralentit
   aussi, pour que les salaires du soir ne ruinent pas une partie laissée ouverte. Un toucher, et tout repart.
   Le temps est celui de la montre, pas celui du jeu. Pas de ralenti pendant le tutoriel, un coup de feu ou une visite,
   ni tant que le joueur accueille lui-même (là, c'est imPause qui l'attend). */
let IM_VEILLE=60000, imVu=performance.now(), imRal=false;
const IM_LENT=.1, IM_FLUX=.05;      // l'horloge ; les arrivées (moitié moins encore : une salle vide se remplit plus vite, par tablées)
const imReveil=()=>{ imVu=performance.now(); if(imRal) imRalenti(false); };
for(const e of ['pointerdown','keydown','wheel']) addEventListener(e,imReveil,true);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) imReveil(); });
const imLent=()=>imRal?IM_LENT:1, imFlux=()=>imRal?IM_FLUX:1;
const imVeillePas=()=>!state||!state.tuto||warming||cine||mode!=='play'||!isOpen()||rush||TG.on||tutS||visit.on||VZ.on||imGel||imAcc();
function imRalenti(o){ imRal=o; let el=document.getElementById('imRal');
 if(o&&!el){ el=document.createElement('div'); el.id='imRal'; el.setAttribute('role','status'); el.innerHTML='<b>Service au ralenti</b><span>Touche l’écran pour relancer la salle</span>'; document.body.appendChild(el); }
 if(el) el.classList.toggle('on',o); if(!o) spawnT=Math.min(spawnT,1.5); }
{ const f=update; update=function(){ const non=imVeillePas(); if(non){ imVu=performance.now(); if(imRal) imRalenti(false); } else if(!imRal&&performance.now()-imVu>=IM_VEILLE) imRalenti(true); return f.apply(this,arguments); }; }
