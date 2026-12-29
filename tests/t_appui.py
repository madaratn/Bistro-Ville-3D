# L'appui long dans la salle (v0.99.71) : 3 secondes sur un meuble, un objet du mur ou le sol ouvrent la déco dessus ;
# un toucher, un doigt qui glisse, un tutoriel ou une fenêtre ouverte ne l'ouvrent pas ; le panneau de la porte garde ses 2 secondes.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('la déco par appui long')
# (les bulles posées sur les clients prennent le toucher pour elles, et suivent la vue : on les retire pour viser les meubles)
VIDE = "(()=>{ update=function(){}; tipsTick=function(){}; modalQ.length=0; closeModal(); if(mode==='edit') exitEdit(); toggleOpen=function(){ window.__porte=1; }; if(!document.querySelector('#sansBulles')) document.head.insertAdjacentHTML('beforeend','<style id=sansBulles>#momov,#incov,#mepov{display:none!important}</style>'); return 1; })()"
# un point de l'écran où l'on touche vraiment l'objet (le canevas est dessus, aucun bouton devant)
POINT = """(()=>{ const libre=(x,y)=>x>30&&x<innerWidth-30&&document.elementFromPoint(x,y)===cv; const porte=(x,y)=>near(x,y,(DX+DXO+1)/2,1.02,S+.08,50); const quoi=%s;
 for(let y=90;y<innerHeight-120;y+=9) for(let x=36;x<innerWidth-36;x+=9){ if(!libre(x,y)||porte(x,y)) continue; const c=holdCible(x,y); if(!c) continue;
  if(quoi==='sol'?c.sol:quoi==='mur'?c.m:(c.f&&FURN[c.f.t].cat===quoi)) return JSON.stringify({x,y,id:c.f&&c.f.id,m:c.m||null}); } return 'null'; })()"""
ETAT = "JSON.stringify({mode,etab,sel:sel&&sel.id,wslot,barre:!document.querySelector('#editbar').classList.contains('hide'),anneau:!!holdEl&&holdEl.classList.contains('on'),pos:sel&&[sel.x,sel.y]})"


async def cas(b, langue, w, h):
    T = '%s %d×%d : ' % (langue, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, T); D = DD(pg)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000)
    mots = {'fr': 'au bout du doigt', 'en': 'at your fingertip', 'es': 'al alcance del dedo'}[langue]
    R.ok(T + '« Quoi de neuf ? » l’annonce', mots in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER); await D(VIDE); await pg.wait_for_timeout(500)
    cdp = await ctx.new_cdp_session(pg)

    async def calme():      # fermer la déco fait glisser la vue : on attend qu'elle soit posée (plus long sur une machine lente)
        a = None; n = 0
        for _ in range(80):
            await pg.wait_for_timeout(250); c = await D("[[0,0],[S,S],[0,S]].flatMap(p=>toScreen(p[0],0,p[1]).slice(0,2).map(Math.round)).join()+'/'+renderer.info.render.frame"); v, f = c.split('/')
            if a and v == a[0] and f != a[1]: n += 1
            elif not a or v != a[0]: n = 0
            a = (v, f)
            if n >= 3: return

    async def doigt(type_, *pts):
        await cdp.send('Input.dispatchTouchEvent', {'type': type_, 'touchPoints': [{'x': x, 'y': y, 'id': i} for i, (x, y) in enumerate(pts)]})
    etat = lambda: D(ETAT)
    lire = lambda s: json.loads(s)

    async def appui(p, ms, bouge=None):
        await doigt('touchStart', (p['x'], p['y']))
        if bouge:
            await pg.wait_for_timeout(900); await doigt('touchMove', (p['x'] + bouge, p['y']))
        await pg.wait_for_timeout(ms); e = lire(await etat()); await doigt('touchEnd'); await pg.wait_for_timeout(250)
        return e, lire(await etat())

    for quoi, etab in (('Tables', 'Tables'), ('Chaises', 'Chaises'), ('Cuisine', 'Cuisine'), ('mur', 'murs'), ('sol', 'sols')):
        await D(VIDE); await calme()
        p = lire(await D(POINT % json.dumps(quoi)))
        if not R.ok(T + quoi + ' : visible à l’écran', p): continue
        pos0 = await D("JSON.stringify(state.furn.map(f=>[f.id,f.x,f.y]))")
        await doigt('touchStart', (p['x'], p['y'])); await pg.wait_for_timeout(1500); m = lire(await etat())
        if quoi == 'Tables': await pg.screenshot(path=os.path.join(SORTIE, 'appui-%s-%d-anneau.png' % (langue, w)))
        R.ok(T + quoi + ' : l’anneau tourne, la déco attend', m['mode'] == 'play' and m['anneau'], m)
        try: await pg.wait_for_function("()=>window.__dbg('mode')==='edit'", timeout=9000)
        except Exception: pass
        await doigt('touchMove', (p['x'] + 40, p['y'] + 30)); await doigt('touchEnd'); await pg.wait_for_timeout(500); e = lire(await etat())
        bon = e['mode'] == 'edit' and e['barre'] and e['etab'] == etab and not e['anneau']
        bon = bon and (e['sel'] == p['id'] if p.get('id') is not None else e['wslot'] == p['m'] if quoi == 'mur' else not e['sel'])
        R.ok(T + quoi + ' : la déco s’ouvre dessus, au bon onglet', bon, (p, e))
        R.ok(T + quoi + ' : le doigt qui se relève ne déplace rien', pos0 == await D("JSON.stringify(state.furn.map(f=>[f.id,f.x,f.y]))"))
        await pg.screenshot(path=os.path.join(SORTIE, 'appui-%s-%d-%s.png' % (langue, w, quoi)))

    await D(VIDE); await calme()
    p = lire(await D(POINT % '"Tables"'))
    _, e = await appui(p, 120); R.ok(T + 'un toucher bref n’ouvre pas la déco', e['mode'] == 'play' and not e['anneau'], e)
    _, e = await appui(p, 1500); await pg.wait_for_timeout(2500); e = lire(await etat())
    R.ok(T + 'relâcher avant la fin annule', e['mode'] == 'play' and not e['anneau'], e)
    e, _ = await appui(p, 3300, bouge=45); R.ok(T + 'glisser le doigt déplace la vue, pas la déco', e['mode'] == 'play' and not e['anneau'], e)
    await D(VIDE); await calme(); p = lire(await D(POINT % '"Tables"'))
    e, _ = await appui(p, 3300, bouge=11); R.ok(T + 'un petit tremblement du doigt ne l’annule pas', e['mode'] == 'edit', e)
    await D(VIDE); await calme()
    await doigt('touchStart', (p['x'], p['y'])); await pg.wait_for_timeout(700); await doigt('touchStart', (p['x'], p['y']), (p['x'] + 90, p['y'] + 60)); await pg.wait_for_timeout(3300)
    e = lire(await etat()); await doigt('touchEnd'); R.ok(T + 'deux doigts (zoom) ne l’ouvrent pas', e['mode'] == 'play' and not e['anneau'], e)
    await D(VIDE); await calme(); g = await pg.evaluate("()=>{ const r=document.querySelector('#goal').getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }")
    await doigt('touchStart', (p['x'], p['y'])); await pg.wait_for_timeout(700); await doigt('touchStart', (p['x'], p['y']), tuple(g)); await pg.wait_for_timeout(3300)
    e = lire(await etat()); await doigt('touchCancel'); R.ok(T + 'ni un second doigt posé sur un bouton', e['mode'] == 'play' and not e['anneau'], e)
    await D(VIDE); await calme(); p = lire(await D(POINT % '"Tables"'))
    await D("state.tuto=false; 1"); e, _ = await appui(p, 3500); await D("state.tuto=true; 1"); R.ok(T + 'pas pendant le tutoriel', e['mode'] == 'play' and not e['anneau'], e)
    await doigt('touchStart', (p['x'], p['y'])); await pg.wait_for_timeout(900); await D("openPanel('menu'); 1"); await pg.wait_for_timeout(3000); e = lire(await etat()); await doigt('touchEnd')
    R.ok(T + 'une fenêtre qui s’ouvre entre-temps a la priorité', e['mode'] == 'play', e)
    await D(VIDE); await calme()
    q = lire(await D("(()=>{ const p=toScreen((DX+DXO+1)/2,1.02,S+.08); return JSON.stringify({x:p[0],y:p[1]}); })()"))
    await appui(q, 2600); e = lire(await etat())
    R.ok(T + 'le panneau de la porte : toujours ouvrir ou fermer, en 2 secondes', await D("window.__porte===1") and e['mode'] == 'play', e)
    await D("rush={t:60,combo:0,best:0,score:0,served:0,lost:0,acts:0}; 1"); e, _ = await appui(p, 3500); await D("rush=null; 1")
    R.ok(T + 'pas pendant un coup de feu', e['mode'] == 'play', e)
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for a in (('fr', 360, 840), ('en', 690, 800), ('es', 360, 840)): await cas(b, *a)
        await b.close()
    R.fin()

asyncio.run(main())
