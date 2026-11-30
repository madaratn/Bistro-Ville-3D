# Traduction anglaise : la boîte à outils

- `all.json`, `play_tpl.json`, `k*.json` : les textes français à traduire (normalisés : # = un nombre, @ = un nom de plat, d'ingrédient ou de voisin).
- `t1.txt` … `t6.txt` : les traductions, une par ligne, `numéro|anglais` (`=` : identique, `-` : laissé aux règles de composition) ; `X|français|anglais` pour un ajout libre.
- `gen.py` : régénère `src/langue_en.js` (vérifie qu'aucune ligne ne manque et que les # et @ correspondent). À lancer depuis ce dossier.
- `collect.py` + `col.js` : ouvre toutes les fenêtres du jeu (build debug) et liste ce qui n'est pas encore traduit.
- `play_en.py` : fait tourner une partie accélérée et liste les messages du service pas encore traduits.
- `verif.py` : **le garde-fou**. Depuis la racine : `python3 tools/langue/verif.py`. Il construit le jeu, extrait tous les textes du script assemblé (`textes.py`), ouvre toutes les fenêtres sur `partie_test.json` et parcourt toute l'histoire. Il liste ce qui n'a pas de traduction (aussi dans `manquants.json`) et sort en erreur s'il en reste. Pour corriger : ajouter des lignes `X|français|anglais` dans un fichier `t*.txt`, puis `python3 gen.py` dans ce dossier.
- `ignore.txt` : les textes volontairement laissés tels quels (noms, gabarits à pluriels, textes traduits par une règle de `src/langue.js`).
