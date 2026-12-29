# Moins de clics (v0.99.32) : en difficulté normale, un geste encaisse toutes les tables qui attendent et l'équipe prend le relais
# quand le patron n'a pas le temps ; un geste par imprévu et par tâche de mise en place ; le plat du jour reste à l'ardoise ;
# la fenêtre de récompense défile toute seule ; boutons « Tout récupérer » (missions, potager, ingrédients d'exception, calendrier).
# En difficulté chef, les règles d'avant restent en place.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, dates_des_fetes, D as DD, charger

R = Resultats('moins de clics et « Tout récupérer »')
# le bistrot ouvert en plein service, sans fenêtre à l'écran ; puis du service en accéléré, sans que personne n'encaisse
PRET_SVC = """(()=>{ window.__midi=()=>{ const d0=dayOf(); if(d0.t>DAY_LEN*.6) d0.t=DAY_LEN*.3; };   // l'horloge reste en milieu de journée pendant les longues attentes du test
  modalQ.length=0; closeModal(); const d=dayOf(); if(d.night){ setOpen(true); } const P=dayOf().prep; if(P&&!P.opened){ for(const s of P.L) s.done=1; setOpen(true); } if(!isOpen()) setOpen(true); return isOpen(); })()"""
SERVICE = """(n=>{ for(let i=0;i<n;i++){ update(.05); __midi(); if(ui.panel){ modalQ.length=0; closeModal(); } } return 1; })"""
# jusqu'à ce que deux tablées au moins attendent le patron à la caisse
DEUX_ADDITIONS = """(()=>{ const T=()=>{ const s=new Set(); for(const c of custs) if(c.st==='bill'&&!c.dead&&c.cashT!==undefined&&!c.cashOff) s.add(c.grp||c); return s.size; };
  for(let i=0;i<24000&&T()<2;i++){ update(.05); __midi(); if(ui.panel){ modalQ.length=0; closeModal(); } for(const c of custs) if(c.st==='bill'&&c.cashT!==undefined) c.cashT=Math.max(c.cashT,6); for(const I of incs) I.t=I.T; }
  return T(); })()"""


# comme PASSER, mais on garde la vraie fenêtre de récompense : c'est elle qu'on vérifie
PASSER_R = PASSER.replace("rewardShow=function(){}; ", "")
assert PASSER_R != PASSER


async def page(b, extra='', passer=PASSER, **kw):
    pg = await b.new_page(viewport={'width': 390, 'height': 760})
    await pg.add_init_script(init_partie(partie(), extra, **kw))
    R.suivre(pg)
    D = DD(pg)
    await charger(pg, jeu_debug(), 1500)
    await D(passer)
    return pg, D


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg, D = await page(b, passer=PASSER_R)

        # 1) la fenêtre de récompense : le coffre s'ouvre seul, les lots défilent seuls, un toucher récupère le tout
        await D("(()=>{ rewardShow({title:'Essai',items:[{coin:1,n:'+10 pièces'},{en:1,n:'+3 énergie'},{xp:1,n:'+8 XP'}]}); return 1; })()")
        await pg.wait_for_function("()=>document.querySelector('#rw').classList.contains('fin')&&document.querySelectorAll('#rw .rwC').length===3", timeout=15000)
        R.ok('récompense : le coffre s’ouvre et les trois lots défilent sans toucher', True)
        await pg.wait_for_timeout(500)
        await pg.click('#rw')
        await pg.wait_for_timeout(300)
        R.ok('récompense : un seul toucher récupère le tout', await pg.evaluate("document.querySelector('#rw').className===''"))
        await D("(()=>{ rewardShow({chest:false,title:'Essai',items:[{coin:1,n:'+1'},{en:1,n:'+2'},{xp:1,n:'+3'},{coin:1,n:'+4'},{xp:1,n:'+5'}]}); return 1; })()")
        await pg.wait_for_function("()=>document.querySelectorAll('#rw .rwC').length>=1", timeout=10000)
        await pg.wait_for_timeout(330)
        await pg.click('#rw')
        n = await pg.evaluate("document.querySelectorAll('#rw .rwC').length")
        R.ok('récompense : un toucher pendant le défilé montre tous les lots', n == 5 and await pg.evaluate("document.querySelector('#rw').classList.contains('fin')"), n)
        await pg.wait_for_timeout(500); await pg.click('#rw'); await pg.wait_for_timeout(300)

        # 2) missions du jour : « Tout récupérer » prend les trois missions et le coffre, dans une seule fenêtre
        e = json.loads(await D("""JSON.stringify((()=>{ const D2=dailyCheck(); D2.chest=false; D2.m.forEach(m=>{ m.done=false; D2.c[MISSIONS[m.i].k]=MISSIONS[m.i].n; }); state.en={v:2,t:Date.now()}; openPanel('daily');
          return {n:toutMissionsN(), btn:(document.querySelector('#modal [data-a=claimall]')||{}).textContent||'', un:document.querySelectorAll('#modal [data-a=claim]:not([disabled])').length, c0:state.coins, du:D2.m.reduce((s,m)=>s+MISSIONS[m.i].r,0)}; })())"""))
        R.ok('missions : le bouton « Tout récupérer (4) » apparaît', e['n'] == 4 and 'Tout récupérer (4)' in e['btn'] and e['un'] == 3, e)
        await pg.click('#modal [data-a=claimall]')
        await pg.wait_for_function("()=>document.querySelector('#rw').classList.contains('fin')", timeout=20000)
        f = json.loads(await D("JSON.stringify({fait:dailyCheck().m.every(m=>m.done),coffre:dailyCheck().chest,gain:state.coins-%d,en:state.en.v,file:rwQ.length,cartes:[...document.querySelectorAll('#rw .rwC b')].map(b=>b.textContent),total:'+'+fmt(state.coins-%d)+' pièces',titre:document.querySelector('#rw .rwT b').textContent})" % (e['c0'], e['c0'])))
        bonus = f['gain'] - e['du']
        R.ok('missions : tout est pris d’un coup, coffre compris', f['fait'] and f['coffre'] and bonus >= 60 and f['en'] == 11, f)
        du = e['du'] + 60      # les trois missions du jour (elles changent d'une partie à l'autre) et le coffre
        # (comme pour le calendrier plus bas : un client qui paie pendant l'affichage ajoute quelques pièces au total du joueur)
        R.ok('missions : une seule fenêtre, avec le total des pièces', f['file'] == 0 and f['titre'] == 'Coffre du jour' and '+%d pièces' % du in f['cartes'] and du <= f['gain'] < du + 200 and '+9 énergie' in f['cartes'] and '+39 XP' in f['cartes'], f)
        await pg.wait_for_timeout(500); await pg.click('#rw'); await pg.wait_for_timeout(400)
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()")
        # … et pas de bouton quand il n'y a qu'une chose à prendre
        e = json.loads(await D("""JSON.stringify((()=>{ const D2=dailyCheck(); D2.chest=false; D2.m.forEach((m,i)=>{ m.done=false; D2.c[MISSIONS[m.i].k]=i?0:MISSIONS[m.i].n; }); openPanel('daily'); const r={n:toutMissionsN(),btn:!!document.querySelector('#modal [data-a=claimall]')}; closeModal(); return r; })())"""))
        R.ok('missions : pas de bouton pour une seule mission prête', e == {'n': 1, 'btn': False}, e)

        # 3) potager : « Tout récolter »
        e = json.loads(await D("""JSON.stringify((()=>{ const ks=Object.keys(ING).filter(k=>ING[k].g&&ING[k].g.u<=state.level).slice(0,3); while(state.garden.length<3) state.garden.push(null);
          ks.forEach((k,i)=>{ state.garden[i]={k,at:Date.now()-(ING[k].g.t+5)*1000}; }); const inv0=ks.map(k=>state.inv[k]||0); openPanel('garden','potager');
          return {ks,inv0,rend:ks.map(k=>ING[k].g.y),btn:(document.querySelector('#modal [data-a=harvestall]')||{}).textContent||'',un:document.querySelectorAll('#modal [data-a=harvest]').length}; })())"""))
        R.ok('potager : le bouton « Tout récolter (3) » apparaît', 'Tout récolter (3)' in e['btn'] and e['un'] == 3, e)
        await pg.click('#modal [data-a=harvestall]')
        await pg.wait_for_timeout(300)
        f = json.loads(await D("JSON.stringify({inv:%s.map(k=>state.inv[k]||0),vides:state.garden.slice(0,3).every(p=>!p),btn:!!document.querySelector('#modal [data-a=harvestall]'),toast:document.getElementById('toast').textContent})" % json.dumps(e['ks'])))
        R.ok('potager : les trois parcelles sont récoltées d’un geste', f['vides'] and not f['btn'] and all(f['inv'][i] == e['inv0'][i] + e['rend'][i] for i in range(3)) and '3 parcelles' in f['toast'], f)
        # (on attend que la fenêtre soit posée : le toucher simulé vise une position fixe)
        for _ in range(75):
            if not await pg.evaluate("document.querySelector('#modal').getAnimations({subtree:true}).some(a=>a.playState!=='finished'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity)"): break
            await pg.wait_for_timeout(200)
        # … et un toucher n'est pas perdu si la fenêtre se redessine entre l'appui et le relâchement (le potager se rafraîchit chaque seconde)
        e = json.loads(await D("""JSON.stringify((()=>{ const ks=Object.keys(ING).filter(k=>ING[k].g&&ING[k].g.u<=state.level).slice(0,2); ks.forEach((k,i)=>{ state.garden[i]={k,at:Date.now()-(ING[k].g.t+5)*1000}; }); renderPanel();
          const b=document.querySelector('#modal [data-a=harvestall]'), r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, o={bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true};
          b.dispatchEvent(new PointerEvent('pointerdown',o)); renderPanel();           // la fenêtre se redessine sous le doigt
          const neuf=document.querySelector('#modal [data-a=harvestall]'); document.querySelector('#mc').dispatchEvent(new PointerEvent('pointerup',o)); document.querySelector('#mc').dispatchEvent(new MouseEvent('click',o));
          return {remplace:neuf!==b&&!b.isConnected, tout_de_suite:state.garden.slice(0,2).every(p=>!p)}; })())"""))
        f = False
        for _ in range(25):
            await pg.wait_for_timeout(200)
            f = await D("state.garden.slice(0,2).every(p=>!p)")
            if f: break
        R.ok('un toucher n’est pas perdu quand la fenêtre se redessine sous le doigt', e['remplace'] and not e['tout_de_suite'] and f, (e, f))
        await D("(()=>{ closeModal(); return 1; })()")

        # 4) ingrédients d'exception : « Tout récupérer »
        e = json.loads(await D("""JSON.stringify((()=>{ const X=xq(); X.c={}; X.got={}; const Q=EXQ.slice(0,2); X.c[Q[0].c]=Q[0].n*2; X.c[Q[1].c]=Math.max(X.c[Q[1].c]||0,Q[1].n); const n=toutExcN(); const inv0=Q.map(q=>state.inv[q.k]||0); openPanel('exc');
          return {n,ks:Q.map(q=>q.k),inv0,btn:(document.querySelector('#modal [data-a=xclaimall]')||{}).textContent||''}; })())"""))
        R.ok('ingrédients d’exception : le bouton « Tout récupérer » apparaît', e['n'] >= 3 and ('Tout récupérer (%d)' % e['n']) in e['btn'], e)
        await pg.click('#modal [data-a=xclaimall]')
        await pg.wait_for_function("()=>document.querySelector('#rw').classList.contains('fin')", timeout=20000)
        f = json.loads(await D("JSON.stringify({inv:%s.map(k=>state.inv[k]||0),reste:toutExcN(),titre:document.querySelector('#rw .rwT b').textContent,cartes:document.querySelectorAll('#rw .rwC').length})" % json.dumps(e['ks'])))
        R.ok('ingrédients d’exception : tout est pris d’un geste', f['reste'] == 0 and sum(f['inv']) - sum(e['inv0']) == e['n'] and f['titre'] == 'Ingrédients d’exception' and f['cartes'] >= 3, f)
        await pg.wait_for_timeout(500); await pg.click('#rw'); await pg.wait_for_timeout(400)

        # 5) la caisse, difficulté normale : un geste encaisse toutes les tables qui attendent
        await D(PRET_SVC)
        n = await D(DEUX_ADDITIONS)
        e = json.loads(await D("""JSON.stringify((()=>{ const L=custs.filter(c=>c.st==='bill'&&!c.dead&&c.cashT!==undefined&&!c.cashOff), c0=state.coins, s0=state.day.served; incCashTap(L[0]);
          return {avant:L.length, reste:custs.filter(c=>c.st==='bill'&&!c.dead&&c.cashT!==undefined).length, gain:state.coins-c0, servis:state.day.served-s0}; })())"""))
        R.ok('caisse : un geste encaisse toutes les tablées qui attendent', n >= 2 and e['avant'] >= 2 and e['reste'] == 0 and e['servis'] >= e['avant'] and e['gain'] > 0, (n, e))
        # … et si le patron n'a pas le temps, l'équipe encaisse : personne ne part sans payer
        # (sans l'imprévu « resto basket », tiré au hasard : ce client-là s'enfuit exprès, et c'est au joueur de le rattraper)
        e = json.loads(await D("""JSON.stringify((()=>{ let c=null; for(let i=0;i<24000&&!c;i++){ update(.05); __midi(); if(ui.panel){ modalQ.length=0; closeModal(); } c=custs.find(k=>k.st==='bill'&&!k.dead&&k.cashT!==undefined&&!k.nb&&!k.dash); }
          if(!c) return {c:0}; const u0=incDay().unp||0, G=(c.grp?c.grp.m:[c]).filter(m=>!m.dead&&m.st==='bill'&&m.cashT!==undefined); G.forEach(m=>m.cashT=.01);
          const F=new Set(), fm=finishMeal; finishMeal=function(x){ F.add(x); return fm.apply(this,arguments); }; const dc=incDashCand; incDashCand=()=>[]; let k=0;
          try{ for(;k<1200&&G.some(m=>custs.includes(m)&&m.st==='bill');k++){ update(.05); __midi(); if(ui.panel){ modalQ.length=0; closeModal(); } for(const m of custs) if(m.st==='bill'&&!G.includes(m)&&m.cashT!==undefined) m.cashT=Math.max(m.cashT,6); } }finally{ finishMeal=fm; incDashCand=dc; }
          return {c:1, n:G.length, relais:G.every(m=>m.cashOff===1), s:+(k*.05).toFixed(1), servis:G.every(m=>F.has(m)), impayes:(incDay().unp||0)-u0, fache:G.some(m=>m.mood==='angry')}; })())"""))
        R.ok('caisse : le cercle vidé, l’équipe encaisse (personne ne part sans payer)', e.get('c') == 1 and e['n'] >= 1 and e['relais'] and e['servis'] and e['impayes'] == 0 and not e['fache'] and e['s'] <= 31, e)

        # 6) un seul geste par imprévu ; en chef, plusieurs coups et la caisse au patron seul
        e = json.loads(await D("""JSON.stringify((()=>{ for(const I of incs.slice()) I.done=true; incs=incs.filter(I=>!I.done); const f=state.furn.find(f=>kindOf(f)==='stove'); incBroken.add(f.id); incBlock(f); const I=incAdd('broke',{f,T:32});
          const need=I.need; incTap(I.id); return {need, regle:!!I.won}; })())"""))
        R.ok('imprévu : un seul geste suffit (panne)', e == {'need': 1, 'regle': True}, e)
        e = json.loads(await D("""JSON.stringify((()=>{ state.opt=state.opt||{}; state.opt.diff=2; const f=state.furn.find(f=>kindOf(f)==='oven')||state.furn.find(f=>kindOf(f)==='stove'); incBroken.add(f.id); incBlock(f); const I=incAdd('broke',{f,T:32});
          const need=I.need; incTap(I.id); const apres1=!!I.won; for(let i=1;i<need;i++) incTap(I.id);
          let c=null; for(let i=0;i<24000&&!c;i++){ update(.05); __midi(); if(ui.panel){ modalQ.length=0; closeModal(); } c=custs.find(k=>k.st==='bill'&&!k.dead&&k.cashT!==undefined&&!k.nb&&!k.dash&&!k.grp); }
          const U=[], iu=incUnpaid; incUnpaid=k=>{ U.push(k); return iu(k); }; try{ if(c){ c.cashT=.01; for(let i=0;i<40&&!U.includes(c);i++) update(.05); } }finally{ incUnpaid=iu; }
          const r={need, apres1, regle:!!I.won, impaye:!!c&&U.includes(c), relais:c?!!c.cashOff:null}; state.opt.diff=1; return r; })())"""))
        R.ok('chef : la panne demande quatre coups, et un client non encaissé part sans payer', e['need'] == 4 and not e['apres1'] and e['regle'] and e['impaye'] is True and e['relais'] is False, e)

        # 7) mise en place : un geste par tâche (normale) ; le plat du jour d'hier reste à l'ardoise, sans fenêtre
        e = json.loads(await D("""JSON.stringify((()=>{ modalQ.length=0; closeModal(); const d=dayOf(); d.night=1; d.closing=0; delete d.prep; state.open=false; state.mepI=1; state.pdj={id:state.menu[0],n:d.n-1};
          setOpen(true); const P=mepCur(); if(!P) return {P:0}; const k=P.ks[0], L=P.L.filter(s=>s.k===k); mepTap(L[0].id);
          return {P:1, taches:P.ks.length, bulles:P.L.length, coups:Math.max(...P.L.map(s=>s.need)), k, n:L.length, faites:L.filter(s=>s.done).length, reste:mepLeft(P).length, pdj:pdjToday(), file:modalQ.length, panneau:ui.panel||''}; })())"""))
        R.ok('mise en place : un geste règle toute la tâche', e.get('P') == 1 and e['coups'] == 1 and e['faites'] == e['n'] and e['reste'] == e['bulles'] - e['n'], e)
        R.ok('ardoise : le plat d’hier reste à l’ardoise, sans fenêtre le matin', e.get('pdj') is True and e['file'] == 0 and e['panneau'] == '', e)
        f = json.loads(await D("""JSON.stringify((()=>{ const P=mepCur(); let g=0; for(const k of P.ks){ const s=mepLeft(P).find(x=>x.k===k); if(s){ mepTap(s.id); g++; } } return {gestes:g+1, pret:!!P.ready, taches:P.ks.length}; })())"""))
        R.ok('mise en place : autant de gestes que de tâches', f['pret'] and f['gestes'] == f['taches'], f)
        await pg.close()

        # 8) calendrier de l'Avent : « Tout ouvrir »
        noel = [d for k, cle, d in dates_des_fetes() if k == 'noel'][0]
        pg, D = await page(b, "localStorage.setItem('bv_noel','%s');" % noel, passer=PASSER_R)
        e = json.loads(await D("""JSON.stringify((()=>{ const S2=noelS(); S2.got={}; state.en={v:0,t:Date.now()}; openPanel('noel'); return {jour:noelDay(), n:noelTodo(), btn:(document.querySelector('#modal [data-a=noelall]')||{}).textContent||'', c0:state.coins}; })())"""))
        R.ok('calendrier : le bouton « Tout ouvrir » apparaît', e['n'] == e['jour'] == 10 and 'Tout ouvrir (10)' in e['btn'], e)
        await pg.click('#modal [data-a=noelall]')
        await pg.wait_for_function("()=>document.querySelector('#rw').classList.contains('fin')", timeout=30000)
        f = json.loads(await D("JSON.stringify({titre:document.querySelector('#rw .rwT b').textContent, sub:document.querySelector('#rw .rwT span').textContent, cartes:[...document.querySelectorAll('#rw .rwC b')].map(b=>b.textContent), reste:noelTodo(), gain:state.coins-%d, total:'+'+fmt(2610)+' pièces', btn:!!document.querySelector('#modal [data-a=noelall]'), file:rwQ.length, en:state.en.v, deco:!!noelS().items.noelCour, lait:state.inv.lait||0})" % e['c0']))
        # (le service continue pendant que la récompense s'affiche : un client qui paie à ce moment-là ajoute quelques pièces au total du
        # joueur. On vérifie donc la somme affichée sur la carte, et que le joueur a reçu au moins autant.)
        R.ok('calendrier : toutes les cases s’ouvrent d’un geste, dans une seule fenêtre', f['reste'] == 0 and 2610 <= f['gain'] < 3010 and f['total'] in f['cartes'] and '+20 énergie' in f['cartes'] and f['en'] == 20 and f['deco'] and f['titre'] == 'Calendrier de l’Avent'
             and f['sub'] == '10 cases ouvertes' and len(f['cartes']) == 7 and f['file'] == 0 and not f['btn'], f)
        await pg.wait_for_timeout(500); await pg.click('#rw'); await pg.wait_for_timeout(300)
        R.ok('calendrier : un toucher referme la fenêtre de récompense', await pg.evaluate("document.querySelector('#rw').className===''"))
        # … et les 24 cases d'un coup : neuf cartes au plus, le surplus d'ingrédients compté sur une carte
        g = json.loads(await D("""JSON.stringify((()=>{ localStorage.setItem('bv_noel',noelNow().getFullYear()+'-12-24'); const S2=noelS(); S2.got={}; const inv0=Object.assign({},state.inv); let cap=null; const rs=rewardShow; rewardShow=o=>{ cap=o; };
          try{ ACT.noelall(); }finally{ rewardShow=rs; } const plus=Object.keys(state.inv).filter(k=>(state.inv[k]||0)>(inv0[k]||0)).length;
          return {n:cap.items.length, sub:cap.sub, decos:cap.items.filter(i=>i.deco).length, autre:(cap.items.find(i=>i.tx)||{}).tx, vus:cap.items.filter(i=>i.img&&!i.deco).length, plus, reste:noelTodo()}; })())"""))
        R.ok('calendrier : 24 cases d’un coup tiennent en neuf cartes', g['n'] == 9 and g['decos'] == 5 and g['sub'] == '24 cases ouvertes' and g['reste'] == 0 and g['autre'] == '+%d' % (g['plus'] - g['vus']) and g['plus'] == 9, g)
        await pg.close()
        await b.close()
    R.fin()

asyncio.run(main())
