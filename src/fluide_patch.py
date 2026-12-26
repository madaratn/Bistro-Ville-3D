# v0.99.34 : des menus plus fluides (src/fluide.js, src/fluide.css)
# -- la salle en 3D derrière une fenêtre : 20 images par seconde au plus, le téléphone garde sa puissance pour le menu
RX("\n render();\n acc+=dt; if(acc>.5){ acc=0; calcRating(); hud(); }","\n if(!flSkip()) render();\n acc+=dt; if(acc>.5){ acc=0; calcRating(); hud(); }")
# -- le potager ne redessine plus toute sa fenêtre chaque seconde : seuls les comptes à rebours changent (flGarden)
RX("if(ui.panel==='garden'&&ui.tab==='potager'&&ui.plot==null) renderPanel(); }","if(ui.panel==='garden'&&ui.tab==='potager'&&ui.plot==null) flGarden(); }")
