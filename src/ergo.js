/* =========================================================
   L'ACTION D'ABORD (v0.99.45)
   Retour d'un joueur : « dans les menus, pour les boutons de récupération, de récompense, d'objectifs ou n'importe, je voudrais que
   ça soit toujours vraiment très visible. Quand on ouvre, il faut que ça soit en haut, même pour l'histoire. À chaque fois, je dois
   scroller en bas pour trouver le bouton pour aller à l'étape suivante. »
   Après chaque dessin d'une fenêtre, ce qu'on peut faire ou récupérer tout de suite passe en haut. Rien d'autre ne change : mêmes
   boutons, mêmes textes, mêmes actions.
   - Histoire : le chapitre en cours et son bouton (« Étape suivante », « Terminer le chapitre », « Commencer le chapitre ») ouvrent
     la fenêtre ; la saison, le duel avec le Belmont et « ta façon de faire » passent après le chapitre.
   - Missions du jour : les missions d'abord (celles qui sont prêtes devant, le coffre en tête dès qu'il s'ouvre), puis l'énergie,
     le coup de feu, les mini-jeux et les défis express.
   - Liste du jour, ingrédients d'exception : les lignes prêtes à récupérer d'abord.
   - Bilan du soir : « Commencer le jour suivant » juste sous les étoiles (il reste aussi en bas, après le détail des comptes).
   - Carnet, scènes, souvenirs : « Retour à l'histoire » en haut.
   Le jardin trie ses graines à la source (src/ergo_patch.py) : celles qu'on peut planter d'abord, les verrouillées ensuite.
   ========================================================= */
const ergoPret=b=>!!b&&!b.disabled;
// ces éléments passent en tête de la fenêtre, dans l'ordre donné (juste après `apres` s'il est donné)
function ergoDevant(mc,els,apres){ const fr=document.createDocumentFragment(); for(const e of els) if(e) fr.appendChild(e); mc.insertBefore(fr,apres?apres.nextSibling:mc.firstChild); }
const ERGO={
 story(mc){ const h3=mc.querySelector('h3'); if(!h3) return;      // histoire terminée, ou pas encore commencée : rien à remonter
  // la saison, le duel avec le Belmont et « ta façon de faire » : après le chapitre, juste avant les boutons du bas
  const bas=mc.lastElementChild; for(const e of [...mc.children]) if(e!==bas&&(e.classList.contains('sagaH')||(e.classList.contains('row')&&!e.classList.contains('sagaE')))) mc.insertBefore(e,bas);
  // le bouton de l'étape : sous le titre du chapitre, avant la liste des étapes
  const b=mc.querySelector('[data-a="sstep"]'), p=b&&b.closest('p'); if(!p) return;
  const sub=h3.nextElementSibling&&h3.nextElementSibling.matches('p.sub')?h3.nextElementSibling:h3; p.classList.add('ergoA'); mc.insertBefore(p,sub.nextSibling); },
 daily(mc){ const h3=mc.querySelector('h3'); if(!h3) return; const E=[...mc.children], i=E.indexOf(h3), infos=E.slice(0,i), suite=E.slice(i+1);
  const tout=suite.find(e=>e.classList.contains('toutP')), L=suite.filter(e=>e.classList.contains('row')), coffre=L.length?L[L.length-1]:null;      // le coffre du jour : toujours la dernière ligne
  const rang=r=>{ const b=r.querySelector('[data-a="claim"]'); return !b?2:b.disabled?1:0; }, M=L.filter(r=>r!==coffre).map((r,n)=>[r,rang(r),n]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
  const ouvre=!!coffre&&ergoPret(coffre.querySelector('[data-a="chest"]'));
  ergoDevant(mc,[h3,tout].concat(ouvre?[coffre]:[],M,ouvre||!coffre?[]:[coffre],infos)); },
 today(mc){ const P=[...mc.querySelectorAll('.row.td.ready')]; if(P.length) ergoDevant(mc,P,mc.querySelector('.tdH')); },
 exc(mc){ const L=[...mc.children].filter(e=>e.classList.contains('row')), P=L.filter(r=>ergoPret(r.querySelector('[data-a="xclaim"]'))); if(P.length&&P.length<L.length) ergoDevant(mc,P,L[0].previousElementSibling); },
 custom(mc){ const b=mc.querySelector('[data-a="daygo"]'), p=b&&b.closest('p'), t=mc.querySelector('.bilan'); if(!p||!t) return;      // le bilan du soir
  const c=p.cloneNode(true); c.classList.add('ergoA'); mc.insertBefore(c,t); }
};
// « Retour à l'histoire » : en haut du carnet, des scènes et des souvenirs (de longues listes)
function ergoRetour(mc){ const b=mc.querySelector('[data-a="sback"]'), p=b&&b.closest('p'); if(p&&p!==mc.firstElementChild&&mc.children.length>3){ p.classList.add('ergoR'); mc.insertBefore(p,mc.firstChild); } }
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments);
  try{ const mc=document.getElementById('mc'); if(mc&&ui.panel){ const R=ERGO[ui.panel]; if(R) R(mc); ergoRetour(mc); } }catch(e){ console.warn('ergo',e); }
  return r; }; }
