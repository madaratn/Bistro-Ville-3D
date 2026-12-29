# Tapis et sols (v0.99.78) : un tapis touché dans n'importe quel onglet se déplace, se tourne ou s'enlève ; un sol choisi pour toute la
# salle remplace aussi les carreaux posés un par un ; « Annuler » remet tout. Vrais touchers du doigt, plié et déplié, trois langues.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('tapis et sols')
VIDE = "(()=>{ update=function(){}; tipsTick=function(){}; modalQ.length=0; closeModal(); document.head.insertAdjacentHTML('beforeend','<style>#momov,#incov,#mepov{display:none!important}</style>'); return 1; })()"
# deux paillassons et un tapis long sur des cases sans meuble, visibles et libres à l'écran
POSE = """(()=>{ const vu=(x,y)=>{ const p=toScreen(x+.5,0,y+.5); return document.elementFromPoint(p[0],p[1])===cv&&!pickFurn(p[0],p[1])&&!wallHit(p[0],p[1]); };
 state.rugs=[]; const libre=(x,y)=>inRest(x,y)&&!inKitchen(x,y)&&!fAt(x,y)&&!rugAt(x,y)&&!rugPorte(x,y)&&vu(x,y);
 for(let y=1;y<S-1&&state.rugs.length<1;y++) for(let x=0;x<S-2;x++) if(state.rugs.length<1&&[0,1,2].every(d=>libre(x+d,y))&&rugFits('achRugH',0,x,y)) state.rugs.push({t:'achRugH',x,y,r:0});
 for(let y=0;y<S-1;y++) for(let x=0;x<S;x++) if(state.rugs.length<3&&libre(x,y)) state.rugs.push({t:'mat',x,y,r:0});
 let v=null; for(let y=S-2;y>=0&&!v;y--) for(let x=0;x<S;x++) if(!v&&libre(x,y)) v=[x,y];
 state.tiles={}; for(const [x,y] of [[2,2],[3,2],[4,3],v]) state.tiles[x+','+y]=state.floor===3?4:3;
 state.level=30; state.coins=50000; state.tv=(state.tv||0)+1; return JSON.stringify({rugs:state.rugs,v}); })()"""
ETAT = "JSON.stringify({rugs:state.rugs,n:state.rugs.length,coins:state.coins,pick:!!rugCur(),sel:!!sel,sol:state.floor,tiles:Object.keys(state.tiles||{}).length,panneau:!document.querySelector('#esel').classList.contains('hide')})"


async def cas(b, langue, w, h, sv):
    T = '%s %d×%d : ' % (langue, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, T); D = DD(pg)
    await pg.add_init_script(init_partie(partie(sv), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000)
    mot = {'fr': 'Tapis et sols plus simples', 'en': 'Easier rugs and floors', 'es': 'Alfombras y suelos más fáciles'}[langue]
    R.ok(T + '« Quoi de neuf ? » l’annonce', mot in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER); await D(VIDE)

    async def calme():      # ouvrir la déco recule et fait glisser la vue, image par image : on attend qu'elle soit posée (plus long sur une machine lente)
        a = None; n = 0
        for _ in range(160):
            await pg.wait_for_timeout(250); c = await D("[[0,0],[S,S],[0,S]].flatMap(p=>toScreen(p[0],0,p[1]).slice(0,2).map(Math.round)).join()+'/'+renderer.info.render.frame"); v, f = c.split('/')
            if a and v == a[0] and f != a[1]: n += 1
            elif not a or v != a[0]: n = 0
            a = (v, f)
            if n >= 3: return
    await D("enterEdit('Déco'); 1"); await pg.wait_for_timeout(1000); await calme()
    P = json.loads(await D(POSE)); await pg.wait_for_timeout(500); await calme()
    if not R.ok(T + 'trois tapis posés', len(P['rugs']) == 3 and P['v'], P): return await ctx.close()
    long_, m1, m2 = P['rugs']
    etat = lambda: D(ETAT)

    async def E(): return json.loads(await etat())

    async def pt(x, y): return json.loads(await D("JSON.stringify(toScreen(%s+.5,0,%s+.5).slice(0,2))" % (x, y)))

    async def touche(x, y):
        await calme(); p = await pt(x, y); await pg.touchscreen.tap(*p); await pg.wait_for_timeout(350)

    async def bouton(sel): await pg.locator(sel).first.tap(); await pg.wait_for_timeout(350)
    photo = lambda n: pg.screenshot(path=os.path.join(SORTIE, 'tapis-%s-%d-%s.png' % (langue, w, n)))

    await touche(m1['x'], m1['y']); e = await E(); await photo('choisi')
    R.ok(T + 'onglet Objets déco : toucher un tapis le choisit', e['pick'] and e['panneau'] and e['n'] == 3, e)
    txt = await pg.locator('#esel [data-e="rrem"]').inner_text()
    R.ok(T + 'le bouton dit « Enlever » et ce qui revient', {'fr': 'Enlever +20', 'en': 'Remove +20', 'es': 'Quitar +20'}[langue] in txt, txt)
    debord = await pg.evaluate("()=>{ const p=document.querySelector('#esel').getBoundingClientRect(); return [...document.querySelectorAll('#esel button,#esel b,#esel .si2 span')].filter(e=>{ const r=e.getBoundingClientRect(); return r.left<p.left||r.right>p.right||(e.closest('.si2')&&e.scrollWidth>e.clientWidth+1&&e.clientWidth); }).map(e=>e.textContent); }")
    R.ok(T + 'rien ne dépasse dans le panneau', not debord, debord)
    c0 = e['coins']; await bouton('#esel [data-e="rrem"]'); e = await E()
    R.ok(T + 'il est enlevé, la moitié du prix revient', e['n'] == 2 and e['coins'] == c0 + 20 and not e['panneau'], e)
    await bouton('#eundo'); e = await E(); R.ok(T + 'Annuler le remet', e['n'] == 3 and e['coins'] == c0, e)

    # déplacer : toucher une case, puis glisser
    await touche(m2['x'], m2['y']); await touche(*P['v']); e = await E()
    R.ok(T + 'toucher une autre case y déplace le tapis', [r for r in e['rugs'] if r['t'] == 'mat' and [r['x'], r['y']] == P['v']] and e['n'] == 3 and e['pick'], e)
    await calme(); a, z = await pt(*P['v']), await pt(m2['x'], m2['y']); cdp = await ctx.new_cdp_session(pg)
    doigt = lambda t, *p: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y} for x, y in p]})
    await doigt('touchStart', a)
    for k in range(1, 7): await doigt('touchMove', [a[0] + (z[0] - a[0]) * k / 6, a[1] + (z[1] - a[1]) * k / 6]); await pg.wait_for_timeout(60)
    await doigt('touchEnd'); await pg.wait_for_timeout(350); e = await E()
    R.ok(T + 'le faire glisser aussi', [r for r in e['rugs'] if r['t'] == 'mat' and [r['x'], r['y']] == [m2['x'], m2['y']]] and e['n'] == 3, (e, m2))
    await bouton('#esel [data-e="desel"]')
    await touche(long_['x'] + 1, long_['y']); e = await E(); R.ok(T + 'un tapis long se choisit par n’importe quelle case', e['pick'], e)
    R.ok(T + 'et propose de le pivoter', await pg.locator('#esel [data-e="rrot"]').count() == 1)
    t = await D("(()=>{ const f=state.furn.find(f=>FURN[f.t].cat==='Tables'); const r=rugPick; editTap(f.x,f.y,f); return !!sel&&!rugCur()&&state.rugs.includes(r); })()")
    R.ok(T + 'toucher un meuble choisit le meuble', t); await D("sel=null; editUI(); 1")

    # rayon des tapis : la gomme est devant, et un tapis touché s'enlève aussi
    await bouton('#etabs [data-et="sols"]'); await bouton('#eitems [data-tm="2"]'); await pg.wait_for_timeout(300)
    g = await pg.evaluate("()=>{ const r=document.querySelector('[data-rg=x]').getBoundingClientRect(), m=document.querySelector('#eitems .emode').getBoundingClientRect(); return r.left>=m.right-4&&r.right<=innerWidth+4; }")
    await photo('rayon'); R.ok(T + 'la gomme se voit sans faire défiler', g)
    await touche(m1['x'], m1['y']); e = await E(); R.ok(T + 'rayon Tapis : toucher un tapis le choisit', e['pick'] and e['panneau'], e)
    await bouton('#esel [data-e="rrem"]'); await bouton('[data-rg="x"]'); await touche(m2['x'], m2['y']); await touche(long_['x'], long_['y']); e = await E()
    R.ok(T + 'plus aucun tapis (bouton, puis gomme)', e['n'] == 0, e)

    # le sol
    await photo('carreaux'); await bouton('#eitems [data-tm="0"]'); e = await E(); s0, n0 = e['sol'], e['tiles']; R.ok(T + 'des carreaux posés un par un', n0 >= 3, e)
    await pg.locator('#eitems .ecard.on').first.tap(); await pg.wait_for_timeout(400); e = await E()
    R.ok(T + 'retoucher le sol déjà choisi enlève les carreaux', e['tiles'] == 0 and e['sol'] == s0, e)
    await bouton('#eundo'); e = await E(); R.ok(T + 'Annuler les remet', e['tiles'] == n0, e)
    await pg.locator('#eitems .ecard:not(.on):not(.lock)').first.tap(); await pg.wait_for_timeout(600); e = await E(); await photo('sol')
    R.ok(T + 'un autre sol couvre toute la salle', e['tiles'] == 0 and e['sol'] != s0, e)
    await bouton('#eundo'); e = await E(); R.ok(T + 'Annuler remet le sol et les carreaux', e['tiles'] == n0 and e['sol'] == s0, e)
    await D("exitEdit(); 1"); R.ok(T + 'quitter la déco ne garde rien de choisi', not (await E())['pick'])
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await asyncio.gather(*(cas(b, *a) for a in (('fr', 360, 840, 'partie'), ('en', 690, 800, 'partie'), ('es', 360, 840, 'ancienne'))))
        await b.close()
    R.fin()

asyncio.run(main())
