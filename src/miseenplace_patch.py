# v0.99.7 : la mise en place. Le code vit dans src/miseenplace.js ; ici, les branchements.
# la porte ne s'ouvre qu'une fois la mise en place faite
RX("function setOpen(o){ { const d=dayOf(); if(o&&d.closing&&!d.night)","function setOpen(o){ let fresh=0; { const d=dayOf(); if(o&&d.closing&&!d.night)")
RX("if(o&&d.night){ delete d.night; d.t=0;","if(o&&d.night){ fresh=1; delete d.night; d.t=0;")
RX("if(!PM) setTimeout(()=>toast('Jour '+d.n+' · 8 h. Bonne journée !'),900); } } state.open=!!o;","if(!PM&&!mepWanted()) setTimeout(()=>toast('Jour '+d.n+' · 8 h. Bonne journée !'),900); } } if(o){ try{ if(mepGate(fresh)){ hud(); return; } }catch(e){ console.warn(e); } } state.open=!!o;")
# l'horloge tourne pendant la mise en place
RX("if(!warming&&(isOpen()||inHouse()||(dayOf().closing&&!dayOf().night))) dayTick(dt);","if(!warming&&(isOpen()||inHouse()||mepClock()||(dayOf().closing&&!dayOf().night))) dayTick(dt);")
# la pancarte du bas
RX("bo.firstChild.firstChild.textContent=o?'OUVERT':'FERMÉ'; bo.lastChild.textContent=o?'Fermer':'Ouvrir';","bo.firstChild.firstChild.textContent=o?'OUVERT':'FERMÉ'; bo.lastChild.textContent=o?'Fermer':'Ouvrir'; try{ mepBtn(bo,o); }catch(e){}")
# le bilan : l'heure d'ouverture
RX("IX=incDayHTML(d);","IX=incDayHTML(d)+mepDayHTML(d);")
RX('<button class="b green" data-a="daygo">Ouvrir pour le jour ${n+1}</button>','<button class="b green" data-a="daygo">Commencer le jour ${n+1}</button>')
RX("ne commence que quand tu ouvres (ce bouton, ou la pancarte de la porte).","ne commence que quand tu le décides (ce bouton, ou la pancarte de la porte). Au matin, la mise en place t’attend avant d’ouvrir.")
# l'aide
RX("Ton équipe s’en occupe, sauf la caisse","Chaque matin, la mise en place se fait avant d’ouvrir (chaises, livraison, ménage, fourneaux…) : touche les bulles dans la salle, la porte reste fermée tant que tout n’est pas prêt, et l’horloge tourne. Ensuite, ton équipe s’occupe du service, sauf la caisse")
# v0.99.8 : la file devant la porte pendant la mise en place
RX("function update(dt){ momTick(dt); try{ incTick(dt); }catch(e){ console.warn(e); }","function update(dt){ momTick(dt); try{ incTick(dt); }catch(e){ console.warn(e); } try{ mepTick(dt); }catch(e){ console.warn(e); }")
RX("c.tt=.6; if(!entranceBusy()){","c.tt=.6; if(!entranceBusy()&&isOpen()){")      # porte fermée : on attend dehors
RX("c.pat-=dt*(c.sitting?(c.wspot&&c.wspot.inside?.5:.8):1.4)*incPatMul();","c.pat-=dt*(c.sitting?(c.wspot&&c.wspot.inside?.5:.8):1.4)*incPatMul()*(c.mepQ&&!isOpen()?mepQPat():1);")
RX("const w=freeWaitSpot(c);","const w=(c.mepQ&&!isOpen())?null:freeWaitSpot(c);")   # pas de banc à l'intérieur tant que c'est fermé
RX("const inHouse=()=>custs.filter(c=>c.st!=='pass'&&c.st!=='leave').length;","const inHouse=()=>custs.filter(c=>c.st!=='pass'&&c.st!=='leave'&&!(c.mepQ&&c.st==='queue'&&!isOpen())).length;")
# v0.99.8 : les demandes spéciales dans l'aide
RX("un client qui se plaint ou qui file sans payer) n’attendent que toi","un client qui se plaint ou qui file sans payer) et les demandes spéciales (un client allergique, une table qui change d’avis, un anniversaire) n’attendent que toi")
