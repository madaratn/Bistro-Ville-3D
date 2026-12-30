# Les ingrédients spéciaux (v0.99.83) : après « Récupérer », la fenêtre reste ouverte sur « Booster un plat » avec l'ingrédient gagné ;
# un toucher booste le plat ; les autres chemins (carte, garde-manger, coffre). Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('ingrédients spéciaux')
PASSER_R = PASSER.replace("rewardShow=function(){}; ", "")
MOTS = {'fr': ['Booster un plat', 'En gagner', 'Choisis un ingrédient'], 'en': ['Boost a dish', 'Earn some', 'Choose an ingredient'], 'es': ['Potenciar un plato', 'Conseguir más', 'Elige un ingrediente']}
COUPE = """(()=>{ const m=document.getElementById('mc'), t=document.getElementById('tabs'); return JSON.stringify([m.scrollWidth-m.clientWidth, t.scrollWidth-t.clientWidth,
  [...document.querySelectorAll('.exS button>span,.exI button,.exI button span,#mc .row .b,.exC')].filter(e=>getComputedStyle(e).display!=='inline'&&e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>e.parentElement.getBoundingClientRect().right+1).map(e=>e.textContent)]); })()"""


async def cas(b, lg, w, h):
    nom = '%s %d×%d' % (lg, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, nom); D = DD(pg)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % lg))
    await charger(pg, jeu_debug(), 1200)
    if lg == 'fr' and w == 360: R.ok('ancienne partie : l’annonce est dans « Quoi de neuf ? »', 'Booster un plat' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER_R); await pg.wait_for_timeout(500); await D(PASSER_R)
    await D("(()=>{ update=function(){}; modalQ.length=0; rwQ.length=0; rwS=null; closeModal(); const X=xq(); for(const q of EXQ) X.got[q.k]=Math.floor((X.c[q.c]||0)/q.n); X.c.fin=((X.got.truffe||0)+1)*3; state.sub={}; for(const k in ING) if(ING[k].r>=3) state.inv[k]=0; state.inv.wagyu=1; openPanel('exc'); return 1; })()")
    J = lambda c: D('JSON.stringify(' + c + ')')
    ici = "[ui.panel,ui.exV,ui.exK,!document.getElementById('modal').classList.contains('hide')]"

    async def fin():      # l'écran de récompense est complet, puis un toucher le referme
        await pg.wait_for_function("()=>{ const e=document.querySelector('#rw'); return e&&e.classList.contains('fin'); }", timeout=60000); await pg.wait_for_timeout(500)

    async def coupe(quoi):
        await pg.wait_for_timeout(350); e = json.loads(await pg.evaluate(COUPE)); R.ok('%s · %s : rien ne dépasse' % (nom, quoi), e[0] <= 1 and e[1] <= 1 and not e[2], e)
        await pg.screenshot(path=os.path.join(SORTIE, 'rares-%s-%d-%s.png' % (lg, w, quoi)))

    e = json.loads(await J(ici)); R.ok(nom + ' : un ingrédient à récupérer, la fenêtre s’ouvre sur « En gagner »', e[1] == 'gagner', e)
    await coupe('gagner')
    await pg.tap('#mc [data-a=xclaim]'); await fin()
    await pg.screenshot(path=os.path.join(SORTIE, 'rares-%s-%d-gain.png' % (lg, w)))
    await pg.tap('#rw'); await pg.wait_for_timeout(500)
    e = json.loads(await J(ici)); R.ok(nom + ' : après la récompense, la fenêtre reste ouverte sur le boost, ingrédient choisi', e == ['exc', 'boost', 'truffe', True], e)
    t = (await pg.evaluate("document.getElementById('mc').innerText")).replace('\u00a0', ' '); R.ok(nom + ' : traduit', all(m in t for m in MOTS[lg]), t)
    y = await pg.evaluate("document.querySelector('#mc [data-a=subdo]').getBoundingClientRect().bottom"); R.ok(nom + ' : le premier bouton « Booster » se voit sans défiler', y <= h, y)
    await coupe('boost')
    a = json.loads(await J("(()=>{ const b=document.querySelector('#mc [data-a=subdo]'), id=b.dataset.v; return {id,p:dishPrice(DISHM[id]),promis:exPrix(id,'truffe'),sub:Object.keys(state.sub).length}; })()"))
    await pg.tap('#mc [data-a=subdo]'); await fin(); await pg.tap('#rw'); await pg.wait_for_timeout(500)
    e = json.loads(await J("[dishPrice(DISHM['%s']),state.sub['%s'],state.inv.truffe,ui.panel,ui.exK]" % (a['id'], a['id'])))
    R.ok(nom + ' : un toucher booste le plat au prix annoncé, et la fenêtre reste là', a['promis'] > a['p'] and a['sub'] == 0 and e == [a['promis'], 'truffe', 0, 'exc', 'wagyu'], (a, e))
    await D("(()=>{ closeModal(); openPanel('menu'); return 1; })()"); await coupe('carte')
    await pg.tap('#mc button.exC'); await pg.wait_for_timeout(300); e = json.loads(await J('[ui.panel,ui.exV,!!ui.exD]')); R.ok(nom + ' : depuis la carte, « Booster » ouvre le boost', e == ['exc', 'boost', True], e)
    await D("(()=>{ closeModal(); openPanel('garden','stock'); return 1; })()"); await coupe('garde-manger')
    await pg.tap('#mc [data-a=exgo]'); await pg.wait_for_timeout(300); e = json.loads(await J(ici)); R.ok(nom + ' : depuis le garde-manger aussi', e[:2] == ['exc', 'boost'], e)
    # un coffre qui contient un ingrédient spécial propose le boost ; un autre, non
    await D("(()=>{ closeModal(); state.inv.safran=1; rewardShow({title:'Essai',items:[rwIng('safran')]}); return 1; })()"); await fin()
    await pg.screenshot(path=os.path.join(SORTIE, 'rares-%s-%d-coffre.png' % (lg, w)))
    await pg.tap('#rw .rwBo'); await pg.wait_for_timeout(400); e = json.loads(await J(ici)); R.ok(nom + ' : depuis un coffre, l’ingrédient est déjà choisi', e == ['exc', 'boost', 'safran', True], e)
    if lg == 'fr' and w == 360:
        await D("(()=>{ closeModal(); rewardShow({chest:false,title:'Essai',items:[rwIng('tomate')]}); return 1; })()"); await fin()
        R.ok('une récompense ordinaire garde son seul bouton', await pg.evaluate("!document.querySelector('#rw .rwBo')")); await pg.tap('#rw'); await pg.wait_for_timeout(300)
        # les règles : jamais un ingrédient gâché, un plus rare remplace, la pastille suit
        e = json.loads(await J("(()=>{ state.sub={}; for(const k in ING) if(ING[k].r>=3) state.inv[k]=0; state.inv.truffe=1; state.inv.wagyu=1; const id=state.menu[0], r=[]; state.sub[id]='safran'; ui.exK='truffe'; ACT.subdo(id); r.push(state.sub[id],state.inv.truffe); ui.exK='wagyu'; ACT.subdo(id); r.push(state.sub[id],state.inv.wagyu); rwS=null; $('#rw').className=''; r.push(todo().exc-EXQ.filter(q=>xqReady(q)>0).length); state.inv.truffe=0; r.push(todo().exc-EXQ.filter(q=>xqReady(q)>0).length); return r; })()"))
        R.ok('même rareté refusée, plus rare acceptée, pastille juste', e == ['safran', 1, 'wagyu', 0, 1, 0], e)
        await D("(()=>{ closeModal(); openPanel('exc'); ACT.exv('boost'); return 1; })()"); await coupe('vide')
        await pg.tap('#mc .exO [data-a=exv]'); await pg.wait_for_timeout(200); R.ok('sans ingrédient : le bouton mène à « En gagner »', json.loads(await J('ui.exV')) == 'gagner')
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for lg in os.environ.get('LG', 'fr en es').split():      # LG=fr : une seule langue
            await asyncio.gather(*[cas(b, lg, w, h) for w, h in ((360, 840), (690, 800))])
        await b.close()
    R.fin()

asyncio.run(main())
