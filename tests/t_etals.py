# Les étals de la place (v0.99.80) : un vrai toucher ouvre chacun des cinq étals et la fenêtre reste ouverte (le clic du même toucher
# tombait sur le fond et la refermait chez Albert et Zoé, dont la fenêtre est courte) ; toucher le fond ou la croix la ferme toujours ;
# les enseignes tiennent dans leur cadre ; dans la case verte du classement, le niveau et les points ont chacun leur ligne.
# Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('étals de la place')
VIDE = "(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"
ENSEIGNES = """JSON.stringify((()=>{ const P=CanvasRenderingContext2D.prototype, f=P.fillText, L=[]; P.fillText=function(t){ L.push([t,Math.round(this.measureText(t).width),this.canvas.width]); return f.apply(this,arguments); };
  try{ for(const k of 'lrya') signBoard(MK[k].n,'#000','#fff',2.3,.5); }finally{ P.fillText=f; } return L; })())"""
CASE = """()=>{ const n=document.querySelector('.bdM .bdN'), m=document.querySelector('.bdM').getBoundingClientRect(), L=[...n.children].map(e=>{ const r=document.createRange(); r.selectNodeContents(e); const b=r.getBoundingClientRect(); return [e.textContent,b.height<20,b.left>=m.left&&b.right<=m.right-2&&b.bottom<=m.bottom]; }); return L; }"""

FERME = "document.querySelector('#modal').classList.contains('hide')"
OUVERT = "ui.panel==='stall'&&ui.stall==='%s'"


async def attendre(pg, c):
    try: await pg.wait_for_function("c=>window.__dbg(c)", arg=c, timeout=15000)
    except Exception: pass      # la vérification qui suit le dira


async def cas(b, langue, w, h):
    nom = '%s %d×%d' % (langue, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, nom); D = DD(pg)
    if os.environ.get('LENT'): await (await ctx.new_cdp_session(pg)).send('Emulation.setCPUThrottlingRate', {'rate': float(os.environ['LENT'])})      # LENT=6 : comme sur une machine six fois plus lente
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000); await D(PASSER); await D(VIDE)
    etat = "JSON.stringify([ui.panel,ui.stall,!document.querySelector('#modal').classList.contains('hide')])"
    for k in 'lryaz':
        await D("(()=>{ modalQ.length=0; closeModal(); const K=life.keep.find(x=>x.k==='%s'); cam.tx=K.x; cam.tz=K.z+1.2; return 1; })()" % k)
        pt, avant = None, None
        for _ in range(200):      # la caméra arrive sur l'étal : une machine lente peut rester une seconde sans dessiner, donc on attend l'étal au milieu de l'écran, puis immobile
            await pg.wait_for_timeout(150); avant, pt = pt, json.loads(await D("JSON.stringify((()=>{ const K=life.keep.find(x=>x.k==='%s'); return toScreen(K.x,.7,K.z).slice(0,2).map(Math.round); })())" % k))
            if pt == avant and abs(pt[0] - w / 2) < w / 5: break
        await pg.touchscreen.tap(*pt); await attendre(pg, OUVERT % k); await pg.wait_for_timeout(500)      # ouverte, et toujours là une demi-seconde après
        e = json.loads(await D(etat)); R.ok('%s : l’étal « %s » s’ouvre d’un toucher et reste ouvert' % (nom, k), e == ['stall', k, True], (pt, e))
        if k == 'a': await pg.screenshot(path=os.path.join(SORTIE, 'etal-albert-%s-%d.png' % (langue, w)))
    await pg.touchscreen.tap(w // 2, 60); await attendre(pg, FERME)
    R.ok(nom + ' : toucher le fond ferme la fenêtre', not json.loads(await D(etat))[2])
    await D("openStall('a')"); await pg.wait_for_timeout(300); await pg.tap('#mc [data-a=go]'); await attendre(pg, "ui.panel==='market'")
    R.ok(nom + ' : les boutons de la fenêtre répondent', await D("ui.panel==='market'"))
    await pg.tap('#mx'); await attendre(pg, FERME)
    R.ok(nom + ' : la croix ferme la fenêtre', not json.loads(await D(etat))[2])
    L = json.loads(await D(ENSEIGNES)); R.ok(nom + ' : les enseignes tiennent dans leur cadre', len(L) == 4 and all(l <= W - 60 for _, l, W in L), L)
    await D("(()=>{ mpJoin(1); modalQ.length=0; closeModal(); state.level=10; mpS().p=123456; BDR.key=''; return 1; })()")
    await pg.wait_for_function("()=>document.querySelector('.bdM .bdN i')", timeout=15000); await pg.wait_for_timeout(300)
    e = await pg.evaluate(CASE); R.ok(nom + ' : case verte, niveau et points sur une ligne chacun', len(e) == 2 and all(x[1] and x[2] for x in e), e)
    await pg.screenshot(path=os.path.join(SORTIE, 'etal-case-%s-%d.png' % (langue, w))); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for w, h in ((360, 840), (690, 800)):
            await asyncio.gather(*[cas(b, l, w, h) for l in ('fr', 'en', 'es')])
        await b.close()
    R.fin()

asyncio.run(main())
