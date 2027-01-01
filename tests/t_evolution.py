# L'évolution de l'équipe (v0.99.47) : niveaux, grille de compétences, leçons d'Odette, effets dans le service, sauvegarde.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('évolution de l’équipe : niveaux, compétences et leçons d’Odette')
CAP = os.environ.get('EVO_CAPTURES')


async def pose(pg):
    for _ in range(75):
        if not await pg.evaluate("document.querySelector('#modal').getAnimations({subtree:true}).some(a=>a.playState!=='finished'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity)"): return
        await pg.wait_for_timeout(200)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 360, 'height': 840}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie()))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1200)
        J = lambda c: D('JSON.stringify(' + c + ')')

        # 1) une partie d'avant : expérience reprise jusqu'au niveau 5, une leçon par chapitre terminé
        e = json.loads(await J("{n:state.staff.map(evLv),lec:state.lec,ch:state.story.ch,pts:state.staff.map(evPts)}"))
        R.ok('partie d’avant : l’équipe commence au niveau 5 au plus, avec ses points', max(e['n']) == 5 and all(q == n - 1 for q, n in zip(e['pts'], e['n'])), e)
        R.ok('partie d’avant : chaque chapitre déjà terminé donne une leçon', e['lec'] == e['ch'] == 8, e)
        R.ok('« Quoi de neuf ? » l’annonce', 'Ton équipe évolue' in await pg.evaluate("document.getElementById('mc').innerText"))
        await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
        await D("(()=>{ window.__u=update; update=function(){}; modalQ.length=0; closeModal(); return 1; })()")

        # 2) la grille : 4 métiers, 9 compétences, règles d'achat
        e = json.loads(await J("Object.keys(ROLES).map(r=>[r,EVO[r].length,evAll(r).length,new Set(evAll(r).map(x=>x[0])).size,EV_AUTO[r].slice().sort().join()===evAll(r).map(x=>x[0]).sort().join(),evAll(r).every(x=>EV_IC[x[1]]),evAll(r).reduce((t,x)=>t+evCost(x[0]),0)])"))
        R.ok('quatre métiers, trois spécialités, neuf compétences, douze points pour tout', all(x[1:] == [3, 9, 9, True, True, 12] for x in e), e)
        e = json.loads(await J("(()=>{ const s={role:'chef',ev:0}; const o=[evCan(s,'v1')[0]]; s.ev=EV_NEED[1]; o.push(evCan(s,'v1')[0],evCan(s,'v2')[0]); s.sk={chef:['v1']}; s.ev=EV_NEED[2]; o.push(evCan(s,'v2')[1]); s.ev=EV_NEED[3]; o.push(evCan(s,'v2')[0]); s.ev=EV_NEED[9]; o.push(evLv(s),evPts(s)); let n=0; while(evAutoOne(s)) n++; o.push(evPts(s),evSk(s).length); s.role='waiter'; o.push(evPts(s),evSk(s).length); s.role='chef'; o.push(evSk(s).length); return o; })()"))
        R.ok('niveaux requis, points comptés, et changer de poste ne perd rien', e[:3] == [0, 1, 0] and 'niveau 4' in e[3] and e[4] == 1 and e[5:7] == [10, 8] and e[7] in (0, 1) and 6 <= e[8] < 9 and e[9:11] == [9, 0] and e[11] == e[8], e)

        # 3) la fenêtre, avec de vrais touchers
        await D("(()=>{ openPanel('staff'); return 1; })()"); await pose(pg)
        t = await pg.evaluate("document.getElementById('mc').innerText")
        R.ok('Équipe : « Choisir pour moi » et les leçons à offrir sont en haut', 'Choisir pour moi' in t[:200] and '8 leçons d’Odette à offrir' in t, t[:200])
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'equipe.png'))
        i = await D("state.staff.find(s=>!s.vet&&s.role==='waiter').id")
        await pg.tap('#mc [data-a=evo][data-v="%s"]' % i); await pose(pg)
        e = json.loads(await J("(()=>{ const mc=document.getElementById('mc'), b=mc.querySelector('[data-a=evlearn]').getBoundingClientRect(), r=mc.getBoundingClientRect(); return {t:document.getElementById('mt').textContent,b:b.bottom-r.top,vu:mc.clientHeight,l:mc.scrollWidth-mc.clientWidth,n:mc.querySelectorAll('.evoN').length,min:Math.min(...[...mc.querySelectorAll('.evoN')].map(x=>x.getBoundingClientRect().width))}; })()"))
        R.ok('la grille tient en largeur, neuf cases, et « Apprendre » se voit sans défiler', e['t'] == 'Compétences' and e['n'] == 9 and e['l'] <= 0 and e['b'] < e['vu'] and e['min'] >= 90, e)
        await pg.tap('#mc [data-a=evsel][data-v=v1]'); await pg.wait_for_timeout(150); await pg.tap('#mc [data-a=evlearn]'); await pg.wait_for_timeout(300)
        e = json.loads(await J("(()=>{ const s=evWho(); return [evSk(s),evPts(s),state.lec]; })()"))
        R.ok('un toucher choisit, un autre apprend', e == [['v1'], 3, 8], e)
        await pg.tap('#mc [data-a=evgive]'); await pg.wait_for_timeout(300)
        e = json.loads(await J("[evWho().le,evPts(evWho()),state.lec]"))
        R.ok('offrir une leçon : un point de plus pour lui, une leçon de moins', e == [1, 4, 7], e)
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'grille.png'))
        e = json.loads(await J("(()=>{ for(let i=0;i<6;i++) ACT.evgive(); const o=[evWho().le,state.lec], c=state.coins, k=evReset(evWho()); ACT.evreset(); return o.concat([c-state.coins===k&&k>0,evSk(evWho()).length,evPts(evWho())]); })()"))
        R.ok('trois leçons au plus par employé ; reprendre ses points se paie et rend tout', e == [3, 5, True, 0, 7], e)
        await D("(()=>{ ACT.evauto('*'); return 1; })()")
        e = json.loads(await J("[evTodo(),state.staff.filter(s=>!s.vet).map(s=>evSk(s).length),state.lec]"))
        R.ok('« Choisir pour moi » place tous les points et ne touche pas aux leçons', e[0] == 0 and min(e[1]) >= 3 and e[2] == 5, e)
        e = json.loads(await J("(()=>{ const s=evWho(), n=state.staff.length; ACT.fire(s.id); return [n-state.staff.length,state.lec]; })()"))
        R.ok('un employé qui s’en va rend ses leçons', e == [1, 8], e)

        # 4) l'histoire donne une leçon
        e = json.loads(await J("(()=>{ const l=state.lec, st=state.story, ch=st.ch; st.seen=ch; st.step=2; st.started=1; const f=storyStep; storyStep=function(){ return Object.assign({},f(),{ok:true}); }; try{ ACT.sstep(); }finally{ storyStep=f; } const h=modalQ.map(q=>{ try{ return q.scene&&q.scene.fin?finHtml(q.scene.fin.ch,q.scene.fin.rw):typeof q==='function'?q().html:''; }catch(e){ return ''; } }).join(''); return [st.ch-ch,state.lec-l,h.includes('1 leçon d’Odette')]; })()"))
        R.ok('terminer un chapitre donne une leçon, et la petite scène de fin le dit', e == [1, 1, True], e)

        # 5) les effets dans le service
        await D("(()=>{ if(scOn) scOn=null; modalQ.length=0; closeModal(); return 1; })()")
        e = json.loads(await J("""(()=>{ const mk=(r,k)=>({s:{role:r,name:'Essai',ev:0,sk:{[r]:k}}}), c={order:{chef:mk('chef',['g1','g2'])},evW:mk('waiter',['g3']).s,evS:mk('waiter',['s1']).s,evC:mk('cleaner',['g1','g3']).s,drink:{st:'served',by:mk('barman',['g2','s2'])}};
          return {cuit:[evCook(mk('chef',[]),'stove'),evCook(mk('chef',['v2']),'stove'),evCook(mk('chef',['v2']),'prep')],marche:[evWalk(mk('waiter',['v1'])),evWalk(mk('chef',['v1']))],sat:[evSat({}),evSat(c)],tip:[evTip({}),+evTip(c).toFixed(2)]}; })()"""))
        R.ok('vitesse, satisfaction et pourboires suivent les compétences, et rien sans elles', e == {'cuit': [1, .85, 1], 'marche': [1.1, 1], 'sat': [0, 8], 'tip': [1, 1.25]}, e)
        # double plateau : on joue de vraies minutes de service
        e = json.loads(await J("""(()=>{ update=window.__u; mepGate=()=>false; queueModal=()=>{}; for(const s of state.staff){ s.vet=0; s.ev=EV_NEED[9]; s.le=3; evAutoOne(s); } const n0=state.staff.map(s=>s.ev); if(dayOf().closing||dayOf().night) return {nuit:1}; dayOf().t=300; buildCrew(); setOpen(true); incSpawn=()=>false;
          let deux=0, perdus=0; const sv0=state.day.served; for(let i=0;i<9000;i++){ update(.1); if(ui.panel){ closeModal(); } if(scOn) scOn=null; for(const a of crew) if(a.tray) deux++; for(const o of orders) if(o.st==='carried'&&!o.cancel&&o.waiter&&o.waiter.job&&o.waiter.job.o!==o&&o.waiter.tray!==o) perdus++; }
          return {deux,perdus,servis:state.day.served-sv0,sig:state.staff.filter(s=>s.role==='chef').some(s=>s.sg!==undefined),net:evNet.size}; })()"""))
        R.ok('service réel : double plateau utilisé, aucun plat oublié en chemin', e.get('deux', 0) > 0 and e['perdus'] == 0 and e['servis'] > 40 and e['net'] > 0, e)
        # l'équipe refaite en plein travail : aucun poste ne reste occupé, le service continue
        e = json.loads(await J("""(()=>{ const d0=dayOf(); delete d0.closing; d0.t=300; setOpen(true); let n=0; for(let i=0;i<3000&&n<3;i++){ update(.1); if(ui.panel) closeModal(); const q=crew.filter(a=>a.job&&a.job.st&&stoveBusy.has(a.job.st.id)).length; if(q>=2){ n++; buildCrew(); if(stoveBusy.size||barBusy.size||orders.some(o=>!o.cancel&&(o.st==='cooking'||o.st==='carried'))) return {n,reste:[stoveBusy.size,barBusy.size]}; } }
          const s0=state.day.served; dayOf().t=300; for(let i=0;i<7000;i++){ update(.1); if(ui.panel) closeModal(); } return {n,reste:[0,0],servis:state.day.served-s0}; })()"""))
        R.ok('équipe refaite en plein travail : aucun poste ne reste occupé, le service continue', e['n'] == 3 and e['reste'] == [0, 0] and e['servis'] > 40, e)
        # expérience gagnée en travaillant
        e = json.loads(await J("(()=>{ const a=crew.find(a=>a.s.role==='chef'), s=a.s; s.ev=EV_NEED[2]-3; gainStaff(a); return [evLv(s),s.ev]; })()"))
        R.ok('le travail donne de l’expérience et fait monter de niveau', e == [3, 110], e)

        # 6) la sauvegarde garde tout, et la reprise ne se refait pas
        av = await J("[state.lec,state.staff.map(s=>[s.ev,s.le||0,s.sk])]")
        await D("(()=>{ update=function(){}; save(); return 1; })()")
        ap = await pg.evaluate("(()=>{ const s=JSON.parse(localStorage.getItem('bistroville_v2')); return JSON.stringify([s.lec,s.staff.map(s=>[s.ev,s.le||0,s.sk])]); })()")
        R.ok('la sauvegarde garde niveaux, compétences et leçons', av == ap and await D("evInit(true)===''"), (av[:120], ap[:120]))
        await b.close()
    R.fin()

asyncio.run(main())
