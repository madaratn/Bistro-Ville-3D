# Le tutoriel d'Odette. Pendant une étape à faire soi-même (« Touche « Ouvrir » pour continuer »), l'écran est bloqué,
# sauf le bouton montré : on ne peut plus ouvrir un menu qui cacherait ce bouton, ni déplacer la vue.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, jeu_debug, navigateur, init_partie, D as DD, charger, PASSER

R = Resultats('tutoriel : écran bloqué pendant une étape guidée')
ETAT = "JSON.stringify({ouvert:isOpen(),panneau:ui.panel||'',mode:mode,camx:+cam.tx.toFixed(3),camz:+cam.tz.toFixed(3),texte:(document.querySelector('#tut .tuTxt p')||{}).textContent||'',act:!!document.querySelector('#tut.act'),tut:!!document.querySelector('#tut')})"


async def centre(pg, q):
    r = await pg.evaluate("q=>{ const e=document.querySelector(q), r=e&&e.getBoundingClientRect(); return r?[r.left+r.width/2,r.top+r.height/2,r.width]:null; }", q)
    return r


async def etape_ouvrir(pg, D, lancer, nom):
    await D(PASSER)
    await D("(()=>{ const e=document.getElementById('tut'); if(e) e.remove(); if(tutS){ clearInterval(tutS.tm); tutS=null; } if(isOpen()) setOpen(false); %s; return 1; })()" % lancer)
    await pg.wait_for_selector('#tut .tuNext', timeout=20000); await pg.wait_for_timeout(400)
    for _ in range(4):      # les bulles à lire, jusqu'à l'étape à faire soi-même
        e = json.loads(await D(ETAT))
        if e['act']:
            break
        await pg.click('#tut .tuNext'); await pg.wait_for_timeout(450)
    e0 = json.loads(await D(ETAT))
    R.ok(nom + ' : l’étape « Ouvrir » est une étape à faire soi-même', e0['act'] and not e0['ouvert'] and 'ouvr' in e0['texte'].lower(), e0)
    # toucher ailleurs : la barre du bas, puis la salle (glisser pour déplacer la vue)
    for q in ('#bottom [data-open="menu"]', '#bEdit', '#bMore'):
        c = await centre(pg, q)
        if c and c[2] > 0:
            await pg.mouse.click(c[0], c[1]); await pg.wait_for_timeout(350)
    await pg.mouse.move(180, 300); await pg.mouse.down(); await pg.mouse.move(120, 340, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(350)
    e1 = json.loads(await D(ETAT))
    R.ok(nom + ' : toucher un autre bouton n’ouvre rien', e1['panneau'] == '' and e1['mode'] == 'play' and not e1['ouvert'] and e1['tut'], e1)
    R.ok(nom + ' : la vue ne bouge pas', abs(e1['camx'] - e0['camx']) < .01 and abs(e1['camz'] - e0['camz']) < .01, (e0['camx'], e1['camx'], e0['camz'], e1['camz']))
    c = await centre(pg, '#bOpen')
    await pg.mouse.click(c[0], c[1]); await pg.wait_for_timeout(900)
    e2 = json.loads(await D(ETAT))
    R.ok(nom + ' : le bouton montré répond, le bistrot ouvre et Odette continue', e2['ouvert'] and e2['texte'] != e0['texte'] and not e2['act'], e2)
    await pg.click('#tut .tuSkip') if await pg.locator('#tut .tuSkip').is_visible() else None
    await pg.wait_for_timeout(500)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 360, 'height': 740}, has_touch=False, is_mobile=False)
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(None, "localStorage.setItem('bv_lang','fr');"))
        R.suivre(pg)
        await charger(pg, jeu_debug())
        D = DD(pg)
        if await pg.locator('#prSkip').count():
            await pg.click('#prSkip'); await pg.wait_for_timeout(3300)
        await etape_ouvrir(pg, D, "state.tuto=false; tutShort()", 'premier tutoriel')
        await etape_ouvrir(pg, D, "state.tuto=true; showTutoFull()", '« Revoir le tutoriel »')
        await b.close()
    R.fin()

asyncio.run(main())
