# Nouvelle partie sur le jeu publié (www/index.html), jouée comme un joueur : prologue passé,
# première scène (registre signé, choix), tour guidé passé, mode déco parcouru, mode Regarder.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import JEU_PROD, SORTIE, DATE_CALME, Resultats, navigateur, charger, UNE_FOIS

R = Resultats('démarrage d’une nouvelle partie (jeu publié)')


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 412, 'height': 880})
        await pg.add_init_script(UNE_FOIS + "localStorage.clear(); localStorage.setItem('bv_fete','%s'); }" % DATE_CALME)
        R.suivre(pg, console=True)
        await charger(pg, JEU_PROD, 2000)
        R.ok('le prologue propose « Passer »', await pg.locator('#prSkip').count() == 1)
        await pg.click('#prSkip'); await pg.wait_for_timeout(3300)
        seen = []
        for _ in range(60):
            st = await pg.evaluate("(()=>{ const s=document.querySelector('#sc'); if(!s||!/\\bin\\b/.test(s.className)) return 'off'; if(document.querySelector('.scMe input')) return 'me'; if(document.querySelector('.scCh [data-c]')) return 'ask'; return 'line'; })()")
            if st == 'off':
                if seen: break
                await pg.wait_for_timeout(500); continue
            seen.append(st)
            if st == 'me':
                await pg.fill('.scMe input', 'Test'); await pg.click('[data-g=f]')
            elif st == 'ask':
                await pg.click('.scCh [data-c="1"]')
            else:
                await pg.mouse.click(206, 300)
            await pg.wait_for_timeout(350)
        R.ok('première scène jouée jusqu’au bout', len(seen) > 5 and 'me' in seen and 'ask' in seen, ''.join(x[0] for x in seen))
        await pg.wait_for_selector('#tut .tuSkip', timeout=20000); await pg.click('#tut .tuSkip'); await pg.wait_for_timeout(450)
        # le tutoriel des trois clients demande de confirmer (« Passer pour de bon ? Touche encore ») : second toucher seulement dans ce cas
        if await pg.evaluate("(()=>{ const b=document.querySelector('#tut:not(.out) .tuSkip'); return !!b&&/encore/.test(b.textContent); })()"):
            await pg.evaluate("document.querySelector('#tut:not(.out) .tuSkip').click()")
        await pg.wait_for_timeout(1500)
        R.ok('« Passer le tutoriel » : la bulle d’Odette s’en va', await pg.evaluate("!document.querySelector('#tut:not(.out)')"))
        sv = json.loads(await pg.evaluate("localStorage.getItem('bistroville_v2')||'{}'"))
        R.ok('le registre est signé (prénom et accord gardés)', (sv.get('me') or {}).get('n') == 'Test' and (sv.get('me') or {}).get('g') == 'f', sv.get('me'))
        await pg.wait_for_timeout(15000)
        await pg.click('#bEdit'); await pg.wait_for_timeout(500)
        for t in ['Chaises', 'Cuisine', 'Bar', 'zone', 'sols', 'murs', 'store', 'Tables']:
            await pg.click(f'[data-et={t}]'); await pg.wait_for_timeout(150)
        await pg.click('[data-ek=table]'); await pg.wait_for_timeout(200); await pg.click('[data-e=cancel]')
        await pg.click('[data-e=done]'); await pg.wait_for_timeout(500)
        R.ok('mode déco : tous les onglets parcourus, sortie', await pg.locator('#bEdit').is_visible())
        await pg.click('#pWatch'); await pg.wait_for_timeout(2500); await pg.mouse.click(200, 500); await pg.wait_for_timeout(500)
        R.ok('mode Regarder : entrée puis sortie d’un toucher', await pg.locator('#bEdit').is_visible())
        await pg.screenshot(path=os.path.join(SORTIE, 'demarrage.png'))
        await b.close()
    R.fin()

asyncio.run(main())
