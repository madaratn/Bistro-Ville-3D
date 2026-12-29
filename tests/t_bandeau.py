# Le bandeau du classement (v0.99.67, src/bandeau.js) : il défile sous le menu, ne cache rien, et ne fait pas passer un voisin inventé pour un joueur.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('bandeau du classement')
BOITES = """()=>{ const b=i=>{ const r=document.getElementById(i).getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom].map(Math.round); };
 return {b:b('bdR'),m:b('bottom'),g:b('goal'),w:innerWidth,h:innerHeight,x:document.documentElement.scrollWidth}; }"""
X = "()=>-document.querySelector('.bdW').scrollLeft"


UN_DOIGT = asyncio.Lock()      # un geste à la fois : sur GitHub, quatre pages glissées ensemble arrêtaient parfois tout le dessin de Chrome, et le test attendait sans fin


async def doigt(pg, x, d, y):
    """Un vrai glissement du doigt, de x à x+d."""
    async with UN_DOIGT:
        await pg.bring_to_front(); c = await pg.context.new_cdp_session(pg)
        async def t(k, X=None): await asyncio.wait_for(c.send('Input.dispatchTouchEvent', {'type': k, 'touchPoints': [] if X is None else [{'x': X, 'y': y}]}), 60)
        await t('touchStart', x)
        for i in range(1, 13): await t('touchMove', x + d * i / 12); await pg.wait_for_timeout(16)
        await t('touchEnd')
    await pg.wait_for_timeout(700)

MOTS = {'fr': ('Classement · voisins du jeu', 'Entrer au classement', 'Niv.', 'Faire défiler le classement'), 'en': ('Leaderboard · computer neighbours', 'Join the leaderboard', 'Lv.', 'Scroll the leaderboard'),
        'es': ('Clasificación · vecinos del juego', 'Entrar en la clasificación', 'Nv.', 'Hacer avanzar la clasificación')}
VIDE = "(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"


async def ouvrir(b, langue, w, h, **k):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, **k)
    pg = await ctx.new_page(); R.suivre(pg, '%s %d' % (langue, w)); D = DD(pg)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000)
    return ctx, pg, D


async def cas(b, langue, w, h):
    nom = '%s %d×%d' % (langue, w, h); ctx, pg, D = await ouvrir(b, langue, w, h)
    if langue == 'fr' and w == 360:
        R.ok('« Quoi de neuf ? » l’annonce', 'classement défile' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER); await D(VIDE)
    await pg.wait_for_function("()=>document.body.classList.contains('bd')&&document.querySelector('.bdI')", timeout=30000); await pg.wait_for_timeout(600)
    p = await pg.evaluate(BOITES)
    R.ok(nom + ' : tout en bas, sur toute la largeur', p['b'][0] == 0 and p['b'][2] == w and p['b'][3] == h, p)
    R.ok(nom + ' : sous le menu, sans le toucher, et l’objectif au-dessus du menu', p['m'][3] < p['b'][1] and p['g'][3] <= p['m'][1] + 6 and p['x'] <= w, p)
    x0 = await pg.evaluate(X)      # une machine lente peut rester une seconde sans dessiner : on attend l'image suivante (moins que les 12 secondes d'un tour)
    try: await pg.wait_for_function("x=>-document.querySelector('.bdW').scrollLeft<x-10", arg=x0, timeout=10000)
    except Exception: pass
    x1 = await pg.evaluate(X)
    R.ok(nom + ' : il défile de droite à gauche', x1 < x0 - 10, (x0, x1))
    t = await pg.evaluate("()=>({e:document.querySelector('.bdE').textContent,t:document.querySelector('.bdT').textContent,m:document.querySelector('.bdM').textContent,c:document.querySelector('.bdE').scrollWidth<=document.querySelector('.bdE').clientWidth})")
    R.ok(nom + ' : traduit, voisins du jeu annoncés, invitation à entrer', t['e'] == MOTS[langue][0] and MOTS[langue][1] in t['m'] and MOTS[langue][2] in t['t'] and t['c'], (t['e'], t['m'], t['c'], t['t'][:160]))
    # v0.99.70 : au doigt, dans les deux sens ; le bouton l'arrête pour de bon
    a = await pg.evaluate(X); await doigt(pg, 300, -170, h - 28); g = await pg.evaluate(X); await doigt(pg, 150, 120, h - 28); d = await pg.evaluate(X)
    R.ok(nom + ' : il glisse au doigt, en avant puis en arrière', g < a - 100 and d > g + 20, (a, g, d))      # le défilé repart vers la gauche entre deux mesures sur une machine lente : 20 px en arrière ne viennent que du doigt
    await pg.wait_for_timeout(1500)
    R.ok(nom + ' : il attend après le geste', abs(await pg.evaluate(X) - d) < 3, (d, await pg.evaluate(X)))
    await D('BDR.main=0'); await pg.tap('.bdP'); await pg.wait_for_timeout(300); a = await pg.evaluate(X); await pg.wait_for_timeout(2500)
    e = await pg.evaluate("()=>{ const r=document.querySelector('.bdP').getBoundingClientRect(); return [document.querySelector('.bdP').getAttribute('aria-label'),r.right<=innerWidth,r.width>=36,r.height>=60]; }")
    R.ok(nom + ' : le bouton l’arrête, et le choix est gardé', abs(await pg.evaluate(X) - a) < 1 and await D('state.opt.bd===1') and e == [MOTS[langue][3], True, True, True], e)
    await pg.evaluate("()=>{ document.querySelector('.bdW').scrollLeft=0; }")      # la capture montre le podium
    await pg.screenshot(path=os.path.join(SORTIE, 'bandeau-%s-%d.png' % (langue, w)))
    if langue == 'fr' and w == 360:
        e = json.loads(await D("(()=>{ const I=[...document.querySelectorAll('.bdT>.bdI')]; return JSON.stringify([I.length===mpRank().length,I.map(x=>+x.querySelector('em').textContent).every((n,k)=>n===k+1),I.slice(0,4).map(x=>getComputedStyle(x).backgroundImage.slice(0,6)+x.className),I.every(x=>x.querySelector('.pfI img')&&x.querySelector('.bdN').getBoundingClientRect().top>=x.querySelector('.pfI').getBoundingClientRect().bottom)]); })()"))
        R.ok('tous les bistrots dans l’ordre, visage au-dessus du niveau et des points ; or, argent, bronze', e == [True, True, ['linearbdI r0', 'linearbdI r1', 'linearbdI r2', 'nonebdI r3'], True], e)
        # toucher une case : la fiche, puis la visite, puis le retour chez soi (sans passer par la carte de la Ville)
        await pg.touchscreen.tap(200, h - 28); await pg.wait_for_timeout(600)
        e = json.loads(await D("JSON.stringify([ui.panel,BDR.sel===mpRank()[0].id,document.getElementById('mc').innerText.includes(mpRank()[0].n)])"))
        R.ok('toucher une case : la fiche de ce bistrot', e == ['bistrot', True, True], e)
        await pg.tap('#mc [data-a=vvisit]'); await pg.wait_for_function("()=>__dbg('!!MP.vis&&!VZ.carte')", timeout=60000)
        R.ok('« Visiter » : on est chez lui, le bandeau s’efface', await D("MP.vis.id===BDR.sel") and not await pg.evaluate("document.getElementById('bdR').offsetHeight"))
        await D('mpVisExit()'); await pg.wait_for_function("()=>__dbg(\"!MP.vis&&!VZ.carte&&mode==='play'\")", timeout=60000); await pg.wait_for_timeout(500)
        R.ok('retour dans sa salle, sans fenêtre', await D('!ui.panel'))
        await D("(()=>{ MP.sub='j'; openPanel('ville','rang'); return 1; })()"); await pg.wait_for_timeout(300); await pg.tap('#mc .vR [data-a=vvisit]')
        await pg.wait_for_function("()=>__dbg('!!MP.vis&&!VZ.carte')", timeout=60000); await D('mpVisExit()'); await pg.wait_for_function("()=>__dbg(\"!MP.vis&&!VZ.carte&&mode==='play'\")", timeout=60000)
        R.ok('visite depuis le classement de la Ville : on y revient', await D("ui.panel==='ville'&&ui.tab==='rang'"))
        await D("(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(1300)
        await pg.tap('.bdM'); await pg.wait_for_timeout(500)
        R.ok('toucher sa case : la Ville, pour s’installer', await D("ui.panel==='ville'&&ui.tab==='carte'"))
        await D("(()=>{ mpJoin(1); modalQ.length=0; closeModal(); BDR.key=''; return 1; })()"); await pg.wait_for_timeout(1500); await pg.screenshot(path=os.path.join(SORTIE, 'bandeau-inscrit.png'))
        e = json.loads(await D("JSON.stringify([mpRank().findIndex(p=>p.me)+1,document.querySelector('.bdM em')?.textContent])"))
        R.ok('installé : mon rang, le même que dans la Ville', str(e[0]) == e[1], e)
        await pg.tap('.bdM'); await pg.wait_for_timeout(500)
        R.ok('toucher : le classement', await D("ui.panel==='ville'&&ui.tab==='rang'"))
        # de vrais joueurs : l'étiquette change, les voisins inventés restent signalés un par un, un nom piégé reste du texte
        await D("(()=>{ closeModal(); NET.kind='http'; MP.real=[mpClean({id:'u1',n:'<img src=x>Menu',lv:7,p:99999,wk:mpWk(),d:0,sl:1,on:Date.now()})]; mpBuild(); return 1; })()"); await pg.wait_for_timeout(1500)
        e = json.loads(await D("(()=>{ const I=[...document.querySelectorAll('.bdT>.bdI')], r=I.find(i=>i.querySelector('b').textContent.includes('Menu')); return JSON.stringify([document.querySelector('.bdE').textContent,!!r&&!r.querySelector('s,b img'),I.filter(i=>i.querySelector('s')).length>0,I.every(i=>i===r||i.classList.contains('me')||i.querySelector('b').textContent.includes('Menu')||!!i.querySelector('s'))]); })()"))
        R.ok('en ligne : vrai joueur sans mention, voisins du jeu signalés', e == ['Classement de la semaine', True, True, True], e)
        await D("(()=>{ NET.kind='local'; enterEdit(); return 1; })()"); await pg.wait_for_timeout(1300)
        R.ok('en mode déco, il s’efface', not await pg.evaluate("document.body.classList.contains('bd')"))
        await D("(()=>{ exitEdit(); state.level=1; return 1; })()"); await pg.wait_for_timeout(1300)
        R.ok('au niveau 1, l’écran reste simple', not await pg.evaluate("document.body.classList.contains('bd')"))
        await D("(()=>{ state.level=10; save(); return 1; })()")
        R.ok('l’annonce ne revient pas', await D("state.bd67===1&&bdInit(true)===''"))
    await ctx.close()


async def reduit(b):
    ctx, pg, D = await ouvrir(b, 'fr', 360, 840, reduced_motion='reduce'); await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER); await D(VIDE)
    await pg.wait_for_function("()=>document.body.classList.contains('bd')&&document.querySelector('.bdI')", timeout=30000)
    R.ok('animations réduites : pas de défilé', await pg.evaluate("!document.querySelector('.bdD')"))
    x = await pg.evaluate(X)
    try: await pg.wait_for_function("x=>Math.abs(-document.querySelector('.bdW').scrollLeft-x)>20", arg=x, timeout=20000); e = True
    except Exception: e = False
    R.ok('… mais les pages tournent', e); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await asyncio.gather(cas(b, 'fr', 360, 840), cas(b, 'en', 360, 840), cas(b, 'es', 690, 800), cas(b, 'fr', 690, 800))
        await reduit(b); await b.close()
    R.fin()

asyncio.run(main())
