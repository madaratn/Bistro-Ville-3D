# La mise en place du matin (à partir du jour 4) : les chaises dorment à l'envers sur les tables, le joueur les descend.
# Retour d'un joueur : « j'ai des chaises invisibles au jour 4 ». Une fois descendues, elles restaient à l'envers, donc sous le
# plancher, et les clients s'asseyaient dans le vide. On vérifie ici ce qui est dessiné : chaque chaise à l'endroit, au sol, visible.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import SORTIE, PRET, Resultats, jeu_debug, navigateur, init_partie, partie, D as DD, charger, PASSER

R = Resultats('mise en place : les chaises redescendent à l’endroit')
# Pour chaque chaise dessinée : hauteur, sens (1 : à l'endroit, -1 : à l'envers), visible
CHAISES = """JSON.stringify((()=>{ render(); const L=[]; for(const c of state.furn){ if(kindOf(c)!=='chair') continue; const o=fObjs.get(c.id); if(!o) continue; const g=o.g, q=g.quaternion;
  L.push({id:c.id,y:+g.position.y.toFixed(2),sens:+(1-2*(q.x*q.x+q.z*q.z)).toFixed(2),x:+g.position.x.toFixed(1),z:+g.position.z.toFixed(1),vis:g.visible}); }
  const haut=L.filter(c=>c.y>.4&&c.sens<-.9), mal=L.filter(c=>c.sens<.98||Math.abs(c.y)>.03||!c.vis||Math.abs(c.x)>60||Math.abs(c.z)>60);
  return {n:L.length,surTable:haut.length,mal:mal.length,ex:mal.slice(0,3),prep:!!mepCur(),ouvert:isOpen()}; })())"""
FERMER = "(()=>{ modalQ.length=0; if(ui.panel) closeModal(); return 1; })()"
# une tâche de plus, comme un joueur : la bulle suivante (en difficulté normale, un toucher règle toute la tâche)
TACHE = "(()=>{ modalQ.length=0; if(ui.panel) closeModal(); const P=mepCur(); if(!P) return 'fini'; const s=P.L.find(s=>!s.done%s); if(!s) return 'tout'; mepTap(s.id); return s.k; })()"


async def matin(pg, D):
    """La nuit, puis un matin neuf : la mise en place commence."""
    r = await D("""(()=>{ custs=[]; orders=[]; const d=dayOf(); if(d.n<4) d.n=4; d.night=1; state.open=false; delete d.prep; state.mepI=1; state.tuto=true; modalQ.length=0; closeModal(); setOpen(true); modalQ.length=0; closeModal();
      const P=mepCur(); return JSON.stringify({prep:!!P,taches:P?[...new Set(P.L.map(s=>s.k))]:[],ouvert:isOpen()}); })()""")
    await pg.wait_for_timeout(900); await D(FERMER)
    return json.loads(r)


async def toutes(pg, D, seulement=''):
    for _ in range(40):
        r = await D(TACHE % ("&&s.k==='chairs'" if seulement == 'chairs' else ''))
        if r in ('fini', 'tout'):
            break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(1100)      # la descente dure une demi-seconde


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 412, 'height': 880})
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','fr');"))
        R.suivre(pg)
        await charger(pg, jeu_debug())
        D = DD(pg)
        await D(PASSER)
        e0 = json.loads(await D(CHAISES))
        R.ok('au départ, toutes les chaises sont à l’endroit', e0['n'] >= 6 and e0['mal'] == 0, e0)
        # ---- 1) un matin, d'un trait ----
        m = await matin(pg, D)
        R.ok('le matin, la mise en place commence (avec des chaises à descendre)', m['prep'] and not m['ouvert'] and 'chairs' in m['taches'], m)
        e1 = json.loads(await D(CHAISES))
        R.ok('pendant la mise en place, des chaises sont à l’envers sur les tables', e1['surTable'] >= 2 and e1['prep'], e1)
        await pg.screenshot(path=os.path.join(SORTIE, 'mep_chaises_hautes.png'))
        await toutes(pg, D)
        e2 = json.loads(await D(CHAISES))
        R.ok('tâches faites : toutes les chaises sont au sol, à l’endroit, visibles', e2['mal'] == 0 and e2['surTable'] == 0, e2)
        await D("(()=>{ modalQ.length=0; if(ui.panel) closeModal(); setOpen(true); return 1; })()"); await pg.wait_for_timeout(1200)
        e3 = json.loads(await D(CHAISES))
        R.ok('bistrot ouvert : toujours à l’endroit', e3['ouvert'] and not e3['prep'] and e3['mal'] == 0, e3)
        # des clients s'installent : chacun a une chaise sous lui
        r = json.loads(await D("""JSON.stringify((()=>{ let g=0; while(g++<4000&&custs.filter(c=>c.sitting&&c.seat).length<3){ update(.1); if(ui.panel){ modalQ.length=0; closeModal(); } } render();
          const A=custs.filter(c=>c.sitting&&c.seat); let ok=0; for(const c of A){ const o=fObjs.get(c.seat.id), q=o&&o.g.quaternion; if(o&&o.g.visible&&Math.abs(o.g.position.y)<.03&&1-2*(q.x*q.x+q.z*q.z)>.98) ok++; } return {assis:A.length,ok}; })())"""))
        R.ok('les clients assis ont tous une chaise à l’endroit sous eux', r['assis'] >= 3 and r['ok'] == r['assis'], r)
        await pg.screenshot(path=os.path.join(SORTIE, 'mep_apres.png'))
        # ---- 2) un autre matin : les chaises descendues, puis le jeu quitté et rouvert en pleine mise en place ----
        m = await matin(pg, D)
        await toutes(pg, D, 'chairs')
        e4 = json.loads(await D(CHAISES))
        R.ok('second matin : chaises descendues, mise en place encore en cours', m['prep'] and e4['prep'] and e4['mal'] == 0, e4)
        await D("(()=>{ save(); return 1; })()")
        await pg.reload(); await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(2500)
        D = DD(pg)
        await D(FERMER); await pg.wait_for_timeout(700)
        e5 = json.loads(await D(CHAISES))
        R.ok('jeu rouvert en pleine mise en place : les chaises déjà descendues sont à leur place', e5['prep'] and e5['mal'] == 0 and e5['surTable'] == 0, e5)
        await toutes(pg, D)
        await D("(()=>{ modalQ.length=0; if(ui.panel) closeModal(); setOpen(true); return 1; })()"); await pg.wait_for_timeout(1000)
        e6 = json.loads(await D(CHAISES))
        R.ok('et le bistrot ouvre avec toutes ses chaises', e6['ouvert'] and e6['mal'] == 0, e6)
        await b.close()
    R.fin()

asyncio.run(main())
