# Les mouvements (v0.99.52) : pieds qui ne glissent pas, mains sur ce qu'elles tiennent, os toujours valides ; et chacun garde son visage d'une visite à l'autre.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('mouvements : la marche, les mains, et des visages qui ne changent pas')

# la partie avance image par image, sans attendre l'horloge
OUTILS = """(()=>{ window.__fr=frame; frame=function(){}; window.__t=performance.now(); performance.now=()=>window.__t; gfxRender=function(){};
 window.__pas=(n,h)=>{ for(let i=0;i<n;i++){ window.__t+=h*1000; update(h); if(ui.panel) closeModal(); if(scOn) scOn=null; if(evFx) evFxTick(h); render(); } };
 window.__os=(o,n,d)=>{ const b=o.B[n]; b.updateWorldMatrix(true,false); const v=new Vector3(0,-(d||0),0).applyMatrix4(b.matrixWorld); return [v.x,v.y,v.z]; };
 return 1; })()"""

# (la poêle : une fois le cuisinier installé, après huit dixièmes de seconde pour se tourner et la saisir)
# le cycle de marche est mesuré à vitesse stable, au pas : quand il trottine, il y a un instant où aucun pied ne touche le sol
MARCHE = """(()=>{ const out=[]; let vus=0; for(let tour=0;tour<1500&&vus<400;tour++){ const av=new Map(); for(const a of [...crew,...custs]){ const o=aObjs.get(a); if(o&&o.B&&a.moving&&a.path.length>1&&!a.sitting) av.set(a,[__os(o,'footR'),__os(o,'footL'),a.fx,a.fy,o.root.rotation.y]); }
  __pas(1,1/30); for(const [a,p] of av){ const o=aObjs.get(a); if(!o||!a.moving) continue; const v=Math.hypot(a.fx-p[2],a.fy-p[3])*30; if(v<.6||v>1.3||Math.abs(v-o.spd)>.05||Math.abs(o.root.rotation.y-p[4])>.01||(o.mv||0)<.97) continue; const q=[__os(o,'footR'),__os(o,'footL')]; let m=9; for(let i=0;i<2;i++) m=Math.min(m,Math.hypot(q[i][0]-p[i][0],q[i][2]-p[i][2])*30/v); out.push(m); vus++; } }
 out.sort((a,b)=>a-b); return JSON.stringify({n:out.length,moitie:+out[out.length>>1].toFixed(3),neuf:+out[Math.floor(out.length*.9)].toFixed(3)}); })()"""

MAINS = """(()=>{ const D={plateau:[],poele:[]}, faux=[], vu=new Map(); for(let i=0;i<5000&&(D.plateau.length<120||D.poele.length<250);i++){ __pas(1,1/20); for(const a of crew){ const o=aObjs.get(a); if(!o||!o.B) continue; for(const k in o.B){ const q=o.B[k].quaternion; if(!Number.isFinite(q.x+q.y+q.z+q.w)||Math.abs(q.length()-1)>.01) faux.push(k); }
   const w=o.gs; if(!w) continue; const m=__os(o,'handR',.05);
   if(a.carry&&o.tray.visible&&w.R.w>.99){ const p=new Vector3(); o.tray.getWorldPosition(p); D.plateau.push(Math.hypot(p.x-m[0],p.y-m[1],p.z-m[2])); }
   const la=a.job&&a.job.s==='work'&&a.job.st&&kindOf(a.job.st)==='stove'&&!a.moving; vu.set(a,la?(vu.get(a)||0)+1:0); if(la&&vu.get(a)>16&&w.L.w>.99){ const f=fObjs.get(a.job.st.id), u=f&&f.g.userData; if(u&&u.pL&&u.geste!=='louche'&&!(u.saute>0)){ const g=u.pL, p=new Vector3(g[1],g[2],g[3]); g[0].updateWorldMatrix(true,false); p.applyMatrix4(g[0].matrixWorld); const l=__os(o,'handL',.05); D.poele.push(Math.hypot(p.x-l[0],p.y-l[1],p.z-l[2])); } } } }
 const q=(L,t)=>L.length?+L.sort((a,b)=>a-b)[Math.floor(L.length*t)].toFixed(3):null; return JSON.stringify({plateau:[D.plateau.length,q(D.plateau,.9)],poele:[D.poele.length,q(D.poele,.8)],faux:[...new Set(faux)]}); })()"""

# s'asseoir et se lever : les mains tiennent le dossier tant que la chaise bouge, le client et la chaise avancent ensemble, et aucune chaise ne reste tirée
CHAISE = """(()=>{ const M=[], E=new Map(), T={assis:[],debout:[]}, C={}, vu=new Map(); for(let i=0;i<12000&&(M.length<200||T.assis.length<6||T.debout.length<6);i++){ __pas(1,1/30); for(const c of custs){ const s=c.seq, G=c.seatGeo, o=aObjs.get(c), v=vu.get(c);
   if(!s||!G||!G.ch){ if(v){ T[v.k].push(v.n/30); vu.delete(c); } continue; } const ph=s.ph==='stand'?s.sub:s.ph; if(ph==='walk'||ph==='turn'||!ph) continue; if(!v) vu.set(c,{k:s.ph==='stand'?'debout':'assis',n:1}); else v.n++; C[ph]=(C[ph]||0)+1;
   const f=fObjs.get(G.ch.id); if(!f||!o||!o.gs||o.on===false) continue; const g=f.g.position;
   if((ph==='pull'||ph==='push')&&c.reachW>.99&&s.t>.35&&s.t<.8&&!c.kidF) for(const [n,w] of [['handR',o.gs.R],['handL',o.gs.L]]){ if(w.w<.99) continue; const h=__os(o,n,.05), u=(h[0]-g.x)*G.d[0]+(h[2]-g.z)*G.d[1]; M.push(Math.abs(u+.145)); }
   if(ph==='scoot'||ph==='back'){ const r=o.root.position, u=(r.x-g.x)*G.d[0]+(r.z-g.z)*G.d[1], m=E.get(s)||[u,u]; E.set(s,[Math.min(m[0],u),Math.max(m[1],u)]); } } }
 M.sort((a,b)=>a-b); const libres=(__pas(20,1/30),state.furn).filter(f=>kindOf(f)==='chair'&&f.pull>.01&&!custs.some(c=>c.seq&&c.seatGeo&&c.seatGeo.ch===f)).length; return JSON.stringify({mains:[M.length,+(M[Math.floor(M.length*.8)]||9).toFixed(3)],ecart:E.size?+Math.max(...[...E.values()].map(m=>m[1]-m[0])).toFixed(3):9,assis:Math.max(...T.assis),debout:Math.max(...T.debout),phases:C,libres}); })()"""

VISITES = """(()=>{ const out={}; for(const [k,qui] of [['critique','c'],['rosa','r'],['hygiene',null]]){ const L=[]; for(let i=0;i<4;i++){ if(ev) evEnd('x'); if(evFx) evFxEnd(); evStart(k); modalQ.length=0; closeModal(); __pas(4,1/30); const a=evFx&&evFx.acts[0], o=a&&aObjs.get(a); L.push(a?JSON.stringify(hdSpec(a)):'absent'); if(k==='critique'&&!i){ __pas(500,1/30); out.carnet=!!(o.outil2&&o.outil2.visible&&o.outil2.parent===o.B.handL); } }
  out[k]={differents:new Set(L).size,absent:L.includes('absent'),portrait:qui?L[0]===JSON.stringify(hdSpec({id:WHO_LOOK[qui].id,s:{id:WHO_LOOK[qui].id,role:WHO_LOOK[qui].role||'story',outfit:WHO_LOOK[qui].outfit}})):null}; }
 out.voisin=new Set([11,222,3333].map(id=>JSON.stringify(hdSpec({id,look:Object.assign(randLook(),{fit:WHO_LOOK.a.outfit})})))).size; return JSON.stringify(out); })()"""


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await (await b.new_context(viewport={'width': 360, 'height': 840})).new_page()
        await pg.add_init_script(init_partie(partie(), leger=False))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1200)
        await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
        await D(OUTILS)
        e = json.loads(await D(MARCHE))
        R.ok('en marchant, le pied posé reste sur place', e['n'] > 200 and e['moitie'] < .2 and e['neuf'] < .5, e)
        e = json.loads(await D(MAINS))
        R.ok('la main est sous le plateau', e['plateau'][0] > 50 and e['plateau'][1] < .16, e)
        R.ok('la main tient la queue de la poêle', e['poele'][0] > 100 and e['poele'][1] < .1, e)
        R.ok('aucun os ne se déforme', not e['faux'], e['faux'])
        e = json.loads(await D(CHAISE))
        R.ok('les deux mains tiennent le dossier pendant que la chaise bouge', e['mains'][0] > 100 and e['mains'][1] < .1, e)
        R.ok('le client avance et recule avec sa chaise', e['ecart'] < .06, e['ecart'])
        R.ok('chaque étape se joue : tirer, contourner, s’asseoir, se rapprocher, reculer, se lever, remettre', all(e['phases'].get(k) for k in ('pull', 'tour', 'sit', 'scoot', 'back', 'up', 'push')), e['phases'])
        R.ok('… en moins de quatre secondes, et aucune chaise ne reste tirée', e['assis'] < 4 and e['debout'] < 4 and e['libres'] == 0, e)
        e = json.loads(await D(VISITES))
        R.ok('Mme Fourchette est la même à chaque visite, et comme sur son portrait', e['critique'] == {'differents': 1, 'absent': False, 'portrait': True}, e['critique'])
        R.ok('… son carnet est dans sa main', e['carnet'], e)
        R.ok('Rosa et l’inspecteur aussi gardent leur visage', e['rosa'] == {'differents': 1, 'absent': False, 'portrait': True} and e['hygiene']['differents'] == 1 and not e['hygiene']['absent'], e)
        R.ok('un voisin invité à dîner garde le sien', e['voisin'] == 1, e['voisin'])
        await b.close()
    R.fin()

asyncio.run(main())
