**Jouer en ligne : https://madaratn.github.io/Bistro-Ville-3D/**

# Chez Odette — prototype v0.99.97

Jeu mobile de gestion de restaurant (Android + iOS), inspiré des mécaniques de Restaurant City,
avec un nom, des graphismes et des personnages 100 % originaux.

## Ce qui est déjà jouable

| Système | Contenu |
|---|---|
| Restaurant isométrique | Salle 11×11 agrandissable jusqu'à 16×16, jardin à gauche, rue, porte, haies, enseigne avec le nom du resto, ardoise du menu |
| Clients et service | Arrivent par la rue (file d'attente si c'est complet), sont accueillis et conduits à une table propre par un serveur (une tablée par table), lisent le menu, lèvent la main, commandent sur la tablette du serveur (la commande s'affiche sur l'écran de la cuisine), mangent, demandent l'addition (terminal de paiement), laissent un pourboire selon leur satisfaction |
| Entretien | Après le départ des clients : débarrassage avec un bac, restes vidés dans la poubelle, vaisselle au retour plonge (bord de la cuisine), lavée à l'évier par un cuisinier |
| Circulation | Chacun réserve la case où il va, attend que l'autre passe, contourne ou s'écarte poliment dans les passages étroits ; serveurs chargés et clients prioritaires |
| Cuisine | Espace réservé aux cuisiniers, réglable (coin, largeur, profondeur) : gazinières, fours, tables de préparation, évier, passe-plat. Chaque plat suit son circuit (découpe → gaz ou four → passe-plat), visible sur le rail des bons |
| Boissons | Frigo dès le niveau 1 (eau, soda, jus, bière), bar à cocktails au niveau 5 (vin, mojito, cosmopolitan, spritz, whisky), barman |
| Équipe | Cuisiniers, serveurs (service, boissons, débarrassage), barmans, agents d'entretien : dix niveaux, neuf compétences par métier, et des personnages à collectionner, chacun avec son talent |
| Menu | 15 recettes (entrées, plats, desserts), de 3 à 6 places au menu, niveaux 1 à 10 améliorés avec des ingrédients |
| Ingrédients | Potager en temps réel (10 graines, parcelles en plus), marché, ingrédients bonus à ramasser sur le trottoir, quiz gourmand (5 questions/jour) |
| Déco | Catalogue intégré au mode déco (tables, chaises, équipement, bar, déco, 53 sols, 22 tapis, 64 murs, 151 objets muraux, réserve), glisser-déposer, une table emmène ses chaises, pivoter, copier, ranger dans la réserve, vendre, annuler, cases valides en surbrillance, contrôle qui empêche de bloquer le passage |
| Progression | Pièces, XP et niveaux avec déblocages, note ★ du resto (déco + menu + satisfaction − saleté) qui fait varier l'affluence et la patience |
| Quartier | Bar avec terrasse, cinéma, galerie marchande, immeubles (fenêtres éclairées la nuit). Passants qui vont au cinéma, au bar, font les boutiques ou traversent le trottoir d'en face ; les clients arrivent du quartier et y repartent |
| Ambiance | Carnet de commandes compact et repliable, bulles discrètes, rien qui clignote, mode « Regarder » (interface masquée, caméra qui se promène) |
| Divers | Sauvegarde automatique, sons, tutoriel, conseils au fil du jeu, réglages |

### v0.99.97 : les rubis, la monnaie premium
Demandes de Sally (2 janvier) : « un autre type de coin […] qui est juste fait pour acheter des choses premium », « une boutique où on peut acheter ces coins-là », « on peut juste les acheter qu'avec l'argent réel », « on peut aussi acheter de l'argent du jeu avec des coins premium ».

- **Les rubis** (`src/rubis.js`) paient tout le premium : tenues, vaisselle, packs, et les personnages premium, qu'on peut garder pour de bon (300, `RB_PERSO`). Ils ne se gagnent pas en jouant.
- **Aucun vrai paiement** : `RB_OUVERT=false`. La Boutique de rubis montre quatre lots (100 à 0,99 €, 320 à 2,99 €, 550 à 4,99 €, 1 200 à 9,99 €), boutons éteints, « Bientôt ». Prix et quantités sont des propositions.
- **Essayer** : avec l'aperçu de la v0.99.96 (`?pubs`, ou cinq touchers sur le numéro de version), les boutons ajoutent des rubis d'essai sans payer. À retirer à l'ouverture de la vente (`state.rb.es` les compte).
- **Échange** : 1 rubis = 100 pièces du jeu (`RB_TAUX`), dans ce sens seulement.
- **Les prix premium** sont passés des pièces aux rubis (environ 60 pièces pour 1 rubis, arrondi à 5). Un achat direct demande deux touchers : « Confirmer ».
- **Tant que la vente est fermée**, le bandeau du menu Plus n'annonce pas de pack et n'affiche pas « Nouveau ».
- **Pour ouvrir la vente** : compte Google vérifié, Google Play branché dans `ACT.rbach` (créditer après confirmation), `privacy.html` et fiche du Store revus avec l'accord de Sally, phrases « rien n'est à payer aujourd'hui » retirées.
- **Sauvegardes** : `state.rb={n,es}`, absent ou abîmé = zéro. Tout ce qui a été acheté en pièces reste acquis. Un personnage gardé va dans `state.pk.o`, comme ceux qu'on gagne.

Test : `tests/t_rubis.py`.

### v0.99.96 : les emplacements de pub, en aperçu
Demande de Sally (2 janvier) : « Ajoute des placeholder pour la pub et où on peut l'ajouter ».

- **Rien de réel** (`src/pubs.js`) : aucune régie, aucun envoi, aucun gain. Un écran fictif de cinq secondes montre où passerait la vidéo.
- **Un joueur ne voit rien** : l'aperçu s'allume avec l'adresse du jeu suivie de `?pubs`, ou par cinq touchers sur le numéro de version (Réglages, Partie). Une ligne « Emplacements de pub » apparaît alors dans Réglages, Jeu : la liste des places, « Essayer », et « Masquer l'aperçu ».
- **Cinq places** (`PUB_K`), à partir du niveau 5 (`PUB_NV`), toujours au choix du joueur et avec le gain annoncé : bilan du soir (pourboires doublés), retour après une absence (gains doublés), énergie (+10), coup de feu de plus quand les trois sont faits, 30 minutes de moins sur une amélioration de cuisine. Les gains et les fréquences sont des propositions.
- **À éviter** : au lancement, en plein service, pendant l'histoire, en bandeau sur la salle.
- **La stratégie ne change pas** : pas de pub à la sortie. Avant d'en brancher une vraie : écran de consentement, `privacy.html` et fiche du Store à revoir avec l'accord de Sally, acheteurs dispensés, nouvel APK.
- **Sauvegardes** : rien. Le réglage est sur l'appareil (`bv_pubs`).

Test : `tests/t_pubs.py`.

### v0.99.95 : la boutique premium et ses packs
Demandes de Sally (2 janvier) : « fais-moi une boutique premium bien organisée », « des packs promotionnels qui sont dispo que dans une période limitée dans le temps ».

Avant, le premium était éparpillé : la vaisselle et les tenues au bout des onglets de « Boutique et styles », les personnages dans Équipe.

- **Un seul endroit** (`src/boutique.js`) : Plus, bandeau doré « Boutique premium », à partir du niveau 4 (`PR_NIV`). Quatre rayons : À la une, Personnages, Tenues, La vaisselle.
- **À la une** : la caisse, la collection (32 pièces), le pack du moment, l'invité gratuit du jour, trois pièces à ta portée et celles du prochain niveau.
- **Tenues** : rangées par pièce (hauts, tabliers, coiffes, cou, détails), puis les habits exclusifs par personnage. Toucher une pièce l'essaie dans la garde-robe, où on l'achète ; un bouton ramène au rayon (`ui.prR`).
- **Les packs** (`PR_PK`) : onze par an, environ deux semaines chacun, aux mêmes dates chaque année. Trois ou quatre pièces, 30 % moins cher que leur prix habituel ; on ne paie que celles qui manquent. Après la date, les pièces restent en vente à leur prix normal, et la fenêtre le dit : pas de fausse urgence. La date est celle du téléphone, pas l'aperçu des fêtes.
- **Tout est en pièces du jeu.** Aucun prix en euros, aucun tirage au hasard.
- **« Boutique et styles »** garde les meubles, les styles et la garde-robe. La vaisselle n'y est plus.
- **Ajouter un pack** : une ligne dans `PR_PK`, sans chevaucher un autre, sans commencer ni finir un 1er.
- **Sauvegardes** : les achats vont dans `state.tn` et `state.vs`, comme avant. `state.pr={vu}` (le dernier pack vu) et `state.pr95` (l'annonce est passée).

Test : `tests/t_boutique.py`.

### v0.99.93 : des têtes un peu plus carrées
Demande de Sally (1er janvier) : « tu peux travailler les types de tête qu'il soit un peu plus carré mais pas trop ».

- **Cinq formes** (`TETES`, `src/tetes.js`) : carrée, large, haute, douce, fine. `n` règle les angles (2 = l'œuf d'avant) : 2,45 à 2,85.
- **Tout suit** : crâne, oreilles, cheveux, barbe, lunettes et chapeaux sont déformés ensemble au montage (`teteGeo`) ; les yeux, les sourcils et la bouche se déplacent avec leurs os (`teteOs`). Une nouvelle coiffure ou un nouveau chapeau n'a rien à prévoir.
- **Chacun garde la sienne** : tirée du numéro de la personne, ou fixée pour l'histoire (`TETE_QUI`). Cheveux et tenues ne changent pas. Rien dans la sauvegarde.
- Les vignettes sont refaites.

Test : `tests/t_vivant.py`.

### v0.99.92 : des personnages plus vivants
Demande de Sally (1er janvier) : « ajouter un petit peu plus de vie aux personnages, un petit peu plus de réalisme ».

Vu avant, image par image et de tout près : les yeux toujours grands ouverts, un clignement qui écrasait l'œil en un trait, un regard fixe, et un visage qui sautait d'une expression à l'autre (un client ravi repartait les yeux fermés).

- **Les paupières** (`paup`, `cils`, `src/chars_hd.js`) : quatre os de plus, `cilR/L` et `basR/L`. Celle du haut descend avec la ligne des cils, celle du bas remonte quand on sourit. L'iris est un peu plus petit : on voit où chacun regarde. Nez dessiné, lèvres autour de la bouche ouverte, tête d'adulte 5 % plus petite.
- **Le regard** (`viRegard`, `src/vivant.js`) : les yeux partent d'abord, la tête suit, puis le buste. On suit des yeux un plat qui passe, celui qui parle cherche ses mots en regardant ailleurs, celui qui écoute hoche la tête. Un membre de l'équipe et quelqu'un qui se croisent de près se saluent d'un signe de tête, au plus une fois toutes les quinze secondes.
- **L'humeur** (`viHumeur`) : joie, agacement, peine et surprise montent et redescendent. Le plat arrive : surprise, puis sourire ; une bonne bouchée se savoure les yeux fermés ; l'attente se lit peu à peu ; une équipe au moral bas a les paupières lourdes.
- **Le caractère** (`viCar`) : dos, balancement des bras, vivacité, tête penchée, toujours les mêmes pour une même personne. Les anciens sont un peu voûtés, les enfants sautillent et balancent les jambes à table.
- **À table** : six petits gestes de plus (une mèche derrière l'oreille, les doigts qui pianotent, les bras croisés, s'adosser, une main sur le ventre, un coup de serviette).
- **Les acteurs des scènes et les portraits** ont les mêmes paupières ; les vignettes sont refaites.
- **Corrigé au passage** : assis, les petits gestes de la file d'attente ne démarraient jamais (leur minuterie repartait à chaque image).
- **Fin de chapitre, « Réduire les animations »** : le carnet restait vide un instant sur un appareil lent (`.calme *`, `src/fin.css` : plus aucune transition).
- **Coût** : environ 4 à 8 millionièmes de seconde de plus par personnage et par image sur la machine de test. Pas mesuré sur le Fold.
- **Sauvegardes** : `state.vi92` (l'annonce est passée), rien d'autre.

Test : `tests/t_vivant.py`.

### v0.99.91 : une petite scène à la fin de chaque chapitre
Demande de Sally (1er janvier) : « des animations pour les fins de chapitre […] on a une petite histoire, quelque chose qui se passe […] sans avoir à appuyer […] qui montre qu'on vient de finir un chapitre et qui ouvre le prochain ».

- **Tout s'enchaîne seul** (`src/fin.js`) : un voisin entre avec le souvenir du chapitre et rejoint Odette devant le vaisselier ; le souvenir vole jusqu'à son étagère, la salle fait la fête et les gains s'affichent ; le carnet s'ouvre sur la page retrouvée ; la page se tourne sur le chapitre suivant, dont la première scène démarre aussitôt. Une vingtaine de secondes. Un toucher passe à l'image suivante, « Passer » saute tout.
- **Plus de bouton « Terminer le chapitre » à chercher** : une fois le dernier objectif atteint, le chapitre se termine de lui-même dès que le joueur a les mains libres (`finAuto` : aucune fenêtre, pas de coup de feu, doigt levé). Le bouton reste dans Histoire. Les étapes 1 et 2 se valident comme avant.
- **Les dernières répliques défilent seules** (`auto:1` dans une scène), au rythme de la lecture. Une question posée au joueur attend toujours sa réponse.
- **Fin de saison** : trois voisins de plus viennent voir, et la fête est plus grande.
- **La fenêtre « Chapitre terminé » disparaît** : tout ce qu'elle disait est dans la scène.
- **Revoir** : Histoire, Mes scènes, « La fin ». Rien n'est gagné une deuxième fois.
- **Écrire un chapitre** : rien à ajouter. Le porteur est le premier qui parle dans `outro` ; `FIN_QUI` permet d'en choisir un autre.
- **Sauvegardes** : les gains sont donnés avant la scène. `state.story.out` (déjà là) la rejoue si l'appli est fermée au milieu (`outF` : sans redire les dernières répliques). `state.fin91` : l'annonce est passée. « Réduire les animations » du téléphone : mêmes images, sans mouvement de caméra.

Test : `tests/t_fin.py`.

### v0.99.90 : des médailles plus justes, et un mode tranquille
Demande de Sally (1er janvier) : « Oui je veux bien tu équilibre le jeu et que ça soit plus facile pour les joueurs débutants qui veulent rester dans un mode chill ».

Mesuré avant (`tools/mesure_clics.py`, deux journées) : au niveau 10, l'or tombait à chaque service, même pour un joueur distrait, et l'argent sans rien toucher. Au niveau 3, un joueur appliqué restait le plus souvent à l'argent, parce que les plats débutants plaisent moins. C'était à l'envers.

- **Le régal suit le niveau** (`incRegal`, `src/imprevus.js`) : 64 % au niveau 1, 80 % à partir du niveau 9 (75 % pour tous avant).
- **La présence** (`incPres`) : à partir du niveau 6 en Normale, et toujours en Chef, l'or demande un petit geste pour cinq repas (de 4 à 12 par service). Un coup du patron en vaut 4. Un critère manqué, c'est une médaille de moins.
- **L'or rapporte deux fois plus** (`INC_RW`).
- **Mesuré après**, niveau 10 : or à tous les services pour l'appliqué, argent presque toujours pour le distrait, bronze pour qui ne touche à rien. Niveau 3, appliqué : or partout.
- **Le mode Détente** : clients 30 % plus patients, médailles sur l'accueil et le régal seulement (jamais moins que le bronze, primes à 60 %), jauge du coup du patron plus courte. Toujours ni imprévu ni caisse à tenir. Mesuré au niveau 3 sans rien toucher : aucun client fâché, la journée reste bénéficiaire.
- **On le trouve** : « Je préfère jouer tranquille » dans les fenêtres d'Odette des jours 2 et 3 ; une proposition, une seule fois, après un soir difficile (`incSoir`, jusqu'au niveau 8) ; un bouton dans « Quoi de neuf ? ». Réversible dans Réglages, Jeu.
- **Sauvegardes** : `state.dt90`, `state.inc.dur` (déjà proposé), `state.inc.seen.pres`. Personne ne change de difficulté sans le choisir.

Test : `tests/t_detente.py`.
### v0.99.89 : le coup du patron
Demande de Sally (1er janvier) : « Tu peux revoir les mécanismes de jeu et les améliorer ».

Mesuré avant (`tools/mesure_clics.py`, niveau 10, 24 places, deux journées) : un joueur appliqué, 190 gestes, ne gagnait que 6 % de recettes de plus que celui qui ne règle que les imprévus, 80 gestes. Bien jouer ne se voyait pas, et aucun geste ne demandait de choisir.

- **Une étoile à droite, sous l'énergie** (`src/patron.js`, `#sCp`) se remplit quand le service se passe bien : client content 1, petit geste 1, imprévu réglé 3. Il en faut 1,9 par place (`cpMax`), soit environ cinq coups par journée. Elle n'avance pas quand l'équipe tient la salle seule.
- **Pleine, elle attend** : ni minuteur, ni perte. Le joueur choisit le moment, et l'un des trois coups, qui disent chacun qui ils toucheraient à cet instant :
  - *Cuisine à fond* : 40 secondes de cuisine deux fois plus rapide, et les plats commandés se paient 35 % de plus ;
  - *Tournée générale* : 45 de patience à tout le monde, et 6 de satisfaction ;
  - *Pourboires en or* : pendant 40 secondes, chaque repas payé laisse 45 % de plus.
- **Équilibre** : toujours le même coup, sur deux journées, les trois se valent (résultat par heure de jeu : 13 964, 14 185 et 14 591 ; 12 676 avant). La cuisine seule n'apportait rien, car ce sont les places qui limitent, pas les fourneaux : d'où le supplément sur les plats. Ces chiffres varient de quelques pour cent d'une partie à l'autre.
- **Facultatif** : deux touchers par coup, une dizaine par journée. Celui qui n'y touche pas garde ses recettes d'avant.
- **Corrigé au passage** : après une panne ratée en difficulté Normale, le message conseillait « quatre petits coups de clé », alors qu'un seul suffit depuis la v0.99.32.
- **À savoir** : les médailles de service sont presque toujours en or dans ces mesures, même pour un joueur distrait ; elles ne départagent plus personne. Pas changé ici.
- **Sauvegardes** : `state.cp={v,n}` et `state.cp89` (l'annonce est passée) ; absents, jauge vide. L'effet en cours n'est pas gardé.

Test : `tests/t_patron.py`.
### v0.99.88 : le profil de chaque membre de l'équipe
Demande de Sally (31 décembre) : « Je veux que on puisse voir le profil de tous les membres du staff ».

- **Une fiche pour tout le monde** (`src/profils.js`, fenêtre `equipier`) : employés ordinaires et personnages, premium compris. Le personnage en 3D dans sa tenue du moment, son métier, son humeur, son histoire, son niveau, ses jours dans l'équipe, ses tâches faites, sa vitesse, son salaire et ses compétences apprises.
- **Où** : Mon équipe (le visage ou « Profil »), ou en touchant l'employé en salle. En plein coup de feu et pendant le tutoriel, ce toucher dit seulement son nom. Les flèches passent d'un collègue à l'autre.
- **La page d'entrée** : « Compétences » et « Garde-robe » partent de cette fiche. Le bouton « Habiller » de chaque ligne de l'équipe (v0.99.87) y a déménagé, et la garde-robe ramène au profil. La fenêtre Personnages reste celle de la collection (gagner, inviter, mettre au repos).
- **L'histoire d'un employé ordinaire** : sa ville, ce qui lui plaît ou non et son rêve sont tirés de son numéro (`eqTire`), toujours les mêmes. Du récit, sans effet sur le service. Ne pas allonger `EQ_V`, `EQ_A`, `EQ_D`, `EQ_R` : les profils déjà vus changeraient ; remplacer une ligne est possible.
- **Le portrait ressemble enfin à la personne** : le petit rond d'un employé ordinaire est une photo de son personnage en 3D (`staffImg`, `src/tenues.js`), plus un dessin à part qui pouvait lui donner une autre tête. Le dessin ne sert plus que le temps de la photo, ou si « Personnages détaillés » est coupé.
- **Sauvegardes** : rien de nouveau, sauf `state.eq88` (l'annonce est passée). Les tâches viennent de `s.xp`, qui existait déjà.

Test : `tests/t_equipier.py`.
### v0.99.87 : la garde-robe de l'équipe
Demandes de Sally (31 décembre) : « des habits premium pour le personnel », « Je veux que chaque personnage soit customizable sur les habits », « Les personnes premium ont des habits premium en plus de ce qui est disponible pour tous les autres ».

- **Où** : le bouton « Habiller » sur chaque ligne de l'équipe et dans la fiche d'un personnage, ou Plus, Boutique et styles, onglet « Tenues ». Le personnage tourne en 3D dans sa tenue ; chaque pièce est photographiée sur lui.
- **Chacun à part** (`src/tenues.js`) : haut, tablier, coiffe, cou, détail, couleur du bas, et quinze couleurs. Toute l'équipe, les personnages gagnés et les six premium. « D'origine » est toujours là, et changer est gratuit.
- **Les pièces premium** (`TN_P`, `pr`) : 16 pièces, de 800 à 5 500 pièces du jeu, à partir du niveau 4 à 13 du bistrot (`nv`). On voit la pièce portée avant d'acheter ; elle s'achète une fois et toute l'équipe peut la porter. Purement décoratif, aucun euro.
- **Les habits exclusifs** (`TN_X`) : deux pour chacun des six personnages premium, le premier offert, le second à 4 000. `pal` remplace les couleurs de leur tenue taillée (`src/premium.js`), `x` ajoute des pièces (étoiles, cape, confettis, perles, pois, ailes de laiton). Eux seuls peuvent les porter, en plus du vestiaire commun.
- **Une tenue d'une seule pièce** : le tablier et le cou d'un personnage premium ne changent que s'il porte un autre haut. Il garde alors sa coiffe, sa démarche et ses gestes.
- **Les portraits** : celui qui a changé de tenue est rephotographié une fois, dès que le jeu a un moment.
- **Sauvegardes** : `state.tn={a:{pièce:1},p:{personnage:habits}}` et `s.hab` pour un employé ; absents, tenues d'origine. Une clé inconnue est ignorée. Ne pas renommer les clés de `TN_P`, `TN_X` et `TN_C`.

Test : `tests/t_tenues.py`.
### v0.99.86 : assiettes et couverts premium
Demande de Sally (31 décembre) : « Tu peux faire assiette et couvert premium ? »

- **Où** : Plus, Boutique et styles, onglet « La vaisselle » (`src/vaisselle.js`), et le bouton « Changer d’assiettes » en inventant une recette.
- **Six services d'assiettes** (bleuets, grès, roseraie, nuit étoilée, émeraude, doré) et **quatre de couverts** (olivier, cuivre, nacre, doré). On les mélange comme on veut ; le service simple reste gratuit.
- **Le premium ici** : payé en pièces du jeu, à partir d'un niveau du bistrot (4 à 18), étiquette dorée « Premium ». Aucun prix en euros. C'est décoratif : ni bonus, ni prix des plats. Un achat reste acquis, en changer est gratuit.
- **On les voit** sous les plats en salle et au passe, sur les tables dressées (pas en mode léger, comme avant), dans la main des clients, sur le plateau, à la plonge, dans les restes, et sous les recettes inventées.
- **Sauvegardes** : `state.vs={o:[achetés],a,c}` ; absent, le service simple, au dessin près celui d'avant. Ne pas renommer les clés de `VS_A` et `VS_C`.
- **À savoir** : `vsCle()` entre dans le nom des dessins gardés en mémoire (`src/soude.js`) ; un objet qui montre une assiette ou un couvert doit l'ajouter au sien. `vsRefait` met à jour ce qui est déjà en salle.
- **La photo d'un objet** : `sgCliche(g,vue,zoom)` (`src/recette.js`) rend l'image d'un groupe 3D.

Test : `tests/t_vaisselle.py`.

### v0.99.85 : inventer sa propre recette
Choix de Sally (31 décembre), cinquième idée de l'étude des jeux de bistrot : « Le joueur crée son plat à lui. »

- **Où** : Menu, onglet Recettes, « Mes créations ». Trois recettes en tout, aux niveaux 4, 10 et 18 (`SG_NV`).
- **Ce qu'on choisit** (`src/recette.js`) : trois ingrédients parmi 23, une présentation (assiette, bol, tourte, petit pain, coupe), entrée, plat ou dessert, et un nom. Le plat est dessiné en 3D à partir de ces choix, dans le menu comme en salle.
- **L'accord** : de une à trois étoiles, sans hasard. `SG_OUI` liste les paires qui se marient, `SG_NON` celles qui se fâchent. Odette dit pourquoi, et le prix est affiché avant de créer.
- **Le prix** : 80, 95 ou 110 % du meilleur plat déjà ouvert du même service ; il monte donc avec le niveau.
- **Le coût** : 3 de chaque ingrédient. Changer le nom, la présentation ou le service est gratuit ; on ne paie que les ingrédients nouveaux. Le niveau et la maîtrise du plat restent.
- **Un plat comme les autres** : améliorer, booster, ardoise, commandes des voisins. Il est dans `DISHM`, mais pas dans `DISH` (les plats fixes).
- **Sauvegardes** : `state.sig={moi1:{n,c,f,i}}` ; absent, rien d'inventé. `sgSync` écarte une recette abîmée et retire de la carte un plat qui n'existe plus. Ne pas renommer les clés de `SG_F` et `SG_C`, ni `SG_ID`.
- **Le nom choisi ne se traduit pas** : `sgPose` l'ajoute au dictionnaire tel quel.

Test : `tests/t_recette.py`.

### v0.99.84 : le chat du bistrot
Choix de Sally (30 décembre), après une petite étude des jeux de bistrot équivalents : « On adopte le chat de la rue, on lui donne un nom, il dort dans la salle et se laisse caresser. »

- **L'adoption** (`src/chat.js`) : à partir du niveau 2 et du deuxième jour, le chat du muret attend devant la porte, avec une bulle. Le toucher ouvre sa fenêtre : pelage (cinq), nom, « L'adopter ». C'est gratuit.
- **Sa vie** : il marche dans la salle, s'assoit, fait sa toilette, dort sur une chaise libre et la rend dès qu'un client la prend. Il n'occupe aucune case et n'entre pas en cuisine. Quand il rend visite à un client assis, celui-ci patiente un peu mieux.
- **Les caresses** : un toucher, il ronronne. La première du jour rend 3 d'énergie et compte un jour de câlins ; 3, 7 et 14 jours donnent un nœud papillon, un foulard et une petite toque. Rien ne se perd si on oublie un jour.
- **Le service passe avant** : dans `tap()`, un client, un plat ou une table au même endroit garde son toucher.
- **Sa fenêtre** : une fois adopté, elle est dans Plus, Place et voisins, onglet « Le chat » (nom, collier, accessoire, pelage).
- **Sauvegardes** : `state.chat={n,r,c,a,j,k}` ; absent, le chat attend devant la porte. Ne pas renommer les clés de `CH_R`, `CH_C` et `CH_A`.

Test : `tests/t_chat.py`.

### v0.99.83 : les ingrédients spéciaux mènent au boost
Demande de Sally (30 décembre) : « Pour les ingrédients spéciaux et le fait qu'on peut les utiliser pour booster un plat, c'est pas bien organisé : dès qu'on prend les récompenses ça se ferme tout seul, et tout le monde pense qu'il n'y a rien d'autre là-bas ».

- **La cause** : « Récupérer » fermait la fenêtre, et le boost (« Sublimer un plat ») était tout en bas, sous les sept objectifs.
- **Maintenant** (`src/rares.js`) : deux volets, « Booster un plat » et « En gagner ». Après une récompense, la fenêtre reste ouverte sur le premier, avec l'ingrédient gagné déjà choisi : un toucher sur le plat et c'est fait. Le prix d'avant et celui d'après sont affichés, le plat le plus cher en tête.
- **Les mots** : on dit « booster », plus « sublimer » ni « marier » ; la fenêtre s'appelle « Ingrédients spéciaux » et son onglet « Boost ».
- **Les autres chemins** : un bouton sur chaque plat de la carte, un autre dans le garde-manger, et un sur toute récompense qui contient un ingrédient épique ou légendaire (coffre du jour, calendrier…). La pastille compte aussi un ingrédient prêt à servir.
- **Rien ne change** dans les règles ni dans les sauvegardes : +15 % (épique), +30 % (légendaire), un ingrédient par plat, remplacé seulement par un plus rare.
- **Pour une récompense qui mène quelque part** : `rewardShow({fin:'…'})` change le texte du bouton de fin.

Test : `tests/t_rares.py`.

### v0.99.82 : le menu Plus rangé
Demande de Sally (30 décembre) : « Le menu Plus est beaucoup trop rempli, tu peux le réorganiser comme il faut et fusionner des widgets qui ont du sens pour être ensemble ».

- **Avant** : vingt tuiles, à faire défiler. **Maintenant** (`src/plus.js`) : le profil en tête, six tuiles en deux rayons (« Le bistrot », « Le quartier ») et quatre petits boutons (photo, avis, tutoriel, menu principal). Tout tient sans défiler, plié comme déplié.
- **Quatre groupes à onglets** (`PG_G`) : Cuisine et terrasse (matériel, terrasse) ; Boutique et styles (la boutique, les restaurants témoins) ; Jardin et ingrédients (potager, épicerie, garde-manger, ingrédients d'exception) ; Place et voisins (marché, habitués, projets). Chaque fenêtre garde son nom interne : `openPanel('exc')`, `openPanel('habit')`… marchent comme avant et montrent leurs voisines. On passe de l'une à l'autre en touchant l'onglet ou en glissant.
- **Plus de doublons** : Histoire, Missions, Ville, Succès et Noël sont déjà dans le tiroir de gauche ; ils ne sont plus répétés dans Plus, et sa pastille rouge ne les compte plus.
- **Ajouter une entrée** : `MORE.push(…)` comme avant, puis la ranger dans `PG_G`, `PG_R` ou `PG_P`. Une entrée oubliée apparaît quand même, dans une rangée à part.
- **Corrigé au passage** : dans « Mes habitués », le plat préféré recouvrait les lignes voisines ; la première carte des comptes passait sous le store rouge ; les fenêtres du quartier ont leur propre icône au lieu de l'étoile.

Test : `tests/t_plus.py`.

### v0.99.81 : les personnages premium ont leurs tenues, leur démarche et leurs gestes
Demande de Sally (29 décembre) : travailler les personnages premium, leur animation et leurs vêtements. Images et film approuvés avant la mise en ligne.

- **Où** : tout est dans `src/premium.js`, chargé juste après `src/persos.js`. Il couvre les six (`victo`, `dorian`, `nino`, `celes`, `palom`, `eloi`).
- **Les tenues** (`PX_TENUE`, `PX_PIECES`) : veste à galons et haute toque plissée pour Victoire, queue-de-pie doublée pour Dorian, gilet et tablier de cuir pour Nino, robe à jupon pour Célestine, robe de tango à trois volants pour Paloma, sac à vapeur et bottes pour Éloi.
- **Les tissus** (`pxTissu`) : deux os de plus dans le squelette, `jupe` et `traine` (`src/chars_hd.js`), avec un ressort chacun. L'engrenage d'Éloi tourne avec `traine`.
- **La démarche** (`pxMarche`) et **trois gestes chacun** (`GS_QUI`, dix-huit en tout), avec leurs objets : cuillère, montre, bouteille, fouet et bol, éventail, clé, carnet. Paloma tourne aussi sur elle-même en servant.
- **À savoir** : ces tenues dépassent la taille du dessin groupé (`FOU` dans `src/soude.js`) ; ces six personnages sont donc dessinés à part, comme Célestine et Éloi l'étaient déjà.
- Les portraits (`src/vignettes.json`) sont refaits. Ni les prix, ni les niveaux, ni les talents, ni les sauvegardes ne changent.

Test : `tests/t_premium.py`.

### v0.99.80 : l'étal d'Albert s'ouvre et reste ouvert
Demande de Sally (29 décembre) : « L'étal d'Albert bug, il se ferme automatiquement, j'arrive pas à l'ouvrir ».

- **La cause** : la fenêtre s'ouvre quand le doigt se lève, puis le navigateur envoie le « clic » du même toucher. La fenêtre d'Albert est courte (un seul livre) : ce clic tombait sur le fond, qui la refermait. Même défaut chez Zoé.
- **La règle** (`src/fluide.js`) : un clic dont le doigt s'est posé hors de la fenêtre est ignoré. Cela vaut pour toutes les fenêtres ouvertes en touchant la salle ou la place, boutons compris (un achat involontaire était possible).
- **Les enseignes** (`signBoard`, `src/city.js`) : un nom trop long rapetisse pour tenir dans son cadre.
- **La case verte du classement** (`src/bandeau.css`) : le niveau sur une ligne, les points sur la suivante.

Test : `tests/t_etals.py`.

### v0.99.79 : une récompense à chaque niveau, de 15 à 30
Choix de Sally (29 décembre) : après le niveau 14, il ne restait rien à débloquer. Tout ce qui suit est gratuit.

- **Seize récompenses** (`src/paliers.js`, liste `PAL`) : quatre plats (fondue au fromage, crème brûlée, vol-au-vent, pièce montée), sept décos exclusives (casseroles de cuivre, tapis aux agrumes, néon croissant de lune, tapis du bel étang, coucou, tapis du paon, et le vitrail de Mamie Odette au niveau 30), trois projets offerts par le quartier (kiosque à musique, lanternes du quai, montgolfière), un personnage au niveau 20 et une fête au niveau 25.
- **Ondine**, gardienne de phare, se montre dès le niveau 14 et arrive au niveau 20 : 10 % d'expérience en plus.
- **Expérience allégée** : 6 000 points au niveau 14, puis 150 de plus par niveau. Du niveau 14 au niveau 30 : 114 000 au lieu de 325 000 environ. Rien ne change avant le niveau 14.
- **La fenêtre « Niveau supérieur ! »** montre la récompense et la suivante ; la liste complète s'ouvre depuis le profil, à partir du niveau 10. Elle ne promet plus de place dans l'équipe après le niveau 12, où l'équipe est déjà au complet.
- **Personnages à gagner étalés** : Mado 3, Aminata 5, Basile 7, Perrine 9, Honoré 11, Toussaint 13. Une partie commencée avant garde ceux qu'elle voyait déjà (`state.pk.vis`).
- **Parties déjà au-dessus du niveau 14** : tout ce qui est mérité est donné au premier lancement, et « Quoi de neuf ? » le dit.
- **Test** : `tests/t_paliers.py` ; `tests/t_persos.py` suit le nouvel étalement.

### v0.99.78 : enlever un tapis d'un toucher, un sol qui couvre toute la salle
Demande de Sally (29 décembre) : « J'ai mis des tapis, j'arrive pas à les enlever. Quand je choisis un sol, je veux que ça prenne partout, même si j'ai mis des carreaux avant un par un ».

- **Les tapis** (`src/deco3_tapis.js`) : la seule façon d'en enlever un était la gomme, tout au bout de la liste des tapis. Maintenant, en déco, toucher un tapis le choisit comme un meuble, dans tous les onglets : « Enlever » (la moitié du prix revient), « Pivoter », et on le déplace en le glissant ou en touchant une autre case. Un meuble posé dessus passe avant. L'appui long sur un tapis ouvre la déco avec ce tapis choisi. La gomme est la première fiche du rayon Tapis.
- **Le tapis de la porte** (rouge à l'entrée, vert à la sortie) fait partie de la salle : le toucher l'explique.
- **« Toute la salle »** (`src/tapis_patch.py`) : le sol choisi remplace aussi les carreaux posés un par un. Retoucher le sol déjà en place les enlève. « Annuler » les remet.
- Les fiches des sols et des murs s'arrêtent à droite des boutons collés à gauche, au lieu de passer derrière.

Test : `tests/t_tapis.py`.

### v0.99.77 : le matériel de cuisine évolue
Demandes de Sally (29 décembre) : « une évolution du matériel qui se fait avec le temps, et plus le niveau est haut plus il est performant », « on peut accélérer avec les coins du jeu », « l'amélioration coûte déjà l'argent du jeu et n'est disponible qu'après un certain niveau ».

- **Quatre familles, dix niveaux** (`src/materiel.js`) : gazinières, fours, plans de travail, éviers. Chaque niveau donne 5 % de vitesse en plus (45 % au niveau 10), multipliés par la vitesse propre du meuble. Le niveau est celui de la famille : vendre, ranger ou racheter un appareil ne perd rien.
- **Prix, niveau du bistrot, attente** (`MATN`) : de 150 pièces, niveau 2 et 5 minutes, à 13 000 pièces, niveau 22 et 48 heures. L'attente suit l'horloge, jeu fermé compris, et la cuisine continue de servir.
- **« Finir »** : au plus le prix de l'amélioration, et de moins en moins à mesure que l'attente avance. Uniquement des pièces gagnées en jouant.
- **L'allure change** : cuivre au niveau 4, crédence ou montants au 7, doré au 10.
- **Où** : toucher un appareil en cuisine, ou Plus, « Matériel de cuisine ». Un rappel sur le téléphone quand c'est prêt, si les rappels sont activés.
- **Anciennes parties** : niveau 1 partout, exactement la vitesse d'avant (`state.mat` absent).

Test : `tests/t_materiel.py`.
### v0.99.75 : le classement avec peu de joueurs
Capture de Sally (29 décembre), qui participe seule : sa case apparaît en double dans le bandeau, et ses points restent à zéro.

- **Chaque bistrot une seule fois** tant que tout tient à l'écran : pas de défilé, et pas de bouton pause (`BDR.peu`). Le défilé revient dès que la liste dépasse, plié comme déplié.
- **Les points montent tout de suite** quand un client est servi (`rgVif`) ; avant, ils attendaient le prochain envoi. Le rang suit.
- **Ouvrir « Vrais joueurs » met la liste à jour.** Sinon, elle se rafraîchit toutes les cinq minutes au lieu de dix.
- L'explication dit que les points comptent à partir de l'inscription.

Code : `src/bandeau.js`, `src/rang.js`. Test : `tests/t_rang.py`.

### v0.99.74 : le classement des vrais joueurs, et la visite de leur bistrot
Choix de Sally (29 décembre) : de vrais joueurs, volontaires, sans messages, et l'aménagement de leur salle pour pouvoir leur rendre visite.

- **La Ville, Classement, « Vrais joueurs »** : un onglet avec l'explication et le bouton « Participer ». Avant ce bouton, le serveur n'est jamais contacté.
- **Ce qui part** : le nom du bistrot, l'icône, le niveau, les points de la semaine, l'aménagement de la salle, et une clé au hasard. Jamais le prénom.
- **Le bandeau** montre les vrais joueurs dès que l'on participe. Toucher une case ouvre la fiche, avec « Visiter ».
- **« Me retirer »** efface la fiche et l'aménagement sur le serveur. Sans nouvelles pendant 45 jours, ils s'effacent seuls. Un nom peut être signalé.
- **Le serveur** : `server/classement/` (Cloudflare Workers et D1), adresse dans `RANG_URL` (`src/build3d.py`). Vide, l'onglet disparaît.

Code : `src/rang.js`, `src/bandeau.js`, `src/ville.js`, `src/voisins.js`. Test : `tests/t_rang.py`.

### v0.99.73 : des notifications plus petites
Demande de Sally (29 décembre) : « Les notifications sont trop grandes, surtout pour les longs textes ».

- **Deux lignes au plus** (`src/notif_patch.py`, `src/notif.css`) : le message se limitait à la moitié de l'écran et s'étirait en hauteur, jusqu'à sept lignes. Il prend maintenant la place entre les boutons de gauche et de droite, en plus petit. Un texte plus long tourne ses lignes tout seul, deux par deux, avec une petite flèche tant qu'il reste une suite.
- Il ne touche plus l'étiquette d'un événement, la pastille de l'élan ne dépasse plus derrière lui, et pendant un coup de feu il se met sous le chrono.
- **L'objectif en entier** : deux lignes si le texte est long, et la barre décollée du texte. Les défis express se posent au-dessus, quelle que soit sa hauteur (`--gh`).

Test : `tests/t_notif.py`.

### v0.99.72 : une salle plus grande, et le jardin à gauche du resto
Demandes de Sally (29 décembre) : « visuellement je vois de l’espace mais j’arrive pas à mettre des chaises ou tables », « je veux que le resto paraît plus grand », « mets le jardin à gauche du resto », « comme ça on peut planter directement depuis là-bas et récupérer aussi ».

- **Des salles plus grandes** (`src/grand_patch.py`) : 11×11 au départ (au lieu de 9×9), puis 12, 13, 14 et 16 aux mêmes niveaux (3, 5, 8, 12) et aux mêmes prix. Le palier du niveau 3 ne servait à rien : on y était déjà. Une partie en cours passe une seule fois à la taille de son palier (`grandir`, `state.gr72`) : aucun meuble de la salle ne bouge, la place en plus est à droite et devant (une cuisine dans un autre coin suit son coin). La déco se compte sur l’ancienne surface du palier (`DECO_AIRE`) : personne ne perd d’étoiles, et l’électricité ne coûte pas plus cher.
- **Pourquoi des places étaient refusées** : la vérification ne connaissait que les cases vides, alors que l’équipe longe les meubles depuis la v0.99.35. Elle demande maintenant leur vrai chemin (`vraiChemin`).
- **Les cases disent vrai** : vert, le meuble se pose ; rouge, la case est prise (une chaise occupe une case entière) ; orange, passage à garder (`caseRefusee`). Un doigt un peu à côté tombe sur la case libre voisine (`caseProche`). Devant la porte, le jeu dit pourquoi il refuse. En mode déco, la vue recule un peu, et les ombres des clients absents ne restent plus au sol en mode léger.
- **Le jardin dehors** (`src/jardin.js`) : les parcelles de `state.garden`, le long du mur de gauche, avec leurs plantes à quatre étapes. Toucher une parcelle vide propose les graines, une parcelle mûre se récolte, une autre dit le temps qui reste, la pancarte + vend une parcelle. La fenêtre du potager reste dans « Plus ». Le poulailler et trois arbres ont été déplacés.

Test : `tests/t_grand.py`.

### v0.99.71 : la déco s’ouvre au bout du doigt
Demande de Sally (29 décembre) : entrer dans le menu déco en appuyant trois secondes sur une table ou autre chose dans le restaurant.

- **Trois secondes sur un meuble** (`holdDeco`, `src/render3d.js`) : la déco s'ouvre, ce meuble déjà choisi, son onglet affiché. Sur un tableau, une fenêtre, l'enseigne ou l'ardoise : l'onglet Murs, à cet endroit. Sur le sol nu : l'onglet Sols.
- Un anneau vert se remplit autour du doigt dès un tiers de seconde ; relâcher ou glisser annule. Un petit tremblement (16 px) est accepté. Le doigt encore posé quand la déco s'ouvre ne déplace rien.
- Rien pendant le tutoriel, une scène, une fenêtre, une visite ou un coup de feu, ni avec deux doigts. Les bulles des clients gardent leur propre toucher. L'écriteau de la porte garde ses deux secondes pour ouvrir ou fermer.
- Annoncé dans « Quoi de neuf ? » (`state.hd71`) et dans le conseil sur la déco. Test : `tests/t_appui.py`.

### v0.99.70 : le classement glisse au doigt, et l'on visite un bistrot en touchant sa case
Demande de Sally (29 décembre) : pouvoir arrêter le défilé, le faire défiler soi-même, et visiter un bistrot depuis le classement.

- **Au doigt** : le défilé est une vraie zone à faire glisser, dans les deux sens. Il repart six secondes après le dernier geste.
- **Le bouton à droite** l'arrête pour de bon ou le relance. Le choix est gardé avec la partie (`optG('bd')`).
- **Toucher une case** ouvre la fiche du bistrot, avec « Visiter ». Au retour, on retrouve sa salle.
- **La Ville, Classement** : un bouton « Visiter » sur chaque ligne ; au retour, on retrouve le classement (`MP.ret`).
- Toucher sa propre case, à gauche, ouvre la Ville comme avant.

Code : `src/bandeau.js`, `src/bandeau.css`, `src/ville.js`, `src/guilde.js`. Test : `tests/t_bandeau.py`.

### v0.99.69 : un classement plus visible
Demande de Sally (29 décembre) : l'icône du joueur avec son niveau et ses points dessous, les trois premiers en or, argent et bronze, puis tous les autres jusqu'au dernier.

- **Une case par bistrot** : rang, visage (une icône du profil, toujours la même pour un voisin du jeu), nom, et dessous le niveau et les points de la semaine. Le défilé va du premier au dernier.
- **La case du joueur reste fixe à gauche**, en vert, avec son icône. Pas encore installé en ville : l'invitation à entrer.
- Le titre au-dessus du défilé dit « Classement · voisins du jeu » tant qu'aucun vrai joueur n'est là.
- Le bandeau fait 74 px ; le menu et l'objectif remontent de 70 px. Téléphone couché, il s'efface.

Code et test : comme la v0.99.67.

### v0.99.68 : le Nouvel An remplace le calendrier de l’Avent
Demande de Sally (29 décembre) : enlever l’événement d’avant Noël et travailler le Nouvel An.

- **Le calendrier de l’Avent s’arrête le 25 décembre** (`noelOn`, `src/noel.js`) : plus de bouton, de fenêtre ni de bonnets rouges après. Il revient le 1er décembre suivant. Les décos gagnées restent. Les cases oubliées, promises jusqu’au 6 janvier, sont données d’un coup, une seule fois, à ceux qui avaient commencé le calendrier (`noelSolde`, `state.noel.fin`). La neige, la bûche et le chocolat chaud restent jusqu’au 6 janvier (`hiverOn`).
- **Le Nouvel An, du 26 décembre au 1er janvier** (`nouvelan` dans `FT2`, `src/fetes2.js`) : des vœux à attraper aux tables, le gratin de Saint-Jacques, l’horloge de minuit à gagner au bout de douze vœux, le feu d’artifice tous les soirs, des chapeaux pointus. La fenêtre compte les heures jusqu’à minuit.
- **Le cadeau de minuit** (`nanCadeau`, `state.nan`) : des pièces et de l’énergie, une fois par an, du 1er au 6 janvier.
- Le 1er janvier compte encore dans l’année commencée en décembre (`feteS`) : les vœux attrapés ne repartent pas de zéro à minuit.

Aperçu : Réglages → Jeu → Fêtes de l’année, le reste de l’année. Test : `tests/t_fetes.py`.

### v0.99.67 : le classement défile sous le menu
Demande de Sally (29 décembre) : « comment je vais me comparer avec les autres joueurs », avec un classement sous le menu qui défile de droite à gauche.

- **Un bandeau tout en bas de l'écran** : rang, nom, niveau et points de la semaine des dix premiers bistrots de la Ville (`mpRank`, le même classement que dans la Ville), et le joueur en tête du défilé, en vert. Le toucher ouvre le classement, ou la carte pour s'installer. Le menu et l'objectif remontent de 28 px (`body.bd`).
- **Les voisins inventés ne passent pas pour des joueurs** : hors ligne, l'étiquette fixe dit « Voisins du jeu ». Avec un serveur, elle dit « Classement », et chaque voisin inventé porte la mention « voisin du jeu ».
- **Rien n'est envoyé** : sans serveur (le cas aujourd'hui), tout se passe sur le téléphone. Un joueur pas encore installé en ville voit son bistrot sans rang, avec l'invitation à entrer.
- Il arrive au niveau 2, une fois le tutoriel fini, et s'efface en déco, en visite et dans les scènes. Animations réduites : il tourne par pages au lieu de défiler.
- **La suite, choisie par Sally** (carte de décision du 29 décembre) : un serveur pour de vrais joueurs volontaires, noms et scores seulement, sans messages. Rien ne s'ouvre avant son accord sur `privacy.html`.

Code : `src/bandeau.js`, `src/bandeau.css`, `src/bandeau_patch.py`. Test : `tests/t_bandeau.py`.

### v0.99.66 : moins de touchers, et 15 minutes sans le joueur
Retours de joueurs du 29 décembre : « il y a trop de touchers » et « on ne peut pas laisser le jeu tourner tout seul 15 minutes et faire autre chose ».

**Moins de touchers.** Mesuré sur la partie de test, une journée de 20 minutes : environ 290 gestes proposés avant, une centaine après, pour des recettes proches.
- **La caisse, en difficulté Normale** (environ 190 touchers, 30 maintenant) : après un encaissement, l'équipe tient la caisse 30 secondes (`IM_CAISSE`) et met de côté le pourboire du patron (`state.inc.pot`). Le toucher suivant le rapporte en entier.
- Un toucher ramasse **tous** les pourboires posés. Étincelles de cuisson et trouvailles : deux fois plus rares, deux fois plus généreuses. Imprévus plus espacés en Normale. Les bulles « commande » et « addition », que l'équipe traite seule, n'apparaissent que si elle tarde (9 secondes).
- **Nouvelle partie** : le joueur accueille toujours lui-même au début, mais le serveur prend le relais après 8 tablées (`IM_ACC`) au lieu de tout le chapitre 1.
- La difficulté Chef garde sa caisse et ses imprévus d'avant.

**Le bistrot sans le joueur** (`src/implique.js`, `imRal`), pour toutes les parties. Après 90 secondes sans toucher, **l'équipe tient la salle pendant 15 minutes** : un tiers des places, pas d'imprévu, de défi ni d'événement, les fenêtres et les scènes attendent le retour du joueur. Mesuré : un peu plus de la moitié des recettes d'un joueur actif, et la journée reste bénéficiaire. Ensuite, le ralenti de la v0.99.65. La journée se termine toujours à 23 h : l'équipe n'ouvre pas le lendemain toute seule.
**Appli en arrière-plan ou écran éteint** (`imAbsence`) : le jeu est arrêté ; au retour, l'équipe rend ses comptes pour 15 minutes au plus, à la moitié du rythme de la journée, et l'horloge avance d'autant. Un jeu complètement fermé ne rapporte toujours rien.

Test : `tests/t_ralenti.py`.

### v0.99.65 : le bistrot ne gagne plus tout seul
Choix de Sally (carte de décision du 29 décembre) : le jeu **reste facile**, mais il rapporte très peu quand personne ne touche l'écran. Mesuré avant, sur la partie de test : sans un toucher, la salle gagnait autant qu'avec un joueur présent.

**Pour toutes les parties**, nouvelles et anciennes (`src/implique.js`, `imRalenti`). Après une minute de montre sans toucher l'écran (`IM_VEILLE`), le service passe au ralenti : presque plus de clients en salle et en terrasse (`IM_FLUX`), et l'horloge dix fois plus lente (`IM_LENT`), pour que les salaires du soir ne ruinent pas une partie laissée ouverte. Un message le dit ; un toucher relance tout. Jamais pendant le tutoriel, un coup de feu, une visite, ni pendant l'accueil par le joueur (là, c'est la pause « Tu es là ? » de la v0.99.64). Le mode « Regarder » compte comme les autres : au bout d'une minute sans toucher, il ralentit aussi.

Test : `tests/t_ralenti.py`. Les autres tests ne touchent pas toujours l'écran : `charger()` (tests/commun.py) coupe le ralenti pour eux.

### v0.99.64 : le joueur d'abord
Retours de joueurs du 28 décembre : « on ne comprend pas pourquoi on joue », « trop simple », « ils ont laissé le jeu jouer tout seul », « la scène d'intro est trop longue ». Demande : que le joueur soit impliqué dès la première interaction.

Mesuré avant, sur une partie neuve, après le tutoriel : **sans rien toucher en service**, 64 clients servis le premier jour, aucun de perdu, de l'argent gagné tous les soirs, et les trois étapes du chapitre 1 remplies toutes seules. En jouant : 81 clients, deux fois plus d'argent, aucun client perdu non plus.

**Seulement pour une nouvelle partie** (`state.im`, posé par `debutFresh`). Une ancienne partie ne l'a pas : rien n'y change.
- **Le prologue tient en trois pages** (neuf en mode léger et dix en 3D avant), et chacune se tourne par un geste : déchirer l'avis de saisie, reprendre le bistrot, accepter le défi. Plus rien n'avance tout seul. La première scène perd deux répliques.
- **« Passer » ne couvre plus tout l'écran** : la zone de toucher élargie des boutons (`button::after`) se calait sur la page entière. En mode léger, toucher l'écran n'importe où sautait tout le prologue, donc le but du jeu.
- **À la porte, c'est le joueur qui accueille** : une main verte au-dessus du client, 30 secondes, sans coût d'énergie. Sinon il repart fâché. Après deux tablées perdues sans un seul toucher, le jeu se met en pause (« Tu es là ? »). Le serveur prend le relais à la fin du chapitre 1, au plus tard le jour 4.
- **Le conseil** : un client hésite, on lui propose un des deux plats selon ce qu'il dit. Bon choix : client plus content et moitié du prix du plat en plus. Mauvais : client moins content. Au premier client du tutoriel, puis environ toutes les 70 secondes, plus rarement après le jour 3.
- **Le but reste à l'écran** : une ligne au-dessus de l'objectif (500 pièces pour M. Pinson le premier soir, puis la dette d'Odette), et une carte en haut d'« Aujourd'hui ». Le soir, M. Pinson passe avant le bilan ; s'il manque des pièces, il revient le lendemain.
- **Le tour des boutons est raccourci** : il ne garde que ce que le joueur fait lui-même. La caméra, la note, le niveau, l'histoire, les missions, la Ville et les réglages arrivent en conseils au fil du jeu (`TIPS`, `src/debut.js`).

Mesuré après : sans rien toucher, le jeu s'arrête au bout d'environ une minute. En jouant, les recettes sont proches d'avant et les 500 pièces sont réunies dès le premier soir.

Code : `src/implique.js`, `src/implique_patch.py`, `src/implique.css`. Test : `tests/t_implique.py` (plié, déplié ; `en` ou `es` en argument).

### v0.99.63 : la colonne de droite aussi, et les réglages dans le profil

- Demande du 29 décembre : regrouper aussi la partie droite. **Histoire et Missions rejoignent le tiroir** de gauche, avec leur nom en toutes lettres (avant : une icône seule). À droite, il reste l'énergie et la caméra, qui servent en plein service.
- Le tiroir passe sur deux colonnes. Sa pastille compte aussi les missions et l'étape d'histoire à récupérer. L'objectif en bas de l'écran ne change pas.
- **Réglages dans le profil** : un grand bouton avec l'engrenage, sous l'icône et les noms. L'engrenage en haut de l'écran reste en place.
- Tutoriel : l'histoire et les missions se montrent maintenant tiroir ouvert. Tests : `tests/t_ecran.py`, `tests/t_profil.py`.

### v0.99.62 : on voit mieux la salle

- Demande du 28 décembre : plié, les boutons Jeux, Ville, Succès, Noël… cachaient une bonne partie de la salle.
- **Un seul bouton à gauche** (quatre carrés de couleur) ouvre un tiroir où ils sont rangés, avec la fête du moment. La colonne de gauche passe de six boutons à trois : coup de feu, vitesse, tiroir. Pareil déplié.
- Sa pastille rouge additionne les récompenses à prendre (succès, calendrier, fête). Quand l'énergie est presque vide, il remue, comme « Jeux » avant.
- Le tiroir se ferme quand on choisit, quand on touche la salle ou avec le bouton retour. Téléphone couché, il s'ouvre vers la droite.
- Le tutoriel fait ouvrir le tiroir et y montre les mini-jeux, les succès et la Ville (ces deux derniers étaient sautés). « Quoi de neuf ? » prévient ceux qui ont déjà une partie.
- Code : `src/ecran.js` et `src/ecran.css`. **Règle : un nouveau bouton de côté qui ne sert pas en plein service s'ajoute à `ECR_B`.** Test : `tests/t_ecran.py`.

### v0.99.61 : les tests retrouvent leur rythme
Rien ne change pour le joueur. Les bords lissés et la finesse du mode léger (v0.99.58) coûtent peu à une puce graphique, mais presque le double de temps aux machines de test, qui dessinent par logiciel : « menus plus fluides » échouait sur GitHub. Sous un robot de test (`LG_ROBOT` dans `src/render3d.js`), le mode léger garde le rendu simple, sauf si `bv_res_test=1`.

### v0.99.60 : mini-jeux et visites relus en anglais et en espagnol

- Relus à l'écran, dans les deux langues : les cinq mini-jeux (gagnés et ratés), les défis, le quiz, la soucoupe, le prologue en 3D, le Belmont, les restaurants témoins et cinq voisins.
- **Deux mots français restaient** : « sales » dans La plonge express (c'est aussi un mot anglais, le contrôle le laissait passer) et « millésimé » dans la carte du Belmont en espagnol. `tools/langue/verif.py` signale maintenant un mot seul en gras sans traduction.
- La plonge express : les taches et l'éclat sont de nouveau posés sur les assiettes (la zone de toucher élargie des boutons les décalait).
- Les noms des bistrots voisins restent en français : ce sont des enseignes.

### v0.99.59 : s'asseoir et se lever pour de vrai

- Demande du 28 décembre : « la façon dont ils font pour ramener la chaise en arrière, et aussi après la ramener devant […] je veux que ça soit plus détaillé ».
- **S'asseoir** : le client se place derrière la chaise, prend le dossier à deux mains, recule d'un pas avec elle, passe devant, regarde le siège, s'assoit, puis se rapproche de la table en deux petits coups, les mains sur le siège.
- **Se lever** : deux petits coups en arrière, il se penche et se lève, fait le tour, reprend le dossier et remet la chaise sous la table.
- Deux chaises dos à dos : il se tient à côté de la sienne (la voisine est juste derrière). Tabouret : il se baisse et le prend par le bord. Le banc d'attente garde son geste simple.
- Code : `src/chaise_patch.py` (les étapes, remplace `chairGeo`, `updSeat` et `updStand`), `gsDossier` et `gsSiege` dans `src/gestes.js` (les mains). Environ 3,5 s à l'aller comme au retour.
- Test : `tests/t_gestes.py` vérifie que les mains tiennent le dossier, que le client avance avec sa chaise et qu'aucune chaise ne reste tirée.

### v0.99.58 : le mode léger, plus beau
Question d'un joueur : le jeu ne saccade plus, mais est-ce pareil dans les autres modes ? Chaque qualité (Haute, Équilibrée, Légère, sans effets) a été mesurée et photographiée, plié et déplié, de jour et de nuit. Le mode léger demandait déjà environ un tiers de travail en moins au processeur, mais son image avait trois défauts (`src/leger.js`).
- **Bords lissés** : ils étaient en escalier. La puce graphique les lisse, et l'image est un peu plus fine (1,3 point par point d'écran au lieu de 1). Si le téléphone passe sous 42 images par seconde, elle revient à la finesse d'avant pour une semaine.
- **Des ombres au sol** : personnages et meubles flottaient. Une tache douce sous chacun, toutes en un seul dessin (moins de 0,1 ms par image, processeur ralenti 4×).
- **Les couleurs de la qualité Haute** : elles étaient ternes sans les effets d'image. Chaque matière fait maintenant le réglage elle-même, aussi quand le joueur coupe les effets.
- **Début de l'histoire en images** (celui du mode léger) : les deux derniers employés ont chacun leur visage, la signature de l'acte tient sur sa ligne, le dernier bouton reste à droite.

**Tests** : `tests/t_leger.py`.

### v0.99.57 : une seule langue, choisie dès le début
Retour de plusieurs joueurs : « il y a des choses qui commencent en français, qui se finissent en anglais » et « le choix de la langue n’est pas intuitif ».
- **La langue se choisit en premier** : au premier lancement, avant le menu, trois grands boutons (Français, English, Español), celle du téléphone en vert. Ceux qui ont déjà une partie sans avoir jamais choisi voient la question une fois ; leur partie ne change pas.
- **Elle se change en un geste** : sous l’écran titre, et tout en haut des réglages, quel que soit l’onglet. Depuis les réglages, on revient tout droit dans le bistrot.
- **Les réglages ont un vrai engrenage** (l’ancien dessin ressemblait à un réglage de luminosité).
- **Les phrases recollées par morceaux** (« Encore 3 bonjours pour devenir ami », « Bronze gagné : 40 petits gestes », la liste des chapitres, les répliques des marchands…) restaient en français, ou à moitié. Elles sont dans `src/langue_phrases.js` : une ligne par phrase, `[français, anglais, espagnol]`, avec des trous `{1}`. **Règle : une phrase fabriquée avec `+` ou `${…}` s’ajoute là.**
- **Le garde-fou les voit enfin** : `tools/langue/phrases.js` lit le code, fabrique toutes les phrases que le jeu peut assembler, et `tools/langue/verif.py` refuse celles où il reste un mot français. L’ancien contrôle laissait ces morceaux de côté.
- En anglais et en espagnol, le jeu n’essaie plus de traduire les images rangées dans la page (plusieurs Mo de texte).

**Tests** : `tests/t_langues.py` (premier lancement et partie sans choix, plié et déplié, changement en cours de jeu, engrenage), `python3 tests/lancer.py --langues traduction`.

### v0.99.56 : six nouveaux personnages
La deuxième série annoncée : trois se gagnent en jouant, trois sont premium. La collection compte maintenant douze visages. Les fiches, talents et répliques sont dans `src/persos.js`, l’apparence et les pièces de costume dans `src/persos2.js`.

| Personnage | Métier | Comment | Talent |
|---|---|---|---|
| Perrine | bar | servir 400 boissons | ses boissons rapportent moitié plus, 10 % de pourboire en plus |
| Honoré | cuisine | lancer 10 coups de feu | dès quatre plats en commande, toute la cuisine va 25 % plus vite |
| Toussaint | service | apaiser 15 réclamations | un tour de cartes à la commande : le client retrouve toute sa patience, 15 % de pourboire en plus |
| Célestine | cuisine | premium | ses plats rapportent 18 % de plus, et elle en sort deux à la fois quand un autre client attend le même |
| Paloma | service | premium | 20 % plus rapide, et chaque plat servi redonne de la patience aux tables voisines |
| Éloi | entretien | premium | règle seul les flaques et les pannes, nettoie deux fois plus vite, 20 % de pourboire en plus à ses tables |

- **Ils se montrent plus tard** que les premiers : au niveau 6 pour ceux qui se gagnent, au niveau 8 pour les premium (`nv` dans la fiche). Les objectifs déjà atteints dans une ancienne partie comptent : les personnages se présentent un par un.
- **Toujours aucun paiement** : les premium viennent en invités, gratuitement, un tous les trois jours, comme la première série. La fiche le dit en toutes lettres.
- **La fenêtre Personnages** montre deux rangées de trois visages de chaque côté ; la fiche et son bouton tiennent toujours à l’écran, plié et déplié, dans les trois langues.
- **Pièces de costume réutilisables** : couronne de fleurs, fleur à l’oreille, marinière, bonnet à pompon, haut-de-forme, cape, carte en poche, macaron, jupe à volants, lunettes d’atelier, sacoche à outils.

**Équilibre** (à la place d’un Expert du même métier, équipe de six, une journée simulée sans imprévu, 20 parties par personnage, à 2 points près) : Perrine + 6 %, Paloma + 3 %, Célestine et Éloi + 2 % (leur talent seul ajoute environ 6 % et 4 % à la recette). Honoré et Toussaint ne changent rien de mesurable un jour calme : leur talent sert quand la salle déborde. Avec la même mesure sur 8 parties, Victoire et Dorian donnent environ + 9 à + 11 %.

**Tests** : `tests/t_persos.py` couvre les douze (talents un par un, objectifs et niveaux, fiches à l’écran, quinze minutes de service tous ensemble, partie de la première série).

### v0.99.55 : des serveurs plus réactifs
Demande d’un joueur : « un petit peu plus fluide niveau déplacement des serveurs, qu’ils n’aient pas trop de temps à réfléchir pour aller voir un client ; pas trop rapide, mais pas aussi lent ». Tout est dans `src/reactif_patch.py`.

Ce qui les ralentissait n’était pas surtout leur vitesse : ils passaient un cinquième de leur temps arrêtés en route, à laisser passer un collègue ou un client, et ils traversaient la salle dans un ordre fixe, sans regarder qui était près.

| Quatorze minutes de service, salle pleine, trois serveurs (moyenne de plusieurs services simulés, sans imprévus) | avant | après |
|---|---|---|
| Du client prêt à la commande prise | 14 s | 10 s |
| Du plat prêt au plat servi | 14 s | 10 s |
| Attente d’une boisson | 40 s | 22 s |
| Clients partis fâchés | 10 | 0 |

- **L’accueil** : un serveur part dès que le client passe la porte, au lieu d’attendre qu’il ait fini de regarder la salle.
- **Le choix de la tâche** (`waiterPick`) : chaque demande a une note (importance, attente, patience du client, moins le trajet). À attente égale, il va au plus près ; un client oublié finit toujours par passer devant. Si un collègue libre est nettement plus près, il la lui laisse.
- **Les croisements** : deux employés qui se croisent se frôlent de l’épaule au lieu de s’arrêter. Le client reste prioritaire, mais on ne l’attend plus jusqu’à cinq secondes. Toujours aucun saut.
- **L’allure** (`staffPas`) : + 17 % pour un débutant, presque rien pour un expert, déjà rapide. Niveaux, expérience, « Pas léger », « Carnet rapide » et « Double plateau » gardent leur effet. Les cuisiniers ne changent pas.
- **Équilibre** : à ces heures pleines, on sert un quart de clients en plus, donc les recettes montent d’autant. À surveiller si l’argent rentre trop vite.

**Tests** : `tests/t_reactif.py` (allure par rang, choix de la tâche, accueil dès la porte, dix minutes de service sans saut ni serveur planté).

### v0.99.54 : le profil du restaurant
Demande d’un joueur : « une partie où on peut voir mes données, mon nom, le pseudo, une icône que je peux choisir, où je peux mettre le nom du restaurant, avec des informations basiques sur le restaurant ».
- **Une fenêtre Profil** (`src/profil.js`), ouverte en touchant l’icône à côté du niveau, en haut de l’écran, ou par Plus → Profil. En haut, ce qui se change : l’icône, le nom du restaurant, le pseudo. Dessous, le bistrot en chiffres : niveau et XP, note, jour, clients servis, places, équipe, chapitres, rang de chef, plat le plus servi.
- **Seize icônes** dessinées pour le jeu : huit visages, quatre animaux en toque, quatre plats. Toutes sont libres dès le début.
- **Rien n’est demandé deux fois** : le pseudo est le nom signé dans le registre d’Odette (`state.me.n`), le nom est celui de l’enseigne (`state.name`). Tout s’enregistre pendant la frappe ; un champ vidé garde l’ancien nom.
- **Vie privée** : l’icône (`state.prof.ic`) reste dans la partie, elle n’est pas envoyée à la Ville. `privacy.html` ne change pas.

**Tests** : `tests/t_profil.py` (ancienne partie, choix de l’icône, noms, chiffres, plié et déplié, sauvegarde relue) ; la fenêtre est ajoutée au contrôle d’accessibilité.

### v0.99.53 : un vrai coffre
Retour d’un joueur, capture à l’appui : le coffre des récompenses était laid, son couvercle décroché de la caisse.
- **Le coffre est redessiné** (`src/coffre.js`, `src/coffre.css`) : une malle en noyer cerclée de laiton, une toque sur la serrure, du velours bordeaux capitonné et un tas de pièces à l’intérieur. Il sautille avant de s’ouvrir, le couvercle bascule sur ses charnières et des pièces jaillissent. C’est le même partout : rang, coffre du jour, ingrédients d’exception, calendrier de l’Avent.
- **L’écran de récompense se lit mieux** : fond opaque (la fenêtre d’en dessous se voyait à travers les textes), rayons centrés sur le coffre, « Nouveau rang » au-dessus du nom du rang, qui n’est plus coupé au tiret. Quatre lots se rangent deux par deux sur un téléphone plié, en une ligne sur un écran déplié.
- **Pièce, XP et énergie** ont chacune une vraie icône, toutes de la même taille ; la rareté est écrite plus foncé.
- **Traductions** : plusieurs phrases de cet écran restaient en français en anglais et en espagnol (série du coffre du jour, explication du rang, « Laitue × 2 », décos de Noël, visites des habitués).

**Tests** : `tests/t_coffre.py` (couvercle posé sur la caisse, rang sur une ligne, fond opaque, icônes de même taille, rien hors de l’écran, en trois langues, plié et déplié).

### v0.99.52 : des personnages qui bougent mieux
Demande d’un joueur : « une upgrade des personnages, quelque chose de plus travaillé niveau mouvement, squelette, les gestes simples bien exécutés ». Tout est dans `src/gestes.js` ; le squelette est dans `src/chars_hd.js`.

- **Squelette** : 37 os au lieu de 27. La colonne, le cou, les épaules, les doigts, le pouce et le bout des pieds bougent séparément ; les coudes et les genoux se placent tout seuls à partir de l’endroit où la main ou le pied doit être.
- **Marche** : le pied posé reste sur place au lieu de glisser, la cadence suit la vitesse, le bassin et les épaules se répondent. À l’arrêt, le poids passe d’une jambe à l’autre, et chacun a ses petits gestes.
- **Gestes du métier** : la main suit l’objet. Poêle et spatule, louche, couteau, rouleau, fouet, four, éponge et assiette, chiffon, shaker, tablette, terminal, bac. Le plateau est porté sur la main à hauteur d’épaule et posé à deux mains. Les ustensiles du fourneau et du plan de travail se tournent vers le cuisinier.
- **À table et dans la rue** : tirer sa chaise, s’asseoir, lire le menu, appeler, parler, boire, manger, téléphoner ; les musiciens, le pêcheur, le balayeur et le peintre tiennent leurs instruments.
- **Mme Fourchette changeait de tête à chaque visite** (signalé avec deux captures) : ses cheveux, son corps et sa tenue étaient tirés au sort, avec un chapeau posé par-dessus. Elle porte maintenant toujours la tenue de son portrait et tient son carnet dans la main. Même correction pour Rosa, l’inspecteur, les voisins qui viennent dîner et l’extraterrestre, qui est enfin vert. Règle à garder : quelqu’un qui a un nom passe par `WHO_LOOK` (`evActor({who:…})`), et `charNo` fixe tout ce qui est tiré au sort pour lui.
- **Lisibilité** : les petits textes qui s’envolent (« Elle observe ») ont un contour clair, et l’accent de « Équipe » ne touche plus son bouton.
- Nouveau test `tests/t_gestes.py` : glissement des pieds, mains sur les objets, os valides, même visage à chaque visite.

### v0.99.51 : des personnages à collectionner
Demande d’un joueur : « beaucoup de personnages pour les chefs, pour les serveurs, le staff et tout, et des personnages premium ». Voici la première série : trois se gagnent en jouant, trois sont premium. Chacun a son visage, sa tenue, sa façon de parler et un talent, en plus des neuf compétences de son métier (`src/persos.js`).

| Personnage | Métier | Comment | Talent | Gain d’une journée* |
|---|---|---|---|---|
| Mado | entretien | éponger 30 flaques | elle chante : toute la salle patiente 15 % plus longtemps | + 7 % |
| Aminata | cuisine | vendre 120 plats du jour | un plat sur quatre est prêt deux fois plus vite | + 6 % |
| Basile | service | servir 1 200 clients | il presse le pas dès qu’un client attend un peu | + 7 % |
| Victoire | cuisine | premium | ses plats rapportent 20 % de plus | + 15 % |
| Dorian | service | premium | 30 % de pourboire en plus, deux plats à la fois | + 15 % |
| Nino | bar | premium | il jongle au comptoir : toute la salle retrouve la patience | + 12 % |

\* à la place d’un Expert du même métier, sur quatre à sept journées simulées par personnage.

- **Équipe → Personnages** (dès le niveau 3, les premium dès le niveau 5) : les six visages, un anneau qui se remplit avec l’objectif, et la fiche avec le personnage en 3D, vivant. Tout tient à l’écran sans défiler, plié, déplié et sur tablette.
- **Gagner un personnage** : l’objectif atteint, il se présente dans une petite scène et se met au travail. Le premier ne prend la place de personne. On peut le mettre au repos puis le rappeler : il garde son expérience et ses compétences. Il ne démissionne pas.
- **Les premium viennent en invités**, gratuitement : un tous les trois jours, pour la journée. Le soir, l’invité salue et dit ce qu’il a rapporté. La première visite est une surprise d’Odette. **Aucun paiement dans cette version** : la fiche dit en toutes lettres qu’ils seront à acheter plus tard, et que rien n’est à payer aujourd’hui.
- Nouvelles pièces de costume, réutilisables pour les prochaines séries (`src/chars_hd.js`) : fichu à pois, coiffe drapée, képi, feutre, queue-de-pie, bretelles, torchon, galons, étoile, fleur à la boutonnière.
- En passant, pour tous les personnages : les sourcils ne sont plus cachés par la frange sous un chapeau, la cravate est dans le bon sens (elle se voyait par la tranche), et la lumière de contour ne fait plus d’anneau clair sur les peaux foncées.

**Tests** : `tests/t_persos.py` (objectifs, arrivée, place d’honneur, repos, invités, talents un par un, quinze minutes de service avec les six, sauvegarde). L’essai de mise à jour sur Android relance aussi l’appli quand l’émulateur la ferme avant sa première ligne.

### v0.99.50 : la place, vue de près
Retour d’un joueur, capture à l’appui : « ils marchent à travers la fontaine ; sinon, le peintre a la toile à l’envers ».
- **Les passants contournent les obstacles** (`src/rue.js`) : la ville dresse une carte de ce qui gêne le passage, et chacun cherche le plus court chemin autour. Avant, ils allaient en ligne droite : les flâneurs passaient un cinquième de leur temps dans la fontaine, un banc ou un étal. Un vieux décalage d’un mètre dans leurs trajets est corrigé aussi (facteur à côté de la porte, clients à côté de l’étal).
- **Le peintre** peint devant sa toile, palette dans une main, pinceau dans l’autre.
- **La fontaine** est un vrai bassin, à sec avec quelques feuilles mortes tant qu’elle n’est pas remise en eau (c’était un socle plein).
- **Bords lissés** (`net4` dans `src/image.js`) : au doigt, les contours de la 3D étaient en escalier.
- La guirlande de la place a un fil (ses ampoules flottaient) ; les lanternes des étals encadrent l’enseigne (elles cachaient le visage des marchands) ; le ruban du chapeau de paille ne fait plus de dents de scie ; le bandeau des succès ne dépasse plus en haut de l’écran ; à l’atelier, une chaise reculée par un client revient contre sa table.

**Tests** : `tests/t_rue.py` (dix minutes de rue sans traverser quoi que ce soit, le peintre face à sa toile, le bandeau hors de l’écran).

### v0.99.49 : fluide sur tous les téléphones
Demande d’un joueur : « optimise le jeu au maximum, n’hésite pas à faire grossir la taille du jeu si c’est mieux pour que ça soit fluide pour tous les téléphones ». L’image ne change pas ; tout ce qui la prépare, si.

| Coup de feu de midi, salle pleine (`tools/mesure_perf.py`) | v0.99.48 | v0.99.49 |
|---|---|---|
| Dessins demandés à la puce graphique, par image | 1 204 | 158 |
| Travail du processeur par image (ralenti 4×) | 71 ms | 30 ms |
| Traversées de tout l’écran par image | 6 | 2 |
| Programmes graphiques préparés en pleine partie, le premier jour | 26, dont 20 d’un coup | 0 |
| Lancement du jeu, processeur ralenti 4× | 17 s | 9 s |

**Le grand regroupement** (`src/soude.js`)
- La ville et la salle sont soudées en quelques grands blocs ; tout ce qui bouge dedans (volets, moulin, girouettes) garde sa place dans une petite image de positions. Une surveillance libère toute pièce soudée qui se mettrait à bouger.
- Les objets pareils (chaises, tables, assiettes, couverts, brins d’herbe) sont dessinés ensemble, les trente personnages en un seul dessin, les particules aussi. Les formes sont allégées là où cela ne se voit pas.

**Les effets d’image en deux passages** (`src/image.js`)
- Ombres de contact, lueurs, flou de maquette et couleurs se mélangent en un seul dernier passage ; l’ombre du soleil lit quatre points au lieu de seize ; la lumière d’ambiance tient dans une petite image.
- **Finesse automatique** : si la puce graphique peine, la finesse de la 3D descend (jamais celle des textes) et remonte dès que possible. Les qualités que les versions d’avant avaient baissées toutes seules sont remises une fois ; celles choisies par le joueur ne bougent pas.
- Après un passage par une autre appli, l’image revient à l’identique (la salle restait sombre quand le téléphone avait repris la puce graphique).

**Rien ne se prépare en pleine partie** (`src/prepare.js`, lampes dans `src/render3d.js`)
- Les programmes de la première image sont demandés tous ensemble derrière l’écran de chargement, les autres pendant l’écran d’accueil, sans bloquer. Avant, chacun gelait l’image au moment où le jeu en avait besoin.
- Une lampe allumée, posée ou retirée obligeait à refaire une vingtaine de programmes d’un coup : c’était un gel, chaque jour vers 9 h. Le nombre de vraies lampes est maintenant fixe.

**Images toutes prêtes** (`src/vignettes.json`, `src/vignettes.js`) : les 488 vignettes (meubles, plats, portraits, sols, murs, tapis) et la lumière d’ambiance, que chaque téléphone fabriquait à chaque lancement, sont dans le jeu. La page passe de 3,2 à 5,6 Mo. **Après avoir ajouté ou changé un meuble, un plat, un sol, un mur, un tapis ou un personnage de l’histoire : `python3 tools/vignettes.py`, puis reconstruire** (le test le rappelle).

**Moins de calcul** (`src/optim_patch.py`) : en temps accéléré (×2, ×3) et pendant le film du début, un seul pas de simulation par image au lieu de deux à cinq.

Pour comparer avec l’affichage d’avant, dans le stockage local de la page : `bv_nosoude=1` (pièce par pièce), `bv_image=0` (anciens effets), `bv_vig=0` (vignettes photographiées sur place). Corrigé au passage : fenêtres et volets qui flottaient en l’air quand leur maison se cache, eau de la fontaine et soupe de la marmite qui scintillaient.

**Tests** : `tests/t_rendu.py` (vignettes à jour, même image, dessins comptés, une journée et onze situations sans rien préparer, lampes, retour dans l’appli, finesse automatique, mode léger).

### v0.99.48 : assis sur la chaise, et les cheveux sous le chapeau
Retour d’un joueur, capture à l’appui : « les cheveux dépassent dans les chapeaux ; les personnages sont dans la chaise, pas sur la chaise, pareil pour le banc ».
- **Assis pour de bon** : chaque siège a sa hauteur (`seatTop` dans `src/chars_cozy.js` : toutes les chaises, le banc, la terrasse, le Belmont). Les cuisses reposent dessus, s’allongent jusqu’au bord, et les mollets pendent devant. Avant, une seule hauteur pour tous : cuisses noyées dans l’assise, pieds dessous.
- **Chapeaux** : le bonnet de Noël fait maintenant partie du personnage. Sous un chapeau, les cheveux s’aplatissent, les boucles ne garnissent que le tour de tête, chignon et queue de cheval descendent sur la nuque. Toque, casquette, béret et casquette de capitaine compris.

- L’étiquette « À récupérer » de l’objectif, en blanc sur vert clair, passe sur un vert plus foncé (contraste 5,8 au lieu de 3,3).

**Tests** : `tests/t_assise.py` (chaque chaise du catalogue et le banc, chaque coiffure sous chaque chapeau).

### v0.99.47 : l’équipe évolue (niveaux, compétences) et l’histoire sert enfin à quelque chose
Retour d’un joueur : « l’histoire ne donne pas beaucoup d’avantages… une grille d’expérience pour les chefs, les serveurs, tout le staff ; quand ils gagnent un niveau, une compétence qui aide dans le service ».
- **Dix niveaux par employé**, un point de compétence par niveau (environ 18 jours de jeu pour le niveau 10). Un employé ne changeait plus après une journée.
- **Une grille de neuf compétences par métier** (cuisinier, serveur, barman, agent d’entretien) : trois spécialités de trois paliers (niveaux 1, 4 et 7), qui coûtent 1, 1 et 2 points. Neuf points par les niveaux, douze pour tout apprendre.
- **Les leçons d’Odette** : chaque chapitre terminé donne un point à offrir à l’employé de son choix (trois au plus chacun). Les chapitres déjà terminés comptent ; un employé qui s’en va rend ses leçons.
- « Choisir pour moi » place tous les points ; on peut les reprendre contre des pièces ; changer de poste ne perd rien.

**Équilibre** (`tools/sim.py` et le robot joueur, même salle et même équipe de huit, 24 journées par mesure, hors imprévus) : recettes +13 % avec toute l’équipe au niveau 5, +26 % au niveau 10, +28 % avec la grille complète. Les spécialités Vitesse et Goût rapportent autant l’une que l’autre ; la troisième règle les imprévus.

**Défaut ancien corrigé** : quand l’équipe était refaite (chaque soir) pendant qu’un employé tenait un poste, ce poste restait occupé pour toujours, et la cuisine pouvait finir bloquée. Trouvé par la simulation.

Code : `src/evolution.js` (règles, effets, fenêtre), `src/evo_patch.py` (accroches dans le service). **Tests** : `tests/t_evolution.py`.

### v0.99.46 : le débloqué d’abord partout, et le bouton toujours visible dans les longues fenêtres
Suite de la v0.99.45, au même endroit (`src/ergo.js`) :
- **Boutique, sols et murs, recettes, catalogue du mode Déco** : comme au jardin, ce qui est débloqué vient d’abord, le verrouillé ensuite, du niveau le plus proche au plus lointain. Au niveau 2, la boutique mélangeait les deux dans presque tous ses onglets.
- **Fenêtres d’explication plus longues que l’écran** (« La salle a besoin de toi », « Quoi de neuf ? », « La mise en place » sur un petit écran) : leur bouton reste épinglé en bas, le texte défile derrière. Une fenêtre qui tient à l’écran ne change pas.

**Tests** : `tests/t_ergo.py` vérifie aussi ces listes et ces fenêtres. Le robot attend maintenant que la fenêtre ait fini de monter avant de toucher (`t_ergo`, `t_clics`), et `t_maj` accepte l’essai de plus qu’une machine lente peut faire : ces contrôles échouaient sur la machine de GitHub, pas dans le jeu.

### v0.99.45 : l’action d’abord (les boutons à récupérer en haut des fenêtres), et un jardin trié
Retours d’un joueur : « dans les menus, pour les boutons de récupération, de récompense, d’objectifs, je voudrais que ça soit toujours très visible : en haut quand on ouvre, même pour l’histoire. À chaque fois, je dois scroller en bas pour trouver le bouton pour aller à l’étape suivante » ; « au jardin, des ingrédients débloqués ne se voient qu’en scrollant, au milieu d’autres qui ne sont pas encore ouverts ».

Relevé fait sur un écran de 360×840 (39 fenêtres, tous leurs onglets) : le bouton d’étape de l’histoire était à 665 points du haut pour 649 visibles, les boutons des missions entre 517 et 790, « Retour à l’histoire » tout en bas d’un carnet de 3 359 points.

**Ce qui passe en haut** (`src/ergo.js` : après chaque dessin d’une fenêtre, ce qu’on peut faire ou récupérer tout de suite remonte ; mêmes boutons, mêmes textes, mêmes actions)
- **Histoire** : le chapitre en cours ouvre la fenêtre, avec son bouton juste sous le titre (« Étape suivante », « Terminer le chapitre », « Commencer le chapitre »). La saison, le duel avec le Belmont et « ta façon de faire » passent après.
- **Missions du jour** : les missions d’abord (elles étaient sous l’énergie, le coup de feu, les mini-jeux et les défis express), celles qui sont prêtes devant, « Tout récupérer » en tête, et le coffre du jour en premier dès qu’il peut s’ouvrir.
- **Liste du jour, ingrédients d’exception** : les lignes prêtes à récupérer d’abord.
- **Bilan du soir** : « Commencer le jour suivant » juste sous les étoiles (il reste aussi en bas, après le détail des comptes).
- **La Ville** : la récompense de la semaine passée, si elle attend, s’affiche dès l’ouverture (elle n’était que dans l’onglet des classements).
- **Carnet, scènes, souvenirs, choix d’une graine** : le bouton « Retour » en haut de la liste.

**Le jardin** (`src/ergo_patch.py`) : dans le choix d’une graine, celles qu’on peut planter viennent d’abord, les verrouillées ensuite, de la plus proche à la plus lointaine. Au niveau 2, le basilic et le citron (niveau 1) étaient tout en bas, sous cinq graines verrouillées.

**Tests** : `tests/t_ergo.py` (42 vérifications, sur 360×840 puis 360×640) ouvre chaque fenêtre avec quelque chose à récupérer, vérifie que le bouton se voit sans faire défiler, puis le touche pour de bon (l’histoire avance, la mission est payée, la journée suivante commence, la graine est plantée).

### v0.99.44 : pendant le tutoriel, la salle reste touchable ; seuls les menus sont retenus
Retour d’un joueur, capture à l’appui (téléphone de 360 points de large) : « tu me demandes de toucher la flamme mais tu ne me laisses pas le faire ; bloque juste les autres menus, mais laisse l’interaction avec le resto toujours ouverte ».
- **Ce qui se passait.** Sur un écran étroit, la cuisine se dessine près de la colonne de boutons de droite. Quand la flamme du troisième client tombait à moins de 20 points d’un bouton, le jeu remplaçait sa bulle par une flèche « aller voir », comme il le fait pour tout imprévu caché sous l’interface. Odette n’avait alors plus rien à entourer, le tutoriel retenait tous les touchers (la flèche comprise), et au bout de neuf secondes il passait à la suite en laissant la flamme allumée. La pièce d’un pourboire, sur la même capture, ne pouvait pas être ramassée non plus.
- **La salle reste toujours touchable** (`src/tuto3.js`). Les clients, les bulles, les pièces, les flèches, la vue qu’on fait glisser : plus rien de cela n’est retenu, à aucune étape. Seuls les boutons de l’interface le sont (barres du haut et du bas, colonnes de côté, objectif, heure, vitesse, mini-jeux…), sauf celui qu’Odette montre. Dans un menu ouvert par le tutoriel (la carte, l’équipe, la déco…), l’écran reste guidé bouton par bouton, comme avant. Il n’y a plus de voile sombre sur la salle : seulement le cadre doré autour de ce qu’Odette montre.
- **La flamme est sous le doigt.** Avant d’entourer quelque chose dans la salle, la vue se recadre maintenant loin des colonnes de boutons (elle ne tenait compte que des bords de l’écran) : c’est la bulle elle-même qui s’affiche. Si une flèche la remplace quand même, Odette entoure la flèche.
- **Faire les choses avant qu’Odette les demande ne casse rien.** La pièce ramassée pendant qu’elle parle n’est pas redemandée ; la table du premier client et la place de son pourboire sont notées pendant qu’il est assis, même si on encaisse avant l’étape.
- **Ce qu’un toucher dans la salle ne déclenche pas pendant le tutoriel** : aucune fenêtre en dehors des étapes prévues (le vaisselier d’Odette), pas de visite du Belmont, pas de mode déco, et on ne ferme pas le bistrot (appui long sur le panneau de la porte : « On ne ferme pas pendant le tutoriel. »).
- Au passage, pour tous : **le doigt passe avant un recadrage automatique**. Faire glisser la vue pendant que le jeu la ramenait quelque part ne donnait rien (la vue revenait toute seule).
- **Tests** : la partie complète de `tests/t_tuto3.py` se joue maintenant sur un écran de 360×840 (celui de la capture ; avant la correction, deux vérifications y échouaient : « la flamme est éteinte » et « aucune étape à faire sans rien à toucher »). Nouvelles vérifications : les autres boutons ne répondent pas, la salle si (la vue glisse, la pièce se ramasse pendant qu’Odette montre autre chose), la flamme est entourée par sa bulle et non par une flèche, on ne ferme pas le bistrot. Rejouée aussi en 412×880, 690×800, à trois images par seconde et à la date du jour (Noël) : `TUTO_FETES=1`.

### v0.99.43 : la carte de voyage n’attend jamais le réseau plus de sept secondes
Trouvé en relisant la v0.99.42, une heure après sa mise en ligne. La carte de voyage couvre tout l’écran pendant qu’on attend l’aménagement d’un vrai joueur. Si le réseau ne répondait jamais (ni réponse, ni erreur), elle serait restée là, écran bloqué. Elle n’attend plus que sept secondes : passé ce délai, on part avec un aménagement type, comme en cas d’erreur du réseau. Les voisins du jeu et le serveur à héberger (qui a déjà son propre délai de neuf secondes) n’étaient pas concernés.
- **Tests** : `tests/t_voisins.py` visite un joueur dont l’aménagement n’arrive jamais (la carte se lève quand même, la visite a lieu, on rentre chez soi). Sur GitHub, deux de ses comparaisons « avant / après » échouaient à tort sur une machine lente (un personnage qui finissait de se tourner à l’écran) : corrigé dans le test, qui attend maintenant que les petits gestes animés soient terminés avant de photographier la partie, note ce qui change tout seul quand le service est arrêté, et se rejoue à deux ou trois images par seconde (`VOISINS_IPS=2`). Le test des deux chaises dos à dos (`tests/t_duo.py`) y a échoué une fois parce qu’un client s’asseyait sur l’une d’elles au moment de la mesure : il attend maintenant la fin du geste.

### v0.99.42 : des bistrots voisins vivants, qui arrivent déjà construits ; un prologue sans saccades, avec une cuisine à la taille de sa brigade
Retours d’un joueur : « les bistrots voisins sont vides, ils n’ont pas de personnel, c’est pas vivant », « quand on rentre dans un nouveau resto, on voit qu’il est en train de charger », « la vidéo du début lague un peu », « on a beaucoup de chefs, mais la cuisine est trop petite : ils sont presque là à rien faire ».

**Les bistrots voisins vivent** (`src/voisins.js`)
- En visite (« Ville », puis « Visiter »), le bistrot a maintenant **une équipe et des clients**. Ce n’est pas un décor : c’est le vrai service du jeu qui tourne. On accueille, on commande, la cuisine travaille, on sert, on encaisse, de nouveaux clients arrivent de la rue. Personne ne touchant l’écran chez le voisin, des « mains invisibles » font les gestes du joueur quand l’équipe tarde.
- **L’équipe suit la salle** : un cuisinier pour dix places (jamais plus que de feux, ni que deux par plan de travail, trois au plus), un serveur pour sept places (cinq au plus). Son savoir-faire et sa carte suivent le niveau du voisin. Une salle sans places ou sans cuisine se visite vide, comme avant.
- **On arrive en plein service** : près de deux minutes de service sont jouées d’avance. À l’arrivée, sur une salle de 26 places : 15 à 22 clients assis, 4 à 7 qui mangent, la cuisine lancée (mesuré chez six voisins).
- **Même ville, même ciel** : il est chez le voisin l’heure qu’il est chez moi (ramenée dans les heures de service), avec la même météo.
- **Ma partie ne bouge pas d’un cheveu.** Le temps de la visite, l’état sauvegardé est remplacé par un état provisoire, et tout le monde en cours est mis de côté tel quel : clients, commandes, boissons, tables sales, déchets, pourboires, note, horloges, mais aussi les passants de ma rue, ma terrasse et ses clients attablés, et l’événement en cours (panne de courant, car de touristes…). Rien n’avance chez moi pendant ce temps, rien n’est écrit dans la sauvegarde, aucun message, fenêtre, récompense, son ni succès ne vient de chez le voisin. Un coup de cœur donné en visite reste, bien sûr.
- Au passage : **ma terrasse ne me suit plus chez le voisin** (elle restait plantée devant sa façade, et au milieu de sa salle quand elle était plus grande que la mienne), ni ma panne de courant, ni mon car de touristes. Une **fenêtre ou une scène en attente** (niveau gagné, « Du nouveau au bistrot »…) ne s’ouvre plus en pleine visite : elle attend le retour. Le **bouton retour d’Android** ramène chez soi pendant une visite (il proposait de quitter le jeu).
- La carte du voisin ne propose que des plats que sa cuisine sait faire (un plat au four sans four ni feu resterait commandé pour toujours).

**Ils arrivent déjà construits**
- Une **carte de voyage** (« En route vers… », le nom du bistrot, son niveau) couvre l’écran dès qu’on touche « Visiter », et ne se lève que lorsque la salle est construite et que les images sont redevenues régulières (jamais avant 0,6 s, pour ne pas clignoter ; 4 s au plus). Même carte au retour (« Retour à… »). Avant, on voyait la salle se construire sous ses yeux.
- Pour le bistrot d’un vrai joueur, son aménagement est **demandé au réseau dès que sa fiche s’ouvre**, sans attendre « Visiter » (gardé une minute, une seule demande).
- La mise en route du service coûte 0,1 à 0,3 s de calcul ici, 0,6 à 0,7 s avec un processeur ralenti quatre fois : elle tient sous la carte.

**Le prologue (« Il y a vingt ans… »)** (`src/cine.js`)
- **Une cuisine à la taille de la brigade.** Elle faisait 6 cases sur 3 avec un seul plan de travail. Or chaque plat commence et finit sur un plan de travail : trois des quatre cuisiniers attendaient leur tour, plantés au milieu (20 à 49 % du temps à attendre, 19 à 31 % à travailler). Elle fait maintenant 8 cases sur 4, avec un îlot de trois plans de travail, des feux tout le long du mur du fond et un troisième passe-plat. Les cuisiniers sont occupés plus de 90 % du temps (92 à 100 % sur neuf mesures). Pour que la salle suive, des « mains invisibles » accueillent, prennent les commandes et encaissent à la place du joueur absent.
- **Plus de saccades au début.** La préparation de la scène coûtait 6,6 s de calcul sur un processeur ralenti quatre fois ; elle en coûte 1,9 (deux fois moins de pas de simulation, la rue mise de côté pendant la mise en route). Surtout, la carte « Il y a vingt ans… » reste maintenant affichée jusqu’à ce que la scène soit construite et les images régulières : la première image longue (la construction du grand bistrot) ne se voit plus, et le premier plan repart de zéro.

**Tests**
- Nouveau : `tests/t_voisins.py` (46 vérifications depuis la v0.99.43, une minute et demie ici). Il photographie la partie avant la visite et la compare après : l’état sauvegardé, le monde en cours, chaque client et chaque équipier champ par champ, la terrasse, les passants, l’événement en cours, et toutes les autres variables globales du jeu (plus de 600). Il vérifie aussi la carte de voyage, la vie de la salle et de la rue, qu’un service va au bout chez le voisin, que rien n’est écrit dans la sauvegarde, qu’une fenêtre en attente ne s’ouvre qu’au retour, la visite d’un vrai joueur dans une salle plus grande (une seule demande au réseau), que le service reprend chez soi, puis refait la visite **dans le jeu publié** (code compressé, en anglais), en passant par l’écran comme un joueur.
- `tests/t_prologue.py` suit la brigade du prologue pendant trente secondes de service : quatre cuisiniers, au moins trois plans de travail, occupés plus de 80 % du temps (mesuré : 92 à 99 %).
- `tests/t_visite.py`, `tests/t_retour.py` et `tools/mp_test.py` suivent la carte de voyage ; le test multijoueur vérifie que le bistrot d’un autre joueur vit pendant la visite, et celui du bouton retour qu’il ramène chez soi.

### v0.99.41 : le tutoriel ne saute plus d’étapes sur un appareil très lent, et une bulle sous la colonne de droite répond
Trouvé par les tests sur GitHub, dont la machine dessine le jeu à trois ou quatre images par seconde (pas de carte graphique). Trois défauts, dont un qui touchait tous les joueurs.
- **Une bande invisible retenait les touchers à droite de l’écran** (tous les joueurs). La colonne de boutons de droite est aussi large que son bouton le plus large (l’énergie). À côté des boutons plus étroits, il restait une bande vide d’une vingtaine de points de large qui prenait le toucher : une bulle de cuisson, un pourboire ou un client placé dessous ne répondait pas, ou seulement sur sa moitié gauche. Dans le tutoriel, l’étoile de cuisson pouvait tomber pile dessous, écran bloqué. Maintenant, seuls les boutons retiennent le toucher (`#side`, `src/ui2.css`).
- **Le délai des étapes « à regarder » était compté à l’horloge.** Pendant « Regarde ton équipe travailler », Odette attend que le client soit servi, avec un délai de sécurité. Sous dix images par seconde, le temps du jeu avance moins vite que l’horloge : le délai tombait avant que le cuisinier s’y mette, et les étapes qui en dépendent étaient sautées (l’étoile de cuisson, le client impatient, la flamme, la caisse). Pareil si l’appli passait en arrière-plan à ce moment-là. Le délai se compte maintenant en temps du jeu, avec un garde-fou d’horloge très large pour ne jamais rester bloqué (`tgTick`, `src/tuto3.js`).
- **Le coup de feu de la fin pouvait être sauté.** Après l’essai de la déco, la colonne de gauche (qui porte le bouton du coup de feu) ne revient qu’au rafraîchissement suivant de l’interface : une demi-seconde, mais deux secondes sur un appareil très lent. Si le joueur enchaînait vite, Odette croyait le bouton absent. L’interface est maintenant remise à jour avant de choisir l’étape suivante (`tgSuivant`).
- Sur un téléphone normal, rien d’autre ne change.
- **Tests** : `TUTO_IPS=3 python3 tests/t_tuto3.py` rejoue le tutoriel à trois images par seconde, comme sur GitHub (27 vérifications sur 27 après correction ; avant, les étapes des clients 2 et 3 étaient sautées). Nouvelle vérification : ce qu’il faut toucher n’est jamais sous un bouton ou une zone vide de l’interface. Le joueur automatique touche là où le cadre se trouve au dernier moment. Le test du bouton retour (`tests/t_retour.py`) n’est plus dérangé par le rappel de l’histoire (« Précédemment… »), qui arrivait parfois au mauvais moment sur une machine lente.
- **GitHub** : les tests du jeu sont partagés entre deux machines (`tests/lancer.py --lot=1/2` et `--lot=2/2`). Une seule y passait 40 à 65 minutes selon les jours, pour une limite de 75.

### v0.99.40 : le tutoriel des trois premiers clients
Demande : « beaucoup de tutoriels pour au moins les 3 premiers clients. Il faut que toutes les activités qui peuvent être faites par l’utilisateur soient faites pendant ce tutoriel », et un écran bloqué sur ce qu’Odette demande.
- **Une nouvelle partie commence par un tutoriel joué** (`src/tuto3.js`), à la place du tour de cinq bulles. Quatre parties, une soixantaine d’étapes :
  - **Client 1, tout à la main** : ouvrir, accueillir, prendre la commande, prendre le plat au passe-plat, servir, encaisser, toucher le pourboire, débarrasser la table, ramasser un papier. L’équipe laisse faire.
  - **Client 2, l’équipe travaille** : la vitesse ×2 et ×3, la bulle de cuisson, le client impatient.
  - **Client 3** : une flamme en cuisine et la caisse (elles n’arrivent pour de bon qu’aux jours 3 et 2, et seront présentées ces jours-là comme avant), puis un ingrédient trouvé dans la rue.
  - **Le tour du propriétaire** : tourner la vue, la faire glisser, zoomer ; l’objectif du moment et la croix qui ferme une fenêtre ; chaque bouton autour de l’écran ; les quatre menus du bas, avec un essai libre de la déco ; enfin le coup de feu, offert, à lancer tout de suite ou à garder.
- **Trois sortes d’étapes.** À lire (« Suivant »). À faire : tout l’écran est bloqué sauf ce qu’Odette entoure, et le temps du jeu s’arrête, donc rien ne se perd si le joueur hésite. À regarder : le service reprend sans voile sur la salle.
- **Ce qu’Odette montre est toujours à l’écran** : si le client, le fourneau ou l’ingrédient est hors champ ou sous une barre, la vue glisse juste ce qu’il faut, puis revient à sa place.
- **Rien ne coince.** Si ce qu’il fallait toucher disparaît, l’étape est sautée. « Passer le tutoriel » reste disponible (deux touchers). Les coups de main sont offerts. Les fenêtres qui voudraient s’ouvrir (niveau gagné, récompense) attendent la fin. Si le joueur quitte le jeu, il reprend au début de la partie où il en était, dans une salle vide.
- **À la fin** : 50 pièces, et les conseils d’Odette déjà couverts ne reviennent pas.
- Traduit en anglais et en espagnol (85 textes).
- **Test** : `tests/t_tuto3.py` joue une nouvelle partie avec de vrais touchers, d’un bout à l’autre : écran bloqué ailleurs, temps arrêté, cadre toujours visible et jamais sous la bulle, fenêtre retenue, reprise après avoir quitté le jeu, puis tout ce que le joueur a fait de ses mains ; ensuite « Passer », sur un écran de 360×640, et les textes en anglais.
  - Rejoué en entier sur trois autres écrans, avec une image relue par étape : téléphone pliant ouvert (690×800), tablette en largeur (1024×690), petit téléphone (360×640 pour « Passer »).
  - Pour le relancer autrement : `python3 tests/t_tuto3.py passer` (une seule session), `TUTO_TAILLE=690x800` (un autre écran), `TUTO_CAPTURES=dossier` (une image par étape), `TUTO_FOIS=10` (dix fois de suite), `TUTO_SUIVI=1` (les bulles en direct).
  - Une course dans le test lui-même a été corrigée : le joueur automatique relisait l’état du jeu avant d’agir, et une fois sur quatre il accueillait le client avant que le test ait vu l’étape. Il agit maintenant sur l’état que le test vient de lire (10 passages sur 10). Si une session s’arrête en route, les vérifications déjà faites restent affichées, avec ce qui a arrêté le tutoriel.
- Pas encore fait : revoir ce tutoriel depuis une partie en cours (« Revoir le tutoriel » montre toujours le tour des boutons).

### v0.99.39 : les chaises ne disparaissent plus après la mise en place
Retour d’un joueur : « j’ai des chaises invisibles au jour 4 ».
- **La cause** : le jour 4 commence la mise en place du matin, et les chaises attendent retournées sur les tables. Quand le joueur les descendait, elles revenaient à leur place mais restaient à l’envers, c’est-à-dire sous le plancher : seul leur pivot était reposé à chaque image, pas le retournement (`syncFurn`, `src/render3d.js`). Les clients s’asseyaient donc dans le vide. Sur la partie de test, 6 à 8 chaises sur 24 chaque matin. Le défaut datait de la v0.99.7 et n’avait jamais été vu par les tests, qui jouent sans regarder ce qui est dessiné.
- **Le correctif** : l’orientation d’un meuble est entièrement reposée à chaque image ; une chaise descendue finit à l’endroit.
- **Autre défaut trouvé en chemin** : si le joueur quittait le jeu en pleine mise en place (ou si l’appli se mettait à jour à ce moment-là), les chaises déjà descendues rejouaient leur descente avec une horloge fausse et partaient à des centaines de cases (`mepChairs`, `src/miseenplace.js`). Corrigé.
- **Test** : `tests/t_mep.py` regarde ce qui est dessiné (chaque chaise à l’endroit, au sol, visible) pendant et après la mise en place, sous les clients assis, et après avoir rouvert le jeu en cours de route. Il échoue 6 fois sur la v0.99.37.

### v0.99.38 : fluidité (premiers gains), visites sans clients qui flottent, terrasse qui ne gêne plus
Retour d’un joueur : le jeu est « un peu lent ». Mesure d’abord (`tools/mesure_perf.py` : coup de feu de midi, 24 places, pleine qualité, écran de téléphone, processeur ralenti 4×).
- **Le constat** : 87 % du temps d’une image part dans la 3D (75 % pour l’envoyer à dessiner, 12 % pour animer et placer les objets), 8 % dans l’interface posée dessus, 3 % dans la logique du jeu. Une image demandait environ 1 550 appels de dessin et 1,1 million de triangles, dont la moitié pour l’ombre du soleil ; 4 700 objets étaient recalculés à chaque image, la plupart immobiles ; 40 personnages sur 66 étaient animés hors de l’écran. L’interface (du HTML par-dessus la 3D, pas des textures) pèse peu : 1,5 % du temps en mise en page, 26 couches.
- **Personnages hors de l’écran** : ils ne sont plus animés et sortent de la scène, ombre comprise ; ils reviennent dès qu’ils approchent du champ (`syncAgents`).
- **Ombre du soleil** : recalculée une image sur deux ; les objets de moins de 16 cm n’en projettent plus (`src/perf.js`).
- **Effets d’image sur écran tactile** : plus d’anticrénelage 4× sur leurs tampons (couleur en 16 bits flottants) : c’était le plus lourd pour la puce graphique d’un téléphone.
- **Écrans à 120 ou 144 Hz** : une image sur deux (60 ou 72 par seconde, à intervalles égaux) au lieu de courir après 120 sans les tenir. Rien ne change à 60 et 90 Hz.
- **Qualité automatique** : elle allège dès que le jeu passe sous 27 images par seconde (22 avant), et le garde-fou du quartier dès 25 (20 avant) ; ce qu’ils coupent reste coupé au lancement suivant. Avec le réglage « 30 images par seconde », les anciens seuils restent.
- La taille de la fenêtre n’est plus redemandée au navigateur à chaque bulle (cela le forçait à refaire sa mise en page plusieurs fois par image).
- **Résultat, mêmes conditions** : 70 à 76 ms de processeur par image au lieu de 90 (−16 à −22 % selon les mesures), 1 240 appels de dessin en moyenne au lieu de 1 550 (950 quand l’ombre est gardée, 1 540 quand elle est recalculée), 0,78 million de triangles au lieu de 1,14 (−32 %), 35 personnages articulés dans la scène au lieu de 66. Rien ne change à l’image (captures comparées avant et après). Le temps de la puce graphique d’un vrai téléphone n’est pas mesuré ici : la machine de test dessine par logiciel.
- **Ce qui reste** : environ 950 appels de dessin par image pour la salle, les meubles et la ville, faits de beaucoup de petites pièces (une table dressée : 45 pièces). Les regrouper est l’étape suivante.
- **Visites** (retour d’un joueur : « quand je visite un autre restaurant, je vois mes clients qui flottent dans l’air ») : chez un voisin de la Ville ou dans un restaurant témoin, l’aménagement d’un autre remplace le mien, mais mes clients et mon équipe restaient affichés à leur place, assis dans le vide. Ils ne sont plus affichés le temps de la visite (ils m’attendent : le temps du jeu est arrêté) et reviennent à la sortie. Le défaut datait de la v0.88. Test : `tests/t_visite.py`.
- **Terrasse** (retour d’un joueur : « l’emplacement des tables de la terrasse gêne, il est juste devant la porte et aussi dans le banc d’attente ») : les tables étaient posées à 2,6 cases de part et d’autre de l’entrée, c’est-à-dire pile devant la porte de sortie et sur les bancs d’attente. Elles vont maintenant au bout droit de la façade, puis sur le trottoir qui la prolonge (avant Le Belmont), puis au bout gauche s’il reste de la place : jamais devant une porte, ni sur un banc, ni sur la boîte aux lettres, et les parasols ne se touchent plus (`terrXs`, `src/meteo.js`). Une salle de 9 cases accueille 3 tables au lieu de 2 ; personne ne perd une table déjà achetée. Test : `tests/t_terrasse.py` (salles de 9 à 15 cases, puis un service en terrasse).
- **Mises à jour de l’appli** : une version qui a raté deux démarrages est mise de côté un jour, plus pour toujours (sur l’émulateur, l’appli est tombée une fois au démarrage sans que la version y soit pour rien). L’essai sur Android dit maintenant pourquoi une appli s’arrête, et la relance.

### v0.99.37 : mises à jour vérifiées sur un vrai Android, tutoriel qui bloque l’écran
- **Essai sur Android** (émulateur, tâche « Essai de mise à jour » du workflow « APK Android ») : l’appli a bien téléchargé la version publiée, l’a écrite dans son dossier, a démarré dessus et l’a retenue. Mais au tout premier lancement, le réseau de l’émulateur a mis plus de 8 secondes à répondre : la recherche abandonnait, et rien ne se passait avant le lancement suivant.
- **Nouveaux essais tout seuls** : après un échec (réseau lent, site en cours de publication), l’appli réessaie au bout de 15 secondes, 1 minute, 3 minutes, puis toutes les 10 minutes, et dès que le téléphone retrouve le réseau. Le site a maintenant 20 secondes pour répondre (le jeu, lui, n’attend toujours que 2,5 secondes pour démarrer). La version trouvée ainsi s’installe au retour dans l’appli ou au lancement suivant.
- Quand une mise à jour retarde le démarrage du jeu, la Ville (multijoueur) attend que la partie soit chargée, et les rappels ne lisent plus une partie pas encore là.
- **Tutoriel** (retour d’un joueur : on pouvait toucher n’importe où pendant qu’Odette demandait d’ouvrir, et un menu ouvert cachait le bouton « Ouvrir ») : pendant une étape à faire soi-même, l’écran est bloqué, sauf le bouton montré. La couche qui retient les touchers est percée à cet endroit seulement (`tutTrou`, `src/debut.js`). Vaut pour le premier tutoriel et pour « Revoir le tutoriel ».
- Nouveau test `tests/t_tuto.py` (8 vérifications) ; `tests/t_maj.py` rejoue le cas de l’émulateur (premier essai trop lent, puis nouvel essai réussi : 38 vérifications).

### v0.99.36 : l’appli Android se met à jour toute seule
Demande : recevoir les mises à jour directement, sans télécharger un nouvel APK à chaque version.
- **Au lancement**, l’appli regarde si une version plus récente est publiée (`version.json`, à côté du jeu en ligne). Si oui, elle la télécharge (environ 3 Mo), l’installe et démarre dessus : l’écran de chargement affiche « Mise à jour… 43 % ». La partie n’est pas touchée.
- **Vérifications** : la taille et l’empreinte SHA-256 du fichier doivent correspondre à `version.json`, sinon rien n’est installé. Le fichier est écrit dans le dossier privé de l’appli, puis l’appli sert le jeu depuis ce dossier (modules `WebView` et `Filesystem` de Capacitor, déjà présents : **rien ne change côté Android**).
- **Retour en arrière automatique** : une nouvelle version n’est gardée qu’une fois démarrée pour de bon (quelques images affichées). Si elle ne démarre pas, l’appli revient d’elle-même à la précédente, prévient le joueur, et laisse cette version de côté après deux ratés. La suivante s’installera normalement.
- **Jamais d’attente inutile** : sans réseau, ou si le site tarde (2,5 secondes), le jeu démarre comme d’habitude et la recherche continue derrière. Une version arrivée pendant qu’on joue s’installe au retour dans l’appli après une vraie pause (2 minutes), ou au lancement suivant : jamais en plein service.
- **Réglages → Partie → Mises à jour** dit où l’on en est, avec « Vérifier » et « Installer ». Le rapport pour les développeurs (« Copier le rapport ») contient aussi cet état.
- Un APK réinstallé repart de la version qu’il contient, puis reprend aussitôt la plus récente déjà téléchargée, avant même de démarrer le jeu : une ancienne version ne touche jamais à une partie plus récente.
- **Publier** : `python3 src/build3d.py && python3 tools/publier.py` copie `www/index.html` à la racine et écrit `version.json` (version, taille, empreinte). Règle : un contenu différent demande un numéro de version différent ; le script refuse le contraire.
- Sur le web, rien de tout cela : la page est à jour à chaque visite.
- Code : `src/maj_noyau.js` (le noyau, lancé avant le jeu et indépendant de lui), `src/maj.js` (l’affichage), `tools/publier.py`. Nouveau test `tests/t_maj.py` (36 vérifications) avec un faux téléphone : nouvelle version, fichier identique octet pour octet, version qui se met à jour à son tour, téléchargement abîmé, version qui ne démarre pas, site lent ou muet, hors ligne, appli réinstallée. Sur GitHub, « Essai sur Android » installe l’APK dans un émulateur et vérifie une vraie mise à jour.
- « Quoi de neuf ? » annonce les mises à jour automatiques (dans l’appli) et les deux chaises dos à dos (v0.99.35). Traductions : lot 26 en anglais, lot 23 en espagnol.

### v0.99.35 : deux chaises dos à dos sur la même case
Demande : entre deux tables, la case du milieu doit pouvoir porter deux chaises, une pour la table de droite et une pour celle de gauche, et l’on doit pouvoir passer entre les deux.
- **En mode déco**, une case qui a déjà une chaise en accepte une seconde quand une autre table lui fait face, de l’autre côté. Les deux chaises se tournent d’elles-mêmes, chacune vers sa table ; l’aperçu de la seconde chaise le montre avant de la poser.
- **Chaque chaise garde sa table** : deux clients s’assoient dos à dos, sans jamais prendre la place de l’autre. Une chaise dos à dos ne pivote pas (un message le dit).
- **On passe entre les deux.** Une chaise est dessinée contre sa table et n’occupe qu’un quart de la case : le milieu reste libre. L’équipe et les clients traversent la case dans le sens du passage, de profil, à vitesse réduite. Le contrôle de l’agencement le sait : ce qui se trouve derrière deux chaises dos à dos reste accessible.
- Toucher l’une des deux chaises sélectionne bien celle-là ; déplacer une table emmène ses chaises comme avant.
- Code : `src/duo_patch.py` (seconde chaise d’une case dans `occ2`). Nouveau test `tests/t_duo.py` (16 vérifications). Traductions : lot 25 en anglais, lot 22 en espagnol.

### v0.99.34 : des menus plus fluides
Retour des premiers joueurs : les menus manquaient de fluidité.
- **Fermer une fenêtre** : elle glisse vers le bas et s’efface au lieu de disparaître d’un coup. C’est une copie qui joue la sortie (`#mGhost`) : la vraie fenêtre est déjà fermée, rien ne change pour le jeu.
- **Onglets** : le contenu arrive du côté où l’on va et l’onglet choisi rebondit. **Glisser le doigt** à gauche ou à droite change d’onglet.
- **Tirer l’en-tête vers le bas** ferme la fenêtre, qui suit le doigt.
- **La salle en 3D derrière une fenêtre** n’est redessinée que 20 fois par seconde : le téléphone garde sa puissance pour le menu. Le flou derrière la fenêtre, une passe plein écran par image au-dessus de la 3D, est remplacé par un simple voile.
- **Le potager** ne redessine plus toute sa fenêtre chaque seconde : seuls les comptes à rebours changent (onglets et boutons restent en place sous le doigt).
- Un petit retour tactile à chaque bouton d’une fenêtre ; le réglage « réduire les animations » du téléphone est respecté.
- Code : `src/fluide.js`, `src/fluide.css`, `src/fluide_patch.py`. Nouveau test `tests/t_fluide.py` (12 vérifications).

### v0.99.33 : une journée de 20 minutes
Retour des premiers joueurs : à vitesse normale, une journée de bistrot prenait une heure.
- **La journée dure 20 minutes de jeu** au lieu d’une heure (7 minutes en ×3), **sans rien accélérer** : clients, cuisine et équipe vont au même rythme, seule l’horloge avance trois fois plus vite (une heure d’horloge dure 80 secondes).
- **Tout ce qui se compte par jour est divisé par trois** (`DAYK`, dans `src/jour_patch.py`) : salaires (37, 77 et 133 pièces par jour au lieu de 110, 230 et 400), électricité, minimum du prêt, primes des étoiles, des médailles et de la ponctualité. Les sommes ponctuelles (retenir un employé, prime d’entretien) gardent leur valeur.
- **Mesure sur une heure de jeu** (`tools/mesure_clics.py`, niveau 10, 24 places) : 492 clients, 16 375 pièces de recettes et 10 137 de résultat avec la journée d’une heure ; 495 clients, 17 334 et 11 392 avec trois journées de 20 minutes. L’écart reste dans la marge d’une partie à l’autre.
- Pendant la **mise en place**, l’horloge garde son ancien rythme (une minute passée à préparer vaut un quart d’heure d’horloge) : les délais du bonus de ponctualité ne changent pas.
- Les seuils pensés pour une journée d’une heure suivent : série demandée pour l’étoile de l’élan (0,9 × le nombre de places au lieu de 1,25), succès « Zéro fâché » (25 clients servis au lieu de 80), surmenage de l’équipe (8 clients par employé au lieu de 24), médaille « Réflexes » (un imprévu raté est toujours toléré).
- Ce qui se compte **en jours** ne change pas, et avance donc trois fois plus vite : ancienneté, retraite des anciens, nouveautés des premiers jours (la caisse au jour 2, les imprévus au jour 3, la mise en place au jour 4).
- **Parties en cours** : l’heure qu’il était est gardée (15 h 30 reste 15 h 30), et « Quoi de neuf ? » annonce le changement.
- Nouveau test `tests/t_jour.py` (13 vérifications). Traductions : lot 23 en anglais, lot 20 en espagnol.
- Traductions : les prénoms de l’équipe comptent maintenant comme des noms, ce qui traduit « Au revoir, Rayan », « Louis est parti », « Lina rejoint l’équipe… » pour n’importe quel prénom (seul « Entretien avec Louis » l’était, mot pour mot). Avec des journées plus courtes, ces fenêtres reviennent plus souvent.

### v0.99.32 : moins de clics, « Tout récupérer »
Retours des premiers joueurs : trop de clics dès qu’il y a du monde, et pas de bouton pour tout ramasser d’un coup.
- **La caisse, en difficulté Normale** : un seul toucher encaisse toutes les tables qui attendent. Si le patron n’a pas le temps, le cercle se vide (16 secondes) et l’équipe encaisse à sa place. Plus personne ne part sans payer : on perd seulement le pourboire du patron. En Chef, rien ne change (la caisse au patron seul).
- **Les imprévus** : un seul toucher par imprévu (la flamme en demandait trois, la panne quatre, l’anniversaire deux). En Chef, plusieurs coups comme avant.
- **La mise en place** : toucher une bulle règle toute la tâche, soit 4 gestes le matin au lieu de 14 environ.
- **L’ardoise** : le plat du jour d’hier reste à l’ardoise, sans fenêtre à fermer chaque matin.
- **Les récompenses** : le coffre s’ouvre et les lots défilent tout seuls, un toucher récupère le tout (avant : un toucher par lot, soit 15 pour trois missions et le coffre du jour).
- **« Tout récupérer »** (`src/tout.js`) : missions du jour avec le coffre, « Tout récolter » au potager, ingrédients d’exception, « Tout ouvrir » au calendrier de l’Avent. Le bouton apparaît dès qu’il y a deux choses à prendre, et tout arrive dans une seule fenêtre de récompense.
- **Mesure** (`tools/mesure_clics.py`, partie de niveau 10, 24 places, une journée entière) : 14,7 gestes par minute avant, presque tous obligatoires. Maintenant 2,2 par minute pour qui ne règle que les imprévus, 9 à 11 pour qui touche à tout (caisse, pourboires, clients à rassurer).
- **Un toucher n’est plus perdu quand la fenêtre se redessine sous le doigt.** Le potager se redessine chaque seconde pour ses comptes à rebours : si cela tombait entre l’appui et le relâchement, le bouton pressé n’existait plus et le toucher ne faisait rien. Le jeu retrouve maintenant le bouton redessiné au même endroit et le déclenche, s’il fait bien la même chose.
- « Quoi de neuf ? » l’annonce aux parties en cours ; « Comment jouer » et les descriptions des difficultés sont à jour.
- **Une fenêtre affichée n’est plus remplacée par la suivante.** Fermer une fenêtre appelle la suivante 150 ms plus tard ; si une autre s’était affichée entre-temps, elle était remplacée sans avoir été lue. Le message de la soucoupe pouvait ainsi disparaître et le défi partir tout seul (c’est l’échec du test de la soucoupe sur GitHub depuis la v0.99.29). La suivante attend maintenant la fermeture.
- Traductions : lot 22 en anglais, lot 19 en espagnol, plus des textes que le garde-fou n’avait jamais croisés (fenêtre de passage de niveau, commande livrée, série de médailles d’or).
- **Les tests chargent le jeu par un serveur local** (`http://127.0.0.1`, lancé par `tests/commun.py`), comme sur le web et dans l’appli Android, et plus par `file://`. Avec Chrome 159, une page `file://` qui se recharge ne retrouve pas toujours ce que la précédente venait d’écrire dans `localStorage` : 4 fois sur 30 dans nos mesures, quel que soit le délai avant de recharger, et jamais par http. Le changement de langue et la partie retrouvée sur un nouveau téléphone échouaient donc au hasard.
- Tests : `tests/t_clics.py` (23 vérifications). `tests/t_sauvegarde.py` attend la partie retrouvée au lieu de compter trois secondes (échec possible sur une machine chargée). `tests/t_ovni.py` : pour l’échec du défi, la somme demandée est mise hors de portée, puisque l’équipe encaisse maintenant toute seule.

### v0.99.31 : le personnel ne saute plus
- **Plus aucun saut.** En v0.99.30, un serveur sautait par-dessus un gros meuble de cuisine quand il n’y avait pas de place à côté. C’est retiré.
- **Devant un gros meuble de cuisine** (comptoir, fourneau, évier, frigo, bar…) sans place sur les côtés, il fait le tour, même loin : s’y glisser coûte autant qu’un détour de 39 cases, ce qui n’arrive que s’il n’existe aucun autre chemin.
- **Le long d’un obstacle**, il passe au bord de la case (décalage de 0,47 ; 0,4 contre un mur), face à l’obstacle, plateau au-dessus de la tête, et il se fait mince. Deux obstacles de suite se longent du même côté.
- La recherche de chemin compare maintenant les côtés par lesquels on peut aborder un obstacle et garde le moins cher.
- `tests/t_passage.py` vérifie en plus le grand détour autour d’une rangée de comptoirs et que les pieds restent au sol pendant toute la traversée.
- **Soucoupe volante** : pendant le défi, les autres fenêtres (l’offre de Rosa, un succès…) attendent la fin. Elles cachaient les bulles des photos alors que le chrono tournait.
- **Tests plus solides** : depuis Chrome 159, le stockage de session se perd environ une fois sur trois quand une page `file://` se recharge elle-même. Les tests repéraient leur premier chargement avec lui : la partie de test se réinstallait alors en plein test (soucoupe volante en échec sur GitHub pour les v0.99.29 et v0.99.30). Le repère est maintenant le nom de la fenêtre (`UNE_FOIS`, dans `tests/commun.py`), et la fausse sauvegarde Google du test vit dans `localStorage`. Le test de la soucoupe touche la bulle de photo dans le même geste que son attente, et suit le total gagné plutôt que la caisse.

### v0.99.30 : rien ne bloque plus le personnel
- **Le personnel passe partout** (`src/passage_patch.py`). Avant, seuls les tables, chaises, plantes, fleurs, lampes et poubelles se longeaient ; les objets de déco (tonneaux, piano, chevalet, palmier…) et les meubles de cuisine fermaient le passage.
- **Il contourne quand le détour est court** : longer un obstacle coûte autant que 5 cases de plus. Sinon, il passe quand même.
- **Un quart de case lui suffit** : il longe l’obstacle au bord de la case, du côté où il y a le plus de place. Le passage se voit : il se met de profil, lève son plateau (ou son bac) au-dessus de la tête, serre les bras et ralentit.
- Les clients gardent leurs règles (ils se faufilent seulement entre tables, chaises et plantes), et le chef reste dans sa cuisine.
- Nouveau test `tests/t_passage.py` : longer, contourner, se faufiler entre deux tables, chef en cuisine, table derrière la déco, et une traversée complète (bord de case, pose, plateau, allure).

### v0.99.29 : la langue choisie ne se perd plus
- **Le problème** : dans l’appli Claude, le jeu choisi en anglais repassait en français quand on le rouvrait. Le choix n’était gardé que dans le stockage du navigateur, qui peut y repartir de zéro, et sur le web la langue par défaut était toujours le français, même sur un téléphone en anglais.
- **La langue par défaut suit le téléphone ou le navigateur**, sur le web comme dans l’appli Android : français, espagnol, sinon anglais. Un choix fait dans Réglages → Jeu → Langue passe toujours avant.
- **Le choix est gardé deux fois** : à part, comme avant, et dans la partie elle-même. Il suit donc la sauvegarde en ligne et la partie reprise depuis La Ville. Les choix faits avant cette version sont recopiés dans la partie au premier lancement. L’écran de chargement suit les mêmes règles.
- **Les écrits du décor 3D sont traduits** : pancarte « OUVERT / FERMÉ », ardoises « Plat du jour » (rue, chevalet, mur), « CUISINE », écran des commandes, enseignes des boutiques, affiches, tapis, diplômes, banderole de l’avion. Ils sont dessinés dans des images, que la traduction de la page ne voit pas : ils passent maintenant par `lgW` (`src/langue.js`).
- Un mot dans « Quoi de neuf ? » prévient le joueur dont le jeu change de langue tout seul (traduit en anglais et en espagnol, lot 21).
- Sous un robot de test, le web garde le français par défaut (comme avant) ; `bv_lang_auto` lui fait suivre la langue du navigateur. `tests/t_langues.py` vérifie la langue du navigateur, le choix gardé quand le stockage est vidé, le passage à l’espagnol, l’écran de chargement et les écrits du décor en anglais et en espagnol.

### v0.99.28 : une soucoupe volante devant le bistrot
- **Nouvel événement** (`src/ovni.js`, `src/ovni.css`) : une soucoupe volante descend du ciel et se pose devant le bistrot. Un extraterrestre en sort avec un défi : gagner une somme en 2 minutes, sinon il remonte le temps et la journée recommence depuis le début.
- **Une somme à la taille du bistrot** : les trois quarts de ce que la salle rapporte d’habitude en 2 minutes (mesuré pendant le service), plus la valeur des photos, arrondi à la dizaine (60 pièces au moins). Cela donne environ 70 pièces au début du jeu, 200 en milieu de partie et 800 pour un grand bistrot. Une somme fixe aurait été impossible au début (la salle rapporte alors une quarantaine de pièces en 2 minutes) et trop facile ensuite.
- **Les curieux** : pendant le défi, des passants s’attroupent pour photographier la soucoupe. Toucher leurs bulles rapporte quelques pièces, et les clients arrivent deux fois plus vite. Le chrono attend que le message soit lu, et il tourne en vitesse normale même si le jeu est accéléré.
- **Réussite** : la moitié de la somme en récompense (25 pièces au moins), 30 XP, 3 d’énergie et un succès secret, « Rencontre du troisième type ».
- **Échec** : quand le joueur ouvre le bistrot, une copie de la partie est mise de côté. Si le défi est raté, cette copie remplace la partie et le jeu se recharge : tout ce qui s’est passé depuis l’ouverture est effacé, et la journée recommence (même jour, même caisse). La soucoupe ne revient pas ce jour-là. Sans copie de la journée (mise à jour installée en pleine journée), elle attend le lendemain.
- **Quand ?** Jamais le premier jour, ni deux jours de suite, ni pendant le coup de feu, une visite, la mise en place, le tutoriel ou une fenêtre ouverte. Première visite entre 10 h et 12 h, le premier jour qui commence après la mise à jour, puis environ un jour sur trois, entre 10 h et 19 h. La fenêtre « Quoi de neuf ? » l’annonce aux joueurs déjà installés.
- Traduit en anglais et en espagnol (lot 20). Les bulles des photos ont un nom pour les lecteurs d’écran, et l’écran du retour dans le temps respecte l’option « Animations réduites ».
- Nouveau test `tests/t_ovni.py` : jamais le premier jour, heure de passage, somme demandée, message, chrono, photos, réussite, échec avec la journée qui recommence, textes en anglais et en espagnol. Les autres tests tiennent la soucoupe à l’écart (`bv_ovni_off`), car un défi raté recharge la page.

### v0.99.27 : le serveur ne sert plus de boissons fantômes
- **Corrigé** : sur les téléphones qui jouent le prologue en 3D (le grand bistrot d’autrefois, simulé pour de bon), les commandes de boissons de ce bistrot restaient dans la vraie partie. Juste après la première scène (le café offert à M. Pinson), le serveur les portait une à une à des tables vides : allers-retours sans fin entre le frigo et la salle, bistrot encore fermé. Elles comptaient même dans la mission « Sers 5 boissons ».
- Le prologue efface désormais tout ce qui reste de ce bistrot (boissons, piles d’assiettes, imprévus, passants en route vers la porte), et le serveur repose toute boisson dont le client n’est plus dans la salle.
- Nouveau test `tests/t_prologue.py` : les machines de test ont peu de cœurs, le jeu y choisissait le mode léger (prologue en images), si bien que le prologue en 3D n’était jamais joué. Ce test force la 3D, lit le prologue jusqu’au bout, offre le café à M. Pinson et vérifie que le serveur attend les mains vides.

### v0.99.26 : tests automatiques, accessibilité
- **Tests automatiques dans le dépôt** (`tests/`) : `python3 tests/lancer.py` construit le jeu puis lance 21 tests : démarrage d’une nouvelle partie, prologue en 3D, jeu publié (téléphone et tablette, trois langues), changement de langue, accessibilité, bouton retour d’Android, rappels et photo, sauvegarde Google, fêtes de l’année en trois langues, soucoupe volante, passages du personnel, moins de clics, journée de 20 minutes, menus plus fluides, deux chaises dos à dos, mises à jour automatiques de l’appli, tutoriel, saison 7 jusqu’au bout, partie accélérée, multijoueur et multijoueur sur claude.ai. `--langues` ajoute les deux garde-fous de traduction, `--vite` laisse de côté les tests longs, et un mot (`retour`, `fetes`…) ne lance que les tests qui le contiennent. Les parties de test sont dans `tests/parties/` (sans donnée personnelle). Les tests ouvrent le jeu à une date calme (15 septembre) pour ne pas dépendre de la fête du jour, et attendent que le jeu soit prêt plutôt qu’un temps fixe.
- **Tests sur GitHub** (`.github/workflows/tests.yml`) : à chaque envoi sur `main` qui touche le code, GitHub reconstruit le jeu et lance tous les tests et les deux garde-fous, sur deux machines en parallèle (une demi-heure environ) ; en cas d’échec, les captures d’écran sont jointes à l’exécution.
- **Accessibilité** (`src/acces.css`, `src/acces.js`, contrôlée par `tests/t_acces.py` avec axe-core) : chaque bouton se touche dans un carré d’au moins 48 × 48 px (zone invisible autour des petits boutons, carte de la Ville comprise, quel que soit le zoom) ; petits textes, pastilles et badges assez contrastés (4,5:1 au moins) ; chaque bouton à icône a un nom lu par les lecteurs d’écran (Fermer, Réglages, Pivoter, gestes en salle…), dans la langue du jeu.
- **Couleurs pour daltoniens** (Réglages → Confort) : la patience des clients (bulles, rail des bons, terrasse) va du bleu à l’orange au lieu du vert au rouge. La longueur de l’anneau dit toujours le temps qui reste, et chaque imprévu a son pictogramme.
- **Photo du bistrot** : la légende (« Jour 15 · note 4,1 · 3 456 clients servis ») suit la langue du jeu.

### v0.99.25 : le jeu en espagnol
- **Espagnol** : toute l’interface et toute l’histoire (7 saisons, épilogues, fêtes, mini-jeux, la Ville) existent en espagnol neutre, avec « tú » partout et « mi niño / mi niña » dans la bouche d’Odette. Réglages → Jeu → Langue propose Français, English et Español ; sur Android, le jeu et l’écran de chargement s’ouvrent en espagnol quand le téléphone est en espagnol. Nombres à l’espagnole (51.094 monedas). Le dictionnaire (`src/langue_es.js`, environ 4 300 entrées) est produit par `tools/langue/es/gen_es.py` à partir de `tools/langue/es/cles.json` et des fichiers `es/t*.txt`.
- **Moteur de langue à trois langues** (`src/langue.js`) : règles de phrases propres à chaque langue (commandes des voisins, résumé « Précédemment… », retraite d’un employé, ligue de la Ville, rangs de chef…), pictogramme devant un texte connu, bonus en fin de texte (« Épongé ! +3 »), emblèmes de confrérie, et tous les nombres d’un texte sans lettres (« 5 311 / 20 000 » → 5,311 / 20,000 en anglais).
- **Version anglaise complétée** : un garde-fou plus exigeant a trouvé environ 250 petits textes restés en français dans les deux traductions : boutons du mode déco (Copier, Ranger, Vendre, Tous, Classique…), bulles et petits mots en salle (Merci !, Cuisson parfaite !, Épongé !…), prologue sans 3D, titres de succès secrets, rangs de chef, morceaux de la Ville et anciennes nouveautés. Tous sont traduits.
- **Garde-fou de traduction** (`tools/langue/verif.py [es]`) : il vérifie aussi les mots seuls, les exclamations et les accords (`${n>1?'s':''}` donne le singulier et le pluriel), et une 6e passe joue quelques journées en accéléré en relevant tout ce qui passe à l’écran, répliques des scènes comprises (`VERIF_PARTIE`, 90 s par défaut). Les exceptions voulues (prénoms, enseignes peintes dans le décor, noms techniques) sont listées dans `tools/langue/ignore.txt`.
- **Français** : « +1 point face au Belmont » au singulier.
- **Play Store** : fiche espagnole (`store/fiche-es.md`, pour es-ES et es-419), captures téléphone et tablettes, bannière ; captures anglaises du mode déco et des succès refaites avec les textes corrigés.

### v0.99.24 : version tablette
- **Grands écrans** (tablettes en paysage, grandes tablettes, pliables ouverts, Chromebook ; à partir de 900 × 500) : fenêtres plus larges avec trois plats par rangée, catalogue du mode déco élargi, boîte de dialogue limitée en largeur et centrée, journal des dialogues centré. Les mini-jeux grandissent d’un quart sur les écrans d’au moins 700 × 700. Rien ne change sur téléphone (`src/tablette.css`).
- **Orientation (Android)** : portrait sur téléphone, où le paysage est trop serré ; sur tablette, pliable ouvert ou Chromebook, l’écran tourne librement. Le blocage en portrait des workflows est remplacé par un réglage dans `MainActivity` (`tools/android_finish.py`), qui suit aussi un pliable qu’on ouvre ou qu’on referme. Sur Android 16 et plus, les grands écrans ignorent de toute façon les blocages d’orientation.
- **La Ville** : sur grand écran, la carte remplit toute la fenêtre (elle se calait sur une largeur de téléphone) et suit la rotation de l’écran.
- **Bulles** : quand un client a une demande spéciale (anniversaire, allergie, changement d’avis…), sa bulle de parole se décale à droite de l’icône au lieu de passer dessous. Le bouton des succès disparaît aussi en mode déco, comme les autres boutons de côté.
- **Captures Play Store pour tablettes**, en français et en anglais : 6 captures 1920 × 1080 en paysage pour les tablettes 7 pouces (`store/captures-tablette-7/`) et 10 pouces (`store/captures-tablette-10/`), et leurs versions `-en`. Fiches, guide et document de la fiche à jour.

### v0.99.23 : sauvegarde automatique, fêtes de toute l’année
- **La partie suit le joueur d’un téléphone à l’autre.** Sur Android, elle est aussi copiée dans les réglages de l’appli (`@capacitor/preferences`), que la sauvegarde Google du téléphone emporte (`allowBackup`). Sur un nouveau téléphone (même compte Google, sauvegarde activée), le jeu la retrouve tout seul au premier lancement et le dit. « Nouvelle partie » efface aussi cette copie. Réglages → Partie l’explique, et la politique de confidentialité le précise (l’éditeur n’y a pas accès).
- **Cinq nouvelles fêtes**, en plus de Noël, de la galette et de la Chandeleur : la Saint-Valentin (10-16 février), Pâques (la semaine de Pâques, date calculée chaque année), la fête de la musique (18-24 juin), le 14 juillet (10-16 juillet) et Halloween (25 octobre-1er novembre). Chacune a son annonce d’Odette, son plat de saison (cœur coulant, nid de Pâques, hot-dog de la fête, coupe tricolore, soupe de potiron), ses bulles à attraper en salle (cœurs, œufs cachés, notes, étincelles du feu d’artifice le soir, bonbons) et une déco murale à gagner.
- Un bouton de fête à gauche de l’écran pendant la fête, un succès « Toute l’année » (décos de fête gagnées) et, dans Réglages → Jeu → Fêtes de l’année, un aperçu de chaque fête.
- Tout est traduit en anglais. Le garde-fou de traduction rejoue maintenant chaque fête et Noël en aperçu : il a repéré les étiquettes du bouton de fête (« Rois », « Crêpes ») et la date de l’aperçu, restées en français depuis la v0.99.19.
- « Quoi de neuf ? » présente les fêtes (et, sur Android, la copie de la partie) aux joueurs qui mettent à jour.
- Petit correctif : quand le car de touristes repart sans qu’aucun n’ait mangé, le message ne parle plus de « 0 pourboires doublés ».
- Fiches Play Store (français et anglais) : la ligne des fêtes mentionne toute l’année.

### v0.99.22 : saison 7, « La carte postale de Bretagne »
- **Six nouveaux chapitres** après « La Saint-Jean du Cabanon ». Annick, chez qui Odette a passé l’été 1973 à Douarnenez, trouve sa crêpière trop grande depuis qu’elle est seule ; sa petite-fille Maëlle monte à Paris avec le billig (trente kilos de fonte). Au programme : le blé noir, le tour de main, Belmont qui ouvre une crêperie à la truffe, et un fest-noz dans la rue.
- Deux nouveaux personnages (Annick, Maëlle) avec leurs portraits, trois choix qui changent l’épilogue (`carte`, `farine`, `billig`), six pages du carnet (galette complète, caramel au beurre salé, kouign-amann, far breton, crêpe beurre-sucre, la page d’Annick) et six souvenirs pour le vaisselier, rangés en quinconce sur le plateau.
- L’histoire compte désormais **7 saisons et 46 chapitres** ; l’écran de fin propose l’épilogue de Bretagne. Tout est traduit en anglais (le garde-fou passe), y compris le télégramme de la saison 6, qui était passé à travers.

### v0.99.21 : Noël vérifié, images anglaises, garde-fou de traduction
- **Noël** (dès le 1er décembre) vérifié en français et en anglais : l’annonce d’Odette, le calendrier de l’Avent, les cases, les récompenses, la neige et les bonnets. En français, « Case du 1er décembre » (et non « 1 décembre »).
- En anglais, les rappels du téléphone et le texte de partage de la photo sont traduits eux aussi, ainsi que les derniers textes repérés (fêtes, terrasse, Ville et confréries, mini-jeux, mode déco, équipe, anciennes nouveautés).
- **Images Play Store en anglais** : 6 captures (`store/captures-en/`) et la bannière (`store/banniere-en-1024x500.png`).
- **Garde-fou de traduction** : `python3 tools/langue/verif.py` vérifie que chaque texte du jeu (code assemblé, fenêtres, histoire) a sa traduction anglaise, et échoue s’il en manque une. À lancer avant chaque version.

### v0.99.20 : l’appli parle la langue du téléphone
- Sur Android, tant que le joueur n’a rien choisi, le jeu s’ouvre dans la langue du téléphone : français si le téléphone est en français, anglais sinon. Le choix fait dans Réglages → Jeu → Langue reste prioritaire. La version web garde le français par défaut.

### v0.99.19 : l’histoire en anglais, la version anglaise est complète
- **Les six saisons et les 40 chapitres** sont traduits, avec les choix, les épilogues, les visites des voisins, les pages du carnet, les souvenirs, le prologue, le Belmont, les fêtes, le quiz et les derniers messages rares. Les répliques s’écrivent directement en anglais ; {{prénom}} et les accords (il/elle) suivent le joueur.
- Réglages → Jeu → Langue : **Français / English** (fin du « bêta »). Les nombres s’écrivent à l’anglaise, et l’onglet « Partie » devient « Progress » pour ne pas doublonner avec « Game ».
- La fiche Play Store en anglais (`store/fiche-en.md`) peut maintenant être ajoutée dans la Play Console.
- Outils : `tools/langue/` contient les textes source, les traductions (fichiers `t*.txt`) et les scripts qui vérifient qu’il ne manque rien (0 réplique de l’histoire sans traduction).

### v0.99.18 : l’interface en anglais
- En **English (bêta)**, toute l’interface est traduite : les fenêtres (menu, boutique et ses quelque 400 meubles, sols et murs, équipe, comptes, succès, habitués, jardin, ville, réglages), les annonces du service, les bulles des clients, les médailles, le bilan du soir, les commandes des voisins et les conseils d’Odette. Les nombres s’écrivent à l’anglaise (2,210 ; 4.3).
- La traduction suit les textes qui se composent en jeu : « Loves: Homemade burger (not on the menu) », « Lucien loved it: +3 coins, +2 Flour », « Chapter 9/40 · The petition »… Les répliques déjà traduites s’écrivent directement en anglais dans les scènes.
- Reste en français : les dialogues de l’histoire (les scènes de l’histoire l’indiquent). C’est la prochaine étape.

### v0.99.17 : la langue, première étape de la version anglaise
- **Réglages → Jeu → Langue** : Français ou English (bêta). En anglais, les textes du jeu sont traduits à la volée : la barre du bas, les boutons de côté, l’horloge, le menu Plus, les titres des fenêtres et des réglages, le tutoriel, tous les conseils d’Odette, les annonces les plus fréquentes et les nouveautés des dernières versions (avis, photo, rappels, fêtes, terrasse, météo).
- L’histoire et une partie des textes restent en français pour l’instant ; le jeu le dit une fois, en anglais. La traduction continue dans les prochaines versions.
- **La fiche du Play Store en anglais** est prête (`store/fiche-en.md`), à ajouter dans la Play Console une fois la traduction terminée.

### v0.99.16 : la météo du jour et la terrasse
- **La météo du jour** (un petit badge à gauche de l’horloge) : soleil, nuages ou pluie, tirés selon la saison réelle (plus de soleil l’été, plus de pluie l’hiver).
  - soleil : pas d’averse, les boissons fraîches et la coupe glacée partent vite ;
  - nuages : une averse de temps en temps ;
  - pluie : les passants se réfugient chez toi (+12 % de clients) et prennent volontiers la soupe, le ramen ou le curry. L’annonce d’averse ne revient plus toutes les minutes.
- **La terrasse** (dans Plus, à partir du niveau 4) : 2 tables sur le trottoir devant la façade, puis 3 et 4 (1 500, 2 500 et 4 000 pièces ; il faut une façade assez large). Ouverte de 10 h à 21 h quand il ne pleut pas. Les passants s’assoient et commandent une boisson : l’équipe les sert d’elle-même, ou tu touches leur bulle pour servir tout de suite (pourboire plus gros). Ils paient en partant ; s’ils attendent trop, ils s’en vont. Les passants du trottoir marchent un peu plus loin du mur pour laisser la place aux tables.
- Les clients de la terrasse rapportent des pièces et comptent dans les boissons servies, mais pas dans les objectifs « clients servis » : ceux-là restent ceux de la salle.

### v0.99.15 : saison 6, « Le télégramme de Marseille »
- **Six chapitres** après « Le train de Lyon » : un télégramme arrive de Marseille. Nine, qui avait recueilli Odette en 1971 dans son Cabanon du vallon des Pêcheurs, va fermer, et la bouillabaisse avec elle. Son petit-neveu Kader monte à Paris par le train de nuit, la marmite sur les genoux. Le Capitaine Yann s’en mêle, Victor Belmont veut racheter le nom du Cabanon, et tout se termine par une Saint-Jean entre Paris et Marseille.
- Trois choix (le télégramme, le poisson, l’appel), deux nouveaux personnages (Nine et Kader, avec leurs portraits), six pages marseillaises pour le carnet (la rouille, la soupe de poissons, la panisse, la bouillabaisse de Nine, les navettes, la page de Nine) et six souvenirs de plus (40 en tout ; la sixième rangée se pose devant, sur le plateau du vaisselier).
- Un épilogue propre à la saison, et une carte postale de Bretagne pour la suite. L’histoire compte maintenant 6 saisons et 40 chapitres (fiche du Play Store mise à jour).

### v0.99.14 : la galette des rois et la Chandeleur
- **La galette des rois** (du 2 au 31 janvier) : la galette au menu, et une part sur cinq environ cache la fève (jamais plus de cinq galettes sans). Le client devient roi du jour, couronne dorée sur la tête, et laisse un beau pourboire. Douze fèves à collectionner (la couronne, le croissant, la tour Eiffel, le chat du quartier… et Mamie Odette) ; la collection complète offre la vitrine des fèves, une déco murale.
- **La Chandeleur** (du 1er au 9 février) : les crêpes font fureur. « Fais sauter la crêpe » : trois essais par jour, des pièces quand elle retombe dans la poêle, et la poêle d’or (déco murale) après cinq crêpes réussies.
- En saison, les clients commandent beaucoup la galette ou les crêpes. Un bouton doré, à gauche, ouvre la fête. Deux succès de plus : « Vive le roi ! » et « Crêpes qui sautent ».
- **Aperçu** : Réglages → Jeu → Fêtes d’hiver, « Voir la galette » ou « Voir la Chandeleur ». Le jeu fait comme si on y était, et un bouton ramène à la date du jour.

### v0.99.13 : rappels sur le téléphone, photo du bistrot
- **Rappels** (appli Android, au choix) : Odette prévient quand le potager est prêt, quand une case du calendrier de l’Avent attend, ou si le bistrot s’ennuie du joueur (1 jour, puis 3 jours sans venir). Au plus un rappel par jour, entre 10 h et 20 h, programmés en quittant l’appli et effacés au retour. La question est posée une fois, au jour 3 ; on change d’avis dans Réglages → Jeu. Pas d’alarme exacte : Android n’a rien à demander de plus.
- **Photo du bistrot** (dans Plus) : la vue du moment devient une carte postale (nom du bistrot, jour, note, clients servis), à partager ou enregistrer. Dans l’appli, elle passe par la feuille de partage d’Android.
- Modules Capacitor ajoutés : notifications locales, partage, fichiers. La page de confidentialité décrit les rappels et la photo.

### v0.99.12 : premières pièces plus vite, qualité automatique, avis des testeurs
- **Le premier client** : dans une nouvelle partie, les deux premiers clients arrivent à deux pas de la porte, choisissent, mangent et paient plus vite, et la cuisine se dépêche. Les premières pièces tombent en 45 secondes environ après l’ouverture, au lieu d’une minute 45.
- **Qualité automatique** : si le téléphone peine (moins de 22 images par seconde, deux fois de suite), le jeu allège petit à petit : ombres douces, effets, personnages détaillés, résolution, puis mode léger au lancement suivant. Un seul message prévient. Dès que le joueur règle l’image lui-même, le jeu n’y touche plus.
- **Ton avis** (dans Plus, et Réglages → Partie) : écrire sur GitHub, laisser un avis sur le Play Store (dans l’appli), ou copier un rapport (version, téléphone, dernières erreurs) à coller dans un message. Le journal des erreurs reste sur l’appareil : rien n’est envoyé sans le joueur, et la page de confidentialité le dit.
- **Recruter les testeurs** : un message prêt à envoyer dans `store/LISEZ-MOI.md`.

### v0.99.11 : finitions Android, des débuts plus courts
- **Le bouton retour du téléphone** ferme ce qui est ouvert : fenêtre, coffre, menu des mini-jeux, mode déco, mode « Regarder », visite, conseil d’Odette. S’il n’y a rien à fermer : « Appuie encore sur retour pour quitter le jeu », et la partie est sauvegardée avant de quitter.
- **Quitter l’appli** (ou changer d’onglet) sauvegarde tout de suite et met le son en pause ; il reprend au retour.
- **L’écran de démarrage** est aux couleurs du jeu (fond sombre et icône) au lieu du logo de Capacitor. Les vibrations marchent dans l’appli (il manquait l’autorisation), et la taille de police du téléphone ne déforme plus l’interface : le jeu a son propre réglage de taille du texte.
- **Les premières minutes** :
  - une nouvelle partie ne reçoit plus les annonces « Du nouveau au bistrot » ni « Tes succès sont arrivés », faites pour les joueurs qui reviennent (elles se superposaient au tutoriel) ;
  - le chapitre 1 et le registre passent avant le tour, et le tour passe de 18 bulles à 5 : on joue dès la fin ;
  - le reste arrive en conseils d’Odette, un à la fois, au moment où ça sert : les pièces au premier client payé, puis la vitesse, la note, l’heure, le coup de feu à midi, le niveau 2, le menu, l’équipe, la déco, et le lendemain les mini-jeux et le quartier ;
  - avant de pouvoir jouer : environ 3 minutes de lecture au lieu de 6, et deux fois moins de touchers (prologue compris, qu’on peut toujours passer) ;
  - à Noël, un nouveau joueur sert ses cinq premiers clients avant l’annonce de la fête ;
  - « Revoir le tour » (dans Plus) montre toujours le tour complet. Les parties en cours ne changent pas.

### v0.99.10 : la lettre de Lyon (saison 5), en route vers le Play Store
- **Saison 5, « La lettre de Lyon »** : six chapitres après « Le grand dimanche ». Une enveloppe postée de Lyon, une écriture qu’Odette n’a pas vue depuis cinquante ans… Jeanne Morel, son amie de jeunesse, descend du train avec son petit-fils Mathis et prend possession de la cuisine. Odette raconte enfin ce qui s’est passé la veille du grand concours de 1971, Jeanne exige sa revanche des bouchons, et un télégramme de Marseille annonce la suite.
- Trois choix (la lettre, les quenelles, le pardon), deux nouveaux personnages, six pages lyonnaises pour le carnet (cervelle de canut, salade lyonnaise, quenelles, saucisson brioché, tarte aux pralines, la page de Jeanne) et six souvenirs de plus sur l’étagère (34 en tout).
- **Préparation du Play Store** :
  - identifiant définitif `com.fargati.chezodette`. L’APK de test s’installe donc comme une nouvelle application : pour garder sa partie, copier le code de sauvegarde de l’ancienne (Réglages → Partie) et le coller dans la nouvelle ;
  - Capacitor 8 : le jeu vise Android 16 (API 36), comme l’exige Google, et s’installe dès Android 7 ;
  - workflow « Clé d’envoi Play Store (une seule fois) » : crée la vraie clé de signature, chiffrée avec un mot de passe que seul le propriétaire connaît (secret GitHub `ANDROID_KEYSTORE_PASSWORD`). La clé de test reste réservée à l’APK de test ;
  - workflow « AAB Play Store » : fabrique le fichier .aab signé à envoyer à Google ;
  - dossier `store/` : textes de la fiche, icône, bannière, six captures et le guide pas à pas `store/LISEZ-MOI.md` ;
  - page de confidentialité `privacy.html` : le jeu ne collecte aucune donnée.

### v0.99.9 : Noël chez Odette
- **Du 1er décembre au 6 janvier**, le bistrot se met à l’heure de Noël, tout seul, selon la date du téléphone. Odette ouvre la saison avec un petit mot.
- **Le calendrier de l’Avent** (bouton rouge « Noël » à gauche, et dans « Plus ») : une case par jour jusqu’au 24, chacune ouverte dans un coffre à récompenses. Pièces (selon ton niveau), énergie, ingrédients, et cinq décos de Noël introuvables le reste de l’année : la couronne (le 6), la guirlande lumineuse (le 12), le tapis de Noël (le 18), les chaussettes (le 20) et le sapin décoré avec ses cadeaux (le 24). Les cases oubliées s’ouvrent encore jusqu’au 6 janvier, et les décos restent à toi pour toujours.
- **La carte de fête** : la bûche de Noël (dessert, ajoutée au menu s’il reste une place) et le chocolat chaud (au frigo à boissons, les enfants aussi y ont droit, et il part beaucoup).
- **La neige** : le quartier se couvre de blanc (sol, herbes, buissons, arbres) et des flocons tombent dehors (jamais dans la salle).
- **Les bonnets rouges** : ton équipe et un bon tiers des clients sortent le bonnet de Père Noël.
- Un succès saisonnier : « Calendrier de l’Avent ».
- Aperçu : en novembre, Réglages → Noël → « Fêter Noël en avance ». L’aperçu s’arrête tout seul le 1er décembre, quand la vraie fête commence.

### v0.99.8 : la file devant la porte, les demandes spéciales
- **La file du matin** : pendant la mise en place, des clients arrivent et font la queue sur le trottoir, porte fermée. Ils s’impatientent (sablier au-dessus de la tête), et repartent fâchés si on traîne. Ceux qui ont tenu bon entrent dès l’ouverture, un peu soulagés. La barre de mise en place montre combien attendent dehors (en rouge quand quelqu’un perd patience), et le bilan du soir dit combien sont entrés et combien sont repartis. Le temps s’arrête pour eux quand on décore ou qu’on lit un menu.
- **Trois demandes spéciales** rejoignent les imprévus pendant le service :
  - *Allergie* (bulle turquoise) : un client prévient qu’il est allergique. Un toucher pour prévenir la cuisine avant que son plat arrive ; sinon il ne peut pas le manger et part fâché.
  - *Changement de commande* (bulle bleue) : un client change d’avis. Un toucher avant que le plat soit prêt, et la cuisine recommence avec le nouveau ; sinon il aura l’ancien, en ronchonnant.
  - *Anniversaire* (bulle rose) : une tablée fête un anniversaire. Deux touchers pour apporter un gâteau à bougie sur la table : pourboire, réputation, confettis. L’oublier ne coûte rien, à part un peu de bonne humeur.
- **Les premiers jours s’étalent** : la caisse arrive au jour 2, les imprévus, les heures de pointe et les médailles au jour 3, la mise en place au jour 4. Odette présente chaque nouveauté le jour où elle arrive. Les parties déjà avancées ne changent pas.
- Deux nouveaux succès : « Joyeux anniversaire » et « Bonne mémoire » (allergies signalées).

### v0.99.7 : la mise en place
- **Le bistrot ne s’ouvre plus tout seul.** À partir du jour 2, chaque matin commence porte fermée : tant que la mise en place n’est pas faite, la pancarte refuse de s’ouvrir (elle dit ce qu’il reste et la caméra file vers la tâche la plus proche). Si on ne fait rien, on n’ouvre pas.
- **Neuf tâches, tirées au sort chaque jour** : descendre les chaises (elles dorment à l’envers sur les tables et redescendent d’un toucher), ranger la livraison (cagettes de légumes près de l’entrée), balayer la salle (tas de poussière et de miettes), allumer les fourneaux, éplucher les légumes, remplir le frigo, arroser les plantes, faire les vitres, préparer la caisse. Certaines demandent plusieurs touchers.
- **Selon la difficulté** : 3 types de tâches en Détente (6 à 8 endroits), 4 en Normale (10 à 14), 5 en Chef (13 à 21).
- Des bulles crème apparaissent au-dessus de chaque tâche, avec une flèche au bord de l’écran pour celles qui sont hors champ (une seule par type de tâche). En haut, une petite barre fait la liste : chaque pastille montre où on en est, et la toucher emmène la caméra vers la suivante. Quand tout est fait, la barre et la pancarte deviennent vertes : « Ouvrir ! ».
- **L’horloge tourne pendant la mise en place** (pas pendant qu’on décore ou qu’on lit un menu) : plus on traîne, plus on ouvre tard. À 9 h, un message prévient que les clients du matin passent leur chemin ; à 11 h, l’horloge s’arrête et attend, pour ne jamais perdre toute la journée.
- **Bonus de ponctualité**, compté en vraies secondes (en pause dès qu’une fenêtre est ouverte) : tout fini en moins de 90 s (Détente), 60 s (Normale) ou 45 s (Chef), c’est un bonus de pièces qui grandit avec le niveau, plus 3 d’énergie ; jusqu’au double de ce temps, un demi-bonus.
- La première fois, Odette explique la mise en place. Le bilan du soir donne l’heure d’ouverture et le bonus. Deux nouveaux succès (« Mise en place », « Pile à l’heure ») et un nouveau secret.
- Le bouton du bilan devient « Commencer le jour N ». La présentation des imprévus attend maintenant l’ouverture, pour ne pas s’ajouter aux fenêtres du matin.
- Mesuré en simulation : un joueur moyen ouvre vers 8 h 06–8 h 08 (25 secondes de mise en place), un joueur lent vers 8 h 10–8 h 13 ; le reste de la journée ne change pas.

### v0.99.6 : les voisins paient leur addition
- **Corrigé** : depuis la v0.99.4 (le joueur tient la caisse), les voisins et les invités des chapitres n’avaient pas de bulle d’addition. Ils restaient assis trois minutes, repartaient sans payer, et revenaient sans cesse : le serveur les accueillait et leur resservait à boire en boucle. Les chapitres « La table de Monsieur Albert », « La première échéance », « La critique » et « La veille » ne pouvaient plus se terminer en difficulté normale ou chef, et l’amitié des voisins n’avançait plus.
- Les voisins ont maintenant leur bulle verte comme les autres clients (encaisser vite donne le pourboire). Si personne ne les encaisse à temps, ils laissent l’argent sur la table et repartent contents : un voisin ne part jamais sans payer.
- Vérifié sur les quatre chapitres à invité : chaque étape se termine, l’invité ne revient plus en boucle.

### v0.99.5 : les succès
- **40 succès à quatre paliers** (bronze, argent, or, diamant), rangés en cinq familles : Service, Imprévus, Cuisine, Déco, Quartier. Exemples : clients servis, tables encaissées, encaissements rapides, séries de gestes, feux éteints, pannes réparées, médailles d’or (et d’affilée), plats maîtrisés, recettes au niveau 10, sols et murs achetés, tapis posés, note maximale, habitués conquis, chapitres de l’histoire, journées terminées.
- **12 succès secrets**, cachés derrière un indice : éteindre un feu en moins d’une seconde, rattraper un resquilleur au ras de la porte, encaisser 6 tables en 10 secondes, régler 6 imprévus en 30 secondes, une journée sans un seul client fâché, quatre médailles d’or le même jour, la salle comble…
- **Le moment du déblocage** : une bannière tombe du haut de l’écran avec le badge qui tourne, des rayons, des confettis et une petite fanfare (plus grande pour l’or, le diamant et les secrets). Quand il ne manque presque rien (90 %), un petit « Presque ! » montre ce qu’il reste.
- **Récupérer** : chaque palier se récupère d’un toucher dans le panneau Succès (bouton doré sur le côté, avec le nombre de récompenses en attente, et dans « Plus »). Les pièces s’envolent vers le compteur ; « Tout récupérer » les enchaîne en cascade. Bronze 60 pièces, argent 150, or 400, diamant 1 000, secret 300, plus de l’expérience.
- **Le rang de chef** : chaque palier rapporte des points (5, 10, 20, 40 ; 25 pour un secret). Dix rangs, de Commis à Immortel. Chaque nouveau rang ouvre un coffre (pièces, expérience, 10 d’énergie) et une **déco exclusive** introuvable autrement : diplôme d’apprenti, tapis d’honneur, toque dorée, extincteur d’or, plaque des trois étoiles, tapis étoilé d’or, néon « Légende », coupe de Paris, tapis de diamant. Elles apparaissent verrouillées dans l’atelier pour donner envie.
- En ville, le rang de chef s’affiche sur la fiche des autres joueurs et dans le bandeau de visite.
- Les parties en cours reçoivent d’un coup tous les paliers déjà mérités, à récupérer.
- Rythme mesuré en simulation (6 jours) : environ 7 paliers le premier jour, 10 à 13 les deux jours suivants, puis 4 à 7 par jour ; le rang 4 (Sous-chef) vers le cinquième jour pour un joueur attentif. Les récompenses ajoutent environ 10 à 20 % aux recettes d’un joueur actif après les premiers jours.

Code : `src/succes.js` (succès, secrets, rangs, bannière, panneau, décos exclusives), `src/succes_patch.py` (branchements).

### v0.99.4 : la caisse, c’est toi
- **Le joueur tient la caisse** (difficultés normale et chef) : l’équipe n’encaisse plus et les clients ne paient plus tout seuls. Quand une table veut payer, une bulle verte apparaît avec un cercle qui se vide ; sans toi, la table part sans payer et fâchée. Encaisser vite (cercle encore à moitié plein) rapporte un pourboire de 25 % du repas, sinon 10 %.
- **La réputation** : chaque client parti fâché ou sans payer, chaque imprévu raté fait baisser la note (jusqu’à −1,5 ★), donc l’affluence et la patience des clients. Elle remonte d’elle-même quand le service est bien tenu, et une médaille d’or en efface une partie. Elle apparaît dans le détail de la note.
- **Les heures de pointe** : de 12 h à 13 h 30 et de 19 h 30 à 21 h, les clients arrivent en masse (+45 %, +60 % en chef) et les imprévus se rapprochent. La pastille du jour affiche « Affluence ».
- **Plus serré partout** : imprévus deux fois plus fréquents (toutes les 25 à 50 secondes en normale, 20 à 40 en chef), jusqu’à 3 ou 4 en même temps, cercles plus courts (feu 4,5 à 7 s, réclamation 6 à 10 s, panne 25 à 32 s), resquilleurs plus rapides, clients 20 à 70 % moins patients en normale (45 à 90 % en chef).
- Une piqûre de rappel d’Odette explique la caisse, la réputation et les heures de pointe aux joueurs qui ont déjà vu la v0.99.3.
- Équilibrage (simulation de 6 jours, du niveau 3 au niveau 7) : sans rien toucher, le bistrot ne gagne plus rien et la note tombe sous 1,5 ★ ; un joueur moyen gagne environ deux fois moins qu’avant avec une note autour de 2,5 ★ ; un joueur très attentif (300 à 400 gestes par jour) gagne environ 20 % de moins qu’avant et décroche l’or presque à chaque service.

### v0.99.3 : la salle a besoin de toi
- **Les imprévus** : le service ne tourne plus tout seul. Une poêle qui flambe (trois coups pour l’éteindre, sinon le plat brûle et la fumée agace la salle), une machine en panne (quatre coups de clé, sinon le dépanneur passe et c’est cher), une flaque (un serveur qui glisse casse l’assiette, un client qui glisse râle), un client qui se plaint (sans excuses, il part fâché sans payer), un resquilleur qui file vers la porte. Chaque imprévu a sa bulle et son cercle qui se vide ; une flèche au bord de l’écran montre ceux qu’on ne voit pas, et la toucher y emmène la caméra.
- **Les clients pressés** : badge doré, patience courte. Placés, servis et encaissés vite (coups de main), ils paient presque le double.
- **La médaille du service** : à la fin du petit-déjeuner, du midi, de l’après-midi et de la soirée, une médaille de bronze, d’argent ou d’or selon trois critères : personne de fâché, 80 % des imprévus réglés, clients ravis à 75 %. Elle rapporte des pièces et de l’expérience. Le bilan du soir compte les imprévus réglés et les médailles.
- **La pression monte avec le bistrot** : flaques et réclamations au niveau 2, feux et clients pressés au niveau 3, pannes au niveau 4, resquilleurs au niveau 5. Plus le niveau grimpe, plus les imprévus sont fréquents et plus les clients sont impatients et nombreux.
- Chaque imprévu réglé rend 1 d’énergie et compte comme un petit geste ; la note qui baisse se met à trembler ; deux nouvelles missions du jour (régler des imprévus, décrocher l’or) ; la bulle « cuisson parfaite » change d’icône pour ne pas ressembler à un feu.
- **Réglages → Jeu → Difficulté** : Détente (le service d’avant, sans imprévus), Normale (par défaut), Chef (tout dès le début, plus souvent, clients moins patients, médailles +50 %).
- Équilibrage (simulation de 6 jours) : un joueur qui règle 9 imprévus sur 10 gagne environ 20 % de plus qu’avant ; un joueur qui ne touche à rien gagne environ 5 % de moins, perd 3 à 40 clients fâchés par jour au lieu de 0 à 4, et ne décroche jamais l’or.

Limites : les imprévus n’existent pas pendant le tutoriel du premier jour ; ils se mettent en pause quand un menu est ouvert ou en mode « Regarder » ; en vitesse ×2 ou ×3, ils arrivent deux ou trois fois plus souvent. Essayé sur navigateur en taille téléphone, pas sur un vrai téléphone.

Code : `src/imprevus.js` (imprévus, clients pressés, médailles, bulles et flèches), `src/imprevus_patch.py` (branchements dans la boucle du jeu, réglages, bilan, missions).

### v0.99.2 : murs et sols
- **40 nouveaux sols** (53 en tout), avec de vrais motifs et un léger relief : bâtons rompus, point de Hongrie, chevrons, parquet tressé, parquet Versailles, pont de bateau, bambou, tomettes hexagonales, cabochons, damier en diagonale, mosaïques, terrazzo, marbres, carreaux de ciment, écailles, moquettes, tatami, tôle larmée, dalles de pierre, pavés, gazon, sable fin.
- **51 nouveaux murs** (64 en tout) : dix teintes unies, pois, vichy, arlequin, carrelage métro, briques, lambris, bardage, rondins, pierre apparente, tôle ondulée, boiseries, damas, fleurs, jungle, vagues japonaises, cerisier, bambous, Art déco, zellige, tartan, cannage, velours capitonné, mur ardoise, et six fresques panoramiques (sommets, Paris, le large, zen, campagne, ciel). Le soubassement a lui aussi ses motifs (panneaux, métro, planches, damier).
- **111 nouveaux objets muraux** (151 en tout) : 30 tableaux et affiches, 6 fenêtres (hublot, shoji, verrière d’atelier, fenêtre fleurie, fenêtre palace, store rayé), appliques, lanternes et lampions, cinq néons et des lettres lumineuses, horloges, miroirs, étagères garnies, plantes et mur végétal, et des objets par style (bord de mer, diner, chalet, industriel, japonais, palace, guinguette).
- **Les tapis, une nouveauté** : 22 modèles de 1×1 à 4×3 cases (paillasson, jute, kilim, persans, berbère, patchwork, marin, tatami, jardin de sable, peau de vache, nappe de pique-nique, marelle…). Ils se déroulent sous les meubles, ne gênent personne, se tournent d’un toucher, et comptent dans la note de déco. 14 tapis au plus par salle ; la gomme en rend la moitié du prix.
- **L’atelier déco rangé** : l’onglet Sols a trois modes (toute la salle, carreau par carreau, tapis) ; l’onglet Murs a trois rayons (papiers peints, fenêtres et enseignes, déco murale). Le filtre par style s’applique partout, et chaque vignette montre le vrai motif.
- Les huit restaurants témoins reçoivent chacun un tapis et six objets muraux de leur style. En ville, les visiteurs voient les tapis des autres joueurs.
- Corrigé au passage : le « + » ne se propose plus sur les deux pans de mur que l’enseigne recouvre ; une cuisine qu’on agrandit reprend (et rembourse) les tapis qu’elle recouvre.

Limites : un objet par pan de mur ; les objets muraux n’entrent pas dans la note (les sols, les murs et les tapis, si) ; les tapis ne se rangent pas dans la réserve ; essayé sur navigateur de bureau en taille téléphone, pas sur un vrai téléphone.

Code : `src/deco3_sols.js`, `src/deco3_murs.js`, `src/deco3_objets.js`, `src/deco3_tapis.js` (contenu), `src/deco3_patch.py` (atelier, annulation, restaurants témoins, note).

### v0.99.1 : l'histoire sans attente
- La règle « un chapitre par jour » disparaît : dès qu'un chapitre est terminé, le suivant s'ouvre. Seuls ses objectifs en fixent le rythme.
- Après la fenêtre « Chapitre terminé », l'ouverture du chapitre suivant arrive d'elle-même ; le panneau Histoire propose aussi un bouton « Commencer le chapitre ».
- Dans la liste « Aujourd'hui », terminer un chapitre coche toujours la ligne Histoire pour la journée, mais elle reste ouverte et affiche l'objectif suivant.

Code : `src/story3_patch.py`.

### Nouveautés v0.99 : La Ville (multijoueur)
- **Une ville partagée** : une carte de six quartiers (Le Vieux-Port, Les Halles, La Gare, La Butte, Les Jardins, Le Belvédère), 120 emplacements. Chaque joueur y installe son bistrot ; on se promène sur la carte (glisser, pincer), on ouvre la fiche de n'importe quel bistrot.
- **Visiter les autres** : un vrai tour dans le bistrot d'un autre joueur, avec son aménagement, puis retour chez soi sans rien perdre. Cinq coups de cœur à donner par jour.
- **Les confréries** : en fonder une (500 pièces, nom, sigle, emblème, couleur) ou en rejoindre une, tableau de messages, demande de coup de main et entraide (énergie pour l'un, pièces et points pour l'autre), objectif de la semaine à quatre paliers, exclusion par le fondateur.
- **Classements de la semaine** : bistrots et confréries, quatre ligues (Diamant, Or, Argent, Bronze), récompense à réclamer la semaine suivante. Chaque client servi vaut un point.
- **La guerre des quartiers** : la confrérie qui marque le plus de points dans un quartier le tient la semaine suivante ; ses membres installés là touchent 5 % de pourboires en plus.
- **Jouable seul** : sans connexion, la ville est peuplée de 36 voisins et de 3 confréries du jeu, clairement signalés comme tels.
- **Trois connexions, un seul code** (`src/net.js`) :
  - la page publiée sur claude.ai utilise sa base de données partagée (le propriétaire de la page et les personnes qu'il y invite en écriture jouent ensemble ; un simple visiteur regarde) ;
  - la version web libre et l'application Android se branchent sur le serveur du dossier `server/` (Node, sans dépendance, à héberger soi-même : voir `server/README.md`) ;
  - sans l'un ni l'autre, le jeu reste hors ligne avec les voisins du jeu.
- **Sauvegarde en ligne** de la partie, privée, pour la retrouver après une réinstallation.
- **Sécurité de base** : chaque joueur n'écrit que ses propres documents (sa fiche, son bistrot, sa confrérie) ; tout le reste se calcule en lisant ceux des autres, et ce qui vient des autres est nettoyé avant affichage. Le serveur plafonne les bonds de points et le débit d'écriture.

Limites connues : une ville = 120 bistrots ; pas de modération des messages ni d'anti-triche sérieux (sur claude.ai, les points sont déclarés par chaque joueur) ; pas de combat ni d'échanges en temps réel ; la connexion claude.ai n'a été essayée que sur une imitation de sa base, pas en conditions réelles.

Code : `src/net.js` (connexions), `src/ville.js` (carte, visites, classements, quartiers), `src/guilde.js` (confréries, panneau « La Ville »), `server/` (serveur), `tools/mp_test.py` et `tools/mp_test_claude.py` (essais à plusieurs joueurs).

### Nouveautés v0.98 : la mise en scène, la carte, les options
- **Des dialogues joués par les personnages** : deux acteurs 3D en pied se font face au-dessus du texte. Celui qui parle est dans la lumière, fait des gestes selon son humeur (il salue, croise les bras, lève les mains), l'autre l'écoute dans l'ombre. Une petite bulle marque l'émotion du moment.
- **Le confort de lecture** : le texte reprend son souffle à la ponctuation, un **journal** permet de relire les répliques de la scène, et un mode **auto** fait avancer le dialogue tout seul.
- **Mes scènes** : depuis le panneau Histoire, on revoit l'ouverture de chaque chapitre vécu, avec ses propres choix.
- **Précédemment…** : après quelques heures d'absence, une carte rappelle la saison, le chapitre et l'objectif en cours.
- **La carte en fiches illustrées** : chaque plat a sa grande photo, son prix en étiquette, ses services, sa maîtrise ; les recettes montrent le niveau, les étoiles et les ingrédients manquants.
- **Un vrai écran d'options**, en cinq onglets : *Image* (qualité Haute / Équilibrée / Légère, effets, ombres de contact, flou, personnages détaillés, acteurs 3D, finesse de l'image, 60 ou 30 images par seconde), *Son* (volumes séparés des effets et de la musique, voix des personnages, vibrations), *Confort* (taille du texte, vitesse du texte, avance automatique, contraste renforcé, animations réduites), *Jeu*, *Partie* (code de sauvegarde à copier pour changer de téléphone, reprise d'une partie par son code).
- **La déco** : veinage du bois et métal brossé sur tous les meubles, tables dressées (serviette, fourchette, couteau et verre à chaque place), rideaux aux fenêtres.
- **L'interface** : le contenu des fenêtres arrive en cascade à l'ouverture.

Code : `src/bust.js` (acteurs 3D), `src/scene.js` (journal, auto, rythme du texte), `src/opts.js` et `src/opt_patch.py` (options, volumes, Mes scènes, Précédemment), `src/menu2.js` (la carte), `src/render3d.js` (`matDetail`, `tableSets`, `winDrapes`).

### Nouveautés v0.97 : les personnages et l'image
- **Des personnages refaits de la tête aux pieds** : chaque client, chaque employé et les onze personnages de l'histoire sont maintenant de vraies figurines articulées (épaules, coudes, genoux, pieds), avec un visage détaillé (yeux brillants, paupières, sourcils, bouche qui parle et qui mâche), des coiffures peignées mèche par mèche, des tenues complètes (gilets, tabliers, foulards, lunettes, moustaches, chapeaux). Un seul maillage par personnage : c'est plus beau, et il y a moins d'objets à afficher qu'avant.
- **Des gros plans vivants dans les dialogues** : le médaillon dessiné laisse la place au personnage lui-même, en 3D. Il cligne des yeux, articule pendant que le texte s'écrit, et change d'expression à chaque réplique (sourire, moue, surprise, tristesse…). Les mêmes portraits servent dans les fiches des voisins et le tutoriel.
- **Une image plus riche** : ombres de contact sous les meubles, les assiettes et les personnages (occlusion ambiante), sol en relief avec joints creusés, veinage du bois et reflets, nuances d'un carreau à l'autre.
- **Tous les mécanismes sont conservés** : service, histoire, élan, étoiles, ardoise, mini-jeux, Belmont… rien ne change côté règles ni côté sauvegarde.
- **Réglable** : Plus → Réglages → « Personnages détaillés » permet de revenir aux personnages d'avant, à chaud. Si l'appareil peine, le jeu coupe de lui-même les ombres de contact, puis les effets d'image. En mode léger, les personnages sont allégés et le sol reste simple.

Code : `src/chars_hd.js` (géométrie, squelette, matière et animation des personnages), `src/bust.js` (gros plans des scènes et portraits), l'occlusion ambiante dans `src/gfx.js`, le sol dans `src/render3d.js` (`floorDet`, `floorMat`), le réglage dans `src/hd_patch.py`.

### Nouveautés v0.96 : l'histoire et le service
- **Des scènes, plus des fenêtres** : chaque dialogue se joue en bandes cinéma, avec le portrait du personnage, ses expressions, le texte qui s'écrit, une carte de titre à chaque chapitre et une musique d'ambiance pour les moments forts. Le service se met en pause pendant qu'on lit.
- **Des choix qui restent** : vingt décisions au fil des 28 chapitres (offrir le café au banquier, payer le loyer de Lucien, publier ou non l'article sur Belmont…). Les personnages s'en souviennent plus tard, et un épilogue raconte ce que chacun est devenu selon les réponses données. Le cœur ramène le quartier, le panache fait grimper les pourboires.
- **Le registre** : le joueur signe de son prénom, et tout le monde s'adresse à lui correctement (« mon grand » ou « ma grande »).
- **Les personnages viennent vraiment** : Albert, M. Pinson, Mme Fourchette et Victor Belmont s'assoient en salle quand l'histoire le demande ; le chapitre du duel se joue en direct, score contre score, pendant les coups de feu.
- **L'élan** : une série de clients contents qui multiplie les pourboires (jusqu'à ×1,5) et se brise au premier client fâché.
- **Les étoiles du service** : chaque bilan du soir note l'accueil, le régal et l'élan, avec une prime.
- **L'ardoise** : un plat du jour à choisir chaque matin, commandé deux fois plus souvent et payé plus cher.
- **Les commandes des voisins** : un habitué demande une grosse quantité d'un plat pour le lendemain soir.
- **Sensations** : pièces qui volent jusqu'à la caisse, compteur qui défile, voix par personnage, tempête et fête de quartier selon le chapitre.
- Les anciennes parties sont reprises telles quelles : Odette présente les nouveautés à la première ouverture.

Code : `src/scene.js` (lecteur de scènes), `src/flow.js` (élan, étoiles, ardoise, commandes, duel), `src/saga.js` (les 28 chapitres, leurs choix et l'épilogue), et les correctifs `scene_patch.py`, `flow_patch.py`, `story2_patch.py`.

### Ajouts récents (v0.91 à v0.95)
- **De quoi s'occuper** : défis express pendant le service (5 par journée), cinq mini-jeux (3 parties chacun par journée) qui rendent de l'énergie.
- **Le vaisselier d'Odette** : un meuble offert par Mamie Odette, où se pose un souvenir du quartier à chaque chapitre terminé (28 objets, +2 % de pourboires chacun).
- **Les voisins à table** : dix personnages de l'histoire viennent manger à leur heure, laissent un cadeau et deviennent des amis (3 cœurs).
- **Chapitres qui rapportent** : pièces à chaque étape, +2 % sur le prix des plats par page du carnet.
- **Finition v0.95** : interface revue sur petit écran (barre du haut, équipe, carte, réglages, écran titre), messages lisibles plus longtemps, nombres à la française, fin de chapitre en une seule fenêtre, tutoriel à jour, bandeau d'événement qui se replie, récompenses qui attendent leur tour, et environ 37 % d'objets dessinés en moins (pièces fixes des personnages et des meubles soudées).

Rendu **3D temps réel avec Three.js** : ombres douces, éclairage d'ambiance, cycle jour/nuit selon l'heure réelle, personnages animés, voitures, particules.

Le jeu final est un seul fichier autonome : `www/index.html` (Three.js et la police Fredoka sont inclus dedans, il fonctionne hors ligne).

### Code source
- `src/render3d.js` : moteur 3D (scène, modèles, personnages, caméra, interactions)
- `src/v2_backup.html` : logique du jeu et interface de base (clients, équipe, menu, jardin, boutique…)
- `src/logic_patch.py`, `src/deco_patch.py`, `src/bar_patch.py`, `src/service_patch.py`, `src/traffic_patch.py`, `src/bin_patch.py`, `src/fix_patch.py`, `src/city_patch.py` : évolutions de la logique (comportements, cuisine, mode déco, boissons)
- `src/chars_real.js` : personnages réalistes animés ; `src/city.js` : le quartier et ses passants ; `src/deco.css`, `src/calm.css` : styles du mode déco et de l'ambiance
- `src/build3d.py` : assemble les deux en `www/index.html`

Pour reconstruire après une modification :
```bash
cd build && npm install three@0.170 esbuild && cd ..
python3 src/build3d.py
```

## Personnages (faciles à décliner)

Les personnages sont dessinés par le code dans `src/chars_cozy.js`, à partir de pièces :
- `STAFF_LOOKS` : la tenue de chaque métier (couleurs, coiffe, accessoires). Ajoute une entrée pour créer une variante (ex. `patissier`, `sommelier`) et donne `variant:'patissier'` à l'employé.
- `CHAR_HATS`, `CHAR_EXTRAS`, `CHAR_HAIR` : coiffes, accessoires et coiffures. Chaque pièce est une petite fonction ; il suffit d'en ajouter une pour qu'elle soit utilisable dans une tenue.
- `charSpec(a)` : fabrique la fiche d'un personnage (peau, cheveux, tenue, enfant ou adulte).

## Lancer le jeu

- **Navigateur** : ouvre `www/index.html`, ou lance `npm run serve` puis va sur http://localhost:8080 (sur ton téléphone, utilise l'IP de ton PC).

## Créer les applis Android et iOS (Capacitor)

Prérequis : Node 22+ et Java 21, Android Studio (pour Android), un Mac avec Xcode (pour iOS).

```bash
npm install
npx cap add android
npx cap add ios          # sur Mac uniquement
npx cap sync
npm run android          # ouvre Android Studio, puis ▶ Run ou Build > Generate Signed APK/AAB
npm run ios              # ouvre Xcode, puis ▶ Run ou Product > Archive
```

Après chaque modification de `www/index.html`, relance `npx cap sync`.

Une fois l’appli installée, elle se met à jour toute seule depuis le jeu en ligne (voir v0.99.36) : un nouvel APK n’est utile que si l’appli elle-même change (module natif, icône, réglages Android).

Pour publier sur le Play Store, suis le guide [store/LISEZ-MOI.md](store/LISEZ-MOI.md) : clé d'envoi, fichier AAB signé fabriqué par GitHub, fiche du jeu, test fermé. L'identifiant de l'application est `com.fargati.chezodette` (définitif une fois publié).
Pour l'App Store : Apple Developer Program (99 $/an).

## Feuille de route proposée

1. **Social, la suite** (la ville, les visites, les confréries et les classements existent depuis la v0.99) : comptes avec reprise sur un autre appareil, plusieurs villes par serveur, amis embauchés comme employés, cadeaux d'ingrédients, modération des messages, événements de ville.
2. **Avatar** : personnalisation du joueur et des employés (coiffures, tenues).
3. **Contenu** : plus de recettes et de meubles, déco murale (cadres, fenêtres), objets sur plusieurs cases, tabourets de bar où les clients s'assoient, thèmes saisonniers.
4. **Graphismes** : remplacer le dessin par code par de vrais sprites (illustrateur ou pack d'assets), animations, musique.
5. **Monétisation** : monnaie premium, objets cosmétiques, pub récompensée (« double tes gains »).
6. **Technique** : passer à Phaser ou Godot si le jeu grossit beaucoup, sauvegarde cloud, analytics.

## Crédits
- Moteur 3D : Three.js (licence MIT). Police : Fredoka (SIL Open Font License).
- Les modèles compressés utilisés par le jeu sont dans `build/chars2/` (script : `build/process_umc.mjs`).

## Licence

© 2026 Ali Mezghenni. Tous droits réservés. Ce projet n'est pas libre de droits : voir le fichier [LICENSE](LICENSE). Toute copie, modification, redistribution ou utilisation commerciale est interdite sans autorisation écrite. Composants tiers : voir [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
