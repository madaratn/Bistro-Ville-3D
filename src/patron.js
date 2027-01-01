/* =========================================================
   LE COUP DU PATRON (v0.99.89)
   Mesuré avant : un joueur appliqué (190 gestes en deux journées) ne gagnait que 6 % de plus que celui qui ne réglait que les imprévus
   (80 gestes). Bien jouer ne se voyait pas, et aucun geste ne demandait de choisir.
   - une jauge (#sCp, sous l'énergie) se remplit quand le service se passe bien : client content 1, petit geste 1, imprévu réglé 3.
     Sans le joueur (imEquipe), elle n'avance pas ;
   - pleine, elle attend : pas de minuteur, rien ne se perd. Le joueur choisit le moment et l'un des trois coups (CP_K) ;
   - chaque coup dit ce qu'il toucherait à cet instant (« 4 plats en attente »), pour que le choix se lise d'un regard.
   La cuisine seule n'apportait rien (mesuré : c'est le nombre de places qui limite, pas les fourneaux) : ses plats se paient donc plus cher.
   state.cp = { v: la jauge, n: coups joués } ; absent, jauge vide. L'effet en cours (cpA) n'est pas sauvegardé.
   ========================================================= */
const CP_T=40, CP_PAT=45, CP_TIP=.45, CP_FEU=2, CP_SAT=6, CP_PLAT=.35;      // durée d'un effet (secondes de jeu) ; patience rendue ; part du repas en pourboire ; vitesse de la cuisine ; satisfaction en plus après une tournée ; part du plat payée en plus
const CP_IC={feu:'<path d="M12 2.500c1 4 5.500 5.700 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1.100-3.700 2.200-4.800.300 2 1.100 3 2.100 3.600C11 9 11.500 5.500 12 2.500z"/>',
 tour:'<path d="M5 3h14l-1.200 8a5.900 5.900 0 0 1-4.600 4.800V19H16v2H8v-2h2.800v-3.200A5.900 5.900 0 0 1 6.200 11z"/>',
 or:'<path fill-rule="evenodd" d="M12 2.500a9.500 9.500 0 1 1 0 19 9.500 9.500 0 0 1 0-19zm0 4.300l-1.600 3.400-3.700.500 2.700 2.600-.700 3.700 3.300-1.800 3.300 1.800-.700-3.700 2.700-2.600-3.700-.500z"/>'};
const cpIc=k=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${CP_IC[k]}</svg>`;
const cpIci=c=>!c.dead&&c.st!=='pass'&&c.st!=='leave'&&c.st!=='standUp';
// [clé, nom, effet, ce que le coup toucherait maintenant]
const CP_K=[
 ['feu','Cuisine à fond','Plats deux fois plus rapides, payés plus cher.',()=>orders.filter(o=>!o.cancel&&(o.st==='wait'||o.st==='cooking')).length,n=>n+(n>1?' plats en attente':' plat en attente')],
 ['tour','Tournée générale','Tout le monde retrouve patience et sourire.',()=>custs.filter(c=>cpIci(c)&&['queue','menu','order','wait'].includes(c.st)&&c.pat<70).length,n=>n+(n>1?' clients impatients':' client impatient')],
 ['or','Pourboires en or','Chaque repas payé laisse un gros pourboire.',()=>custs.filter(c=>cpIci(c)&&c.sitting&&(c.st==='eat'||c.st==='bill')).length,n=>n+(n>1?' clients vont payer':' client va payer')]];
// une petite salle a moins de clients : sa jauge est plus courte ; en Détente aussi, sans imprévu ni caisse pour la remplir
const cpMax=()=>clamp(Math.round(seatCount()*(incDiff()===0?1.4:1.9)),12,60);
function cpS(){ const s=state.cp; if(!s||typeof s!=='object') return state.cp={v:0,n:0}; if(!(s.v>=0)) s.v=0; if(!(s.n>=0)) s.n=0; return s; }
const cpPlein=()=>cpS().v>=cpMax();
let cpA=null, cpOn=false;
const cpEst=k=>!!cpA&&cpA.k===k, cpFeu=()=>cpEst('feu')?1/CP_FEU:1;      // cpFeu : branché sur la durée de cuisson par src/patron_patch.py
function cpPlus(n){ if(warming||cine||!state.tuto||TG.on||imEquipe()||cpA) return; const s=cpS(), m=cpMax(); if(s.v>=m) return; s.v=Math.min(m,s.v+n); if(s.v>=m){ sfx('level'); vib(18);
  if(!s.n&&!s.d){ s.d=1; toast('Ton coup du patron est prêt ! Touche l’étoile, à droite, au moment qui t’arrange.'); } } cpDraw(); }
{ const f=elMeal; elMeal=function(c,sat){ const r=f.apply(this,arguments); if(sat>=EL_OK) cpPlus(1); return r; }; }
{ const f=incGest; incGest=function(){ const r=f.apply(this,arguments); cpPlus(1); return r; }; }
{ const f=momTap; momTap=function(id){ const m=moms.some(m=>m.id===id), r=f.apply(this,arguments); if(m) cpPlus(1); return r; }; }
{ const f=incWin; incWin=function(){ const r=f.apply(this,arguments); cpPlus(2); return r; }; }      // + 1 par incGest
{ const f=evBonus; evBonus=function(c,d){ let b=f.apply(this,arguments); if(cpEst('or')){ const p=(d?dishPrice(d):0)+drinkPay(c), g=p?Math.max(1,Math.round(p*CP_TIP)):0; b+=g; cpA.g+=g; } if(d&&c.order&&c.order.cpF) b+=Math.max(1,Math.round(dishPrice(d)*CP_PLAT)); return b; }; }
{ const f=evSat; evSat=function(c){ return f.apply(this,arguments)+(c&&c.cpB?CP_SAT:0); }; }
function cpJoue(k){ const K=CP_K.find(x=>x[0]===k); if(!K||!cpPlein()||cpA||mode!=='play') return false; const s=cpS(); s.v=0; s.n++; incGeste(INC_COUP); cpOuvre(false); sfx('level'); vib([15,30,15]);
 if(k==='tour'){ let i=0; for(const c of custs) if(cpIci(c)){ c.pat=Math.min(100,c.pat+CP_PAT); c.cpB=1; c.mood='happy'; if(i++<4){ c.say='Santé !'; c.sayT=1.6; } sparkle(c.fx,c.fy,3,'#ffd76a'); } }
 else { cpA={k,t:CP_T,g:0}; if(k==='feu') for(const a of crew) if(a.job&&a.job.s==='work'&&a.job.st&&a.job.o){ a.job.t/=CP_FEU; a.job.T/=CP_FEU; sparkle(a.fx,a.fy,6,'#ffb020'); } }
 toast(K[2]); save(); hud(); cpDraw(); return true; }
{ const f=update; update=function(dt){ if(cpA&&!warming){ cpA.t-=dt; if(cpA.k==='feu') for(const o of orders) if(!o.cancel&&(o.st==='wait'||o.st==='cooking')) o.cpF=1; if(cpA.t<=0){ const A=cpA; cpA=null; if(A.g) toast('Pourboires en or : +'+fmt(A.g)+' pièces.'); } } return f.apply(this,arguments); }; }

// ---------- le bouton et ses trois choix ----------
function cpOuvre(v){ cpOn=!!v; cpDraw(); }
function cpCree(){ const s=document.getElementById('side'); if(!s) return null; const b=document.createElement('button'); b.id='sCp'; b.setAttribute('aria-label','Coup du patron'); b.setAttribute('aria-controls','cpT'); b.innerHTML='<i></i>';
 const e=document.getElementById('sEn'); s.insertBefore(b,e?e.nextSibling:s.firstChild);
 const t=document.createElement('div'); t.id='cpT'; t.setAttribute('role','group'); t.setAttribute('aria-label','Coup du patron'); document.body.appendChild(t);
 b.addEventListener('click',e=>{ e.stopPropagation(); /* la colonne ouvre les missions au toucher */ try{ audioInit(); }catch(e){} if(cpA) return toast('Coup du patron en cours : encore '+Math.ceil(cpA.t)+' s.'); if(!cpPlein()){ sfx('pop'); return toast('Le coup du patron se remplit avec les clients contents, tes petits gestes et les imprévus réglés : '+Math.floor(100*cpS().v/cpMax())+' %.'); } sfx('pop'); cpOuvre(!cpOn); });
 t.addEventListener('click',e=>{ const x=e.target.closest('[data-cp]'); if(x) cpJoue(x.dataset.cp); });
 addEventListener('pointerdown',e=>{ if(cpOn&&!t.contains(e.target)&&!b.contains(e.target)) cpOuvre(false); },true);
 return b; }
function cpDraw(){ const b=document.getElementById('sCp')||cpCree(), t=document.getElementById('cpT'); if(!b||!t) return;
 const hide=!state.tuto||TG.on; b.classList.toggle('hide',hide); const plein=cpPlein(); if(cpOn&&(hide||!plein||mode!=='play'||ui.panel||scOn||cine||tutS)) cpOn=false;
 const k=cpA?cpA.k:'or', p=cpA?100*cpA.t/CP_T:100*cpS().v/cpMax(), key=k+Math.round(p)+plein+!!cpA;
 if(b._k!==key){ b._k=key; b.style.setProperty('--p',p.toFixed(0)+'%'); if(b._i!==k){ b._i=k; b.firstChild.innerHTML=cpIc(k); } b.classList.toggle('pret',plein); b.classList.toggle('act',!!cpA); }
 b.setAttribute('aria-expanded',String(cpOn)); t.classList.toggle('on',cpOn); if(!cpOn) return;
 if(!t.firstChild) t.innerHTML=CP_K.map(K=>`<button data-cp="${K[0]}" class="cp-${K[0]}"><i>${cpIc(K[0])}</i><span><b>${K[1]}</b><small>${K[2]}</small><em></em></span></button>`).join('');
 const r=b.getBoundingClientRect(); t.style.top=Math.round(Math.max(8,Math.min(Math.max(r.top-6,innerWidth<600?152:0) /* plié : sous le message du moment */,innerHeight-t.offsetHeight-90)))+'px'; t.style.right=Math.round(innerWidth-r.left+10)+'px';
 CP_K.forEach((K,i)=>{ const n=K[3](), e=t.children[i].querySelector('em'); if(e._n!==n){ e._n=n; e.textContent=K[4](n); e.classList.toggle('z',!n); } }); }
setInterval(()=>{ try{ if(state) cpDraw(); }catch(e){} },300);
INC_HUD.push('#cpT');
{ const f=appBack; appBack=function(){ if(cpOn&&!tutS&&!ui.panel){ cpOuvre(false); return; } return f.apply(this,arguments); }; }
function cpInit(vieux){ if(state.cp89) return ''; state.cp89=1; return vieux?'<div class="row"><div class="emo">⭐</div><div class="info"><div class="t">Le coup du patron</div><div class="sub">Une étoile se remplit à droite quand le service se passe bien. Pleine, elle t’offre un choix : la cuisine à fond, une tournée générale ou des pourboires en or. À toi de choisir le bon moment.</div></div></div>':''; }
