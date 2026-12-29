# Le serveur du classement des vrais joueurs

Noms de bistrots, icônes, niveaux, points de la semaine et aménagement des salles (pour les visiter), rien d'autre : pas de compte, pas de messages, pas d'adresse IP enregistrée.
Il tourne sur Cloudflare Workers avec une base D1.

- **Le mettre en ligne** : le bouton https://deploy.workers.cloudflare.com/?url=https://github.com/madaratn/Bistro-Ville-3D/tree/classement-en-ligne/server/classement
  crée le serveur et sa base dans le compte Cloudflare de Sally. L'adresse obtenue (`https://….workers.dev`) va dans `RANG_URL` (`src/build3d.py`).
- **Tant que `RANG_URL` est vide**, l'onglet « Vrais joueurs » n'existe pas et rien n'est envoyé.
- **Avant d'ouvrir** : `privacy.html` validé par Sally, et le formulaire « Sécurité des données » de la Play Console.
- **L'essayer** : `node server/classement/essai.mjs`, ou `npx wrangler dev` dans ce dossier. Test : `tests/t_rang.py` (`RANG_ESSAI=http://127.0.0.1:8787` pour viser wrangler).
- **Effacer une fiche à la main** : console D1, `DELETE FROM joueurs WHERE id='…'`.

Limites : les points sont déclarés par chaque appareil (le serveur refuse seulement les bonds) ; la liste des mots interdits est courte, les joueurs signalent le reste.
