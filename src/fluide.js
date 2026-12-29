/* =========================================================
   DES MENUS PLUS FLUIDES (v0.99.34)
   - une fenêtre qui se ferme glisse vers le bas au lieu de disparaître d'un coup. C'est une copie qui joue la sortie :
     la vraie fenêtre est déjà fermée, rien ne change pour le jeu ;
   - changer d'onglet fait glisser le contenu du côté où l'on va, et un glissement du doigt à gauche ou à droite change d'onglet ;
   - tirer l'en-tête vers le bas ferme la fenêtre ;
   - tant qu'une fenêtre couvre l'écran, la salle en 3D n'est redessinée que 20 fois par seconde : le téléphone garde sa
     puissance pour le menu (voir flSkip, appelé dans la boucle du jeu) ;
   - un petit retour tactile à chaque bouton d'une fenêtre.
   Réglage du téléphone « réduire les animations » : pas de glissements, tout le reste fonctionne.
   ========================================================= */
const FL={dir:0,nog:0,lr:0,calme:()=>{ try{ return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches); }catch(e){ return false; } }};
// la salle derrière une fenêtre : 20 images par seconde au plus (les scènes de l'histoire gardent toutes leurs images).
// Compté en temps et non en images : un téléphone déjà lent n'y perd rien.
function flSkip(){ try{ if(!ui.panel||ui.panel==='scene'||mode!=='play'||cine||scOn||$('#modal').classList.contains('hide')) return false;
  const now=performance.now(); if(now-FL.lr<46) return true; FL.lr=now; return false; }catch(e){ return false; } }

// ---------- la sortie : une copie de la fenêtre glisse vers le bas et s'efface ----------
{ const M=$('#modal'), f=closeModal;
  closeModal=function(){ let g=null;
    if(!FL.nog&&!FL.calme()&&!scOn&&!M.classList.contains('hide')){ try{ const s=M.querySelector('.sheet'), r=s.getBoundingClientRect();
      if(r.height>60){ const c=s.cloneNode(true); c.classList.remove('fresh','tabL','tabR'); c.style.width=r.width+'px'; c.style.maxHeight=r.height+'px';
        const A=s.querySelectorAll('canvas'), B=c.querySelectorAll('canvas'); if(A.length&&A.length<=24) A.forEach((cv,i)=>{ try{ B[i].getContext('2d').drawImage(cv,0,0); }catch(e){} });   // un canvas copié est vide : on y recopie l'image
        g=document.createElement('div'); g.id='mGhost'; g.setAttribute('aria-hidden','true'); g.appendChild(c); g._st=$('#mc').scrollTop; } }catch(e){ g=null; } }
    const r=f.apply(this,arguments);
    if(g&&M.classList.contains('hide')){ try{ document.querySelectorAll('#mGhost').forEach(x=>x.remove()); M.insertAdjacentElement('afterend',g);   // après la vraie fenêtre : $('#mc') reste celui du jeu
      const m2=g.querySelector('#mc'); if(m2) m2.scrollTop=g._st; setTimeout(()=>{ try{ g.remove(); }catch(e){} },240); }catch(e){} }
    return r; }; }

// ---------- le toucher qui ouvre une fenêtre ne la touche pas (v0.99.80) ----------
// Toucher la salle ou la place ouvre la fenêtre dès que le doigt se lève ; le navigateur envoie ensuite le « clic » du même toucher, qui tombe
// sur la fenêtre à peine ouverte. Sur le fond, il la refermait aussitôt (les étals d'Albert et de Zoé, dont la fenêtre est courte) ; sur un
// bouton, il l'aurait pressé. Juste après l'ouverture, un clic dont le doigt ne s'est pas posé sur la fenêtre est donc ignoré.
// (v0.99.81 : tout se passe sur la fenêtre elle-même ; rien n'écoute les touchers du reste de l'écran)
{ const M=$('#modal'); let vu=!M.classList.contains('hide'), ouv=0;      // ouv : l'heure d'ouverture, tant que le doigt ne s'est pas posé dessus
  new MutationObserver(()=>{ const v=!M.classList.contains('hide'); if(v!==vu){ vu=v; ouv=v?performance.now():0; } }).observe(M,{attributes:true,attributeFilter:['class']});
  M.addEventListener('pointerdown',()=>{ ouv=0; },true);
  M.addEventListener('click',e=>{ if(ouv&&e.isTrusted&&e.detail&&performance.now()-ouv<1000){ e.stopImmediatePropagation(); e.preventDefault(); } },true); }

// ---------- les onglets : le contenu arrive du côté où l'on va ----------
{ const f=ACT.tab;
  ACT.tab=function(v){ let d=0; try{ const L=TABS[ui.panel]||[], i0=L.findIndex(t=>t[0]===ui.tab), i1=L.findIndex(t=>t[0]===v); d=i1>i0?1:i1<i0?-1:0; }catch(e){}
    const r=f.apply(this,arguments);
    try{ const s=document.querySelector('#modal .sheet'); s.classList.remove('tabL','tabR'); if(d&&!FL.calme()){ void s.offsetWidth; s.classList.add(d>0?'tabR':'tabL'); clearTimeout(FL.tt); FL.tt=setTimeout(()=>s.classList.remove('tabL','tabR'),320); }
      const on=document.querySelector('#tabs button.on'); if(on&&on.scrollIntoView) on.scrollIntoView({inline:'nearest',block:'nearest'}); }catch(e){}
    return r; }; }

// ---------- le doigt : glisser à gauche ou à droite change d'onglet, tirer l'en-tête vers le bas ferme ----------
{ const M=$('#modal'), mc=$('#mc'), sheet=M.querySelector('.sheet'), mh=M.querySelector('.mh'); let t0=null, d0=null;
  const defile=el=>{ for(let e=el;e&&e!==mc;e=e.parentElement){ if(e.scrollWidth>e.clientWidth+6){ const o=getComputedStyle(e).overflowX; if(o==='auto'||o==='scroll') return true; } } return false; };
  mc.addEventListener('touchstart',e=>{ t0=null; if(e.touches.length!==1||!TABS[ui.panel]) return; const t=e.touches[0], el=e.target;
    if(!el||!el.closest||el.closest('input,textarea,select,canvas,[data-noswipe]')||defile(el)) return; t0={x:t.clientX,y:t.clientY,t:performance.now()}; },{passive:true});
  mc.addEventListener('touchend',e=>{ const s=t0; t0=null; if(!s||!e.changedTouches.length) return; const t=e.changedTouches[0], dx=t.clientX-s.x, dy=t.clientY-s.y;
    if(Math.abs(dx)<64||Math.abs(dx)<2.4*Math.abs(dy)||performance.now()-s.t>650) return;
    try{ const L=TABS[ui.panel]||[], i=L.findIndex(x=>x[0]===ui.tab), j=i+(dx<0?1:-1); if(i<0||j<0||j>=L.length) return; ACT.tab(L[j][0]); hud(); vib(6); }catch(er){} },{passive:true});
  mc.addEventListener('touchcancel',()=>{ t0=null; },{passive:true});
  // tirer l'en-tête vers le bas
  const lache=ferme=>{ const d=d0; d0=null; if(!d||!d.on) return; sheet.style.transition='transform .17s ease-out';
    if(ferme){ sheet.style.transform='translateY(105%)'; FL.nog=1; setTimeout(()=>{ try{ closeModal(); }finally{ FL.nog=0; sheet.style.transition=''; sheet.style.transform=''; } },165); }
    else { sheet.style.transform=''; setTimeout(()=>{ sheet.style.transition=''; },180); } };
  mh.addEventListener('touchstart',e=>{ d0=null; if(e.touches.length!==1||FL.calme()||scOn) return; d0={y:e.touches[0].clientY,t:performance.now(),on:false,dy:0}; },{passive:true});
  mh.addEventListener('touchmove',e=>{ if(!d0) return; const dy=e.touches[0].clientY-d0.y; d0.dy=dy; if(!d0.on){ if(dy<10) return; d0.on=true; sheet.style.transition='none'; } sheet.style.transform='translateY('+Math.max(0,dy)+'px)'; },{passive:true});
  mh.addEventListener('touchend',()=>{ if(!d0) return; const v=d0.dy/Math.max(60,performance.now()-d0.t); lache(d0.dy>96||(d0.dy>36&&v>.55)); },{passive:true});
  mh.addEventListener('touchcancel',()=>lache(false),{passive:true});
  // un petit retour tactile à chaque bouton d'une fenêtre
  M.addEventListener('click',e=>{ try{ if(e.target&&e.target.closest&&e.target.closest('[data-a],#mx')) vib(6); }catch(er){} },true); }

// ---------- le potager : chaque seconde, seuls les comptes à rebours changent ----------
// (avant, toute la fenêtre était redessinée chaque seconde, onglets et boutons compris : un bouton pressé à ce moment-là perdait le toucher)
function flGarden(){ try{ const P=document.querySelectorAll('#mc .plots .plot'), G=state.garden, now=Date.now(); if(!P.length||P.length<G.length) return renderPanel();
  for(let i=0;i<G.length;i++){ const p=G[i], el=P[i]; if(!p) continue; const I=ING[p.k], e=(now-p.at)/1000, pr=clamp(e/I.g.t,0,1), mur=!!el.querySelector('[data-a=harvest]');
   if(pr>=1){ if(!mur) return renderPanel(); continue; }                      // une parcelle vient de mûrir : là, on redessine (bouton « Récolter », « Tout récolter »)
   const bar=el.querySelector('.bar i'), sp=el.querySelector('span.sub'), y=pr<.5?'1':'0'; if(mur||!bar||!sp||(el.dataset.y!==undefined&&el.dataset.y!==y)) return renderPanel();   // la pousse grandit : nouvelle image
   el.dataset.y=y; bar.style.width=(pr*100)+'%'; const t=fmtT(I.g.t-e); if(sp.dataset.t!==t){ sp.dataset.t=t; sp.textContent=t; } } }catch(e){ try{ renderPanel(); }catch(e2){} } }
