# Mesure de fluidité de Chez Odette : où part le temps d'une image, et ce que la scène demande à la puce graphique.
#
#   python3 tools/mesure_perf.py [hd|lite] [ralenti du processeur=4] [secondes=20]
#
# Le jeu de test (jeu_debug.html) joue un coup de feu de midi (niveau 10, 24 places) sur un écran de téléphone (412×915, 2,6 points
# d'image par point d'écran).
# - Phase A : le processeur est ralenti (4× : l'ordre de grandeur d'un téléphone de milieu de gamme) et le tampon d'image réduit à
#   presque rien, pour ne mesurer que le travail du processeur : temps par image de chaque partie du jeu (logique, synchronisation
#   de la 3D, envoi du rendu, interface), profil des fonctions, temps de mise en page du navigateur.
# - Phase B (hd) : appels de dessin et triangles d'une image, avec et sans ombres, avec et sans effets.
# Ce que l'outil ne mesure pas : le temps de la puce graphique d'un vrai téléphone (la machine de test dessine par logiciel).
# Résultat : un fichier JSON dans le dossier des tests, et un résumé à l'écran.
import asyncio, json, os, sys, collections
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ICI, '..', 'tests'))
from playwright.async_api import async_playwright
from commun import SORTIE, navigateur, init_partie, jeu_debug, charger, D as DD, partie, PASSER
src = open(os.path.join(ICI, 'mesure_clics.py'), encoding='utf-8').read()      # le joueur automatique de mesure_clics.py
JOUEUR = src[src.index('JOUEUR = r"""') + len('JOUEUR = r"""'):src.index('"""', src.index('JOUEUR = r"""') + 20)]

MODE = sys.argv[1] if len(sys.argv) > 1 else 'hd'
RAL = float(sys.argv[2]) if len(sys.argv) > 2 else 4
SEC = int(sys.argv[3]) if len(sys.argv) > 3 else 20
def ligne_du_jeu():
    """Dans la page de test : avant cette ligne, la bibliothèque 3D ; après, le code du jeu."""
    for i, l in enumerate(open(jeu_debug(), encoding='utf-8')):
        if 'var $ = (s) => document.querySelector(s);' in l:
            return i
    return 26830


LIGNE_JEU = ligne_du_jeu()

NOMS = ['frame', 'update', 'render', 'updFx', 'hud', 'calcRating', 'coinTick', 'mpButton', 'save', 'flGarden',
        'rebuildStatic', 'syncTerrace', 'syncFurn', 'mepChairs', 'syncAgents', 'syncSmall', 'updEditVis', 'gfxRender', 'updOverlay', 'wallMarks',
        'momDraw', 'incDraw', 'mepDraw', 'cineTick', 'evFxTick', 'lifeTick', 'updRail', 'viewUpdate', 'doorSign', 'updCam', 'dayTick', 'evTick', 'momTick', 'incTick', 'achTick']
INSTR = """(()=>{ const P=window.__P={t:{},n:{},mx:{},ft:[],on:false,last:0};
 for(const nm of %s){ let f; try{ f=eval(nm); }catch(e){ continue; } if(typeof f!=='function') continue;
  const g=function(){ if(!P.on) return f.apply(this,arguments); const t=performance.now(); if(nm==='frame'){ if(P.last) P.ft.push(t-P.last); P.last=t; }
   try{ return f.apply(this,arguments); } finally{ const d=performance.now()-t; P.t[nm]=(P.t[nm]||0)+d; P.n[nm]=(P.n[nm]||0)+1; if(d>(P.mx[nm]||0)) P.mx[nm]=d; } };
  try{ eval(nm+'=g'); }catch(e){} }
 return Object.keys(P).length; })()""" % json.dumps(NOMS)

SCENE = """JSON.stringify((()=>{ const r={}; let meshes=0, skinned=0, inst=0, instN=0, vis=0, lights=0, shadowL=0, casters=0, sprites=0, tris=0, bones=0, points=0; const mats=new Set(), geos=new Set(), tex=new Map(), mt={};
 scene.traverse(o=>{ if(o.isLight){ lights++; if(o.castShadow) shadowL++; }
  if(o.isSprite) sprites++; if(o.isPoints) points++;
  if(o.isMesh){ meshes++; if(o.isSkinnedMesh){ skinned++; bones+=o.skeleton?o.skeleton.bones.length:0; } if(o.isInstancedMesh){ inst++; instN+=o.count; } if(o.castShadow) casters++;
   const g=o.geometry; if(g){ geos.add(g); const n=g.index?g.index.count/3:(g.attributes.position?g.attributes.position.count/3:0); tris+=n*(o.isInstancedMesh?o.count:1); }
   for(const m of (Array.isArray(o.material)?o.material:[o.material])){ if(!m) continue; mats.add(m); mt[m.type]=(mt[m.type]||0)+1;
    for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap','envMap','bumpMap']){ const t=m[k]; if(t&&t.image){ tex.set(t.uuid,[k,t.image.width||0,t.image.height||0]); } } } } });
 const mu=new Map(); for(const m of mats) mu.set(m.type,(mu.get(m.type)||0)+1);
 const T=[...tex.values()], px=T.reduce((a,t)=>a+t[1]*t[2],0);
 r.objets={meshes,skinned,os:bones,instancies:inst,instances:instN,sprites,points,lumieres:lights,lumieresOmbre:shadowL,projettentOmbre:casters,trianglesScene:Math.round(tris)};
 r.materiaux={uniques:mats.size,parType:Object.fromEntries(mu)}; r.geometries=geos.size;
 r.textures={n:T.length,megapixels:+(px/1e6).toFixed(2),grandes:T.filter(t=>t[1]*t[2]>=512*512).map(t=>t[0]+' '+t[1]+'x'+t[2]).slice(0,12)};
 r.memoire={geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,programmes:renderer.info.programs?renderer.info.programs.length:0};
 r.tampon=[renderer.domElement.width,renderer.domElement.height]; r.pxr=renderer.getPixelRatio(); r.dpr=devicePixelRatio; r.fenetre=[innerWidth,innerHeight];
 r.lite=LITE; r.gfx={on:GFX.on,ok:GFX.ok,ao:!!(GFX.ao&&GFX.ao.enabled),aoOn:GFX.aoOn,hd:HD.on}; r.antialias=renderer.getContext().getContextAttributes().antialias; r.samples=renderer.getContext().getParameter(renderer.getContext().SAMPLES);
 r.ombre={active:renderer.shadowMap.enabled,taille:[sun.shadow.mapSize.x,sun.shadow.mapSize.y],type:renderer.shadowMap.type,auto:renderer.shadowMap.autoUpdate};
 try{ r.passes=GFX.comp?GFX.comp.passes.map(p=>p.constructor.name+(p.enabled===false?' (coupée)':'')):[]; }catch(e){ r.passes=String(e); }
 r.jeu={clients:custs.length,assis:custs.filter(c=>c.sitting).length,equipe:crew.length,heure:+gameHour().toFixed(2),ouvert:isOpen(),places:state.furn.filter(f=>kindOf(f)==='chair').length,meubles:state.furn.length,taille:S};
 r.dom={noeuds:document.getElementsByTagName('*').length,ov:document.getElementById('ov').children.length,rail:document.getElementById('rail').children.length};
 return r; })())"""

# appels de dessin et triangles d'une image complète (toutes passes comprises)
# Depuis la v0.99.38 l'ombre du soleil n'est recalculée qu'une image sur deux : on compte deux images de suite, et on donne la moyenne
# ainsi que les deux valeurs (l'image qui recalcule l'ombre, et l'autre).
INFO = """JSON.stringify((()=>{ const un=()=>{ renderer.info.autoReset=false; renderer.info.reset(); render(); const i=renderer.info.render; const r={appels:i.calls,triangles:i.triangles}; renderer.info.autoReset=true; return r; };
 const a=un(), b=un(), hi=a.appels>=b.appels?a:b, lo=a.appels>=b.appels?b:a;
 return {appels:Math.round((a.appels+b.appels)/2),triangles:Math.round((a.triangles+b.triangles)/2),ombre_recalculee:hi,ombre_gardee:lo}; })())"""

# temps d'une image en rendu logiciel, tout compris (gl.finish attend la fin du dessin) ; moyenne sur n images
FINI = """(n=>{ const gl=renderer.getContext(); let s=0; for(let k=0;k<n;k++){ const t=performance.now(); render(); gl.finish(); s+=performance.now()-t; } return +(s/n).toFixed(1); })"""


def resume_profil(prof, n=28):
    nodes = prof['nodes']; dt = prof['timeDeltas']; samples = prof['samples']
    par = {x['id']: x for x in nodes}
    self_t = collections.Counter()
    for sid, d in zip(samples, dt):
        self_t[sid] += d
    tot = sum(self_t.values()) or 1
    cat = collections.Counter(); fn = collections.Counter()
    for nid, us in self_t.items():
        cf = par[nid]['callFrame']; nom = cf.get('functionName') or '(anonyme)'; ln = cf.get('lineNumber', -1); url = cf.get('url', '')
        if nom in ('(idle)',):
            c = 'inactif'
        elif nom in ('(garbage collector)',):
            c = 'ramasse-miettes'
        elif nom in ('(program)',):
            c = 'navigateur (style, mise en page, composition, GPU)'
        elif not url:
            c = 'natif'
        elif ln < LIGNE_JEU:
            c = 'bibliothèque 3D (three.js)'
        else:
            c = 'code du jeu'
        cat[c] += us
        if c not in ('inactif',):
            fn[(nom, ln + 1, c)] += us
    return {'total_ms': round(tot / 1000), 'categories': {k: round(v / 1000) for k, v in cat.most_common()},
            'fonctions': [(k[0], k[1], k[2][:14], round(v / 1000)) for k, v in fn.most_common(n)]}


async def main():
    res = {'mode': MODE, 'ralenti': RAL, 'secondes': SEC}
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 412, 'height': 915}, device_scale_factor=2.625, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie(), extra="localStorage.setItem('bv_lite','%s'); localStorage.setItem('bv_lang','fr');" % ('1' if MODE == 'lite' else '0'), leger=(MODE == 'lite')))
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await charger(pg, jeu_debug(), 1500)
        D = DD(pg)
        await D(PASSER); await D(JOUEUR)
        # avance jusqu'au coup de feu de midi, salle pleine
        await D("(()=>{ if(!isOpen()) setOpen(true); let g=0; while(g++<40000){ update(.1); if(g%10===9) window.__joueur(); if(ui.panel){ modalQ.length=0; closeModal(); } const h=gameHour(); if(isOpen()&&h>12.3&&h<13.2&&custs.filter(c=>c.sitting).length>=16) break; } return g; })()")
        await D("(()=>{ setInterval(()=>{ try{ window.__joueur(); if(ui.panel){ modalQ.length=0; closeModal(); } const d=dayOf(); if(gameHour()>13.4) d.t-=HOUR_S*1.0; }catch(e){} },1000); return 1; })()")   # le joueur automatique continue ; l'horloge reste à midi
        # l'avance rapide a empilé des effets (pièces qui volent, vapeur, textes flottants) que seules les images affichées font vieillir : on les vide, puis on laisse tourner
        print('effets vidés', await D("(()=>{ const n=[parts.length,floaters.length]; for(let k=0;k<80;k++) updFx(.1); floaters=[]; return JSON.stringify([n,[parts.length,floaters.length]]); })()"))
        await pg.wait_for_timeout(9000)
        res['scene'] = json.loads(await D(SCENE)); res['image'] = json.loads(await D(INFO))
        # ---------- phase B : coût relatif des effets, à la taille du téléphone, en rendu logiciel ----------
        if MODE == 'hd':
            B = {}
            await D("(()=>{ window.__raf=requestAnimationFrame; window.__upd=update; update=function(){}; return 1; })()")    # la simulation s'arrête : même image pour chaque mesure
            B['tout'] = await D(FINI + "(3)")
            B['info_tout'] = json.loads(await D(INFO))
            await D("GFX.ao&&(GFX.ao.enabled=false); 1"); B['sans ombres de contact (AO)'] = await D(FINI + "(3)")
            await D("GFX.bloom&&(GFX.bloom.enabled=false); 1"); B['… et sans lueurs (bloom)'] = await D(FINI + "(3)")
            await D("GFX.on=false; 1"); B['… sans aucun effet (rendu direct)'] = await D(FINI + "(3)"); B['info_direct'] = json.loads(await D(INFO))
            await D("renderer.shadowMap.enabled=false; sun.castShadow=false; scene.traverse(o=>{ if(o.material){ for(const m of (Array.isArray(o.material)?o.material:[o.material])) m.needsUpdate=true; } }); 1")
            B['… et sans ombres portées'] = await D(FINI + "(3)"); B['info_sans_ombre'] = json.loads(await D(INFO))
            await D("optS('res',2); resize(); 1"); B['… et à 60 % de finesse'] = await D(FINI + "(3)")
            await D("optS('res',0); resize(); renderer.shadowMap.enabled=true; sun.castShadow=true; scene.traverse(o=>{ if(o.material){ for(const m of (Array.isArray(o.material)?o.material:[o.material])) m.needsUpdate=true; } }); GFX.on=true; GFX.bloom&&(GFX.bloom.enabled=true); GFX.ao&&(GFX.ao.enabled=true); update=window.__upd; 1")
            await D(FINI + "(2)")
            res['effets_ms_logiciel'] = B
        # ---------- phase A : coût JavaScript par image, CPU ralenti, tampon minuscule ----------
        cdp = await ctx.new_cdp_session(pg)
        await D("(()=>{ window.__pxr=renderer.getPixelRatio(); renderer.setPixelRatio(.12); renderer.setSize(innerWidth,innerHeight,false); try{ if(GFX.comp){ GFX.comp.setPixelRatio(.12); GFX.comp.setSize(innerWidth,innerHeight); } }catch(e){} return 1; })()")
        await D(INSTR)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': RAL})
        await cdp.send('Performance.enable')
        await pg.wait_for_timeout(3000)
        m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 400}); await cdp.send('Profiler.start')
        await D("window.__P.on=true; 1")
        await pg.wait_for_timeout(SEC * 1000)
        P = json.loads(await D("(()=>{ const P=window.__P; P.on=false; return JSON.stringify({t:P.t,n:P.n,mx:P.mx,ft:P.ft}); })()"))
        prof = (await cdp.send('Profiler.stop'))['profile']
        m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        nf = P['n'].get('frame', 1)
        ft = sorted(P['ft'])
        res['images'] = nf
        res['intervalle_ms'] = {'moyen': round(sum(ft) / max(1, len(ft)), 1), 'median': round(ft[len(ft) // 2], 1) if ft else 0, 'p95': round(ft[int(len(ft) * .95)], 1) if ft else 0, 'max': round(ft[-1], 1) if ft else 0}
        res['par_image_ms'] = {k: {'moy': round(P['t'][k] / nf, 2), 'max': round(P['mx'].get(k, 0), 1), 'appels': P['n'][k]} for k in sorted(P['t'], key=lambda k: -P['t'][k])}
        res['navigateur_s'] = {k: round(m1[k] - m0[k], 2) for k in ('ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration') if k in m1}
        res['navigateur_n'] = {k: int(m1[k] - m0[k]) for k in ('LayoutCount', 'RecalcStyleCount') if k in m1}
        res['profil'] = resume_profil(prof)
        res['erreurs'] = errs[:5]
        await b.close()
    sortie = os.path.join(SORTIE, 'perf_%s_%g.json' % (MODE, RAL))
    json.dump(res, open(sortie, 'w'), ensure_ascii=False, indent=1)
    s = res['scene']; nf = res['images']
    print('scène : %d objets, %d personnages articulés, %d matériaux · tampon %s · passes %s' % (s['objets']['meshes'], s['objets']['skinned'], s['materiaux']['uniques'], s['tampon'], s['passes']))
    im = res['image']
    print('une image, en moyenne : %d appels de dessin, %d triangles' % (im['appels'], im['triangles']))
    print('   quand l’ombre du soleil est recalculée : %d appels, %d triangles · sinon : %d appels, %d triangles' % (im['ombre_recalculee']['appels'], im['ombre_recalculee']['triangles'], im['ombre_gardee']['appels'], im['ombre_gardee']['triangles']))
    if res.get('effets_ms_logiciel'):
        print('temps d’une image dessinée par logiciel, en retirant les effets un à un (ordre de grandeur relatif, pas un temps de téléphone) :')
        for k, v in res['effets_ms_logiciel'].items():
            if not k.startswith('info'):
                print('   %-42s %7.1f ms' % (k, v))
    print('processeur ralenti %g× : %.1f ms par image (%d images)' % (RAL, res['par_image_ms']['frame']['moy'], nf))
    for k, v in list(res['par_image_ms'].items())[1:12]:
        print('   %-12s %6.2f ms' % (k, v['moy']))
    c = res['profil']['categories']; actif = sum(v for k, v in c.items() if not k.startswith('navigateur') and k != 'inactif') or 1
    print('répartition : ' + ', '.join('%s %d %%' % (k, round(v / actif * 100)) for k, v in c.items() if not k.startswith('navigateur') and k != 'inactif'))
    print('mise en page et styles du navigateur : %.2f s sur %d s' % (res['navigateur_s'].get('LayoutDuration', 0) + res['navigateur_s'].get('RecalcStyleDuration', 0), SEC))
    print('détail : ' + sortie)

asyncio.run(main())
