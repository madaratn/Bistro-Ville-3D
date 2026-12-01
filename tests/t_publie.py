# Le jeu publié (www/index.html) avec une partie en cours, sur téléphone et sur tablette, en trois langues :
# démarrage sans erreur, pas d'outil de test laissé dedans, « Quoi de neuf ? » et barre du bas dans la bonne langue.
import asyncio
from playwright.async_api import async_playwright
from commun import Resultats, JEU_PROD, SORTIE, navigateur, partie, init_partie, charger
import os

R = Resultats('jeu publié avec une partie en cours')
CAS = [('fr', 'Quoi de neuf ?', 'Menu', 360, 740), ('en', 'What’s new?', 'Menu', 360, 740), ('es', '¿Qué hay de nuevo?', 'Equipo', 1280, 800)]


async def main():
    async with async_playwright() as p:
        for lg, titre, bouton, w, h in CAS:
            b = await navigateur(p)
            ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=w < 900)
            pg = await ctx.new_page()
            await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % lg))
            R.suivre(pg, lg, console=True)
            await charger(pg, JEU_PROD, 2000)
            r = await pg.evaluate("({dbg:typeof window.__dbg,modal:document.querySelector('#modal').classList.contains('hide')?'':document.querySelector('#modal').innerText,bas:(document.querySelector('#bottom')||document.body).innerText,splash:!!document.getElementById('splash')})")
            R.ok('%s (%d×%d) : aucun outil de test dans le jeu publié' % (lg, w, h), r['dbg'] == 'undefined', r['dbg'])
            R.ok('%s : « %s » s’affiche' % (lg, titre), r['modal'].startswith(titre), r['modal'][:70].replace('\n', ' / '))
            R.ok('%s : barre du bas dans la langue (« %s »), chargement terminé' % (lg, bouton), bouton in r['bas'] and not r['splash'], r['bas'][:80].replace('\n', ' '))
            await pg.screenshot(path=os.path.join(SORTIE, 'publie_%s.png' % lg))
            await b.close()
    R.fin()

asyncio.run(main())
