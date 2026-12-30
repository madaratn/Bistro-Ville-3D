/* =========================================================
   LES PREMIÈRES MINUTES (v0.99.11)
   - nouvelle partie : jamais de « Du nouveau au bistrot » (c'est pour les joueurs qui reviennent)
   - le chapitre 1 et le registre d'abord, puis un tour court (5 bulles au lieu de 18) : on joue dès la fin
   - le reste du tour arrive en conseils, un par un, au moment où il sert (premier client payé, midi, niveau 2…)
   - « Revoir le tour » (Plus) montre toujours le tour complet
   ========================================================= */
const showTutoFull=showTuto;
let tipT=0, tipBusyT=0;
const typoS=t=>String(t).replace(/ ([:;!?»%])/g,' $1').replace(/« /g,'« ');
function tutBox(){ const el=document.createElement('div'); el.id='tut'; document.body.appendChild(el);
 el.innerHTML='<div class="tuCatch"></div><div class="tuHole"></div><div class="tuBub"><div class="tuWho"><img src="'+(foodThumbs['who:o']||'')+'" alt=""></div><div class="tuTxt"><b>Mamie Odette</b><p></p><em></em></div><div class="tuBtns"><button class="tuSkip">Passer le tutoriel</button><span></span><button class="b tuNext">Suivant</button></div></div>';
 return el; }
// Étape à faire soi-même (s.wait) : la couche qui retient les touchers est percée à l'endroit du bouton montré, et seulement là.
// Avant, toute la couche laissait passer : on pouvait ouvrir un menu, qui cachait le bouton « Ouvrir » demandé par Odette.
function tutTrou(el,r,on){ const c=el.querySelector('.tuCatch'); if(!c) return; let v='';
 if(on&&r&&r.width>0){ const p=8, L=Math.round(r.left-p), T=Math.round(r.top-p), R=Math.round(r.right+p), B=Math.round(r.bottom+p); v=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${L}px ${T}px,${L}px ${B}px,${R}px ${B}px,${R}px ${T}px,${L}px ${T}px)`; }
 if(c._trou!==v){ c._trou=v; c.style.clipPath=v; c.style.webkitClipPath=v; } }
function tutPlace(el,s){ const h=el.querySelector('.tuHole'), b=el.querySelector('.tuBub'), tg=s.q?document.querySelector(s.q):null, r=tg&&tg.getBoundingClientRect();
 tutTrou(el,r,!!s.wait);
 if(r&&r.width>0){ const p=8; h.style.cssText=`display:block;left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px`; const low=r.top+r.height/2>innerHeight/2; b.style.top=low?'':Math.min(innerHeight-250,r.bottom+22)+'px'; b.style.bottom=low?Math.min(innerHeight-200,innerHeight-r.top+22)+'px':''; }
 else { h.style.cssText='display:none'; b.style.top=s.pos==='low'?'':'34%'; b.style.bottom=s.pos==='low'?'130px':''; } }
// une nouvelle partie : rien de « nouveau » à annoncer, des conseils au fil du jeu
function debutFresh(){ if(!state.im) state.im={}; state.debut=1; state.n96=1; state.n97=1; state.n99=1; state.saga1=1; state.saga5=1; state.saga6=1; state.lifeHint2=1; if(!state.tips) state.tips={}; }
const debutBusy=()=>!!(scBusy()||modalQ.length||ui.panel||(typeof titleOn!=='undefined'&&titleOn)||(typeof cine!=='undefined'&&cine)||mode!=='play');
showTuto=function(){
 if(tutS) return;
 if(state.tuto) return showTutoFull();   // « Revoir le tour » : le tour complet
 debutFresh();
 const st=state.story||(state.story={v:2,ch:0,step:0,rb:0,base:{},pages:0});
 let n=0;
 const go=()=>{ if(tutS||state.tuto) return; n++;
  const intro=st.seen!==st.ch&&!storyEnd();
  if(debutBusy()||(intro&&n<40)){ if(intro&&!debutBusy()) try{ storyCheck(); }catch(e){} setTimeout(go,400); return; }   // le chapitre 1 se joue d'abord (16 s au plus pour démarrer)
  try{ tutTrois(); }catch(e){ console.warn(e); try{ TG.on=false; TG.gel=false; const x=document.getElementById('tut'); if(x) x.remove(); tutS=null; }catch(_){} tutShort(); } };      // le tutoriel des trois premiers clients (src/tuto3.js) ; le tour court en secours
 setTimeout(go,300);
};
function tutShort(){
 if(tutS) return; closeModal();
 const T=[
  {t:'Bienvenue chez toi ! Je te montre l’essentiel en trente secondes. Le reste, je te le montrerai au fil de la journée.'},
  {q:'#bOpen',t:'D’abord, ouvre la porte : touche ce bouton. Les clients ne viennent que si c’est ouvert.',wait:()=>isOpen(),hint:'Touche « Ouvrir » pour continuer'},
  {t:'Ton serveur prend les commandes, ton cuisinier prépare. Toi, touche les bulles qui apparaissent (un pourboire, un client impatient, un plat à sauver) et les déchets à nettoyer.',pos:'low'},
  {q:'#goal',t:'Ton objectif du moment. Touche-le quand tu veux pour voir ce qu’il reste à faire aujourd’hui.'},
  {t:'C’est parti ! Et n’oublie pas : on ne laisse jamais partir quelqu’un le ventre vide.',last:1}];
 const el=tutBox(); let i=-1; const S2=tutS={el,i:0};
 const end=(skip)=>{ clearInterval(S2.tm); if(tutS===S2) tutS=null; state.tuto=true; if(skip) state.tips={all:1}; else { if(!state.tips) state.tips={}; tipT=performance.now(); } save(); el.classList.add('out'); setTimeout(()=>el.remove(),350); try{ hud(); }catch(e){} };
 const go=()=>{ i++; while(T[i]&&T[i].q&&!document.querySelector(T[i].q)) i++; const s=T[i]; if(!s) return end();
  el.classList.toggle('act',!!s.wait); el.querySelector('.tuTxt p').textContent=typoS(s.t); el.querySelector('.tuTxt em').textContent=s.wait?s.hint:''; el.querySelector('.tuBtns span').textContent=(i+1)+' / '+T.length;
  const nx=el.querySelector('.tuNext'); nx.style.display=s.wait?'none':''; nx.textContent=s.last?'C’est parti !':'Suivant'; el.querySelector('.tuSkip').style.display=s.last?'none':''; tutPlace(el,s); const b=el.querySelector('.tuBub'); b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); };
 el.addEventListener('click',e=>{ if(e.target.closest('.tuSkip')) return end(true); if(e.target.closest('.tuNext')){ audioInit(); sfx('pop'); go(); } });
 S2.tm=setInterval(()=>{ const s=T[i]; if(!s) return; if(ui.panel) closeModal(); tutPlace(el,s); if(s.wait&&s.wait()) go(); },250);
 go();
}
// les conseils d'Odette : un à la fois, quand l'écran est libre, au moins 20 secondes d'écart
const TIPS=[
 {k:'coins',q:'#pCoins',when:()=>state.served>=1,t:'Ton premier client a payé ! Tes pièces sont ici. Chaque soir, tu paies les salaires, l’électricité et un morceau de la dette.'},
 {k:'spd',q:'#sSpd',when:()=>state.served>=2,t:'La vitesse. Touche ici pour passer en ×2 ou ×3 quand tu veux que la journée avance plus vite.'},
 {k:'rate',q:'#pRate',when:()=>state.served>=4,t:'Ta note. Plus elle est haute, plus les clients sont nombreux. Elle dépend du service, de la propreté et de la déco.'},
 {k:'jour',q:'#sJour',when:()=>gameHour()>=11,t:'L’heure du jeu : petit-déjeuner, midi, après-midi, puis soirée. À 23 h on ferme la porte, et le bilan tombe quand le dernier client est parti.'},
 {k:'rush',q:'#sRush',when:()=>gameHour()>=12,t:'Le coup de feu : deux minutes de rush. Les clients affluent et tes coups de main sont gratuits. Tu en as trois par jour, et chacun coûte 4 d’énergie.'},
 {k:'en',q:'#sEn',when:()=>!!state.tips.rush||gameHour()>=13,t:'Ton énergie. Elle sert aux coups de feu et aux coups de main. Elle revient toute seule, chaque imprévu réglé en rend 1, et elle fait le plein chaque matin.'},
 {k:'lvl',q:'#pLvl',when:()=>state.level>=2,t:'Ton niveau. Il monte en servant des clients et débloque des plats, des meubles et des employés.'},
 {k:'menu',q:'#bottom [data-open="menu"]',when:()=>gameHour()>=15||state.level>=2||dayOf().n>=2,t:'Le menu. Choisis les plats que tu sers. À force d’être servi, un plat gagne des étoiles de maîtrise et se vend plus cher.'},
 {k:'staff',q:'#bottom [data-open="staff"]',when:()=>gameHour()>=17||dayOf().n>=2,t:'L’équipe. Mes deux anciens ne resteront pas longtemps : c’est ici que tu recrutes. Un apprenti coûte peu, un expert travaille mieux mais son salaire tombe chaque soir.'},
 {k:'deco',q:'#bEdit',when:()=>gameHour()>=19||dayOf().n>=2,t:'La déco. Déplace les meubles, change les murs et le sol, choisis un style, même pendant le service. Une belle salle fait monter ta note. Le raccourci : garde le doigt 3 secondes sur un meuble.'},
 {k:'mg',q:'#sTous',tir:'#sMg',when:()=>dayOf().n>=2||(state.en&&state.en.v<5&&state.served>=3),t:'Les mini-jeux. Cinq petits jeux, trois parties chacun par journée. Chaque point gagné rend de l’énergie et quelques pièces : parfait quand tu es à sec.'},
 {k:'sto',q:'#sTous',tir:'#sSto',when:()=>!!state.im&&state.served>=12,t:'L’histoire du bistrot, chapitre par chapitre. Chaque étape réussie rapporte gros.'},
 {k:'day',q:'#sTous',tir:'#sDay',when:()=>!!state.im&&gameHour()>=17,t:'Les missions du jour : de petits défis, avec des pièces à la clé.'},
 {k:'ach',q:'#sTous',tir:'#sAch',when:()=>!!state.im&&dayOf().n>=2&&gameHour()>=13,t:'Tes succès : des paliers à franchir et des récompenses à récupérer.'},
 {k:'ville',q:'#sTous',tir:'#sVille',when:()=>!!state.im&&dayOf().n>=3,t:'La Ville : installe ton bistrot près de ceux des autres joueurs, visite-les, rejoins une confrérie.'},
 {k:'set',q:'#pSet',when:()=>!!state.im&&dayOf().n>=3&&gameHour()>=12,t:'Les réglages : le son, l’image, la langue, la difficulté et la sauvegarde.'},
 {k:'more',q:'#bMore',when:()=>dayOf().n>=2,t:'Ici : le jardin et les ingrédients, la place du marché, tes habitués et les projets du quartier, le matériel, la boutique et les comptes.'},
 {k:'place',when:()=>dayOf().n>=2&&gameHour()>=9.5,t:'En face du bistrot, il y a la place du marché. Fais glisser la vue pour te promener dans le quartier, et touche tes voisins pour les saluer.'},
 {k:'cam',q:'#sCam',when:()=>(!!state.im&&state.served>=7)||(dayOf().n>=2&&gameHour()>=11),t:'La caméra. Ce bouton tourne la vue. Avec deux doigts, tu peux aussi pivoter, incliner et zoomer.'}];
function tipFree(){ return state.tuto&&!tutS&&mode==='play'&&!dayOf().night&&!ui.panel&&!modalQ.length&&!scBusy()&&!document.getElementById('tut')&&!(typeof titleOn!=='undefined'&&titleOn)&&!(typeof cine!=='undefined'&&cine)&&!(typeof visit!=='undefined'&&visit.on)&&!(typeof watch!=='undefined'&&watch.on)&&!(typeof mgOn!=='undefined'&&mgOn)&&!(typeof rwS!=='undefined'&&rwS)&&!(typeof rush!=='undefined'&&rush); }
function tipShow(s){ const el=tutBox(); el.classList.add('tip'); const S2=tutS={el,i:0,tip:s.k};
 el.querySelector('.tuTxt p').textContent=typoS(s.t); el.querySelector('.tuSkip').style.display='none'; el.querySelector('.tuNext').textContent='Compris';
 tutPlace(el,s); el.querySelector('.tuBub').classList.add('in');
 const end=()=>{ clearInterval(S2.tm); if(tutS===S2) tutS=null; tipT=performance.now(); el.classList.add('out'); setTimeout(()=>el.remove(),350); save(); };
 el.addEventListener('click',e=>{ if(e.target.closest('.tuNext')){ audioInit(); sfx('pop'); end(); } });
 S2.tm=setInterval(()=>{ if(!el.isConnected||el.classList.contains('out')){ clearInterval(S2.tm); return; } if(ui.panel||scBusy()||mode!=='play') return end(); tutPlace(el,s); },250);   // une fenêtre ou une scène passe devant : le conseil s'efface
}
function tipsTick(){ try{
 if(typeof state==='undefined'||!state||!state.tips||state.tips.all||warming) return;
 const now=performance.now();
 if(!tipFree()){ tipBusyT=now; return; }
 if(now-tipBusyT<4000||now-tipT<20000) return;
 for(const s of TIPS){ if(state.tips[s.k]) continue; let ok=false; try{ ok=s.when(); }catch(e){} if(!ok) continue;
  if(s.q){ const tg=document.querySelector(s.q); if(!tg||!(tg.getBoundingClientRect().width>0)) continue; }
  state.tips[s.k]=1; tipShow(s); return; }
 if(TIPS.every(s=>state.tips[s.k])) state.tips={all:1};   // tout est vu : on n'y revient plus
}catch(e){ console.warn(e); } }
setInterval(tipsTick,1000);
// les joueurs qui avaient déjà fait le tour ne reçoivent pas ces conseils
setTimeout(()=>{ try{ if(state&&state.tuto&&!state.tips) state.tips={all:1}; }catch(e){} },0);
