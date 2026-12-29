/* =========================================================
   LE BANDEAU DU CLASSEMENT (v0.99.67)
   Demande : « comment je vais me comparer avec les autres joueurs », un classement qui défile de droite à gauche sous le menu.
   - une ligne tout en bas de l'écran, sous le menu (qui remonte d'autant : body.bd, src/bandeau.css) ;
   - le classement est celui de la Ville (mpRank : points de la semaine), avec le niveau de chaque bistrot. Toucher le bandeau l'ouvre ;
   - hors ligne, il n'y a que des voisins inventés : l'étiquette de gauche, toujours visible, le dit. En ligne, chaque voisin du jeu est signalé ;
   - pas encore installé en ville : le bistrot du joueur passe en premier, sans rang, avec l'invitation à entrer au classement.
     Rien n'est envoyé nulle part tant qu'il ne s'installe pas lui-même ;
   - le texte ne change qu'entre deux tours, pour ne pas sauter sous les yeux. Animations réduites : il ne défile pas, il tourne par pages.
   ========================================================= */
const BDR={el:null,key:'',next:null,page:0,TOP:10,PX:38};      // PX : pixels par seconde
function bdListe(){ if(rgVu()){ const L=RG.L.slice(0,BDR.TOP).map((p,k)=>[p,k]); if(RG.moi&&!L.some(x=>x[0].me)) L.unshift([RG.moi,RG.moi.rang-1]); return L; }      // de vrais joueurs (src/rang.js)
 const R=mpRank(), i=R.findIndex(p=>p.me), L=[]; if(i>=BDR.TOP) L.push([R[i],i]); R.slice(0,BDR.TOP).forEach((p,k)=>L.push([p,k])); if(i<0) L.unshift([null,-1]); return L; }
function bdItem(p,i){ const nom=t=>`<b translate="no">${mpEsc(t)}</b>`;
 if(!p) return `<span class="bdI me">${nom(mpTxt(state.name,18))}<i>Niv. ${state.level}</i><u>Touche ici pour entrer au classement</u></span>`;
 return `<span class="bdI${p.me?' me':''}"><em class="r${Math.min(i,3)}">${i+1}</em>${nom(p.n)}<i>Niv. ${p.me?state.level:p.lv}</i><u>${fmt(p.p)} points</u>${p.npc&&NET.kind!=='local'?'<s>voisin du jeu</s>':''}</span>`; }
function bdPose(h){ BDR.next=null; const w=BDR.el.querySelector('.bdW'), t=w.firstChild; t.innerHTML=h+(FL.calme()?'':h);      // deux fois la même suite : le défilé (translateX -50 %) se raccorde sans saut
 BDR.page=0; t.style.transform=''; requestAnimationFrame(()=>{ if(t.scrollWidth) t.style.animationDuration=Math.max(12,Math.round(t.scrollWidth/2/BDR.PX))+'s'; }); }
function bdCree(){ const b=BDR.el=document.createElement('button'); b.id='bdR'; b.className='hide'; b.setAttribute('aria-label','Classement des bistrots');
 b.innerHTML='<span class="bdE"></span><span class="bdW" aria-hidden="true"><span class="bdT"></span></span>'; document.body.appendChild(b);
 b.querySelector('.bdT').addEventListener('animationiteration',()=>{ if(BDR.next) bdPose(BDR.next); });
 b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); openPanel('ville',RG_URL||mpJoined()?'rang':'carte'); }); }
function bdMaj(){ if(!BDR.el) bdCree(); const b=BDR.el;
 // une nouvelle partie garde l'écran simple : le bandeau arrive au niveau 2, une fois le tutoriel fini
 const on=mode==='play'&&!!state.tuto&&!tutS&&state.level>=2&&!scOn&&!cine&&!titleOn&&MP.on&&MP.all.length>0;
 b.classList.toggle('hide',!on); document.body.classList.toggle('bd',on); if(!on) return;
 const e=b.firstChild, et=!rgVu()&&NET.kind==='local'?'Voisins du jeu':'Classement'; if(e._t!==et){ e._t=et; e.textContent=et; }
 const h=bdListe().map(x=>bdItem(x[0],x[1])).join(''), k=NET.kind+LANG+h; if(k!==BDR.key){ const tout=!BDR.key||BDR.et!==et; BDR.key=k; BDR.et=et; if(tout||FL.calme()) bdPose(h); else BDR.next=h; }
 if(FL.calme()&&++BDR.page%5===0){ const w=b.querySelector('.bdW'), I=[...w.firstChild.children]; if(I.length) w.firstChild.style.transform=`translateX(${-I[(BDR.page/5)%I.length].offsetLeft}px)`; } }
setInterval(()=>{ try{ if(state) bdMaj(); }catch(e){ console.warn('bandeau',e); } },1000);
INC_HUD.push('#bdR');
// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function bdInit(vieux){ if(state.bd67) return ''; state.bd67=1; return vieux?'<div class="row"><div class="emo">🏆</div><div class="info"><div class="t">Le classement défile sous le menu</div><div class="sub">Les bistrots de la Ville, leur niveau et leurs points de la semaine. Touche le bandeau pour ouvrir la Ville et y installer le tien.</div></div></div>':''; }
