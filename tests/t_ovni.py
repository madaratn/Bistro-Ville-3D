# La soucoupe volante (v0.99.28) : passage, message, bulles des photos, réussite, puis échec et journée qui recommence.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import SORTIE, PRET, Resultats, navigateur, partie, init_partie, jeu_debug, charger, PASSER, D as DD

R = Resultats('soucoupe volante : défi, réussite, échec et journée qui recommence')

# fin de la nuit : le joueur ouvre, la journée commence (c'est là qu'elle est mise de côté) ; la mise en place est faite d'office
MATIN = """(()=>{ const d=dayOf(); d.night=1; d.closing=0; state.open=false; setOpen(true); const d2=dayOf(); try{ const P=d2.prep; if(P) for(const s of P.L) s.done=1; }catch(e){} setOpen(true); return d2.n; })()"""
# du service en accéléré ; les autres fenêtres se ferment, celle des extraterrestres reste ; le joueur encaisse
SERVICE = """((n,stop)=>{ for(let i=0;i<n;i++){ update(.05);
  if(ui.panel&&!(ui.panel==='custom'&&ui.custom===ovniMsg)){ modalQ=modalQ.filter(f=>f===ovniMsg); try{ closeModal(); }catch(e){} }
  if(i%10===0) for(const c of custs) if(c.st==='bill'&&!c.billBy&&(c.billT||0)>1.5) try{ finishMeal(c); }catch(e){}
  if(stop==='ovni'&&ev&&ev.k==='ovni') return 'ovni'; if(stop==='fin'&&!(ev&&ev.k==='ovni')) return 'fin'; } return gameHour().toFixed(2); })"""
MODAL = "document.querySelector('#modal').classList.contains('hide')?'':document.querySelector('#modal').innerText"


async def bouton(pg, D, sel):
    """Attend le bouton d'une fenêtre de la soucoupe. D'autres fenêtres (succès, niveau, bilan…) passent parfois devant : on les ferme."""
    for _ in range(80):
        if await pg.locator('#modal:not(.hide) ' + sel).count():
            await pg.wait_for_timeout(300)
            return
        await D("(()=>{ if(ui.panel&&ui.panel!=='scene'&&!document.querySelector('#modal:not(.hide) %s')) closeModal(); return 1; })()" % sel)
        await pg.wait_for_timeout(400)
    raise RuntimeError('pas de bouton %s ; à l’écran : %s' % (sel, (await pg.evaluate(MODAL))[:200]))


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 360, 'height': 740})
        await pg.add_init_script(init_partie(partie(), ovni=True))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug())
        await D(PASSER)

        R.ok('jamais le premier jour', await D("(()=>{ const d=dayOf(), n=d.n; d.n=1; state.ovni={}; const h=ovniPlan(); d.n=n; state.ovni={}; return h; })()") == 0)
        n = await D(MATIN)
        R.ok('la journée qui commence est mise de côté', await D("ovniSnapOK()&&+localStorage.getItem('bv_ovni_n')===dayOf().n"), n)
        h = await D("ovniPlan()")
        R.ok('première visite prévue entre 10 h et 12 h', 10 <= h <= 12, round(h, 2))
        r = await D("(%s)(30000,'ovni')" % SERVICE)
        h0 = await D("gameHour()")
        # (elle attend qu'aucune fenêtre ne soit ouverte et qu'il y ait du monde : jusqu'à une heure et demie d'horloge, soit deux minutes de jeu)
        R.ok('la soucoupe arrive à l’heure prévue, bistrot ouvert', r == 'ovni' and h <= h0 <= h + 1.5, (r, round(h, 2), round(h0, 2)))
        but = await D("ev.goal")
        R.ok('la somme demandée suit les recettes de la salle', 60 <= but and but % 10 == 0, (but, round(await D("ovniRate()"))))
        await D("(%s)(160,'')" % SERVICE)
        await bouton(pg, D, '[data-a=ovnigo]')
        txt = await pg.evaluate(MODAL)
        R.ok('le message de l’extraterrestre annonce le défi', 'Message de l’espace' in txt and str(but) in txt and 'recommence depuis le début' in txt, txt[:160])
        await pg.screenshot(path=os.path.join(SORTIE, 'ovni_message.png'))
        R.ok('le compte à rebours attend que le message soit lu', await D("ev.ph==='msg'&&ev.t===120"))
        await pg.click('[data-a=ovnigo]')
        await D("(%s)(20,'')" % SERVICE)
        R.ok('le défi commence', await D("ev.ph==='go'&&ev.t<120"))
        R.ok('le temps reste en vitesse normale', await D("(()=>{ const s=state.speed; state.speed=3; const g=gameSpeed(); state.speed=s; return g; })()") == 1)
        # une bulle de photo apparaît devant le bistrot : le joueur la touche
        await D("(%s)(140,'')" % SERVICE)
        # (la bulle ne vit que 5 secondes : on la touche dès qu'elle est à l'écran, dans le même geste)
        h = await pg.wait_for_function("""()=>{ const e=document.querySelector('#momov .mom.photo'); if(!e) return null;
          const r=window.__dbg('JSON.stringify([ev.got,ev.v])'); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return r; }""", timeout=20000)
        g0, v = json.loads(await h.json_value())
        await D("(%s)(6,'')" % SERVICE)
        R.ok('la photo encaissée compte dans le défi', await D("ev.got") >= g0 + v, (g0, v, await D("ev.got")))
        # pendant le défi, une autre fenêtre (l'offre de Rosa, un succès…) attend son tour : elle cacherait les bulles alors que le chrono tourne
        await D("(()=>{ queueModal(()=>({title:'Fenêtre de test',html:'<p>attendre</p>'})); return 1; })()")
        await pg.wait_for_timeout(1800)
        R.ok('pendant le défi, les autres fenêtres attendent', await D("!ui.panel&&modalQ.length>=1"), await D("JSON.stringify({p:ui.panel,q:modalQ.length})"))
        await D("(()=>{ modalQ.length=0; return 1; })()")
        R.ok('la bulle a un nom pour les lecteurs d’écran', await pg.evaluate("[...document.querySelectorAll('#momov .mom.photo')].every(b=>b.getAttribute('aria-label')==='Encaisser la photo')"))
        ban = await pg.evaluate("document.querySelector('#evb').innerText")
        R.ok('le bandeau montre le compte et le chrono', ('/ %d' % but) in ban and ':' in ban, ban.replace('\n', ' | '))
        await pg.screenshot(path=os.path.join(SORTIE, 'ovni_defi.png'))
        # réussite
        # on suit le total gagné (state.earned), pas la caisse : pendant le défi, une panne non réparée peut coûter le dépanneur
        c0 = await D("state.earned")
        await D("(()=>{ dayAdd('tip',ev.goal); return 1; })()")
        r = await D("(%s)(40,'fin')" % SERVICE)
        rw = max(25, round(but * .5 / 5) * 5)
        R.ok('défi réussi : récompense, succès secret', r == 'fin' and await D("(state.ovni.wins||0)===1&&!!achS().s.s_ovni") and await D("state.earned") >= c0 + rw, (await D("JSON.stringify(state.ovni)"), await D("state.earned") - c0, rw))
        R.ok('la soucoupe ne revient pas le lendemain', await D("(()=>{ const d=dayOf(); d.n++; const h=ovniPlan(); d.n--; return h; })()") == 0)

        # échec : le lendemain du lendemain, défi lancé, personne n'encaisse
        await D(MATIN); n = await D(MATIN)
        coins_matin = await D("JSON.parse(localStorage.getItem('bv_ovni_s')).coins")
        await D("(%s)(2000,'')" % SERVICE)
        R.ok('la journée avance et rapporte', await D("state.coins") != coins_matin)
        await D("(()=>{ ovniStart(); ev.pt=5; return 1; })()")
        await D("(%s)(160,'')" % SERVICE)
        await bouton(pg, D, '[data-a=ovnigo]')
        await pg.click('[data-a=ovnigo]')
        # (depuis la v0.99.32, l'équipe encaisse toute seule en difficulté normale : pour un échec certain, la somme demandée est mise hors de portée)
        await D("(()=>{ setOpen(false); for(let i=0;i<3000&&ev&&ev.k==='ovni';i++){ if(ev.ph==='go') ev.goal=1e9; update(.05); } return 1; })()")
        await bouton(pg, D, '[data-a=ovniback]')
        txt = await pg.evaluate(MODAL)
        R.ok('raté : l’extraterrestre remonte le temps', 'Trop tard' in txt and ('journée %d recommence' % n) in txt, txt[:160])
        R.ok('la partie enregistrée est déjà celle du matin', await pg.evaluate("localStorage.getItem('bistroville_v2')===localStorage.getItem('bv_ovni_s')"))
        await pg.screenshot(path=os.path.join(SORTIE, 'ovni_rate.png'))
        async with pg.expect_navigation(wait_until='commit', timeout=60000):   # le jeu se recharge 2,3 s après le geste
            await pg.click('[data-a=ovniback]')
        await pg.wait_for_function(PRET, timeout=150000)
        D = DD(pg)
        # le message du retour attend parfois derrière une autre fenêtre du démarrage (récapitulatif, nouveautés…) : on la ferme
        for _ in range(100):
            vu = await pg.evaluate(MODAL)
            if 'La journée recommence' in vu:
                break
            if vu:
                await D("(()=>{ if(ui.panel&&ui.panel!=='scene') closeModal(); return 1; })()")
            await pg.wait_for_timeout(400)
        else:
            raise RuntimeError('pas de message « La journée recommence » ; à l’écran : %s' % vu[:200])
        e = await D("({n:dayOf().n, nuit:!!dayOf().night, pieces:state.coins, rate:state.ovni.fail})")
        R.ok('la journée recommence depuis le début (même jour, même caisse)', e['n'] == n and e['nuit'] and e['pieces'] == coins_matin and e['rate'] == n, e)
        await pg.screenshot(path=os.path.join(SORTIE, 'ovni_retour.png'))
        await D("(()=>{ closeModal(); return 1; })()")
        await D(MATIN.replace("d.night=1;", ""))
        R.ok('elle ne revient pas ce jour-là', await D("ovniPlan()") == 0 and await D("dayOf().n") == n)
        await pg.close()

        # en anglais et en espagnol : le message et le bandeau sont traduits
        for lg, mots, bandeau in [('en', ('Message from space', 'Earthlings! Our ship is hungry', 'Take the challenge'), ('The aliens’ challenge', 'more coin')),
                                  ('es', ('Mensaje del espacio', '¡Terrícolas! Nuestra nave', 'Aceptar el reto'), ('El reto de los extraterrestres', 'Falta'))]:
            pg = await b.new_page(viewport={'width': 360, 'height': 740})
            await pg.add_init_script(init_partie(partie(), extra="localStorage.setItem('bv_lang','%s');" % lg, ovni=True))
            R.suivre(pg)
            D = DD(pg)
            await charger(pg, jeu_debug())
            await D(PASSER)
            await D(MATIN)
            await D("(()=>{ ovniStart(); ev.pt=5; return 1; })()")
            await D("(%s)(160,'')" % SERVICE)
            await bouton(pg, D, '[data-a=ovnigo]')
            txt = await pg.evaluate(MODAL)
            R.ok('message traduit (%s)' % lg, all(m in txt for m in mots) and 'Terriens' not in txt, txt[:170])
            await pg.click('[data-a=ovnigo]')
            await D("(()=>{ for(let i=0;i<30;i++) update(.05); ovniBanner(); return 1; })()")
            await pg.wait_for_timeout(400)
            txt = await pg.evaluate("document.querySelector('#evb').innerText")
            R.ok('bandeau traduit (%s)' % lg, all(m in txt for m in bandeau) and 'Encore' not in txt, txt.replace('\n', ' | '))
            await pg.close()
        await b.close()
    R.fin()

asyncio.run(main())
