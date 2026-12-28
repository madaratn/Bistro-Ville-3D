#!/usr/bin/env python3
"""Essai de la mise à jour automatique sur un vrai Android (l'émulateur du workflow « APK Android »).

    python3 tools/essai_android.py attendre          # attend que le jeu publié (GitHub Pages) soit à la version du dépôt
    python3 tools/essai_android.py essai essai.apk   # installe l'APK de l'essai et vérifie une mise à jour complète

L'APK de l'essai est l'appli normale, sauf que son jeu se croit en version 0.0.1 (le workflow change ce numéro dans la page
embarquée). Lancée, elle doit donc : trouver la version publiée, la télécharger, vérifier son empreinte, l'écrire dans son
dossier privé, démarrer dessus, la retenir, puis la retrouver au lancement suivant sans rien retélécharger.
Le noyau des mises à jour (src/maj_noyau.js) écrit chaque étape dans la console, que Capacitor recopie dans le journal
d'Android : c'est ce journal qu'on lit ici (lignes « [maj] … »), avec le contenu du dossier de l'appli.
"""
import hashlib, json, os, re, subprocess, sys, time, urllib.request

PKG = 'com.fargati.chezodette'
SITE = 'https://madaratn.github.io/Bistro-Ville-3D/'
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def lire(url):
    req = urllib.request.Request(url + ('&' if '?' in url else '?') + 't=%d' % time.time(), headers={'Origin': 'https://localhost', 'Cache-Control': 'no-cache'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read(), dict((k.lower(), v) for k, v in r.headers.items())


def fiche():
    d, h = lire(SITE + 'version.json')
    return json.loads(d), h


def version_du_depot():
    return json.load(open(os.path.join(RACINE, 'version.json'), encoding='utf-8'))


def attendre():
    """Le site publie-t-il bien la version du dépôt, lisible depuis l'appli (en-tête CORS), avec la bonne empreinte ?"""
    but = version_du_depot(); f = None
    for i in range(80):
        try:
            f, h = fiche()
            if f.get('v') == but['v'] and f.get('sha256') == but['sha256']:
                break
            print('en ligne : %s (attendu : %s)' % (f.get('v'), but['v']), flush=True)
        except Exception as e:
            print('pas encore lisible :', repr(e)[:120], flush=True)
        time.sleep(8)
    else:
        sys.exit('ÉCHEC : le site ne publie pas la version %s (dernière lue : %s)' % (but['v'], f))
    ok = True
    cors = h.get('access-control-allow-origin')
    print(('ok     ' if cors == '*' else 'ÉCHEC  ') + 'version.json lisible depuis l’appli (access-control-allow-origin : %s)' % cors); ok &= cors == '*'
    page, h2 = lire(SITE + 'index.html?v=' + f['v'])
    bon = len(page) == f['taille'] and hashlib.sha256(page).hexdigest() == f['sha256']
    print(('ok     ' if bon else 'ÉCHEC  ') + 'index.html en ligne : %d octets, empreinte conforme à version.json' % len(page)); ok &= bon
    cors = h2.get('access-control-allow-origin')
    print(('ok     ' if cors == '*' else 'ÉCHEC  ') + 'index.html lisible depuis l’appli (access-control-allow-origin : %s)' % cors); ok &= cors == '*'
    sys.exit(0 if ok else 1)


def adb(*a, t=120):
    try:
        r = subprocess.run(['adb'] + list(a), capture_output=True, text=True, timeout=t, errors='replace')
        return (r.stdout or '') + (r.stderr or '')
    except subprocess.TimeoutExpired:
        return ''


def journal():
    return [l for l in adb('logcat', '-d', '-v', 'time', t=60).splitlines() if '[maj]' in l or 'Capacitor/Console' in l or 'chromium' in l]


def maj():
    return [l[l.index('[maj]'):].strip() for l in journal() if '[maj]' in l]


def en_vie():
    return bool(adb('shell', 'pidof', PKG).strip())


def pourquoi():
    """Les lignes du journal d'Android qui disent pourquoi une appli s'est arrêtée."""
    L = [l for l in adb('logcat', '-d', '-v', 'time', t=60).splitlines()
         if re.search(r'FATAL|AndroidRuntime|Fatal signal|has died|lowmemorykiller|lmkd|Low on memory|OutOfMemory|onRenderProcessGone|[Rr]ender process|crashed|ANR in|am_crash|am_kill|Force stopping|WIN DEATH|tombstone', l)]
    return L[-25:]


def attendre_ligne(motif, delai, vues, vivante=False):
    """Attend une ligne « [maj] … » qui contient le motif ; affiche les nouvelles lignes au passage.
    vivante : si l'appli s'arrête avant (l'émulateur n'a pas de vraie puce graphique, le moteur de rendu y tombe parfois),
    on dit pourquoi et on la relance, deux fois au plus."""
    debut = time.time(); fin = debut + delai; relances = 0
    while time.time() < fin:
        L = maj()
        for l in L[len(vues):]:
            print('   ' + l, flush=True)
        vues[:] = L
        if any(re.search(motif, l) for l in L):
            return True
        # (sans une seule ligne, on lui laisse d'abord quinze secondes : quand les services Google de l'émulateur redémarrent juste après
        #  le lancement, Android ferme l'appli avec eux avant qu'elle ait écrit quoi que ce soit)
        if vivante and relances < 2 and (L or time.time() - debut > 15) and not en_vie():
            relances += 1; ARRETS.append(relances)
            print('   !! l’appli s’est arrêtée avant la fin de l’étape. Ce qu’en dit Android :', flush=True)
            for l in pourquoi():
                print('      ' + l[:260], flush=True)
            time.sleep(5); adb('shell', 'am', 'start', '-n', PKG + '/.MainActivity')
            print('   relance n° %d' % relances, flush=True)
        time.sleep(3)
    return False


ARRETS = []


def essai(apk):
    f, _ = fiche(); v = f['v']; V = re.escape(v)
    res = []

    def ok(nom, cond, info=''):
        res.append(bool(cond)); print(('ok     ' if cond else 'ÉCHEC  ') + nom + (' · ' + str(info)[:400] if info != '' else ''), flush=True)
        return cond
    print(adb('install', '-r', apk, t=300).strip()[-200:])
    tout = []

    def lancer(titre, motif, delai):
        """(Re)lance l'appli et attend une ligne du noyau ; garde toutes les lignes vues."""
        adb('shell', 'am', 'force-stop', PKG); time.sleep(4); adb('logcat', '-c')
        adb('shell', 'am', 'start', '-n', PKG + '/.MainActivity')
        print(titre, flush=True)
        vues = []
        vu = attendre_ligne(motif, delai, vues, vivante=True)
        L = maj(); tout.extend(L)
        return vu, L
    # Premier lancement : l'appli (en 0.0.1) trouve la version publiée. Si le réseau répond vite, elle l'installe aussitôt ;
    # sinon le jeu démarre, la version arrive derrière, et elle s'installera au lancement suivant.
    _, L1 = lancer('premier lancement (appli en 0.0.1, version publiée : %s)' % v, 'version ' + V + ' (confirm|pr.te)', 420)
    ok('l’appli démarre en 0.0.1 et cherche', any(re.search(r'^\[maj\] version 0\.0\.1', l) for l in L1), L1[:3])
    time.sleep(8); L1 = maj(); tout[:] = L1                                          # « prête » peut être suivie aussitôt de l'installation
    if not any(re.search('version ' + V + ' confirm', l) for l in L1) and any(re.search('passage ', l) for l in L1):
        attendre_ligne('version ' + V + ' confirm', 240, []); tout[:] = maj()          # elle était en train de s'installer
    direct = any(re.search('version ' + V + ' confirm', l) for l in tout)
    print('   → ' + ('installée dès le premier lancement' if direct else 'téléchargée pendant que le jeu tournait : elle doit s’installer au lancement suivant'), flush=True)
    if not direct:
        lancer('lancement suivant', 'version ' + V + ' confirm', 300)
    L = tout
    ok('elle trouve la version publiée et la télécharge', any(re.search('version ' + V + ' trouv', l) for l in L))
    ok('elle l’écrit dans son dossier (taille et empreinte vérifiées)', any(re.search('version ' + V + ' pr', l) for l in L))
    ok('elle bascule dessus', any(re.search('passage .* la version ' + V, l) for l in L))
    ok('la nouvelle version démarre depuis le dossier', any(re.search(r'^\[maj\] version ' + V + r' \(', l) for l in L))
    ok('le jeu démarre, et la version est retenue', any(re.search('version ' + V + ' confirm', l) for l in L), L[-4:])
    taille = adb('shell', 'run-as', PKG, 'stat', '-c', '%s', 'files/maj/%s/index.html' % v).strip()
    ok('le fichier est dans le dossier de l’appli, à la bonne taille', taille == str(f['taille']), (taille, f['taille']))
    somme = adb('shell', 'run-as', PKG, 'sha256sum', 'files/maj/%s/index.html' % v).split(' ')[0].strip()
    ok('… et son empreinte est celle de version.json', somme == f['sha256'], somme[:16])
    time.sleep(3)
    prefs = adb('shell', 'run-as', PKG, 'cat', 'shared_prefs/CapWebViewSettings.xml')
    ok('Android a retenu le dossier (CapWebViewSettings)', ('files/maj/' + v) in prefs, re.sub(r'\s+', ' ', prefs)[:300])
    # relance : l'appli repart de la version téléchargée, sans rien retélécharger
    time.sleep(3)
    demarre, L = lancer('dernier lancement', 'jeu d.marr', 300)
    ok('au lancement suivant, l’appli repart de la version téléchargée', any(re.search(r'^\[maj\] version ' + V + r'\s*$', l) for l in L) and not any('0.0.1' in l for l in L), L[:4])
    ok('… sans rien retélécharger', not any('trouv' in l for l in L), L)
    ok('… et le jeu démarre', demarre, L[-3:])
    if ARRETS:
        print('note : l’appli s’est arrêtée %d fois pendant l’essai et a été relancée (voir plus haut).' % len(ARRETS))
    if not all(res):
        print('--- pourquoi une appli s’est arrêtée, d’après Android ---')
        for l in pourquoi():
            print(l[:300])
        print('--- journal de l’appli (fin) ---')
        for l in journal()[-60:]:
            print(l[:300])
    print(('OK' if all(res) else 'ÉCHEC') + ' : mise à jour automatique sur Android (%d vérifications, %d ratées)' % (len(res), res.count(False)))
    sys.exit(0 if all(res) else 1)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'attendre':
        attendre()
    elif len(sys.argv) > 2 and sys.argv[1] == 'essai':
        essai(sys.argv[2])
    else:
        sys.exit(__doc__)
