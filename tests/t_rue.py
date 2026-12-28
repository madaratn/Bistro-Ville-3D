# La rue et la place (v0.99.50) : personne ne traverse la fontaine, un banc ou un étal ; le peintre est face à sa toile ;
# le bandeau des succès, une fois rangé, ne dépasse pas en haut de l'écran.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from commun import D as dbg, PASSER, Resultats, charger, init_partie, jeu_debug, navigateur, partie

R = Resultats('la rue et la place')
# dix minutes de vie du quartier : qui se trouve dans une case occupée par le décor ? (la carte du jeu a une marge d'une demi-largeur de passant :
# on ne compte que ceux dont le centre est à plus de 6 cm à l'intérieur)
RUE = r"""(()=>{ const qui=a=>a.stroll?'flâneur':a.run?'enfant au ballon':a.wander?'marchande de ballons':a.walkDog?'promeneuse au chien':a.loop?'habitué':a.barW?'serveur du bar':'passant', R={}, T={n:0,dedans:0}; let detours=0; const f=rueChemin; rueChemin=function(){ const r=f.apply(this,arguments); if(r) detours++; return r; };
  const vu=a=>{ if(a.hide||a.sit||a.sitting||a.keep||a.pose||a.par) return; const x=a.fx+.5, z=a.fy+.5; if(z<S+.7) return; T.n++; if([[0,0],[.06,0],[-.06,0],[0,.06],[0,-.06]].every(([u,v])=>!rueLibre(rueI(x+u),rueJ(z+v)))){ T.dedans++; const k=qui(a)+' à '+x.toFixed(1)+', S+'+(z-S).toFixed(1); R[k]=(R[k]||0)+1; } };
  for(let i=0;i<6000;i++){ cityUpdate(.1); lifeTick(.1,i*.1); if(i%2===0){ for(const a of lifeA) vu(a); for(const a of city.walkers) vu(a); } } rueChemin=f; return JSON.stringify({T,detours,R:Object.entries(R).sort((a,b)=>b[1]-a[1]).slice(0,8)}); })()"""


async def main():
    async with async_playwright() as p:
        b = await navigateur(p); ctx = await b.new_context(viewport={'width': 360, 'height': 780}, device_scale_factor=1, has_touch=True, is_mobile=True); pg = await ctx.new_page(); R.suivre(pg)
        await pg.add_init_script(init_partie(partie(), extra="localStorage.setItem('bv_lite','0');", leger=False)); await charger(pg, jeu_debug(), 800); D = dbg(pg); pg.set_default_timeout(240000); await D(PASSER)
        r = json.loads(await D("(()=>{ let n=0; for(const v of RUE.g||[]) n+=v; const L=life, i=(x,z)=>rueLibre(rueI(x),rueJ(z)); return JSON.stringify({n,fontaine:i(L.fx,L.fz)||i(L.fx+.9,L.fz),etals:L.keep.filter(k=>i(k.x,L.zs)).length,banc:i(L.c+1.6,S+10.6),place:i(L.c+3,S+13.6),manege:i(L.c+4.6,S+12.6)}); })()"))
        R.ok('la carte de la rue connaît la fontaine, les étals et les bancs', r['n'] > 800 and not r['fontaine'] and not r['banc'] and r['etals'] <= 1 and r['place'] and r['manege'], r)
        r = json.loads(await D("(()=>{ const f=projHas; projHas=k=>k==='manege'||f(k); life.pvT=0; lifeProjVis(life); const a=rueLibre(rueI(life.c+4.6),rueJ(S+12.6)); projHas=f; life.pvT=0; lifeProjVis(life); return JSON.stringify([a,rueLibre(rueI(life.c+4.6),rueJ(S+12.6))]); })()"))
        R.ok('le manège ne gêne le passage qu’une fois construit', r == [False, True], r)
        r = json.loads(await D("(()=>{ const L=life, x=L.fx, z=L.fz, C=rueChemin(x-3,z,x+3,z); let m=9, px=x-3, pz=z; for(const q of C||[]){ for(let k=0;k<=20;k++) m=Math.min(m,Math.hypot(px+(q[0]-px)*k/20-x,pz+(q[1]-pz)*k/20-z)); [px,pz]=q; } return JSON.stringify({points:C&&C.length,auPlusPres:+m.toFixed(2),arrivee:C&&C[C.length-1],droit:rueChemin(L.c+2,S+13.4,L.c+4,S+13.8)}); })()"))
        R.ok('d’un bord à l’autre de la fontaine, on en fait le tour', bool(r['points']) and 1.15 < r['auPlusPres'] < 1.7 and r['droit'] is None, r)
        r = json.loads(await D(RUE))
        R.ok('dix minutes de rue : personne ne traverse le décor', r['T']['n'] > 10000 and r['T']['dedans'] / r['T']['n'] < .002 and r['detours'] > 20, r)
        r = json.loads(await D("""(()=>{ render(); const a=life.painter, o=aObjs.get(a); let cv=null; cityRoot.updateMatrixWorld(true); cityRoot.traverse(m=>{ if(m.isMesh&&m.geometry.type==='PlaneGeometry'&&m.geometry.parameters&&Math.abs(m.geometry.parameters.width-.46)<.001) cv=m; }); if(!cv) return JSON.stringify({toile:false}); const p=new Vector3(), n=new Vector3(0,0,1); cv.getWorldPosition(p); n.transformDirection(cv.matrixWorld); const dx=a.fx+.5-p.x, dz=a.fy+.5-p.z, d=Math.hypot(dx,dz);
          for(let i=0;i<30;i++) lifeTick(.1,i*.1); render(); return JSON.stringify({toile:true,face:+((n.x*dx+n.z*dz)/d).toFixed(2),regard:+((Math.sin(a.rotT)*-dx+Math.cos(a.rotT)*-dz)/d).toFixed(2),mains:!!(o&&(o.pal&&o.bro||!o.B))}); })()"""))
        R.ok('le peintre est devant sa toile, et la regarde', r.get('toile') and r['face'] > .9 and r['regard'] > .8 and r['mains'], r)
        # le bandeau des succès : montré, puis rangé, sur un téléphone dont la barre d'état recouvre la page (38 points)
        c = await ctx.new_cdp_session(pg); await c.send('Emulation.setSafeAreaInsetsOverride', {'insets': {'top': 38, 'bottom': 30}})
        await D("(()=>{ if(scOn) scOn=null; modalQ.length=0; closeModal(); achQ.push({a:ACH[0],t:0}); achShowNext(); return 1; })()"); vu = None; range_ = None
        for _ in range(60):
            await pg.wait_for_timeout(250); e = await pg.evaluate("(()=>{ const b=document.getElementById('achB'); if(!b) return null; const r=b.getBoundingClientRect(), s=getComputedStyle(b); return {on:b.classList.contains('on'),haut:Math.round(r.top),bas:Math.round(r.bottom),vis:s.visibility}; })()")
            if e and e['on'] and e['haut'] > 20: vu = e
            if vu and e and not e['on'] and e['vis'] == 'hidden':
                range_ = e
                if e['bas'] <= 0: break      # (sur une machine lente, l'image où il finit de monter peut arriver après : on lui laisse le temps, la vérification reste la même)
        R.ok('le bandeau des succès se montre, puis disparaît tout entier', bool(vu) and bool(range_) and range_['bas'] <= 0, (vu, range_)); await b.close()
    R.fin()
asyncio.run(main())
