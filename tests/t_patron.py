# Le coup du patron (v0.99.89, src/patron.js) : la jauge se remplit en jouant, trois choix, leurs effets en salle ; trois langues, plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('coup du patron')
NOMS = {'fr': ['Cuisine à fond', 'Tournée générale', 'Pourboires en or'], 'en': ['Kitchen at full blast', 'Round on the house', 'Golden tips'], 'es': ['Cocina a tope', 'Ronda para todos', 'Propinas de oro']}
FRANCAIS = ('plats', 'plat en', 'clients vont', 'impatients', 'patience et', 'Chaque')


async def ouvrir(b, w, h, langue, sv=None):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    pg = await ctx.new_page(); R.suivre(pg, '%s %d' % (langue, w)); D = DD(pg)
    await pg.add_init_script(init_partie(sv or partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000)
    return ctx, pg, D


async def calme(pg, D):
    await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER)
    # un vrai service avance d'un coup, puis l'horloge s'arrête : la salle ne bouge plus pendant qu'on regarde
    await D("(()=>{ render=function(){}; for(let i=0;i<900;i++) update(.1); modalQ.length=0; closeModal(); if(scOn) scOn=null; window.__u=update; update=function(){}; incs.length=0; cpA=null; cpS().v=0; cpS().n=0; return 1; })()")


async def ecran(b, langue, w, h):
    nom = '%s %d×%d' % (langue, w, h)
    ctx, pg, D = await ouvrir(b, w, h, langue); await calme(pg, D)
    await D("cpPlus(999); 1"); await pg.wait_for_timeout(500)
    await pg.tap('#sCp'); await pg.wait_for_timeout(500)
    e = await pg.evaluate("""()=>{ const t=document.getElementById('cpT'), r=t.getBoundingClientRect(), s=document.getElementById('sCp').getBoundingClientRect();
      return {on:t.classList.contains('on'),noms:[...t.querySelectorAll('b')].map(b=>b.textContent),txt:t.innerText,dans:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,bord:r.right<=s.left,deborde:[...t.querySelectorAll('b,small,em')].filter(x=>x.scrollWidth>x.clientWidth+1).length,bouton:s.width>=44&&s.height>=44}; }""")
    await pg.screenshot(path=os.path.join(SORTIE, 'patron_%s_%d.png' % (langue, w)))
    R.ok(nom + ' : l’étoile pleine ouvre les trois choix, dans la langue du joueur', e['on'] and e['noms'] == NOMS[langue] and (langue == 'fr' or not any(m in e['txt'] for m in FRANCAIS)), e)
    R.ok(nom + ' : tout tient à l’écran, sans cacher l’étoile', e['dans'] and e['bord'] and not e['deborde'] and e['bouton'], e)
    R.ok(nom + ' : ce toucher n’ouvre pas une autre fenêtre', not await D("ui.panel||''"))
    if (langue, w) == ('fr', 360):
        await pg.touchscreen.tap(60, 600); await pg.wait_for_timeout(400)
        R.ok('toucher ailleurs referme les choix, l’étoile reste pleine', await D("!cpOn&&cpPlein()"))
        await D("closeModal(); 1"); await pg.wait_for_timeout(300); await pg.tap('#sCp'); await pg.wait_for_timeout(400); await pg.tap('#cpT [data-cp=or]'); await pg.wait_for_timeout(400)
        R.ok('un toucher joue le coup : jauge vidée, effet en cours, choix refermés', await D("cpEst('or')&&cpS().v===0&&cpS().n===1&&!cpOn"))
        await pg.tap('#sCp'); await pg.wait_for_timeout(300)
        R.ok('pendant l’effet, l’étoile dit le temps qui reste et n’ouvre rien', await D("!cpOn"))
    await ctx.close()


async def regles(b):
    ctx, pg, D = await ouvrir(b, 360, 840, 'fr'); J = lambda c: D('JSON.stringify((()=>{ ' + c + ' })())')
    R.ok('« Quoi de neuf ? » l’annonce à une ancienne partie', 'Le coup du patron' in await pg.evaluate("document.getElementById('mc').innerText"))
    await calme(pg, D)
    e = json.loads(await J("const c=custs[0]||{fx:3,fy:3}, o=[]; elMeal(c,90); o.push(cpS().v); elMeal(c,50); o.push(cpS().v); incGest(3,3); o.push(cpS().v); const I=incAdd('spill',{x:3,y:3,T:9}); incWin(I,3,3); o.push(cpS().v); imRal=1; elMeal(c,90); imRal=0; o.push(cpS().v); return o;"))
    R.ok('client content 1, client déçu 0, petit geste 1, imprévu réglé 3, rien sans le joueur', e == [1, 1, 2, 5, 5], e)
    R.ok('pas encore pleine : aucun coup ne part', await D("!cpJoue('or')&&!cpA&&cpS().v===5"))
    e = json.loads(await J("const d=DISHM[state.menu[0]], a=evBonus({},d); cpA={k:'or',t:40,g:0}; const o=[evBonus({},d)-a,Math.round(dishPrice(d)*.45),cpA.g]; cpA=null; const b0=evBonus({order:{}},d), b1=evBonus({order:{cpF:1}},d); o.push(b1-b0,Math.round(dishPrice(d)*.35)); return o;"))
    R.ok('pourboires en or : 45 % du repas ; plat de la cuisine à fond : 35 % du plat', e[0] > 0 and abs(e[0] - e[1]) <= 1 and e[2] == e[0] and abs(e[3] - e[4]) <= 1, e)
    e = json.loads(await J("for(const c of custs) c.pat=30; cpS().v=999; const s0=evSat(custs.find(cpIci)); const r=cpJoue('tour'), L=custs.filter(cpIci); return [r,L.length,L.every(c=>c.pat===75),evSat(L[0])-s0,!!cpA];"))
    R.ok('tournée générale : tout le monde patiente mieux et sera plus content, tout de suite', e[0] and e[1] > 3 and e[2] and e[3] == 6 and not e[4], e)
    e = json.loads(await J("cpS().v=999; for(const a of crew) if(a.s.role==='chef'){ a.job=null; } const a=crew.find(a=>a.s.role==='chef'), st=state.furn.find(f=>kindOf(f)==='stove'); a.job={s:'work',st,o:{c:{},dish:state.menu[0]},t:6,T:8}; cpJoue('feu'); const o=[a.job.t,a.job.T,cpFeu()]; a.job=null; const w={st:'wait',dish:state.menu[0],c:{}}; orders.push(w); update=window.__u; update(.05); o.push(w.cpF||0,Math.round(cpA.t)); orders.splice(orders.indexOf(w),1); return o;"))
    R.ok('cuisine à fond : la cuisson en cours et les suivantes vont deux fois plus vite, les plats en attente comptent', e == [3, 4, .5, 1, 40], e)
    e = json.loads(await J("for(let i=0;i<450;i++) update(.1); return [!cpA,cpFeu()];"))
    R.ok('l’effet s’arrête seul au bout de 40 secondes', e == [True, 1], e)
    await ctx.close()
    for faux in ('x', {'v': 'abc', 'n': None}, {'v': -4}):
        s = json.loads(partie()); s['cp'] = faux; ctx, pg, D = await ouvrir(b, 360, 840, 'fr', json.dumps(s))
        R.ok('une jauge abîmée (%s) n’empêche pas d’ouvrir la partie' % json.dumps(faux), await D("state.level===10&&cpS().v>=0&&cpS().v<=cpMax()&&cpS().n>=0")); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await regles(b)
        for langue in ('fr', 'en', 'es'):
            for w, h in ((360, 840), (690, 800)): await ecran(b, langue, w, h)
        await b.close()
    R.fin()

asyncio.run(main())
