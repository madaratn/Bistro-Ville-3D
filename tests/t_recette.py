# Inventer sa propre recette (v0.99.85) : l'accord et le prix annoncés, le coût, le nom gardé tel quel, le plat servi en salle,
# la partie rouverte, une sauvegarde abîmée ou ancienne. Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('inventer sa recette')
FIGE = "(()=>{ window.__u=update; update=function(){}; modalQ.length=0; rwQ.length=0; closeModal(); return 1; })()"
DEPASSE = """()=>{ const W=innerWidth, d=[]; document.querySelectorAll('#mc button,#mc span,#mc p,#mc h3,#mc label,#mc .dCard').forEach(x=>{ const r=x.getBoundingClientRect(); if(r.width&&(r.left<-1||r.right>W+1||x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).display!=='inline')) d.push(x.tagName+' '+x.textContent.slice(0,30)); }); return d; }"""


async def ouvrir(b, vp, langue, p):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg)
    await pg.add_init_script(init_partie(p, "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, DD(pg)


async def pret(pg, D):
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(FIGE)


async def jeu(b):
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', partie())
    J = lambda c: D('JSON.stringify(' + c + ')')
    lire = lambda s: pg.evaluate("s=>document.querySelector(s).innerText", s)
    R.ok('ancienne partie : l’annonce est dans « Quoi de neuf ? »', 'Invente ta propre recette' in await lire('#mc'))
    await pret(pg, D)
    R.ok('ancienne partie : rien n’est inventé, la carte ne change pas', await D("state.sig===undefined&&state.menu.every(id=>DISHM[id])"))

    # 1) les règles : listes propres, prix borné
    e = json.loads(await J("""(()=>{ const o=[]; for(const p of [...SG_OUI,...SG_NON]){ const [a,b]=p.split('-'); if(!sgHas(ING,a)||!sgHas(ING,b)||a===b) o.push(p); } for(const p of SG_OUI){ const [a,b]=p.split('-'); if(sgPaire(SG_NON,a,b)) o.push('deux fois '+p); }
      for(const k of sgIng()){ if(!SG_M[k]||!SG_COUL[k]) o.push('dessin '+k); if([...SG_OUI].filter(p=>p.split('-').includes(k)).length<2) o.push('seul '+k); } return o; })()"""))
    R.ok('chaque ingrédient a son dessin et au moins deux amis ; aucune paire contradictoire', not e, e)
    e = json.loads(await J("""(()=>{ const o=[], L0=state.level, K=sgIng(); for(const lv of [4,10,18,30]){ state.level=lv; for(const c in SG_C){ let m=0; for(let a=0;a<K.length;a++) for(let b=a+1;b<K.length;b++) for(let d=b+1;d<K.length;d++) m=Math.max(m,sgP(c,[K[a],K[b],K[d]])); o.push([lv,c,m,Math.max(...DISH.filter(d=>d.u<=lv&&!d.noel&&!d.fete).map(d=>d.p))]); } } state.level=L0; return o; })()"""))
    R.ok('le prix monte avec le niveau et ne dépasse jamais de plus de 10 % le meilleur plat ouvert', all(x[2] <= x[3] * 1.1 + 1 and x[2] > 0 for x in e) and e[1][2] < e[4][2] < e[7][2] < e[10][2], e)

    # 2) créer, avec les doigts
    await D("(()=>{ for(const k in ING) state.inv[k]=0; state.inv.tomate=5; state.inv.basilic=3; state.inv.poisson=2; state.menu=state.menu.slice(0,3); openPanel('menu','plats'); return 1; })()"); await pg.wait_for_timeout(500)
    e = json.loads(await J("[document.querySelectorAll('.sgM [data-a=sgo]').length,document.querySelectorAll('.sgM .sgL').length]"))
    R.ok('au niveau 10 : deux places ouvertes, la troisième au niveau 18', e == [2, 1], e)
    await pg.tap('.sgM [data-a=sgo][data-v=moi1]'); await pg.wait_for_timeout(500)
    for k in ('tomate', 'basilic', 'poisson'): await pg.tap('#mc [data-a=sging][data-v=%s]' % k)
    await pg.tap('#mc [data-a=sging][data-v=riz]')
    R.ok('trois ingrédients, pas quatre', json.loads(await J("ui.sg.i")) == ['tomate', 'basilic', 'poisson'])
    R.ok('il manque du poisson : on ne peut pas créer, et le jeu dit où aller', await pg.is_disabled('#mc [data-a=sgfait]') and 'épicerie' in await lire('.sgB'), await lire('.sgB'))
    await pg.fill('#sgNom', "L'été <b>d'Odette & co"); await pg.tap('#mc [data-a=sgch]'); await pg.wait_for_timeout(400)
    R.ok('l’épicerie s’ouvre', await D("[ui.panel,ui.tab].join()") == 'garden,marche')
    await D("(()=>{ state.inv.poisson=3; openPanel('menu','plats'); return 1; })()"); await pg.wait_for_timeout(300); await pg.tap('.sgM [data-a=sgo][data-v=moi1]'); await pg.wait_for_timeout(400)
    R.ok('le brouillon a attendu, le nom est nettoyé', await pg.input_value('#sgNom') == 'L’été bd’Odette co', await pg.input_value('#sgNom'))
    await pg.fill('#sgNom', 'L’été d’Odette'); await pg.tap('#mc [data-a=sgf][data-v=bol]'); await pg.wait_for_timeout(200)
    promis = int((await lire('.sgH strong')).strip()); await pg.tap('#mc [data-a=sgfait]'); await pg.wait_for_timeout(500)
    e = json.loads(await J("[state.sig,state.menu.includes('moi1'),state.inv.tomate,state.inv.basilic,state.inv.poisson,dishPrice(DISHM.moi1),!!foodThumbs[DISHM.moi1.e],POT_DISH.includes('moi1')]"))
    R.ok('le plat est à la carte, au prix annoncé, 3 de chaque ingrédient en moins', e == [{'moi1': {'n': 'L’été d’Odette', 'c': 'Plat', 'f': 'bol', 'i': ['tomate', 'basilic', 'poisson']}}, True, 2, 0, 0, promis, True, True], (promis, e))
    await D("(()=>{ rwS=null; rwQ.length=0; const r=document.getElementById('rw'); if(r){ r.className=''; r.innerHTML=''; } return 1; })()")

    # 3) modifier : gratuit sans nouvel ingrédient, sinon seulement le nouveau ; niveau et maîtrise gardés
    e = json.loads(await J("""(()=>{ const o=[]; state.dl.moi1=4; (state.dm||(state.dm={})).moi1=30; const k0=FOOD_KEYS.get(DISHM.moi1.e); ACT.sgo('moi1'); ACT.sgf('tourte'); ACT.sgfait(); o.push(state.sig.moi1.f,state.inv.tomate,FOOD_KEYS.get(DISHM.moi1.e)!==k0,!FOOD_BUILD[k0],POT_DISH.includes('moi1'));
      state.inv.citron=4; ACT.sgo('moi1'); ACT.sging('tomate'); ACT.sging('citron'); ACT.sgfait(); o.push(state.sig.moi1.i.join(),state.inv.tomate,state.inv.citron,state.dl.moi1,state.dm.moi1);
      ACT.sgo('moi3'); o.push(ui.sg===null); return o; })()"""))
    R.ok('modifier : on ne paie que l’ingrédient nouveau, le niveau reste, une place fermée le reste', e == ['tourte', 2, True, True, False, 'basilic,poisson,citron', 2, 1, 4, 30, True], e)

    # 4) un vrai service : le plat est commandé, cuisiné, mangé et payé
    e = json.loads(await J("""(()=>{ update=window.__u; closeModal(); state.open=true; state.menu=['moi1']; const n0=state.dm.moi1, vu={}; for(let i=0;i<9000&&state.dm.moi1<n0+3;i++){ update(1/20); for(const o of orders) if(o.dish==='moi1') vu[o.st]=1; } update=function(){}; return [state.dm.moi1-n0,Object.keys(vu).sort()]; })()"""))
    R.ok('en salle : commandé, préparé, servi et payé', e[0] >= 3 and {'cooking', 'ready', 'carried'} <= set(e[1]), e)
    e = json.loads(await J("""(()=>{ const o=[]; for(const f in SG_F) for(const k of ['tomate','lait','chocolat']){ const L=[k,'riz','citron'], g=sgPlat3D({f,i:L}); let n=0; g.traverse(m=>{ if(m.isMesh){ n++; const p=m.position; if(isNaN(p.x+p.y+p.z)||Math.hypot(p.x,p.z)>.13) o.push([f,k,p.x,p.y,p.z]); } }); if(n<8) o.push([f,k,n]); } return o; })()"""))
    R.ok('chaque présentation se dessine et tient dans l’assiette', not e, e)
    await D("(()=>{ save(); return 1; })()"); sv = await pg.evaluate("localStorage.getItem('bistroville_v2')")
    await ctx.close()
    return sv


async def abimee(b):
    p = json.loads(partie()); p['sg85'] = 1; p['menu'] = ['moi1', 'moi2', 'moi3']; p['pdj'] = {'id': 'moi1', 'n': 1}
    p['sig'] = {'moi1': {'n': '<img src=x>', 'c': 'Plat', 'f': 'bol', 'i': ['tomate', 'riz', 'ble']}, 'moi2': {'n': 'Bon', 'c': 'Plat', 'f': 'constructor', 'i': ['tomate', 'riz', 'ble']}, 'moi3': {'n': 'Mon plat', 'c': 'Dessert', 'f': 'coupe', 'i': ['fraise', 'lait', 'miel']}}
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', json.dumps(p)); await pret(pg, D)
    e = json.loads(await D("JSON.stringify([Object.keys(state.sig),state.menu,state.pdj&&state.pdj.id,DISHM.moi3.n])"))
    R.ok('sauvegarde abîmée : les recettes fausses sont écartées, la bonne reste', e[0] == ['moi3'] and e[1] == ['moi3'] and e[2] != 'moi1' and e[3] == 'Mon plat', e)
    await ctx.close()


async def ecrans(b, sv, langue, vp, nom, mots):
    ctx, pg, D = await ouvrir(b, vp, langue, sv); await pret(pg, D)
    e = json.loads(await D("JSON.stringify([DISHM.moi1.n,DISHM.moi1.ing,!!foodThumbs[DISHM.moi1.e],lvl('moi1')])"))
    R.ok(nom + ' : la partie se rouvre avec son plat et son image', e == ['L’été d’Odette', ['basilic', 'poisson', 'citron'], True, 4], e)
    txt = ''
    for quoi, act in (('recettes', "openPanel('menu','plats')"), ('vide', "ACT.sgo('moi2')"), ('modifier', "ACT.sgo('moi1')"), ('carte', "openPanel('menu','carte')")):
        await D("(()=>{ closeModal(); state.menu=['moi1','salade']; %s; return 1; })()" % act); await pg.wait_for_timeout(800)
        t = await pg.evaluate("document.getElementById('modal').innerText"); txt += t
        d = await pg.evaluate(DEPASSE); R.ok('%s, %s : rien ne dépasse' % (nom, quoi), not d, d)
        if quoi in ('recettes', 'carte'): R.ok('%s, %s : le nom reste tel quel' % (nom, quoi), 'L’été d’Odette' in t, t[:300])
        await pg.screenshot(path=os.path.join(SORTIE, 'recette-%s-%s.png' % (nom, quoi)))
    R.ok(nom + ' : traduit', all(m in txt for m in mots), [m for m in mots if m not in txt])
    if langue != 'fr':
        e = json.loads(await D("JSON.stringify([lgTr('À l’ardoise aujourd’hui : L’été d’Odette.'),lgTr(sgAccord('Plat',['oignon','lait','riz']).t),lgTr(sgAccord('Plat',['tomate','basilic','riz']).t),lgTr(sgAccord('Dessert',['poisson','basilic','riz']).t)])"))
        R.ok(nom + ' : les phrases d’Odette et les annonces aussi', all(e) and 'L’été d’Odette' in e[0] and not any(m in ' '.join(e[1:]) for m in ('gnon', 'omate et', 'oisson', 'assiette')), e)
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        sv = await jeu(b); await abimee(b)
        petit = {'width': 360, 'height': 840}
        await asyncio.gather(*[ecrans(b, sv, l, vp, n, m) for l, vp, n, m in (('fr', {'width': 690, 'height': 800}, 'déplié', ['Mes créations', 'La présentation']), ('en', petit, 'anglais', ['My creations', 'Presentation', 'Basil', 'Edit']), ('es', petit, 'espagnol', ['Mis creaciones', 'La presentación', 'Albahaca', 'Modificar']))])
        await b.close()
    R.fin()


asyncio.run(main())
