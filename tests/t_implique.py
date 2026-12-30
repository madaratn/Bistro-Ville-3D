# Le joueur d'abord (v0.99.64, src/implique.js) : prologue en trois pages tournées par un geste, accueil à la porte, pause quand
# personne ne joue, conseil d'un plat, première échéance de M. Pinson, relais du serveur. Et une ancienne partie ne change pas.
# python3 tests/t_implique.py en : la même partie dans une autre langue.
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from commun import SORTIE, DATE_CALME, UNE_FOIS, PASSER, Resultats, navigateur, jeu_debug, charger, init_partie, partie, D as DD

R = Resultats('le joueur est impliqué dès le premier toucher')
LG = sys.argv[1] if len(sys.argv) > 1 else 'fr'
# joue jusqu'à ce qu'un client attende à la porte
PORTE = "(()=>{ let i=0; while(i++<4000&&!imGel&&!custs.some(c=>c.st==='host')) update(.1); return custs.some(c=>c.st==='host'); })()"


async def nouvelle(p, w, h):
    b = await navigateur(p); pg = await b.new_page(viewport={'width': w, 'height': h})
    await pg.add_init_script(UNE_FOIS + "localStorage.clear(); localStorage.setItem('bv_lite','1'); localStorage.setItem('bv_ovni_off','1'); localStorage.setItem('bv_lang','%s'); localStorage.setItem('bv_fete','%s'); }" % (LG, DATE_CALME))
    R.suivre(pg, '%d' % w); D = DD(pg); await charger(pg, jeu_debug(), 2000)
    return b, pg, D


async def neuve(p, w, h):
    b, pg, D = await nouvelle(p, w, h); T = '%d×%d : ' % (w, h)
    photo = lambda n: pg.screenshot(path=os.path.join(SORTIE, 'implique_%s_%d_%s.jpg' % (LG, w, n)), type='jpeg', quality=70)
    pages = await pg.evaluate("document.querySelectorAll('#prolog .inBars i').length")
    R.ok(T + 'le prologue tient en trois pages', pages == 3, pages)
    await pg.mouse.click(w / 2, h * .12); await pg.wait_for_timeout(900)      # avant : « Passer » couvrait tout l'écran, ce toucher sautait le prologue
    R.ok(T + 'toucher à côté ne saute pas le prologue', await pg.evaluate("!!document.querySelector('#prolog:not(.out) .imAvis')"))
    await photo('avis'); await pg.click('.imAvis'); await pg.wait_for_timeout(250); await photo('dechire')
    await pg.wait_for_timeout(1200)
    R.ok(T + 'l’avis se déchire et l’histoire avance', await pg.evaluate("!document.querySelector('.imAvis')&&!!document.querySelector('.inDebt')"))
    await photo('acte'); await pg.click('#prNext'); await pg.wait_for_timeout(1300); await photo('but')
    await pg.click('#prNext'); await pg.wait_for_function("!document.querySelector('#prolog')", timeout=20000)
    await D("state.tuto=false; debutFresh(); state.tuto=true; { const t=document.querySelector('#tut'); if(t) t.remove(); } try{ tgFin(true); }catch(e){} tutS=null; state.tips={all:1}; state.me={n:'Sam',g:'f'}; state.story=state.story||{v:2,ch:0,step:0,base:{},pages:0,started:1}; state.story.seen=0; " + PASSER)
    await D("setOpen(true); startRush=function(){}; imQT=9999; 1")
    # l'accueil
    ok = await D(PORTE); await pg.wait_for_timeout(700); await photo('porte')
    s = json.loads(await D("(()=>{ const c=custs.find(c=>c.st==='host'); for(let i=0;i<80;i++) update(.1); return JSON.stringify({st:c.st,t:c.imT,en:state.en.v}); })()"))
    R.ok(T + 'à la porte, le serveur laisse le joueur accueillir', ok and s['st'] == 'host' and s['t'] > 6, s)
    r = json.loads(await D("(()=>{ const c=custs.find(c=>c.st==='host'), q=toScreen(c.fx+.5,.55,c.fy+.5), e=state.en.v; tap(q[0],q[1]); return JSON.stringify({st:c.st,en:state.en.v-e}); })()"))
    R.ok(T + 'un toucher l’accueille, sans coûter d’énergie', r['st'] != 'host' and r['en'] == 0, r)
    # personne ne joue
    r = json.loads(await D("(()=>{ const s0=dayOf().lost||0; let i=0; while(!imGel&&i++<6000) update(.1); const t=simT; for(let k=0;k<50;k++) update(.1); return JSON.stringify({perdus:(dayOf().lost||0)-s0,pause:imGel,fige:simT===t,s:i/10}); })()"))
    await pg.wait_for_timeout(400); await photo('pause')
    R.ok(T + 'sans personne à la porte, les clients repartent puis le jeu se met en pause', r['perdus'] >= 2 and r['pause'] and r['fige'], r)
    await pg.click('.imC [data-i]'); R.ok(T + '« Je suis là ! » relance le jeu', not await D("imGel"))
    # le conseil
    for bon in (1, 0):
        c = await D("""(()=>{ let i=0; while(i++<9000){ update(.1); if(imGel){ document.querySelector('.imC [data-i]').click(); } const h=custs.find(c=>c.st==='host'); if(h) for(const m of h.grp?h.grp.m:[h]) goSeat(m);
          const c=custs.find(c=>c.st==='order'&&!c.orderBy&&!c.grp&&c.table&&!c.imD); if(c){ c.imQ=18; window.__c=c; imTap(c); return true; } } return false; })()""")
        await pg.wait_for_timeout(450); await photo('conseil%d' % bon)
        t = await pg.evaluate("(()=>{ const b=document.querySelector('.imBox').getBoundingClientRect(), L=[...document.querySelectorAll('.imPl button')]; return {n:L.length,ok:L.filter(x=>x.dataset.ok==='1').length,dans:b.left>=0&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight}; })()")
        await pg.click('.imC [data-ok="%d"]' % bon)
        q = json.loads(await D("JSON.stringify({im:__c.imOk,st:__c.st,plat:!!__c.order&&__c.order.dish===__c.imD,sat:evSat(__c),bonus:evBonus(__c,DISHM[__c.imD])})"))
        R.ok(T + ('un bon conseil : client plus content et pourboire en plus' if bon else 'un mauvais conseil : client moins content, pas de pourboire en plus'),
             c and t == {'n': 2, 'ok': 1, 'dans': True} and q['plat'] and q['st'] == 'wait' and (q['sat'] >= 15 and q['bonus'] >= 5 if bon else q['sat'] <= -9 and q['bonus'] == 0), (t, q))
    # le but, et la visite de M. Pinson
    await D("goalDraw(true); openPanel('today'); 1"); await pg.wait_for_timeout(500); await photo('aujourdhui')
    R.ok(T + 'le but est à l’écran et en haut d’« Aujourd’hui »', await pg.evaluate("!!document.querySelector('#goal .imG')&&!!document.querySelector('#modal .imP')"))
    for sous, paye in ((120, False), (700, True)):
        r = json.loads(await D("(()=>{ closeModal(); modalQ.length=0; if(dayOf().night) setOpen(true); state.coins=%d; dayOf().inc={food:900}; dayOf().c0=0; const d=debtLeft(), l=loanDue(); dayEnd(); return JSON.stringify({ech:state.im.ech||0,dette:d-debtLeft()-l,file:modalQ.length}); })()" % (sous if not paye else 1500)))
        await pg.wait_for_timeout(600); await photo('pinson%d' % paye)
        v = await pg.evaluate("[!!document.querySelector('#modal .imWho'),!!document.querySelector('#modal .imTam')]")
        R.ok(T + ('500 pièces réunies : M. Pinson est payé, la dette baisse d’autant' if paye else 'pas assez : il repasse demain, rien n’est pris'),
             r['ech'] == (1 if paye else 0) and r['dette'] == (500 if paye else 0) and v == [True, paye] and r['file'] >= 1, (r, v))
        for _ in range(8):      # un niveau gagné peut passer entre les deux
            await D("closeModal(); 1")
            try: await pg.wait_for_function("()=>!document.querySelector('#modal').classList.contains('hide')", timeout=4000)      # la fenêtre suivante arrive d'elle-même : sur une machine lente, refermer trop tôt fermait le bilan à peine ouvert
            except Exception: pass
            if await pg.evaluate("!!document.querySelector('#modal .bilan')&&!document.querySelector('#modal').classList.contains('hide')"): break
        R.ok(T + '… puis le bilan du jour', await pg.evaluate("!!document.querySelector('#modal .bilan')"))
    # le relais
    await D("closeModal(); modalQ.length=0; setOpen(true); state.story.ch=1; state.story.seen=1; 1")
    r = json.loads(await D("(()=>{ let i=0; while(i++<50) update(.1); return JSON.stringify({acc:state.im.acc||0,acl:imAcc()}); })()")); await pg.wait_for_timeout(400); await photo('relais')
    R.ok(T + 'chapitre 1 terminé : le serveur accueille à son tour', r['acc'] == 1 and not r['acl'], r)
    await b.close()


async def ancienne(p):
    b = await navigateur(p); pg = await b.new_page(viewport={'width': 360, 'height': 840}); R.suivre(pg, 'ancienne')
    await pg.add_init_script(init_partie(partie())); D = DD(pg); await charger(pg, jeu_debug(), 1500); await D(PASSER)
    r = json.loads(await D("JSON.stringify({im:state.im||null,acc:!!imAcc(),but:imButHTML(),pq:imPourquoi()})"))
    R.ok('une ancienne partie ne change pas : ni accueil obligé, ni échéance', r == {'im': None, 'acc': False, 'but': '', 'pq': ''}, r)
    await b.close()


async def main():
    async with async_playwright() as p:
        await asyncio.gather(neuve(p, 360, 840), neuve(p, 690, 800), ancienne(p))
    R.fin()

asyncio.run(main())
