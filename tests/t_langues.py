# Les trois langues : choix du joueur, langue du téléphone sur Android, écran de chargement,
# et le réglage « Langue » avec ses trois boutons.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, JEU_PROD, PASSER, jeu_debug, navigateur, partie, init_partie, url, D as DD, charger, PRET

R = Resultats('langues (français, anglais, espagnol)')
ANDROID = "window.Capacitor={getPlatform:()=>'android',addListener:()=>({remove(){}}),nativePromise:()=>Promise.resolve({})};"
TEL = lambda l: "Object.defineProperty(navigator,'language',{get:()=>'%s'}); " % l
CHARGEMENT = {'fr': 'Chargement…', 'en': 'Loading…', 'es': 'Cargando…'}
LENT = {'fr': 'Chargement plus long que prévu…', 'en': 'Loading is taking longer than expected…', 'es': 'La carga está tardando más de lo previsto…'}   # après 14 s
# relève chaque texte affiché par l'écran de chargement, dès le début (la machine de GitHub est parfois trop lente pour le lire à temps)
RELEVE = """
window.__spl=[]; new MutationObserver(()=>{ const e=document.querySelector('#splash .spTxt'), s=e&&e.textContent;
  if(s&&window.__spl[window.__spl.length-1]!==s) window.__spl.push(s); }).observe(document,{subtree:true,childList:true,characterData:true});"""


async def jeu(p, nom, init, attendu, avant=''):
    """Le jeu de test démarre dans la langue attendue ; le réglage Langue propose les trois langues.
    init : réglages posés une fois dans le stockage ; avant : script relancé à chaque chargement (faux téléphone)."""
    b = await navigateur(p)
    pg = await b.new_page(viewport={'width': 360, 'height': 720})
    await pg.add_init_script(init_partie(partie(), init) + '\n' + avant)
    R.suivre(pg, nom)
    D = DD(pg)
    await charger(pg, jeu_debug())
    r = json.loads(await D("JSON.stringify({L:LANG,html:document.documentElement.lang,n:(typeof EN!=='undefined'&&EN.size)||0})"))
    ok = r['L'] == attendu and r['html'] == attendu and (attendu == 'fr' or r['n'] > 3000)
    R.ok('%s : jeu en « %s »' % (nom, attendu), ok, r)
    await D("(()=>{ " + PASSER + "; openPanel('settings','jeu'); return 1 })()"); await pg.wait_for_timeout(800)
    btn = await pg.evaluate("[...document.querySelectorAll('#modal [data-a=\"lang\"]')].map(e=>e.textContent.trim())")
    R.ok('%s : le réglage Langue propose Français, English, Español' % nom, all(any(x in t for t in btn) for x in ('Français', 'English', 'Español')), btn)
    await b.close()


async def chargement(p, nom, init, attendu):
    """L'écran de chargement du jeu publié parle la bonne langue, puis disparaît."""
    b = await navigateur(p)
    pg = await b.new_page(viewport={'width': 360, 'height': 720})
    await pg.add_init_script("if(!sessionStorage.getItem('x')){ localStorage.clear(); %s sessionStorage.setItem('x','1'); }" % init + RELEVE)
    R.suivre(pg, 'chargement ' + nom)
    await pg.goto(url(JEU_PROD), wait_until='commit', timeout=120000)
    try:
        await pg.wait_for_function(PRET, timeout=150000)
    except Exception:
        pass
    textes = await pg.evaluate("window.__spl||[]")
    parti = await pg.evaluate("!document.getElementById('splash')")
    vu = CHARGEMENT[attendu] in textes or any(t.startswith(LENT[attendu]) for t in textes)
    R.ok('chargement, %s : « %s »' % (nom, CHARGEMENT[attendu]), vu and parti, (textes, parti))
    await b.close()


async def main():
    async with async_playwright() as p:
        await jeu(p, 'web sans réglage', '', 'fr')
        await jeu(p, 'joueur en anglais', "localStorage.setItem('bv_lang','en');", 'en')
        await jeu(p, 'joueur en espagnol', "localStorage.setItem('bv_lang','es');", 'es')
        await jeu(p, 'téléphone Android en espagnol', '', 'es', TEL('es-ES') + ANDROID)
        await jeu(p, 'téléphone Android en allemand', '', 'en', TEL('de-DE') + ANDROID)
        await jeu(p, 'téléphone Android en français', '', 'fr', TEL('fr-FR') + ANDROID)
        await chargement(p, 'web sans réglage', '', 'fr')
        await chargement(p, 'joueur en espagnol', "localStorage.setItem('bv_lang','es');", 'es')
        await chargement(p, 'téléphone en anglais', TEL('en-US') + ANDROID, 'en')
        await chargement(p, 'téléphone en espagnol', TEL('es-MX') + ANDROID, 'es')
    R.fin()

asyncio.run(main())
