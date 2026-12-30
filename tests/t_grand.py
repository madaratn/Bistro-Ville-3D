# La salle agrandie et la pose des meubles (v0.99.72). Demande de Sally : « visuellement je vois de l'espace mais j'arrive pas à
# mettre des chaises ou tables », « je veux que le resto paraît plus grand ».
#  - une partie de n'importe quelle taille passe à celle de son palier, sans qu'un meuble bouge ni qu'une étoile se perde, une seule fois ;
#  - toute case verte accepte le meuble, toute case orange le refuse, et le doigt un peu à côté tombe sur la case libre voisine ;
#  - une table serrée entre d'autres, que l'ancienne vérification refusait, est bien servie ;
#  - les textes existent dans les trois langues, plié et déplié.
import asyncio, json, os, time
from playwright.async_api import async_playwright
from commun import SORTIE, PASSER, Resultats, jeu_debug, navigateur, init_partie, partie, D as DD, charger

R = Resultats('une salle plus grande, des cases qui disent vrai')
PLIE, DEPLIE = {'width': 360, 'height': 840}, {'width': 690, 'height': 800}
PALIERS = {8: 11, 9: 11, 10: 13, 12: 14, 14: 16}


def ancienne(taille, coin='nw', niveau=4):
    """Une partie d'avant la v0.99.72 : la salle de départ, à la taille voulue, cuisine dans le coin voulu."""
    s = json.loads(partie()); w = 6 if taille >= 12 else 5 if taille >= 10 else 4; e = taille - w if coin[1] == 'e' else 0
    X = lambda x: taille - 1 - x if coin[1] == 'e' else x
    meubles = [('sink', 0, 0), ('stove', 1, 0), ('stove', 2, 0), ('oven', 3, 0), ('prep', 0, 1), ('counter', w - 1, 2), ('counter', w - 2, 2), ('fridge', w, 0), ('desserte', 0, 2)]
    salle = [('table', 2, 4), ('chair', 1, 4), ('chair', 3, 4), ('table', 5, 4), ('chair', 5, 3), ('chair', 5, 5), ('table', 6, 6), ('chair', 6, 5), ('flowers', 0, 6)]
    if taille > 8:
        salle += [('chair', 7, 6)]
    s.update(size=taille, level=niveau, kz={'c': coin, 'w': w, 'd': 3, 'auto': 1}, wallObj=None, rugs=[], tiles={}, store={}, juke=1, bin=1, svc=1, bar=1)
    s.pop('gr72', None)
    s['furn'] = [{'id': 9000 + i, 't': t, 'x': X(x) if i < len(meubles) else x, 'y': y} for i, (t, x, y) in enumerate(meubles + salle)]
    return json.dumps(s)


async def page(b, sv, vp=PLIE, lang='fr'):
    pg = await b.new_page(viewport=vp)
    await pg.add_init_script(init_partie(sv, "localStorage.setItem('bv_lang','%s');" % lang))
    R.suivre(pg, lang)
    await charger(pg, jeu_debug(), 600)
    return pg, DD(pg)


async def tailles(b):
    async def une(taille, coin):
        sv = ancienne(taille, coin); avant = {f['id']: (f['t'], f['x'], f['y']) for f in json.loads(sv)['furn']}
        pg, D = await page(b, sv)
        e = json.loads(await D("JSON.stringify({S,places:seatCount(),store:state.store,pb:[...layoutIssues().values()],furn:state.furn.map(f=>[f.id,f.t,f.x,f.y]),deco:rParts.d,aire:DECO_AIRE[S],w:KR.w})"))
        apres = {f[0]: tuple(f[1:]) for f in e['furn']}
        cuisine = {'sink', 'stove', 'oven', 'prep', 'counter', 'desserte', 'fridge'}
        bouge = [(avant[i], apres.get(i)) for i in avant if avant[i] != apres.get(i) and not (coin == 'ne' and avant[i][0] in cuisine)]
        R.ok('salle %d×%d, cuisine %s : passe à %d×%d, rien ne bouge' % (taille, taille, coin, PALIERS[taille], PALIERS[taille]),
             e['S'] == PALIERS[taille] and not bouge and e['places'] == (6 if taille > 8 else 5) and not e['pb'] and not any(e['store'].values()), (e['S'], bouge, e['places'], e['pb'], e['store']))
        R.ok('… et la déco compte comme avant', e['aire'] == max(taille, 9) ** 2, e['aire'])
        if taille == 9 and coin == 'nw':
            await D("save(); 1"); await pg.reload(); await pg.wait_for_function("()=>window.__dbg&&!document.getElementById('splash')", timeout=120000)
            R.ok('rouverte, la partie ne s’agrandit pas une seconde fois', await D('S') == 11)
            await D("state.level=3; state.coins=1000; ACT.expand(12); 1")
            R.ok('le palier du niveau 3 agrandit vraiment la salle', await D("S===12&&state.coins===0&&!layoutIssues().size"))
        await pg.close()
    await asyncio.gather(*[une(*x) for x in [(8, 'nw'), (9, 'nw'), (10, 'nw'), (12, 'nw')]]); await asyncio.gather(*[une(*x) for x in [(14, 'nw'), (9, 'ne'), (12, 'ne')]])
    pg, D = await page(b, None)
    R.ok('une nouvelle partie commence à 11×11', await D("S===11&&state.gr72===1&&seatCount()===6&&!layoutIssues().size"))
    await pg.close()


async def immobile(pg, D):
    """La vue glisse à l'ouverture de la déco, longtemps sur une machine lente : on attend qu'elle s'arrête avant de viser."""
    avant, calme = None, 0
    for _ in range(80):
        v = await D("JSON.stringify([toScreen(0,0,0),toScreen(S,0,S)].flat().map(Math.round))"); calme = calme + 1 if v == avant else 0; avant = v
        if calme >= 4: return
        await pg.wait_for_timeout(250)


async def poser(b):
    pg, D = await page(b, partie())
    await D(PASSER)
    e = json.loads(await D("""JSON.stringify((()=>{ enterEdit('Tables'); state.coins=1e6; state.level=12; const T=toast; toast=()=>{}; const o={vertes:0,refus:0,faux:[],strict:0}, vc=vraiChemin;
      for(const t of ['table','chair','plant','fridge']) for(let y=0;y<S;y++) for(let x=0;x<S;x++){ if(!canPlace(x,y,null,t)) continue; const v=occVer, r=caseRefusee(x,y,null,t); if(occVer!==v) o.faux.push('occVer');
        const s=snapAll(), err=placeCheck(x,y,null,t); restoreAll(s); if(!!err!==r) o.faux.push([t,x,y,r,err]); r?o.refus++:o.vertes++;
        if(!inKitchen(x,y)&&!r){ vraiChemin=()=>false; if(caseRefusee(x,y,null,t)) o.strict++; vraiChemin=vc; } }
      toast=T; o.porte=placeCheck(DX,S-1,null,'table'); return o; })())"""))
    R.ok('une case verte accepte toujours le meuble, une case orange le refuse toujours', not e['faux'] and e['vertes'] > 200, e)
    R.ok('des cases refusées à tort sont maintenant acceptées', e['strict'] > 0, e['strict'])
    R.ok('devant la porte, le jeu dit pourquoi', 'passage de la porte' in (e['porte'] or ''), e['porte'])

    # le doigt, pour de vrai : un peu à côté d'une case libre, sur le bord d'une case prise
    await immobile(pg, D)
    pt = json.loads(await D("""JSON.stringify((()=>{ for(const f of state.furn){ if(kindOf(f)!=='table') continue; for(const [dx,dy] of D4){ const x=f.x+dx,y=f.y+dy; if(!canPlace(x,y,null,'chair')||caseRefusee(x,y,null,'chair')) continue;
        const [a,b]=toScreen(f.x+.5+dx*.36,0,f.y+.5+dy*.36); if(document.elementFromPoint(a,b)!==cv) continue; pickItem('chair'); editUI(); return {a,b,x,y,n:seatCount(),g:[f.x+.5+dx*.36,f.y+.5+dy*.36]}; } } })())"""))
    await pg.wait_for_timeout(300); await pg.screenshot(path=os.path.join(SORTIE, 'grand_cases.png'))
    await immobile(pg, D); pt['a'], pt['b'] = json.loads(await D("JSON.stringify(toScreen(%f,0,%f).slice(0,2))" % tuple(pt['g'])))
    await pg.mouse.click(pt['a'], pt['b']); await pg.wait_for_timeout(200)
    R.ok('toucher juste à côté pose la chaise sur la case libre voisine', await D("(()=>{ const f=fAt(%d,%d); return !!f&&kindOf(f)==='chair'&&seatCount()===%d; })()" % (pt['x'], pt['y'], pt['n'] + 1)), pt)
    R.ok('pas d’ombres de passage dans la salle vide du mode déco', await D("(()=>{ render(); return !LITE||LG.n<=state.furn.length; })()"), await D("LG.n+' ombres, '+state.furn.length+' meubles'"))
    await pg.close()


async def serree(b):
    """Une table dans un coin fermé par d'autres meubles : l'équipe et les clients s'y faufilent, elle doit être servie."""
    pg, D = await page(b, partie())
    await D(PASSER)
    e = json.loads(await D("""JSON.stringify((()=>{ const garde=state.furn.filter(f=>inKitchen(f.x,f.y)||['fridge','bar','bin'].includes(kindOf(f))); state.furn=garde; rebuildOcc();
      const pose=(t,x,y)=>{ const f={id:state.nid++,t,x,y}; state.furn.push(f); rebuildOcc(); return f; };
      const T=pose('table',S-1,S-1), c=[pose('chair',S-2,S-1),pose('chair',S-1,S-2)]; pose('plant',S-3,S-1); pose('plant',S-2,S-2); pose('plant',S-1,S-3);
      const vc=vraiChemin; vraiChemin=()=>false; const strict=layoutIssues().size; vraiChemin=vc; const o={strict,vrai:[...layoutIssues().values()]};
      freshService(); custs=[]; state.open=true; const s0=state.served; let assis=0; o.t=0;
      while(o.t<4000&&state.served-s0<2){ update(.1); o.t++; if(ui.panel){ modalQ.length=0; closeModal(); } for(const k of custs){ if(k.pat!==undefined) k.pat=100; if(k.sitting) assis++; } } o.servis=state.served-s0; o.assis=assis; return o; })())"""))
    R.ok('une table au fond d’un coin serré, refusée avant, est servie', e['strict'] > 0 and not e['vrai'] and e['servis'] >= 2, e)
    await pg.close()


async def jardin(b, vp, lang):
    """Le jardin à gauche du resto : les parcelles de la partie y sont, on y plante et on y récolte au doigt."""
    s = json.loads(partie()); now = int(time.time() * 1000); s['level'] = 10
    s['garden'] = [{'k': 'tomate', 'at': now - 10 ** 7}, {'k': 'laitue', 'at': now + 60000}, None, {'k': 'pomme', 'at': now - 10 ** 7}, {'k': 'carotte', 'at': now - 10 ** 7}, {'k': 'ble', 'at': now - 10 ** 7}]
    pg, D = await page(b, json.dumps(s), vp, lang)
    await D(PASSER); await pg.wait_for_timeout(800)
    e = json.loads(await D("JSON.stringify({e:[0,1,2,3,4,5,6,7].map(jdEtape),vu:!!JD.root&&JD.root.visible,n:JD.P.filter(Boolean).length})"))
    R.ok('%s : les parcelles de la partie sont dehors, à leur étape' % lang, e['e'] == ['tomate:3', 'laitue:0', 'vide', 'pomme:3', 'carotte:3', 'ble:3', 'plus', ''] and e['vu'] and e['n'] == 7, e)
    await D("cam.tx=-2; cam.tz=4; updCam(); state.coins=500; document.getElementById('toast').className='hide'; 1")
    await pg.wait_for_timeout(1200); await pg.screenshot(path=os.path.join(SORTIE, 'jardin_%s.png' % lang))

    async def doigt(i):
        a, c = json.loads(await D("(()=>{ const [x,z]=jdXZ(%d), p=toScreen(x-.2,.1,z+.2); return JSON.stringify([p[0],p[1]]); })()" % i))
        libre = await pg.evaluate("([a,c])=>document.elementFromPoint(a,c)===document.getElementById('c')", [a, c])
        await pg.mouse.click(a, c); await pg.wait_for_timeout(350); return libre
    inv = await D("state.inv.tomate||0"); l = await doigt(0)
    R.ok('%s : toucher une parcelle mûre la récolte' % lang, l and await D("state.garden[0]===null&&state.inv.tomate===%d&&!ui.panel" % (inv + 3)), l)
    await doigt(1); t = await D("document.getElementById('toast').textContent")
    R.ok('%s : une parcelle qui pousse dit combien de temps' % lang, {'fr': 'Laitue', 'en': 'Lettuce', 'es': 'Lechuga'}[lang] in t and {'fr': 'encore', 'en': 'left', 'es': 'faltan'}[lang] in t and await D("!!state.garden[1]"), t)
    await doigt(2); R.ok('%s : toucher une parcelle vide propose les graines' % lang, await D("ui.panel==='garden'&&ui.plot===2"))
    await pg.click('[data-a="seed"][data-v="laitue"]')
    pousse = "!ui.panel&&state.garden[2].k==='laitue'&&jdEtape(2)==='laitue:0'&&JD.k[2]==='laitue:0'"
    for _ in range(40):      # le jardin se redessine à l'image suivante : bien plus d'une seconde sur une machine lente
        await pg.wait_for_timeout(250)
        if await D(pousse): break
    R.ok('%s : la graine choisie, on revient au jardin où elle pousse' % lang, await D(pousse))
    await doigt(6); R.ok('%s : la pancarte + ouvre l’achat d’une parcelle' % lang, await D("ui.panel==='garden'&&ui.plot===null")); await D("closeModal(); 1")
    R.ok('%s : à travers le mur, on ne touche pas le jardin' % lang, await D("(()=>{ const p=toScreen(0,.7,2.5); return jdSous(p[0],p[1])===-1; })()"))
    await pg.close()


async def textes(b):
    for lang, vp, titre, vert in [('fr', PLIE, 'Ta salle s’agrandit', 'Touche une case verte'), ('en', DEPLIE, 'Your dining room gets bigger', 'Tap a green tile'), ('es', PLIE, 'Tu sala se agranda', 'Toca una casilla verde')]:
        pg, D = await page(b, ancienne(9), vp, lang)
        t = await pg.evaluate("document.body.innerText")
        R.ok('%s : l’annonce de la salle agrandie' % lang, titre in t and '11×11' in t)
        await D(PASSER); await D("enterEdit('Tables'); state.coins=1e5; pickItem('table'); editUI(); 1")
        await pg.wait_for_timeout(900); await pg.screenshot(path=os.path.join(SORTIE, 'grand_%s.png' % lang))
        h = json.loads(await D("JSON.stringify((()=>{ const h=document.getElementById('ehint'), r=h.getBoundingClientRect(); return {t:h.textContent,bas:r.bottom<=innerHeight+1,large:h.scrollWidth<=h.clientWidth+1}; })())"))
        R.ok('%s : la consigne de pose tient à l’écran' % lang, vert in h['t'] and h['bas'] and h['large'], h)
        await D("placing=null; openPanel('shop','grand'); 1"); await pg.wait_for_timeout(500); await pg.screenshot(path=os.path.join(SORTIE, 'grand_boutique_%s.png' % lang))
        t = await pg.evaluate("document.body.innerText")
        R.ok('%s : la boutique annonce les cases en plus' % lang, {'fr': '23 cases de plus', 'en': '23 more tiles', 'es': '23 casillas más'}[lang] in t)
        await pg.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await tailles(b); await asyncio.gather(poser(b), serree(b), textes(b))
        await asyncio.gather(jardin(b, PLIE, 'fr'), jardin(b, DEPLIE, 'en'), jardin(b, PLIE, 'es'))
        await b.close()
    R.fin()

asyncio.run(main())
