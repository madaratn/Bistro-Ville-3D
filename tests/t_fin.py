# La fin de chapitre (v0.99.91, src/fin.js) : la scène part et s'enchaîne sans un toucher, les gains une seule fois, le chapitre suivant s'ouvre ; trois langues, plié et déplié.
import asyncio, json, os, time
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('fin de chapitre')
TITRES = {'fr': ('Chapitre 3 terminé', 'Chapitre 4', 'Retrouvée'), 'en': ('Chapter 3 complete', 'Chapter 4', 'Found'), 'es': ('Capítulo 3 terminado', 'Capítulo 4', 'Recuperada')}


async def ouvrir(b, w, h, langue, sv=None, calme=False):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, reduced_motion='reduce' if calme else 'no-preference')
    pg = await ctx.new_page(); R.suivre(pg, '%s %d' % (langue, w)); D = DD(pg)
    await pg.add_init_script(init_partie(sv or partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 800)
    return ctx, pg, D


def au(ch):      # le chapitre ch (à partir de 0), dernier objectif atteint
    return ("state.me=state.me||{n:'Sam',g:'f'}; Object.assign(state.story,{ch:%d,pages:%d,seen:%d,step:2,started:1}); storySnap(); for(const k of Object.keys(state.tot||{})) state.story.base[k]=-1e7; "
            "state.story.base.served=state.story.base.happy=state.story.base.earned=state.story.base.help=state.story.base.drinks=state.story.base.harvest=-1e7; state.story.rb=99999; state.story.eb=999; state.story.gs=9; rating=5; state.debt=0; storyStep().ok" % (ch, ch, ch))


REPOND = "(()=>{ if(scOn&&!scOn.fin){ if(scOn.wait==='ask') scPick(0); else if(scOn.wait==='me') scSign('f'); } return !!finS; })()"


async def attendre(pg, D, code, n=600):
    for _ in range(n):
        if await D(code): return True
        await pg.wait_for_timeout(100)
    return False


async def seule(b):
    ctx, pg, D = await ouvrir(b, 360, 840, 'fr')
    R.ok('« Quoi de neuf ? » l’annonce à une ancienne partie', 'Chaque chapitre a sa fin' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER)
    await D("openPanel('story'); 1"); R.ok('le dernier objectif est atteint', await D(au(3)))
    await pg.wait_for_timeout(2500); R.ok('une fenêtre ouverte : on attend', await D("state.story.ch===3&&!scOn"))
    await D("closeModal(); window.__c=state.coins; 1")
    R.ok('le chapitre se termine seul, sans ouvrir l’histoire', await attendre(pg, D, "state.story.ch===4", 100))
    gain = await D("state.coins-__c")
    R.ok('les dernières répliques défilent seules jusqu’à la petite histoire', await attendre(pg, D, REPOND))
    vus = []; t0 = None
    fin = time.monotonic() + 240      # la scène avance d'un dixième de seconde au plus par image : sur une machine lente, elle dure bien plus que ses vingt secondes
    while time.monotonic() < fin:
        a = await D("finS?finS.a:-1")
        if a == -1: break
        if a not in vus: vus.append(a)
        if a == 0 and t0 is None: t0 = json.loads(await D("JSON.stringify([finA.length,finS.g.fx,finS.g.fy,finPorteur(3),!!finS.it])"))
        await pg.wait_for_timeout(60)
    R.ok('les quatre temps passent tout seuls, dans l’ordre', vus == [0, 1, 2, 3], vus)
    R.ok('Rosa apporte le souvenir à Odette', t0 and t0[0] == 2 and t0[3] == 'r' and t0[4], t0)
    R.ok('le chapitre suivant s’ouvre aussitôt, sans répéter son titre', await attendre(pg, D, "!!scOn&&scOn.o.title===SAGA[4].t&&scOn.o.lines===SAGA[4].intro&&!scOn.o.card", 30))
    e = json.loads(await D("JSON.stringify({a:finA.length,cache:custs.filter(c=>c.hide).length,out:state.story.out===undefined,cam:cam.dist>fitDist()*.2,cl:document.getElementById('sc').className})"))
    R.ok('tout est rangé : plus d’acteur, personne de caché, caméra revenue', e['a'] == 0 and e['cache'] == 0 and e['out'] and e['cam'], e)
    R.ok('les gains sont donnés une seule fois', gain > 0 and await D("state.coins-__c") == gain, gain)
    await D(PASSER); await D("window.__c=state.coins; openPanel('scenes'); 1"); await pg.wait_for_timeout(400)
    await pg.screenshot(path=os.path.join(SORTIE, 'fin_scenes.png'))
    R.ok('« La fin » est proposée pour les seuls chapitres finis', await pg.evaluate("document.querySelectorAll('[data-a=finRevoir]').length") == 4)
    await D("ACT.finRevoir('1'); 1"); R.ok('on la revoit', await attendre(pg, D, "!!finS&&finS.ch===1", 40))
    await D("scSkip(); 1"); await pg.wait_for_timeout(700)
    R.ok('« Passer » saute tout, rien n’est gagné deux fois', await D("!finS&&!scOn&&state.coins===__c&&!finA.length&&state.story.ch===4"))
    await ctx.close()


async def textes(b, langue, w, h):
    nom = '%s %d×%d' % (langue, w, h); ctx, pg, D = await ouvrir(b, w, h, langue, calme=True)
    await D(PASSER); await pg.wait_for_timeout(400); await D(PASSER); await D("state.story.ch=3; state.story.pages=3; state.story.seen=3; sceneQ({title:'x',fin:{ch:2,rw:12345}}); 1")
    await attendre(pg, D, "!!finS", 60); await D("finTick=function(){}; 1")
    for a in (0, 1, 2, 3):
        if a: await D("finActe(%d); 1" % a)
        await pg.wait_for_timeout(700); await pg.screenshot(path=os.path.join(SORTIE, 'fin_%s_%d_%d.png' % (langue, w, a)))
        e = await pg.evaluate("""a=>{ const q=a<1?'.fnT':a<2?'.fnT,.fnB':a<3?'.fnR':'.fnP2', L=[...document.querySelectorAll(q)], T=L.flatMap(x=>[...x.querySelectorAll('small,b,span,em,p,i,u')]);
          return {txt:L.map(x=>x.innerText).join(' '),hors:T.filter(x=>{ const r=x.getBoundingClientRect(), c=(x.closest('.fnBk')||document.documentElement).getBoundingClientRect(); return r.width&&(r.left<c.left-1||r.right>c.right+1||r.top<c.top-1||r.bottom>innerHeight*.94); }).map(x=>x.textContent)}; }""", a)
        R.ok(nom + ' : image %d, tout tient' % a, not e['hors'] and len(e['txt']) > 10, e)
        att = {0: TITRES[langue][0], 2: TITRES[langue][2], 3: TITRES[langue][1]}.get(a)
        if att: R.ok(nom + ' : « %s »' % att, att.lower() in e['txt'].lower(), e['txt'])
    await ctx.close()


async def cas(b):
    # l'appli fermée au milieu d'une fin (ancienne partie comprise) : la fin rejoue, sans rien redonner
    s = json.loads(partie()); s['story'].update(ch=5, pages=5, seen=4, step=0, started=0, out=4); ctx, pg, D = await ouvrir(b, 360, 840, 'fr', json.dumps(s))
    await D("storyRecap.done=1; state.rap=0; achBanner=function(){}; rewardShow=function(){}; state.me={n:'Sam',g:'m'}; state.n96=state.n97=state.n99=1; modalQ.length=0; closeModal(); window.__c=state.coins; update=function(){}; storyCheck(); 1")
    ok = await attendre(pg, D, "(()=>{ if(scOn&&!scOn.fin){ scTap(); } return !!finS&&finS.ch===4; })()", 200)
    R.ok('partie fermée au milieu : la fin est rejouée, sans rien redonner', ok and await D("state.coins===__c"))
    await D("for(let i=0;i<4&&finS;i++) scTap(); 1"); await pg.wait_for_timeout(300)
    R.ok('un toucher par image mène au chapitre suivant', await D("!finS&&!!scOn&&scOn.o.title===SAGA[5].t&&state.story.out===undefined"))
    # sans vaisselier, toute dernière fin, et chaque chapitre a un porteur
    await D(PASSER); await D("state.furn=state.furn.filter(f=>f.t!=='odette'); state.store.odette=1; rebuildOcc(); state.story.ch=SAGA.length; state.story.pages=SAGA.length; ACT.finRevoir(String(SAGA.length-1)); 1")
    R.ok('sans vaisselier en salle, et au tout dernier chapitre', await attendre(pg, D, "!!finS&&!finS.rate&&!finS.L.f", 60) and await D("finActe(1),finActe(2),finActe(3),!!finS&&/Fin/.test(finS.el.querySelector('.fnP2').innerText)"))
    await D("scSkip(); 1"); await pg.wait_for_timeout(600)
    R.ok('tous les chapitres ont un porteur connu et un souvenir', await D("SAGA.every((C,i)=>WHO_LOOK[finPorteur(i)]&&SOUV[i]&&finHtml(i,10).length>200)"))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await asyncio.gather(seule(b), cas(b))
        for langue in ('fr', 'en', 'es'):
            await asyncio.gather(*(textes(b, langue, w, h) for w, h in ((360, 840), (690, 800))))
        await b.close()
    R.fin()

asyncio.run(main())
