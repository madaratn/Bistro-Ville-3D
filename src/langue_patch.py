# v0.99.29 : la langue suit celle du téléphone ou du navigateur, et le choix est gardé dans la partie (src/langue.js)
# -- la nouvelle de la version, pour le joueur dont le jeu vient de changer de langue tout seul (aucun choix fait, appareil pas en français, hors appli Android)
RX(" if(!state.ov28){ state.ov28=1;",
   " if(!state.lg29){ state.lg29=1; if(loaded&&!LG_CHOIX&&LANG!=='fr'&&!(typeof APP_CAP!=='undefined'&&APP_CAP)) NEWS.push(`<div class=\"row\"><div class=\"emo\">🌍</div><div class=\"info\"><div class=\"t\">Le jeu parle ta langue</div><div class=\"sub\">Chez Odette suit maintenant la langue de ton téléphone. Pour en changer : Réglages → Jeu → Langue. Ton choix est gardé avec ta partie.</div></div></div>`); }\n if(!state.ov28){ state.ov28=1;")
