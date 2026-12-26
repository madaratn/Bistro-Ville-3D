# v0.99.38 : fluidité (voir src/perf.js)
# -- écrans à 120 Hz et plus : pas plus d'une image toutes les 10 ms. À 120 Hz, le jeu dessine une image sur deux (60 par seconde,
#    à intervalles égaux) au lieu de courir après 120 sans les tenir, ce qui donnait un mouvement irrégulier et un téléphone chaud.
#    À 60 et 90 Hz rien ne change (une image tous les 16,7 ou 11,1 ms passe le seuil) ; à 144 Hz, 72 images par seconde.
RX("function frame(t){\n if(optG('fps',0)===1&&t-last<30){ requestAnimationFrame(frame); return; }",
   "function frame(t){\n if(t-last<(optG('fps',0)===1?30:10)){ requestAnimationFrame(frame); return; }")
