# Le personnel passe partout (v0.99.30) : il contourne un obstacle quand le détour est court ; sinon il le longe au plus près
# (un quart de case lui suffit), de profil et plateau levé, ou il enjambe un comptoir. Les clients gardent leurs règles,
# et le chef reste dans sa cuisine.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('passages du personnel')
# une rangée d'objets en travers de la salle (y = 9), d'un mur à l'autre
RANGEE = """(T=>{ state.furn=state.furn.filter(f=>f.y!==9); for(let x=0;x<S;x++) state.furn.push({id:9000+x,t:Array.isArray(T)?T[x%T.length]:T,x,y:9,r:0}); rebuildOcc(); return 1; })"""
CHEMIN = "JSON.stringify(bfs(6,8,(x,y)=>x===6&&y===10,false,'%s'))"


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 390, 'height': 760})
        await pg.add_init_script(init_partie(partie()))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1500)
        await D(PASSER)
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()")

        # 1) une rangée de tonneaux, d'un mur à l'autre
        await D("(%s)('barrel')" % RANGEE)
        s = json.loads(await D(CHEMIN % 's'))
        c = json.loads(await D(CHEMIN % 'd'))
        R.ok('rangée de tonneaux : le serveur passe en longeant un tonneau', s and any(len(n) == 5 and n[4] == 2 and n[1] == 9 and abs(abs(n[2]) - .38) < .01 for n in s), s)
        R.ok('rangée de tonneaux : les clients, eux, ne passent pas', c is None, c)
        # 2) un seul tonneau : le détour est court, on le contourne
        await D("(()=>{ state.furn=state.furn.filter(f=>!(f.y===9&&f.x!==6)); rebuildOcc(); return 1; })()")
        s = json.loads(await D(CHEMIN % 's'))
        R.ok('un seul tonneau : le serveur le contourne', s and all(len(n) == 2 for n in s) and len(s) <= 3, s)
        # 3) une rangée de comptoirs : on l'enjambe
        await D("(%s)('counter')" % RANGEE)
        s = json.loads(await D(CHEMIN % 's'))
        R.ok('rangée de comptoirs : le serveur l’enjambe', s and any(len(n) == 5 and n[4] == 3 for n in s), s)
        # 4) entre deux tables : se faufiler (déjà possible) reste moins cher que longer le tonneau
        await D("""(()=>{ state.furn=state.furn.filter(f=>f.y!==9); for(let x=0;x<S;x++) state.furn.push({id:9000+x,t:x===5||x===7?'table':'barrel',x,y:9,r:0}); rebuildOcc(); return 1; })()""")
        s = json.loads(await D(CHEMIN % 's'))
        R.ok('entre deux tables : le serveur se faufile le long d’une table', s and any(len(n) == 5 and n[4] == 1 for n in s) and not any(len(n) == 5 and n[4] > 1 for n in s), s)
        # 5) le chef ne sort pas de sa cuisine, même sans obstacle
        k = json.loads(await D("JSON.stringify((()=>{ const ch=crew.find(c=>c.s.role==='chef'); return bfs(ch.x,ch.y,(x,y)=>x===6&&y===11,false,'k'); })())"))
        R.ok('le chef reste dans sa cuisine', k is None, k)
        # 6) le serveur va à une table derrière une rangée d'objets de déco (sans ce passage, il ne la trouvait pas)
        await D("(%s)(['barrel','palm','piano','easel','winerack','globe'])" % RANGEE)
        r = json.loads(await D("""JSON.stringify((()=>{ state.furn=state.furn.filter(f=>!(f.y>=10&&f.y<=11&&f.x>=4&&f.x<=7)); state.furn.push({id:9500,t:'table',x:6,y:11,r:0}); rebuildOcc();
          const w=crew.find(c=>c.s.role==='waiter'); w.x=w.fx=5; w.y=w.fy=7; const t=state.furn.find(f=>f.id===9500);
          return {staff:pathToFurn(w,t), client:bfs(5,7,(x,y)=>x===6&&y===10,false,'d')}; })())"""))
        R.ok('une table derrière la déco : le serveur trouve son chemin', bool(r['staff']) and any(len(n) == 5 and n[4] >= 2 for n in r['staff']), r)

        # 7) la traversée pour de vrai : il longe le tonneau, de profil, plateau au-dessus de la tête, puis arrive
        await D("(%s)('barrel')" % RANGEE)
        t = json.loads(await D("""JSON.stringify((()=>{ window.__upd=update; update=function(){};
          const w=crew.find(c=>c.s.role==='waiter'); w.job=null; w.x=w.fx=5; w.y=w.fy=7; w.carry=DISHM.omelette.e; w.ghostT=999;
          w.path=bfs(5,7,(x,y)=>x===5&&y===11,false,'s'); const o=aObjs.get(w), T0=performance.now()/1000;
          let k=0, bord=0, pose=0, plateau=0, lent=9, v0=0;
          for(;k<600&&w.path.length;k++){ moveCore(w,.03); animCharC(w,o,.03,T0+k*.03);
            if(Math.round(w.fy)===9&&Math.abs(w.fy-9)<.2) bord=Math.max(bord,Math.abs(w.fx-5));
            if(Math.round(w.fy)===9) { pose=Math.max(pose,o.sqK||0); plateau=Math.max(plateau,o.tray.position.y-o.trY); lent=Math.min(lent,w.v>0.2?w.v:9); }
            else if(w.fy<8.3&&w.v>v0) v0=w.v; }
          update=window.__upd; return {k,fin:[w.x,w.y],reste:w.path.length,bord:+bord.toFixed(2),pose:+pose.toFixed(2),plateau:+plateau.toFixed(2),lent:+lent.toFixed(2),v0:+v0.toFixed(2)}; })())"""))
        R.ok('traversée : le serveur arrive de l’autre côté', t['reste'] == 0 and t['fin'] == [5, 11], t)
        R.ok('traversée : il passe au bord de la case (le dernier quart)', .3 <= t['bord'] <= .4, t)
        R.ok('traversée : de profil, plateau au-dessus de la tête, plus lentement', t['pose'] > .9 and t['plateau'] > .4 and t['lent'] < t['v0'] * .8, t)
        await b.close()
    R.fin()

asyncio.run(main())
