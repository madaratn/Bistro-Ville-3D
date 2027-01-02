# La boutique premium (v0.99.95) : le bandeau du menu Plus, les quatre rayons, l'essai puis l'achat d'une tenue et le retour, les packs à
# durée limitée (vraies dates, prix, pièces déjà à soi, niveau), les anciennes parties. Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('boutique premium')
FIGE = "(()=>{ update=function(){}; modalQ.length=0; rwQ.length=0; closeModal(); return 1; })()"
JOUR = "(()=>{ prNow=()=>new Date(%d,%d-1,%d,23,30); return 1; })()"
DEPASSE = """()=>{ const W=innerWidth, d=[]; document.querySelectorAll('#mc button,#mc span,#mc p,#mc b,#mc small').forEach(x=>{ const r=x.getBoundingClientRect(); if(r.width&&(r.left<-1||r.right>W+1||x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).display!=='inline')) d.push(x.tagName+' '+x.textContent.slice(0,30)); }); const t=document.getElementById('tabs'); if(t.scrollWidth>t.clientWidth+1) d.push('onglets'); return d; }"""


async def ouvrir(b, vp, langue, p):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, langue); D = DD(pg)
    await pg.add_init_script(init_partie(json.dumps(p), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, D


async def pret(pg, D):
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(FIGE)


async def jeu(b):
    p = json.loads(partie()); p['level'] = 8; p['coins'] = 9000; p['rb'] = {'n': 150}; p['pr'] = [3]
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', p)
    J = lambda c: D('JSON.stringify(' + c + ')')
    texte = lambda: pg.evaluate("document.getElementById('mc').innerText.replace(/\\u00a0/g,' ')")
    async def va(sel): await pg.tap(sel); await pg.wait_for_timeout(450)
    R.ok('ancienne partie, clé abîmée : elle s’ouvre, l’annonce est là', 'La Boutique premium ouvre' in await texte())
    await pret(pg, D)

    # les dates : chaque pack a des pièces qui existent, aucun ne se chevauche, le premier et le dernier jour comptent
    e = json.loads(await J("PR_PK.filter((P,i)=>prNum(P.d)>prNum(P.f)||P.d[1]===1||P.f[1]===1||i&&prNum(PR_PK[i-1].f)>=prNum(P.d)||P.L.length<3||P.L.some(c=>{ const x=prDe(c); return !x.p||!x.n; })).map(P=>P.k)"))
    R.ok('packs : vraies pièces, dates qui ne se chevauchent pas', e == [], e)
    e = json.loads(await J("(()=>{ const f=prNow, o=[]; for(const [m,j] of [[1,1],[1,2],[1,17],[1,18],[12,31]]){ prNow=()=>new Date(2027,m-1,j,23,30); const P=prPack(); o.push([P?P.k:null,P?prReste(P):null,prSuivant().k]); } prNow=f; return o; })()"))
    R.ok('un pack ouvre et ferme au bon jour', e == [[None, None, 'hiver'], ['hiver', 15, 'coeur'], ['hiver', 0, 'coeur'], [None, None, 'coeur'], ['reveillon', 0, 'hiver']], e)

    await D(JOUR % (2027, 1, 2)); await D("openPanel('more')"); await pg.wait_for_timeout(300)
    R.ok('vente fermée : le bandeau n’annonce pas de pack', await pg.evaluate("!document.querySelector('.bpM').innerText.includes('janvier')&&!document.querySelector('.bpM em')"))
    await D("(()=>{ pubOn=true; openPanel('more'); return 1; })()"); await pg.wait_for_timeout(400)
    R.ok('menu Plus : le bandeau annonce le pack, tout tient sans défiler', await pg.evaluate("document.querySelector('.bpM').innerText.includes('17 janvier')&&!!document.querySelector('.bpM em')&&document.getElementById('mc').scrollHeight<=document.getElementById('mc').clientHeight+1"))
    await va('#mc [data-v=prem]'); R.ok('le bandeau ouvre la boutique, à la une', json.loads(await J("[ui.panel,ui.tab]")) == ['prem', 'une'])
    t = await texte(); R.ok('le pack dit sa fin, et ce qui se passe après', all(m in t for m in ('Jusqu’au 17 janvier', 'Encore 15 jours', 'reste en vente à son prix normal', 'Prochain pack : Saint-Valentin')), t[:400])

    # essayer une tenue, l'acheter, revenir
    await va('#tabs [data-v=tenues]')
    await pg.wait_for_function("!document.querySelector('#mc img[data-pr]:not([src])')", timeout=90000); R.ok('chaque tenue a sa photo', await pg.evaluate("document.querySelectorAll('#mc img[data-pr]').length") == 16)
    await pg.evaluate("document.querySelector('#mc [data-v=\":c:borsa\"]').scrollIntoView({block:'center'})"); await va('#mc [data-v=":c:borsa"]')
    R.ok('toucher une tenue : on l’essaie dans la garde-robe, rien n’est payé', json.loads(await J("[ui.panel,ui.tnE,rbN()]")) == ['hab', ['c', 'borsa'], 150])
    await D('(()=>{ state.coins=9000; return 1; })()'); await va('#mc [data-a=tnach]'); R.ok('… on l’achète là', json.loads(await J("[rbN(),!!state.tn.a['c:borsa'],state.coins]")) == [125, True, 9000])
    await va('#mc [data-a=prret]'); R.ok('… et l’on revient au même rayon', json.loads(await J("[ui.panel,ui.tab]")) == ['prem', 'tenues'])
    await D("(()=>{ ACT.tnva('s'+state.staff[0].id); return 1; })()"); R.ok('depuis l’équipe, pas de bouton de retour vers la boutique', not await pg.evaluate("!!document.querySelector('[data-a=prret]')"))

    # le pack : seulement ce qui manque, 30 % moins cher, une seule fois
    await D("openPanel('prem')"); await pg.wait_for_timeout(400)
    R.ok('une pièce déjà à soi n’est pas repayée', json.loads(await J("[prCompte(prPack()).plein,prCompte(prPack()).p]")) == [75, 55])
    await D("(()=>{ ACT.prpack('coeur'); ACT.prpack('constructor'); return 1; })()"); R.ok('un pack hors de ses dates ne s’achète pas', await D('rbN()') == 125)
    await D("(()=>{ state.level=7; ACT.prpack('hiver'); state.level=8; rbMet(50); ACT.prpack('hiver'); ACT.prpack('hiver'); return 1; })()"); R.ok('ni sans le niveau, ni sans les rubis', await D('rbN()') == 50)
    await D("(()=>{ rbMet(125); renderPanel(); return 1; })()"); await va('#mc [data-a=prpack]'); R.ok('un premier toucher demande confirmation', await D('rbN()') == 125 and 'Confirmer' in await texte()); await va('#mc [data-a=prpack]')
    e = json.loads(await J("[rbN(),['a:montre','n:soie','c:borsa'].every(k=>state.tn.a[k]),state.vs.o]")); R.ok('le pack acheté donne tout', e == [70, True, ['cuivre']], e)
    await D("ACT.prpack('hiver')"); R.ok('on ne le paie pas deux fois', await D('rbN()') == 70 and 'Ce pack est à toi' in await texte())
    await D(JOUR % (2027, 1, 18)); await D("openPanel('prem')"); R.ok('après la date, le pack n’est plus là, les pièces restent', not await pg.evaluate("!!document.querySelector('.bpK')") and await D("prDe('c/cuivre').own&&prDe('a:montre').own"))

    # la vaisselle, les personnages
    await D("ACT.prvoir('a/rosier')"); R.ok('toucher une assiette mène à sa carte', await pg.evaluate("!!document.querySelector('.bpIci[data-vs=\"a/rosier\"]')"))
    await D("openPanel('prem','persos')"); await pg.wait_for_timeout(300); R.ok('les six personnages, avec l’invitation gratuite', await pg.evaluate("document.querySelectorAll('.bpP').length===6&&document.querySelectorAll('.bpP [data-a=pkinv]').length===6"))
    await va('#mc [data-a=prfiche]'); R.ok('la fiche s’ouvre, et ramène à la boutique', await D("ui.panel") == 'perso' and await pg.evaluate("!!document.querySelector('[data-a=prret]')"))
    await va('#mc [data-a=prret]'); await va('#mc [data-a=pkinv][data-v=nino]'); await pg.wait_for_timeout(600); R.ok('inviter depuis la boutique', await D("!!pkAt('nino')||pkS().inv==='nino'"))
    await D(PASSER); await D("(()=>{ state.level=3; openPanel('more'); return 1; })()"); R.ok('avant le niveau 4, pas de bandeau', not await pg.evaluate("!!document.querySelector('.bpM')"))
    await ctx.close()


async def ecrans(b, langue, vp, nom, mots, nv):
    p = json.loads(partie()); p['level'] = nv; p['coins'] = 3000
    ctx, pg, D = await ouvrir(b, vp, langue, p); await pret(pg, D); await D(JOUR % (2027, 2, 6)); t = ''; d = []
    for o in ("'prem','une'", "'prem','persos'", "'prem','tenues'", 'x'):
        await D("(()=>{ ACT.prx('x'); renderPanel(); return 1; })()" if o == 'x' else "openPanel(%s)" % o); await pg.wait_for_timeout(500)
        t += await pg.evaluate("document.getElementById('modal').innerText"); d += await pg.evaluate(DEPASSE)
        await pg.screenshot(path=os.path.join(SORTIE, 'boutique-%s-%s.png' % (nom, o.split("'")[-2] if o != 'x' else 'exclusifs')))
    t = t.replace('\u00a0', ' '); R.ok(nom + ' : rien ne dépasse', not d, d); R.ok(nom + ' : traduit', all(m in t for m in mots), [m for m in mots if m not in t]); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p); petit = {'width': 360, 'height': 840}
        await asyncio.gather(jeu(b), *[ecrans(b, *a) for a in (
            ('fr', {'width': 690, 'height': 800}, 'déplié', ['Jusqu’au 16 février', 'Habits exclusifs'], 12),
            ('en', petit, 'anglais', ['Premium shop', 'Until February 16', 'Next pack', 'Buy the pack', 'Exclusive outfits'], 8),
            ('es', petit, 'espagnol', ['Tienda premium', 'Hasta el 16 de febrero', 'Próximo pack', 'Conjuntos exclusivos'], 5))])
        await b.close()
    R.fin()


if __name__ == '__main__': asyncio.run(main())
