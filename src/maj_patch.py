# v0.99.36 : mises à jour automatiques de l'appli Android (src/maj_noyau.js et src/maj.js).
# Ici, seulement « Quoi de neuf ? » : les deux chaises dos à dos (v0.99.35) pour tout le monde, et les mises à jour pour l'appli.
RX(" if(!state.cl32){ state.cl32=1;",
   " if(!state.mj36){ state.mj36=1; if(loaded&&window.__maj&&window.__maj.actif) NEWS.push(`<div class=\"row\"><div class=\"emo\">🔄</div><div class=\"info\"><div class=\"t\">Mises à jour automatiques</div><div class=\"sub\">L’appli se met maintenant à jour toute seule au lancement : plus besoin de la réinstaller. Tout se suit dans Réglages, dernier onglet.</div></div></div>`); }\n"
   " if(!state.du35){ state.du35=1; if(loaded) NEWS.push(`<div class=\"row\"><div class=\"emo\">🪑</div><div class=\"info\"><div class=\"t\">Deux chaises sur la même case</div><div class=\"sub\">Entre deux tables, la case du milieu accepte deux chaises dos à dos, une pour chaque table. L’équipe et les clients passent entre les deux.</div></div></div>`); }\n"
   " if(!state.cl32){ state.cl32=1;")
