# v0.99.49 : moins de calcul pour le même temps de jeu
# -- temps accéléré (×2, ×3) et film du début (×5) : un seul pas plus long au lieu de plusieurs petits d'affilée. Le pas ne dépasse jamais un
#    dixième de seconde, la limite déjà en usage quand un téléphone affiche dix images par seconde.
RX("if(mode==='play'&&!titleOn&&!scOn){ const n=cine?cine.speed:gameSpeed(); for(let k=0;k<n;k++) update(dt); }",
   "if(mode==='play'&&!titleOn&&!scOn){ let r=dt*(cine?cine.speed:gameSpeed()); while(r>1e-6){ const p=Math.min(.1,r); update(p); r-=p; } }")
# -- la salle déjà au travail quand on ouvre le jeu : le même temps simulé, en deux fois moins de pas
RX("try{ n=n||1900+Math.floor(Math.random()*700); for(let i=0;i<n;i++) update(.05); }",
   "try{ n=(n||1900+Math.floor(Math.random()*700))/2; for(let i=0;i<n;i++) update(.1); }")
# -- au lancement : la ville et la salle sont montées et leurs programmes graphiques demandés avant la simulation ; la puce les prépare
#    pendant que le processeur calcule (voir src/prepare.js), au lieu d'attendre l'un après l'autre
RX("if(!city.ready){ buildCity(cityRoot); cityKey=S; }\n","if(!city.ready){ buildCity(cityRoot); cityKey=S; }\n if(!PREP.et) try{ render(); }catch(e){ console.warn(e); }\n")
