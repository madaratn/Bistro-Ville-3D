# v0.99.27 : une boisson ne se sert qu'à un client encore dans la salle.
# Le prologue en 3D (le grand bistrot d'autrefois) laissait ses commandes de boissons derrière lui : juste après la première
# scène, le serveur les portait une à une à des tables vides (allers-retours sans fin entre le frigo et la salle).
# cine.js vide désormais ces commandes ; ici, le serveur ignore et repose toute boisson dont le client n'est plus là.
RX("function drinkJob(a,isBarman,urgent){\n const U=d=>!urgent||(d.c&&d.c.st==='wait');",
   "function drinkHere(d){ return !!(d&&d.c&&!d.c.dead&&custs.includes(d.c)); }\nfunction drinkJob(a,isBarman,urgent){\n const U=d=>drinkHere(d)&&(!urgent||d.c.st==='wait');")
RX("function drinkWork(a,j,dt){\n const d=j.d;\n",
   "function drinkWork(a,j,dt){\n const d=j.d;\n if(!d.cancel&&d.st!=='served'&&!drinkHere(d)) d.cancel=true;   // son client est parti : on repose la tasse\n")
RX("const d=drinkOrders.find(d=>d.st==='wait'&&DRINKM[d.k].src==='bar'); if(!d) return false;",
   "const d=drinkOrders.find(d=>d.st==='wait'&&DRINKM[d.k].src==='bar'&&drinkHere(d)); if(!d) return false;")
RX("function resetDrinks(){\n barBusy.clear();\n for(const d of drinkOrders){ if(d.cancel||d.st==='served') continue;",
   "function resetDrinks(){\n barBusy.clear();\n for(const d of drinkOrders){ if(!d.cancel&&d.st!=='served'&&!drinkHere(d)) d.cancel=true; if(d.cancel||d.st==='served') continue;")
