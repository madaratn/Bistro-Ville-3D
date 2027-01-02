# Assiettes et couverts premium (v0.99.86) : l'achat en rubis, le niveau demandé, le choix gratuit ensuite, ce qui est déjà
# en salle qui change aussitôt, les recettes inventées, une sauvegarde abîmée ou ancienne. Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('assiettes et couverts')
FIGE = "(()=>{ window.__u=update; update=function(){}; modalQ.length=0; rwQ.length=0; closeModal(); return 1; })()"
DEPASSE = """()=>{ const W=innerWidth, d=[]; document.querySelectorAll('#mc button,#mc span,#mc p,#mc .dNm,#mc .dCard').forEach(x=>{ const r=x.getBoundingClientRect(); if(r.width&&(r.left<-1||r.right>W+1||x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).display!=='inline')) d.push(x.tagName+' '+x.textContent.slice(0,30)); }); return d; }"""


async def ouvrir(b, vp, langue, p, extra='', leger=True):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg)
    await pg.add_init_script(init_partie(p, "localStorage.setItem('bv_lang','%s');" % langue + extra, leger=leger))
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, DD(pg)


async def pret(pg, D):
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(FIGE)


async def jeu(b):
    p = json.loads(partie()); p['level'] = 8; p['coins'] = 5000; p['rb'] = {'n': 90}
    p['sg85'] = 1; p['sig'] = {'moi1': {'n': 'Mon plat', 'c': 'Plat', 'f': 'assiette', 'i': ['tomate', 'riz', 'basilic']}}
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', json.dumps(p), "localStorage.setItem('bv_lite','0');", leger=False)
    J = lambda c: D('JSON.stringify(' + c + ')')
    lire = lambda s: pg.evaluate("s=>document.querySelector(s).innerText", s)
    R.ok('ancienne partie : l’annonce est dans « Quoi de neuf ? »', 'De la vaisselle premium' in await lire('#mc'))
    await pret(pg, D)
    R.ok('ancienne partie : rien ne change', json.loads(await J("[state.vs===undefined,vsA(),vsC(),vsCle(),vsPlat(),vsMain()]")) == [True, 'simple', 'simple', '', None, None])
    e = json.loads(await J("""(()=>{ const o=[], K=[...Object.keys(VS_A),...Object.keys(VS_C)].filter(k=>k!=='simple'); if(new Set(K).size!==K.length) o.push('clé en double'); const box=(g,n,r)=>{ let c=0; g.traverse(m=>{ if(!m.isMesh) return; c++; const p=m.position; if(!(Math.hypot(p.x,p.z)<r&&p.y<.03&&p.y>-.02)) o.push([n,p.x,p.y,p.z]); }); if(c<3) o.push([n,c]); };
      for(const k in VS_A) if(k!=='simple') box(vsDessin(k),k,.15); for(const k in VS_C) for(const q of ['f','k']) box(vsCouvert(k,q),k+q,.07); return o; })()"""))
    R.ok('chaque pièce se dessine et tient à sa place', not e, e)

    # une salle en plein service, avec des plats posés et des clients qui mangent
    await D("(()=>{ update=window.__u; state.open=true; state.menu=['steak','moi1']; for(let i=0;i<6000&&!(custs.filter(c=>c.st==='eat').length>1);i++) update(1/20); update=function(){}; return 1; })()"); await pg.wait_for_timeout(1500)
    TABLES = "(()=>{ let n=0,s=0; for(const [id,o] of fObjs) if(o.g.userData.kind==='table'){ s++; if(o.key.includes('~')) n++; } return [n,s]; })()"
    DESSINS = "[...SD.inst].filter(([k,I])=>I.n>0&&k.includes('~')).map(x=>x[0]).join(' ')"
    e = json.loads(await J("[%s,%s,custs.filter(c=>c.st==='eat').length]" % (TABLES, DESSINS))); R.ok('avant l’achat, la salle a la vaisselle simple', e[0][0] == 0 and e[0][1] > 0 and e[1] == '' and e[2] > 1, e)

    # l'achat, avec le doigt
    await D("openPanel('prem')"); await pg.wait_for_timeout(500); await pg.tap('#tabs [data-v="vais/"]'); await pg.wait_for_timeout(900)
    im = await pg.evaluate("[...document.querySelectorAll('#mc img')].filter(i=>!i.classList.contains('fi')).map(i=>i.src.length)")
    R.ok('la fenêtre montre une image de chaque service', len(im) == 13 and min(im) > 2000, im)
    e = json.loads(await J("[...document.querySelectorAll('#mc [data-a=vsprend]')].map(b=>b.dataset.v+(b.disabled?'-':''))"))
    R.ok('au niveau 8 : seuls les services de niveau 8 ou moins s’achètent', e == ['a/bleuet', 'a/gres', 'a/rosier', 'c/olivier', 'c/cuivre'], e)
    await D("(()=>{ ACT.vsprend('a/nuit'); ACT.vsprend('c/bleuet'); ACT.vsprend('a/constructor'); ACT.vsmet('a/gres'); return 1; })()")
    R.ok('ni un niveau trop haut, ni une clé inconnue, ni un service pas acheté', json.loads(await J("[state.vs===undefined,rbN()===90]")) == [True, True])
    c0 = await D('rbN()'); px = await D('dishPrice(DISHM.steak)'); im0 = await D('foodThumbs[DISHM.moi1.e]')
    await pg.tap('#mc [data-v="a/rosier"]'); await pg.wait_for_timeout(400); R.ok('un premier toucher demande confirmation', await D('rbN()') == c0)
    await pg.tap('#mc [data-v="a/rosier"]'); await pg.wait_for_timeout(400)
    R.ok('acheté : payé une fois, sur les tables, prix des plats inchangés', json.loads(await J("[state.vs,rbN(),dishPrice(DISHM.steak)]")) == [{'o': ['rosier'], 'a': 'rosier'}, c0 - 65, px])
    e = json.loads(await J("[...document.querySelectorAll('#mc [data-a=vsprend]')].filter(b=>!b.disabled).map(b=>b.dataset.v)"))
    R.ok('plus assez de rubis : les boutons trop chers sont éteints', e == ['a/bleuet', 'c/olivier'], e)
    await pg.tap('#mc [data-v="c/olivier"]'); await pg.wait_for_timeout(300); await pg.tap('#mc [data-v="c/olivier"]'); await D('closeModal()'); await pg.wait_for_timeout(1800)
    e = json.loads(await J("[%s,%s]" % (TABLES, DESSINS))); R.ok('la salle change tout de suite : tables, assiettes posées, fourchettes', e[0][0] == e[0][1] > 0 and 'assiette~rosier~olivier' in e[1] and 'tenu|fork~rosier~olivier' in e[1], e)
    R.ok('la recette inventée est dressée dans la nouvelle assiette', await D('foodThumbs[DISHM.moi1.e]') not in ('', None, im0))
    await pg.screenshot(path=os.path.join(SORTIE, 'vaisselle-salle.png'))

    # revenir au simple, puis reprendre : gratuit
    c1 = await D('rbN()'); await D("(()=>{ ACT.vsmet('a/simple'); ACT.vsmet('c/simple'); return 1; })()"); await pg.wait_for_timeout(1500)
    e = json.loads(await J("[vsCle(),state.vs.o,rbN(),%s,%s]" % (TABLES, DESSINS))); R.ok('revenir au service simple : gratuit, l’achat reste', e[:3] == ['', ['rosier', 'olivier'], c1] and e[3][0] == 0 and e[4] == '', e)
    await D("(()=>{ ACT.vsmet('a/rosier'); ACT.vsprend('a/rosier'); return 1; })()"); R.ok('on ne paie pas deux fois', await D('rbN()') == c1)
    # le service continue : plateau, restes, plonge
    e = json.loads(await J("""(()=>{ update=window.__u; const n0=state.stats?state.stats.served||0:0; for(let i=0;i<3000;i++) update(1/20); update=function(){}; return [custs.length>0,vsA()]; })()""")); await pg.wait_for_timeout(1200)
    R.ok('le service continue avec la nouvelle vaisselle', e == [True, 'rosier'], e)
    # depuis une recette
    await D("ACT.sgo('moi2')"); await D("ACT.sgo('moi1')"); await pg.wait_for_timeout(300); await pg.tap('#mc [data-a=vsva]'); await pg.wait_for_timeout(500)
    R.ok('« Changer d’assiettes » mène à la vaisselle, le brouillon attend', await D("ui.panel+(ui.sg?1:0)") == 'vais1')
    await D("(()=>{ save(); return 1; })()"); sv = await pg.evaluate("localStorage.getItem('bistroville_v2')")
    await ctx.close(); return sv


async def abimee(b):
    for vs, attendu in (([1], ['simple', 'simple']), ({'o': 'x', 'a': 'nuit', 'c': 4}, ['simple', 'simple']), ({'o': ['nuit', 'nuit', '__proto__', 7], 'a': 'nuit', 'c': 'dore'}, ['nuit', 'simple'])):
        p = json.loads(partie()); p['vs'] = vs; p['vs86'] = 1
        ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', json.dumps(p)); await pret(pg, D)
        e = json.loads(await D("JSON.stringify([vsA(),vsC(),state.vs?state.vs.o:[]])")); R.ok('sauvegarde abîmée %s : le jeu s’ouvre' % json.dumps(vs)[:30], e[:2] == attendu and e[2] == (['nuit'] if attendu[0] == 'nuit' else []), e)
        await ctx.close()


async def ecrans(b, sv, langue, vp, nom, mots):
    ctx, pg, D = await ouvrir(b, vp, langue, sv); await pret(pg, D)
    R.ok(nom + ' : la partie se rouvre avec sa vaisselle', await D("vsCle()") == '~rosier~simple')
    await D("openPanel('vais')"); await pg.wait_for_timeout(1200)
    t = await pg.evaluate("document.getElementById('modal').innerText"); d = await pg.evaluate(DEPASSE)
    R.ok(nom + ' : rien ne dépasse', not d, d); R.ok(nom + ' : traduit', all(m in t for m in mots), [m for m in mots if m not in t])
    await pg.screenshot(path=os.path.join(SORTIE, 'vaisselle-%s.png' % nom)); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        sv, _ = await asyncio.gather(jeu(b), abimee(b))
        petit = {'width': 360, 'height': 840}
        await asyncio.gather(*[ecrans(b, sv, l, vp, n, m) for l, vp, n, m in (('fr', {'width': 690, 'height': 800}, 'déplié', ['La vaisselle', 'Nuit étoilée']), ('en', petit, 'anglais', ['Tableware', 'Starlit Night', 'Buy', 'On your tables', 'Cutlery']), ('es', petit, 'espagnol', ['Vajilla', 'Noche estrellada', 'Comprar', 'En tus mesas', 'Cubiertos']))])
        await b.close()
    R.fin()


asyncio.run(main())
