# Le chat du bistrot (v0.99.84) : adoption, nom gardé, caresses, chaise rendue aux clients, jamais dans le passage, anciennes parties.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger, SORTIE

R = Resultats('chat du bistrot')
FIGE = "(()=>{ window.__u=update; update=function(){}; modalQ.length=0; closeModal(); return 1; })()"
# le temps du chat, sans attendre : n pas d'un dixième de seconde
PAS = "(()=>{ for(let i=0;i<%d;i++) chatTick(.1,i*.1); return 1; })()"


async def ouvrir(b, vp, langue='fr', p=None):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.add_init_script(init_partie(p or partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    R.suivre(pg)
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, DD(pg)


async def jeu(b):
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840})
    J = lambda c: D('JSON.stringify(' + c + ')')
    txt = lambda: pg.evaluate("document.getElementById('mc').innerText")
    R.ok('« Quoi de neuf ? » l’annonce à une ancienne partie', 'Un chat devant la porte' in await txt())
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER); await D(FIGE)
    await D("(()=>{ crew.forEach(a=>{ a.fx=a.x=2; a.fy=a.y=9; }); custs.length=0; items=[]; trash=[]; dirty.clear(); orders.length=0; drinkOrders.length=0; return 1; })()")
    e = json.loads(await J("(()=>{ chatTick(.05,1); return [state.chat===undefined,CH.on,CH.z>S,life.cat.visible]; })()"))
    R.ok('pas encore adopté : il attend dehors, et il n’y a qu’un seul chat dans la rue', e == [True, True, True, False], e)

    # 1) adopter
    await D("(()=>{ cam.tx=CH.x; cam.tz=CH.z; return 1; })()"); await pg.wait_for_timeout(1500)
    await D("(()=>{ const p=toScreen(CH.x,CH.y+.2,CH.z); tap(p[0],p[1]); return 1; })()"); await pg.wait_for_timeout(500)
    R.ok('le toucher ouvre l’adoption', await D("ui.panel") == 'chat' and 'L’adopter' in await txt())
    await pg.tap('#mc [data-a=chrob][data-v=noir]'); await pg.fill('#chNom', 'Zo<é> d’Or'); await pg.tap('#mc [data-a=chrob][data-v=gris]')
    R.ok('changer de pelage garde le nom écrit', await pg.input_value('#chNom') == 'Zoé d’Or', await pg.input_value('#chNom'))
    await pg.tap('#mc [data-a=chadopt]'); await pg.wait_for_timeout(500)
    e = json.loads(await J("[state.chat,CH.on,inRest(...CH.cell),state.coins===JSON.parse(JSON.stringify(state.coins))]"))
    R.ok('adopté, gratuit, et dans la salle', e[0] == {'n': 'Zoé d’Or', 'r': 'gris', 'c': 'rouge', 'a': 'rien', 'j': 0, 'k': 0} and e[1:3] == [True, True], e)

    # 2) les caresses
    e = json.loads(await J("(()=>{ state.en.v=5; const o=[]; CH.c0=-9; chCaresse(); o.push(Math.floor(state.en.v),state.chat.k,CH.st); CH.c0=-9; chCaresse(); o.push(Math.floor(state.en.v),state.chat.k); return o; })()"))
    R.ok('première caresse du jour : 3 d’énergie, une seule fois', e == [8, 1, 'calin', 8, 1], e)
    e = json.loads(await J("(()=>{ state.en.v=EN_MAX; state.chat.j=-1; CH.c0=-9; chCaresse(); return [state.en.v<=EN_MAX,state.chat.k]; })()"))
    R.ok('l’énergie ne dépasse jamais le maximum', e == [True, 2], e)
    e = json.loads(await J("(()=>{ ACT.chacc('toque'); const a=chA(); state.chat.j=-1; CH.c0=-9; chCaresse(); return [a,state.chat.k,state.chat.a,chA()]; })()")); await pg.wait_for_timeout(400)
    R.ok('un accessoire fermé ne se prend pas ; au 3e jour, le nœud arrive', e == ['rien', 3, 'noeud', 'noeud'], e)
    await D("(()=>{ modalQ.length=0; closeModal(); document.querySelectorAll('[data-a=rwclose]').forEach(b=>b.click()); return 1; })()")

    # 3) sa vie : longtemps, et jamais hors de la salle, en cuisine ou dans un meuble
    e = json.loads(await J("""(()=>{ const vu={}, o=[]; chEtat('assis',.1); for(let i=0;i<9000;i++){ chatTick(.1,i*.1); vu[CH.st]=1; const [x,y]=CH.cell;
      if(!CH.ch&&!CH.saut&&(CH.x<0||CH.z<0||CH.x>S||CH.z>S||inKitchen(x,y)||(CH.st!=='marche'&&blocked(x,y)))) o.push([CH.st,CH.x,CH.z]); if(isNaN(CH.x+CH.y+CH.z)) o.push('NaN'); } return [Object.keys(vu).sort(),o.slice(0,4),CH.err||0]; })()"""))
    R.ok('quinze minutes : il marche, s’assoit, dort, fait sa toilette, toujours à sa place', e[0] == ['assis', 'dodo', 'marche', 'pain', 'toilette'] and not e[1] and not e[2], e)
    e = json.loads(await J("""(()=>{ const f=state.furn.find(f=>kindOf(f)==='chair'&&seatTable(f)), t=takenSeats, o=[]; let n=0; CH.saut=null; chMonte(f); for(let i=0;i<8;i++) chatTick(.1,i); o.push(CH.ch===f,CH.y>.2);
      takenSeats=()=>new Set([f.id]); for(let i=0;i<8;i++) chatTick(.1,i); o.push(CH.ch===null,CH.y===0,blocked(...CH.cell)); takenSeats=t; return o; })()"""))
    R.ok('il dort sur une chaise libre et la rend dès qu’un client la prend', e == [True, True, True, True, False], e)
    e = json.loads(await J("""(()=>{ const c={fx:CH.x,fy:CH.z,st:'wait',sitting:true,table:1,pat:50}, d={fx:1,fy:1,st:'wait',sitting:true,table:1,pat:97}; chSalue(c); chSalue(d); return [c.pat,d.pat]; })()"""))
    R.ok('un client salué patiente mieux, sans dépasser 100', e == [62, 100], e)
    e = json.loads(await J("""(()=>{ const o=[], m=mode; for(const k of ['edit','show']){ mode=k; chatTick(.05,1); o.push(CH.g.visible); } mode=m; visit.on=true; chatTick(.05,1); o.push(CH.g.visible); visit.on=false; chatTick(.05,1); o.push(CH.g.visible); return o; })()"""))
    R.ok('caché en décoration, en photo et chez les autres', e == [False, False, False, True], e)
    # le service passe avant : un plat ou un client au même endroit garde son toucher
    s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'render3d.js')).read(); i = s.index('function tap(sx,sy)'); q = s[i:]
    R.ok('le service passe avant la caresse', q.index('chatTouche(') > q.index('dirty'), '')

    # 4) la fenêtre, le nom changé, et tout est gardé
    await D("(()=>{ openPanel('chat'); return 1; })()"); await pg.wait_for_timeout(400)
    await pg.fill('#chNom', 'Biscotte'); await pg.tap('#mc [data-a=chcol][data-v=vert]'); await pg.wait_for_timeout(200)
    await pg.fill('#chNom', ''); await D("(()=>{ closeModal(); save(); return 1; })()")
    e = json.loads(await J("(()=>{ const s=JSON.parse(JSON.stringify(state.chat)); return [s,Object.keys(localStorage).some(k=>(localStorage[k]||'').includes('Biscotte'))]; })()"))
    R.ok('nom et collier changés, un nom vide est refusé, la sauvegarde les garde', e[0]['n'] == 'Biscotte' and e[0]['c'] == 'vert' and e[1], e)
    await ctx.close()


async def ecrans(b, langue, vp, nom):
    p = partie(); p = json.loads(p)
    p['chat'] = {'n': 'Biscotte', 'r': 'siam', 'c': 'bleu', 'a': 'zzz', 'j': 0, 'k': 8}; p['ct84'] = 1
    ctx, pg, D = await ouvrir(b, vp, langue, json.dumps(p))
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(FIGE)
    R.ok('%s : la partie se rouvre avec son chat (accessoire inconnu ignoré)' % nom, await D("[chEt().n,CH.on,chA()].join()") == 'Biscotte,true,rien')
    for i, k in enumerate(('chat', 'adoption')):
        if i: await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(500); await D("(()=>{ delete state.chat; ui.chN='Biscotte'; return 1; })()")
        await D("(()=>{ openPanel('chat'); return 1; })()"); await pg.wait_for_timeout(900)
        e = json.loads(await pg.evaluate("""()=>{ const m=document.getElementById('mc'), W=innerWidth, d=[]; m.querySelectorAll('button,span,p,label,h3,input').forEach(x=>{ const r=x.getBoundingClientRect(); if(r.width&&(r.left<-1||r.right>W+1||x.scrollWidth>x.clientWidth+2&&getComputedStyle(x).display!=='inline'&&x.tagName!=='INPUT')) d.push(x.tagName+' '+x.textContent.slice(0,30)); if(x.tagName==='BUTTON'&&r.height<43) d.push('petit '+x.textContent); });
          return JSON.stringify({d,t:document.getElementById('modal').innerText,n:document.getElementById('chNom').value}); }"""))
        R.ok('%s, %s : rien ne dépasse, le nom reste tel quel' % (nom, k), not e['d'] and e['n'] == 'Biscotte', e['d'])
        if langue != 'fr':
            R.ok('%s, %s : tout est traduit' % (nom, k), not [x for x in ('chat', 'Son ', 'câlin', 'Prochain', 'adopter', 'Noir', 'Siamois', 'Petite', 'jours') if x in e['t']], e['t'])
        await pg.screenshot(path=os.path.join(SORTIE, 'chat-%s-%s.png' % (nom, k)))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await jeu(b)
        for l, vp, n in (('fr', {'width': 690, 'height': 800}, 'déplié'), ('en', {'width': 360, 'height': 840}, 'anglais'), ('es', {'width': 360, 'height': 840}, 'espagnol')):
            await ecrans(b, l, vp, n)
        await b.close()
    R.fin()


asyncio.run(main())
