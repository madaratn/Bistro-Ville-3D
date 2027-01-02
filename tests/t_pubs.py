# Les emplacements de pub en aperçu (v0.99.96, src/pubs.js) : invisibles pour un joueur, cinq places une fois l'aperçu allumé,
# aucune pièce donnée, aucun envoi ; trois langues, plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, url, PRET, D as DD, charger

R = Resultats('emplacements de pub')
TITRE = {'fr': 'Emplacements de pub', 'en': 'Ad slots', 'es': 'Espacios publicitarios'}
TAILLES = ((360, 840), (690, 800))
FRANCAIS = ('Essayer', 'par jour', 'Doubler', 'attente', 'Aperçu', 'Récompense', 'vidéo de', 'joueurs', 'équipe')
TIENT = """s=>{ const M=document.querySelector(s), r=M.getBoundingClientRect(); return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&![...M.querySelectorAll('*')].some(x=>x.getBoundingClientRect().right>innerWidth+1||(x.matches('b,em,button,.t,.sub,p')&&x.scrollWidth>x.clientWidth+2&&x.id!=='mx'&&getComputedStyle(x).display!=='inline')); }"""


async def ouvrir(b, w, h, langue='fr', on=True, sv=None):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    pg = await ctx.new_page(); R.suivre(pg, '%s %d' % (langue, w)); D = DD(pg)
    await pg.add_init_script(init_partie(sv or partie(), "localStorage.setItem('bv_lang','%s');%s" % (langue, "localStorage.setItem('bv_pubs','1');" if on else '')))
    await charger(pg, jeu_debug(), 1000)
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D("render=function(){}; update=function(){}; 1")
    return ctx, pg, D


PLACES = lambda pg: pg.evaluate("[...document.querySelectorAll('#mc [data-pub]')].map(e=>e.dataset.pub)")
SITU = "state.en.v=5; dayOf().rush=RUSH_MAX; state.mat={stove:{l:1,a:Date.now(),d:7200}}; dayOf().inc.tip=120; 1"


async def places(pg, D, photo=True):
    vus = []
    await D(SITU)
    for p in ('daily', 'mat'):
        await D("openPanel('%s'); 1" % p); await pg.wait_for_timeout(300); vus += await PLACES(pg)
        if photo: await pg.screenshot(path=os.path.join(SORTIE, 'pubs_%s_%d.png' % (p, pg.viewport_size['width'])))
        await D("closeModal(); 1")
    await D("modalQ.length=0; if(state.im) state.im.ech=1; dayEnd(); 1"); await pg.wait_for_timeout(700)
    for _ in range(4):
        if await D("!!document.querySelector('#mc .bilan')"): break
        await D("closeModal(); 1"); await pg.wait_for_timeout(400)
    vus += await PLACES(pg)
    if photo: await pg.screenshot(path=os.path.join(SORTIE, 'pubs_bilan_%d.png' % pg.viewport_size['width']))
    return vus


async def retour(pg, D):
    await D("modalQ.length=0; closeModal(); const d=dayOf(); d.night=false; d.closing=false; d.t=300; d.inc.food=3000; state.open=true; ev=null; 1"); await pg.wait_for_timeout(300)
    g = await D("imAbsence(600)"); await pg.wait_for_timeout(500)
    return g, await PLACES(pg)


async def joueur(b):
    # un joueur ordinaire
    ctx, pg, D = await ouvrir(b, 360, 840, on=False)
    v = await places(pg, D); g, r = await retour(pg, D)
    R.ok('sans l’aperçu, un joueur ne voit aucune place, même au retour', v == [] and r == [] and g > 0, [v, r, g])
    await D("modalQ.length=0; openPanel('settings','jeu'); 1"); R.ok('ni la ligne dans Réglages', not await D("!!document.querySelector('#mc [data-v=pubs]')"))
    await D("openPanel('settings','partie'); 1"); await pg.wait_for_timeout(300)
    n = pg.locator('#mc>p.sub.center:last-child'); await n.scroll_into_view_if_needed()
    for _ in range(5): await n.tap()
    R.ok('cinq touchers sur le numéro de version l’allument', await D("pubOn&&ui.panel==='pubs'&&localStorage.getItem('bv_pubs')==='1'"))
    await D("ACT.puboff(); 1"); R.ok('« Masquer l’aperçu » l’éteint', await D("!pubOn&&!localStorage.getItem('bv_pubs')"))
    await pg.goto(url(jeu_debug()) + '?pubs', wait_until='commit'); await pg.wait_for_function(PRET, timeout=150000)
    R.ok('l’adresse du jeu suivie de ?pubs l’allume aussi', await D("pubOn")); await ctx.close()


async def apercu(b, w, h):
    ctx, pg, D = await ouvrir(b, w, h)
    v = await places(pg, D); g, r = await retour(pg, D)
    R.ok('%d : les cinq places sont là' % w, sorted(v) == ['bilan', 'energie', 'mat', 'rush'] and r == ['retour'], [v, r])
    await pg.screenshot(path=os.path.join(SORTIE, 'pubs_retour_%d.png' % w))
    if w == 360:
        await D("modalQ.length=0; closeModal(); state.level=4; 1"); R.ok('rien avant le niveau 5', await places(pg, D, False) == [])
    await ctx.close()


async def langue(b, lg, w, h):
    nom = '%s %d' % (lg, w); ctx, pg, D = await ouvrir(b, w, h, lg); req = []; pg.on('request', lambda q: req.append(q.url) if q.url.startswith('http') else None)
    await D("openPanel('pubs'); 1"); await pg.wait_for_timeout(500)
    t = await pg.evaluate("document.querySelector('#modal .sheet').innerText")
    R.ok(nom + ' : la liste, traduite et sans débordement', TITRE[lg] in t and (lg == 'fr' or not any(m in t for m in FRANCAIS)) and await pg.evaluate(TIENT, '#modal .sheet'), t)
    await pg.screenshot(path=os.path.join(SORTIE, 'pubs_liste_%s_%d.png' % (lg, w)))
    av = await D("JSON.stringify([state.coins,state.en.v,state.inv,state.mat])")
    await pg.tap('#mc [data-v=bilan]'); await pg.wait_for_timeout(300); t = await pg.evaluate("document.getElementById('pubV').innerText")
    await pg.screenshot(path=os.path.join(SORTIE, 'pubs_video_%s_%d.png' % (lg, w)))
    R.ok(nom + ' : l’écran fictif, traduit et entier', (lg == 'fr' or not any(m in t for m in FRANCAIS)) and await pg.evaluate(TIENT, '#pubV'), t)
    await D("appBack(); 1"); R.ok(nom + ' : il ne se ferme pas avant la fin', await D("!!pubEl"))
    await pg.wait_for_selector('#pubV button:not([disabled])', timeout=20000)
    if w == 360: await D("appBack(); 1")
    else: await pg.tap('#pubV button')
    R.ok(nom + ' : il se ferme, la partie n’a rien gagné et rien n’est envoyé', await D("!pubEl&&ui.panel==='pubs'") and av == await D("JSON.stringify([state.coins,state.en.v,state.inv,state.mat])") and not req, req)
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p); jeu_debug()
        T = [joueur(b)] + [apercu(b, *t) for t in TAILLES] + [langue(b, lg, *t) for lg in TITRE for t in TAILLES]
        for i in range(0, len(T), 3): await asyncio.gather(*T[i:i + 3])      # trois à la fois : la fausse vidéo dure cinq secondes
        await b.close()
    R.fin()

asyncio.run(main())
