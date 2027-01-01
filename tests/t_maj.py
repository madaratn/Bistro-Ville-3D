# Mises à jour automatiques de l'appli Android (src/maj_noyau.js, src/maj.js), avec un faux téléphone :
# - le « téléphone » : un petit serveur qui joue l'appli (https://localhost dans la vraie). Il sert le jeu contenu dans l'APK
#   ou celui d'un dossier téléchargé, garde les fichiers écrits et le dossier retenu, comme le font Capacitor et ses modules
#   WebView et Filesystem (mêmes noms de méthodes, mêmes réponses) ;
# - le « site » : un second serveur, donc une autre origine, comme GitHub Pages : il publie version.json et index.html.
# Chaque version « publiée » est le jeu de test lui-même sous un autre numéro : son noyau de mise à jour est donc le vrai.
import asyncio, base64, hashlib, http.server, json, re, threading, time
from playwright.async_api import async_playwright
from commun import Resultats, jeu_debug, navigateur, partie, init_partie, D as DD, PASSER

R = Resultats('mises à jour automatiques de l’appli Android')
PAGE = open(jeu_debug(), 'rb').read()
V0 = re.search(rb'var V="([0-9.]+)"/\*MAJ_V\*/', PAGE).group(1).decode()
SV = partie(); NIV = json.loads(SV)['level']
DOSSIERS = '/data/user/0/com.fargati.chezodette/files'      # le dossier privé de l'appli (Directory.Data)
MORT = 'http://127.0.0.1:9/'                               # personne n'écoute ici : comme sans réseau


def version(v, casse=False):
    """Le jeu tel qu'il serait publié sous le numéro v. casse : le jeu ne démarre pas (le noyau des mises à jour, si)."""
    p = PAGE.replace(V0.encode(), v.encode())
    if casse:
        a = p.index(b'<script>', p.index(b'</script>', p.index(b'/*MAJ_V*/'))); b = p.rindex(b'</script>')
        p = p[:a] + b'<script>\nthrow new Error("version cassee (test)");\n' + p[b:]
    return p


# ---------- le site où le jeu est publié ----------
SITES = {}


def publier(nom, v, page=None, sha=None, apk=None, attente=0, attente_page=0, attentes=None):
    page = version(v) if page is None else page
    f = {'v': v, 'taille': len(page), 'sha256': sha or hashlib.sha256(page).hexdigest(), 'date': '2026-12-26'}
    if apk:
        f['apk'] = apk
    SITES[nom] = {'fiche': json.dumps(f).encode(), 'page': page, 'attente': attente, 'attente_page': attente_page, 'attentes': list(attentes or []), 'vu': [], 'repondu': 0}


class Site(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        m = re.match(r'^/(\w+)/(version\.json|index\.html)(\?.*)?$', self.path)
        s = SITES.get(m.group(1)) if m else None
        if not s:
            self.send_error(404); return
        fiche = m.group(2) == 'version.json'
        s['vu'].append(m.group(2))
        time.sleep((s['attentes'].pop(0) if s['attentes'] else s['attente']) if fiche else s['attente_page'])      # attentes : une par demande de version.json, dans l'ordre
        data = s['fiche'] if fiche else s['page']
        try:
            self.send_response(200)
            self.send_header('Content-Type', 'application/json' if fiche else 'text/html; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')      # comme GitHub Pages ; sans lui, l'appli ne pourrait rien lire
            self.send_header('Cache-Control', 'max-age=600'); self.send_header('Content-Length', str(len(data)))
            self.end_headers(); self.wfile.write(data)
            if fiche:
                s['repondu'] = time.time()
        except Exception:
            pass      # la page est partie avant la fin de la réponse

    def log_message(self, *a):
        pass


# ---------- le téléphone ----------
class Telephone:
    def __init__(self):
        self.raz()

    def raz(self):
        self.fichiers = {}      # dossier privé de l'appli : chemin → contenu
        self.base = 'public'    # d'où le jeu est servi : « public » (le contenu de l'APK) ou un dossier
        self.retenu = ''        # le dossier retenu pour les prochains lancements (persistServerBasePath)
        self.appels = []
        self.embarque = PAGE    # le jeu contenu dans l'APK

    def rel(self, chemin):
        return chemin[len(DOSSIERS) + 1:] if chemin.startswith(DOSSIERS + '/') else None

    def froid(self):
        """L'appli est relancée : Capacitor reprend le dossier retenu, s'il existe encore."""
        r = self.rel(self.retenu) if self.retenu else None
        self.base = self.retenu if r is not None and (r + '/index.html') in self.fichiers else 'public'

    def reinstalle(self):
        """Un nouvel APK est installé par-dessus : Capacitor oublie le dossier retenu (les fichiers, eux, restent)."""
        self.retenu = ''; self.base = 'public'

    def page(self):
        if self.base == 'public':
            return self.embarque
        r = self.rel(self.base)
        return self.fichiers.get(r + '/index.html') if r is not None else None

    def natif(self, quoi, o):
        self.appels.append(quoi)
        p = o.get('path', '')
        uri = lambda r: 'file://' + DOSSIERS + '/' + r
        dossier = lambda r: any(k.startswith(r + '/') for k in self.fichiers)
        if quoi.startswith('Filesystem.') and (o.get('directory') != 'DATA' or not p or p.startswith('/') or '..' in p):
            return {'erreur': 'chemin refusé : ' + str(p)}
        if quoi in ('Filesystem.writeFile', 'Filesystem.appendFile'):
            try:
                d = base64.b64decode(o.get('data', ''), validate=True)
            except Exception:
                return {'erreur': 'données illisibles'}
            if quoi == 'Filesystem.appendFile':
                if p not in self.fichiers:
                    return {'erreur': 'File does not exist'}
                self.fichiers[p] += d; return {}
            if not o.get('recursive') and '/' in p and not dossier(p.rsplit('/', 1)[0]):
                return {'erreur': 'Missing parent directory'}
            self.fichiers[p] = d; return {'uri': uri(p)}
        if quoi == 'Filesystem.stat':
            if p in self.fichiers:
                return {'name': p.rsplit('/', 1)[-1], 'type': 'file', 'size': len(self.fichiers[p]), 'mtime': 1, 'ctime': 1, 'uri': uri(p)}
            if dossier(p):
                return {'name': p.rsplit('/', 1)[-1], 'type': 'directory', 'size': 0, 'mtime': 1, 'ctime': 1, 'uri': uri(p)}
            return {'erreur': 'File does not exist'}
        if quoi == 'Filesystem.readdir':
            if not dossier(p):
                return {'erreur': 'Folder does not exist'}
            noms = sorted({k[len(p) + 1:].split('/')[0] for k in self.fichiers if k.startswith(p + '/')})
            return {'files': [{'name': n, 'type': 'file' if p + '/' + n in self.fichiers else 'directory', 'size': 0, 'mtime': 1, 'ctime': 1, 'uri': uri(p + '/' + n)} for n in noms]}
        if quoi == 'Filesystem.rmdir':
            if not dossier(p):
                return {'erreur': 'Folder does not exist'}
            if not o.get('recursive'):
                return {'erreur': 'Folder is not empty'}
            for k in [k for k in self.fichiers if k.startswith(p + '/')]:
                del self.fichiers[k]
            return {}
        if quoi == 'WebView.getServerBasePath':
            return {'path': self.base}
        if quoi in ('WebView.setServerBasePath', 'WebView.setServerAssetPath'):
            self.base = o.get('path', ''); return {}      # comme le vrai : aucun contrôle, la page se recharge ensuite
        if quoi == 'WebView.persistServerBasePath':
            self.retenu = self.base; return {}
        if quoi == 'App.getInfo':
            return {'name': 'Chez Odette', 'id': 'com.fargati.chezodette', 'build': '77', 'version': V0}
        return {}


TEL = Telephone()


class Appli(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] not in ('/', '/index.html'):
            self.send_error(404); return
        data = TEL.page()
        if data is None:
            self.send_error(404); return
        self.send_response(200)
        self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(data))); self.end_headers(); self.wfile.write(data)

    def do_POST(self):
        o = json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
        data = json.dumps(TEL.natif(self.path[len('/natif/'):], o)).encode() if self.path.startswith('/natif/') else b'{}'
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(data)))
        self.end_headers(); self.wfile.write(data)

    def log_message(self, *a):
        pass


def serveur(H):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d' % s.server_address[1]


APPLI = serveur(Appli); SITE = serveur(Site)

# le faux Capacitor : les modules WebView, Filesystem et App répondent par le téléphone ; changer de dossier recharge la page
FAUX = """window.__capL={}; window.__capCalls=[];
window.Capacitor={ getPlatform:()=>'android', addListener:(p,e,cb)=>{ window.__capL[p+'.'+e]=cb; return {remove(){}}; },
 nativePromise:(p,m,o)=>{ window.__capCalls.push(p+'.'+m);
  if(p==='Filesystem'||p==='WebView'||(p==='App'&&m==='getInfo'))
   return fetch('/natif/'+p+'.'+m,{method:'POST',body:JSON.stringify(o||{})}).then(r=>r.json()).then(r=>{ if(r&&r.erreur) throw new Error(r.erreur);
    if(p==='WebView'&&(m==='setServerBasePath'||m==='setServerAssetPath')) setTimeout(()=>location.replace('/'),20); return r; });
  return Promise.resolve({}); } };"""
# sur chaque page : l'adresse du site et les délais d'essai ; les messages affichés ; et, quand la page s'en va, si son jeu avait démarré
SUIVI = """window.__MAJ_URL=localStorage.getItem('__t_url')||''; try{ window.__MAJ_T=JSON.parse(localStorage.getItem('__t_t')||'{}'); }catch(e){}
window.__toasts=[]; new MutationObserver(()=>{ const t=document.getElementById('toast'), s=t&&t.textContent;
  if(s&&window.__toasts[window.__toasts.length-1]!==s) window.__toasts.push(s); }).observe(document,{subtree:true,childList:true,characterData:true});
window.addEventListener('pagehide',()=>{ try{ let j=false; try{ j=!!window.__dbg('typeof state!=="undefined"&&!!state'); }catch(e){}
  sessionStorage.setItem('__t_pages',(sessionStorage.getItem('__t_pages')||'')+(window.__maj?window.__maj.v:'?')+(j?':jeu ':':rien ')); }catch(e){} });"""
PRET = "(v)=>document.readyState==='complete'&&!!document.body&&!document.getElementById('splash')&&!!window.__maj&&typeof window.__dbg==='function'&&(!v||window.__maj.v===v)"
ETAT = ("JSON.stringify({v:__maj.v,actif:__maj.actif,etat:__maj.etat,res:__maj.res,pret:__maj.pret,essai:__maj.essai,journal:__maj.journal,"
        "s:JSON.parse(localStorage.getItem('bv_maj')||'{}'),toasts:(window.__toasts||[]).join(' | '),pages:sessionStorage.getItem('__t_pages')||''})")


async def telephone(p, site, regl=None, appli=True, erreurs=True):
    """Un téléphone tout neuf (stockage vide, appli tout juste installée) qui connaît l'adresse « site » pour ses mises à jour."""
    TEL.raz()
    b = await navigateur(p)
    ctx = await b.new_context(viewport={'width': 360, 'height': 684}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    adresse = site if site.startswith('http') else SITE + '/' + site + '/'
    init = "localStorage.setItem('bv_lang','fr'); localStorage.setItem('__t_url',%s); localStorage.setItem('__t_t',%s);" % (json.dumps(adresse), json.dumps(json.dumps(regl or {})))
    await pg.add_init_script(init_partie(SV, init) + "\n" + SUIVI + ("\n" + FAUX if appli else ''))
    if erreurs:
        R.suivre(pg, site)
    return b, pg


async def ouvrir(pg, attendu=None, delai=150000):
    """Lance l'appli et attend que le jeu soit prêt, dans la version attendue (la page peut se recharger entre-temps)."""
    TEL.froid()
    await pg.goto(APPLI + '/', wait_until='commit', timeout=120000)
    await pret(pg, attendu, delai)


async def pret(pg, attendu=None, delai=150000):
    fin = time.time() + delai / 1000
    while True:
        try:
            await pg.wait_for_function(PRET, arg=attendu, timeout=max(1000, (fin - time.time()) * 1000)); break
        except Exception as e:
            if time.time() > fin or 'Timeout' in str(e):
                raise
            await pg.wait_for_timeout(300)      # la page vient de se recharger : on reprend l'attente
    await pg.wait_for_timeout(600)


async def etat(pg):
    return json.loads(await pg.evaluate(ETAT))


async def attendre(pg, cond, delai=40):
    """Attend qu'une condition (sur l'état du noyau et du téléphone) soit vraie ; rend le dernier état lu."""
    e = {}
    for _ in range(delai * 4):
        try:
            e = await etat(pg)
            if cond(e):
                break
        except Exception:
            pass
        await pg.wait_for_timeout(250)
    return e


async def reglages(pg, voulu=None):
    """Le texte de Réglages → Partie, et ses boutons de mise à jour. Avec `voulu`, on laisse à une machine lente le temps d'afficher cette phrase."""
    D = DD(pg)
    for i in range(20):
        await D("(()=>{ " + PASSER + "; openPanel('settings','partie'); return 1 })()"); await pg.wait_for_timeout(500)
        r = json.loads(await D("JSON.stringify({txt:document.getElementById('mc').innerText,verif:!!document.querySelector('#mc [data-a=\"majVerif\"]'),inst:!!document.querySelector('#mc [data-a=\"majInst\"]')})"))
        if not voulu or voulu in r['txt']: break
    return r


async def a_jour(p):
    publier('pareil', V0)
    b, pg = await telephone(p, 'pareil')
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['res'] == 'ok')
    R.ok('rien de neuf : le jeu démarre, « à jour »', e['v'] == V0 and e['res'] == 'ok' and e['etat'] == '', (e['res'], e['journal']))
    R.ok('rien de neuf : rien n’est téléchargé ni écrit', SITES['pareil']['vu'] == ['version.json'] and not TEL.fichiers and TEL.base == 'public', (SITES['pareil']['vu'], TEL.appels))
    r = await reglages(pg)
    R.ok('Réglages → Partie : la ligne des mises à jour, avec « Vérifier »', 'Mises à jour automatiques' in r['txt'] and 'à jour' in r['txt'] and r['verif'] and not r['inst'], r['txt'][-400:])
    n = len(SITES['pareil']['vu'])
    await pg.click('#mc [data-a="majVerif"]'); await pg.wait_for_timeout(1500)
    R.ok('« Vérifier » interroge le site tout de suite', len(SITES['pareil']['vu']) == n + 1, SITES['pareil']['vu'])
    rap = await DD(pg)("avisReport()")
    R.ok('le rapport pour les développeurs dit où en sont les mises à jour', 'Mises à jour : v' + V0 in rap, rap[-300:])
    await b.close()


async def nouvelle(p):
    publier('v90', '7.99.90'); publier('v95', '7.99.95')
    b, pg = await telephone(p, 'v90')
    await ouvrir(pg, '7.99.90')
    e = await attendre(pg, lambda e: not e['essai'] and TEL.retenu == TEL.base and 'mettre à jour' in e['toasts'])
    D = DD(pg)
    R.ok('une version plus récente s’installe dès le lancement', e['v'] == '7.99.90', (e['v'], e['journal']))
    R.ok('le fichier écrit sur le téléphone est celui du site, octet pour octet', TEL.fichiers.get('maj/7.99.90/index.html') == SITES['v90']['page'],
         (len(TEL.fichiers.get('maj/7.99.90/index.html') or b''), len(SITES['v90']['page'])))
    R.ok('il est écrit par morceaux', TEL.appels.count('Filesystem.appendFile') >= 5 and TEL.appels.count('Filesystem.writeFile') == 1, (TEL.appels.count('Filesystem.writeFile'), TEL.appels.count('Filesystem.appendFile')))
    R.ok('le jeu est servi depuis le dossier téléchargé', TEL.base == DOSSIERS + '/maj/7.99.90', TEL.base)
    R.ok('une fois démarrée, la nouvelle version est retenue par l’appli', TEL.retenu == DOSSIERS + '/maj/7.99.90' and not e['essai'] and 'essai' not in e['s'], (TEL.retenu, e['s']))
    R.ok('l’ancienne version n’a pas démarré son jeu avant de céder la place', V0 + ':rien' in e['pages'] and V0 + ':jeu' not in e['pages'], e['pages'])
    R.ok('le joueur est prévenu', 'mettre à jour' in e['toasts'], e['toasts'])
    niv = await D("state.level")
    R.ok('la partie est intacte', niv == NIV, niv)
    # relance : rien à refaire
    n = TEL.appels.count('Filesystem.writeFile')
    await ouvrir(pg, '7.99.90')
    e = await attendre(pg, lambda e: e['res'] == 'ok')
    R.ok('au lancement suivant : la même version, sans rien télécharger', e['v'] == '7.99.90' and e['res'] == 'ok' and TEL.appels.count('Filesystem.writeFile') == n and SITES['v90']['vu'].count('index.html') == 1, (e['res'], SITES['v90']['vu']))
    # la version téléchargée se met à jour à son tour (c'est son propre noyau qui travaille)
    await pg.evaluate("localStorage.setItem('__t_url',%s)" % json.dumps(SITE + '/v95/'))
    await ouvrir(pg, '7.99.95')
    e = await attendre(pg, lambda e: not e['essai'] and TEL.retenu == DOSSIERS + '/maj/7.99.95' and sorted(TEL.fichiers) == ['maj/7.99.95/index.html'])
    R.ok('une version téléchargée sait se mettre à jour à son tour', e['v'] == '7.99.95' and TEL.retenu == DOSSIERS + '/maj/7.99.95', (e['v'], TEL.retenu, e['journal']))
    R.ok('le dossier de la version dépassée est effacé', sorted(TEL.fichiers) == ['maj/7.99.95/index.html'], sorted(TEL.fichiers))
    # un APK réinstallé (plus ancien que la version téléchargée) : la version téléchargée est reprise aussitôt, sans réseau
    await pg.evaluate("localStorage.setItem('__t_url',%s); sessionStorage.removeItem('__t_pages')" % json.dumps(MORT))
    TEL.reinstalle()
    await pg.goto(APPLI + '/', wait_until='commit', timeout=120000); await pret(pg, '7.99.95')
    e = await attendre(pg, lambda e: not e['essai'] and TEL.retenu == DOSSIERS + '/maj/7.99.95')
    R.ok('appli réinstallée : la version téléchargée est reprise sans réseau, avant que l’ancienne ne touche à la partie',
         e['v'] == '7.99.95' and TEL.retenu == DOSSIERS + '/maj/7.99.95' and V0 + ':rien' in e['pages'] and V0 + ':jeu' not in e['pages'], (e['v'], TEL.retenu, e['pages']))
    await b.close()


async def abimee(p):
    publier('abime', '7.99.91', sha='0' * 64)
    b, pg = await telephone(p, 'abime')
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['res'] == 'err')
    R.ok('téléchargement abîmé : refusé, le jeu garde sa version', e['v'] == V0 and e['res'] == 'err' and 'pret' not in e['s'] and not TEL.fichiers and TEL.base == 'public', (e['res'], e['journal'], sorted(TEL.fichiers)))
    r = await reglages(pg, 'n’a pas abouti')
    R.ok('téléchargement abîmé : Réglages le dit', 'n’a pas abouti' in r['txt'], r['txt'][-300:])
    await b.close()


def rates(e, v='7.99.92'):
    """Combien de démarrages ratés le noyau a comptés pour cette version."""
    return ((e.get('s') or {}).get('rate') or {}).get(v, 0)


async def cassee(p):
    publier('casse', '7.99.92', page=version('7.99.92', casse=True)); publier('v95', '7.99.95')
    b, pg = await telephone(p, 'casse', regl={'gardeErr': 3, 'garde': 15}, erreurs=False)
    faute = []
    pg.on('pageerror', lambda x: None if 'version cassee' in str(x) else faute.append(str(x)[:200]))
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['v'] == V0 and 'WebView.setServerAssetPath' in TEL.appels and 'démarrer' in e['toasts'], 60)
    R.ok('version qui ne démarre pas : l’appli revient d’elle-même à la précédente', e['v'] == V0 and TEL.base == 'public' and TEL.retenu == '' and '7.99.92:rien' in e['pages'], (e['v'], TEL.base, e['pages'], e['journal']))
    R.ok('… le raté est compté, et le joueur prévenu', rates(e) == 1 and 'essai' not in e['s'] and 'démarrer' in e['toasts'], (e['s'], e['toasts']))
    niv = await DD(pg)("state.level")
    R.ok('… la partie est intacte', niv == NIV, niv)
    # relance aussitôt : pas de nouvel essai dans la foulée
    n = TEL.appels.count('WebView.setServerBasePath')
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['res'] == 'pret')
    R.ok('… pas de nouvel essai au lancement suivant', e['v'] == V0 and TEL.appels.count('WebView.setServerBasePath') == n, (e['v'], e['res']))
    r = await reglages(pg)
    R.ok('… Réglages propose « Installer »', r['inst'] and 'prête' in r['txt'], r['txt'][-300:])
    # second essai, demandé par le joueur : second raté, la version est laissée de côté
    await pg.evaluate("sessionStorage.removeItem('__t_pages')")
    await pg.click('#mc [data-a="majInst"]')
    await pg.wait_for_timeout(1500)
    await pret(pg, V0)
    e = await attendre(pg, lambda e: e['v'] == V0 and rates(e) == 2, 60)
    R.ok('« Installer » relance l’essai ; au second raté la version est laissée de côté', rates(e) == 2 and e['pret'] == '' and '7.99.92:rien' in e['pages'], (e['s'], e['pret'], e['pages']))
    n = TEL.appels.count('WebView.setServerBasePath')
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['res'] == 'rate')
    r = await reglages(pg)
    R.ok('… elle n’est plus essayée, et Réglages l’explique', e['res'] == 'rate' and TEL.appels.count('WebView.setServerBasePath') == n and 'n’a pas démarré sur ce téléphone' in r['txt'] and not r['inst'], (e['res'], r['txt'][-300:]))
    # … mais pas pour toujours : passé le délai (un jour ; ici deux secondes), elle a droit à un nouvel essai
    await pg.evaluate("localStorage.setItem('__t_t',%s); sessionStorage.removeItem('__t_pages')" % json.dumps(json.dumps({'gardeErr': 3, 'garde': 15, 'blocage': 1500, 'pause': 1000})))
    await pg.wait_for_timeout(2000)
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['v'] == V0 and rates(e) >= 3, 90)       # le délai est ici de 1,5 s : une machine lente peut avoir le temps d'un essai de plus
    R.ok('… passé le délai de mise à l’écart, elle a droit à un nouvel essai (un plantage du téléphone n’est pas toujours sa faute)',
         rates(e) >= 3 and TEL.appels.count('WebView.setServerBasePath') == n + rates(e) - 2 and '7.99.92:rien' in e['pages'], (e['s'].get('rate'), TEL.appels.count('WebView.setServerBasePath'), n, e['pages']))
    # la version suivante, saine, s'installe
    await pg.evaluate("localStorage.setItem('__t_url',%s)" % json.dumps(SITE + '/v95/'))
    await ouvrir(pg, '7.99.95')
    e = await attendre(pg, lambda e: not e['essai'] and TEL.retenu == DOSSIERS + '/maj/7.99.95')
    R.ok('… et la version suivante, saine, s’installe', e['v'] == '7.99.95' and TEL.retenu == DOSSIERS + '/maj/7.99.95', (e['v'], TEL.retenu, e['journal']))
    R.ok('aucune autre erreur JavaScript', not faute, faute[:3])
    await b.close()


async def appli_ancienne(p):
    publier('apk', '7.99.93', apk='9.0.0')
    b, pg = await telephone(p, 'apk')
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['res'] == 'apk')
    r = await reglages(pg)
    R.ok('version qui demande une appli plus récente : pas installée, et Réglages le dit', e['v'] == V0 and e['res'] == 'apk' and not TEL.fichiers and SITES['apk']['vu'] == ['version.json'] and 'nouvelle appli' in r['txt'], (e['res'], SITES['apk']['vu'], r['txt'][-300:]))
    await b.close()


async def lent(p):
    # le site ne répond pas : le jeu n'attend pas
    publier('muet', '7.99.90', attente=40)
    b, pg = await telephone(p, 'muet')
    t = time.time()
    await ouvrir(pg, V0)
    e = await etat(pg)
    R.ok('site qui ne répond pas : le jeu démarre sans l’attendre', SITES['muet']['repondu'] == 0 and e['v'] == V0 and time.time() - t < 38, (round(time.time() - t), e['etat'], e['res']))
    e = await attendre(pg, lambda e: e['res'] == 'net', 20)
    r = await reglages(pg)
    R.ok('… et Réglages parle de connexion', e['res'] == 'net' and 'Pas de connexion' in r['txt'], (e['res'], r['txt'][-300:]))
    await b.close()
    # téléchargement lent : le jeu démarre, la version arrive pendant qu'on joue, et s'installe au retour dans l'appli
    publier('lourd', '7.99.90', attente_page=25)
    b, pg = await telephone(p, 'lourd', regl={'dlMax': 1500})
    await ouvrir(pg, V0)
    e = await etat(pg)
    R.ok('téléchargement lent : le jeu démarre pendant qu’il continue', e['v'] == V0 and e['etat'] in ('charge', 'installe') and TEL.base == 'public', (e['etat'], e['res']))
    e = await attendre(pg, lambda e: e['pret'] == '7.99.90' and 'prête' in e['toasts'], 60)
    R.ok('… la version arrive pendant qu’on joue : rien ne bouge, le joueur est prévenu', e['v'] == V0 and e['pret'] == '7.99.90' and TEL.base == 'public' and 'prête' in e['toasts'], (e['pret'], e['toasts'], e['journal']))
    D = DD(pg)
    await D(PASSER)
    await D("appPause(); appResume(); 1"); await pg.wait_for_timeout(1200)
    e = await etat(pg)
    R.ok('… un aller-retour rapide hors de l’appli ne déclenche rien', e['v'] == V0 and TEL.base == 'public', e['v'])
    await D("state.coins=424242; appPause(); majT=Date.now()-130000; appResume(); 1")
    await pg.wait_for_timeout(1500)
    await pret(pg, '7.99.90')
    e = await attendre(pg, lambda e: not e['essai'] and TEL.retenu == DOSSIERS + '/maj/7.99.90')
    c = await DD(pg)("state.coins")
    R.ok('… au retour après une vraie pause, elle s’installe, partie sauvegardée', e['v'] == '7.99.90' and TEL.retenu == DOSSIERS + '/maj/7.99.90' and c >= 424242, (e['v'], TEL.retenu, c))
    await b.close()


async def reseau_lent_puis_bon(p):
    # comme sur l'émulateur Android au premier lancement : la première demande n'aboutit pas à temps, la suivante oui
    publier('reveil', '7.99.90', attentes=[9])
    b, pg = await telephone(p, 'reveil', regl={'delaiFiche': 2500, 'reprises': [2000, 2000, 2000]})
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['pret'] == '7.99.90' and 'prête' in e['toasts'], 60)
    R.ok('premier essai trop lent : le jeu démarre, puis un nouvel essai trouve la version tout seul', e['v'] == V0 and e['pret'] == '7.99.90' and TEL.base == 'public' and any('réseau' in l for l in e['journal']), (e['pret'], e['journal']))
    await ouvrir(pg, '7.99.90')
    e = await attendre(pg, lambda e: not e['essai'] and TEL.retenu == DOSSIERS + '/maj/7.99.90')
    R.ok('… et elle s’installe au lancement suivant, sans rien retélécharger', e['v'] == '7.99.90' and TEL.retenu == DOSSIERS + '/maj/7.99.90' and SITES['reveil']['vu'].count('index.html') == 1, (e['v'], TEL.retenu, SITES['reveil']['vu']))
    await b.close()


async def hors_ligne(p):
    b, pg = await telephone(p, MORT)
    await ouvrir(pg, V0)
    e = await attendre(pg, lambda e: e['res'] == 'net')
    R.ok('sans réseau : le jeu démarre comme d’habitude', e['v'] == V0 and e['res'] == 'net' and TEL.base == 'public', (e['res'], e['journal']))
    await b.close()


async def sur_le_web(p):
    publier('web', '7.99.90')
    b, pg = await telephone(p, 'web', appli=False)
    await ouvrir(pg, V0)
    e = await etat(pg)
    r = await reglages(pg)
    R.ok('sur le web : aucune recherche, rien dans les Réglages', e['actif'] is False and SITES['web']['vu'] == [] and 'Mises à jour' not in r['txt'], (e['actif'], SITES['web']['vu']))
    await b.close()


async def main():
    async with async_playwright() as p:
        for f in (a_jour, nouvelle, abimee, cassee, appli_ancienne, lent, reseau_lent_puis_bon, hors_ligne, sur_le_web):
            try:
                await f(p)
            except Exception as x:
                R.ok(f.__name__ + ' : le scénario va au bout', False, repr(x)[:300])
    R.fin()

asyncio.run(main())
