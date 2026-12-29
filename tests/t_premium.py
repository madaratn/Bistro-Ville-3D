# Les six personnages premium : leur tenue, leur démarche, leurs gestes à eux et leurs tissus qui bougent.
import asyncio, json
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger
from playwright.async_api import async_playwright

R = Resultats('personnages premium : tenues, démarches, gestes et tissus')

JS = r"""(()=>{ frame=function(){}; const R={}, dt=1/30, fini=o=>{ let ok=true; o.root.updateMatrixWorld(true); o.root.traverse(n=>{ for(const v of n.matrixWorld.elements) if(!Number.isFinite(v)) ok=false; }); return ok; };
 for(const k of ['victo','dorian','nino','celes','palom','eloi']){ const L=WHO_LOOK[k], a={id:L.id,s:{id:L.id,role:PK[k].r,pk:k,outfit:L.outfit,name:k},fx:0,fy:0,x:0,y:0,path:[],rot:0,pat:100,arr:0,wave:0,hop:0}, o=makeCharHD(a,HD.q), r=R[k]={px:o.S.px||null,tri:o.mesh.geometry.index.count/3,os:!!(o.B||o.bones),gestes:{},fini:true}; let T=3;
  const pas=n=>{ for(let i=0;i<n;i++){ T+=dt; animCharC(a,o,dt,T); if(!fini(o)) r.fini=false; } }, jupe=()=>{ let j=null; o.root.traverse(n=>{ if(n.isBone&&n.name==='jupe') j=n; }); return j||(o.B&&o.B.jupe); };
  pas(20); const j=jupe(); let mn=9,mx=-9; if(j) for(let i=0;i<60;i++){ T+=dt; a.moving=true; a.fy+=1.5*dt; a.rot=Math.sin(i*.12); animCharC(a,o,dt,T); mn=Math.min(mn,j.rotation.x+j.rotation.z); mx=Math.max(mx,j.rotation.x+j.rotation.z); } a.moving=false; r.tissu=j?mx-mn:0; r.fini=r.fini&&fini(o);
  for(const g of GS_QUI[k]){ pas(50); const G=gsEtat(o); G.pg=g; G.pgu=0; let vu=0, ob={}; for(let i=0;i<150&&G.pg===g;i++){ pas(1); vu++; for(const q of ['outil','outil2']) if(o[q]&&o[q].visible) ob[o[q].gsId]=1; } r.gestes[g]={pas:vu,fin:G.pg!==g,ob:Object.keys(ob)}; }
  charFree(o); }
 const L=WHO_LOOK.victo, s={id:991,role:'cook',name:'Test'}, o=makeCharHD({id:991,s,fx:0,fy:0,x:0,y:0,path:[],rot:0},HD.q); R.ordinaire={px:o.S.px||null}; charFree(o); return JSON.stringify(R); })()"""


# un vrai service avec les six : ils travaillent, rien ne se déforme
SERVICE = """(()=>{ window.__t=performance.now(); performance.now=()=>window.__t; gfxRender=function(){}; mepGate=()=>false; incSpawn=()=>false; queueModal=()=>{}; for(const s of state.staff.slice()) pkSort(s); crew=[]; for(const k of ['victo','dorian','nino','celes','palom','eloi']){ pkS().vu[k]=1; pkEntre(k); } dayOf().t=300; setOpen(true); mode='play'; closeModal();
 const faux=new Set(), act=new Set(); for(let i=0;i<1500;i++){ window.__t+=50; update(.05); if(ui.panel) closeModal(); if(scOn) scOn=null; render(); for(const a of crew){ if(a.job) act.add(a.s.pk); const o=aObjs.get(a); if(o&&o.B) for(const k in o.B){ const q=o.B[k].quaternion; if(!Number.isFinite(q.x+q.y+q.z+q.w)||Math.abs(q.length()-1)>.01) faux.add(a.s.pk+' '+k); } } }
 return JSON.stringify({equipe:crew.length,act:[...act],faux:[...faux]}); })()"""
OBJETS = {'v_goute': 'cuillere', 'd_montre': 'gousset', 'c_fouet': 'cul', 'p_eventail': 'eventail', 'e_cle': 'cle', 'e_carnet': 'carnet'}


async def essai(p, b, leger):
    n = 'mode léger' if leger else 'qualité normale'
    pg = await (await b.new_context(viewport={'width': 690, 'height': 800} if leger else {'width': 360, 'height': 840})).new_page()
    await pg.add_init_script(init_partie(partie(), leger=leger, extra="" if leger else "localStorage.setItem('bv_lite','0');"))
    R.suivre(pg, n)
    D = DD(pg)
    await charger(pg, jeu_debug(), 1200)
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
    e = json.loads(await D(JS)); o = e.pop('ordinaire')
    R.ok(n + ' : chacun des six a sa tenue, et un employé ordinaire garde la sienne', all(v['px'] == k for k, v in e.items()) and len(e) == 6 and not o['px'], o)
    R.ok(n + ' : les tenues restent légères à dessiner', all(v['tri'] < 16000 for v in e.values()), {k: round(v['tri']) for k, v in e.items()})
    R.ok(n + ' : jupes, tabliers et queue-de-pie bougent en marchant', all(.02 < v['tissu'] < 1.5 for v in e.values()), {k: round(v['tissu'], 3) for k, v in e.items()})
    R.ok(n + ' : rien ne se déforme', all(v['fini'] for v in e.values()))
    G = {g: v for x in e.values() for g, v in x['gestes'].items()}
    R.ok(n + ' : dix-huit gestes, chacun se joue et se termine', len(G) == 18 and all(v['fin'] and v['pas'] > 40 for v in G.values()), {g: v['pas'] for g, v in G.items()})
    R.ok(n + ' : les objets sont dans la main (cuillère, montre, bol, éventail, clé, carnet)', all(any(q in i for i in G[g]['ob']) for g, q in OBJETS.items()), {g: G[g]['ob'] for g in OBJETS})
    e = json.loads(await D(SERVICE))
    R.ok(n + ' : les six travaillent dans la salle', e['equipe'] == 6 and len(e['act']) == 6 and not e['faux'], e)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for leger in (False, True):
            await essai(p, b, leger)
        await b.close()
    R.fin()

asyncio.run(main())
