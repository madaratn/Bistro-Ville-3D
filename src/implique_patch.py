# Le joueur d'abord (v0.99.64) : les points d'accroche de src/implique.js dans la logique du jeu (le toucher et les bulles : src/render3d.js).
RX("   else if(c.hostT>(rush?1.5:4)||!hostOn()) goSeat(c);","   else if(imHost(c,dt)){} else if(c.hostT>(rush?1.5:4)||!hostOn()) goSeat(c);")
RX("if(c.entT>28){","if(c.entT>28&&!(c.st==='host'&&imAcc())){")
RX("key=g?g.id+'|'+g.t+'|'+pc+'|'+(g.ready?1:0):'fin';","B=imButHTML(), key=(g?g.id+'|'+g.t+'|'+pc+'|'+(g.ready?1:0):'fin')+'|'+B;")
RX("  el.innerHTML=g?`<span class=\"gl\">","  el.innerHTML=B+(g?`<span class=\"gl\">")
RX("<span class=\"gb\"><i style=\"width:100%\"></i></span>';\n  el.classList.toggle('ready'","<span class=\"gb\"><i style=\"width:100%\"></i></span>');\n  el.classList.toggle('ready'")
# Le service au ralenti quand personne ne touche l'écran (v0.99.65)
RX("(dayOf().closing&&!dayOf().night))) dayTick(dt);","(dayOf().closing&&!dayOf().night))) dayTick(dt*imLent());")
RX("spawnT-=dt*(rush?3:1)*storyMul()","spawnT-=dt*imFlux()*(rush?3:1)*storyMul()")
# Moins de touchers (v0.99.66) : étincelles de cuisson et trouvailles deux fois plus rares, et deux fois plus généreuses
RX("momCookT=11+Math.random()*10;","momCookT=24+Math.random()*18;")
RX("m.j.t*=.3; addXP(2);","m.j.t*=.3; addXP(4);")
RX("itemT=rnd(30,55); spawnItem();","itemT=rnd(65,110); if(!imEquipe()) spawnItem();")
RX("  if(state.menu.length&&active<seatCount()+queueCap()&&","  if(state.menu.length&&active<imPlaces()&&")
