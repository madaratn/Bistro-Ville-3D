# Publier Chez Odette sur le Play Store

Tout ce qui se fait sur GitHub se fait aussi depuis un téléphone, dans le navigateur (version « ordinateur » du site si un menu manque).

## 1. Le compte développeur (une fois)
- https://play.google.com/console : inscription de 25 $ (une seule fois) et vérification d'identité.
- Compte **personnel** créé après novembre 2023 : Google exige un **test fermé avec au moins 12 testeurs, inscrits 14 jours de suite**, avant d'ouvrir la production. Prévois une vingtaine de testeurs (famille, amis) pour garder de la marge.

## 2. La clé d'envoi (une fois)
La clé d'envoi signe chaque fichier envoyé à Google. Google garde de son côté la vraie clé de l'application (« signature par Google Play »), et peut réinitialiser la clé d'envoi si tu la perds.
1. Sur GitHub : **Settings → Secrets and variables → Actions → New repository secret**.
   Nom : `ANDROID_KEYSTORE_PASSWORD`. Valeur : un mot de passe **d'au moins 16 caractères**, que toi seul connais (le mieux : en faire générer un par ton gestionnaire de mots de passe). Note-le dans un endroit sûr : sans lui, la clé est perdue.
2. Onglet **Actions** → « Clé d'envoi Play Store (une seule fois) » → **Run workflow**.
   La clé est créée, chiffrée avec ton mot de passe et rangée dans `store/upload-key.jks.gpg`. Sans le mot de passe, ce fichier est illisible.
3. L'empreinte SHA-256 de la clé s'affiche dans le résumé de l'exécution (information publique, parfois demandée par la Play Console).

Tu préfères faire ta clé toi-même (Android Studio) ? Ajoute alors les secrets `ANDROID_KEYSTORE_BASE64` (le fichier .jks en base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` et `ANDROID_KEY_PASSWORD`, et ne lance pas l'étape 2.

## 3. Le fichier à envoyer (à chaque version)
- Onglet **Actions** → « AAB Play Store » → **Run workflow** (laisse la case « Essai » décochée : cochée, elle vérifie seulement que la construction marche, sans produire de fichier).
- À la fin, télécharge l'artefact **chez-odette-aab** : il contient `chez-odette-<version>.aab`, signé et prêt.
- Le numéro de version suit le README ; le code de version augmente tout seul à chaque exécution.

## 4. Dans la Play Console
1. **Créer l'application** : nom « Chez Odette », langue par défaut français, jeu, gratuit.
2. **Fiche du Store** : textes et images de `store/fiche.md` et du dossier `store/`.
   - **Tablettes** (facultatif, mais conseillé : le jeu s'adapte aux grands écrans depuis la v0.99.24) : cases « Captures d'écran pour tablette 7 pouces » et « 10 pouces », avec `store/captures-tablette-7/` et `store/captures-tablette-10/` (1920 × 1080, en paysage). Google conseille au moins 4 captures pour les grands écrans ; il y en a 6.
   - **Traduction anglaise** (Fiche du Store → Gérer les traductions → anglais) : textes de `store/fiche-en.md`, captures de `store/captures-en/`, `store/captures-tablette-7-en/` et `store/captures-tablette-10-en/`, et bannière `store/banniere-en-1024x500.png`.
   - **Traduction espagnole** (même endroit, à ajouter deux fois : « espagnol (Espagne) – es-ES » et « espagnol (Amérique latine) – es-419 ») : textes de `store/fiche-es.md`, captures de `store/captures-es/`, `store/captures-tablette-7-es/` et `store/captures-tablette-10-es/`, et bannière `store/banniere-es-1024x500.png`. L'icône est la même dans toutes les langues.
3. **Contenu de l'application** :
   - Règles de confidentialité : https://madaratn.github.io/Bistro-Ville-3D/privacy.html
   - Publicités : non. Accès à l'application : aucun identifiant nécessaire.
   - Sécurité des données : aucune donnée collectée, aucune donnée partagée (le jeu se joue hors ligne ; la Ville ne contacte un serveur que si le joueur en saisit l'adresse). Pour la sauvegarde Google d'Android (la partie copiée dans le compte Google du joueur) : l'aide de la Play Console dit qu'une copie rangée par le joueur dans son propre stockage en ligne, que l'application ne lit jamais, n'a pas à être déclarée comme collecte, tout en précisant que « cela dépend de la mise en œuvre ». C'est notre cas (Android s'en charge, l'éditeur n'y accède pas), mais c'est toi qui réponds au formulaire.
   - Classification du contenu : remplis le questionnaire honnêtement (le jeu montre des boissons alcoolisées servies au bar, sans autre contenu sensible) ; la note est calculée automatiquement.
   - Public cible : 13 ans et plus conseillé (en dessous, les règles « Familles » s'appliquent).
4. **Test fermé** : crée la piste, envoie l'AAB, ajoute la liste de tes testeurs (adresses Gmail), partage-leur le lien d'inscription, puis attends 14 jours avec au moins 12 inscrits.
5. **Production** : demande l'accès à la production, envoie l'AAB et soumets à l'examen (quelques jours).

## Recruter tes testeurs
Vise une vingtaine de personnes avec un téléphone Android (il en faut au moins 12 inscrites pendant 14 jours de suite). Message prêt à envoyer :

> Salut ! Je sors mon premier jeu sur Android : Chez Odette, un jeu de bistrot (cuisine, service, déco et une vraie histoire), gratuit et sans pub. Avant la sortie, Google me demande 12 testeurs pendant 14 jours. Tu veux bien m'aider ?
> 1. Envoie-moi l'adresse Gmail de ton téléphone Android.
> 2. Je t'envoie un lien : touche « Devenir testeur », puis installe le jeu depuis le Play Store.
> 3. Reste inscrit 14 jours et garde le jeu installé. Une petite partie de temps en temps m'aide beaucoup.
>
> Un bug, une idée ? Dans le jeu : Plus → « Ton avis », ou Réglages → Partie. Merci !

Dans le jeu, « Ton avis » permet d'écrire sur GitHub, de laisser un avis privé sur le Play Store (testeurs inscrits) ou de copier un rapport (version, téléphone, dernières erreurs) à coller dans un message. Rien n'est envoyé sans le joueur.

## Bon à savoir
- Identifiant de l'application : `com.fargati.chezodette`. Il ne pourra plus jamais changer une fois publié.
- Le jeu vise Android 16 (API 36), comme l'exige Google depuis le 31 août 2026 (Capacitor 8).
- Le jeu est en français, en anglais et en espagnol : sur Android, il s'ouvre dans la langue du téléphone (français ou espagnol si le téléphone est dans l'une de ces langues, anglais sinon), et le joueur peut changer dans Réglages → Jeu → Langue.
- L'APK de test (onglet Releases) s'installe désormais comme une application à part : pour garder ta partie, copie ton code de sauvegarde dans l'ancienne (Réglages → Partie → Sauvegarde) et colle-le dans la nouvelle.
