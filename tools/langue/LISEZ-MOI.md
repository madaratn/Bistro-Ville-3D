# Traduction anglaise : la boîte à outils

- `all.json`, `play_tpl.json`, `k*.json` : les textes français à traduire (normalisés : # = un nombre, @ = un nom de plat, d'ingrédient ou de voisin).
- `t1.txt` … `t6.txt` : les traductions, une par ligne, `numéro|anglais` (`=` : identique, `-` : laissé aux règles de composition) ; `X|français|anglais` pour un ajout libre.
- `gen.py` : régénère `src/langue_en.js` (vérifie qu'aucune ligne ne manque et que les # et @ correspondent). À lancer depuis ce dossier.
- `collect.py` + `col.js` : ouvre toutes les fenêtres du jeu (build debug) et liste ce qui n'est pas encore traduit.
- `play_en.py` : fait tourner une partie accélérée et liste les messages du service pas encore traduits.
