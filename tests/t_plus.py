# Le menu Plus rangé (v0.99.82) : tout tient sans défiler, chaque fenêtre d'avant se rejoint encore, les onglets de groupe (toucher et
# glisser), les compteurs, et l'annonce aux anciennes parties. Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('menu Plus rangé')
VIDE = "(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"
OUVRE = "(()=>{ closeModal(); openPanel('%s'); return 1; })()"
TIENT = """(()=>{ const m=document.getElementById('mc'), q='#mc .moreB span,#mc .pgP span,#mc .pgM small';
  return JSON.stringify([m.scrollHeight<=m.clientHeight+1,m.scrollWidth<=m.clientWidth+1,[...document.querySelectorAll(q)].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)]); })()"""
ONGLETS = "(()=>{ const t=document.getElementById('tabs'); return JSON.stringify([[...t.querySelectorAll('button')].map(b=>b.firstChild.textContent.trim()),t.scrollWidth-t.clientWidth,t.querySelectorAll('.on').length]); })()"
MOTS = {'fr': ['Cuisine et terrasse', 'Place et voisins', 'Profil et réglages', 'Le quartier'], 'en': ['Kitchen and terrace', 'Square and neighbours', 'Profile and settings', 'The bistro'], 'es': ['Cocina y terraza', 'Plaza y vecinos', 'Perfil y ajustes', 'El bistró']}


async def cas(b, lg, w, h):
    nom = '%s %d×%d' % (lg, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, nom); D = DD(pg)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % lg))
    await charger(pg, jeu_debug(), 1200)
    if lg == 'fr' and w == 360: R.ok('ancienne partie : l’annonce est dans « Quoi de neuf ? »', 'Le menu Plus est rangé' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(VIDE)
    J = lambda c: D('JSON.stringify(' + c + ')')

    await D(OUVRE % 'more'); await pg.wait_for_timeout(500)
    e = json.loads(await pg.evaluate(TIENT)); R.ok(nom + ' : le menu tient sans défiler, aucun nom coupé', e == [True, True, []], e)
    t = await pg.evaluate("document.getElementById('mc').innerText"); R.ok(nom + ' : traduit', all(m in t.replace('\u00a0', ' ') for m in MOTS[lg]), t)
    await pg.screenshot(path=os.path.join(SORTIE, 'plus-%s-%d.png' % (lg, w)))
    for p in ('mat', 'garden', 'market'):
        await D(OUVRE % p); await pg.wait_for_timeout(350); e = json.loads(await pg.evaluate(ONGLETS))
        R.ok('%s : les onglets de « %s » tiennent tous' % (nom, p), e[1] <= 1 and e[2] == 1 and len(e[0]) == {'mat': 2, 'garden': 4, 'market': 4}[p], e)
    if lg != 'fr' or w != 360: await ctx.close(); return

    # rien n'a disparu : chaque entrée de MORE est dans le menu, dans un groupe, ou dans le tiroir de gauche
    e = json.loads(await J("(()=>{ openPanel('more'); const v=new Set([...document.querySelectorAll('#mc [data-v]')].map(b=>b.dataset.v)); for(const g of Object.values(PG_G)) if(v.has(g.L[0][0])) g.L.forEach(x=>v.add(x[0])); return MORE.map(m=>m[0]).filter(k=>!v.has(k)); })()"))
    R.ok('seuls Histoire, Missions, Ville, Succès et Noël ne sont plus répétés', set(e) <= {'story', 'daily', 'ville', 'succes', 'noel'}, e)
    await D("(()=>{ closeModal(); ecrOuvre(true); return 1; })()"); await pg.wait_for_timeout(400)
    R.ok('… et le tiroir de gauche les montre', await pg.evaluate("['sSto','sDay','sVille','sAch'].every(i=>{ const r=document.getElementById(i).getBoundingClientRect(); return r.width>20&&r.left>=0&&r.bottom<=innerHeight; })"))
    await D("(()=>{ ecrOuvre(false); return 1; })()")

    # de vrais touchers : tuile, onglet voisin, retour
    async def va(sel, veut):
        await pg.tap(sel); await pg.wait_for_timeout(450); e = json.loads(await J("[ui.panel,ui.tab]")); R.ok('toucher %s ouvre %s' % (sel, veut), e == veut, e)
    async def menu(): await D(OUVRE % 'more'); await pg.wait_for_timeout(350)
    await menu(); await va('#mc [data-v=market]', ['market', None]); await va('#tabs [data-v="habit/"]', ['habit', None]); await va('#tabs [data-v="projets/"]', ['projets', None])
    await menu(); await va('#mc [data-v=garden]', ['garden', 'potager']); await va('#tabs [data-v=stock]', ['garden', 'stock']); await va('#tabs [data-v="exc/"]', ['exc', None]); await va('#tabs [data-v="garden/marche"]', ['garden', 'marche'])
    await menu(); await va('#mc [data-v=shop]', ['shop', 'Tables']); await va('#tabs [data-v="shows/"]', ['shows', None])
    await menu(); await va('#mc [data-v=mat]', ['mat', None]); await va('#tabs [data-v="terrasse/"]', ['terrasse', None])
    for k in ('gestion', 'quiz', 'profil', 'avis'): await menu(); await va('#mc [data-v=%s]' % k, [k, None])
    # les habitués : « Adore : … » reste sur sa ligne, sans recouvrir la suite
    await D(OUVRE % 'habit'); await pg.wait_for_timeout(400)
    R.ok('habitués : aucun texte n’en recouvre un autre', await pg.evaluate("[...document.querySelectorAll('.rgC')].every(c=>{ const L=[...c.children].map(x=>x.getBoundingClientRect()); return L.every((r,i)=>!i||r.top>=L[i-1].bottom-1)&&[...c.children].every(x=>x.scrollHeight<=x.clientHeight+2||x.className==='rgP'||getComputedStyle(x).display==='inline'); })"))

    # le doigt : glisser passe d'une fenêtre du groupe à l'autre
    glisse = """([p,dx])=>{ window.__dbg("openPanel('"+p+"')"); const mc=document.getElementById('mc'), el=mc.querySelector('p')||mc, T=x=>new Touch({identifier:1,target:el,clientX:x,clientY:500}); const a=dx<0?300:60;
      el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(a)],changedTouches:[T(a)]})); el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(a+dx)]})); return window.__dbg('ui.panel'); }"""
    e = [await pg.evaluate(glisse, [p, d]) for p, d in (('market', -150), ('habit', 150), ('market', 150), ('mat', -150), ('exc', 150))]
    R.ok('glisser change de fenêtre dans le groupe, et s’arrête au bout', e == ['habit', 'market', 'market', 'terrasse', 'garden'], e)

    # les compteurs
    e = json.loads(await J("(()=>{ const T=todo(); openPanel('more'); const n=k=>{ const x=document.querySelector('#mc [data-v='+k+'] em'); return x?x.textContent:'0'; }, f=v=>v>9?'9+':String(v); return [T.more===T.garden+T.exc+T.quiz,n('garden')===f(T.garden+T.exc),n('mat')===f(T.mat),n('quiz')===f(T.quiz)]; })()"))
    R.ok('compteurs : chaque tuile additionne ses fenêtres, « Plus » ne répète pas le tiroir', e == [True] * 4, e)
    # une entrée future non rangée se voit quand même
    R.ok('une nouvelle entrée oubliée apparaît quand même', await D("(()=>{ MORE.push(['settings','Réglages','gear','#ccc','#999','#666']); openPanel('more'); const r=!!document.querySelector('.pgA [data-v=settings]'); MORE.pop(); return r; })()"))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for lg in os.environ.get('LG', 'fr en es').split():      # LG=fr : une seule langue
            await asyncio.gather(*[cas(b, lg, w, h) for w, h in ((360, 840), (690, 800))])
        await b.close()
    R.fin()

asyncio.run(main())
