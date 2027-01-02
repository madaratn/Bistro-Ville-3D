# Lance tous les tests de Chez Odette et fait le bilan.
#   python3 tests/lancer.py                 tous les tests du jeu (une dizaine de minutes)
#   python3 tests/lancer.py --langues       + le garde-fou de traduction, en anglais et en espagnol
#   python3 tests/lancer.py --vite          sans la partie accélérée ni le multijoueur
#   python3 tests/lancer.py retour fetes    seulement les tests dont le nom contient ces mots
#   python3 tests/lancer.py --lot=1/2       la première moitié de la liste (sur GitHub, deux machines se partagent les tests)
#   python3 tests/lancer.py --liste         affiche les tests choisis, sans les lancer
# Sort en erreur (code 1) si un test échoue. Les captures d'écran vont dans TESTS_SORTIE (par défaut /tmp/chez-odette-tests).
import os, subprocess, sys, time

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(ICI)
sys.path.insert(0, ICI)
from commun import SORTIE, PARTIES  # noqa: E402

PY = sys.executable
DEBUG = os.path.join(SORTIE, 'jeu_debug.html')
DELAI = 15 * 60      # secondes laissées à un test (le plus long en prend 4 ici, moins de 8 sur GitHub)
TESTS = [
    # (nom, commande, long ?)
    ('démarrage', [PY, 't_demarrage.py'], False),
    ('prologue en 3D', [PY, 't_prologue.py'], False),
    ('jeu publié', [PY, 't_publie.py'], False),
    ('langues', [PY, 't_langues.py'], False),
    ('mode léger', [PY, 't_leger.py'], False),
    ('accessibilité', [PY, 't_acces.py'], False),
    ('retour Android', [PY, 't_retour.py'], False),
    ('rappels et photo', [PY, 't_partage.py'], False),
    ('sauvegarde Google', [PY, 't_sauvegarde.py'], False),
    ('fêtes', [PY, 't_fetes.py'], False),
    ('soucoupe volante', [PY, 't_ovni.py'], False),
    ('passages du personnel', [PY, 't_passage.py'], False),
    ('moins de clics', [PY, 't_clics.py'], False),
    ('journée de 20 minutes', [PY, 't_jour.py'], False),
    ('menus plus fluides', [PY, 't_fluide.py'], False),
    ('deux chaises dos à dos', [PY, 't_duo.py'], False),
    ('mises à jour automatiques', [PY, 't_maj.py'], False),
    ('tutoriel', [PY, 't_tuto.py'], False),
    ('tutoriel des trois clients', [PY, 't_tuto3.py'], False, 25 * 60),      # une nouvelle partie jouée d'un bout à l'autre, trois fois : 6 à 9 minutes ici
    ('visites', [PY, 't_visite.py'], False),
    ('voisins vivants', [PY, 't_voisins.py'], False, 25 * 60),      # trois visites chez des voisins animés, la partie du joueur comparée avant et après, puis la visite dans le jeu publié : une minute et demie ici, bien plus sur GitHub
    ('boutons en haut des fenêtres', [PY, 't_ergo.py'], False),      # l'action d'abord : histoire, missions, bilan, jardin trié (deux tailles d'écran)
    ('évolution de l’équipe', [PY, 't_evolution.py'], False),      # niveaux, grille de compétences, leçons d'Odette, effets en service
    ('assis et chapeaux', [PY, 't_assise.py'], False),      # assis sur le siège (pas dedans), cheveux sous le chapeau
    ('affichage allégé', [PY, 't_rendu.py'], False),      # vignettes prêtes, même image avec huit fois moins de dessins, rien qui se prépare en pleine partie, lampes, finesse automatique
    ('la rue et la place', [PY, 't_rue.py'], False),      # les passants contournent la fontaine, les bancs et les étals ; le peintre devant sa toile
    ('personnages', [PY, 't_persos.py'], False),      # objectifs, place d'honneur, invités premium d'un jour, talents, fiche en 3D
    ('récompenses de niveau', [PY, 't_paliers.py'], False),      # de 15 à 30 : une par niveau, les anciennes parties servies d'un coup, trois langues, plié et déplié
    ('personnages premium', [PY, 't_premium.py'], False),      # tenues, démarches, gestes et tissus des six, en qualité normale et en mode léger
    ('mouvements', [PY, 't_gestes.py'], False),      # pieds qui ne glissent pas, mains sur les objets, et le même visage à chaque visite
    ('personnages vivants', [PY, 't_vivant.py'], False),      # paupières, regard, saluts, humeur, petits gestes à table, caractère constant, en qualité normale et en mode léger
    ('serveurs réactifs', [PY, 't_reactif.py'], False),      # accueil dès la porte, choix de la tâche, allure, un vrai service
    ('coffre des récompenses', [PY, 't_coffre.py'], False),      # couvercle aligné, rang sur une ligne, fond opaque, icônes de même taille, trois langues, plié et déplié
    ('profil', [PY, 't_profil.py'], False),      # icône, pseudo, nom du restaurant, chiffres, sauvegarde
    ('écran dégagé', [PY, 't_ecran.py'], False),      # Jeux, Ville, Succès et la fête dans un tiroir : trois langues, plié, déplié, couché
    ('le joueur d’abord', [PY, 't_implique.py'], False),      # nouvelle partie : prologue en trois pages, accueil, pause, conseil, M. Pinson ; ancienne partie inchangée
    ('sans joueur, presque rien', [PY, 't_ralenti.py'], False),      # le service au ralenti quand personne ne touche l'écran
    ('bandeau du classement', [PY, 't_bandeau.py'], False),      # le classement qui défile sous le menu : trois langues, plié, déplié
    ('étals de la place', [PY, 't_etals.py'], False),      # chaque étal s'ouvre d'un toucher et le reste ; enseignes et case verte du classement entières
    ('tapis et sols', [PY, 't_tapis.py'], False),      # un tapis se choisit et s'enlève d'un toucher ; un sol choisi remplace les carreaux posés un par un
    ('déco par appui long', [PY, 't_appui.py'], False),      # 3 secondes sur un meuble, un mur ou le sol ; ni un toucher, ni un glissement, ni le tutoriel
    ('salle plus grande', [PY, 't_grand.py'], False),      # anciennes salles agrandies sans rien bouger, cases vertes et orange, table serrée servie, trois langues
    ('classement des vrais joueurs', [PY, 't_rang.py'], False),      # accord avant tout envoi, deux joueurs, retrait, serveur
    ('notifications', [PY, 't_notif.py'], False),      # deux lignes au plus, un long texte tourne ses lignes, rien de recouvert, l'objectif entier : trois langues, plié, déplié
    ('matériel de cuisine', [PY, 't_materiel.py'], False),      # prix, niveau du bistrot, attente, fin payée, vitesse, allure, trois langues, plié et déplié
    ('menu Plus', [PY, 't_plus.py'], False),      # groupes à onglets, rien de perdu, compteurs, glisser : trois langues, plié et déplié
    ('chat du bistrot', [PY, 't_chat.py'], False),      # adoption, nom, caresses, chaise rendue aux clients, anciennes parties : trois langues, plié et déplié
    ('inventer sa recette', [PY, 't_recette.py'], False),      # accord, prix, coût, nom gardé tel quel, service en salle, sauvegarde abîmée : trois langues, plié et déplié
    ('assiettes et couverts', [PY, 't_vaisselle.py'], False),      # achat en pièces, niveau, choix, salle mise à jour, recettes, sauvegarde abîmée : trois langues, plié et déplié
    ('garde-robe', [PY, 't_tenues.py'], False),      # chacun à part, achats en pièces, exclusifs, portrait, sauvegarde abîmée : trois langues, plié et déplié, mode léger
    ('rubis', [PY, 't_rubis.py'], False),      # monnaie premium : vente fermée, achat d'essai, échange, personnage gardé, sauvegardes abîmées : trois langues
    ('boutique premium', [PY, 't_boutique.py'], False),      # bandeau, rayons, essai puis achat, packs à durée limitée, anciennes parties : trois langues, plié et déplié
    ('profil des employés', [PY, 't_equipier.py'], False),      # chacun le sien, depuis l'équipe ou en salle, en 3D, chiffres justes : trois langues, plié et déplié
    ('coup du patron', [PY, 't_patron.py'], False),      # jauge, trois choix, effets en salle, rien sans le joueur, sauvegarde abîmée : trois langues, plié et déplié
    ('fin de chapitre', [PY, 't_fin.py'], False),      # la scène part et s'enchaîne seule, gains une seule fois, chapitre suivant ouvert, anciennes parties : trois langues, plié et déplié
    ('médailles et Détente', [PY, 't_detente.py'], False),      # seuils selon le niveau, présence, mode Détente proposé et choisi : trois langues, plié et déplié
    ('ingrédients spéciaux', [PY, 't_rares.py'], False),      # la récompense mène au boost, prix annoncé, carte, garde-manger, coffre : trois langues, plié et déplié
    ('emplacements de pub', [PY, 't_pubs.py'], False),      # invisibles pour un joueur, cinq places en aperçu, aucun gain, aucun envoi : trois langues, plié et déplié
    ('terrasse', [PY, 't_terrasse.py'], False),
    ('mise en place', [PY, 't_mep.py'], False),
    ('saison 7', [PY, 't_histoire7.py'], False),
    ('partie accélérée', [PY, 't_partie.py'], True),
    ('multijoueur', [PY, os.path.join(RACINE, 'tools', 'mp_test.py'), DEBUG, os.path.join(PARTIES, 'ancienne.json')], True),
    ('multijoueur claude.ai', [PY, os.path.join(RACINE, 'tools', 'mp_test_claude.py'), DEBUG, os.path.join(PARTIES, 'ancienne.json')], True),
]
LANGUES = [
    ('traduction anglaise', [PY, os.path.join(RACINE, 'tools', 'langue', 'verif.py')], True),
    ('traduction espagnole', [PY, os.path.join(RACINE, 'tools', 'langue', 'verif.py'), 'es'], True),
]


def construire():
    t = time.time()
    subprocess.run([PY, 'src/build3d.py'], cwd=RACINE, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run([PY, 'src/build3d.py'], cwd=RACINE, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=dict(os.environ, DEBUG='1', OUT=DEBUG))
    print('jeu construit (publié et version de test) en %.0f s' % (time.time() - t), flush=True)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    liste = TESTS + (LANGUES if '--langues' in sys.argv else [])
    if '--vite' in sys.argv:
        liste = [t for t in liste if not t[2]]
    if args:
        liste = [t for t in liste if any(a.lower() in t[0].lower() or a.lower() in ' '.join(t[1]).lower() for a in args)]
    lot = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--lot=')), None)
    if lot:      # des morceaux qui se suivent, de même longueur : la coupe au milieu de la liste donne deux moitiés de durée voisine
        k, n = (int(x) for x in lot.split('/'))
        taille = -(-len(liste) // n)
        liste = liste[(k - 1) * taille:k * taille]
    if '--liste' in sys.argv:
        for t in liste:
            print(t[0])
        return
    construire()
    env = dict(os.environ, JEU_DEBUG=DEBUG, TESTS_SORTIE=SORTIE, OUT_DIR=SORTIE)
    bilan = []
    for nom, cmd, *reste in liste:
        delai = reste[1] if len(reste) > 1 else DELAI
        t = time.time()
        print('…       %s' % nom, flush=True)      # visible tout de suite : si un test ne rend jamais la main, on sait lequel
        try:
            r = subprocess.run(cmd, cwd=ICI, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=delai)
            ok = r.returncode == 0; sortie = r.stdout
        except subprocess.TimeoutExpired as e:      # un test bloqué ne doit pas retenir toute la suite
            ok = False; sortie = e.stdout or ''
            sortie = (sortie.decode('utf-8', 'replace') if isinstance(sortie, bytes) else sortie) + '\nÉCHEC  test arrêté : pas fini au bout de %d minutes' % (delai // 60)
        d = time.time() - t
        bilan.append((nom, ok, d))
        print('%s  %-24s %4.0f s' % ('ok    ' if ok else 'ÉCHEC ', nom, d), flush=True)
        if not ok or '-v' in sys.argv:
            lignes = [l for l in sortie.splitlines() if l.strip() and 'agent-proxy' not in l]
            for l in [l for l in lignes[:-30] if 'ÉCHEC' in l] + lignes[-30:]:   # les 30 dernières lignes, et tout échec affiché plus haut
                print('        ' + l)
    ko = [n for n, ok, _ in bilan if not ok]
    print('\n%d tests, %d réussis, %d échoués%s' % (len(bilan), len(bilan) - len(ko), len(ko), (' : ' + ', '.join(ko)) if ko else ''))
    print('captures d’écran : ' + SORTIE)
    sys.exit(1 if ko else 0)


if __name__ == '__main__':
    main()
