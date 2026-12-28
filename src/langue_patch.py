# v0.99.29 : la langue suit celle du téléphone ou du navigateur, et le choix est gardé dans la partie (src/langue.js)
# -- la nouvelle de la version, pour le joueur dont le jeu vient de changer de langue tout seul (aucun choix fait, appareil pas en français, hors appli Android)
RX(" if(!state.ov28){ state.ov28=1;",
   " if(!state.lg29){ state.lg29=1; if(loaded&&!LG_CHOIX&&LANG!=='fr'&&!(typeof APP_CAP!=='undefined'&&APP_CAP)) NEWS.push(`<div class=\"row\"><div class=\"emo\">🌍</div><div class=\"info\"><div class=\"t\">Le jeu parle ta langue</div><div class=\"sub\">Chez Odette suit maintenant la langue de ton téléphone. Pour en changer : Réglages → Jeu → Langue. Ton choix est gardé avec ta partie.</div></div></div>`); }\n if(!state.ov28){ state.ov28=1;")

# v0.99.57 : la langue se choisit avant tout le reste, et se change d'un geste (écran titre, réglages) ; les réglages ont un vrai engrenage
RX("""gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'""",
   """gear:'<path d="M10.3 4.6L10.5 1.9L13.5 1.9L13.7 4.6A7.6 7.6 0 0 1 16.0 5.6L18.1 3.8L20.2 5.9L18.4 8.0A7.6 7.6 0 0 1 19.4 10.3L22.1 10.5L22.1 13.5L19.4 13.7A7.6 7.6 0 0 1 18.4 16.0L20.2 18.1L18.1 20.2L16.0 18.4A7.6 7.6 0 0 1 13.7 19.4L13.5 22.1L10.5 22.1L10.3 19.4A7.6 7.6 0 0 1 8.0 18.4L5.9 20.2L3.8 18.1L5.6 16.0A7.6 7.6 0 0 1 4.6 13.7L1.9 13.5L1.9 10.5L4.6 10.3A7.6 7.6 0 0 1 5.6 8.0L3.8 5.9L5.9 3.8L8.0 5.6A7.6 7.6 0 0 1 10.3 4.6Z"/><circle cx="12" cy="12" r="3.3"/>'""")
# -- premier lancement (aucun choix gardé, ni à part ni dans la partie) : les trois langues, celle du téléphone en vert
RX("titleOn=true; const el=document.createElement('div'); el.id='title'; document.body.appendChild(el); let view='main';",
   "titleOn=true; const el=document.createElement('div'); el.id='title'; document.body.appendChild(el); let view=LG_CHOIX||lgFait?'main':'lang';")
RX("<span>L’héritage de Mamie Odette</span></div><div class=\"tiBox\">';", "<span>L’héritage de Mamie Odette</span></div><div class=\"tiBox'+(view==='lang'?' tiLang':'')+'\">';\n  if(view==='lang') h+=lgTitre(); else")
RX("el.innerHTML=h+'</div><div class=\"tiV\">'", "el.innerHTML=h+'</div>'+(view==='main'?lgPuces():'')+'<div class=\"tiV\">'")
RX("  if(t==='cont') return start();\n", "  if(t==='lang'){ if(lgChoisir(b.dataset.v)) return; view='main'; return draw(); }\n  if(t==='cont') return start();\n")
# -- langue changée depuis les réglages : on revient tout droit dans le bistrot, sans repasser par l'écran titre
RX("fresh=sessionStorage.getItem('bv_new')==='1'; sessionStorage.removeItem('bv_new');", "fresh=sessionStorage.getItem('bv_new')==='1'||(hasSave&&sessionStorage.getItem('bv_lgret')==='1'); sessionStorage.removeItem('bv_new'); sessionStorage.removeItem('bv_lgret');")
