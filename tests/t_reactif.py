# Des serveurs plus réactifs (v0.99.55) : accueil dès la porte, choix de la tâche, allure, croisements, un vrai service sans à-coup.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('serveurs réactifs : accueil, choix de la tâche, allure et trajets')

HASARD = ("let q=20260; Math.random=()=>{ q=(q+0x6D2B79F5)|0; let t=Math.imul(q^q>>>15,1|q); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; ")
VIDE = "custs=[]; orders=[]; drinkOrders=[]; dirty.clear(); trash=[]; resetSim(); buildCrew(); "


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 360, 'height': 840})
        pg = await ctx.new_page(); await pg.add_init_script(init_partie(partie())); R.suivre(pg)
        D = DD(pg); await charger(pg, jeu_debug(), 1000)
        await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER)
        await D("(()=>{ window.__u=update; window.__r=render; update=function(){}; render=function(){}; incTick=evTick=momTick=function(){}; toast=function(){}; modalQ.length=0; closeModal(); return 1; })()")
        J = lambda c: D('JSON.stringify((()=>{ ' + c + ' })())')

        # 1) l'allure : les niveaux et la compétence comptent toujours
        e = json.loads(await J(VIDE + "const a=crew.find(a=>a.s.role==='waiter'), s=Object.assign({},a.s), v=(q,xp)=>{ a.s={role:'waiter',q,xp,vet:1,id:-5}; return staffPas(a); }; const o=[v(0,0),v(1,0),v(2,0),v(2,100)]; const c={s:{role:'chef',q:1,xp:0,vet:1,id:-6}}; o.push(staffPas(c)); a.s=s; return o;"))
        R.ok('l’allure : un débutant marche mieux qu’avant (1,2), chaque rang et l’expérience accélèrent, sans courir', 1.4 < e[0] < e[1] < e[2] < e[3] < 2.8 and e[1] < 1.9, e)
        R.ok('les cuisiniers gardent leur rythme', abs(e[4] - 1.25) < 1e-6, e[4])

        # 2) le choix de la tâche, sur deux tables : la plus proche, sauf si l'autre attend depuis bien plus longtemps
        PREP = (VIDE + "const W=crew.filter(a=>a.s.role==='waiter'), a=W[0]; crew=[a]; const T=state.furn.filter(f=>kindOf(f)==='table'&&state.furn.some(c=>kindOf(c)==='chair'&&seatTable(c)===f)); "
                "T.sort((p,q)=>Math.hypot(p.x-a.fx,p.y-a.fy)-Math.hypot(q.x-a.fx,q.y-a.fy)); const pres=T[0], loin=T[T.length-1]; "
                "const cl=(t,w)=>{ const c=mkAgent({id:uid++,kind:'cust',look:randLook(),st:'order',ordT:w,pat:90,sitting:true,table:t,seat:state.furn.find(f=>kindOf(f)==='chair'&&seatTable(f)===t)}); custs.push(c); return c; }; ")
        e = json.loads(await J(PREP + "const o=[]; let l=cl(loin,2), n=cl(pres,1); waiterAI(a,.05); o.push(n.orderBy===a,!l.orderBy); custs=[]; a.job=null; a.path=[]; l=cl(loin,25); n=cl(pres,1); waiterAI(a,.05); o.push(l.orderBy===a); custs=[]; a.job=null; a.path=[]; return o;"))
        R.ok('à attente égale il va au plus près ; un client qui attend depuis longtemps passe devant', e == [True, True, True], e)
        e = json.loads(await J(PREP + "const b=W[1]; crew=[a,b]; b.job=null; const p=pathToFurn(a,loin), z=p[p.length-1]; b.x=b.fx=z[0]; b.y=b.fy=z[1]; b.path=[]; const l=cl(loin,0); waiterAI(a,.05); const o=[!a.job]; waiterAI(b,.05); o.push(l.orderBy===b); return o;"))
        R.ok('un collègue libre tout près de la table y va à sa place', e == [True, True], e)

        # 3) l'accueil : le serveur part pendant que le client regarde la salle
        e = json.loads(await J(VIDE + "setOpen(true); crew=crew.filter(a=>a.s.role==='waiter'); const seat=freeSeats()[0]; const c=mkAgent({id:uid++,kind:'cust',look:randLook(),st:'look',t:1.6,lt:0,x:DX,y:S-1,fx:DX,fy:S-1,ex:0,pat:100,seat}); custs.push(c); spawnT=1e9; let i=0, parti=null, assis=null; for(;i<1200&&assis===null;i++){ spawnT=1e9; __u(.05); if(parti===null&&c.hostBy) parti=c.st; if(c.sitting) assis=i*.05; } return [parti,assis];"))
        R.ok('le serveur part vers le client dès la porte, et l’installe', e[0] == 'look' and e[1] is not None and e[1] < 30, e)

        # 4) dix minutes de service, salle pleine : pas de client perdu de vue, pas de saut, pas de serveur planté
        e = json.loads(await J(HASARD + VIDE + "setOpen(true); dayOf().t=300; let saut=0, plante=0, fige=0; const ord=[], pas=[], T=new Map(), F=new Map(), pos=new Map(); "
            "for(let i=0;i<12000;i++){ __u(.05); if(scOn) scOn=null; modalQ.length=0; for(const c of custs){ if(c.st==='bill'&&incCashOf(c)&&c.billT>5) finishMeal(c); const r=T.get(c); if(!r||r[0]!==c.st){ if(r&&r[0]==='order'&&c.st==='wait') ord.push(simT-r[1]); T.set(c,[c.st,simT]); } } "
            "for(const o of orders) if(o.st==='ready'&&!F.has(o)) F.set(o,simT); for(const [o,t] of F) if(o.st==='served'){ pas.push(simT-t); F.delete(o); } "
            "for(const a of crew){ if(a.s.role!=='waiter') continue; const p=pos.get(a); if(p) saut=Math.max(saut,Math.hypot(a.fx-p[0],a.fy-p[1])-a.speed*.05); pos.set(a,[a.fx,a.fy]); if(a.job&&a.path.length&&!a.moving){ a.pl=(a.pl||0)+.05; plante=Math.max(plante,a.pl); } else a.pl=0; } } "
            "const m=L=>L.reduce((x,y)=>x+y,0)/Math.max(1,L.length); return {n:ord.length,commande:m(ord),plat:m(pas),saut,plante};"))
        R.ok('en plein service : commande prise en moins de 13 s et plat servi en moins de 14 s, en moyenne (avant : 14 s et 14 s, clients perdus en plus)', e['n'] > 50 and e['commande'] < 13 and e['plat'] < 14, e)
        R.ok('aucun saut, et personne ne reste planté sur son trajet plus de cinq secondes', e['saut'] < .02 and e['plante'] < 5, e)
        await b.close()
    R.fin()

asyncio.run(main())
