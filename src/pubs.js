/* =========================================================
   LES EMPLACEMENTS DE PUB (aperçu, v0.99.96)
   Demande de Sally (2 janvier) : « Ajoute des placeholder pour la pub et où on peut l'ajouter ».
   Rien n'est réel : aucune régie, aucun envoi, aucun gain. Un joueur ne voit rien : l'aperçu s'allume avec l'adresse du jeu suivie
   de « ?pubs », ou par cinq touchers sur le numéro de version (Réglages, Partie). Il est gardé sur l'appareil (bv_pubs), jamais dans la partie.
   Choix déjà faits (stratégie du 29 décembre) : pas de pub à la sortie ; ensuite, seulement une vidéo que le joueur choisit de regarder
   contre un bonus annoncé d'avance, jamais avant le niveau PUB_NV. Jamais de pub imposée.
   Pour brancher une vraie régie : remplacer pubVoir(k) et donner le gain à la fin de la vidéo. À faire avant : l'écran de consentement,
   privacy.html et la fiche du Store (avec l'accord de Sally), et en dispenser les acheteurs.
   ========================================================= */
const PUB_NV=5, PUB_S=5;      // niveau du bistrot à partir duquel on en propose ; secondes avant de pouvoir fermer l'écran fictif
// clé : [où, ce que le joueur gagnerait, combien de fois]
const PUB_K={
 bilan:['Bilan du soir','Doubler les pourboires du jour','1 fois par jour'],
 retour:['Retour après une absence','Doubler ce que l’équipe a gagné sans toi','2 fois par jour'],
 energie:['Missions, sous l’énergie','+10 d’énergie tout de suite','3 fois par jour'],
 rush:['Missions, coups de feu épuisés','Un coup de feu de plus','1 fois par jour'],
 mat:['Matériel de cuisine, pendant l’attente','30 minutes d’attente en moins','3 fois par jour']};
let pubOn=false;
try{ if(new URLSearchParams(location.search).has('pubs')) localStorage.setItem('bv_pubs','1'); pubOn=localStorage.getItem('bv_pubs')==='1'; }catch(e){}
function pubMet(v){ pubOn=!!v; try{ if(v) localStorage.setItem('bv_pubs','1'); else localStorage.removeItem('bv_pubs'); }catch(e){} }
const pubIci=()=>pubOn&&!!state.tuto&&!TG.on&&state.level>=PUB_NV;
const PUB_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2.500" y="4.500" width="19" height="15" rx="3"/><path fill="currentColor" d="M10 8.800v6.400l5.200-3.200z"/></svg>';
const pubBloc=k=>`<div class="pubB" data-pub="${k}"><i>${PUB_IC}</i><div><em>Pub · aperçu</em><b>${PUB_K[k][1]}</b></div><button class="b sm" data-a="pubvoir" data-v="${k}">Regarder</button></div>`;

// ---------- les cinq places ----------
// après chaque dessin d'une fenêtre (et après src/ergo.js, qui change l'ordre des lignes)
const PUB_OU={
 custom(mc){ const t=mc.querySelector('.bilan'); return t&&mc.querySelector('[data-a="daygo"]')&&(dayOf().inc||{}).tip>0?[['bilan',t]]:[]; },
 daily(mc){ const L=[], e=mc.querySelector('[data-pub-en]'), r=mc.querySelector('[data-a="rush"]'); if(e&&state.en.v<EN_MAX) L.push(['energie',e]); if(r&&!rush&&rushN()>=RUSH_MAX) L.push(['rush',r.closest('.row')]); return L; },
 mat(mc){ const b=mc.querySelector('[data-a="matfin"]'); return b?[['mat',b.closest('.matL')]]:[]; }};
{ const f=PANELS.daily; PANELS.daily=function(){ const r=f.apply(this,arguments); r.html=r.html.replace('<div class="row">','<div class="row" data-pub-en>'); return r; }; }      // la première ligne : l'énergie
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments);
  try{ if(PUB_OU[ui.panel]&&pubIci()){ const mc=document.getElementById('mc'); for(const [k,e] of PUB_OU[ui.panel](mc)) e.insertAdjacentHTML(k==='bilan'?'beforebegin':'afterend',pubBloc(k)); } }catch(e){ console.warn('pubs',e); }
  return r; }; }
{ const f=imAbsence; imAbsence=function(){ const g=f.apply(this,arguments); if(g>0&&pubIci()) queueModal(()=>({title:'Te revoilà !',html:`<p class="center">Ton équipe a tenu la salle pendant ton absence.</p><p class="center"><b class="pubG">+${fmt(g)} 🪙</b></p>${pubBloc('retour')}<p class="center"><button class="b green" data-a="close">Continuer</button></p>`})); return g; }; }

// ---------- la fausse vidéo ----------
let pubEl=null, pubT=0;
function pubVoir(k){ const P=PUB_K[k]; if(!P||pubEl) return; const av=document.activeElement, el=pubEl=document.createElement('div'); el.id='pubV'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Emplacement de pub');
 el.innerHTML=`<div class="pubH"><em>Pub · aperçu</em><button disabled aria-label="Fermer"><span>${PUB_S}</span></button></div><div class="pubC"><i>${PUB_IC}</i><b>Emplacement de pub</b><p>Ici, une vidéo de 15 à 30 secondes, en plein écran.</p></div><div class="pubF"><small>Récompense</small><b>${P[1]}</b></div>`;
 document.body.appendChild(el); const b=el.querySelector('button'); let n=PUB_S;
 el._fin=()=>{ clearInterval(pubT); el.remove(); pubEl=null; try{ av&&av.focus({preventScroll:true}); }catch(e){} toast('Aperçu terminé. Rien n’a été ajouté à ta partie.'); };
 b.addEventListener('click',el._fin);
 pubT=setInterval(()=>{ if(--n>0){ b.firstChild.textContent=n; return; } clearInterval(pubT); b.disabled=false; b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'; try{ b.focus({preventScroll:true}); }catch(e){} },1000); }
{ const f=appBack; appBack=function(){ if(pubEl){ if(!pubEl.querySelector('button').disabled) pubEl._fin(); return; } return f.apply(this,arguments); }; }
ACT.pubvoir=k=>{ pubVoir(k); };

// ---------- la liste de toutes les places, pour les essayer sans attendre le bon moment ----------
PANELS.pubs=()=>({title:'Emplacements de pub',html:`<p class="sub">Un aperçu, sans vraie pub ni gain. Les joueurs ne voient rien de tout cela.</p><h3>Où on peut en mettre</h3>`+Object.keys(PUB_K).map(k=>{ const P=PUB_K[k]; return `<div class="row"><div class="info"><div class="t">${P[0]}</div><div class="sub">${P[1]}</div><div class="sub"><b>${P[2]}</b></div></div><button class="b sm" data-a="pubvoir" data-v="${k}">Essayer</button></div>`; }).join('')+
 `<h3>Où il vaut mieux éviter</h3><div class="row"><div class="info"><div class="sub">Au lancement du jeu, en plein service, pendant l’histoire, et en bandeau sur la salle. Une pub imposée ferait partir les joueurs.</div></div></div><p class="center"><button class="b alt sm" data-a="puboff">Masquer l’aperçu</button></p>`});
ACT.puboff=()=>{ pubMet(0); closeModal(); toast('Aperçu des pubs masqué.'); };
{ const f=optGameHTML; optGameHTML=function(){ return f.apply(this,arguments)+(pubOn?oRow('Emplacements de pub','Aperçu réservé à l’équipe du jeu','<button class="b sm alt" data-a="go" data-v="pubs">Ouvrir</button>'):''); }; }
{ let n=0, t=0; document.getElementById('modal').addEventListener('click',e=>{ if(ui.panel!=='settings'||ui.tab!=='partie'||!e.target.closest('#mc>p.sub.center:last-child')) return;
  const a=performance.now(); n=a-t<900?n+1:1; t=a; if(n<5) return; n=0; pubMet(1); sfx('pop'); openPanel('pubs'); }); }
