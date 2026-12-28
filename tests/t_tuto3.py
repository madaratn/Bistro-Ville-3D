# Le tutoriel des trois premiers clients (demande : « que toutes les activités qui peuvent être faites par l'utilisateur soient
# faites pendant ce tutoriel des 3 clients »).
# Une nouvelle partie est jouée comme un joueur, avec de vrais touchers : à chaque étape à faire, on touche ce qu'Odette entoure.
# On vérifie en route : le temps arrêté, le cadre toujours visible et jamais sous la bulle, les fenêtres retenues jusqu'à la fin,
# la reprise après avoir quitté le jeu, puis tout ce que le joueur a fait de ses mains. Enfin : passer le tutoriel, et les textes
# en anglais.
# v0.99.44 (retour d'un joueur : « tu me demandes de toucher la flamme mais tu ne me laisses pas le faire ; bloque juste les autres
# menus mais laisse l'interaction avec le resto toujours ouverte ») : la salle reste toujours touchable, seuls les boutons de
# l'interface sont retenus. La partie complète se joue sur un écran de 360×840 (celui de la capture du joueur) : la flamme du
# troisième client y tombait sous la colonne de boutons de droite, remplacée par une flèche qu'on ne pouvait pas toucher.
import asyncio, json, os, sys, time, traceback
from playwright.async_api import async_playwright
from commun import SORTIE, PRET, DATE_CALME, UNE_FOIS, BRUIT, Resultats, jeu_debug, navigateur, charger, D as DD

R = Resultats('tutoriel des trois premiers clients')
ETAT = """JSON.stringify((()=>{ const el=document.getElementById('tut'); if(!el||!TG.on) return {tut:false,tuto:!!state.tuto};
 const dessus=(()=>{ try{ const s=TG.S, h=el.querySelector('.tuHole'); if(!s||!h||h.style.display==='none') return null; const x=parseFloat(h.style.left)+parseFloat(h.style.width)/2, y=parseFloat(h.style.top)+parseFloat(h.style.height)/2;
   const t=document.elementFromPoint(x,y); if(!t) return 'rien'; const q=s.q?tgEl(typeof s.q==='function'?s.q():s.q):null;
   if(q) return q===t||q.contains(t)||t.contains(q)?'':(t.id||t.className||t.tagName);      // un bouton, une bulle : c'est bien lui qui est sous le doigt
   return t.tagName==='CANVAS'?'':(t.id||t.className||t.tagName); }catch(e){ return 'erreur '+e.message; } })();      // dans la salle : rien de l'interface par-dessus
 const h=el.querySelector('.tuHole'), r=h&&h.style.display!=='none'?{l:parseFloat(h.style.left),t:parseFloat(h.style.top),w:parseFloat(h.style.width),h:parseFloat(h.style.height)}:null, nx=el.querySelector('.tuNext'), s=TG.S||{}, b=el.querySelector('.tuBub').getBoundingClientRect();
 return {tut:true,i:TG.i,p:s.p,k:s.k,texte:el.querySelector('.tuTxt p').textContent,em:el.querySelector('.tuTxt em').textContent,part:el.querySelector('.tuBtns span').textContent,suivant:!!nx&&nx.style.display!=='none',
  act:el.classList.contains('act'),vu:el.classList.contains('vu'),libre:el.classList.contains('libre'),ou:!!s.ou,fin:!!s.fin,trou:r,bulle:{l:b.left,t:b.top,r:b.right,b:b.bottom},gel:TG.gel,cache:el.style.visibility==='hidden',
  dessus:dessus,sim:+simT.toFixed(2),panneau:ui.panel||'',mode:mode,ouvert:isOpen(),camx:+cam.tx.toFixed(3),camz:+cam.tz.toFixed(3),vw:innerWidth,vh:innerHeight,file:modalQ.length,v:gameSpeed()}; })())"""
BILAN = """JSON.stringify((()=>{ const D=dailyCheck(), I=incS(); return {tuto:!!state.tuto,tg3:state.tg3||0,tg3p:state.tg3p,servis:state.served,coins:state.coins,en:state.en.v,rush:!!rush,rushJour:dayOf().rush||0,
  aide:D.c.help||0,gestes:D.c.gest||0,imprevus:I.ok,vuFeu:I.seen.fire||0,vuCaisse:I.seen.cash||0,intro2:I.intro2||0,inv:Object.values(state.inv||{}).reduce((a,b)=>a+b,0),conseils:Object.keys(state.tips||{}).sort().join(','),
  jour:dayOf().n,h:+gameHour().toFixed(2),gel:TG.gel,solo:TG.solo,inc:TG.inc,on:TG.on,panneau:ui.panel||'',file:modalQ.length,incs:incs.length,niveau:state.level,vitesse:gameSpeed()}; })())"""
# ce qui arrête le tutoriel, et chaque client qu'il fait venir : gardé dans la page (version de test seulement)
TRACE = """(()=>{ if(window.__tg) return 1; window.__tg=[]; const f=tgFin; tgFin=function(p){ if(TG.on) window.__tg.push(['fin',p?'passé':'fini','étape '+TG.i,state.tuto?'déjà marqué fait':'',TG.el&&TG.el.isConnected?'':'bulle retirée',(new Error()).stack.split('\\n').slice(2,6).map(s=>(s.trim().split(' ')[1]||'?').slice(0,24)).join(' < ')]); return f.apply(this,arguments); };
 const g=tgClient; tgClient=function(n){ const c=g.apply(this,arguments); window.__tg.push(['client',n,c?'arrivé':'PAS ARRIVÉ',custs.length,isOpen()?'ouvert':'fermé']); return c; }; return 1; })()"""
SONDE = """JSON.stringify((()=>{ const el=document.getElementById('tut'); return {bulle:!!el,classe:el?el.className:'',on:TG.on,i:TG.i,tuto:!!state.tuto,tg3:state.tg3||0,tutS:!!tutS,ancien:!!(tutS&&!tutS.tg),ouvert:isOpen(),clients:custs.map(c=>c.st+(c.tg?'*':'')).join(','),trace:window.__tg||null}; })())"""
JOURNAL = []
# des boutons de l'interface qu'Odette ne montre pas : ils ne doivent pas répondre pendant une étape dans la salle
BOUTONS = ('#bottom [data-open="menu"]', '#bEdit', '#bMore', '#sSpd', '#pSet', '#pWatch', '#sJour', '#goal', '#sTous', '#sRush')
CENTRE = "q=>{ const e=document.querySelector(q), r=e&&e.getBoundingClientRect(); return r&&r.width?[r.left+r.width/2,r.top+r.height/2]:null; }"


# TUTO_TAILLE=690x800 : rejouer le test sur un autre écran (un téléphone pliant ouvert, une tablette) ; TUTO_CAPTURES=dossier : une
# image de chaque étape, pour relire la mise en page d'un coup d'œil
TAILLE = tuple(int(x) for x in os.environ.get('TUTO_TAILLE', '412x880').split('x'))
CAPTURES = os.environ.get('TUTO_CAPTURES')
# TUTO_IPS=3 : le jeu ne dessine plus que trois images par seconde, comme sur la machine de GitHub (pas de carte graphique).
# Sous dix images par seconde, le temps du jeu avance moins vite que l'horloge : c'est ce qui faisait sauter des étapes au tutoriel.
IPS = float(os.environ.get('TUTO_IPS', '0'))


async def nouvelle_partie(p, langue='fr', taille=None):
    """Une nouvelle partie jusqu'à la première bulle du tutoriel : prologue passé, première scène jouée."""
    taille = taille or TAILLE
    b = await navigateur(p)
    pg = await b.new_page(viewport={'width': taille[0], 'height': taille[1]})
    # TUTO_FETES=1 : la partie se joue à la date du jour (Noël, une fête en cours) au lieu d'une date sans fête
    fete = '' if os.environ.get('TUTO_FETES') else "localStorage.setItem('bv_fete','%s'); " % DATE_CALME
    await pg.add_init_script(UNE_FOIS + "localStorage.clear(); " + fete + "localStorage.setItem('bv_ovni_off','1'); localStorage.setItem('bv_lite','1'); localStorage.setItem('bv_lang','%s'); }" % langue)
    R.suivre(pg, langue)
    if IPS > 0:
        await pg.add_init_script("(()=>{ const raf=window.requestAnimationFrame.bind(window), pas=%d; window.requestAnimationFrame=cb=>setTimeout(()=>raf(cb),pas); window.cancelAnimationFrame=id=>clearTimeout(id); })();" % max(0, round(1000 / IPS - 16)))
    JOURNAL.clear()
    pg.on('console', lambda m: JOURNAL.append(m.text[:260]) if m.type in ('warning', 'error') and not any(x in m.text for x in BRUIT) else None)
    await charger(pg, jeu_debug(), 2000)
    await pg.click('#prSkip'); await pg.wait_for_timeout(3300)
    vu = 0
    for _ in range(90):
        st = await pg.evaluate("(()=>{ const s=document.querySelector('#sc'); if(!s||!/\\bin\\b/.test(s.className)) return 'off'; if(document.querySelector('.scMe input')) return 'me'; if(document.querySelector('.scCh [data-c]')) return 'ask'; return 'line'; })()")
        if st == 'off':
            if vu: break
            await pg.wait_for_timeout(500); continue
        vu += 1
        if st == 'me':
            await pg.fill('.scMe input', 'Sam'); await pg.click('[data-g=f]')
        elif st == 'ask':
            await pg.click('.scCh [data-c="1"]')
        else:
            await pg.mouse.click(taille[0] // 2, 300)
        await pg.wait_for_timeout(300)
    await pg.wait_for_selector('#tut', timeout=40000)
    await DD(pg)(TRACE)
    await pg.wait_for_timeout(600)
    return b, pg, DD(pg)


async def pourquoi(D, J):
    """De quoi comprendre un tutoriel qui n'est plus là : son état, ce qui l'a arrêté, les dernières bulles vues, le journal de la page."""
    try:
        d = json.loads(await D(SONDE))
    except Exception as ex:
        d = {'sonde': str(ex)[:80]}
    return json.dumps({'etat': d, 'bulles': [x[0][1][:28] for x in J.etapes[-5:]], 'journal': JOURNAL[:4]}, ensure_ascii=False)


class Joueur:
    """Suit le tutoriel : touche « Suivant », ou ce qu'Odette entoure. Note ce qu'il voit en route."""

    def __init__(self, pg, D, rush='lance'):
        self.pg, self.D, self.rush = pg, D, rush
        self.etapes = []; self.cadres = []; self.temps = []; self.vides = []; self.parts = []; self.couverts = []

    async def etat(self):
        return json.loads(await self.D(ETAT))

    async def pas(self, e=None):
        """Une étape de plus, à partir de l'état que l'appelant vient de lire (sinon on le lit). Rend l'état vu (ou None quand le
        tutoriel est fini). Agir sur l'état déjà lu compte : entre deux lectures, une étape « à regarder » peut laisser la place à
        une étape « à faire », et le joueur la ferait avant que l'appelant l'ait vue (une fois sur quatre pour « accueillir »)."""
        pg = self.pg
        if await pg.evaluate("!!document.querySelector('.imC')"):      # la carte de conseil (v0.99.64) : on propose le bon plat
            await pg.click('.imC [data-ok="1"], .imC [data-i]:not([data-ok])'); self.conseils = getattr(self, 'conseils', 0) + 1; await pg.wait_for_timeout(300); e = None
        if e is None:
            e = await self.etat()
        if not e['tut']:
            return None
        cle = (e['i'], e['texte'])
        if not self.etapes or self.etapes[-1][0] != cle:
            self.etapes.append((cle, e['part'], time.time()))
            if e['part'] not in self.parts: self.parts.append(e['part'])
            if os.environ.get('TUTO_SUIVI'):      # pour suivre une partie en direct : TUTO_SUIVI=1 python3 tests/t_tuto3.py
                print('   %s | %s%s' % (e['part'], e['texte'][:70], ' {%s}' % e['em'] if e['em'] else ''), flush=True)
            if CAPTURES:
                os.makedirs(CAPTURES, exist_ok=True)
                await pg.wait_for_timeout(460)      # le cadre et la vue ont fini de glisser
                await pg.screenshot(path=os.path.join(CAPTURES, '%02d.jpg' % len(self.etapes)), type='jpeg', quality=62)
        if e['cache']:
            await pg.wait_for_timeout(300); return e
        if e['suivant'] and e['libre'] and e['ou']:      # « fais glisser la vue » : un vrai glissement
            await pg.mouse.move(e['vw'] * .5, e['vh'] * .46); await pg.mouse.down(); await pg.mouse.move(e['vw'] * .34, e['vh'] * .56, steps=10); await pg.mouse.up(); await pg.wait_for_timeout(500); return e
        if e['suivant'] and not (e['ou'] and e['act'] and self.rush == 'lance'):
            await pg.click('#tut .tuNext'); await pg.wait_for_timeout(280); return e
        if e['act']:
            await pg.wait_for_timeout(420)      # le cadre glisse jusqu'à sa place
            e2 = await self.etat()
            if not e2['tut'] or (e2['i'], e2['texte']) != cle:
                return e2
            t = e2['trou']
            if not t:
                self.vides.append(cle[1][:40]); await pg.wait_for_timeout(400); return e2
            # le cadre : dans l'écran, et pas sous la bulle
            cx, cy = t['l'] + t['w'] / 2, t['t'] + t['h'] / 2
            dans = 0 <= cx <= e2['vw'] and 0 <= cy <= e2['vh']
            bu = e2['bulle']; sous = bu['l'] <= cx <= bu['r'] and bu['t'] <= cy <= bu['b']
            self.cadres.append((cle[1][:36], dans, sous))
            if e2['gel']:      # le temps du jeu ne bouge pas pendant une étape à faire
                await pg.wait_for_timeout(350); e3 = await self.etat()
                if e3['tut'] and (e3['i'], e3['texte']) == cle:
                    self.temps.append((cle[1][:36], round(e3['sim'] - e2['sim'], 2)))
                    if e3['trou']:      # le cadre suit ce qu'il entoure (la vue glisse encore, sur une machine lente) : on touche là où il est maintenant
                        t = e3['trou']; cx, cy = t['l'] + t['w'] / 2, t['t'] + t['h'] / 2
                        if e3.get('dessus'): self.couverts.append((cle[1][:36], e3['dessus'], round(cx), round(cy)))
            await pg.mouse.click(cx, cy); await pg.wait_for_timeout(420); return e2
        await pg.wait_for_timeout(300)
        return e

    async def jusqua(self, cond, limite=420):
        """Avance jusqu'à ce que cond(état) soit vrai (ou la fin du tutoriel)."""
        t0 = time.time()
        while time.time() - t0 < limite:
            e = await self.etat()
            if not e['tut'] or cond(e):
                return e
            await self.pas(e)
        return await self.etat()


async def partie_complete(p):
    b, pg, D = await nouvelle_partie(p, taille=None if os.environ.get('TUTO_TAILLE') else (360, 840))
    J = Joueur(pg, D)
    e = await J.etat()
    R.ok('nouvelle partie : le tutoriel des trois clients commence', e['tut'] and e['part'].startswith('Client 1') and e['suivant'] and e['gel'], e.get('part') if e['tut'] else await pourquoi(D, J))
    b0 = json.loads(await D(BILAN))
    # ---- l'étape « Ouvrir » : les autres boutons de l'interface sont retenus, la salle reste touchable ----
    e = await J.jusqua(lambda e: e['act'])
    R.ok('étape « Ouvrir » : à faire soi-même, bistrot fermé', e['act'] and not e['ouvert'] and 'ouvr' in e['texte'].lower(), e['texte'][:60])
    for q in BOUTONS:
        c = await pg.evaluate(CENTRE, q)
        if c: await pg.mouse.click(c[0], c[1]); await pg.wait_for_timeout(250)
    e1 = await J.etat()
    R.ok('toucher un autre bouton n’ouvre rien : ni menu, ni déco, ni réglages, ni mode Regarder, et la vitesse ne change pas', e1['panneau'] == '' and e1['mode'] == 'play' and not e1['ouvert'] and e1['v'] == 1 and e1['i'] == e['i'] and not await D("watch.on||!!rush||mgOn!==null"), e1)
    await pg.mouse.move(e['vw'] * .5, e['vh'] * .36); await pg.mouse.down(); await pg.mouse.move(e['vw'] * .34, e['vh'] * .42, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
    e2 = await J.etat()
    R.ok('la salle, elle, reste touchable : on peut faire glisser la vue', e2['i'] == e['i'] and abs(e2['camx'] - e['camx']) + abs(e2['camz'] - e['camz']) > .3, (e['camx'], e['camz'], e2['camx'], e2['camz']))
    # ce qu'un toucher dans la salle ne doit pas déclencher pendant le tutoriel : une fenêtre (le vaisselier d'Odette), la visite du Belmont
    await D("(()=>{ try{ openPanel('souvenirs'); }catch(e){} try{ enterVisit(); }catch(e){} try{ enterEdit('Tables'); }catch(e){} return 1; })()"); await pg.wait_for_timeout(250)
    e3 = await J.etat()
    R.ok('… sans ouvrir de fenêtre, entrer en déco ni partir en visite', e3['panneau'] == '' and e3['mode'] == 'play' and not await D("visit.on"), (e3['panneau'], e3['mode']))
    # ---- le premier client, à la main ----
    e = await J.jusqua(lambda e: e['part'].startswith('Client 1') and e['act'] and 'accueillir' in e['texte'])
    R.ok('premier client : il attend qu’on l’accueille (l’équipe laisse faire)', e['tut'] and 'accueillir' in e['texte'] and e['gel'], e.get('texte', '')[:60])
    # « Touche le client » : les menus ne répondent pas pendant une étape à faire dans la salle
    for q in BOUTONS:
        c = await pg.evaluate(CENTRE, q)
        if c: await pg.mouse.click(c[0], c[1]); await pg.wait_for_timeout(200)
    e1 = await J.etat()
    R.ok('pendant « Touche le client », les boutons de l’interface ne répondent pas', e1['tut'] and e1['panneau'] == '' and e1['mode'] == 'play' and e1['v'] == 1 and e1['i'] == e['i'] and e1['ouvert'] and not await D("watch.on||!!rush||mgOn!==null"), e1)
    # le bistrot ne se ferme pas pendant le tutoriel (deux secondes d'appui sur le panneau de la porte)
    await D("(()=>{ toggleOpen(); return 1; })()")
    R.ok('… et on ne ferme pas le bistrot pendant le tutoriel', await D("isOpen()"))
    # Odette parle des pièces (« Suivant ») : la pièce du pourboire est déjà là, et on peut la ramasser sans attendre qu'elle la montre
    e = await J.jusqua(lambda e: 'premières pièces' in e['texte'] or e['part'].startswith('Client 2'))
    piece = await D("(()=>{ const m=TG.x.tip, el=m&&moms.includes(m)?document.querySelector('#momov .mom[data-id=\"'+m.id+'\"]'):null, r=el&&el.getBoundingClientRect(); return r&&r.width?JSON.stringify([r.left+r.width/2,r.top+r.height/2,m.id]):''; })()")
    if piece and 'premières pièces' in e['texte']:
        px, py, pid = json.loads(piece)
        await pg.mouse.click(px, py); await pg.wait_for_timeout(500)
        e1 = await J.etat()
        R.ok('pendant qu’Odette montre autre chose, la salle répond : la pièce du pourboire se ramasse', e1['tut'] and e1['i'] == e['i'] and not await D("moms.some(m=>m.id===%d)" % pid), (e['i'], e1.get('i')))
        e = await J.jusqua(lambda e: e['part'].startswith('Client 2') or 'Il s’en va' in e['texte'] or 'table est sale' in e['texte'])
        R.ok('… et Odette ne redemande pas de toucher une pièce déjà ramassée', not any('Un pourboire' in x[0][1] for x in J.etapes), [x[0][1][:30] for x in J.etapes[-4:]])
    else:
        R.ok('pendant qu’Odette montre autre chose, la salle répond : la pièce du pourboire se ramasse', False, (piece, e.get('texte', '')[:40]))
    e = await J.jusqua(lambda e: e['part'].startswith('Client 2'))
    b1 = json.loads(await D(BILAN))
    R.ok('premier client servi à la main : accueil, commande, plat, addition, pourboire, table, papier', b1['servis'] == b0['servis'] + 1 and b1['aide'] - b0['aide'] >= 5 and b1['gestes'] - b0['gestes'] >= 1 and b1['coins'] > b0['coins'], (b0, b1))
    R.ok('les coups de main sont offerts (énergie intacte)', b1['en'] == b0['en'], (b0['en'], b1['en']))
    # ---- le deuxième client : quitter le jeu au milieu, puis revenir ----
    e = await J.jusqua(lambda e: e['part'].startswith('Client 2') and e['vu'] and e['v'] == 2)
    R.ok('deuxième client : l’équipe travaille, le joueur regarde (vitesse ×2 choisie)', e['tut'] and e['vu'] and e['v'] == 2 and not e['gel'], e)
    await D("(()=>{ save(); return 1; })()")
    await pg.reload(); await pg.wait_for_function(PRET, timeout=150000)
    D = DD(pg); J.D = D
    await pg.wait_for_selector('#tut', timeout=40000); await pg.wait_for_timeout(700)
    e = await J.etat(); br = json.loads(await D(BILAN))
    autres = await D("custs.filter(c=>!c.tg&&c.st!=='pass'&&c.st!=='leave').length")
    R.ok('jeu quitté puis rouvert : le tutoriel reprend au début du deuxième client', e['tut'] and e['part'].startswith('Client 2 · 1/') and e['ouvert'], e.get('part'))
    R.ok('… dans une salle vide (pas d’autres clients que ceux du tutoriel)', autres == 0 and br['servis'] == b1['servis'], (autres, br['servis']))
    e = await J.jusqua(lambda e: e['part'].startswith('Client 3'))
    b2 = json.loads(await D(BILAN))
    # une fenêtre voudrait s'ouvrir (un niveau gagné, par exemple) : elle attend la fin du tutoriel
    await D("(()=>{ queueModal(()=>({title:'Fenêtre de test',html:'<p class=\"center\"><button class=\"b\" data-a=\"close\">Fermer</button></p>'})); return 1; })()")
    await pg.wait_for_timeout(500)
    e2 = await J.etat()
    R.ok('une fenêtre en attente ne s’ouvre pas pendant le tutoriel', e2['file'] >= 1 and e2['panneau'] == '', (e2['file'], e2['panneau']))
    R.ok('deuxième client : la bulle de cuisson et le client impatient ont été touchés', b2['gestes'] - br['gestes'] >= 2, (br['gestes'], b2['gestes']))
    # ---- le troisième client : un imprévu, la caisse, un ingrédient ----
    e = await J.jusqua(lambda e: e['part'].startswith('Le tour') or 'flamme' in e['texte'])
    if 'flamme' in e.get('texte', ''):      # la flamme : la vue se recadre pour qu'elle ne soit pas sous une colonne de boutons, et Odette l'entoure
        t = None
        for _ in range(16):
            await pg.wait_for_timeout(250)
            e = await J.etat(); t = e.get('trou')
            if t or 'flamme' not in e.get('texte', ''): break
        fl = json.loads(await D("JSON.stringify((()=>{ const I=TG.x.feu, b=I&&document.querySelector('#incov .inc[data-id=\"'+I.id+'\"]'), a=I&&document.querySelector('#incov .incA[data-go=\"'+I.id+'\"]'); return {bulle:!!(b&&tgEl(b)),fleche:!!(a&&tgEl(a))}; })())"))
        R.ok('la flamme du troisième client : Odette l’entoure (la bulle elle-même, pas une flèche vers un bouton), dans l’écran', bool(t) and fl['bulle'] and not fl['fleche'] and 0 <= t['l'] and t['l'] + t['w'] <= e['vw'] + 8, (t, fl, e.get('vw')))
        if CAPTURES: await pg.screenshot(path=os.path.join(CAPTURES, 'flamme.jpg'), type='jpeg', quality=70)
    e = await J.jusqua(lambda e: e['part'].startswith('Le tour'))
    b3 = json.loads(await D(BILAN))
    R.ok('troisième client : la flamme est éteinte', b3['imprevus'] == b2['imprevus'] + 1, (b2['imprevus'], b3['imprevus']))
    R.ok('… encaissé par le joueur, et un ingrédient ramassé dans la rue', b3['servis'] >= b0['servis'] + 2 and b3['inv'] >= b2['inv'] + 1, (b3['servis'], b2['inv'], b3['inv']))
    R.ok('la caisse et les imprévus seront présentés comme d’habitude aux jours 2 et 3', not b3['vuFeu'] and not b3['vuCaisse'] and not b3['intro2'], b3)
    # ---- le tour du propriétaire ----
    R.ok('le premier client a été conseillé par le joueur, et les trois accueillis à la porte', getattr(J, 'conseils', 0) == 1 and sum('accueillir' in x[0][1] for x in J.etapes) >= 3, (getattr(J, 'conseils', 0), sum('accueillir' in x[0][1] for x in J.etapes)))
    e = await J.jusqua(lambda e: e['panneau'] == 'today')
    R.ok('toucher l’objectif ouvre « Aujourd’hui »', e.get('panneau') == 'today', e.get('panneau'))
    e = await J.jusqua(lambda e: e['act'] and e['panneau'] == 'today')
    await J.pas(e); await pg.wait_for_timeout(300)
    e = await J.etat()
    R.ok('la croix ferme la fenêtre', e['tut'] and e['panneau'] == '', e.get('panneau'))
    vus = set()
    t0 = time.time()
    while time.time() - t0 < 240:
        e = await J.etat()
        if not e['tut'] or e['fin']: break
        if e['panneau']: vus.add(e['panneau'])
        if e['mode'] == 'edit': vus.add('déco')
        await J.pas(e)
    R.ok('la carte, l’équipe et la déco ont été ouvertes par le joueur', {'menu', 'staff', 'déco'} <= vus, sorted(vus))
    e = await J.etat(); bf0 = json.loads(await D(BILAN))
    R.ok('dernière bulle : le coup de feu offert est lancé (énergie rendue, pas compté dans les trois du jour)', e['tut'] and e['fin'] and bf0['rush'] and bf0['en'] == b0['en'] and bf0['rushJour'] == 0, bf0)
    await pg.screenshot(path=os.path.join(SORTIE, 'tuto3_fin.png'))
    await pg.click('#tut .tuNext'); await pg.wait_for_timeout(3200)
    bf = json.loads(await D(BILAN))
    R.ok('fin : tutoriel fait, 50 pièces offertes, plus rien de bloqué', bf['tuto'] and bf['tg3'] == 1 and bf['coins'] >= bf0['coins'] + 50 and not bf['on'] and not bf['gel'] and not bf['solo'] and not bf['inc'] and bf['incs'] == 0 and bf.get('tg3p') is None, bf)
    R.ok('ce que le tutoriel a montré ne revient pas en conseil', all(k in bf['conseils'].split(',') for k in ('coins', 'spd', 'rush', 'en', 'menu', 'staff', 'deco')) and 'cam' not in bf['conseils'].split(','), bf['conseils'])
    # ce que le joueur a vu en route
    ordre = []
    for x in J.parts:
        n = x.split(' · ')[0]
        if n not in ordre: ordre.append(n)
    R.ok('les quatre parties ont défilé dans l’ordre', ordre == ['Client 1', 'Client 2', 'Client 3', 'Le tour'], ordre)
    mal = [c for c in J.cadres if not c[1] or c[2]]
    R.ok('chaque cadre à toucher est à l’écran, jamais sous la bulle d’Odette (%d étapes à faire)' % len(J.cadres), len(J.cadres) >= 18 and not mal, mal[:4])
    bouge = [t for t in J.temps if abs(t[1]) > .02]
    R.ok('le temps du jeu s’arrête pendant une étape à faire (%d relevés)' % len(J.temps), len(J.temps) >= 12 and not bouge, bouge[:4])
    R.ok('aucune étape à faire sans rien à toucher', len(J.vides) <= 2, J.vides[:5])
    seuls = sorted(set(J.couverts))      # un même cadre touché plusieurs fois ne compte qu'une fois
    R.ok('ce qu’il faut toucher n’est jamais sous un bouton ou une zone vide de l’interface', not seuls, seuls[:4])
    # le coup de feu fini, la fenêtre retenue s'ouvre
    await D("(()=>{ if(rush){ rush.t=.2; } return 1; })()"); await pg.wait_for_timeout(4200)
    titres = []
    for _ in range(7):
        t = await pg.evaluate("(()=>{ const m=document.querySelector('#modal'); return m&&!m.classList.contains('hide')?(document.querySelector('#modal .mh')||{}).textContent||'?':''; })()")
        if t: titres.append(t)
        if 'Fenêtre de test' in t: break
        if t: await D("closeModal()")
        await pg.wait_for_timeout(900)
    R.ok('après le tutoriel (et le coup de feu), la fenêtre retenue s’ouvre', any('Fenêtre de test' in t for t in titres), titres)
    await b.close()


async def passer(p):
    b, pg, D = await nouvelle_partie(p, taille=(360, 640))
    J = Joueur(pg, D)
    e = await J.jusqua(lambda e: e['act'] and 'accueillir' in e['texte'], limite=90)
    la = e['tut'] and e.get('act') and 'accueillir' in e.get('texte', '')
    R.ok('petit écran (360×640) : le client à accueillir est entouré, dans l’écran', la, e.get('texte', '')[:50] if la else await pourquoi(D, J))
    if not la:
        await b.close(); return
    t = None
    for _ in range(12):      # le cadre glisse jusqu'au client (et la vue aussi, s'il est sous une barre) : on lui laisse 3 secondes
        await pg.wait_for_timeout(250)
        e = await J.etat(); t = e.get('trou')
        if t: break
    R.ok('… et la bulle d’Odette ne le cache pas', bool(t) and not (e['bulle']['t'] <= t['t'] + t['h'] / 2 <= e['bulle']['b']) and 0 <= t['t'] and t['t'] + t['h'] <= e['vh'] + 8, (t, e.get('bulle')) if t else await pourquoi(D, J))
    if not t:
        await b.close(); return
    # un cadre qui ne répond pas (ici, les touchers de la salle sont coupés exprès) : au bout de huit essais, Odette passe à la suite
    await D("(()=>{ window.__tap=tap; tap=function(){}; return 1; })()")
    cx, cy = t['l'] + t['w'] / 2, t['t'] + t['h'] / 2
    for _ in range(9):
        await pg.mouse.click(cx, cy); await pg.wait_for_timeout(140)
    for _ in range(40):      # (une machine lente met du temps à recevoir neuf touchers : jusqu'à dix secondes pour passer à la suite)
        await pg.wait_for_timeout(250); e0 = await J.etat(); solo = await D("TG.solo")
        if not e0['tut'] or e0['i'] != e['i']:
            break
    R.ok('un cadre qui ne répond pas : après huit touchers, Odette passe à la suite et l’équipe reprend la main', e0['tut'] and e0['i'] != e['i'] and not solo, (e['i'], e0.get('i'), solo) if e0['tut'] else await pourquoi(D, J))
    if not e0['tut']:
        await b.close(); return
    await D("(()=>{ tap=window.__tap; return 1; })()")
    await pg.click('#tut .tuSkip'); await pg.wait_for_timeout(300)
    e1 = await J.etat()
    R.ok('« Passer le tutoriel » demande confirmation', e1['tut'] and await pg.evaluate("document.querySelector('#tut .tuSkip').textContent.includes('encore')"), e1.get('part'))
    await pg.click('#tut .tuSkip'); await pg.wait_for_timeout(900)
    bf = json.loads(await D(BILAN))
    R.ok('second toucher : tutoriel passé, rien ne reste bloqué', bf['tuto'] and bf['tg3'] == 2 and not bf['on'] and not bf['gel'] and not bf['solo'] and 'all' in bf['conseils'], bf)
    # le service continue tout seul : le client du tutoriel est servi par l'équipe
    r = json.loads(await D("JSON.stringify((()=>{ const s0=state.served; let g=0; while(g++<3000&&state.served===s0){ update(.1); const h=custs.find(c=>c.st==='host'); if(h) goSeat(h); if(ui.panel){ modalQ.length=0; closeModal(); } } return {servis:state.served-s0,pas:g}; })())"))
    R.ok('après avoir passé : l’équipe sert le client que le joueur accueille', r['servis'] >= 1, r)
    await b.close()


async def anglais(p):
    b, pg, D = await nouvelle_partie(p, langue='en')
    J = Joueur(pg, D)
    e = await J.etat()
    R.ok('en anglais : la première bulle et le compteur sont traduits', e['tut'] and e['part'].startswith('Customer 1 · 1/') and 'Welcome' in e['texte'], (e.get('part'), e.get('texte', '')[:50]) if e['tut'] else await pourquoi(D, J))
    e = await J.jusqua(lambda e: e['act'] and e['gel'] and e['ouvert'], limite=90)
    R.ok('… et les étapes suivantes aussi', e['tut'] and 'Tap' in e.get('em', '') and 'Touche' not in e.get('texte', ''), (e.get('texte', '')[:60], e.get('em')) if e['tut'] else await pourquoi(D, J))
    await b.close()


async def main():
    seules = [a for a in sys.argv[1:] if not a.startswith('-')]      # python3 tests/t_tuto3.py passer : cette session seulement
    async with async_playwright() as p:
        for session in (partie_complete, passer, anglais):
            if seules and session.__name__ not in seules:
                continue
            for _ in range(int(os.environ.get('TUTO_FOIS', '1'))):      # TUTO_FOIS=5 : la session rejouée cinq fois de suite
                try:
                    await session(p)
                except Exception:      # les vérifications déjà faites restent affichées, avec l'endroit où la session s'est arrêtée
                    R.ok('la session « %s » va jusqu’au bout' % session.__name__, False, ' | '.join(l.strip() for l in traceback.format_exc().splitlines()[-4:])[:290])
    R.fin()

asyncio.run(main())
