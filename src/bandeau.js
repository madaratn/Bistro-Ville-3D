/* =========================================================
   LE BANDEAU DU CLASSEMENT (v0.99.67, refait en v0.99.69 et v0.99.70)
   Demande : « comment je vais me comparer avec les autres joueurs », un classement qui défile de droite à gauche sous le menu.
   - une ligne tout en bas de l'écran, sous le menu (qui remonte d'autant : body.bd, src/bandeau.css) ;
   - le classement est celui de la Ville (mpRank : points de la semaine), avec le niveau de chaque bistrot. Toucher la case du joueur l'ouvre ;
   - v0.99.69 : une case par bistrot (visage, nom, niveau et points dessous), or, argent et bronze pour les trois premiers, puis tous
     les autres jusqu'au dernier ; à gauche, une case fixe pour le joueur ;
   - hors ligne, il n'y a que des voisins inventés : le titre, toujours visible, le dit. En ligne, chaque voisin du jeu est signalé ;
   - pas encore installé en ville : la case du joueur n'a pas de rang, mais l'invitation à entrer au classement.
     Rien n'est envoyé nulle part tant qu'il ne s'installe pas lui-même ;
   - v0.99.70 : il se fait glisser au doigt. Le toucher l'arrête, il repart six secondes après le dernier geste ; le bouton à droite
     l'arrête pour de bon (optG('bd')). Toucher une case ouvre la fiche du bistrot, avec « Visiter » ;
   - le texte ne change qu'entre deux tours, ou à l'arrêt quand personne n'y touche. Animations réduites : il ne défile pas, il tourne par pages.
   ========================================================= */
const BDR={el:null,key:'',next:null,page:0,PX:42,x:0,t:0,raf:0,main:0,sel:null,ATT:6000,peu:false,h:'',l:0};      // PX : pixels par seconde ; x : position du défilé ; main : dernier geste du joueur ; ATT : attente avant de repartir ; peu : tout tient à l'écran, rien à faire défiler (v0.99.75)
// le visage d'un bistrot : une des icônes du profil. Le joueur a la sienne ; un voisin du jeu garde toujours la même
const bdIc=p=>{ if(p.me) return pfIc(); if(p.ic) return p.ic; const K=PF_K.filter(k=>!PF_PLATS[k]); let n=7; for(const c of String(p.id)) n=(n*31+c.charCodeAt(0))>>>0; return K[n%K.length]; };
const bdListe=()=>(rgVu()?RG.L:mpRank()).map((p,k)=>[p,k]);      // de vrais joueurs quand on participe (src/rang.js)
const bdRang=()=>{ if(rgVu()) return RG.moi?[RG.moi.rang-1,RG.moi.p]:[-1,0]; const R=mpRank(), i=R.findIndex(p=>p.me); return [i,i>=0?R[i].p:0]; };
const bdNiv=(lv,p)=>`<span class="bdN"><i>Niv. ${lv}</i><u>${fmt(p)} points</u></span>`;
function bdItem(p,i){ return `<button class="bdI r${Math.min(i,3)}${p.me?' me':''}" data-bd="${mpEsc(p.id)}"><span class="bdH"><em>${i+1}</em>${pfImg(bdIc(p))}<b translate="no">${mpEsc(p.n)}</b></span>${bdNiv(p.me?state.level:p.lv,p.p)}${p.npc&&NET.kind!=='local'?'<s>voisin du jeu</s>':''}</button>`; }
// la case fixe, à gauche : le joueur, son rang, son niveau et ses points, sans attendre que le défilé passe par lui
function bdMoi(){ const [i,pts]=bdRang(); return `<span class="bdH">${i>=0?`<em>${i+1}</em>`:''}${pfImg(pfIc())}<b>${i>=0?'Toi':'Niv. '+state.level}</b></span>${i>=0?bdNiv(state.level,pts):'<span class="bdN"><u>Entrer au classement</u></span>'}`; }
const bdW=()=>BDR.el.querySelector('.bdW'), bdStop=()=>!!optG('bd',0), bdTenu=()=>performance.now()-BDR.main<BDR.ATT;
const bdTour=()=>FL.calme()||BDR.peu?0:bdW().firstChild.scrollWidth/2;      // la longueur d'un tour
// deux fois la même suite : le défilé se raccorde sans saut. La deuxième est cachée aux lecteurs d'écran et au clavier
// v0.99.75 : quand il y a si peu de bistrots que tout tient à l'écran, chacun n'est montré qu'une fois, sans défiler
function bdPose(h,garde){ BDR.next=null; BDR.h=h; const w=bdW(), t=w.firstChild, x=garde?w.scrollLeft:0; t.innerHTML=h; BDR.l=w.clientWidth; BDR.peu=!!BDR.l&&t.scrollWidth<=BDR.l; BDR.el.classList.toggle('peu',BDR.peu); if(!BDR.peu) t.innerHTML=h+(FL.calme()?'':`<span class="bdD" aria-hidden="true">${h.replace(/<button /g,'<button tabindex="-1" ')}</span>`); BDR.page=0; w.scrollLeft=BDR.x=x; }
function bdPas(t){ BDR.raf=0; const b=BDR.el; if(!b||b.classList.contains('hide')||bdStop()||BDR.peu||FL.calme()) return; BDR.raf=requestAnimationFrame(bdPas);
 const w=bdW(), dt=Math.min(.4,Math.max(0,(t-BDR.t)/1000)); BDR.t=t; if(bdTenu()){ BDR.x=w.scrollLeft; return; }
 const L=bdTour(); if(!L) return; BDR.x+=BDR.PX*dt; if(BDR.x>=L){ if(BDR.next) bdPose(BDR.next); else BDR.x-=L; } w.scrollLeft=BDR.x; }
function bdBouton(){ const s=bdStop(), p=BDR.el.querySelector('.bdP'), k=LANG+s; if(p._k===k) return; p._k=k; p.setAttribute('aria-label',accT(s?'Faire défiler le classement':'Arrêter le classement'));
 p.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${s?'M7 4.5v15l12.5-7.5z':'M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z'}"/></svg>`; }
function bdCree(){ const b=BDR.el=document.createElement('div'); b.id='bdR'; b.className='hide'; b.setAttribute('role','region'); b.setAttribute('aria-label','Classement des bistrots');
 b.innerHTML='<button class="bdM"></button><span class="bdE"></span><span class="bdW"><span class="bdT"></span></span><button class="bdP"></button>'; document.body.appendChild(b);
 const w=bdW(), main=()=>{ BDR.main=performance.now(); };
 for(const k of ['pointerdown','touchstart','touchmove','touchend']) w.addEventListener(k,main,{passive:true});
 w.addEventListener('scroll',()=>{ if(Math.abs(w.scrollLeft-BDR.x)>2) main(); },{passive:true});      // l'élan du doigt continue : on attend la fin
 w.addEventListener('wheel',e=>{ main(); if(!e.deltaX) w.scrollLeft+=e.deltaY; },{passive:true});
 w.addEventListener('focusin',e=>{ if(e.target.matches(':focus-visible')) main(); });
 b.addEventListener('click',e=>{ const t=e.target.closest('button'); if(!t) return; try{ audioInit(); }catch(err){} sfx('pop');
  if(t.classList.contains('bdP')){ optS('bd',bdStop()?0:1); BDR.main=0; bdMaj(); }
  else if(t.dataset.bd){ if(!bdFiche(t.dataset.bd)) return; BDR.sel=t.dataset.bd; openPanel('bistrot'); }
  else openPanel('ville',RG_URL||mpJoined()?'rang':'carte'); }); }
// la fiche d'un bistrot touché dans le défilé : son rang, et « Visiter » tout de suite
const bdFiche=id=>rgFiche(id)||MP.byId.get(id);
PANELS.bistrot=()=>{ const p=bdFiche(BDR.sel); return {title:'Classement des bistrots',html:(p?p.rg?rgCarte(p):mpCard(p):'<p class="center sub">Ce bistrot a quitté la ville.</p>')+'<p class="center"><button class="b alt sm" data-a="bdtout">Voir tout le classement</button></p>'}; };
PICON.bistrot=PICON.ville; ACT.bdtout=()=>{ MP.sub=rgVu()?'v':'j'; openPanel('ville','rang'); };
function bdMaj(){ if(!BDR.el) bdCree(); const b=BDR.el;
 // une nouvelle partie garde l'écran simple : le bandeau arrive au niveau 2, une fois le tutoriel fini
 const on=mode==='play'&&!!state.tuto&&!tutS&&state.level>=2&&!scOn&&!cine&&!titleOn&&MP.on&&MP.all.length>0&&innerHeight>520;      // téléphone couché : la salle d'abord
 b.classList.toggle('hide',!on); document.body.classList.toggle('bd',on); if(!on) return; if(RG_URL) rgVif();
 const m=b.firstChild, mh=bdMoi(); if(m._h!==LANG+mh){ m._h=LANG+mh; m.innerHTML=mh; }
 const e=m.nextSibling, et=!rgVu()&&NET.kind==='local'?'Classement · voisins du jeu':'Classement de la semaine'; if(e._t!==et){ e._t=et; e.textContent=et; }
 const h=bdListe().map(x=>bdItem(x[0],x[1])).join(''), k=NET.kind+LANG+h; if(k!==BDR.key){ const tout=!BDR.key||BDR.et!==et; BDR.key=k; BDR.et=et; BDR.next=h; if(tout) bdPose(h); }
 if(BDR.next&&(bdStop()||BDR.peu||FL.calme())&&!bdTenu()) bdPose(BDR.next,true);
 else if(BDR.h&&bdW().clientWidth!==BDR.l) bdPose(BDR.next||BDR.h,true);      // téléphone plié, déplié ou tourné
 bdBouton(); if(!BDR.raf&&!bdStop()&&!BDR.peu&&!FL.calme()){ BDR.t=performance.now(); BDR.raf=requestAnimationFrame(bdPas); }
 if(FL.calme()&&!BDR.peu&&!bdStop()&&!bdTenu()&&++BDR.page%5===0){ const w=bdW(), I=[...w.querySelectorAll('.bdI')]; if(I.length) w.scrollLeft=BDR.x=I[(BDR.page/5)%I.length].offsetLeft-4; BDR.x=w.scrollLeft; } }
setInterval(()=>{ try{ if(state) bdMaj(); }catch(e){ console.warn('bandeau',e); } },1000);
INC_HUD.push('#bdR');
// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function bdInit(vieux){ if(state.bd67) return ''; state.bd67=1; return vieux?'<div class="row"><div class="emo">🏆</div><div class="info"><div class="t">Le classement défile sous le menu</div><div class="sub">Les bistrots de la Ville, leur niveau et leurs points de la semaine. Fais-le glisser au doigt, et touche un bistrot pour le visiter.</div></div></div>':''; }
