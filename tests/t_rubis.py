# Les rubis (v0.99.97) : vente fermée, rien ne s'ajoute ; en aperçu, achat d'essai en deux touchers ; échange en pièces du jeu ; un personnage
# premium gardé pour de bon ; anciennes parties et soldes abîmés. Trois langues, téléphone plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger
from t_boutique import DEPASSE, FIGE

R = Resultats('rubis')


async def ouvrir(b, vp, langue, p, plus=''):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, langue); D = DD(pg)
    await pg.add_init_script(init_partie(json.dumps(p), "localStorage.setItem('bv_lang','%s');%s" % (langue, plus)))
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, D


async def pret(pg, D):
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(FIGE)


async def jeu(b):
    p = json.loads(partie()); p['level'] = 8; p['coins'] = 1000; p['rb'] = [5]; p['tn'] = {'a': {'c:borsa': 1}, 'p': {}}; p['vs'] = {'o': ['rosier'], 'a': 'rosier'}
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', p)
    J = lambda c: D('JSON.stringify(' + c + ')')
    texte = lambda: pg.evaluate("document.getElementById('mc').innerText.replace(/[\\u00a0\\u202f]/g,' ')")
    async def va(sel): await pg.tap(sel); await pg.wait_for_timeout(400)
    R.ok('ancienne partie, solde abîmé : elle s’ouvre, l’annonce est là', 'Les rubis, la monnaie premium' in await texte())
    await pret(pg, D)
    await D('(()=>{ state.coins=1000; return 1; })()')
    R.ok('zéro rubis ; ce qui était acheté en pièces reste acquis', json.loads(await J("[rbN(),prDe('c:borsa').own,prDe('a/rosier').own]")) == [0, True, True])
    e = json.loads(await J("[null,{},{n:-4},{n:'9'},{n:NaN},{n:12.7},'x',[3]].map(v=>{ state.rb=v; return rbN(); })")); R.ok('soldes abîmés : zéro', e == [0, 0, 0, 0, 0, 12, 0, 0], e)
    await D("(()=>{ state.rb={n:0}; openPanel('prem'); return 1; })()"); await va('#mc [data-a=rbva]')
    t = await texte(); R.ok('la boutique de rubis s’ouvre, avec les vrais prix', await D('ui.panel') == 'rubis' and all(m in t for m in ('0,99 €', '9,99 €', 'seulement avec de l’argent réel', 'rien n’est à payer')), t[:500])

    # la vente est fermée : rien ne s'ajoute, même en forçant
    await D("(()=>{ for(let i=0;i<4;i++) ACT.rbach(0); ACT.rbech(10); ACT.rbech(10); return 1; })()")
    R.ok('vente fermée : boutons éteints, aucun rubis', json.loads(await J("[RB_OUVERT,rbN(),state.coins,[...document.querySelectorAll('#mc [data-a=rbach],#mc [data-a=rbech]')].every(b=>b.disabled)]")) == [False, 0, 1000, True])

    # aperçu : l'achat d'essai, en deux touchers
    await D("(()=>{ pubOn=true; renderPanel(); return 1; })()"); await va('#mc [data-a=rbach][data-v="1"]'); R.ok('essai : un premier toucher ne donne rien', await D('rbN()') == 0 and 'Confirmer' in await texte())
    await va('#mc [data-a=rbach][data-v="1"]'); R.ok('… le second ajoute les 320 rubis, comptés comme essai', json.loads(await J('[rbN(),state.rb.es]')) == [320, 320])
    await D("(()=>{ ACT.rbach(0); rbCt-=6000; ACT.rbach(0); rbC=''; ACT.rbach(0); ACT.rbach(1); return 1; })()"); R.ok('trop tard, ou un autre bouton : pas d’achat', await D('rbN()') == 320)

    # l'échange, dans un seul sens
    r0 = await J('[state.coins,state.today&&state.today.rev]')
    await pg.evaluate("document.querySelector('#mc [data-a=rbech]').scrollIntoView({block:'center'})"); await va('#mc [data-a=rbech][data-v="10"]'); await va('#mc [data-a=rbech][data-v="10"]')
    e = json.loads(await J('[rbN(),state.coins,state.today&&state.today.rev]')); R.ok('10 rubis = 1 000 pièces, sans compter comme une recette', e == [310, 2000, json.loads(r0)[1]], e)
    await D("(()=>{ for(const v of [-10,0,7,1e9,'x']){ ACT.rbech(v); ACT.rbech(v); } return 1; })()"); R.ok('aucun autre montant', json.loads(await J('[rbN(),state.coins]')) == [310, 2000])
    await va('#mc [data-a=prret]'); R.ok('retour à la boutique premium', await D('ui.panel') == 'prem')

    # le retour garde son chemin : tenues, garde-robe, rubis, garde-robe, tenues
    await D("(()=>{ rbMet(5); openPanel('prem','tenues'); ACT.prvoir(':a:montre'); return 1; })()"); await va('#mc [data-a=rbva]'); await va('#mc [data-a=prret]'); a = await D('ui.panel'); await va('#mc [data-a=prret]')
    R.ok('depuis une tenue trop chère : rubis, puis retour pas à pas', [a, await D('ui.panel'), await D('ui.tab')] == ['hab', 'prem', 'tenues'])

    # garder un personnage
    await D("(()=>{ rbMet(299); ACT.pkach('dorian'); return 1; })()"); R.ok('pas assez : on va à la boutique de rubis', json.loads(await J("[ui.panel,rbN(),!!pkS().o.dorian]")) == ['rubis', 299, False])
    await D("(()=>{ rbMet(310); ACT.pkach('mado'); ACT.pkach('mado'); ACT.pkach('constructor'); openPanel('prem','persos'); ACT.prfiche('dorian'); return 1; })()"); await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelector('#mc [data-a=pkach]').scrollIntoView({block:'center'})"); await va('#mc [data-a=pkach]'); await va('#mc [data-a=pkach]')
    e = json.loads(await J("[rbN(),!!pkS().o.dorian,!!pkS().o.mado,!!(pkAt('dorian')||pkS().r.dorian),!!document.querySelector('#mc [data-a=pkach]'),!!document.querySelector('#mc [data-a=pkinv]')]")); R.ok('Dorian gardé pour 300 rubis, une seule fois', e == [10, True, False, True, False, False], e)
    # un invité du jour que l'on garde ne repart pas le soir
    await D("(()=>{ rbMet(300); state.staff=state.staff.filter(s=>!s.inv); pkEntre('nino',true); return 1; })()"); await pg.wait_for_timeout(300); inv = await D("!!(pkAt('nino')&&pkAt('nino').inv)")
    await D("(()=>{ ACT.pkach('nino'); ACT.pkach('nino'); save(); return 1; })()"); e = json.loads(await J("[rbN(),!!pkS().o.nino,!!(pkAt('nino')||pkS().r.nino),pkS().inv==='nino']")); R.ok('l’invité du jour peut être gardé', inv and e == [0, True, True, False], [inv, e])
    sv = await pg.evaluate("localStorage.getItem('bistroville_v2')"); await ctx.close()
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840}, 'fr', json.loads(sv)); await pret(pg, D)
    e = json.loads(await D("JSON.stringify([rbN(),state.rb.es,!!pkS().o.dorian,!!pkS().o.nino,!!(pkAt('dorian')||pkS().r.dorian),!!(pkAt('nino')||pkS().r.nino)])")); R.ok('la partie rouverte garde tout', e == [0, 320, True, True, True, True], e)
    await ctx.close()


async def ecrans(b, langue, vp, nom, mots, essai):
    p = json.loads(partie()); p['level'] = 8; p['rb'] = {'n': 60}
    ctx, pg, D = await ouvrir(b, vp, langue, p, "localStorage.setItem('bv_pubs','1');" if essai else ''); await pret(pg, D); t = ''; d = []
    for o in ("openPanel('prem')", "ACT.rbva()", "(openPanel('prem','persos'),ACT.prfiche('dorian'))", "openPanel('vais')"):
        await D("(()=>{ %s; return 1; })()" % o); await pg.wait_for_timeout(500)
        t += await pg.evaluate("document.getElementById('modal').innerText"); d += await pg.evaluate(DEPASSE)
        if 'rbva' in o: await pg.screenshot(path=os.path.join(SORTIE, 'rubis-%s.png' % nom))
    t = t.replace('\u00a0', ' '); R.ok(nom + ' : rien ne dépasse', not d, d); R.ok(nom + ' : traduit', all(m in t for m in mots), [m for m in mots if m not in t]); await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p); petit = {'width': 360, 'height': 840}
        await asyncio.gather(jeu(b), *[ecrans(b, *a) for a in (
            ('fr', {'width': 690, 'height': 800}, 'déplié', ['Boutique de rubis', 'Bientôt'], False),
            ('en', petit, 'anglais', ['Ruby shop', '€0.99', 'Test purchase', 'Swap', 'Keep forever', 'Buy rubies'], True),
            ('es', petit, 'espagnol', ['Tienda de rubíes', 'Pronto', 'Cambiar', 'Conservar para siempre'], False))])
        await b.close()
    R.fin()


if __name__ == '__main__': asyncio.run(main())
