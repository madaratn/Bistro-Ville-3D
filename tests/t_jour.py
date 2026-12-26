# La journée de 20 minutes (v0.99.33) : l'horloge va trois fois plus vite, le jeu garde sa vitesse, et tout ce qui se compte
# « par jour » suit (salaires, électricité, minimum du prêt). Une partie d'avant garde l'heure qu'il était.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('journée de 20 minutes')


async def page(b, sv, passer=True):
    pg = await b.new_page(viewport={'width': 360, 'height': 720})
    await pg.add_init_script(init_partie(sv))
    R.suivre(pg)
    D = DD(pg)
    await charger(pg, jeu_debug(), 1200)
    return pg, D


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        # 1) une partie d'avant, en plein après-midi (15 h 30 = la moitié de la journée d'une heure)
        sv = json.loads(partie()); sv['day']['t'] = 1800; sv.pop('dj33', None)
        pg, D = await page(b, json.dumps(sv))
        e = json.loads(await D("JSON.stringify({L:DAY_LEN,k:DAYK,t:dayOf().t,h:gameHour(),vu:state.dj33})"))
        R.ok('la journée dure 1 200 secondes de jeu', e['L'] == 1200 and abs(e['k'] - 1 / 3) < 1e-9, e)
        R.ok('une partie d’avant garde l’heure qu’il était (15 h 30)', 600 <= e['t'] <= 625 and 15.5 <= e['h'] <= 15.85 and e['vu'] == 1, e)
        txt = await pg.evaluate("(document.querySelector('#modal:not(.hide) #mc')||{}).innerText||''")
        R.ok('« Quoi de neuf ? » annonce les journées plus courtes', 'Des journées plus courtes' in txt and '20 minutes au lieu d’une heure' in txt, txt[:120])
        await D(PASSER)
        # … et l'heure n'est convertie qu'une fois
        await D("(()=>{ save(); return 1; })()")
        async with pg.expect_navigation(wait_until='commit', timeout=120000):
            await pg.evaluate("location.reload()")
        await pg.wait_for_function("()=>document.readyState==='complete'&&!document.getElementById('splash')", timeout=150000); await pg.wait_for_timeout(800)
        D = DD(pg)
        t2 = await D("dayOf().t")
        R.ok('au rechargement suivant, l’heure n’est pas convertie une seconde fois', 600 <= t2 <= 700, t2)
        await D(PASSER)

        # 2) les dépenses de chaque soir : le tiers de celles d'une journée d'une heure
        e = json.loads(await D("""JSON.stringify((()=>{ const s={q:0,xp:0}, w=[0,1,2].map(q=>wageOf({q,xp:0})), old=[110,230,400];
          return {w, tiers:TIERS.map(tierWage), retenir:keepCost({q:1,xp:0}), elec:elecParts(), cuis:Math.max(1,Math.round(ELEC.stove*DAYK)), pret:Math.round(LOAN*DAYK),
                  total:wagesCost(), n:state.staff.length, elecTotal:elecCost()}; })())"""))
        R.ok('salaires : 37, 77 et 133 pièces par jour (110, 230 et 400 avant)', e['w'] == [37, 77, 133] and e['tiers'] == [37, 77, 133], e['w'])
        R.ok('la prime pour retenir un employé garde sa valeur (environ 690)', 680 <= e['retenir'] <= 700, e['retenir'])
        R.ok('électricité et minimum du prêt divisés par trois', e['cuis'] == 11 and e['pret'] == 27 and e['elec'][0][2] == round((45 + 12 * 12 * .25) / 3), (e['cuis'], e['pret'], e['elec'][0]))
        await D("(()=>{ openPanel('gestion'); return 1; })()")
        txt = await pg.evaluate("document.querySelector('#mc').innerText")
        R.ok('les comptes annoncent la nouvelle durée', 'Une journée dure 20 minutes de jeu (7 minutes en vitesse ×3)' in txt.replace('\u00a0', ' '), txt[:160])
        await D("(()=>{ closeModal(); openPanel('staff'); return 1; })()")
        txt = await pg.evaluate("document.querySelector('#mc').innerText")
        R.ok('l’équipe affiche les salaires du jour', ('%d pièces par jour' % e['total']) in txt.replace('\u00a0', ' ').replace('\u202f', '') and 'demande 3 pièces de plus par niveau' in txt.replace('\u00a0', ' '), txt[:90])
        await D("(()=>{ closeModal(); return 1; })()")

        # 3) l'horloge : huit heures → 23 h en 1 200 secondes, et la porte ferme à 23 h
        e = json.loads(await D("""JSON.stringify((()=>{ const d=dayOf(), H=t=>{ d.t=t; return +gameHour().toFixed(2); }; const r={h0:H(0),h1:H(80),hm:H(600),h23:H(1200)};
          d.t=DAY_LEN-15; if(!isOpen()) setOpen(true); for(let i=0;i<300&&!d.closing;i++) update(.1); r.ferme=!!d.closing; r.ouvert=isOpen(); r.t=d.t; return r; })())"""))
        R.ok('une heure d’horloge dure 80 secondes (8 h, 9 h, 15 h 30, 23 h)', (e['h0'], e['h1'], e['hm'], e['h23']) == (8, 9, 15.5, 23), e)
        R.ok('à 23 h la porte ferme, après 20 minutes de jeu', e['ferme'] and not e['ouvert'] and e['t'] == 1200, e)
        await pg.close()

        # 4) la mise en place : l'horloge y garde son ancien rythme (une minute passée à préparer = un quart d'heure d'horloge)
        pg, D = await page(b, partie())
        await D(PASSER)
        e = json.loads(await D("""JSON.stringify((()=>{ modalQ.length=0; closeModal(); const d=dayOf(); d.night=1; d.closing=0; delete d.prep; state.open=false; state.mepI=1; state.pdj={id:state.menu[0],n:d.n-1}; setOpen(true);
          const P=mepCur(); if(!P) return {P:0}; for(let i=0;i<600;i++){ update(.1); if(ui.panel){ modalQ.length=0; closeModal(); } }
          const t=dayOf().t; for(const s of P.L) s.done=1; setOpen(true); return {P:1, t:+t.toFixed(1), h:+(8+t/DAY_LEN*15).toFixed(2), ouvert:isOpen(), om:P.om, heure:mepHour(P.om)}; })())"""))
        R.ok('mise en place : 60 secondes de préparation = un quart d’heure d’horloge', e.get('P') == 1 and 19 <= e['t'] <= 21 and e['ouvert'] and e['om'] == 15 and '8 h 15' in e['heure'], e)

        # 5) ce qui dépendait d'une journée d'une heure
        e = json.loads(await D("""JSON.stringify({serie:elTarget(), places:seatCount(), zero:ACHM.s_zero.d, defi:DAY_LEN-150})"""))
        R.ok('étoile de l’élan : la série demandée suit la journée plus courte', e['serie'] == max(6, min(28, round(e['places'] * .9))), e)
        R.ok('succès « Zéro fâché » : 25 clients servis au moins', '25 servis au moins' in e['zero'], e['zero'])
        await pg.close()
        await b.close()
    R.fin()

asyncio.run(main())
