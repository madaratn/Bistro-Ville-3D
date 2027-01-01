# L'écran dégagé (v0.99.62) : Jeux, Ville, Succès et la fête du moment tiennent dans un tiroir, sous un seul bouton.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, dates_des_fetes, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('écran dégagé : un seul bouton pour Jeux, Ville, Succès et les fêtes')
FAKE = """window.__capL={}; window.Capacitor={ getPlatform:()=>'android', addListener:(p,e,cb)=>{ window.__capL[p+'.'+e]=cb; return {remove(){}}; }, nativePromise:()=>Promise.resolve({}) }; """
# les boutons visibles dans la moitié gauche, sous la barre du haut
GAUCHE = "()=>[...document.querySelectorAll('body>button,#sideL button,#sTir button')].filter(b=>{ const r=b.getBoundingClientRect(); return r.width>4&&r.right<innerWidth*.45&&r.top>95; }).map(b=>b.id).sort()"
TIROIR = "()=>[...document.querySelectorAll('#sTir>button')].filter(b=>b.getBoundingClientRect().width>4).sort((a,b)=>{ const p=a.getBoundingClientRect(), q=b.getBoundingClientRect(); return p.top-q.top||p.left-q.left; }).map(b=>{ const r=b.getBoundingClientRect(); return [b.id,(b.querySelector('b,span:not(:has(svg))')||b).innerText.trim(),r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&[...b.querySelectorAll('b,span')].every(e=>{ const k=e.getBoundingClientRect(); return k.left>=r.left&&k.right<=r.right-4; }),Math.round(r.height)]; })"
MOTS = {'fr': ['Histoire', 'Missions', 'Jeux', 'Ville', 'Succès', 'Noël'], 'en': ['Story', 'Missions', 'Games', 'Town', 'Achievements', 'Christmas'], 'es': ['Historia', 'Misiones', 'Juegos', 'Ciudad', 'Logros', 'Navidad']}
NOEL = next(d for k, c, d in dates_des_fetes() if k == 'noel')


async def cas(b, langue, w, h, complet):
    nom = '%s %d×%d' % (langue, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, nom); D = DD(pg)
    await pg.add_init_script(FAKE + init_partie(partie(), "localStorage.setItem('bv_lang','%s'); localStorage.setItem('bv_noel','%s'); localStorage.setItem('bv_fete','%s');" % (langue, NOEL, NOEL), calme=False))
    await charger(pg, jeu_debug(), 1200)
    if complet:
        R.ok('« Quoi de neuf ? » l’annonce', 'On voit mieux la salle' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
    await D("(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(500)
    g = await pg.evaluate(GAUCHE)
    R.ok(nom + ' : trois boutons à gauche au lieu de six', g == ['sRush', 'sSpd', 'sTous'], g)
    d = await pg.evaluate("()=>[...document.querySelectorAll('#side button')].filter(b=>b.getBoundingClientRect().width>4).map(b=>b.id)")
    R.ok(nom + ' : à droite, l’énergie, le coup du patron et la caméra', d == ['sEn', 'sCp', 'sCam'], d)
    n = await D("(()=>{ const n=achUnclaimed()+noelTodo()+dailyReady()+(storyReady()?1:0), i=document.querySelector('#sTous i'); return i.textContent===(n>9?'9+':String(n))&&i.classList.contains('hide')===!n; })()")
    R.ok(nom + ' : la pastille additionne les récompenses', n)
    await pg.tap('#sTous'); await pg.wait_for_timeout(350)
    # une machine lente dessine peu d'images par seconde : on mesure une fois l'ouverture finie (elle part d'un tiroir à 96 %)
    await pg.wait_for_function("()=>{ const t=document.getElementById('sTir'); return t.classList.contains('on')&&t.getAnimations().every(a=>a.playState==='finished'); }", timeout=15000)
    t = await pg.evaluate(TIROIR)
    R.ok(nom + ' : le tiroir montre les six boutons, entiers', [x[0] for x in t] == ['sSto', 'sDay', 'sMg', 'sVille', 'sAch', 'sNoel'] and all(x[2] and x[3] >= 44 for x in t), t)
    R.ok(nom + ' : traduits', all(m.lower() in x[1].lower() for m, x in zip(MOTS[langue], t)), [x[1] for x in t])
    await pg.screenshot(path=os.path.join(SORTIE, 'ecran-%s-%d.png' % (langue, w)))
    if complet:
        ouvert = lambda: D("ECR.on&&document.getElementById('sTir').getBoundingClientRect().width>0")
        await pg.touchscreen.tap(w * .6, h * .6); await pg.wait_for_timeout(200)
        R.ok('toucher la salle ferme le tiroir', not await ouvert())
        await D("(()=>{ closeModal(); return 1; })()")
        await pg.tap('#sTous'); await pg.wait_for_timeout(250); a = await ouvert()
        await pg.evaluate("()=>window.__capL['App.backButton']({canGoBack:false})"); await pg.wait_for_timeout(200)
        R.ok('le bouton retour ferme le tiroir, sans demander à quitter', a and not await ouvert() and not await D("!!appQuitT"))
        for q, p in (('#sSto', 'story'), ('#sDay', 'daily'), ('#sVille', 'ville'), ('#sAch', 'succes'), ('#sNoel', 'noel')):
            await pg.tap('#sTous'); await pg.wait_for_timeout(250); await pg.tap(q); await pg.wait_for_timeout(500)
            e = [await D("ui.panel"), await ouvert()]
            R.ok('%s ouvre sa fenêtre et referme le tiroir' % q, e == [p, False], e)
            await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(200)
        await pg.tap('#sTous'); await pg.wait_for_timeout(250); await pg.tap('#sMg'); await pg.wait_for_timeout(300)
        R.ok('#sMg ouvre les mini-jeux', await D("!!mgOn&&mgOn.g==='menu'") and not await ouvert())
        await D("mgAct('quit'); 1")
        # le conseil d'Odette sur les mini-jeux ouvre le tiroir pour montrer le bouton, puis le range
        await D("(()=>{ tipShow(TIPS.find(s=>s.k==='mg')); return 1; })()"); 
        e = "()=>{ const a=document.querySelector('#tut .tuHole').getBoundingClientRect(), b=document.getElementById('sMg').getBoundingClientRect(); return b.width>4&&a.left<=b.left&&a.right>=b.right&&a.top<=b.top&&a.bottom>=b.bottom; }"
        try: await pg.wait_for_function(e, timeout=8000); e = True
        except Exception: e = await D("JSON.stringify([ECR.on,!!tutS,document.getElementById('sMg').className,document.querySelector('#tut .tuHole')?.style.cssText])")
        await pg.tap('#tut .tuNext'); await pg.wait_for_timeout(700)
        R.ok('le conseil sur les mini-jeux entoure « Jeux », puis le tiroir se referme', e is True and not await ouvert(), e)
        await D("enterEdit(); 1"); await pg.wait_for_timeout(500)
        try: await pg.wait_for_function("()=>document.getElementById('sTous').getBoundingClientRect().width===0", timeout=15000); e = True
        except Exception: e = await D("JSON.stringify([mode,document.getElementById('sTous').className])")
        R.ok('en mode déco, le bouton s’efface', e is True, '' if e is True else e)
        await D("exitEdit(); 1"); await pg.wait_for_timeout(500)
        R.ok('l’annonce ne revient pas', await D("state.ec63===1&&ecInit(true)===''"))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for i, (langue, w, h) in enumerate((('fr', 360, 840), ('fr', 690, 800), ('en', 360, 840), ('en', 690, 800), ('es', 360, 840), ('es', 690, 800), ('fr', 800, 360))):
            await cas(b, langue, w, h, i == 0)
        await b.close()
    R.fin()

asyncio.run(main())
