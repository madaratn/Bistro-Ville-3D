/* =========================================================
   L'ÉCRAN DÉGAGÉ (v0.99.62, v0.99.63)
   Demande : plié, les boutons Jeux, Ville, Succès, Noël… cachaient une bonne partie de la salle.
   - un seul bouton (#sTous) les remplace, sous le coup de feu et la vitesse ; il ouvre un tiroir (#sTir) où ils sont rangés ;
   - les boutons sont les mêmes qu'avant (mêmes identifiants, mêmes compteurs) : on les déplace dans le tiroir, rien d'autre ;
   - la pastille rouge du bouton additionne ce qui est à récupérer (succès, calendrier, fête). Les parties de mini-jeux restantes
     n'y comptent pas : elle resterait allumée toute la journée. Énergie presque vide : le bouton remue, comme « Jeux » avant ;
   - le tiroir se ferme dès qu'on choisit, qu'on touche la salle, ou avec le bouton retour du téléphone.
   v0.99.63 : Histoire et Missions quittent la colonne de droite et rejoignent le tiroir, avec leur nom écrit en toutes lettres.
   À droite, il reste ce qui sert en plein service : l'énergie, le coup du patron (v0.99.89) et la caméra.
   Un nouveau bouton de côté qui n'est pas utile en plein service : l'ajouter à ECR_B.
   ========================================================= */
const ECR_B=['sSto','sDay','sMg','sVille','sAch','sNoel','sFete'];
// Histoire et Missions n'avaient qu'une icône : leur nom s'ajoute avant la pastille, qui reste le dernier élément (hud() la cherche là)
const ECR_NOM={sSto:['Histoire','story'],sDay:['Missions','daily']};
const ECR={on:false,guide:false,b:null,t:null};
const ecrMontre=id=>{ const e=document.getElementById(id); return !!e&&!e.classList.contains('hide'); };
function ecrOuvre(v,guide){ ECR.on=!!v; ECR.guide=!!v&&!!guide; ecrRange(); }
function ecrCree(){ const b=ECR.b=document.createElement('button'), t=ECR.t=document.createElement('div'); b.id='sTous'; b.className='hide'; t.id='sTir';
 b.setAttribute('aria-label','Histoire, missions, jeux, Ville, succès et fêtes'); b.setAttribute('aria-controls','sTir');
 b.innerHTML='<svg class="ecQ" viewBox="0 0 24 24" stroke="#5e3719" stroke-width="1.6"><rect x="2.500" y="2.500" width="8.500" height="8.500" rx="2.600" fill="#2fb5a8"/><rect x="13" y="2.500" width="8.500" height="8.500" rx="2.600" fill="#8a5cf0"/><rect x="2.500" y="13" width="8.500" height="8.500" rx="2.600" fill="#f2b33d"/><rect x="13" y="13" width="8.500" height="8.500" rx="2.600" fill="#e5484d"/></svg><svg class="ecX" viewBox="0 0 24 24" fill="none" stroke="#5e3719" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg><i class="hide"></i>';
 document.body.appendChild(b); document.body.appendChild(t);
 b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); ecrOuvre(!ECR.on); });
 t.addEventListener('click',e=>{ if(e.target.closest('button')) ecrOuvre(false); });      // après l'action du bouton touché
 addEventListener('pointerdown',e=>{ if(ECR.on&&!ECR.guide&&!tutS&&!t.contains(e.target)&&!b.contains(e.target)) ecrOuvre(false); },true); }
function ecrRange(){ if(!ECR.b) ecrCree(); const {b,t}=ECR; let rangs=0, n=0;
 ECR_B.forEach((id,k)=>{ const e=document.getElementById(id); if(!e) return; if(e.parentNode!==t){ e.style.order=k; t.appendChild(e); const N=ECR_NOM[id]; if(N){ const l=document.createElement('b'); l.textContent=N[0]; e.insertBefore(l,e.lastChild); e.addEventListener('click',()=>{ try{ audioInit(); }catch(_){} sfx('pop'); openPanel(N[1]); }); } }
  if(!ecrMontre(id)) return; rangs++; if(id==='sAch'||id==='sNoel') n+=e.querySelector('i')?._n||0; else if(id==='sSto'||id==='sDay'){ const i=e.lastChild; if(!i.classList.contains('hide')) n+=+i.textContent||1; } else if(id==='sFete'&&e.classList.contains('glow')) n++; });
 const cache=mode!=='play'||!rangs||!!cine||!!scOn;
 if(ECR.on&&(cache||ui.panel||(ECR.guide&&!tutS))){ ECR.on=false; ECR.guide=false; }
 b.classList.toggle('hide',cache); b.classList.toggle('on',ECR.on); b.classList.toggle('call',!ECR.on&&!!t.querySelector('#sMg.call:not(.hide)')); t.classList.toggle('on',ECR.on);
 const x=String(ECR.on); if(b.getAttribute('aria-expanded')!==x) b.setAttribute('aria-expanded',x);
 const i=b.querySelector('i'); if(i._n!==n){ i._n=n; i.textContent=n>9?'9+':n; } i.classList.toggle('hide',!n||ECR.on); }
setInterval(()=>{ try{ if(state) ecrRange(); }catch(e){} },250);
INC_HUD.push('#sTous','#sTir');
TG_BARRES.push('#sTir');      // le tutoriel retient aussi les boutons du tiroir
// un conseil d'Odette (TIPS) qui montre un bouton rangé : q:'#sTous', tir:'#sMg' ; le tiroir s'ouvre le temps du conseil
{ const f=tipShow; tipShow=function(s){ if(!s.tir) return f(s); const m={...s,q:s.tir}; f(m); ecrOuvre(true,true); if(tutS) tutPlace(tutS.el,m); }; }
{ const f=appBack; appBack=function(){ if(ECR.on&&!tutS&&!ui.panel){ ecrOuvre(false); return; } return f.apply(this,arguments); }; }
// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function ecInit(vieux){ if(state.ec63) return ''; state.ec63=1; return vieux?'<div class="row"><div class="emo">🧹</div><div class="info"><div class="t">On voit mieux la salle</div><div class="sub">Histoire, missions, jeux, Ville, succès et fêtes sont rangés sous un seul bouton, à gauche. Un chiffre rouge ? Des récompenses t’attendent. Et les réglages s’ouvrent aussi depuis ton profil.</div></div></div>':''; }
