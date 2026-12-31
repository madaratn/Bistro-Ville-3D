# La garde-robe de l'équipe (v0.99.87) : chacun s'habille à part, achats en pièces du jeu, exclusifs, sauvegardes, anciennes parties.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger, SORTIE

R = Resultats('garde-robe')
FIGE = "(()=>{ window.__u=update; update=function(){}; modalQ.length=0; closeModal(); return 1; })()"
# les couleurs d'un personnage, telles qu'elles sont construites en salle
SIG = "const sig=(s)=>{ const c=tnCar(s,HD.q), g=c.o.mesh.geometry, a=g.attributes.color.array; let n=g.attributes.position.count*7; for(let i=0;i<a.length;i+=5) n=(n*31+Math.round(a[i]*255))%1000000007; tnJette(c); return n; };"


async def ouvrir(b, vp, langue='fr', p=None, plus=''):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.add_init_script(init_partie(p or partie(), "localStorage.setItem('bv_lang','%s');%s" % (langue, plus)))
    R.suivre(pg)
    await charger(pg, jeu_debug(), 1200)
    return ctx, pg, DD(pg)


async def jeu(b):
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840})
    J = lambda c: D('JSON.stringify(' + c + ')')
    F = lambda c: J('(()=>{ ' + c + ' })()')
    R.ok('« Quoi de neuf ? » l’annonce à une ancienne partie', 'Habille ton équipe' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D(FIGE)
    e = json.loads(await J("[state.tn.p,state.staff.some(s=>s.hab),state.staff.every(s=>tnHab(s)===null)]"))
    R.ok('une ancienne partie garde toutes ses tenues d’origine', e == [{}, False, True], e)

    # 1) toutes les pièces, sur tous les personnages, se construisent et se voient
    e = json.loads(await F(SIG + """const o=[], w=[state.staff.find(s=>s.role==='chef'),state.staff.find(s=>s.role==='waiter'),state.staff.find(s=>s.role==='cleaner'),...['mado','nino','palom'].map(k=>({pk:k,role:PK[k].r,name:k}))];
      for(const s of w) for(const z in TN_P){ const vu=new Map(); for(const k in TN_P[z]){ const h={[z]:k}; if(PK[s.pk]&&PK[s.pk].pr&&(z==='t'||z==='n')) h.h='chemise'; const n=sig(Object.assign({},s,{tnE:h})); if(vu.has(n)&&TN_P[z][k].pr) o.push([s.name,z,k,vu.get(n)]); vu.set(n,k); } } return o;"""))
    R.ok('chaque pièce premium change vraiment l’allure', not e, e)
    e = json.loads(await F(SIG + """const o=[]; for(const k in TN_X){ const s={pk:k,role:PK[k].r,name:k}, v=['metier','x1','x2'].map(h=>sig(Object.assign({},s,{tnE:{h}}))); if(new Set(v).size!==3||!PK[k].pr) o.push(k); } return [Object.keys(TN_X).sort().join(),Object.keys(PK).filter(k=>PK[k].pr).sort().join(),o];"""))
    R.ok('les personnages premium ont chacun deux habits exclusifs, tous différents', e[0] == e[1] and not e[2], e)
    e = json.loads(await J("[tnPiece('h','x1','victo')!==null,tnPiece('h','x1','mado'),tnPiece('h','x1',undefined),tnHab({hab:{h:'x1'}}),tnHab({pk:'nino',tnE:{h:'marin'}}).h]"))
    R.ok('un exclusif ne va qu’à son personnage ; le vestiaire commun va à tous', e == [True, None, None, None, 'marin'], e)

    # 2) un employé, pas les autres ; une pièce gratuite tout de suite, une premium après l'achat
    await D("(()=>{ state.level=10; state.coins=10000; openPanel('hab'); ACT.tnqui('s'+state.staff[0].id); return 1; })()")
    e = json.loads(await F("const o0=aObjs.get(crew.find(a=>a.s===state.staff[0])); ACT.tnz('h'); ACT.tnp('h:marin'); ACT.tnc('h:rouge'); return [state.staff[0].hab,state.staff.slice(1).some(s=>s.hab),state.coins,!!o0&&!aObjs.has(crew.find(a=>a.s===state.staff[0]))];"))
    R.ok('marinière rouge pour un seul employé, gratuite, changée en salle', e == [{'h': 'marin', 'hc': 'rouge'}, False, 10000, True], e)
    e = json.loads(await F("ACT.tnp('h:officier'); const m=document.getElementById('mc').innerText; return [state.staff[0].hab.h,state.coins,m.includes('Acheter'),m.includes('Premium')];"))
    R.ok('une pièce premium se regarde avant l’achat, sans rien dépenser', e == ['marin', 10000, True, True], e)
    await pg.tap('#mc [data-a=tnach]'); await pg.wait_for_timeout(300)
    e = json.loads(await F("const c=state.coins; ACT.tnach(); ACT.tnqui('s'+state.staff[1].id); ACT.tnp('h:officier'); return [state.staff[0].hab.h,c,state.coins,state.staff[1].hab.h,state.tn.a];"))
    R.ok('achetée une fois (4 200), portée par toute l’équipe', e == ['officier', 5800, 5800, 'officier', {'h:officier': 1}], e)
    e = json.loads(await F("ACT.tnp('c:hdf'); ACT.tnach(); const a=[state.coins,state.staff[1].hab.c||0]; state.coins=100; ACT.tnp('t:satin'); const d=document.querySelector('[data-a=tnach]').disabled; ACT.tnach(); return [...a,d,state.coins,state.staff[1].hab.t||0];"))
    R.ok('ni sous le niveau, ni sans assez de pièces', e == [5800, 0, True, 100, 0], e)
    e = json.loads(await F("state.coins=9000; ACT.tnqui('kvicto'); ACT.tnz('x'); ACT.tnp('h:x1'); const a=[state.tn.p.victo.h,state.coins]; ACT.tnp('h:x2'); ACT.tnach(); a.push(state.tn.p.victo.h,state.coins,state.tn.a['victo:x2']); ACT.tnz('t'); a.push(document.querySelectorAll('#mc .tnG').length); ACT.tnz('h'); ACT.tnp('h:polo'); ACT.tnz('t'); a.push(document.querySelectorAll('#mc .tnG').length); return a;"))
    R.ok('Victoire : premier exclusif offert, second à 4 000, et le vestiaire commun', e == ['x1', 9000, 'x2', 5000, 1, 0, 1], e)
    e = json.loads(await F("ACT.tnraz(); ACT.tnz('h'); return [state.tn.p.victo===undefined,state.tn.a['victo:x2']];"))
    R.ok('la tenue d’origine revient, l’achat reste', e == [True, 1], e)

    # 3) le portrait suit la tenue, l'aperçu tourne, et la sauvegarde garde tout
    await pg.wait_for_function("()=>document.querySelectorAll('#mc .tnT img').length&&!document.querySelectorAll('#mc .tnT img:not([src])').length", timeout=60000)
    R.ok('l’aperçu 3D et les photos des pièces sont là', await pg.evaluate("document.getElementById('tnCv').classList.contains('vis')"))
    await D("(()=>{ save(); closeModal(); openPanel('staff'); return 1; })()")
    try:
        await pg.wait_for_function("()=>window.__dbg(\"(()=>{ const u=staffImg(state.staff[0]); return u.startsWith('data:image/jpeg'); })()\")", timeout=40000); ok = True
    except Exception: ok = False
    R.ok('le portrait de l’employé montre sa nouvelle tenue', ok)
    R.ok('chaque ligne de l’équipe mène au profil, et le profil à la garde-robe', await pg.evaluate("document.querySelectorAll('#mc .eqL').length") == await D("state.staff.length") and await D("(()=>{ const s=state.staff[0]; ACT.eqva(s.id); const b=document.querySelector('#mc .eqB [data-a=tnva]'); return !!b&&b.dataset.v==='s'+s.id; })()"))
    e = json.loads(await J("Object.keys(localStorage).map(k=>localStorage[k]).some(v=>v.includes('\"officier\"')||v.includes('officier'))"))
    R.ok('la sauvegarde garde les habits', e is True, e)
    await ctx.close()


async def ecrans(b, langue, vp, nom, lite=False):
    p = json.loads(partie()); p['tn87'] = 1
    p['tn'] = {'a': {'h:brode': 1, 'zz': 1}, 'p': {'nino': {'h': 'x9', 'c': 'beret', 'cc': 'zzz'}, 'inconnu': {'h': 'marin'}}}
    p['staff'][0]['hab'] = {'h': 'brode', 'hc': 'vert', 't': 'nimporte', 'c': 'constructor'}; p['staff'][1]['hab'] = 'abime'
    ctx, pg, D = await ouvrir(b, vp, langue, json.dumps(p), "localStorage.setItem('bv_lite','1');" if lite else '')
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(FIGE)
    e = json.loads(await D("JSON.stringify([tnHab(state.staff[0]),tnHab(state.staff[1]),tnHab({pk:'nino'})])"))
    R.ok('%s : habits abîmés ou inconnus ignorés, le reste gardé' % nom, e == [{'h': 'brode', 'hc': 'vert'}, None, {'c': 'beret'}], e)
    await D("(()=>{ openPanel('hab'); return 1; })()"); await pg.wait_for_timeout(900)      # la fenêtre a fini de s'ouvrir
    for qui, z in (('s', 'h'), ('kvicto', 'x'), ('kvicto', 'c'), ('kpalom', 't'), ('s', 'b')):
        await D("(()=>{ state.level=12; ACT.tnqui('%s'==='s'?'s'+state.staff[0].id:'%s'); ACT.tnz('%s'); const p=document.querySelector('#mc .tnG .pr small:not(.ok)'); if(p) p.closest('button').click(); return 1; })()" % (qui, qui, z)); await pg.wait_for_timeout(500)
        e = json.loads(await pg.evaluate("""()=>{ const m=document.getElementById('mc'), W=innerWidth, d=[]; m.querySelectorAll('button,span,p,h3,b,small').forEach(x=>{ if(x.closest('.tnQ')||x.closest('.pgT')||x.closest('[role=tablist]')) return; const r=x.getBoundingClientRect(); if(r.width&&(r.left<-1||r.right>W+1||!x.closest('.tnC')&&x.scrollWidth>x.clientWidth+2&&x.clientWidth&&getComputedStyle(x).display!=='inline')) d.push(x.tagName+' '+x.textContent.slice(0,30)+' '+Math.round(r.right)); });
          m.querySelectorAll('.tnZ button,.tnC button,.tnI button,.tnG button').forEach(x=>{ if(x.getBoundingClientRect().height<42) d.push('petit '+x.textContent); }); return JSON.stringify({d,t:m.innerText}); }"""))
        R.ok('%s, %s %s : rien ne dépasse' % (nom, qui, z), not e['d'], e['d'])
        if langue != 'fr':
            R.ok('%s, %s %s : tout est traduit' % (nom, qui, z), not [x for x in ('Acheter', 'Tablier', 'Coiffe', 'origine', 'pièce', 'Niveau', 'Couleur', 'cousue', 'habits', 'Pas maint') if x in e['t']], e['t'])
        await pg.wait_for_timeout(1200); await pg.screenshot(path=os.path.join(SORTIE, 'tenues-%s-%s-%s.png' % (nom, qui, z)))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        E = (('fr', {'width': 690, 'height': 800}, 'déplié', False), ('fr', {'width': 360, 'height': 840}, 'plié léger', True), ('en', {'width': 360, 'height': 840}, 'anglais', False), ('es', {'width': 360, 'height': 840}, 'espagnol', False))
        await jeu(b)
        for i in (0, 2): await asyncio.gather(*[ecrans(b, *e) for e in E[i:i + 2]])      # deux par deux : moins d'attente
        await b.close()
    R.fin()


asyncio.run(main())
