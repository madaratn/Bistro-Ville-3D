/* v0.99.26 · Accessibilité : chaque bouton porte un nom pour les lecteurs d'écran (TalkBack).
   Les boutons faits d'un seul symbole (✕, ↻, ‹, ›) ou d'une seule icône reçoivent une étiquette,
   dans la langue du jeu. Les zones de toucher et les contrastes sont dans src/acces.css. */
const ACC_SYM={'✕':'Fermer','×':'Fermer','↻':'Pivoter','‹':'Précédent','›':'Suivant'};
const ACC_E={desel:'Désélectionner',cancel:'Annuler',prot:'Pivoter'};   // data-e (mode déco)
const ACC_A={fire:'Renvoyer'};                                          // data-a
const ACC_ID={pSet:'Réglages',mx:'Fermer'};
const ACC_MOM={tip:'Ramasser le pourboire',calm:'Rassurer le client',cook:'Accélérer le plat en cuisine',cake:'Offrir le gâteau',fuse:'Rétablir le courant',photo:'Encaisser la photo'};   // bulles à toucher en salle
function accT(s){ try{ if(LANG!=='fr'){ const r=lgTr(s); if(r) return r; } }catch(e){} return s; }
function accNom(b){
 if(b.hasAttribute('aria-label')) return;
 const t=(b.textContent||'').trim();
 if(t&&!ACC_SYM[t]&&!ACC_ID[b.id]&&!b.classList.contains('mom')) return;   // un vrai texte se lit déjà
 const k=b.classList.contains('mom')?[...b.classList].find(c=>ACC_MOM[c]):null;
 const n=ACC_ID[b.id]||ACC_E[b.dataset.e]||ACC_A[b.dataset.a]||ACC_SYM[t]||(k&&ACC_MOM[k]);
 if(n) b.setAttribute('aria-label',accT(n)); }
const ACC_IN={rname:'Nom du bistrot'};   // champs de saisie sans libellé
function accChamp(e){ if(!e.hasAttribute('aria-label')&&ACC_IN[e.id]) e.setAttribute('aria-label',accT(ACC_IN[e.id])); }
function accScan(r){ if(!r||r.nodeType!==1) return; if(r.tagName==='BUTTON') accNom(r); r.querySelectorAll('button').forEach(accNom); if(r.tagName==='INPUT') accChamp(r); r.querySelectorAll('input').forEach(accChamp); }
accScan(document.body);
new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes) accScan(n); }).observe(document.body,{childList:true,subtree:true});

/* Couleurs pour daltoniens (Réglages → Confort) : la patience des clients va du bleu à l'orange au lieu du vert au rouge.
   La longueur de l'anneau dit déjà le temps qui reste ; la couleur ne fait que le redire. */
function patC(p,k,s,l){
 if(document.body.classList.contains('cb')){ const t=Math.max(0,Math.min(100,p))/100, A=[232,122,22], B=[43,120,196];
  return 'rgb('+A.map((a,i)=>Math.round(a+(B[i]-a)*t)).join(',')+')'; }
 return 'hsl('+Math.round(p*k)+','+s+'%,'+l+'%)'; }
ACT.optcb=()=>{ optSet('cb',optG('cb',0)?0:1); };
