# Outils partagés par les tests de Chez Odette.
# Chaque test se lance seul (python3 tests/t_retour.py) ou par tests/lancer.py, qui construit le jeu une fois.
import datetime, http.server, json, os, subprocess, sys, tempfile, threading, urllib.parse

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARTIES = os.path.join(RACINE, 'tests', 'parties')
SORTIE = os.environ.get('TESTS_SORTIE', os.path.join(tempfile.gettempdir(), 'chez-odette-tests'))   # captures d'écran des tests
os.makedirs(SORTIE, exist_ok=True)
JEU_PROD = os.path.join(RACINE, 'www', 'index.html')
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)   # sinon le Chromium de Playwright
ARGS = ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-networking',
        '--disable-component-update', '--disable-sync', '--no-first-run', '--disable-default-apps']

# Bruits de console qui ne viennent pas du jeu (pilote graphique logiciel des machines de test)
BRUIT = ('net::', 'Failed to load', 'GPU stall', 'WebGL', 'swiftshader', 'SwiftShader', 'Automatic fallback')


def partie(nom='partie'):
    """Contenu d'une partie de test (la clé bistroville_v2) : tests/parties/<nom>.json."""
    return open(os.path.join(PARTIES, nom + '.json'), encoding='utf-8').read()


def jeu_debug():
    """Le jeu en version de test (avec window.__dbg). Construit une fois s'il n'est pas fourni par JEU_DEBUG."""
    p = os.environ.get('JEU_DEBUG')
    if p and os.path.exists(p):
        return p
    p = os.path.join(SORTIE, 'jeu_debug.html')
    subprocess.run([sys.executable, 'src/build3d.py'], cwd=RACINE, env=dict(os.environ, DEBUG='1', OUT=p), check=True, stdout=subprocess.DEVNULL)
    os.environ['JEU_DEBUG'] = p
    return p


# Les tests chargent le jeu par un petit serveur web local (http://127.0.0.1), comme sur le web et dans l'appli Android, et non par
# file:// : avec Chrome 159, une page file:// qui se recharge ne retrouve pas toujours ce que la précédente venait d'écrire dans
# localStorage (4 fois sur 30 dans nos mesures, quel que soit le délai avant de recharger ; jamais par http). Les fonctions qui
# écrivent puis rechargent (changement de langue, partie retrouvée, nouvelle partie) échouaient donc au hasard.
_SERVEUR = None


def serveur():
    """Démarre (une fois) le serveur local des tests et rend son adresse. Il ne sert que des fichiers du dépôt ou des dossiers temporaires."""
    global _SERVEUR
    if _SERVEUR:
        return _SERVEUR
    racines = [os.path.realpath(r) + os.sep for r in (RACINE, SORTIE, tempfile.gettempdir())]

    class Fichiers(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            p = os.path.realpath(urllib.parse.unquote(urllib.parse.urlsplit(self.path).path))
            if not any(p.startswith(r) for r in racines) or not os.path.isfile(p):
                self.send_error(404); return
            data = open(p, 'rb').read()
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8' if p.endswith(('.html', '.htm')) else 'application/octet-stream')
            self.send_header('Cache-Control', 'no-store'); self.send_header('Content-Length', str(len(data)))
            self.end_headers(); self.wfile.write(data)

        def log_message(self, *a):
            pass
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Fichiers); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    _SERVEUR = 'http://127.0.0.1:%d' % s.server_address[1]
    return _SERVEUR


def url(chemin):
    return serveur() + urllib.parse.quote(os.path.abspath(chemin))


async def navigateur(p):
    return await p.chromium.launch(executable_path=CHROME, args=ARGS)


PRET = "()=>document.readyState==='complete'&&!!document.body&&!document.getElementById('splash')"


async def charger(pg, chemin, apres=1000):
    """Ouvre le jeu et attend qu'il soit prêt (l'écran de chargement est parti), puis encore « apres » ms.
    Sur une machine plus lente (celle de GitHub), le chargement prend plus de temps : on attend jusqu'à 2 minutes."""
    await pg.goto(url(chemin), wait_until='commit', timeout=120000)
    await pg.wait_for_function(PRET, timeout=150000)
    # Un test long ne touche pas toujours l'écran : pas de « service au ralenti » (v0.99.65), sauf dans le test qui le vérifie.
    await pg.evaluate("()=>{ if(window.__dbg) try{ __dbg('IM_VEILLE=1e12') }catch(e){} }")
    await pg.wait_for_timeout(apres)


# Une date sans fête ni Noël (le 15 septembre qui vient) : les tests ne dépendent pas du jour où on les lance.
DATE_CALME = '%d-09-15' % (datetime.date.today().year + 1)


def dates_des_fetes():
    """La prochaine date de chaque fête : [(fête, clé d'aperçu, date)] (l'aperçu ne vaut que pour une date à venir)."""
    auj = datetime.date.today()

    def paques(y):
        a, b, c = y % 19, y // 100, y % 100; d, e = b // 4, b % 4; f = (b + 8) // 25; g = (b - f + 1) // 3
        h = (19 * a + b - d - g + 15) % 30; i, k = c // 4, c % 4; l = (32 + 2 * e + 2 * i - h - k) % 7; m = (a + 11 * h + 22 * l) // 451
        return datetime.date(y, (h + l - 7 * m + 114) // 31, (h + l - 7 * m + 114) % 31 + 1)
    quand = {'galette': lambda y: datetime.date(y, 1, 10), 'chandeleur': lambda y: datetime.date(y, 2, 2), 'valentin': lambda y: datetime.date(y, 2, 14),
             'paques': paques, 'musique': lambda y: datetime.date(y, 6, 21), 'juillet': lambda y: datetime.date(y, 7, 14),
             'halloween': lambda y: datetime.date(y, 10, 31), 'nouvelan': lambda y: datetime.date(y, 12, 31), 'noel': lambda y: datetime.date(y, 12, 10)}
    res = []
    for k, f in quand.items():
        d = f(auj.year)
        if d <= auj:
            d = f(auj.year + 1)
        res.append((k, 'bv_noel' if k == 'noel' else 'bv_fete', d.isoformat()))
    return res


# Le repère du premier chargement d'une page de test : le nom de la fenêtre. Il survit aux rechargements, alors que le
# stockage de session se perd environ une fois sur trois quand une page file:// se recharge elle-même (Chrome 159).
UNE_FOIS = "if(window.name!=='bv_test'){ window.name='bv_test'; "


def init_partie(sv=None, extra='', leger=True, calme=True, ovni=False):
    """Script lancé avant la page : vide le stockage une seule fois, puis installe la partie donnée.
    calme : le jeu fait comme si on était le 15 septembre (aucune fête, pas de Noël).
    ovni : la soucoupe volante peut passer (sinon elle reste au loin : un défi raté rechargerait la page en plein test)."""
    s = UNE_FOIS + "localStorage.clear(); "
    if not ovni:
        s += "localStorage.setItem('bv_ovni_off','1'); "
    if leger:
        s += "localStorage.setItem('bv_lite','1'); "
    if calme:
        s += "localStorage.setItem('bv_fete','%s'); " % DATE_CALME
    if sv is not None:
        s += "localStorage.setItem('bistroville_v2',%s); " % json.dumps(sv)
    return s + extra + " }"


def D(pg):
    """Évalue du code dans le jeu de test (portée du jeu, grâce à window.__dbg)."""
    return lambda c: pg.evaluate("c=>window.__dbg(c)", c)


# Ferme les scènes et fenêtres d'accueil comme un joueur pressé, et coupe les bannières de succès.
PASSER = ("storyRecap.done=1; state.rap=0; state.n96=1; state.n97=1; state.n99=1; state.saga5=1; "
          "achBanner=function(){}; achNudge=function(){}; rewardShow=function(){}; "
          "{ let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } "
          "modalQ.length=0; closeModal(); } 1")


class Resultats:
    """Collecte les vérifications d'un test ; fin() affiche le bilan et sort en erreur s'il y a un échec."""

    def __init__(self, nom):
        self.nom = nom; self.lignes = []; self.ko = 0; self.erreurs = []

    def ok(self, nom, cond, info=''):
        cond = bool(cond)
        self.lignes.append(('  ok     ' if cond else '  ÉCHEC  ') + nom + (' · ' + str(info)[:300 if cond else 1200] if info not in ('', None) else ''))
        if not cond:
            self.ko += 1
        return cond

    def suivre(self, pg, nom='', console=False):
        """Relève les erreurs JavaScript de la page (et, si demandé, les erreurs de console)."""
        pre = (nom + ' : ') if nom else ''
        pg.on('pageerror', lambda e: self.erreurs.append(pre + str(e)[:300]))
        if console:
            pg.on('console', lambda m: self.erreurs.append(pre + 'console : ' + m.text[:240]) if m.type == 'error' and not any(b in m.text for b in BRUIT) else None)

    def fin(self):
        for l in self.lignes:
            print(l)
        if self.erreurs:
            print('  ÉCHEC  erreurs JavaScript :', self.erreurs[:5]); self.ko += 1
        print(('OK : ' if not self.ko else 'ÉCHEC : ') + self.nom + ((' (%d échec%s)' % (self.ko, 's' if self.ko > 1 else '')) if self.ko else ''))
        sys.exit(1 if self.ko else 0)
