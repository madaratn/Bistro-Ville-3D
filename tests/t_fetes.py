# Les fêtes de l'année en aperçu, en français, anglais et espagnol : accueil, fenêtre, bouton de côté ;
# pour les cinq fêtes à bulles, on attrape jusqu'au but et la déco est gagnée (les étincelles du 14 juillet ne
# tombent que le soir : la dernière bulle est alors posée à la main). Noël a son propre aperçu.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, SORTIE, dates_des_fetes, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('fêtes de l’année en aperçu')
LANGUE = {'galette': 'es', 'chandeleur': 'en', 'valentin': 'en', 'paques': 'fr', 'musique': 'es', 'juillet': 'en', 'halloween': 'fr', 'noel': 'es'}
A_BULLES = ('valentin', 'paques', 'musique', 'juillet', 'halloween')


async def une(p, k, cle, date):
    b = await navigateur(p)
    ctx = await b.new_context(viewport={'width': 360, 'height': 720}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s'); localStorage.setItem('%s','%s');" % (LANGUE[k], cle, date), calme=(cle == 'bv_noel')))
    R.suivre(pg, k)
    D = DD(pg)
    await charger(pg, jeu_debug())
    if k == 'noel':
        R.ok('Noël (%s) : la saison est active' % LANGUE[k], await D("typeof noelOn==='function'?noelOn():!!(typeof NOEL!=='undefined'&&NOEL)"))
        await b.close(); return
    fe = await D("typeof FETE!=='undefined'?FETE:null")
    R.ok('%s (%s) : la fête est active' % (k, LANGUE[k]), fe == k, fe)
    if fe != k:
        await b.close(); return
    await D("(()=>{ modalQ.length=0; closeModal(); feteIntro(FETE); 1 })()"); await pg.wait_for_timeout(700)
    intro = await pg.evaluate("document.querySelector('#modal').classList.contains('hide')?'':document.querySelector('#modal').innerText")
    await D("(()=>{ closeModal(); openPanel(FETE); 1 })()"); await pg.wait_for_timeout(700)
    fen = await pg.evaluate("document.querySelector('#modal').classList.contains('hide')?'':document.querySelector('#modal').innerText")
    await pg.screenshot(path=os.path.join(SORTIE, 'fete_%s.png' % k))
    await D("(()=>{ closeModal(); 1 })()"); await pg.wait_for_timeout(300)
    bouton = await pg.evaluate("(document.querySelector('#sFete')||{}).innerText||''")
    R.ok('%s : accueil, fenêtre et bouton de côté' % k, len(intro) > 40 and len(fen) > 40 and bouton.strip() != '', (intro[:40], fen[:40], bouton))
    if k in A_BULLES:
        r = json.loads(await D("(()=>{ const F=FT2[FETE]; const S=feteS(); S.p2[FETE]=F.goal-1; ft2Spawn(); const bb=F2.b[0]||{gx:5,gy:5}; ft2Catch(bb); return JSON.stringify({p:S.p2[FETE],goal:F.goal}) })()"))
        await pg.wait_for_timeout(100)
        r['deco'] = await D("noelHas(FT2[FETE].deco)")
        await pg.wait_for_timeout(600)
        toast = await pg.evaluate("document.querySelector('#toast').innerText")
        R.ok('%s : but atteint, la déco est gagnée' % k, r['p'] >= r['goal'] and r['deco'] and toast.strip() != '', (r, toast[:60]))
    await b.close()


async def main():
    async with async_playwright() as p:
        for k, cle, date in dates_des_fetes():
            await une(p, k, cle, date)
    R.fin()

asyncio.run(main())
