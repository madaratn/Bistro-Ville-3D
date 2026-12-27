# L'action d'abord (v0.99.45). Retour d'un joueur : « dans les menus, pour les boutons de récupération, de récompense, d'objectifs,
# je voudrais que ça soit en haut quand on ouvre, même pour l'histoire : à chaque fois je dois scroller en bas pour trouver le bouton
# pour aller à l'étape suivante » et « au jardin, des ingrédients débloqués ne se voient qu'en faisant défiler, au milieu d'autres
# qui ne sont pas encore ouverts ».
# Sur un écran de téléphone (360×840, puis 360×640), on ouvre chaque fenêtre avec quelque chose à récupérer et on vérifie que le
# bouton se voit sans faire défiler, qu'il est bien celui qu'on touche (un vrai toucher), et que rien d'autre n'a changé.
#
#   python3 tests/t_ergo.py            ERGO_CAPTURES=dossier : une image de chaque fenêtre
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, jeu_debug, navigateur, init_partie, partie, D as DD, charger, PASSER

R = Resultats('l’action d’abord : boutons à récupérer en haut des fenêtres, jardin trié')
CAP = os.environ.get('ERGO_CAPTURES')
# où sont les boutons d'une fenêtre : leur bas, compté depuis le haut de la zone qui défile (visible si ≤ hauteur visible)
POS = """JSON.stringify((()=>{ const mc=document.getElementById('mc'), r0=mc.getBoundingClientRect(); return {titre:document.getElementById('mt').textContent,vu:Math.round(mc.clientHeight),tout:Math.round(mc.scrollHeight),haut:Math.round(mc.scrollTop),
  b:[...mc.querySelectorAll('button')].filter(b=>b.offsetParent!==null).map(b=>({t:(b.textContent||'').replace(/\\s+/g,' ').trim().slice(0,30),a:b.dataset.a||'',off:!!b.disabled,bas:Math.round(b.getBoundingClientRect().bottom-r0.top),x:Math.round(b.getBoundingClientRect().left+b.getBoundingClientRect().width/2),y:Math.round(b.getBoundingClientRect().top+b.getBoundingClientRect().height/2)})),
  lignes:[...mc.children].map(e=>(e.tagName==='H3'?'titre':e.classList.contains('row')?'ligne':e.classList.contains('toutP')?'tout':e.tagName.toLowerCase())+(e.classList.contains('ready')?'*':'')+(e.querySelector('button:not([disabled])')?'+':''))}; })())"""


async def ouvrir(pg, D, nom, prep, ouvre):
    if prep:
        await D("(()=>{ %s; return 1; })()" % prep)
    await D("(()=>{ try{ modalQ.length=0; closeModal(); }catch(e){} %s; return 1; })()" % ouvre)
    await pg.wait_for_timeout(450)
    r = json.loads(await D(POS))
    if CAP:
        os.makedirs(CAP, exist_ok=True); await pg.screenshot(path=os.path.join(CAP, nom + '.jpg'), type='jpeg', quality=62)
    return r


def bouton(r, a, actif=None):
    L = [x for x in r['b'] if x['a'] == a and (actif is None or x['off'] != actif)]
    return L[0] if L else None


async def ecran(p, larg, haut):
    b = await navigateur(p)
    ctx = await b.new_context(viewport={'width': larg, 'height': haut}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','fr');"))
    R.suivre(pg, '%d×%d' % (larg, haut))
    await charger(pg, jeu_debug())
    D = DD(pg)
    await D(PASSER); await pg.wait_for_timeout(1000); await D(PASSER)
    await D("(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()")
    e = '%d×%d' % (larg, haut)

    # ---- l'histoire : le bouton de l'étape sous le titre du chapitre ----
    r = await ouvrir(pg, D, 'histoire', '', "openPanel('story')")
    x = bouton(r, 'sstep')
    R.ok('%s · histoire : le bouton de l’étape se voit sans défiler, juste sous le titre du chapitre' % e, bool(x) and x['bas'] <= min(r['vu'], 200) and r['lignes'][0] == 'titre' and r['haut'] == 0, (x, r['vu'], r['lignes'][:4]))
    r = await ouvrir(pg, D, 'histoire_prete', "const st=state.story, g=storyStep().S.g; st.base=st.base||{}; st.base[g.k]=storyTot(g.k)-g.n", "openPanel('story')")
    x = bouton(r, 'sstep', actif=True)
    etape0 = await D("state.story.step")
    R.ok('%s · histoire, étape réussie : « Étape suivante » est en haut, prêt à être touché' % e, bool(x) and x['bas'] <= min(r['vu'], 200) and 'suivante' in x['t'].lower(), x)
    if x:
        await pg.touchscreen.tap(x['x'], x['y'] + await D("document.getElementById('mc').getBoundingClientRect().top*0")); await pg.wait_for_timeout(600)
        R.ok('%s · … et le toucher fait bien avancer l’histoire' % e, await D("state.story.step") == etape0 + 1, (etape0, await D("state.story.step")))
        await D("(()=>{ let g=0; while(scOn&&g++<200){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.typing) scTap(); scTap(); } modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(400)
    r = await ouvrir(pg, D, 'histoire_debut', "state.story.seen=-1", "openPanel('story')")
    x = bouton(r, 'snow')
    R.ok('%s · histoire, nouveau chapitre : « Commencer le chapitre » se voit sans défiler' % e, bool(x) and x['bas'] <= r['vu'] and x['bas'] <= 320, (x, r['vu']))
    await D("(()=>{ state.story.seen=state.story.ch; return 1; })()")

    # ---- les missions du jour : d'abord, et ce qui est prêt devant ----
    r = await ouvrir(pg, D, 'missions', '', "openPanel('daily')")
    R.ok('%s · missions du jour : elles ouvrent la fenêtre (avant l’énergie, le coup de feu et les mini-jeux)' % e, r['lignes'][0] == 'titre' and bouton(r, 'claim') and bouton(r, 'claim')['bas'] < (bouton(r, 'rush') or {'bas': 9999})['bas'], r['lignes'][:6])
    r = await ouvrir(pg, D, 'missions_pretes', "const D=dailyCheck(); D.m.slice(1).forEach(m=>{ D.c[MISSIONS[m.i].k]=MISSIONS[m.i].n; })", "openPanel('daily')")
    prets = [x for x in r['b'] if x['a'] == 'claim' and not x['off']]; pas = [x for x in r['b'] if x['a'] == 'claim' and x['off']]; tout = bouton(r, 'claimall')
    R.ok('%s · deux missions prêtes : « Tout récupérer (2) » puis leurs boutons, visibles sans défiler, devant la mission en cours' % e,
         bool(tout) and tout['bas'] <= 140 and len(prets) == 2 and all(x['bas'] <= r['vu'] for x in prets) and all(x['bas'] > max(y['bas'] for y in prets) for x in pas), (tout, prets, pas))
    c0 = await D("state.coins")
    if prets:
        await pg.touchscreen.tap(prets[0]['x'], prets[0]['y']); await pg.wait_for_timeout(500)
        R.ok('%s · … et le toucher récupère bien la mission' % e, await D("state.coins") > c0 and await D("dailyCheck().m.filter(m=>m.done).length") == 1, (c0, await D("state.coins")))
    await D("(()=>{ const w=document.getElementById('rw'); if(w) w.className=''; rwQ.length=0; return 1; })()")
    r = await ouvrir(pg, D, 'missions_coffre', "const D=dailyCheck(); D.m.forEach(m=>{ m.done=true; })", "openPanel('daily')")
    x = bouton(r, 'chest', actif=True)
    R.ok('%s · les trois missions faites : le coffre du jour passe en tête, bouton « Ouvrir » visible' % e, bool(x) and x['bas'] <= 200, x)

    # ---- la liste du jour et les ingrédients d'exception : les lignes prêtes d'abord ----
    r = await ouvrir(pg, D, 'liste', '', "openPanel('today')")
    L = [l for l in r['lignes'] if l.startswith('ligne')]
    R.ok('%s · liste du jour : les lignes prêtes à récupérer sont en tête' % e, any('*' in l for l in L) and '*' in L[0] and not any('*' in l for l in L[[('*' in l) for l in L].index(False):]), L[:6])
    r = await ouvrir(pg, D, 'exception', '', "openPanel('exc')")
    xs = [x for x in r['b'] if x['a'] == 'xclaim' and not x['off']]; L = [l for l in r['lignes'] if l.startswith('ligne')]
    R.ok('%s · ingrédients d’exception : ceux qu’on peut récupérer sont en tête, le premier bouton visible sans défiler' % e, len(xs) >= 1 and xs[0]['bas'] <= r['vu'] and '+' in L[0] and bouton(r, 'xclaimall') is not None, (xs[:2], L[:5]))

    # ---- le bilan du soir : « Commencer le jour suivant » sous les étoiles ----
    jour = await D("dayOf().n")
    r = await ouvrir(pg, D, 'bilan', '', "dayEnd()")
    xs = [x for x in r['b'] if x['a'] == 'daygo']
    R.ok('%s · bilan du soir : « Commencer le jour %d » se voit sans défiler (et reste aussi en bas, après les comptes)' % (e, jour + 1), len(xs) == 2 and xs[0]['bas'] <= r['vu'] and xs[1]['bas'] > xs[0]['bas'] + 200, (xs, r['vu']))
    if xs:
        await pg.touchscreen.tap(xs[0]['x'], xs[0]['y']); await pg.wait_for_timeout(700)
        R.ok('%s · … et le toucher commence bien la journée suivante' % e, await D("!dayOf().night&&dayOf().n") == jour + 1, await D("JSON.stringify([dayOf().n,!!dayOf().night])"))
    await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()")

    # ---- le carnet, les scènes, les souvenirs : « Retour à l'histoire » en haut ----
    for nom, cle in (('carnet', 'carnet'), ('scènes', 'scenes'), ('souvenirs', 'souvenirs')):
        r = await ouvrir(pg, D, nom, '', "openPanel('%s')" % cle)
        x = bouton(r, 'sback')
        R.ok('%s · %s : « Retour à l’histoire » est en haut de la liste' % (e, nom), bool(x) and x['bas'] <= 80 and r['tout'] > r['vu'], (x, r['vu'], r['tout']))
    if x:
        await pg.touchscreen.tap(x['x'], x['y']); await pg.wait_for_timeout(500)
        R.ok('%s · … et il ramène bien à l’histoire' % e, await D("ui.panel") == 'story', await D("ui.panel"))

    # ---- la Ville : la récompense de la semaine passée, si elle attend, dès la carte ----
    r = await ouvrir(pg, D, 'ville', "try{ if(!mpS().in) mpJoin(0); }catch(e){} const m=mpS(); m.lw=[mpWk(Date.now()-7*864e5),120,m.d||0,m.g||'']; m.cl=null; mpBuild()", "openPanel('ville','carte')")
    x = bouton(r, 'vclaim')
    R.ok('%s · la Ville : la récompense de la semaine passée se récupère dès l’ouverture (onglet de la carte)' % e, bool(x) and x['bas'] <= 160, x)
    if x:
        c0 = await D("state.coins"); await pg.touchscreen.tap(x['x'], x['y']); await pg.wait_for_timeout(500)
        r2 = json.loads(await D(POS))
        R.ok('%s · … une fois récupérée, la ligne disparaît de la carte' % e, await D("state.coins") > c0 and bouton(r2, 'vclaim') is None, (c0, await D("state.coins")))

    # ---- le jardin : les graines qu'on peut planter d'abord ----
    await D("(()=>{ state.level=2; state.garden[0]=null; return 1; })()")
    r = await ouvrir(pg, D, 'graines', '', "openPanel('garden','potager'); ui.plot=0; renderPanel()")
    g = json.loads(await D("JSON.stringify([...document.querySelectorAll('#mc .row')].map(r=>[(r.querySelector('.t')||{}).textContent.trim().split(' ')[0],!!r.querySelector('[data-a=seed]'),+(((r.querySelector('.sub')||{}).textContent||'').match(/Niveau (\\d+)/)||[0,0])[1]]))"))
    ouverts = [x[1] for x in g]; niv = [x[2] for x in g if not x[1]]
    R.ok('%s · jardin, niveau 2 : les graines qu’on peut planter d’abord (basilic et citron compris), les verrouillées ensuite, par niveau' % e,
         len(g) >= 10 and ouverts == sorted(ouverts, reverse=True) and sum(ouverts) >= 7 and niv == sorted(niv) and all(n > 2 for n in niv) and {'Basilic', 'Citron'} <= {x[0] for x in g if x[1]}, g)
    x = bouton(r, 'unplot')
    R.ok('%s · … et « Retour » est aussi en haut de la liste' % e, bool(x) and x['bas'] <= 80, x)
    s = [x for x in r['b'] if x['a'] == 'seed' and not x['off']]
    if s:
        await pg.touchscreen.tap(s[-1]['x'], s[-1]['y']) if s[-1]['bas'] <= r['vu'] else await pg.touchscreen.tap(s[0]['x'], s[0]['y']); await pg.wait_for_timeout(500)
        R.ok('%s · … planter fonctionne comme avant' % e, await D("!!state.garden[0]&&ui.plot==null"), await D("JSON.stringify(state.garden[0])"))
    await D("(()=>{ state.level=10; modalQ.length=0; closeModal(); return 1; })()")
    await b.close()


async def main():
    async with async_playwright() as p:
        for larg, haut in ((360, 840), (360, 640)):
            try:
                await ecran(p, larg, haut)
            except Exception as ex:
                import traceback
                R.ok('le test va jusqu’au bout (%d×%d)' % (larg, haut), False, ' | '.join(l.strip() for l in traceback.format_exc().splitlines()[-4:])[:700])
    R.fin()

asyncio.run(main())
