# Le bistrot ne gagne plus tout seul (v0.99.65, src/implique.js) : sans un toucher, le service tourne au ralenti ; un toucher le relance.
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
    await D("closeModal(); modalQ.length=0; dayOf().t=0; state.open=true; IM_VEILLE=60000; imReveil(); 1")
    await D("update(.1); 1"); R.ok(T + 'pas de ralenti tant que le joueur vient de toucher', not await D("imRal"))
    actif = json.loads(await D(SERVICE % 'true'))
    await D("dayOf().t=0; delete dayOf().night; delete dayOf().closing; state.open=true; IM_VEILLE=-1; 1")
    await D("(()=>{ for(let i=0;i<900;i++){ if(ui.panel) closeModal(); if(scOn) scOn=null; modalQ.length=0; update(.1); } return 1; })()")      # les clients déjà là finissent
    seul = json.loads(await D(SERVICE % 'false'))
    R.ok(T + 'sans un toucher, le bistrot gagne au moins cinq fois moins', actif['gain'] > 100 and seul['gain'] * 5 <= actif['gain'] and seul['ral'], (actif, seul))
    R.ok(T + 'l’horloge ralentit d’autant (les salaires ne ruinent personne)', 0 < seul['heures'] * 5 <= actif['heures'], (actif, seul))
    await D(PASSER + "; document.body.classList.remove('scn'); 1"); await pg.wait_for_timeout(900)
    v = await pg.evaluate("(()=>{ const e=document.querySelector('#imRal'), r=e.getBoundingClientRect(), s=getComputedStyle(e); return {vu:s.visibility==='visible'&&+s.opacity>.9,dans:r.left>=0&&r.right<=innerWidth,t:e.innerText}; })()")
    await pg.screenshot(path=os.path.join(SORTIE, 'ralenti_%s_%d.jpg' % (lg, w)), type='jpeg', quality=75)
    R.ok(T + 'le message est affiché, en entier', v['vu'] and v['dans'] and (lg == 'fr') == ('ralenti' in v['t']), v)
    await D("IM_VEILLE=60000; 1"); await pg.mouse.click(w / 2, h * .44); await pg.wait_for_timeout(700)
    r = json.loads(await D("JSON.stringify({ral:imRal,sp:spawnT,on:document.querySelector('#imRal').classList.contains('on')})"))
    R.ok(T + 'un toucher relance tout de suite', not r['ral'] and not r['on'] and r['sp'] <= 12, r)
    await D("IM_VEILLE=-1; rush={t:60,combo:0,best:0,score:0,served:0,lost:0,acts:0}; 1")
    R.ok(T + 'jamais pendant un coup de feu', not await D("(()=>{ update(.1); const r=imRal; rush=null; return r; })()"))
    await b.close()


async def main():
    async with async_playwright() as p:
        await asyncio.gather(une(p, 360, 840, 'fr'), une(p, 690, 800, 'en'), une(p, 360, 840, 'es'))
    R.fin()

asyncio.run(main())
