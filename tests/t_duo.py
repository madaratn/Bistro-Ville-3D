# Deux chaises dos à dos sur la même case, entre deux tables (v0.99.35) : pose en mode déco, chacune garde sa table,
# l'équipe et les clients passent entre les deux, deux clients s'y assoient, et la partie enregistrée les retrouve.
# La partie de test a deux tables en (5,4) et (7,4) avec une seule chaise entre elles, en (6,4).
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, PRET, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('deux chaises dos à dos')
CASE = "state.furn.filter(f=>f.x===6&&f.y===4&&kindOf(f)==='chair')"


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 390, 'height': 760})
        await pg.add_init_script(init_partie(partie()))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1200)
        await D(PASSER)

        # 1) mode déco : une seconde chaise sur la case, entre les deux tables
        await D("(()=>{ window.__msgs=[]; const f=toast; toast=function(s){ window.__msgs.push(String(s)); return f.apply(this,arguments); }; return 1; })()")
        e = json.loads(await D("""JSON.stringify((()=>{ enterEdit('Chaises'); const o={avant:%s.length, places0:seatCount()};
          placing='chair'; editTap(6,4); o.toast=document.getElementById('toast').textContent;
          o.apres=%s.map(f=>({id:f.id,r:f.r,table:(seatTable(f)||{}).x})); o.places1=seatCount(); o.axe=duoAxis(6,4); o.pb=[...layoutIssues().values()];
          placing='chair'; editTap(6,4); o.trois=%s.length; o.toast3=document.getElementById('toast').textContent;
          placing='chair'; editTap(1,4); o.uneTable=state.furn.filter(f=>f.x===1&&f.y===4).length;          // une chaise contre une seule table : la case reste à elle
          placing='table'; editTap(6,4); o.table=state.furn.filter(f=>f.x===6&&f.y===4).length; placing=null; return o; })())""" % (CASE, CASE, CASE)))
        deux = sorted((c['r'], c['table']) for c in e['apres'])
        R.ok('une seconde chaise se pose sur la case, entre les deux tables', e['avant'] == 1 and len(e['apres']) == 2 and e['places1'] == e['places0'] + 1 and not e['pb'], e)
        R.ok('dos à dos : chacune regarde sa table', deux == [(1, 7), (3, 5)] and e['axe'] == [1, 0], (deux, e['axe']))
        R.ok('pas de troisième chaise, ni de table par-dessus, ni de seconde chaise contre une seule table', e['trois'] == 2 and 'Case occupée' in e['toast3'] and e['uneTable'] == 1 and e['table'] == 2, e)
        for _ in range(15):      # le message part un quart de seconde après la pose : on l'attend jusqu'à 3 secondes
            t = await pg.evaluate("(window.__msgs||[]).join(' | ')")
            if 'chacune a sa table' in t:
                break
            await pg.wait_for_timeout(200)
        R.ok('le joueur est prévenu la première fois', 'chacune a sa table' in t and await D("state.duoVu===1"), t)
        e2 = json.loads(await D("JSON.stringify({vide:(seatTable({t:'chair',x:6,y:3})||{}).y, apercu:(()=>{ const f=state.furn.find(f=>f.id===%d); state.furn=state.furn.filter(g=>g!==f); rebuildOcc(); const t=seatTable({t:'chair',x:6,y:4}); state.furn.push(f); rebuildOcc(); return t&&t.x; })()})" % sorted(e['apres'], key=lambda c: c['r'])[1]['id']))
        R.ok('l’aperçu de la seconde chaise se tourne déjà vers la table d’en face', e2['apercu'] == 5, e2)
        A, B = [c['id'] for c in sorted(e['apres'], key=lambda c: c['r'])]      # A regarde la table de droite (7,4), B celle de gauche (5,4)

        # 2) à l'écran, chaque chaise est contre sa table : 0,86 case d'écart, le milieu reste libre
        # Si un client est en train de s'asseoir ou de se lever, sa chaise est reculée le temps du geste (1,4 s de jeu, soit près de
        # 5 s sur une machine qui n'affiche que trois images par seconde : c'est arrivé sur GitHub). On attend donc jusqu'à 20 secondes.
        # Et si le mode déco s'est ouvert au milieu du geste, le service est arrêté et la chaise reste reculée : on la remet au repos.
        for _ in range(100):
            e = json.loads(await D("""JSON.stringify((()=>{ if(mode==='edit') for(const f of state.furn) f.pull=0; render(); const a=fObjs.get(%d).g.position, b=fObjs.get(%d).g.position; return {ax:+a.x.toFixed(2), bx:+b.x.toFixed(2), az:+a.z.toFixed(2), bz:+b.z.toFixed(2)}; })())""" % (A, B)))
            if abs((e['ax'] - e['bx']) - .86) < .02:
                break
            await pg.wait_for_timeout(200)
        R.ok('à l’écran, les deux chaises sont contre leur table (0,86 case d’écart)', abs((e['ax'] - e['bx']) - .86) < .02 and e['az'] == e['bz'], e)

        # 3) pivoter une des deux chaises ne la tourne pas vers la table de l'autre ; toucher une chaise choisit bien celle-là
        e = json.loads(await D("""JSON.stringify((()=>{ const fa=state.furn.find(f=>f.id===%d), fb=state.furn.find(f=>f.id===%d), o={}; rotateFurn(fb); o.r=fb.r; o.toast=document.getElementById('toast').textContent;
          sel=null; editTap(6,4,fb); o.selB=sel===fb; editTap(6,4,fa); o.selA=sel===fa; sel=null; editTap(6,4); o.selDefaut=sel===fAt(6,4); sel=null; return o; })())""" % (A, B)))
        R.ok('pivoter : chacune garde sa table', e['r'] == 3 and 'chacune garde sa table' in e['toast'], e)
        R.ok('toucher une des deux chaises sélectionne bien celle-là', e['selB'] and e['selA'] and e['selDefaut'], e)

        # 4) la chaise repart ailleurs, revient, et « Annuler » défait la pose
        e = json.loads(await D("""JSON.stringify((()=>{ const fb=state.furn.find(f=>f.id===%d), o={}; o.part=moveFurn(fb,6,3); o.seule=%s.length; o.axe0=duoAxis(6,4);
          o.revient=moveFurn(fb,6,4); o.deux=%s.map(f=>f.r).sort().join(); undo(); o.annule=[fb.x,fb.y].join(); o.apresAnnul=%s.length; moveFurn(fb,6,4); o.fin=%s.length; return o; })())""" % (B, CASE, CASE, CASE, CASE)))
        R.ok('la chaise se déplace, revient dos à dos, et « Annuler » défait le geste', e['part'] and e['seule'] == 1 and e['axe0'] is None and e['revient'] and e['deux'] == '1,3' and e['annule'] == '6,3' and e['apresAnnul'] == 1 and e['fin'] == 2, e)

        # 5) une table qu'on déplace emmène sa chaise ; l'autre chaise reste à sa place, avec sa table
        e = json.loads(await D("""JSON.stringify((()=>{ const T=fAt(5,4), fa=state.furn.find(f=>f.id===%d), fb=state.furn.find(f=>f.id===%d), o={places:seatCount()}; o.ok=moveFurn(T,4,5);   // (vers la gauche et le bas : la place est libre et le passe-plat reste accessible)
          o.b=[fb.x,fb.y,(seatTable(fb)||{}).x].join(); o.a=[fa.x,fa.y,(seatTable(fa)||{}).x].join(); o.places2=seatCount(); if(o.ok) undo(); o.retour=%s.length; o.places3=seatCount(); return o; })())""" % (A, B, CASE)))
        R.ok('une table déplacée emmène sa chaise, l’autre reste avec la sienne', e['ok'] and e['b'] == '5,5,4' and e['a'] == '6,4,7' and e['places2'] == e['places'] and e['retour'] == 2 and e['places3'] == e['places'], e)

        # 6) sans sa table, une chaise ne prend pas celle de l'autre, et on ne passe plus entre les deux
        e = json.loads(await D("""JSON.stringify((()=>{ const T=fAt(5,4), fb=state.furn.find(f=>f.id===%d), o={}; state.furn=state.furn.filter(f=>f!==T); rebuildOcc();
          o.table=seatTable(fb); o.axe=duoAxis(6,4); state.furn.push(T); rebuildOcc(); o.retour=(seatTable(fb)||{}).x; o.axe2=duoAxis(6,4); return o; })())""" % B))
        R.ok('sans sa table, une chaise ne prend pas celle de l’autre', e['table'] is None and e['axe'] is None and e['retour'] == 5 and e['axe2'] == [1, 0], e)

        # 7) le passage : l'équipe et les clients traversent la case par son milieu, dans le sens du passage seulement
        e = json.loads(await D("""JSON.stringify((()=>{ exitEdit(); const o={}; state.furn=state.furn.filter(f=>!(kindOf(f)==='chair'&&f.x===6&&f.y===5)); rebuildOcc();
          const ch=z=>{ const p=bfs(6,3,(x,y)=>x===6&&y===5,false,z); return p&&p.map(n=>n.join(',')).join(' '); };
          o.equipe=ch('s'); o.client=ch('d'); o.travers=[duoOff(5,4,6,4),duoOff(7,4,6,4)]; o.droit=duoOff(6,3,6,4); o.pb=[...layoutIssues().values()]; return o; })())"""))
        R.ok('l’équipe passe entre les deux chaises, au milieu de la case', e['equipe'] == '6,4,0,0,2 6,5', e['equipe'])
        R.ok('les clients aussi', e['client'] == '6,4,0,0,2 6,5', e['client'])
        R.ok('on ne traverse pas dans l’autre sens (les tables sont de part et d’autre)', e['travers'] == [None, None] and e['droit'] == [0, 0, 2, 2] and not e['pb'], e)

        # 8) deux clients s'assoient dos à dos sur la case (les autres chaises des deux tables sont retirées, pour aller vite)
        e = json.loads(await D("""JSON.stringify((()=>{ state.furn=state.furn.filter(f=>!(kindOf(f)==='chair'&&[[5,3],[5,5],[8,4]].some(q=>q[0]===f.x&&q[1]===f.y))); rebuildOcc(); try{ freshService(); }catch(e){}
          if(!isOpen()) setOpen(true); const L=()=>custs.filter(c=>c.seat&&c.seat.x===6&&c.seat.y===4&&c.sitting&&!c.seq); let n=0;
          for(;n<24000&&L().length<2;n++){ update(.05); if(ui.panel){ modalQ.length=0; closeModal(); } const d0=dayOf(); if(d0.t>DAY_LEN*.6) d0.t=DAY_LEN*.3; for(const c of custs) if(c.seat&&c.seat.x===6&&c.seat.y===4){ c.pat=100; if(c.st==='eat') c.t=Math.max(c.t,30); } }
          const C=L(); return {n, assis:C.length, sieges:new Set(C.map(c=>c.seat.id)).size, ecart:C.length===2?+Math.abs(C[0].fx-C[1].fx).toFixed(2):0, tables:C.map(c=>c.table&&c.table.x).sort().join()}; })())"""))
        R.ok('deux clients s’assoient dos à dos sur la même case, chacun à sa table', e['assis'] == 2 and e['sieges'] == 2 and abs(e['ecart'] - .86) < .03 and e['tables'] == '5,7', e)

        # 9) la partie enregistrée retrouve les deux chaises
        await D("(()=>{ save(); return 1; })()")
        async with pg.expect_navigation(wait_until='commit', timeout=120000):
            await pg.evaluate("location.reload()")
        await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(800)
        D = DD(pg)
        e = json.loads(await D("JSON.stringify({n:%s.length, r:%s.map(f=>f.r).sort().join(), axe:duoAxis(6,4), tables:%s.map(f=>(seatTable(f)||{}).x).sort().join(), vu:state.duoVu})" % (CASE, CASE, CASE)))
        R.ok('la partie enregistrée retrouve les deux chaises, chacune avec sa table', e == {'n': 2, 'r': '1,3', 'axe': [1, 0], 'tables': '5,7', 'vu': 1}, e)
        await pg.close()
        await b.close()
    R.fin()

asyncio.run(main())
