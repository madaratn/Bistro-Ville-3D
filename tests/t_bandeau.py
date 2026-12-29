# Le bandeau du classement (v0.99.67, src/bandeau.js) : il défile sous le menu, ne cache rien, et ne fait pas passer un voisin inventé pour un joueur.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('bandeau du classement')
BOITES = """()=>{ const b=i=>{ const r=document.getElementById(i).getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom].map(Math.round); };
 return {b:b('bdR'),m:b('bottom'),g:b('goal'),w:innerWidth,h:innerHeight,x:document.documentElement.scrollWidth}; }"""
X = "()=>document.querySelector('.bdT').getBoundingClientRect().left"
MOTS = {'fr': ('Classement · voisins du jeu', 'Entrer au classement', 'Niv.'), 'en': ('Leaderboard · computer neighbours', 'Join the leaderboard', 'Lv.'),
        'es': ('Clasificación · vecinos del juego', 'Entrar en la clasificación', 'Nv.')}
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
    try: await pg.wait_for_function("x=>document.querySelector('.bdT').getBoundingClientRect().left<x-10", arg=x0, timeout=10000)
    except Exception: pass
    x1 = await pg.evaluate(X)
    R.ok(nom + ' : il défile de droite à gauche', x1 < x0 - 10, (x0, x1))
    t = await pg.evaluate("()=>({e:document.querySelector('.bdE').textContent,t:document.querySelector('.bdT').textContent,m:document.querySelector('.bdM').textContent,c:document.querySelector('.bdE').scrollWidth<=document.querySelector('.bdE').clientWidth})")
    R.ok(nom + ' : traduit, voisins du jeu annoncés, invitation à entrer', t['e'] == MOTS[langue][0] and MOTS[langue][1] in t['m'] and MOTS[langue][2] in t['t'] and t['c'], (t['e'], t['m'], t['c'], t['t'][:160]))
    await pg.evaluate("()=>{ const a=document.querySelector('.bdT').getAnimations()[0]; a.currentTime=0; }")      # la capture montre le podium
    await pg.screenshot(path=os.path.join(SORTIE, 'bandeau-%s-%d.png' % (langue, w)))
    if langue == 'fr' and w == 360:
        e = json.loads(await D("(()=>{ const I=[...document.querySelectorAll('.bdI')].slice(0,document.querySelectorAll('.bdI').length/2); return JSON.stringify([I.length===mpRank().length,I.map(x=>+x.querySelector('em').textContent).every((n,k)=>n===k+1),I.slice(0,4).map(x=>getComputedStyle(x).backgroundImage.slice(0,6)+x.className),I.every(x=>x.querySelector('.pfI img')&&x.querySelector('.bdN').getBoundingClientRect().top>=x.querySelector('.pfI').getBoundingClientRect().bottom)]); })()"))
        R.ok('tous les bistrots dans l’ordre, visage au-dessus du niveau et des points ; or, argent, bronze', e == [True, True, ['linearbdI r0', 'linearbdI r1', 'linearbdI r2', 'nonebdI r3'], True], e)
        await pg.tap('#bdR'); await pg.wait_for_timeout(500)
        R.ok('toucher : la Ville, pour s’installer', await D("ui.panel==='ville'&&ui.tab==='carte'"))
        await D("(()=>{ mpJoin(1); modalQ.length=0; closeModal(); BDR.key=''; return 1; })()"); await pg.wait_for_timeout(1500); await pg.screenshot(path=os.path.join(SORTIE, 'bandeau-inscrit.png'))
        e = json.loads(await D("JSON.stringify([mpRank().findIndex(p=>p.me)+1,document.querySelector('.bdM em')?.textContent])"))
        R.ok('installé : mon rang, le même que dans la Ville', str(e[0]) == e[1], e)
        await pg.tap('#bdR'); await pg.wait_for_timeout(500)
        R.ok('toucher : le classement', await D("ui.panel==='ville'&&ui.tab==='rang'"))
        # de vrais joueurs : l'étiquette change, les voisins inventés restent signalés un par un, un nom piégé reste du texte
        await D("(()=>{ closeModal(); NET.kind='http'; MP.real=[mpClean({id:'u1',n:'<img src=x>Menu',lv:7,p:99999,wk:mpWk(),d:0,sl:1,on:Date.now()})]; mpBuild(); return 1; })()"); await pg.wait_for_timeout(1500)
        e = json.loads(await D("(()=>{ const I=[...document.querySelectorAll('.bdI')], r=I.find(i=>i.querySelector('b').textContent.includes('Menu')); return JSON.stringify([document.querySelector('.bdE').textContent,!!r&&!r.querySelector('s,b img'),I.filter(i=>i.querySelector('s')).length>0,I.every(i=>i===r||i.classList.contains('me')||i.querySelector('b').textContent.includes('Menu')||!!i.querySelector('s'))]); })()"))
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
    R.ok('animations réduites : pas de défilé', await pg.evaluate("getComputedStyle(document.querySelector('.bdT')).animationName==='none'"))
    x = await pg.evaluate(X)
    try: await pg.wait_for_function("x=>Math.abs(document.querySelector('.bdT').getBoundingClientRect().left-x)>20", arg=x, timeout=20000); e = True
    except Exception: e = False
    R.ok('… mais les pages tournent', e); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await asyncio.gather(cas(b, 'fr', 360, 840), cas(b, 'en', 360, 840), cas(b, 'es', 690, 800), cas(b, 'fr', 690, 800))
        await reduit(b); await b.close()
    R.fin()

asyncio.run(main())
