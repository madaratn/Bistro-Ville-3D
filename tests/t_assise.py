# Assis sur la chaise et le banc (pas dedans), et les cheveux sous le chapeau (v0.99.48).
import asyncio, json
from playwright.async_api import async_playwright
from commun import dates_des_fetes, Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('assis sur le siège, cheveux sous le chapeau')
SIEGES = """JSON.stringify((()=>{ const out=[]; const ks=Object.keys(FURN).filter(k=>FURN[k].kind==='chair');
 for(const k of ks.concat(['banc'])) for(const kid of [false,true]){ const banc=k==='banc'; let g;
  if(banc) g=makeBench('#c9904f'); else { const s=chairBackDir; chairBackDir=()=>[0,-1]; try{ g=buildFurn(k,{id:9000,t:k,x:0,y:0}); }finally{ chairBackDir=s; } }
  g.updateMatrixWorld(true); let top=0; const v=new Vector3();                      // le plus haut point de l'assise (vers le milieu et l'avant, loin du dossier)
  g.traverse(m=>{ if(!m.isMesh) return; const P=m.geometry.attributes.position, b=[1e9,-1e9,1e9,-1e9,-1e9]; for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld); b[0]=Math.min(b[0],v.x); b[1]=Math.max(b[1],v.x); b[2]=Math.min(b[2],v.z); b[3]=Math.max(b[3],v.z); b[4]=Math.max(b[4],v.y); } if(b[0]<-.08&&b[1]>.08&&Math.abs(b[2]+b[3])<.24&&b[4]<.3) top=Math.max(top,b[4]); });
  const a={id:77,fx:-.5,fy:-.5,x:0,y:0,rot:0,rotT:0,sitting:true,st:banc?'queue':'wait',pat:90,look:randLook(),kidF:kid}; if(banc) a.wspot={ox:0}; else { a.seat={t:k}; a.seatGeo={}; a.sitK=1; }
  const o=makeCharC(a); for(let i=0;i<60;i++) animCharC(a,o,.05,i*.05); o.root.updateMatrixWorld(true); const y=b=>b.getWorldPosition(new Vector3());
  const h=y(o.B.legR), n=y(o.B.shinR), f=y(o.B.footR); out.push([k,kid,+(h.y-.058*o.sc-top).toFixed(3),+n.z.toFixed(3),+f.y.toFixed(3)]); charFree(o); }
 return out; })())"""
CHAPEAUX = """JSON.stringify((()=>{ const out=[]; for(const h of ['santa','nan','toque','bcap','cap','straw','captain']) for(const r of ['short','side','curly','afro','bun','pony','long','bob','pigtails','tuft']){
  const a={id:300,fx:0,fy:0,x:0,y:0,rot:0,look:randLook()}, S=hdSpec(a); S.hr=r; S.hatK=h; S.kid=false; S.hairC='#123456'; const rig=hdRig(S), hc=hdC('#123456'), hy=rig.wp.head; let pire=-1;
  for(const it of hdItems(S,rig.wp,rig.E)){ if(it.c!==hc||it.k!==HDK.hair||it.bm[0]!==HDI.head) continue; const P=it.t.P; for(let i=0;i<it.t.n;i++){ const y=P[i*3+1]+it.at[1]-hy[1]; if(y>.285) pire=Math.max(pire,Math.hypot(P[i*3]+it.at[0]-hy[0],P[i*3+2]+it.at[2]-hy[2])); } }
  out.push([h,r,+pire.toFixed(3)]); } return out; })())"""


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await (await b.new_context(viewport={'width': 360, 'height': 640})).new_page()
        await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_noel','%s');" % next(d for k, c, d in dates_des_fetes() if k == 'noel')))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug()); await D(PASSER)
        await D("(()=>{ update=function(){}; return 1; })()")
        L = json.loads(await D(SIEGES))
        R.ok('les cuisses reposent sur l’assise, sur les %d sièges, adultes et enfants' % (len(L) // 2), len(L) >= 40 and all(-.02 <= x[2] <= .03 for x in L), [x for x in L if not -.02 <= x[2] <= .03][:6])
        R.ok('les genoux arrivent au bord du siège, les pieds pendent au-dessus du sol', all(x[3] >= (.14 if x[1] else .18) and x[4] > .03 for x in L), sorted(L, key=lambda x: x[3])[:3])
        H = json.loads(await D(CHAPEAUX))
        R.ok('aucune mèche ne traverse un chapeau (7 chapeaux, 10 coiffures)', len(H) == 70 and all(x[2] < .16 for x in H), [x for x in H if x[2] >= .16][:6])
        n = json.loads(await D("JSON.stringify(state.staff.map(s=>hdSpec({s,id:s.id*7}).hatK))"))
        R.ok('à Noël, l’équipe porte le bonnet (sauf toques et casquettes)', 'santa' in n and None not in n, n)
        await b.close()
    R.fin()

asyncio.run(main())
