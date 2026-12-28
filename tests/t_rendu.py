# L'affichage allégé de la v0.99.49 : la même image avec huit fois moins de dessins, et plus rien qui se prépare en pleine partie.
#  - les vignettes et la lumière toutes prêtes (src/vignettes.json) correspondent bien au jeu d'aujourd'hui ;
#  - coup de feu de midi : le nombre de dessins par image, l'image et les meubles touchés, comparés à l'ancien affichage au même instant ;
#  - une journée entière : aucune pièce soudée ne bouge toute seule, aucune erreur, aucun programme graphique nouveau, même avec les événements ;
#  - les lampes : on en pose, on les allume, rien n'est à refaire ;
#  - le téléphone reprend la puce graphique puis la rend : l'image revient ; la finesse automatique suit le téléphone ;
#  - les qualités baissées toutes seules avant cette version sont remises une fois, jamais celles choisies par le joueur ; mode léger.
import asyncio, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from commun import D as dbg, PASSER, RACINE, Resultats, charger, init_partie, jeu_debug, navigateur, partie

JEU = jeu_debug()
R = Resultats('affichage allégé')
src = open(os.path.join(RACINE, 'tools', 'mesure_clics.py'), encoding='utf-8').read()      # le joueur automatique de mesure_clics.py
JOUEUR = src[src.index('JOUEUR = r"""') + len('JOUEUR = r"""'):src.index('"""', src.index('JOUEUR = r"""') + 20)]
GRAINE = "(()=>{ let a=7; Math.random=function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })();"
RUSH = "(()=>{ if(!isOpen()) setOpen(true); let g=0; while(g++<40000){ update(.1); if(g%10===9) window.__joueur(); if(ui.panel){ modalQ.length=0; closeModal(); } const h=gameHour(); if(isOpen()&&h>12.3&&h<13.2&&custs.filter(c=>c.sitting).length>=14) break; } for(let k=0;k<80;k++) updFx(.1); floaters=[]; return [g,gameHour().toFixed(2),custs.length].join(); })()"
# deux images du même instant, réduites à 200 points de large : écart moyen (0 à 255) et part des points nettement différents
PHOTO = "(()=>{ parts=[]; lastR=performance.now(); PF.n=0; render(); parts=[]; lastR=performance.now(); PF.n=0; render(); const c=document.createElement('canvas'); c.width=200; c.height=Math.round(200*renderer.domElement.height/renderer.domElement.width); const x=c.getContext('2d'); x.drawImage(renderer.domElement,0,0,c.width,c.height); return x.getImageData(0,0,c.width,c.height).data; })()"
ECART = "((A,B)=>{ let s=0, n=0, m=0; for(let i=0;i<A.length;i+=4){ let d=0; for(let k=0;k<3;k++) d+=Math.abs(A[i+k]-B[i+k]); d/=3; s+=d; m++; if(d>24) n++; } return [+(s/m).toFixed(2),+(100*n/m).toFixed(2)]; })"
IMAGES = "for(let i=0;i<10;i++){ update(.1); render(); }"
# les situations qui demandent d'autres façons de dessiner que la salle de tous les jours
SITUATIONS = [
    ('pluie', "meteoK(); state.meteo.k='pluie'; if(lifeW) lifeW.rain=1; for(let i=0;i<20;i++){ update(.1); meteoFx(.1); render(); }"),
    ('terrasse au soleil', "state.meteo.k='soleil'; if(lifeW) lifeW.rain=0; state.terr={n:3}; " + IMAGES),
    ('anniversaire', "if(ev) evEnd('x'); evStart('anniv'); modalQ.length=0; closeModal(); " + IMAGES), ('critique', "if(ev) evEnd('x'); evStart('critique'); modalQ.length=0; closeModal(); " + IMAGES),
    ('panne de courant', "if(ev) evEnd('x'); evStart('panne'); modalQ.length=0; closeModal(); " + IMAGES), ('imprévus', "for(let i=0;i<14;i++){ try{ incSpawn(); }catch(e){} } " + IMAGES),
    ('soucoupe', "if(ev) evEnd('x'); ovniStart(); ev.pt=5; modalQ.length=0; closeModal(); for(let i=0;i<120;i++){ update(.1); if(i%5===0) render(); if(ui.panel){ modalQ.length=0; closeModal(); } } if(ev) evEnd('x');"),
    ('nuit', "dayOf().t=DAY_LEN*.93; " + IMAGES), ('atelier', "rush=null; modalQ.length=0; closeModal(); setOpen(false); enterEdit(); " + IMAGES), ('meuble choisi', "sel=state.furn[3]; editUI(); " + IMAGES + " exitEdit(); " + IMAGES),
    ('palace Belmont', "enterVisit(); for(let i=0;i<12;i++) render(); exitVisit(); " + IMAGES),
]


async def ouvrir(p, extra='', leger=False, w=300, h=600, passer=True):
    b = await navigateur(p); ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=True, is_mobile=True); pg = await ctx.new_page(); R.suivre(pg)
    await pg.add_init_script(GRAINE + init_partie(partie(), extra="localStorage.setItem('bv_lite','%s'); localStorage.setItem('bv_lang','fr'); %s" % ('1' if leger else '0', extra), leger=leger))
    await charger(pg, JEU, 800); D = dbg(pg); pg.set_default_timeout(300000)
    if passer:
        await D(PASSER); await D(JOUEUR)
    return b, pg, D


async def vignettes(p):
    """Tout est dans le jeu, et ressemble à ce que le jeu photographierait aujourd'hui."""
    b, pg, D = await ouvrir(p, passer=False)
    r = json.loads(await D("JSON.stringify({ok:VIG.ok,reste:vigReste(),sols:FLOORS.every((f,i)=>SWC['f'+i])&&WALLS.every((f,i)=>SWC['w'+i])&&Object.keys(RUGS).every(k=>SWC['r'+k]),qui:Object.keys(WHO_LOOK).filter(k=>PORTRAIT[k]&&!(VIG.qui||{})[k]),lumiere:!!(PRETS&&PRETS.e===1&&ENV.isDataTexture),moteurs:renderer.info.programs.filter(p=>/PMREM|Gaussian/.test(p.name||'')).length,poids:document.getElementById('vig')?1:0})"))
    R.ok('toutes les vignettes et la lumière sont dans le jeu : rien à photographier au lancement', r['ok'] and not r['reste'] and r['sols'] and not r['qui'] and r['lumiere'] and not r['moteurs'] and not r['poids'], r)
    embarquees = await D("JSON.stringify([thumbs,Object.fromEntries(Object.entries(foodThumbs).filter(([k])=>!k.startsWith('who:'))),SWC])"); noms = await D("JSON.stringify(VIG.noms)"); await b.close()
    b, pg, D = await ouvrir(p, "localStorage.setItem('bv_lang','en');", passer=False); fr = json.loads(embarquees)[0]
    r = json.loads(await D("JSON.stringify([LANG,['easel','wo:pCat','wo:calendar'].map(k=>thumbs[k]),thumbs.table])"))
    R.ok('en anglais, les images qui portent des mots sont en anglais', r[0] == 'en' and all(a and a != fr[k] for a, k in zip(r[1], ['easel', 'wo:pCat', 'wo:calendar'])) and r[2] == fr['table'])
    # l'atelier : les enseignes prennent le nom du restaurant
    r = json.loads(await D("(()=>{ const a=thumbs['wo:signR']; modalQ.length=0; closeModal(); if(scOn) scOn=null; enterEdit(); window.__sg=a; return JSON.stringify([state.name,VIG.nom,VIG.noms.length]); })()")); refaites = False
    for _ in range(80):      # (dix enseignes, une à la fois : une seconde ici, bien plus sur une machine lente)
        await pg.wait_for_timeout(250); refaites = await D("thumbs['wo:signR']!==window.__sg&&thumbs['wo:sign'].startsWith('data:image/')")
        if refaites:
            break
    R.ok('à l’atelier, les enseignes portent le nom du restaurant', r[1] == r[0] and r[2] == 10 and refaites, r); await b.close()
    b, pg, D = await ouvrir(p, "localStorage.setItem('bv_vig','0');", passer=False)
    r = json.loads(await pg.evaluate("""async([T,noms])=>{ const A=JSON.parse(T), N=JSON.parse(noms), D=window.__dbg, B=[D('thumbs'),D('foodThumbs'),D('SWC')], c=document.createElement('canvas'), x=c.getContext('2d',{willReadFrequently:true}); c.width=c.height=48; x.imageSmoothingQuality='high'; const mauvais=[], absents=[]; let n=0; window.requestAnimationFrame=()=>0;      // (le jeu s'arrête de dessiner pendant la comparaison)
      const lit=async u=>{ const im=await createImageBitmap(await (await fetch(u)).blob()); x.fillStyle='#fff'; x.fillRect(0,0,48,48); x.drawImage(im,0,0,48,48); return x.getImageData(0,0,48,48).data; };
      for(let i=0;i<3;i++) for(const k in B[i]){ if(k.startsWith('who:')||N.includes(k)) continue; if(!A[i][k]){ absents.push(k); continue; } const a=await lit(A[i][k]), b=await lit(B[i][k]); let s=0; for(let j=0;j<a.length;j++) s+=Math.abs(a[j]-b[j]); s/=48*48*3; n++; if(s>(i===2?9:5)) mauvais.push(k+' '+s.toFixed(1)); } return JSON.stringify({n,absents,mauvais}); }""", [embarquees, noms]))
    R.ok('les vignettes sont à jour (sinon : python3 tools/vignettes.py)', r['n'] > 400 and not r['absents'] and not r['mauvais'], {k: v if k == 'n' else v[:12] for k, v in r.items()})
    e = json.loads(await D("(()=>{ if(!PRETS){ const gl=renderer.getContext(); return JSON.stringify({dessinee:!ENV.isDataTexture,n:renderer.info.programs.length}); } return '{}'; })()"))
    R.ok('sans elles (secours), le jeu les photographie comme avant', e.get('dessinee') and await D("Object.keys(thumbs).length>200"), e); await b.close()


async def salle(p):
    b, pg, D = await ouvrir(p, "localStorage.setItem('bv_prep_test','1');")
    r = json.loads(await D("(()=>{ let n=0; PREP.par=true; while(!PREP.fini&&n++<4000) render(); return JSON.stringify([n,PREP.fini,renderer.info.programs.length]); })()"))
    R.ok('les programmes graphiques sont tous préparés pendant l’accueil', r[1] and r[2] > 30, r); progs = r[2]
    r = await D(RUSH)
    a = json.loads(await D("(()=>{ const L=[]; const f=renderer.render; let n=0; renderer.info.autoReset=false; for(let i=0;i<4;i++){ renderer.info.reset(); render(); L.push(renderer.info.render.calls); } renderer.info.autoReset=true; return JSON.stringify({L,soude:SD.on,clients:custs.filter(c=>c.sitting).length}); })()"))
    R.ok('coup de feu, salle pleine : moins de 280 dessins par image (1 200 avant)', a['soude'] and max(a['L']) < 280 and min(a['L']) > 40, (r, a))
    # la même seconde, avec l'ancien affichage pièce par pièce (l'horloge est arrêtée entre les deux images : sur une machine lente, un client en plein geste aurait bougé)
    await D("(()=>{ window.__u=update; window.__s=spawnPart; update=function(){}; spawnPart=function(){}; return 1; })()")
    TOUCHE = "(()=>{ centerCam(); render(); const L={}; for(const f of state.furn){ const v=new Vector3(f.x+.5,.45,f.y+.5).project(camera), g=pickFurn((v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight); L[f.id]=g?g.id:0; } return JSON.stringify(L); })()"
    t1 = json.loads(await D(TOUCHE))
    e = json.loads(await D("(()=>{ const t=performance.now(), vrai=performance.now; performance.now=()=>t; try{ render(); const A=%s; sdArret(); const B=%s; return JSON.stringify([SD.on,...%s(A,B)]); } finally { performance.now=vrai; } })()" % (PHOTO, PHOTO, ECART))); t2 = json.loads(await D(TOUCHE))
    R.ok('la même image que pièce par pièce', e[0] is False and e[1] < 1.6 and e[2] < 1.0, e)
    n = await D("(()=>{ renderer.info.autoReset=false; renderer.info.reset(); render(); const n=renderer.info.render.calls; renderer.info.autoReset=true; return n; })()")
    R.ok('… et le secours dessine bien tout un par un', n > 500, n)
    R.ok('toucher la salle désigne les mêmes meubles qu’avant', t1 == t2 and sum(1 for k, v in t1.items() if v == int(k)) > len(t1) * .4, {'meubles': len(t1), 'touchés': sum(1 for k, v in t1.items() if v == int(k)), 'différents': [k for k in t1 if t1[k] != t2.get(k)][:10]}); await b.close()
    return progs


async def journee(p):
    b, pg, D = await ouvrir(p, "localStorage.setItem('bv_prep_test','1');", w=200, h=380)
    n0 = json.loads(await D("(()=>{ let n=0; PREP.par=true; while(!PREP.fini&&n++<4000) render(); return JSON.stringify([PREP.fini,renderer.info.programs.length]); })()"))
    # une journée entière, une image de temps en temps, la caméra qui se promène
    r = json.loads(await D("""(()=>{ const pn=performance.now.bind(performance); let dec=0, g=0, n=0, err=0, e0=''; performance.now=()=>pn()+dec; const d0=dayOf().n;
      while(dayOf().n<d0+1&&g++<9000){ for(let k=0;k<4;k++) update(.1); if(g%7===0) window.__joueur(); if(ui.panel&&g%3===0){ modalQ.length=0; closeModal(); } if(scOn) scOn=null; if(!isOpen()) setOpen(true); dec+=33; if(g%6===0){ try{ render(); }catch(e){ err++; e0=String(e.stack).slice(0,300); } n++; } if(g%150===0){ cam.tx=Math.random()*S; cam.tz=Math.random()*(S+14); cam.dist=fitDist()*(.3+Math.random()*.7); cam.yaw=cam.yawT=Math.PI/4+Math.floor(Math.random()*4)*Math.PI/2; } }
      performance.now=pn; centerCam(); return JSON.stringify({pas:g,images:n,jours:dayOf().n-d0,err,e0,tard:SD.tard.slice(0,6),pannes:SD.err,on:SD.on,progs:renderer.info.programs.length}); })()"""))
    R.ok('une journée entière sans panne d’affichage', r['jours'] == 1 and not r['err'] and not r['pannes'] and r['on'], r)
    R.ok('aucune pièce soudée n’a bougé toute seule', not r['tard'], r['tard'])
    for nom, js in SITUATIONS:
        try:
            await D("(()=>{ %s return 1; })()" % js)
        except Exception as e:
            R.ok('situation jouée : ' + nom, False, str(e)[:200])
    r2 = json.loads(await D("JSON.stringify([SD.err,SD.on,renderer.info.programs.length])"))
    R.ok('rien ne s’est préparé en pleine partie : pluie, événements, imprévus, soucoupe, nuit, atelier, palace', n0[0] and not r2[0] and r2[1] and r2[2] <= n0[1] + 1, (n0, r['progs'], r2))
    # les lampes : posées, allumées, retirées
    r = json.loads(await D("""(()=>{ const n0=renderer.info.programs.length, vis=()=>{ let v=0, a=0; scene.traverseVisible(o=>{ if(o.isPointLight){ v++; if(o.intensity>0) a++; } }); return [v,a]; }; dayOf().t=DAY_LEN*.35; render(); const jour=vis(); const nf=nightF; nightF=()=>.9; const ids=[]; let k=0;
      for(let y=1;y<S&&k<3;y++) for(let x=1;x<S&&k<3;x+=2) if(!state.furn.some(f=>Math.abs(f.x-x)<1&&Math.abs(f.y-y)<1)&&!(KR&&x>=KR.x0-1&&x<=KR.x0+KR.w&&y>=KR.y0-1&&y<=KR.y0+KR.d)){ const f={id:uid++,t:['lantern','candles','andon'][k++],x,y,r:0}; state.furn.push(f); ids.push(f.id); } render(); render(); const nuit=vis(); state.furn=state.furn.filter(f=>!ids.includes(f.id)); render(); render(); const apres=vis(); nightF=nf; return JSON.stringify({pose:k,jour,nuit,apres,progs:renderer.info.programs.length-n0}); })()"""))
    R.ok('poser, allumer et retirer des lampes ne fait rien recalculer', r['pose'] == 3 and r['progs'] == 0 and r['jour'][0] == r['nuit'][0] == r['apres'][0] == 8 and r['jour'][1] == 0 and r['nuit'][1] == r['apres'][1] + 3, r)
    # le téléphone reprend la puce graphique (jeu mis de côté), puis la rend ; l'horloge est arrêtée entre les deux photos (la rue bouge toute seule)
    await D("(()=>{ spawnPart=function(){}; window.requestAnimationFrame=()=>0; const t=performance.now(); performance.now=()=>t; window.__A=%s; const gl=renderer.getContext(); window.__lc=gl.getExtension('WEBGL_lose_context'); window.__lc.loseContext(); return 1; })()" % PHOTO); await pg.wait_for_timeout(600)
    await D("(()=>{ window.__lc.restoreContext(); return 1; })()"); await pg.wait_for_timeout(1000)
    for i in range(60):
        if await D("(()=>{ render(); return PREP.et===2; })()"):
            break
        await pg.wait_for_timeout(100)
    e = json.loads(await D("(()=>{ const B=%s; return JSON.stringify([...%s(window.__A,B),renderer.getContext().getError(),IMG.on]); })()" % (PHOTO, ECART)))
    R.ok('retour dans le jeu après que le téléphone a repris la puce graphique : la même image', e[0] < .6 and e[1] < .4 and e[2] == 0 and e[3], e); await b.close()


async def finesse(p):
    b, pg, D = await ouvrir(p, "localStorage.setItem('bv_res_test','1');", w=240, h=460)
    J = """((cpu,gpu,sec)=>{ IMG.s=1; IMG.r11=false; Object.assign(RES,{last:0,ft:0,k:0,etat:'libre',plaf:1,plafT:0,hold:0,eco:0,bon:0,lent:0,vite:false,att:0,rate:0,on:true}); mode='play'; ui.panel=null; let t=1000, fin=t+sec*1000, d=0; const c=GFX.comp; GFX.comp=null; while(t<fin){ const g=gpu*(IMG.r11?.88:1)*(RES.eco?.96:1)*(.3+.7*IMG.s*IMG.s), brut=Math.max(cpu,g); d=Math.ceil(brut/16.7-1e-6)*16.7; t+=d; resMesure(t); } GFX.comp=c; return JSON.stringify([IMG.s,Math.round(1000/d)]); })"""
    await D("(()=>{ gfxRender=function(){}; update=function(){}; return 1; })()"); r = {}
    for nom, c, g in (('bon téléphone', 8, 10), ('puce faible', 10, 34), ('processeur faible', 30, 12)):
        r[nom] = json.loads(await D("%s(%d,%d,120)" % (J, c, g)))
    R.ok('la finesse suit le téléphone : entière s’il suit, plus basse si la puce peine, intacte si c’est le processeur', r['bon téléphone'] == [1, 60] and r['puce faible'][0] < .8 and r['puce faible'][1] == 60 and r['processeur faible'][0] == 1, r); await b.close()


async def qualites(p):
    for nom, extra, attendu in (('baissées toutes seules', "localStorage.setItem('bv_aq','2'); localStorage.setItem('bv_ao','0'); localStorage.setItem('bv_hd','0');", True), ('choisies par le joueur', "localStorage.setItem('bv_qman','1'); localStorage.setItem('bv_aq','2'); localStorage.setItem('bv_ao','0'); localStorage.setItem('bv_hd','0');", False)):
        b, pg, D = await ouvrir(p, extra, w=220, h=420, passer=False)
        r = json.loads(await D("JSON.stringify({hd:HD.on,ao:!!GFX.aoOn,neuf:localStorage.getItem('bv_q49')})"))
        R.ok('qualités %s : %s' % (nom, 'remises à neuf une fois' if attendu else 'gardées'), r['neuf'] == '1' and r['hd'] is attendu and r['ao'] is attendu, r); await b.close()
    b, pg, D = await ouvrir(p, leger=True, w=300, h=600); await D(RUSH)
    r = json.loads(await D("(()=>{ renderer.info.autoReset=false; renderer.info.reset(); render(); const n=renderer.info.render.calls; renderer.info.autoReset=true; const A=%s; return JSON.stringify({n,leger:LITE,soude:SD.on,pannes:SD.err,lumiere:Math.round(A.reduce((s,v)=>s+v,0)/A.length)}); })()" % PHOTO))
    R.ok('mode léger : dessiné en groupe lui aussi', r['leger'] and r['soude'] and not r['pannes'] and 40 < r['n'] < 200 and r['lumiere'] > 60, r); await b.close()


async def main():
    async with async_playwright() as p:
        for f in (vignettes, salle, journee, finesse, qualites):
            if len(sys.argv) > 1 and f.__name__ not in sys.argv[1:]:
                continue
            t = time.time()
            try:
                await f(p)
            except Exception as e:
                R.ok('partie « %s » jouée jusqu’au bout' % f.__name__, False, str(e)[:900])
            print('  (%s : %d s)' % (f.__name__, time.time() - t), flush=True)
    R.fin()
asyncio.run(main())
