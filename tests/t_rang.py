# Le classement des vrais joueurs (src/rang.js, server/classement/worker.js) : rien ne part sans accord, deux joueurs se voient, on peut se retirer.
import asyncio, json, os, socket, subprocess, urllib.request, urllib.error
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, RACINE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('classement des vrais joueurs')
s = socket.socket(); s.bind(('127.0.0.1', 0)); PORT = s.getsockname()[1]; s.close()
URL = os.environ.get('RANG_ESSAI') or 'http://127.0.0.1:%d' % PORT      # RANG_ESSAI : l'adresse d'un « wrangler dev » déjà lancé
VIDE = "(()=>{ modalQ.length=0; closeModal(); return 1; })()"


def api(ou, o):
    q = urllib.request.Request(URL + '/api/' + ou, data=json.dumps(o).encode(), headers={'Content-Type': 'application/json'})
    try: return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(q, timeout=10).read())
    except urllib.error.HTTPError as e: return e.code


async def cases(pg, n):
    """Le bandeau se remet en place une fois par seconde, plus tard sur une machine lente : on attend le bon nombre de cases."""
    try: await pg.wait_for_function("n=>document.querySelectorAll('.bdI').length===n", arg=n, timeout=15000)
    except Exception: pass
    return await pg.evaluate("()=>document.querySelectorAll('.bdI').length")


async def joueur(b, langue, w, h, nom, url=URL):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, nom); D = DD(pg); envois = []
    pg.on('request', lambda q: envois.append((q.url, q.post_data)) if '/api/' in q.url else None)
    await pg.add_init_script("window.__RANG_URL=%s;" % json.dumps(url) + init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 800); await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D(VIDE)
    await D("(()=>{ update=function(){}; state.name=%s; return 1; })()" % json.dumps(nom))
    await pg.wait_for_function("()=>document.body.classList.contains('bd')", timeout=30000)
    return ctx, pg, D, envois


def serveur():
    wk = api('top', {})['wk']; k = lambda c: c * 40; f = lambda c, n, p, **o: api('score', dict({'s': k(c), 'n': n, 'lv': 5, 'p': p, 'wk': wk}, **o))
    a = f('a', 'Le Zinc', 50); R.ok('serveur : ma fiche et mon rang', a['moi']['rang'] == 1 and a['moi']['p'] == 50, a)
    b = f('b', 'Chez Bob', 999999); R.ok('serveur : pas de bond de points', b['moi']['p'] <= 600 and b['moi']['rang'] == 1, b['moi'])
    R.ok('serveur : ni clé ni empreinte de clé reconnaissable dans la réponse', k('a') not in json.dumps(b))
    R.ok('serveur : autre semaine, zéro point', f('c', 'Vieux', 400, wk='w1')['moi']['p'] == 0)
    n = [f(c, x, 1)['moi']['n'] for c, x in (('d', 'P.u.t.a.i.n'), ('e', '<b>Chez Léa'), ('f', 'www.pub.com'), ('0', 'La Dispute'), ('1', 'C0nnard'))]
    R.ok('serveur : noms nettoyés, sans punir un vrai nom', n == ['Bistrot', 'bChez Léa', 'Bistrot', 'La Dispute', 'Bistrot'], n)
    ib = next(x['id'] for x in b['top'] if x.get('me'))
    R.ok('serveur : signaler demande de participer', api('signale', {'s': k('9'), 'id': ib}) == 403)
    for c in 'aacd': api('signale', {'s': k(c), 'id': ib})
    R.ok('serveur : trois signalements cachent le nom', next(x['n'] for x in api('top', {})['top'] if x['id'] == ib) == 'Bistrot')
    R.ok('serveur : demandes tordues refusées', [api('score', {'s': 'x'}), api('score', []), api('rien', {'s': k('a')}), api('score', {'s': k('a'), 'n': 'x' * 2000})] == [400, 400, 404, 413])
    # l'aménagement : des meubles et des nombres, jamais de texte libre ; il part avec la fiche
    ia = next(x['id'] for x in api('top', {'s': k('a')})['top'] if x.get('me')); d = {'size': 99, 'floor': 1, 'wall': 2, 'n': 'texte', 'kz': {'c': 'nw', 'w': 3, 'd': 3, 'x': 'texte'}, 'tiles': {'1,2': 3, 'un texte': 4}, 'wallObj': {'N': {'2': 'tableau', '3': 'du texte libre'}}, 'rugs': [], 'furn': [['table', 1, 2, 0], ['du texte libre', 1, 1, 0], ['chaise', -1, 2, 0]]}
    R.ok('serveur : aménagement refusé sans fiche, ou s’il est tordu', [api('plan', {'s': k('9'), 'd': d}), api('plan', {'s': k('a'), 'd': 'x'}), api('visite', {'s': k('a'), 'id': ia}), api('plan', {'s': k('a'), 'd': {'furn': [], 'x': 'x' * 30000}})] == [403, 400, 404, 413])
    api('plan', {'s': k('a'), 'd': d}); v = api('visite', {'s': k('c'), 'id': ia})['d']
    R.ok('serveur : aménagement rendu, débarrassé de tout texte', v['furn'] == [['table', 1, 2, 0]] and v['size'] == 16 and v['wallObj']['N'] == {'2': 'tableau'} and v['tiles'] == {'1,2': 3} and 'texte' not in json.dumps(v), v)
    R.ok('serveur : le classement dit qui se visite, et pas deux envois de suite', [x.get('v') for x in api('top', {})['top'] if x['id'] == ia] == [1] and api('plan', {'s': k('a'), 'd': d}) == 429)
    for c in 'abcdef01': api('retrait', {'s': k(c)})
    R.ok('serveur : retrait, plus aucune fiche ni aménagement', api('top', {})['top'] == [] and api('visite', {'s': k('c'), 'id': ia}) == 404)


async def main():
    p0 = None
    if not os.environ.get('RANG_ESSAI'):
        p0 = subprocess.Popen(['node', os.path.join(RACINE, 'server', 'classement', 'essai.mjs'), str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); p0.stdout.readline()
    try:
        serveur()
        async with async_playwright() as p:
            b = await navigateur(p)
            (c1, p1, D1, e1), (c2, p2, D2, e2), (c3, p3, D3, e3) = await asyncio.gather(joueur(b, 'fr', 360, 840, 'Le Zinc'), joueur(b, 'en', 690, 800, 'Menu'), joueur(b, 'es', 360, 840, 'Casa', ''))
            await p1.tap('.bdM'); await p1.wait_for_timeout(600)
            R.ok('le bandeau ouvre « Vrais joueurs », avec l’explication', await p1.evaluate("!!document.querySelector('#modal [data-a=rgon]')&&document.querySelector('#modal .vSeg .on').textContent==='Vrais joueurs'"))
            R.ok('sans accord : le serveur n’est jamais contacté', e1 == [] and e2 == [], (e1, e2))
            await p1.screenshot(path=os.path.join(SORTIE, 'rang-accord.png'))
            await D1("(()=>{ rgS().on=0; return 1; })()"); await p1.tap('#modal [data-a=rgon]'); await p1.wait_for_selector('.rgR.me', timeout=15000)
            o = json.loads(e1[0][1]); R.ok('ce qui part : clé, nom, niveau, points, semaine, rien d’autre', sorted(o) == ['ic', 'lv', 'n', 'p', 's', 'wk'] and o['n'] == 'Le Zinc' and o['p'] == 0, o)
            # v0.99.75 : seul au classement, une seule case, sans défilé ni bouton pause ; mes points montent sans attendre l'envoi suivant
            await D1(VIDE); await p1.wait_for_function("()=>document.getElementById('bdR').classList.contains('peu')", timeout=10000); await D1("state.served+=3; 1"); await p1.wait_for_timeout(2300); n1 = len(e1)
            t = await p1.evaluate("()=>[document.querySelectorAll('.bdI').length,document.querySelector('.bdW').scrollLeft,getComputedStyle(document.querySelector('.bdP')).visibility,document.querySelector('.bdM').innerText.includes('3 points'),document.querySelector('.bdI').innerText.includes('3 points')]")
            R.ok('seul au classement : une seule case, immobile, et trois points tout de suite', t == [1, 0, 'hidden', True, True] and n1 == 2, (t, n1)); await p1.screenshot(path=os.path.join(SORTIE, 'rang-seul.png'))
            await D1("(()=>{ openPanel('ville','rang'); return 1; })()")
            # le serveur garde le dernier score 20 secondes : le deuxième joueur a déjà servi 120 clients quand il s'inscrit (un seul envoi)
            await D2("(()=>{ const r=rgS(); r.wk=mpWk(); r.p=120; ACT.rgon(); openPanel('ville','rang'); return 1; })()")
            await p2.wait_for_function("()=>window.__dbg('!!RG.moi&&RG.moi.p===120&&!RG.vol')", timeout=15000)
            await D1("rgEnvoie(); 1"); await p1.wait_for_function("()=>document.querySelectorAll('.rgR').length===2", timeout=15000)
            t = await p1.evaluate("()=>[...document.querySelectorAll('.rgR')].map(r=>r.innerText.replace(/\\s+/g,' '))")
            R.ok('deux joueurs se voient, dans le bon ordre', 'Menu' in t[0] and '120' in t[0] and 'Le Zinc' in t[1], t)
            await p1.screenshot(path=os.path.join(SORTIE, 'rang-liste.png'))
            await p2.wait_for_selector('.rgR.me', timeout=10000)
            t = await p2.evaluate("()=>document.getElementById('mc').innerText"); R.ok('en anglais, et le nom « Menu » reste un nom', 'Real players' in t and 'Leave the leaderboard' in t and 'Menu' in t, t[:300])
            await p2.screenshot(path=os.path.join(SORTIE, 'rang-en-690.png'))
            await D1(VIDE); await p1.wait_for_function("()=>document.querySelector('.bdE').textContent==='Classement de la semaine'", timeout=10000)
            # la liste ne change qu'à la fin d'un tour de défilé (12 secondes au moins)
            try: await p1.wait_for_function("()=>document.querySelector('.bdT').textContent.includes('Menu')", timeout=40000)
            except Exception: pass
            await D2(VIDE); await p2.wait_for_timeout(1500); t = await p2.evaluate("()=>[document.querySelectorAll('.bdI').length,document.getElementById('bdR').className]"); u = await p1.evaluate("()=>[document.querySelectorAll('.bdI').length,document.getElementById('bdR').className]")
            R.ok('à deux : tout tient déplié, le défilé revient plié', t[0] in (1, 2) and t[1] == 'peu' and u == [4, ''], (t, u)); await p2.screenshot(path=os.path.join(SORTIE, 'rang-deux.png'))
            await p1.set_viewport_size({'width': 690, 'height': 800}); u = await cases(p1, 2); R.ok('déplier le téléphone : plus de double', u == 2, u)
            await p1.set_viewport_size({'width': 360, 'height': 840}); u = await cases(p1, 4); R.ok('replier le téléphone : le défilé reprend', u == 4, u)
            t = await p1.evaluate("()=>document.querySelector('.bdT').textContent"); R.ok('le bandeau ne montre plus que de vrais joueurs', 'Menu' in t and 'Le Zinc' in t and 'Cocotte' not in t, t[:200])
            # visiter le bistrot d'un vrai joueur, depuis le bandeau : c'est bien son aménagement
            pl = json.loads(next(x[1] for x in e2 if x[0].endswith('/api/plan'))); R.ok('l’aménagement part sans le nom ni le prénom', sorted(pl) == ['d', 's'] and sorted(pl['d']) == ['floor', 'furn', 'kz', 'rugs', 'size', 'tiles', 'v', 'wall', 'wallObj'], sorted(pl['d']))
            await D1("(()=>{ window.__m=JSON.stringify([state.furn,state.floor,state.size]); optS('bd',1); document.querySelector('.bdW').scrollLeft=0; return 1; })()"); await p1.wait_for_timeout(300)
            await p1.touchscreen.tap(200, 812); await p1.wait_for_timeout(500); await p1.screenshot(path=os.path.join(SORTIE, 'rang-fiche.png'))
            R.ok('la fiche du premier : « Menu », avec Visiter', await p1.evaluate("()=>{ const m=document.getElementById('mc'); return m.innerText.includes('Menu')&&!!m.querySelector('[data-a=vvisit]'); }"))
            await p1.tap('#mc [data-a=vvisit]'); await p1.wait_for_function("()=>__dbg('!!MP.vis&&!VZ.carte')", timeout=60000)
            vu = json.loads(await D1("JSON.stringify([state.name,state.furn.map(f=>[f.t,f.x,f.y,f.r||0]),state.size,Object.keys(state.tiles).length])"))
            R.ok('chez lui : son nom, ses meubles à leur place', vu[0] == 'Menu' and vu[1] == pl['d']['furn'] and vu[2] == pl['d']['size'] and vu[3] == len(pl['d']['tiles']), (vu[0], len(vu[1]), len(pl['d']['furn'])))
            R.ok('pas de coup de cœur qui n’arriverait nulle part', await p1.evaluate("!document.querySelector('#vbar [data-vb=like]')&&document.getElementById('vbar').innerText.includes('Menu')")); await p1.screenshot(path=os.path.join(SORTIE, 'rang-visite.png'))
            await D1('mpVisExit()'); await p1.wait_for_function("()=>__dbg(\"!MP.vis&&!VZ.carte&&mode==='play'\")", timeout=60000)
            R.ok('de retour : ma salle est intacte', await D1("window.__m===JSON.stringify([state.furn,state.floor,state.size])&&state.name==='Le Zinc'"))
            await D1(VIDE); await D1("save(); 1"); await D1("(()=>{ openPanel('ville','rang'); return 1; })()"); await p1.tap('#modal [data-a=rgoff]'); await p1.wait_for_timeout(300)
            R.ok('se retirer : une confirmation d’abord', await D1("rgOn()")); await p1.tap('#modal [data-a=rgoff]')
            await p1.wait_for_function("()=>window.__dbg('!state.rg.s')", timeout=15000)
            R.ok('retiré : fiche effacée sur le serveur, clé oubliée', [x['n'] for x in api('top', {})['top']] == ['Menu'], api('top', {}))
            await p1.wait_for_function("()=>document.querySelector('.bdE').textContent==='Classement · voisins du jeu'", timeout=10000)
            await D3("(()=>{ openPanel('ville','rang'); return 1; })()"); await p3.wait_for_timeout(400)
            R.ok('sans adresse de serveur : l’onglet n’existe pas, rien ne part', await p3.evaluate("!document.querySelector('#modal [data-v=v]')&&!!document.querySelector('#modal .vSeg')") and e3 == [])
            await b.close()
    finally:
        if p0: p0.kill()
    R.fin()

asyncio.run(main())
