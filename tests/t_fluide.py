# Des menus plus fluides (v0.99.34) : la fenêtre qui se ferme glisse vers le bas (une copie joue la sortie, la vraie est déjà fermée),
# le contenu d'un onglet arrive du côté où l'on va, un glissement du doigt change d'onglet, tirer l'en-tête ferme la fenêtre,
# et la salle en 3D est moins souvent redessinée derrière une fenêtre.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('menus plus fluides')
# un glissement du doigt, d'un point à un autre, sur l'élément qui se trouve au départ
GLISSER = """(([sel,x0,y0,x1,y1,pas])=>{ const el=sel==='.mh'?document.querySelector('#modal .mh'):document.elementFromPoint(x0,y0); if(!el||!el.closest(sel)) return 'pas de '+sel+' en '+x0+','+y0+' : '+(el?el.tagName+'#'+el.id+'.'+el.className+' dans '+((el.closest('[id]')||{}).id||'')+', fenêtre '+JSON.stringify(document.querySelector('#modal .sheet').getBoundingClientRect())+' '+document.querySelector('#modal .sheet').className:'rien');
  const T=(x,y)=>new Touch({identifier:7,target:el,clientX:x,clientY:y,pageX:x,pageY:y}), ev=(n,x,y,fin)=>el.dispatchEvent(new TouchEvent(n,{bubbles:true,cancelable:true,touches:fin?[]:[T(x,y)],targetTouches:fin?[]:[T(x,y)],changedTouches:[T(x,y)]}));
  ev('touchstart',x0,y0); for(let i=1;i<=pas;i++) ev('touchmove',x0+(x1-x0)*i/pas,y0+(y1-y0)*i/pas); ev('touchend',x1,y1,true); return 'ok'; })"""


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 360, 'height': 720}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie()))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1200)
        await D(PASSER)

        # 1) le voile : plus de flou plein écran derrière la fenêtre
        await D("(()=>{ openPanel('garden'); return 1; })()")
        await pg.wait_for_timeout(500)
        e = await pg.evaluate("(()=>{ const s=getComputedStyle(document.querySelector('#modal')); return {flou:s.backdropFilter||s.webkitBackdropFilter||'none', fond:s.backgroundColor}; })()")
        R.ok('le voile derrière la fenêtre n’est plus flouté', e['flou'] == 'none' and 'rgba' in e['fond'], e)

        # 2) les onglets : le contenu arrive du côté où l'on va
        # (toucher et lecture dans le même appel : la classe de l'animation ne dure qu'un instant)
        e = await pg.evaluate("(()=>{ document.querySelector('#tabs button[data-v=marche]').click(); return {tab:document.querySelector('#tabs button.on').dataset.v, sens:document.querySelector('#modal .sheet').className}; })()")
        R.ok('onglet suivant : le contenu arrive par la droite', e['tab'] == 'marche' and 'tabR' in e['sens'], e)
        await pg.wait_for_timeout(450)
        # (toucher et lecture dans le même appel : la classe de l'animation ne dure qu'un instant)
        e = await pg.evaluate("(()=>{ document.querySelector('#tabs button[data-v=potager]').click(); return {tab:document.querySelector('#tabs button.on').dataset.v, sens:document.querySelector('#modal .sheet').className}; })()")
        R.ok('onglet précédent : le contenu arrive par la gauche', e['tab'] == 'potager' and 'tabL' in e['sens'], e)
        for _ in range(40):
            await pg.wait_for_timeout(200)
            c = await pg.evaluate("document.querySelector('#modal .sheet').className")
            if 'tab' not in c: break
        R.ok('l’élan retombe : la fenêtre ne garde pas la marque du glissement', 'tab' not in c, c)

        # 3) un glissement du doigt vers la gauche passe à l'onglet suivant, vers la droite au précédent ; un défilement vertical ne change rien
        # le jeu tourne derrière : quelque chose peut passer un instant devant la fenêtre ; s'il y reste, l'échec dit quoi
        try: await pg.wait_for_function("()=>{ const e=document.elementFromPoint(300,420); return !!(e&&e.closest('#mc')); }", timeout=5000)
        except Exception: pass
        r = await pg.evaluate(GLISSER, ['#mc', 300, 420, 90, 430, 6]); await pg.wait_for_timeout(120)
        t1 = await D("ui.tab")
        r2 = await pg.evaluate(GLISSER, ['#mc', 180, 520, 190, 300, 6]); await pg.wait_for_timeout(120)
        t2 = await D("ui.tab")
        r3 = await pg.evaluate(GLISSER, ['#mc', 80, 420, 300, 425, 6]); await pg.wait_for_timeout(120)
        t3 = await D("ui.tab")
        r4 = await pg.evaluate(GLISSER, ['#mc', 80, 420, 300, 425, 6]); await pg.wait_for_timeout(120)
        t4 = await D("ui.tab")
        R.ok('glisser le doigt change d’onglet (gauche : suivant, droite : précédent)', (r, t1, t3) == ('ok', 'marche', 'potager') and t2 == 'marche' and t4 == 'potager', (r, r2, r3, r4, t1, t2, t3, t4))
        await pg.wait_for_timeout(400)

        # 4) fermer : la vraie fenêtre est fermée tout de suite, une copie glisse vers le bas puis disparaît
        # (le toucher et le relevé dans le même geste : la copie ne vit qu'un quart de seconde)
        e = await pg.evaluate("(document.querySelector('#mx').click(), {ferme:document.querySelector('#modal').classList.contains('hide'), copie:!!document.querySelector('#mGhost .sheet'), apres:!!(document.querySelector('#modal').compareDocumentPosition(document.querySelector('#mGhost'))&4), mc:document.querySelector('#mc').closest('#modal')!==null, inerte:getComputedStyle(document.querySelector('#mGhost')).pointerEvents})")
        R.ok('fermeture : la fenêtre du jeu est fermée tout de suite', e['ferme'] and await D("ui.panel===null"), e)
        R.ok('fermeture : une copie joue la sortie, sans gêner le jeu', e['copie'] and e['apres'] and e['mc'] and e['inerte'] == 'none', e)
        await pg.wait_for_timeout(420)
        R.ok('fermeture : la copie disparaît', await pg.evaluate("!document.querySelector('#mGhost')"))

        # 5) tirer l'en-tête vers le bas ferme la fenêtre ; un petit geste la laisse en place
        await D("(()=>{ openPanel('staff'); return 1; })()"); await pg.wait_for_timeout(450)
        async def entete():      # l'en-tête de la fenêtre, une fois posé (ouverture ou retour en place terminés) : sur une machine lente, cela prend plus d'un tiers de seconde
            for _ in range(20):
                y = await pg.evaluate("(()=>{ const m=document.querySelector('#modal .mh'), sh=document.querySelector('#modal .sheet'); if(!m||!sh||sh.style.transform) return -1; const r=m.getBoundingClientRect(), y=Math.round(r.top+r.height/2), e=document.elementFromPoint(150,y); return e&&e.closest('.mh')?y:-1; })()")
                if y > 0:
                    await pg.wait_for_timeout(120)
                    y2 = await pg.evaluate("(()=>{ const m=document.querySelector('#modal .mh'); if(!m) return -1; const r=m.getBoundingClientRect(); return Math.round(r.top+r.height/2); })()")
                    if y2 == y:
                        return y
                await pg.wait_for_timeout(200)
            return await pg.evaluate("(()=>{ const r=document.querySelector('#modal .mh').getBoundingClientRect(); return Math.round(r.top+r.height/2); })()")
        y = await entete()
        r = await pg.evaluate(GLISSER, ['.mh', 150, y, 152, y + 26, 4]); await pg.wait_for_timeout(350)   # 26 px : trop court pour fermer, même d'un geste vif
        a = await D("ui.panel")
        y = await entete()
        r2 = await pg.evaluate(GLISSER, ['.mh', 150, y, 155, y + 170, 8])
        for _ in range(25):      # fermée après 165 ms ; une machine lente peut mettre plus longtemps à le faire
            await pg.wait_for_timeout(200)
            if await D("ui.panel===null&&!document.querySelector('#modal .sheet').style.transform"): break
        e = json.loads(await D("JSON.stringify({p:ui.panel, cache:document.querySelector('#modal').classList.contains('hide'), style:document.querySelector('#modal .sheet').style.transform})"))
        R.ok('tirer l’en-tête vers le bas ferme la fenêtre (un petit geste ne suffit pas)', r == 'ok' and a == 'staff' and e['p'] is None and e['cache'] and e['style'] == '', (r, r2, a, e))
        await D("(()=>{ openPanel('staff'); return 1; })()")
        try:   # (l'entrée de la fenêtre dure 0,28 s ; sur une machine chargée, on attend qu'elle soit posée)
            await pg.wait_for_function("()=>{ const s=document.querySelector('#modal .sheet'), r=s.getBoundingClientRect(); return !s.style.transform&&Math.abs(r.bottom-innerHeight)<=1&&r.top>0; }", timeout=5000)
            pose = True
        except Exception:
            pose = False
        R.ok('la fenêtre rouverte est à sa place', pose, await pg.evaluate("JSON.stringify(document.querySelector('#modal .sheet').getBoundingClientRect())"))

        # 6) la salle derrière une fenêtre : 20 images par seconde au plus ; toutes les images quand rien ne la couvre
        e = json.loads(await D("""JSON.stringify((()=>{ const compte=()=>{ let n=0; FL.lr=0; const t0=performance.now(); while(performance.now()-t0<200){ if(!flSkip()) n++; } return n; };
          const ouvert=compte(); closeModal(); const libre=(()=>{ let n=0; for(let i=0;i<50;i++) if(!flSkip()) n++; return n; })(); return {ouvert,libre}; })())"""))
        R.ok('la salle est redessinée 20 fois par seconde au plus derrière une fenêtre, sans limite sinon', 3 <= e['ouvert'] <= 6 and e['libre'] == 50, e)

        # 7) « réduire les animations » (réglage du téléphone) : pas de copie, pas de glissement, tout fonctionne
        await ctx.close()
        ctx = await b.new_context(viewport={'width': 360, 'height': 720}, has_touch=True, is_mobile=True, reduced_motion='reduce')
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie()))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1000)
        await D(PASSER)
        await D("(()=>{ openPanel('garden'); return 1; })()"); await pg.wait_for_timeout(300)
        await pg.click('#tabs button[data-v=marche]')
        cls = await pg.evaluate("document.querySelector('#modal .sheet').className")
        e = await pg.evaluate("(document.querySelector('#mx').click(), {ferme:document.querySelector('#modal').classList.contains('hide'), copie:!!document.querySelector('#mGhost')})")
        R.ok('animations réduites : onglets et fermeture sans glissement', 'tabR' not in cls and e == {'ferme': True, 'copie': False} and await D("ui.tab==='marche'"), (cls, e))
        await ctx.close()
        await b.close()
    R.fin()

asyncio.run(main())
