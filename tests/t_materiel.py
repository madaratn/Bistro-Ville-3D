# Le matériel de cuisine évolue (v0.99.77) : prix, niveau du bistrot, attente, fin payée, effet en cuisine, allure, anciennes parties.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger, SORTIE

R = Resultats('matériel de cuisine')


async def ouvrir(b, vp, langue='fr'):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    R.suivre(pg)
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, DD(pg)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840})
        J = lambda c: D('JSON.stringify(' + c + ')')

        # 1) une partie d'avant : niveau 1, la même vitesse, et l'annonce
        e = json.loads(await J("[state.mat===undefined,Object.keys(MATF).map(matNiv),Object.keys(MATF).map(matMul),matVit('stove2'),state.level]"))
        R.ok('partie d’avant : niveau 1 partout, vitesse inchangée', e == [True, [1] * 4, [1] * 4, '1,6', 10], e)
        R.ok('« Quoi de neuf ? » l’annonce', 'Ton matériel de cuisine évolue' in await pg.evaluate("document.getElementById('mc').innerText"))
        await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
        await D("(()=>{ window.__u=update; update=function(){}; modalQ.length=0; closeModal(); return 1; })()")
        e = json.loads(await J("[MATN.length+1===MAT_MAX,MATN.every((n,i)=>!i||n.every((v,j)=>v>MATN[i-1][j]))]"))
        R.ok('dix niveaux : chacun plus cher, plus long, et demande un meilleur bistrot', e == [True, True], e)

        # 2) toucher un appareil en salle ouvre la fenêtre
        await D("(()=>{ crew.forEach(a=>{ a.fx=a.x=9; a.fy=a.y=9; }); custs.length=0; items=[]; trash=[]; dirty.clear(); orders.length=0; drinkOrders.length=0; return 1; })()")
        await pg.wait_for_timeout(1500)      # la vue s'arrête (machine lente)
        q = await J("(()=>{ const f=state.furn.find(f=>f.t==='stove'), p=toScreen(f.x+.5,.55,f.y+.5); tap(p[0],p[1]); return [p,ui.panel,document.getElementById('toast').textContent]; })()"); await pg.wait_for_timeout(500)
        R.ok('toucher une gazinière ouvre « Matériel de cuisine »', await D("ui.panel") == 'mat', q)
        await D("(()=>{ openPanel('more'); return 1; })()"); await pg.wait_for_timeout(400)
        await pg.tap('#modal .moreB[data-v=mat]'); await pg.wait_for_timeout(600)
        R.ok('la tuile du menu Plus aussi', await D("ui.panel") == 'mat')

        # 3) lancer, attendre, payer pour finir
        c0 = await D("state.coins")
        await pg.tap('#mc [data-a=matup][data-v=stove]'); await pg.wait_for_timeout(200)
        await D("(()=>{ ACT.matfin('stove'); return 1; })()")
        e = json.loads(await J("[%d-state.coins,matE('stove').l,matReste('stove')>290,matMul('stove')]" % c0))
        R.ok('lancer coûte 150, l’attente commence, un double toucher ne paie pas la fin', e == [150, 1, True, 1], e)
        e = json.loads(await J("(()=>{ const m=state.mat.stove, o=[matVite('stove')]; m.a-=150e3; o.push(matVite('stove')); m.a+=9e6; o.push(matReste('stove')); m.a=Date.now(); return o; })()"))
        R.ok('finir coûte de moins en moins ; une horloge reculée n’allonge rien', e[0] == 150 and 70 <= e[1] <= 80 and e[2] == 300, e)
        await pg.wait_for_timeout(1000); c1 = await D("state.coins")
        await pg.tap('#mc [data-a=matfin][data-v=stove]'); await pg.wait_for_timeout(300)
        e = json.loads(await J("[%d-state.coins,state.mat.stove,matMul('stove'),matVit('stove2')]" % c1))
        R.ok('« Finir » : payé, niveau 2, 5 % plus rapide', e == [150, {'l': 2}, 1.05, '1,68'], e)
        await D("(()=>{ ACT.matup('oven'); state.mat.oven.a-=301e3; return 1; })()"); await pg.wait_for_timeout(1500)
        R.ok('l’attente écoulée (même jeu fermé) donne le niveau toute seule', await J("state.mat.oven") == '{"l":2}', await J("state.mat.oven"))
        e = json.loads(await J("(()=>{ const c=state.coins, o=[]; state.mat.prep={l:6}; ACT.matup('prep'); o.push(!!state.mat.prep.a); state.mat.prep={l:1}; state.coins=149; ACT.matup('prep'); o.push(!!state.mat.prep.a,state.coins); state.coins=c; state.mat.prep={l:MAT_MAX}; ACT.matup('prep'); o.push(!!state.mat.prep.a,matMul('prep')); return o; })()"))
        R.ok('refusé : bistrot trop petit, pas assez de pièces, ou niveau 10', e == [False, False, 149, False, 1.45], e)

        # 4) l'effet en cuisine : le même geste, plus court
        e = json.loads(await J("""(()=>{ const a=crew.find(c=>c.s.role==='chef'), f=state.furn.find(f=>f.t==='stove'), o={st:'cooking',dish:state.menu[0],steps:[{k:'stove',t:10}],si:0}, m=l=>{ state.mat.stove={l}; a.x=a.fx=f.x; a.y=a.fy=f.y+1; a.path=[]; const j=a.job={o,s:'go',st:f}; chefAI(a,.3); return j.T; };
          const t1=m(1), t2=m(10), s=state.furn.find(f=>f.t==='sink'), w=l=>{ state.mat.sink={l}; a.x=a.fx=s.x; a.y=a.fy=s.y+1; a.path=[]; const j=a.job={pl:1,s:'tosink',n:3,st:s,r:s}; plongeWork(a,j,.3); return j.T; }; const w1=w(1), w2=w(10); a.job=null; return [t1/t2,w1/w2]; })()"""))
        R.ok('niveau 10 : cuisson et vaisselle 45 % plus rapides', all(abs(x - 1.45) < .01 for x in e), e)

        # 5) l'allure change, et la sauvegarde garde tout
        e = json.loads(await J("(()=>{ const n=l=>{ state.mat.stove={l}; let k=0; buildFurn('stove',{t:'stove'}).traverse(o=>{ if(o.isMesh) k++; }); return k; }; return [1,4,7,10].map(n); })()"))
        R.ok('l’allure change aux niveaux 4, 7 et 10', e == sorted(set(e)), e)
        await D("(()=>{ state.mat={stove:{l:4},oven:{l:3,a:Date.now(),d:2700},prep:{l:10},sink:{l:7}}; save(); return 1; })()")
        R.ok('la sauvegarde garde niveaux et attente', json.loads(await J("load().mat"))['oven']['d'] == 2700)
        await D("(()=>{ closeModal(); return 1; })()"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=os.path.join(SORTIE, 'materiel-salle.png'))
        await ctx.close()

        # 6) la fenêtre en trois langues, plié et déplié : rien ne déborde, rien ne reste en français
        for lg, mots in (('fr', ['Matériel de cuisine', 'Prêt dans', 'Au sommet', 'Finir']), ('en', ['Stoves', 'Ready in', 'Next: +', 'Bistro level 15', 'Time: ', 'Upgrade', 'Top level']), ('es', ['Hornos', 'Listo en', 'Después: +', 'Bistró nivel 15', 'Duración: ', 'Mejorar', 'Nivel máximo'])):
            for nom, vp in (('plie', {'width': 360, 'height': 840}), ('deplie', {'width': 690, 'height': 800})):
                ctx, pg, D = await ouvrir(b, vp, lg)
                await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER)
                await D("(()=>{ update=function(){}; modalQ.length=0; closeModal(); state.mat={stove:{l:4},oven:{l:3,a:Date.now(),d:2700},prep:{l:10},sink:{l:7}}; state.coins=51094; openPanel('mat'); return 1; })()")
                await pg.wait_for_timeout(1500)
                e = json.loads(await pg.evaluate("(()=>{ const mc=document.getElementById('mc'), r=mc.getBoundingClientRect(); return JSON.stringify({t:document.querySelector('#modal .sheet').innerText.replace(/[\\u00a0\\u202f]/g,' ').replace(/’/g,\"'\"),deb:mc.scrollWidth-mc.clientWidth,bas:document.querySelector('.matL:last-child').getBoundingClientRect().bottom<=r.bottom+1,coupe:[...mc.querySelectorAll('.matL *')].filter(x=>!x.closest('.matI')&&x.scrollWidth>x.clientWidth+1&&x.clientWidth).length}); })()"))
                R.ok('%s, %s : textes, largeur, quatre appareils sans défiler' % (lg, nom), all(m in e['t'] for m in mots) and e['deb'] <= 0 and e['bas'] and not e['coupe'], e)
                await pg.screenshot(path=os.path.join(SORTIE, 'materiel-%s-%s.png' % (lg, nom)))
                await ctx.close()
        await b.close()
    R.fin()


asyncio.run(main())
