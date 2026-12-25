# Les trois langues : choix du joueur, langue du téléphone (appli Android) ou du navigateur (web), écran de chargement,
# le réglage « Langue » avec ses trois boutons, le choix gardé dans la partie (il survit à un stockage vidé),
# et les écrits du décor 3D (ardoises, panneaux, enseignes), dessinés dans la langue du joueur.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, JEU_PROD, PASSER, jeu_debug, navigateur, partie, init_partie, url, D as DD, charger, PRET

# sur le web, un robot de test garde le français par défaut ; bv_lang_auto lui fait suivre la langue du navigateur, comme un vrai joueur
AUTO = "localStorage.setItem('bv_lang_auto','1');"
# relève les textes dessinés dans les images (décor 3D)
ESPION = """(()=>{ window.__ft=new Set(); const f=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){ try{ window.__ft.add(String(t)); }catch(e){} return f.call(this,t,...a); }; })();"""
DECOR_FR = ['OUVERT', 'FERMÉ', 'CUISINE', 'COMMANDES', 'Aucune commande', 'Plat du jour', 'Plat', 'du jour', 'Soupe maison', 'Tarte fine', 'MARCHÉ', 'DIPLÔME', 'BILLETS', 'Les Paniers de Rosa']
DECOR = {'en': ['Dish of the day', 'Homemade soup', 'MARKET', 'Rosa’s Baskets'], 'es': ['Plato del día', 'Sopa casera', 'MERCADO', 'Las Cestas de Rosa']}

R = Resultats('langues (français, anglais, espagnol)')
ANDROID = "window.Capacitor={getPlatform:()=>'android',addListener:()=>({remove(){}}),nativePromise:()=>Promise.resolve({})};"
TEL = lambda l: "Object.defineProperty(navigator,'language',{get:()=>'%s'}); " % l
CHARGEMENT = {'fr': 'Chargement…', 'en': 'Loading…', 'es': 'Cargando…'}
LENT = {'fr': 'Chargement plus long que prévu…', 'en': 'Loading is taking longer than expected…', 'es': 'La carga está tardando más de lo previsto…'}   # après 14 s
# relève chaque texte affiché par l'écran de chargement, dès le début (la machine de GitHub est parfois trop lente pour le lire à temps)
RELEVE = """
window.__spl=[]; new MutationObserver(()=>{ const e=document.querySelector('#splash .spTxt'), s=e&&e.textContent;
  if(s&&window.__spl[window.__spl.length-1]!==s) window.__spl.push(s); }).observe(document,{subtree:true,childList:true,characterData:true});"""


async def jeu(p, nom, init, attendu, avant='', locale=None, decor=False):
    """Le jeu de test démarre dans la langue attendue ; le réglage Langue propose les trois langues.
    init : réglages posés une fois dans le stockage ; avant : script relancé à chaque chargement (faux téléphone) ;
    locale : la langue du navigateur ; decor : vérifier aussi les écrits du décor 3D."""
    b = await navigateur(p)
    pg = await b.new_page(viewport={'width': 360, 'height': 720}, **({'locale': locale} if locale else {}))
    await pg.add_init_script(init_partie(partie(), init) + '\n' + avant + ('\n' + ESPION if decor else ''))
    R.suivre(pg, nom)
    D = DD(pg)
    await charger(pg, jeu_debug())
    r = json.loads(await D("JSON.stringify({L:LANG,html:document.documentElement.lang,n:(typeof EN!=='undefined'&&EN.size)||0})"))
    ok = r['L'] == attendu and r['html'] == attendu and (attendu == 'fr' or r['n'] > 3000)
    R.ok('%s : jeu en « %s »' % (nom, attendu), ok, r)
    if decor:
        await pg.wait_for_timeout(1500)
        ft = set(await pg.evaluate("[...window.__ft]"))
        fr = [t for t in DECOR_FR if t in ft]
        vu = [t for t in DECOR[attendu] if t in ft]
        R.ok('%s : écrits du décor en « %s » (ardoises, panneaux, enseignes)' % (nom, attendu), not fr and len(vu) == len(DECOR[attendu]), {'en français': fr, 'vus': vu})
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


async def garde(p):
    """Le choix de langue est gardé dans la partie : il revient même si le stockage du navigateur repart de zéro
    (dans l'appli Claude, on ne retrouve parfois que la partie, reprise en ligne)."""
    b = await navigateur(p)
    pg = await b.new_page(viewport={'width': 360, 'height': 720}, locale='fr-FR')
    # la partie s'installe une seule fois ; le repère est le nom de la fenêtre, qui survit aux rechargements
    # (le stockage de session, qu'utilisent les autres tests, se perd parfois quand la page se recharge elle-même)
    init = init_partie(partie(), AUTO + "localStorage.setItem('bv_lang','en');")
    assert init.startswith("if(!sessionStorage.getItem('x')){")
    await pg.add_init_script(init.replace("if(!sessionStorage.getItem('x')){", "if(window.name!=='bv_garde'){ window.name='bv_garde';", 1))
    R.suivre(pg, 'choix gardé')
    D = DD(pg)
    await charger(pg, jeu_debug(), 2000)
    r = json.loads(await D("JSON.stringify({L:LANG,st:state.lang||null,sv:(JSON.parse(localStorage.getItem(SAVE_KEY)||'{}').lang)||null})"))
    R.ok('choix d’avant cette version : recopié dans la partie', r == {'L': 'en', 'st': 'en', 'sv': 'en'}, r)
    # le stockage repart de zéro ; seule la partie revient (reprise en ligne), le navigateur est en français
    async with pg.expect_navigation(wait_until='commit', timeout=120000):
        await D("(()=>{ const s=localStorage.getItem(SAVE_KEY); localStorage.clear(); localStorage.setItem(SAVE_KEY,s); localStorage.setItem('bv_lang_auto','1'); setTimeout(()=>location.reload(),50); return 1; })()")
    await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(1500)
    r = json.loads(await D("JSON.stringify({L:LANG,bv:localStorage.getItem('bv_lang'),bar:document.querySelector('#bottom').innerText.replace(/\\s+/g,' ')})"))
    R.ok('stockage vidé, partie reprise : le jeu reste en anglais', r['L'] == 'en' and r['bv'] == 'en' and 'Menu' in r['bar'] and 'Équipe' not in r['bar'], r)
    # le joueur passe en espagnol : la partie garde ce nouveau choix
    await D("(()=>{ " + PASSER + "; return 1; })()")
    async with pg.expect_navigation(wait_until='commit', timeout=120000):
        await D("(()=>{ ACT.lang('es'); return 1; })()")
    await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(1500)
    r = json.loads(await D("JSON.stringify({L:LANG,st:state.lang,sv:JSON.parse(localStorage.getItem(SAVE_KEY)).lang,bv:localStorage.getItem('bv_lang')})"))
    R.ok('passage à l’espagnol : gardé à part et dans la partie', r == {'L': 'es', 'st': 'es', 'sv': 'es', 'bv': 'es'}, r)
    await b.close()


async def main():
    async with async_playwright() as p:
        await jeu(p, 'web sans réglage', '', 'fr')
        await jeu(p, 'joueur en anglais', "localStorage.setItem('bv_lang','en');", 'en')
        await jeu(p, 'joueur en espagnol', "localStorage.setItem('bv_lang','es');", 'es')
        await jeu(p, 'téléphone Android en espagnol', '', 'es', TEL('es-ES') + ANDROID)
        await jeu(p, 'téléphone Android en allemand', '', 'en', TEL('de-DE') + ANDROID)
        await jeu(p, 'téléphone Android en français', '', 'fr', TEL('fr-FR') + ANDROID)
        await jeu(p, 'web, navigateur en anglais', AUTO, 'en', locale='en-US', decor=True)
        await jeu(p, 'web, navigateur en espagnol', AUTO, 'es', locale='es-MX', decor=True)
        await jeu(p, 'web, navigateur en allemand', AUTO, 'en', locale='de-DE')
        await jeu(p, 'web, navigateur en français', AUTO, 'fr', locale='fr-FR')
        await jeu(p, 'web, anglais choisi, navigateur en français', AUTO + "localStorage.setItem('bv_lang','en');", 'en', locale='fr-FR')
        await garde(p)
        await chargement(p, 'web sans réglage', '', 'fr')
        await chargement(p, 'joueur en espagnol', "localStorage.setItem('bv_lang','es');", 'es')
        await chargement(p, 'téléphone en anglais', TEL('en-US') + ANDROID, 'en')
        await chargement(p, 'téléphone en espagnol', TEL('es-MX') + ANDROID, 'es')
        await chargement(p, 'web, navigateur en anglais', TEL('en-US') + AUTO, 'en')
        await chargement(p, 'espagnol gardé dans la partie', "localStorage.setItem('bistroville_v2',JSON.stringify({v:1,lang:'es'}));", 'es')
    R.fin()

asyncio.run(main())
