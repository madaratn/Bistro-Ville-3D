# Les trois langues : choix du joueur, langue du téléphone (appli Android) ou du navigateur (web), écran de chargement,
# le choix de la langue au tout premier lancement (avant l'écran titre), les trois langues en haut des réglages, le choix gardé dans la partie (il survit à un stockage vidé),
# et les écrits du décor 3D (ardoises, panneaux, enseignes), dessinés dans la langue du joueur.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, JEU_PROD, PASSER, jeu_debug, navigateur, partie, init_partie, url, D as DD, charger, PRET, UNE_FOIS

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
    # (décor : sans les vignettes toutes prêtes, le jeu fabrique tous ses objets au lancement, et donc écrit tous leurs mots)
    await pg.add_init_script(init_partie(partie(), init + (" localStorage.setItem('bv_vig','0');" if decor else '')) + '\n' + avant + ('\n' + ESPION if decor else ''))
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
    await pg.add_init_script(UNE_FOIS + "localStorage.clear(); %s }" % init + RELEVE)
    await pg.route('**://madaratn.github.io/**', lambda r: r.abort())      # la fausse appli Android ne va pas chercher une vraie mise à jour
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
    await pg.add_init_script(init_partie(partie(), AUTO + "localStorage.setItem('bv_lang','en');"))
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


async def premier(p, nom, taille, locale, choix, sv=None):
    """Aucun choix gardé : le jeu demande la langue avant tout, puis tout s'affiche dans cette langue. Une partie déjà commencée est intacte."""
    b = await navigateur(p)
    pg = await b.new_page(viewport={'width': taille[0], 'height': taille[1]}, locale=locale)
    await pg.add_init_script(init_partie(sv, AUTO + "localStorage.setItem('bv_title_test','1');"))
    R.suivre(pg, nom)
    D = DD(pg)
    await charger(pg, jeu_debug(), 900)
    v = await pg.evaluate("""(()=>{ const B=[...document.querySelectorAll('#title.v-lang .tiB')], r=B.map(b=>b.getBoundingClientRect());
      return {t:B.map(b=>b.textContent), vert:(document.querySelector('#title .tiB.go')||{}).textContent, dedans:r.length===3&&r.every(q=>q.top>=0&&q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight), autres:!!document.querySelector('#title [data-t="new"]')}; })()""")
    att = {'fr-FR': 'Français', 'en-US': 'English', 'es-MX': 'Español'}[locale]
    R.ok('%s : la langue se choisit avant le menu, celle du téléphone en vert' % nom, sorted(v['t']) == ['English', 'Español', 'Français'] and v['vert'] == att and v['dedans'] and not v['autres'], v)
    avant = await D("state.coins+'/'+state.level+'/'+state.staff.length")
    sel = '#title .tiB[data-v="%s"]' % choix
    if att == {'fr': 'Français', 'en': 'English', 'es': 'Español'}[choix]:
        await pg.click(sel); await pg.wait_for_timeout(500)
    else:
        async with pg.expect_navigation(wait_until='commit', timeout=120000):
            await pg.click(sel)
        await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(900)
    MOT = {'fr': ('Nouvelle partie', 'Continuer'), 'en': ('New game', 'Continue'), 'es': ('Nueva partida', 'Continuar')}[choix]
    t = await pg.evaluate("(document.querySelector('#title.v-main')||{}).innerText||''")
    R.ok('%s : le menu s’affiche en « %s »' % (nom, choix), MOT[0] in t and (sv is None or MOT[1] in t), t.replace('\n', ' | '))
    if sv is not None:
        R.ok('%s : la partie commencée est intacte' % nom, await D("state.coins+'/'+state.level+'/'+state.staff.length") == avant, avant)
        await pg.click('#title [data-t="cont"]'); await pg.wait_for_timeout(700)
        await D("(()=>{ " + PASSER + "; return 1 })()"); await pg.wait_for_timeout(300)
        g = await pg.evaluate("(()=>{ const s=document.querySelector('#pSet svg').getBoundingClientRect(), b=document.querySelector('#pSet').getBoundingClientRect(); return {dessin:s.width,droite:b.right<=innerWidth}; })()")
        R.ok('%s : l’engrenage des réglages est grand et dans l’écran' % nom, g['dessin'] >= 25 and g['droite'], g)
        # changer de langue en cours de jeu : deux touchers, et on revient droit dans le bistrot
        autre = 'es' if choix != 'es' else 'en'
        # le service tourne : sur une machine lente, une fenêtre du jeu (niveau, ardoise…) peut s'ouvrir juste avant le toucher. On la ferme, comme un joueur.
        for essai in range(6):
            f = await D("(()=>{ const p=ui.panel?ui.panel+' : '+document.querySelector('#modal').innerText.slice(0,60):''; modalQ.length=0; closeModal(); return p; })()")
            if f:
                print('    fenêtre fermée avant les réglages :', f.replace('\n', ' '))
            try:
                await pg.click('#pSet', timeout=5000); break
            except Exception:
                if essai == 5:
                    raise
        await pg.wait_for_selector('#modal .lgR button')
        async with pg.expect_navigation(wait_until='commit', timeout=120000):
            await pg.click('#modal .lgR [data-v="%s"]' % autre)
        await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(900)
        r = json.loads(await D("JSON.stringify({L:LANG,titre:!!document.querySelector('#title'),c:state.coins>0,st:state.lang})"))
        R.ok('%s : changée dans les réglages, on revient dans le bistrot en « %s »' % (nom, autre), r == {'L': autre, 'titre': False, 'c': True, 'st': autre}, r)
    # la fois suivante, le jeu ne redemande rien
    async with pg.expect_navigation(wait_until='commit', timeout=120000):
        await D("(()=>{ setTimeout(()=>location.reload(),50); return 1; })()")
    await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(700)
    R.ok('%s : au lancement suivant, la langue n’est plus demandée' % nom, await pg.evaluate("!!document.querySelector('#title.v-main')&&!document.querySelector('#title.v-lang')"))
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
        await premier(p, 'premier lancement, plié', (360, 840), 'fr-FR', 'en')
        await premier(p, 'premier lancement, déplié', (690, 800), 'es-MX', 'es')
        await premier(p, 'partie sans choix, plié', (360, 840), 'fr-FR', 'es', partie())
        await premier(p, 'partie sans choix, déplié', (690, 800), 'en-US', 'en', partie())
        await chargement(p, 'web sans réglage', '', 'fr')
        await chargement(p, 'joueur en espagnol', "localStorage.setItem('bv_lang','es');", 'es')
        await chargement(p, 'téléphone en anglais', TEL('en-US') + ANDROID, 'en')
        await chargement(p, 'téléphone en espagnol', TEL('es-MX') + ANDROID, 'es')
        await chargement(p, 'web, navigateur en anglais', TEL('en-US') + AUTO, 'en')
        await chargement(p, 'espagnol gardé dans la partie', "localStorage.setItem('bistroville_v2',JSON.stringify({v:1,lang:'es'}));", 'es')
    R.fin()

asyncio.run(main())
