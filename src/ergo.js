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
   v0.99.46 · Les fenêtres ponctuelles (explications d'Odette, nouveautés, fin de chapitre…) : quand le texte dépasse l'écran, le
   bouton qui ferme la fenêtre reste épinglé en bas, toujours visible, et le texte défile derrière (`ergoPied`). Relevé sur une
   partie accélérée : « La salle a besoin de toi » (bouton à 850 points pour 649 visibles), « Quoi de neuf ? » (1 417), et sur un
   petit écran « La mise en place ». Une fenêtre qui tient à l'écran ne change pas d'un point.
   v0.99.46 · Boutique, sols et murs, recettes, catalogue du mode Déco : comme au jardin, ce qui est débloqué d'abord (dans l'ordre
   habituel), le verrouillé ensuite, du niveau le plus proche au plus lointain (`ergoTri`).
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
// Fiches d'une même liste : les débloquées restent dans leur ordre, les verrouillées passent après, par niveau (sans niveau, comme un
// objet exclusif à débloquer par un rang : tout à la fin). Les outils (gomme, sens du tapis) gardent leur place.
const ergoNiv=e=>{ const m=(e.textContent||'').match(/niv(?:eau|\.)\s*(\d+)/i); return m?+m[1]:999; };
function ergoTri(racine){ const G=new Map();
  for(const e of racine.querySelectorAll('.card,.dCard:not(.dAdd),.ecard')){ const d=e.dataset; if(['-1','x','rot'].includes(d.tb||d.wo||d.rg||'')) continue;
    const c=e.parentNode; let g=G.get(c); if(!g) G.set(c,g=[]); g.push(e); }
  for(const [c,L] of G){ const V=L.filter(e=>e.classList.contains('lock')); if(!V.length||V.length===L.length&&V.length<2) continue;
    const T=L.filter(e=>!e.classList.contains('lock')).concat(V.map((e,n)=>[e,ergoNiv(e),n]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]));
    if(T.every((e,n)=>e===L[n])) continue;
    // chaque fiche prend la place laissée par une autre : ce qui se trouve entre deux fiches ne bouge pas
    const P=L.map(e=>{ const m=document.createComment(''); c.replaceChild(m,e); return m; }); P.forEach((m,n)=>c.replaceChild(T[n],m)); } }
{ const f=tabHTML; tabHTML=function(){ const h=f.apply(this,arguments); try{ const t=document.createElement('template'); t.innerHTML=h; ergoTri(t.content); return t.innerHTML; }catch(e){ return h; } }; }
// Fenêtre ponctuelle plus longue que l'écran : le paragraphe de son bouton (le dernier, un ou deux boutons, et rien d'autre à toucher
// dans la fenêtre) reste épinglé en bas. Le bilan du soir a déjà son bouton en haut : il n'est pas concerné.
function ergoPied(mc){ const p=mc.lastElementChild; if(!p||p.tagName!=='P') return; p.classList.remove('ergoP');
  if(ui.panel!=='custom'||mc.querySelector('.ergoA')) return;
  const B=[...mc.querySelectorAll('button,[data-a]')]; if(!B.length||B.length>2||B.some(b=>b.parentNode!==p)) return;
  if(mc.scrollHeight>mc.clientHeight+8) p.classList.add('ergoP'); }
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments);
  try{ const mc=document.getElementById('mc'); if(mc&&ui.panel){ const R=ERGO[ui.panel]; if(R) R(mc); if(ui.panel==='shop'||ui.panel==='menu') ergoTri(mc); ergoRetour(mc); ergoPied(mc);
    // la hauteur finale n'est connue qu'une fois la fenêtre affichée (et traduite) : on revérifie juste après
    clearTimeout(ergoPied.t); ergoPied.t=setTimeout(()=>{ try{ const m=document.getElementById('mc'); if(m&&ui.panel==='custom') ergoPied(m); }catch(e){} },320); } }catch(e){ console.warn('ergo',e); }
  return r; }; }
// Une fenêtre ponctuelle est dessinée avant d'apparaître : sa hauteur ne se mesure qu'une fois affichée, puis une fois traduite.
// On vérifie donc dès qu'elle est à l'écran, pour que le bouton soit à sa place quand la fenêtre monte (pas de saut après coup).
{ const f=nextModal; nextModal=function(){ const r=f.apply(this,arguments);
  try{ if(ui.panel==='custom'){ const v=()=>{ try{ const m=document.getElementById('mc'); if(m&&ui.panel==='custom') ergoPied(m); }catch(e){} }; v(); Promise.resolve().then(v); } }catch(e){}
  return r; }; }
