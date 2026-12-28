# Joueur automatique pour l'équilibrage

`sim.py` charge une version de test du jeu, branche `bot.js` (un joueur automatique) et fait défiler des journées entières en quelques secondes.

    DEBUG=1 OUT=/tmp/dbg.html python3 src/build3d.py
    python3 tools/sim.py 45 '{}' /tmp/out.json /tmp/dbg.html 270                      # bon joueur
    python3 tools/sim.py 30 '{"help":0.15,"invest":2,"maxLvl":3,"pdjP":0.5}' /tmp/out.json /tmp/dbg.html 400  # joueur occasionnel
    python3 tools/sim.py 34 '{"help":0,"invest":0}' /tmp/out.json /tmp/dbg.html 180     # joueur qui n'investit jamais

Chaque ligne du tableau est une journée : recettes, dépenses, résultat, caisse, niveau, note, satisfaction, couverts, équipe, taille de salle, file en cuisine, chapitre de l'histoire, clients servis, dette restante.
Depuis la v0.96, le robot joue aussi les scènes (il signe le registre, répond aux choix au hasard, accepte les commandes), écrit l'ardoise le matin et rembourse la dette quand l'histoire le demande. Un second tableau donne, jour par jour, les étoiles du service, la meilleure série d'élan et sa cible, les clients perdus, la part des pourboires, les plats du jour vendus et les commandes livrées.
(Les chemins `/tmp/sim/bot.js` dans `sim.py` sont à adapter si on le lance ailleurs.)


# Captures d'écran à la taille d'un téléphone

`captures.py` ouvre le jeu dans un navigateur sans écran, à la taille voulue, enchaîne une liste d'étapes (ouvrir un panneau, lancer un mini-jeu, changer l'heure…) et assemble les captures en planches. C'est l'outil de la passe de finition v0.95 : il sert à vérifier que rien ne déborde sur un petit écran.

    DEBUG=1 OUT=/tmp/dbg.html python3 src/build3d.py
    VW=360 VH=684 SAVE=/tmp/save.json python3 tools/captures.py etapes.json PREFIXE

- `VW`, `VH` : taille de l'écran (360×684 par défaut, 320×600 pour un petit téléphone, 412×880 pour un grand).
- `SAVE` : une sauvegarde (le contenu de la clé `bistroville_v2`), ou `none` pour une partie neuve.
- `LITE=0` : effets complets (plus lent sans carte graphique) ; `TITLE=1` : passer par l'écran titre.
- `etapes.json` : une liste d'objets `{"name", "js", "wait", "shot", "print"}` ; `js` est exécuté dans le jeu.
- Les chemins `/tmp/aud/` sont à adapter si on le lance ailleurs.

`partie.py` fait tourner une vraie partie en accéléré, sans rien neutraliser, et liste tous les messages et fenêtres que le joueur verrait dans la journée. Les scènes y sont jouées réplique par réplique (lignes `S`), les étapes de l'histoire validées (lignes `*`) et chaque nuit résumée (lignes `=`).


# Essais du multijoueur (v0.99)

`mp_test.py` lance le serveur du dossier `server/` sur un port local, ouvre trois joueurs dans trois navigateurs sans écran et déroule une semaine en ville : installation, confrérie, messages, coup de main, points, quartiers, visite, coup de cœur, tentatives de triche, exclusion, deux bistrots sur la même place, quartier complet, départ.

    DEBUG=1 OUT=/tmp/dbg.html python3 src/build3d.py
    python3 tools/mp_test.py /tmp/dbg.html /tmp/save.json

`mp_test_claude.py` fait jouer deux joueurs à travers le pilote de la page claude.ai, branché sur une imitation de sa base de données (mêmes fonctions, documents gelés, écritures refusées chez les autres).

    python3 tools/mp_test_claude.py /tmp/dbg.html /tmp/save.json

- Il faut Node 18 ou plus, Playwright pour Python et Chrome (`CHROME=/chemin/vers/chrome` s'il est ailleurs).
- La sauvegarde est le contenu de la clé `bistroville_v2` d'une partie déjà commencée.
- Les captures vont dans `/tmp/aud` (`OUT_DIR=…` pour changer).



# Les vignettes toutes prêtes

`vignettes.py` ouvre le jeu dans un navigateur sans écran, photographie une fois les 488 vignettes (meubles, objets de mur, plats, ingrédients, portraits, sols, murs, tapis) en français, anglais et espagnol, relit la lumière d'ambiance, et range le tout dans `src/vignettes.json` (images WebP). `src/build3d.py` met ce fichier dans la page. Il faut Pillow (`pip install pillow`) ; une minute et demie.

    python3 tools/vignettes.py && python3 src/build3d.py

À relancer après avoir ajouté ou changé un meuble, un plat, un sol, un mur, un tapis ou un personnage de l'histoire ; `tests/t_rendu.py` le rappelle. Une image oubliée n'est pas grave : le téléphone la photographie lui-même, comme avant la v0.99.49.
