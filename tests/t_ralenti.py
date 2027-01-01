# Le bistrot sans le joueur (v0.99.65 et v0.99.66, src/implique.js) : 15 minutes tenues par l'équipe, puis le ralenti ; un toucher relance tout.
# Et moins de touchers : la caisse tenue 30 secondes par l'équipe, le pourboire du patron mis de côté.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import SORTIE, Resultats, navigateur, jeu_debug, charger, init_partie, partie, D as DD, PASSER

R = Resultats('le bistrot ne gagne presque rien sans joueur')
# un service de 600 s de jeu ; les fenêtres sont écartées pour ne mesurer que la salle
SERVICE = """(()=>{ closeModal(); modalQ.length=0; if(!isOpen()) setOpen(true); const e=state.earned, s=state.served, h=gameHour(); let sal=0;
 for(let i=0;i<6000;i++){ if(ui.panel) closeModal(); if(scOn) scOn=null; modalQ.length=0; if(%s) imReveil(); update(.1); if(dayOf().night) break; }
 return JSON.stringify({gain:state.earned-e,servis:state.served-s,heures:+(gameHour()-h).toFixed(2),ral:imRal}); })()"""


async def une(p, w, h, lg):
    b = await navigateur(p); pg = await b.new_page(viewport={'width': w, 'height': h}); T = '%d×%d %s : ' % (w, h, lg); R.suivre(pg, T)
    await pg.add_init_script(init_partie(partie())); await pg.add_init_script("localStorage.setItem('bv_lang','%s'); localStorage.setItem('bv_ovni_off','1')" % lg)
    D = DD(pg); await charger(pg, jeu_debug(), 1500); await D(PASSER)
    photo = lambda n: pg.screenshot(path=os.path.join(SORTIE, 'ralenti_%s_%d_%s.jpg' % (lg, w, n)), type='jpeg', quality=75)
    await D("closeModal(); modalQ.length=0; dayOf().t=0; state.open=true; IM_VEILLE=60000; imReveil(); 1")
    await D("update(.1); 1"); R.ok(T + 'pas de ralenti tant que le joueur vient de toucher', not await D("imRal"))
    actif = json.loads(await D(SERVICE % 'true'))
    # l'équipe tient la salle : on gagne, mais nettement moins ; les fenêtres attendent
    await D("dayOf().t=0; delete dayOf().night; delete dayOf().closing; state.open=true; IM_VEILLE=-1; 1")
    await D("(()=>{ for(let i=0;i<900;i++) update(.1); return 1; })()")
    eq = json.loads(await D(SERVICE % 'false'))
    R.ok(T + 'l’équipe tient la salle : entre un cinquième et 80 % des clients servis quand le joueur est là, et moins de gains', actif['servis'] * .2 < eq['servis'] < actif['servis'] * .8 and actif['gain'] * .2 < eq['gain'] < actif['gain'] and eq['ral'] == 1, (actif, eq))
    await D(PASSER); await D("IM_VEILLE=-1; update(.1); 1"); await pg.wait_for_timeout(900)
    r = json.loads(await D("(()=>{ closeModal(); modalQ.length=0; scOn=null; queueModal(()=>({title:'Essai',html:'x'})); nextModal(); const a=!!ui.panel, n=modalQ.length, inc=incs.length; return JSON.stringify({a,n,inc}); })()"))
    await photo('equipe'); R.ok(T + 'une fenêtre attend le retour du joueur, et aucun imprévu', r == {'a': False, 'n': 1, 'inc': 0}, r)
    # (une autre annonce, comme un employé qui gagne un niveau, peut remplacer la nôtre à l'écran : on garde tout ce qui est annoncé)
    await D("window.__dit=[]; { const f=toast; toast=function(s){ f(s); const n=()=>__dit.push(document.querySelector('#toast').innerText); requestAnimationFrame(n); setTimeout(n,60); }; } 1")
    await D("IM_VEILLE=60000; imS0={t:performance.now()-300000,e:state.earned-250}; 1"); await pg.mouse.click(w / 2, h * .44); await pg.wait_for_function("()=>__dit.some(t=>t.includes('250'))", timeout=20000); await pg.wait_for_timeout(150)
    L = await pg.evaluate("__dit"); mot = {'fr': 'Ton équipe', 'en': 'Your team', 'es': 'Tu equipo'}[lg]
    R.ok(T + 'au retour : ce que l’équipe a gagné', any('250' in t and '5 min' in t and mot in t for t in L), L)
    # le toucher peut tomber sur un client ou une table, et une autre annonce peut passer devant : on ferme ce qui s'affiche, la nôtre (« Essai ») doit suivre
    vu = False; suite = []
    for _ in range(40):
        await pg.wait_for_timeout(300); e = json.loads(await D("JSON.stringify([ui.panel||'',ui.panel==='custom'&&ui.custom?ui.custom().title||'':'',modalQ.length,!!scOn,!!rush])"))
        if e not in suite: suite.append(e)
        vu = e[1] == 'Essai'
        if vu: break
        if e[0] or e[3]: await D("(()=>{ if(scOn) scSkip(); else closeModal(); return 1; })()")
    R.ok(T + '… et la fenêtre qui attendait s’ouvre', vu, suite)
    # l'appli en arrière-plan : 15 minutes au plus
    r = json.loads(await D("""(()=>{ closeModal(); modalQ.length=0; ev=null; const d=dayOf(); d.t=300; d.inc={food:600}; const L=[]; for(const s of [30,300,900,9000]){ d.t=300; d.inc={food:600}; const c=state.coins; imAbsence(s); L.push([state.coins-c,Math.round(d.t-300)]); } return JSON.stringify(L); })()"""))
    R.ok(T + 'en arrière-plan : la moitié du rythme de la journée, 15 minutes au plus, et l’horloge avance d’autant', r == [[0, 0], [300, 300], [840, 840], [840, 840]], r)
    # le ralenti
    await D("dayOf().t=0; delete dayOf().night; delete dayOf().closing; state.open=true; IM_VEILLE=-1; IM_SEUL=0; 1")
    await D("(()=>{ for(let i=0;i<900;i++){ if(ui.panel) closeModal(); if(scOn) scOn=null; modalQ.length=0; update(.1); } return 1; })()")      # les clients déjà là finissent
    seul = json.loads(await D(SERVICE % 'false'))
    R.ok(T + 'sans un toucher, le bistrot gagne au moins cinq fois moins', actif['gain'] > 100 and seul['gain'] * 5 <= actif['gain'] and seul['ral'] == 2, (actif, seul))
    R.ok(T + 'l’horloge ralentit d’autant (les salaires ne ruinent personne)', 0 < seul['heures'] * 5 <= actif['heures'], (actif, seul))
    await D(PASSER + "; document.body.classList.remove('scn'); 1")
    try: await pg.wait_for_function("()=>{ const s=getComputedStyle(document.querySelector('#imRal')); return s.visibility==='visible'&&+s.opacity>.9; }", timeout=20000)      # l'apparition est progressive : sur une machine chargée, 900 ms ne suffisaient pas toujours
    except Exception: pass      # la vérification ci-dessous dira ce qui manque
    v = await pg.evaluate("(()=>{ const e=document.querySelector('#imRal'), r=e.getBoundingClientRect(), s=getComputedStyle(e); return {vu:s.visibility==='visible'&&+s.opacity>.9,dans:r.left>=0&&r.right<=innerWidth,t:e.innerText}; })()")
    await pg.screenshot(path=os.path.join(SORTIE, 'ralenti_%s_%d.jpg' % (lg, w)), type='jpeg', quality=75)
    R.ok(T + 'le message est affiché, en entier', v['vu'] and v['dans'] and (lg == 'fr') == ('ralenti' in v['t']), v)
    await D("IM_VEILLE=60000; 1"); await pg.mouse.click(w / 2, h * .44); await pg.wait_for_timeout(700)
    r = json.loads(await D("JSON.stringify({ral:imRal,sp:spawnT,on:document.querySelector('#imRal').classList.contains('on')})"))
    R.ok(T + 'un toucher relance tout de suite', not r['ral'] and not r['on'] and r['sp'] <= 12, r)
    await D("IM_VEILLE=-1; rush={t:60,combo:0,best:0,score:0,served:0,lost:0,acts:0}; 1")
    R.ok(T + 'jamais pendant un coup de feu', not await D("(()=>{ update(.1); const r=imRal; rush=null; return r; })()"))
    # moins de touchers : un encaissement, puis 30 secondes tenues par l'équipe
    r = json.loads(await D("""(()=>{ IM_VEILLE=1e12; imReveil(); update(.1); const bill=()=>custs.find(c=>c.st==='bill'&&!c.dead&&c.cashT!==undefined&&!c.cashOff&&!c.nb&&!c.dash); const pas=()=>{ if(ui.panel) closeModal(); if(scOn) scOn=null; modalQ.length=0; update(.1); };
      let i=0; while(!bill()&&i++<9000) pas(); const c=bill(); if(!c) return '{}'; incS().pot=0; incCashTap(c); const vus=new Set(); let n=0; for(i=0;i<280;i++){ pas(); if(bill()) n++; } i=0; while(!(incS().pot>0)&&i++<9000){ imCz=5; pas(); } imCz=0;      /* on attend qu'un client ait payé à l'équipe */
      const pot=incS().pot||0; i=0; while(!bill()&&i++<9000) pas(); const k=bill(), t0=dayOf().inc.tip||0; incCashTap(k); return JSON.stringify({pendant:n,pot,apres:incS().pot,tip:(dayOf().inc.tip||0)-t0}); })()"""))
    R.ok(T + 'après un encaissement, aucune bulle de caisse pendant 28 secondes ; le pourboire mis de côté arrive au toucher suivant', r.get('pendant') == 0 and r['pot'] > 0 and r['apres'] == 0 and r['tip'] >= r['pot'], r)
    await b.close()


async def main():
    async with async_playwright() as p:
        await asyncio.gather(une(p, 360, 840, 'fr'), une(p, 690, 800, 'en'), une(p, 360, 840, 'es'))
    R.fin()

asyncio.run(main())
