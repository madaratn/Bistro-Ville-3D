# Des personnages plus vivants (v0.99.92, src/vivant.js) : paupières, regard, saluts, humeur, petits gestes à table, et un caractère qui ne change pas.
import asyncio, json
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger
from playwright.async_api import async_playwright

R = Resultats('personnages vivants : regard, paupières, humeur et gestes')

# un client seul, hors de la salle : on lui fait vivre chaque moment et on lit son visage
VISAGE = r"""(()=>{ window.__fr=frame; frame=function(){}; const dt=1/30, R={}, neuf=(p,id)=>{ const a=Object.assign({id:id||4242,look:{},fx:-40,fy:-40,x:-40,y:-40,path:[],rot:0,rotT:0,pat:100,arr:0,wave:0,hop:0,sitting:true,st:'wait',table:{x:-40,y:-39}},p), o=makeCharHD(a,HD.q); o.sitK=1; let T=5; return {a,o,pas(n,f){ for(let i=0;i<n;i++){ T+=dt; animCharC(a,o,dt,T); if(f) f(o); } return o; },fin(){ charFree(o); }}; };
 { const c=neuf({}); let mn=9,mx=-9,sauts=0,av=0; c.pas(20); const s=[]; c.pas(900,o=>{ const y=o.B.cilR.scale.y; mn=Math.min(mn,y); mx=Math.max(mx,y); const g=o.B.irisR.position.x; if(Math.abs(g-av)>.0006) sauts++; av=g; s.push(g); }); R.oeil={ferme:+mn.toFixed(2),ouvert:+mx.toFixed(2),sauts,large:+Math.max(...s.map(Math.abs)).toFixed(4)}; c.fin(); }
 { const c=neuf({}); c.pas(60); const J0=c.o.vi.J; c.a.mood='happy'; c.pas(1); const J1=c.o.vi.J; c.pas(60); R.joie=[J0,J1,c.o.vi.J].map(v=>+v.toFixed(2)); c.a.mood='angry'; c.pas(60); R.colere=[+c.o.vi.C.toFixed(2),+c.o.B.mSmile.rotation.z.toFixed(1)]; c.fin(); }
 { const c=neuf({pat:20}), d=neuf({pat:100}); c.pas(60); d.pas(60); R.attente=[+c.o.vi.J.toFixed(2),+d.o.vi.J.toFixed(2)]; c.fin(); d.fin(); }
 { const c=neuf({}); c.pas(40); c.a.thankT=1.1; let sur=0,ri=0; c.pas(45,o=>{ sur=Math.max(sur,o.vi.S); ri=Math.max(ri,o.vi.ri); }); R.plat=[+sur.toFixed(2),+ri.toFixed(2)]; c.fin(); }
 { const ami={id:77,fx:-39,fy:-39,talk:true,sitting:true}, c=neuf({lookAt:ami}); let h=0; c.pas(400,o=>{ if(o.vi.hoc>0) h=1; }); R.ecoute=h; c.a.talk=true; ami.talk=false; const f=new Set(); c.pas(200,o=>f.add(o.B.mOpen.scale.y.toFixed(1))); R.parle=f.size; c.fin(); }
 { const k=i=>{ const c=neuf({},i), v=JSON.stringify(c.o.vi||(c.pas(1),c.o.vi.c)); c.fin(); return v; }; R.meme=k(501)===k(501); R.autres=new Set([501,502,503,504,505].map(k)).size; }
 { const fin=o=>{ for(const k in o.B){ const q=o.B[k].quaternion, p=o.B[k].position, s=o.B[k].scale; if(!Number.isFinite(q.x+q.y+q.z+q.w+p.x+p.y+p.z+s.x+s.y+s.z)) return false; } return true; }, L={};
   for(const g of [...VI_ATTENTE,...VI_FINI,...VI_REPAS]){ const c=neuf({st:VI_REPAS.includes(g)?'eat':VI_FINI.includes(g)?'done':'wait',t:9}); c.pas(30); const G=gsEtat(c.o); G.pg=g; G.pgu=0; let n=0, ok=true; while(G.pg===g&&n<300){ c.pas(1); n++; ok=ok&&fin(c.o); } L[g]=[n,ok&&G.pg!==g]; c.fin(); } R.gestes=L; }
 // les formes de tête (v0.99.93, src/tetes.js) : le coin du crâne ressort, sans excès ; chacun garde la sienne, et yeux et bouche restent posés sur la peau
 { const o=[], F={}; for(const k in TETES){ const T=TETES[k], u=Math.SQRT1_2, c=tetePt(T,HDH[0]*u,HDH[3]+HDH[1]*u,0,[]), w=tetePt(T,HDH[0],HDH[3],0,[])[0], h=tetePt(T,0,HDH[3]+HDH[1],0,[])[1]-HDH[3]; F[k]=+(Math.hypot(c[0]/w,(c[1]-HDH[3])/h)).toFixed(3); } R.formes=F;
   const t=(i,l)=>{ const c=neuf({look:l||{}},i), v=c.o.S.tete, P=c.o.mesh.geometry.attributes.position.array, N=c.o.mesh.geometry.attributes.normal.array; let ok=true; for(const x of P) ok=ok&&Number.isFinite(x); for(let j=0;j<N.length;j+=3) ok=ok&&Math.abs(Math.hypot(N[j],N[j+1],N[j+2])-1)<.01; c.fin(); return ok?v:'faux'; };
   const L=[]; for(let i=600;i<660;i++) L.push(t(i)); R.tetes=[...new Set(L)].sort(); R.tmeme=t(611)===L[11]&&t(1,{fit:WHO_LOOK.o.outfit})===t(2,{fit:WHO_LOOK.o.outfit}); }
 return JSON.stringify(R); })()"""

# un vrai service : on se salue, on se regarde, et rien ne change pour la partie
SERVICE = """(()=>{ window.__t=performance.now(); performance.now=()=>window.__t; gfxRender=function(){}; mepGate=()=>false; incSpawn=()=>false; queueModal=()=>{}; dayOf().t=300; setOpen(true); mode='play'; closeModal(); let sal=0, vus=0, n=0; const faux=new Set(), g=new Set();
 for(let i=0;i<2400;i++){ window.__t+=50; update(.05); if(ui.panel) closeModal(); if(scOn) scOn=null; render(); if(i%4) continue; for(const a of crew.concat(custs)){ const o=aObjs.get(a); if(!o||!o.vi||o.on===false) continue; n++; if(o.vi.q) vus++; if(o.vi.sou>1.2) sal++; if(o.gs.pg&&o.gs.pg.startsWith('a_')) g.add(o.gs.pg); if(Math.abs(o.yaw)>1.6) faux.add('cou'); for(const k in o.B){ const q=o.B[k].quaternion; if(!Number.isFinite(q.x+q.y+q.z+q.w)||Math.abs(q.length()-1)>.01) faux.add(k); } } }
 const s=JSON.stringify(state); return JSON.stringify({n,vus:+(vus/n).toFixed(2),sal,gestes:[...g],faux:[...faux],sauve:!/"hoD":|"blinkT":|"pgT":/.test(s),annonce:state.vi92}); })()"""


async def essai(b, leger):
    n = 'mode léger' if leger else 'qualité normale'
    pg = await (await b.new_context(viewport={'width': 690, 'height': 800} if leger else {'width': 360, 'height': 840})).new_page()
    await pg.add_init_script(init_partie(partie(), leger=leger, extra='' if leger else "localStorage.setItem('bv_lite','0');"))
    R.suivre(pg, n)
    D = DD(pg)
    await charger(pg, jeu_debug(), 1000)
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER)
    e = json.loads(await D(VISAGE))
    R.ok(n + ' : les paupières se ferment et se rouvrent', e['oeil']['ferme'] < -.7 and e['oeil']['ouvert'] > .6, e['oeil'])
    R.ok(n + ' : le regard bouge, et l’iris reste dans l’œil', e['oeil']['sauts'] > 15 and .002 < e['oeil']['large'] <= .0113, e['oeil'])
    R.ok(n + ' : la joie vient peu à peu, la colère la remplace', e['joie'][1] < e['joie'][2] - .2 and e['joie'][2] > .7 and e['colere'][0] > .7 and e['colere'][1] > 3, [e['joie'], e['colere']])
    R.ok(n + ' : l’attente se lit sur le visage', e['attente'][0] < e['attente'][1], e['attente'])
    R.ok(n + ' : le plat arrive : surprise, puis sourire', e['plat'][0] > .5 and e['plat'][1] > .8, e['plat'])
    R.ok(n + ' : celui qui écoute hoche la tête, celui qui parle articule', e['ecoute'] == 1 and e['parle'] >= 4, [e['ecoute'], e['parle']])
    R.ok(n + ' : chacun garde son caractère, différent des autres', e['meme'] and e['autres'] == 5, [e['meme'], e['autres']])
    R.ok(n + ' : chaque petit geste à table se joue et se termine', len(e['gestes']) == 6 and all(v[1] and v[0] > 30 for v in e['gestes'].values()), e['gestes'])
    R.ok(n + ' : des têtes un peu plus carrées, pas trop', len(e['formes']) == 5 and all(1.05 < v < 1.16 for v in e['formes'].values()), e['formes'])
    R.ok(n + ' : plusieurs formes de tête, et chacun garde la sienne', len(e['tetes']) == 5 and 'faux' not in e['tetes'] and e['tmeme'], [e['tetes'], e['tmeme']])
    e = json.loads(await D(SERVICE))
    R.ok(n + ' : en salle, on se regarde et on se salue', e['n'] > 1500 and .05 < e['vus'] < .6 and e['sal'] > 3, e)
    R.ok(n + ' : de petits gestes à table pendant le service', len(e['gestes']) >= 3, e['gestes'])
    R.ok(n + ' : rien ne se déforme', not e['faux'], e['faux'])
    R.ok(n + ' : rien n’est ajouté à la sauvegarde, sauf l’annonce', e['sauve'] and e['annonce'] == 1, e)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await asyncio.gather(essai(b, False), essai(b, True))
        await b.close()
    R.fin()

asyncio.run(main())
