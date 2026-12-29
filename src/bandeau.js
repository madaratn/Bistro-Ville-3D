/* =========================================================
   LE BANDEAU DU CLASSEMENT (v0.99.67, refait en v0.99.69)
   Demande : « comment je vais me comparer avec les autres joueurs », un classement qui défile de droite à gauche sous le menu.
   - une ligne tout en bas de l'écran, sous le menu (qui remonte d'autant : body.bd, src/bandeau.css) ;
   - le classement est celui de la Ville (mpRank : points de la semaine), avec le niveau de chaque bistrot. Toucher le bandeau l'ouvre ;
   - v0.99.69 : une case par bistrot (visage, nom, niveau et points dessous), or, argent et bronze pour les trois premiers, puis tous
     les autres jusqu'au dernier ; à gauche, une case fixe pour le joueur ;
   - hors ligne, il n'y a que des voisins inventés : le titre, toujours visible, le dit. En ligne, chaque voisin du jeu est signalé ;
   - pas encore installé en ville : la case du joueur n'a pas de rang, mais l'invitation à entrer au classement.
     Rien n'est envoyé nulle part tant qu'il ne s'installe pas lui-même ;
   - le texte ne change qu'entre deux tours, pour ne pas sauter sous les yeux. Animations réduites : il ne défile pas, il tourne par pages.
   ========================================================= */
const BDR={el:null,key:'',next:null,page:0,PX:42};      // PX : pixels par seconde
// le visage d'un bistrot : une des icônes du profil. Le joueur a la sienne ; un voisin du jeu garde toujours la même
const bdIc=p=>{ if(p.me) return pfIc(); if(p.ic) return p.ic; const K=PF_K.filter(k=>!PF_PLATS[k]); let n=7; for(const c of String(p.id)) n=(n*31+c.charCodeAt(0))>>>0; return K[n%K.length]; };
const bdListe=()=>(rgVu()?RG.L:mpRank()).map((p,k)=>[p,k]);      // de vrais joueurs quand on participe (src/rang.js)
const bdRang=()=>{ if(rgVu()) return RG.moi?[RG.moi.rang-1,RG.moi.p]:[-1,0]; const R=mpRank(), i=R.findIndex(p=>p.me); return [i,i>=0?R[i].p:0]; };
const bdNiv=(lv,p)=>`<span class="bdN"><i>Niv. ${lv}</i><u>${fmt(p)} points</u></span>`;
function bdItem(p,i){ return `<span class="bdI r${Math.min(i,3)}${p.me?' me':''}"><span class="bdH"><em>${i+1}</em>${pfImg(bdIc(p))}<b translate="no">${mpEsc(p.n)}</b></span>${bdNiv(p.me?state.level:p.lv,p.p)}${p.npc&&NET.kind!=='local'?'<s>voisin du jeu</s>':''}</span>`; }
// la case fixe, à gauche : le joueur, son rang, son niveau et ses points, sans attendre que le défilé passe par lui
function bdMoi(){ const [i,pts]=bdRang(); return `<span class="bdH">${i>=0?`<em>${i+1}</em>`:''}${pfImg(pfIc())}<b>${i>=0?'Toi':'Niv. '+state.level}</b></span>${i>=0?bdNiv(state.level,pts):'<span class="bdN"><u>Entrer au classement</u></span>'}`; }
function bdPose(h){ BDR.next=null; const w=BDR.el.querySelector('.bdW'), t=w.firstChild; t.innerHTML=h+(FL.calme()?'':h);      // deux fois la même suite : le défilé (translateX -50 %) se raccorde sans saut
 BDR.page=0; t.style.transform=''; requestAnimationFrame(()=>{ if(t.scrollWidth) t.style.animationDuration=Math.max(12,Math.round(t.scrollWidth/2/BDR.PX))+'s'; }); }
function bdCree(){ const b=BDR.el=document.createElement('button'); b.id='bdR'; b.className='hide'; b.setAttribute('aria-label','Classement des bistrots');
 b.innerHTML='<span class="bdM" aria-hidden="true"></span><span class="bdE"></span><span class="bdW" aria-hidden="true"><span class="bdT"></span></span>'; document.body.appendChild(b);
 b.querySelector('.bdT').addEventListener('animationiteration',()=>{ if(BDR.next) bdPose(BDR.next); });
 b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); openPanel('ville',RG_URL||mpJoined()?'rang':'carte'); }); }
function bdMaj(){ if(!BDR.el) bdCree(); const b=BDR.el;
 // une nouvelle partie garde l'écran simple : le bandeau arrive au niveau 2, une fois le tutoriel fini
 const on=mode==='play'&&!!state.tuto&&!tutS&&state.level>=2&&!scOn&&!cine&&!titleOn&&MP.on&&MP.all.length>0&&innerHeight>520;      // téléphone couché : la salle d'abord
 b.classList.toggle('hide',!on); document.body.classList.toggle('bd',on); if(!on) return;
 const m=b.firstChild, mh=bdMoi(); if(m._h!==LANG+mh){ m._h=LANG+mh; m.innerHTML=mh; }
 const e=m.nextSibling, et=!rgVu()&&NET.kind==='local'?'Classement · voisins du jeu':'Classement de la semaine'; if(e._t!==et){ e._t=et; e.textContent=et; }
 const h=bdListe().map(x=>bdItem(x[0],x[1])).join(''), k=NET.kind+LANG+h; if(k!==BDR.key){ const tout=!BDR.key||BDR.et!==et; BDR.key=k; BDR.et=et; if(tout||FL.calme()) bdPose(h); else BDR.next=h; }
 if(FL.calme()&&++BDR.page%5===0){ const w=b.querySelector('.bdW'), I=[...w.firstChild.children]; if(I.length) w.firstChild.style.transform=`translateX(${-I[(BDR.page/5)%I.length].offsetLeft}px)`; } }
setInterval(()=>{ try{ if(state) bdMaj(); }catch(e){ console.warn('bandeau',e); } },1000);
INC_HUD.push('#bdR');
// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function bdInit(vieux){ if(state.bd67) return ''; state.bd67=1; return vieux?'<div class="row"><div class="emo">🏆</div><div class="info"><div class="t">Le classement défile sous le menu</div><div class="sub">Les bistrots de la Ville, leur niveau et leurs points de la semaine. Touche le bandeau pour ouvrir la Ville et y installer le tien.</div></div></div>':''; }
