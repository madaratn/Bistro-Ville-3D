# Les bistrots voisins vivent (v0.99.42) : en visite, une équipe au travail et des clients, simulés pour de bon.
# Le plus important se vérifie au retour : la partie du joueur doit être exactement là où il l'a laissée. Le test prend donc une
# empreinte complète avant la visite (l'état sauvegardé, le monde en cours, et toutes les variables globales du jeu), une autre
# après, et les compare. Il vérifie aussi que rien n'est écrit dans la sauvegarde pendant la visite, qu'aucun message, fenêtre ou
# récompense ne s'affiche, que la carte de voyage couvre bien la construction de la salle, et que le service reprend ensuite.
#
# Ce qui appartient au joueur ne le suit pas chez le voisin : sa terrasse et ses clients attablés, les passants qui venaient chez
# lui, l'événement en cours (panne de courant, car de touristes). Tout cela est mis de côté tel quel et retrouvé au retour.
# Le test visite aussi le bistrot d'un vrai joueur, plus grand que le mien (aménagement reçu du réseau, demandé une seule fois).
#
#   python3 tests/t_voisins.py            VOISINS_CAPTURES=dossier : des images de la visite · VOISINS_TAILLE=690x800 : autre écran
#                                         VOISINS_IPS=2 : deux images par seconde, comme sur une machine très lente
import asyncio, json, os, re, sys, time, traceback
from playwright.async_api import async_playwright
from commun import SORTIE, JEU_PROD, Resultats, jeu_debug, navigateur, init_partie, partie, D as DD, charger, PASSER

R = Resultats('bistrots voisins vivants, partie du joueur intacte')
CAP = os.environ.get('VOISINS_CAPTURES')
LARG, HAUT = [int(x) for x in os.environ.get('VOISINS_TAILLE', '412x880').split('x')]
# VOISINS_IPS=2 : le jeu ne dessine plus que deux images par seconde, pour imiter une machine très lente (celle de GitHub en dessine trois ou quatre)
IPS = float(os.environ.get('VOISINS_IPS', '0'))
LENT = "(()=>{ const raf=window.requestAnimationFrame.bind(window), pas=%d; window.requestAnimationFrame=cb=>setTimeout(()=>raf(cb),pas); window.cancelAnimationFrame=id=>clearTimeout(id); })();" % max(0, round(1000 / IPS - 16)) if IPS > 0 else ''


def noms_globaux():
    """Les variables de premier niveau du jeu (dans la page de test, le code n'est pas compressé)."""
    L = open(jeu_debug(), encoding='utf-8', errors='replace').read().split('\n')
    deb = next(i for i, l in enumerate(L) if 'var $ = (s) => document.querySelector(s);' in l)
    ind = len(L[deb]) - len(L[deb].lstrip())
    noms = []
    for l in L[deb:]:
        if len(l) - len(l.lstrip()) != ind:
            continue
        m = re.match(r'\s*(?:var|let|const)\s+([A-Za-z_$][\w$]*)\s*(=|;)', l)
        if m:
            noms.append(m.group(1))
    return sorted(set(noms))


# Une photographie du jeu : chaque variable globale, résumée (4 niveaux de profondeur ; les objets 3D, le DOM et les fonctions
# ne comptent pas). Deux photographies se comparent nom par nom.
PHOTO = r"""(noms=>{ const ser=(v,d)=>{ if(v===null) return null; if(v===undefined) return '∅'; const t=typeof v; if(t==='number') return Number.isFinite(v)?+v.toFixed(3):String(v); if(t==='string') return v.length>120?v.slice(0,120)+'…'+v.length:v;
   if(t==='boolean') return v; if(t==='function'||t==='symbol') return 'ƒ'; if(typeof Node!=='undefined'&&v instanceof Node) return 'dom';
   if(v.look!==undefined||(v.s&&v.path!==undefined)) return 'personnage '+(v.s?'équipe '+v.s.id:(v.kind||'client')+' '+v.id);
   if(v.isObject3D||v.isMaterial||v.isBufferGeometry||v.isTexture||v.isColor||v.isVector3||v.isWebGLRenderer||v.isBufferAttribute) return '3d'; if(v instanceof Promise||v instanceof WeakMap||v instanceof AudioNode||(typeof AudioContext!=='undefined'&&v instanceof AudioContext)) return 'x';
   if(d>=4) return Array.isArray(v)?'['+v.length+']':v instanceof Map?'M'+v.size:v instanceof Set?'S'+v.size:'{…}';
   if(v instanceof Map) return {M:[...v].slice(0,300).map(([k,x])=>[ser(k,d+1),ser(x,d+1)])}; if(v instanceof Set) return {S:[...v].slice(0,300).map(x=>ser(x,d+1))};
   if(Array.isArray(v)) return v.slice(0,300).map(x=>ser(x,d+1)).concat(v.length>300?['…'+v.length]:[]);
   if(ArrayBuffer.isView(v)) return 'ta'+v.length; const o={}; let n=0; for(const k of Object.keys(v)){ if(n++>80){ o['…']=Object.keys(v).length; break; } o[k]=ser(v[k],d+1); } return o; };
  const P={}; for(const nm of noms){ let v; try{ v=eval(nm); }catch(e){ continue; } if(typeof v==='function') continue; try{ P[nm]=JSON.stringify(ser(v,0)); }catch(e){ P[nm]='!'+e.message; } } window.__photos=(window.__photos||[]); window.__photos.push(P); return Object.keys(P).length; })"""
COMPARE = r"""((a,b,ign)=>{ const A=window.__photos[a], B=window.__photos[b], D=[]; for(const k of Object.keys(A)){ if(ign.includes(k)||/^_sd/.test(k)) continue; const x=A[k]||'', y=B[k]||''; if(x!==y){ let i=0; while(i<x.length&&i<y.length&&x[i]===y[i]) i++;
   D.push([k,'…'+x.slice(Math.max(0,i-70),i+50),'…'+y.slice(Math.max(0,i-70),i+50)]); } } return JSON.stringify(D); })"""
# Ce qui change de toute façon pendant qu'on regarde ailleurs (l'horloge, la caméra, la rue qui vit, les caches d'affichage,
# les compteurs d'identifiants) et qui n'appartient pas à la partie du joueur.
IGNORE = ['VZ', 'imVu', 'cam', 'last', 'acc', 'gAcc', 'saveAcc', 'uid', 'occVer', 'oxC', 'TRF', 'toastT', 'AQ', 'PF', 'FL', 'ptrs', 'drag', 'moved', 'parts', 'cars', 'steamAcc', 'city', 'lifeA', 'life', 'lifeW', 'lifeRoadBusy',
          'evA', 'fObjs', 'aObjs', 'tObjs', 'iObjs', 'tableItems', 'readyAt', 'cookAt', 'cookInfo', 'ghostChairs', 'ovEls', 'ovUsed', 'momEls', 'incEls', 'mepEls', 'mepGs', 'wallEls', 'statAnim', 'streetLights',
          'viewStale', 'railT', 'vOff', 'kdsT', 'agHors', 'agTri', 'signState', '_tSeat', '_bkCache', 'icoMemo', 'LGC', 'thumbs', 'foodThumbs', 'foodImgs', 'NET', 'MP', 'MUS', 'CM', 'AC', 'VOL', 'BK', 'ERRS', 'errT', 'majT',
          'TERR', 'terrSp', 'occ', 'occ2', 'KR', 'S', 'DX', 'DXO', 'ui', 'modalQ', 'dlg', 'hudT', 'goalAt', 'incHudT', 'incFxA', 'achT0', 'achNudT', 'tipT', 'tipBusyT', 'mepVT', 'mepFxT', 'noelBtnT', 'nlWT', 'nlSnow', 'f2FwT', 'F2',
          'ovR', 'ovRT', 'elBrkT', 'flowF', 'coinD', 'cfN', 'rateHitT', 'advT', 'momScanT', 'homeT', 'appQuitT', 'watch', 'cineDirt', 'cinePaceT', 'showSt', 'belSunSave', 'visit', 'khd', 'edWas', 'floorDetC', 'kdsCv', 'kdsTex',
          'popAt', 'binOpen', 'BUST', '_bkRel', 'carT', 'incHud', 'lastR', 'floaters', 'icoRe', 'lifePlaneT', 'lifeSay', 'statKey', 'state', 'evFx', 'cityKey', 'crew', 'custs', 'incs', '_sc', '_mdH', '_m', '_g', '_et', '_em', '_mats2', '_hdC', 'HD', 'GFX', 'WNC', 'SWC', 'FCELLC', 'ARTC', 'ARTM', 'RUGM', 'CHK', 'LIT', 'HD_BM', 'HDI', 'scFaceC', 'FOOD_PROTO', 'FOOD_KEYS',
          'LAMPES', 'SD', 'SDF', 'SDG', 'SDP', 'FOU', 'PREP', 'IMG', 'RES', 'RUE']      # (v0.99.49 : l'affichage en groupe garde ses recettes et ses places ; ses brouillons de calcul commencent par _sd)
# (v0.99.52 : les brouillons de calcul de src/gestes.js, réécrits en entier pour chaque personnage à chaque image)
# le potager 3D : son compte à rebours d'affichage tourne en boucle (toutes les demi-secondes) ; les parcelles elles-mêmes sont dans l'état sauvegardé, comparé à part
IGNORE += ['JD']
IGNORE += ['GSD', 'gsAngles', '_gsc', '_gf', '_gm4', '_e'] + ['_q' + x for x in 'b s c e a f h 1 2 i'.split()]
# Ce que l'affichage anime à chaque image, même quand le service est arrêté : un personnage finit de se tourner (rot rejoint rotT
# en douceur). Le test termine donc ce mouvement au moment où il arrête le service ; il reste une tolérance d'un vingtième de radian
# sur ce champ-là, par prudence. Tout le reste doit être identique.
TOURNE = {'rot': .05}


def pareil(k, a, b):
    if a == b:
        return True
    return k in TOURNE and isinstance(a, (int, float)) and isinstance(b, (int, float)) and abs(a - b) <= TOURNE[k]
# L'état sauvegardé du joueur, à l'exception de ce qui suit l'horloge réelle (énergie qui revient, date de sauvegarde).
# Ne comptent pas non plus : le compteur qui demande de redessiner la salle (tv), et les petites surprises de la rue (lifeHint…).
ETAT = "JSON.stringify((()=>{ const s=JSON.parse(JSON.stringify(state)); delete s.lastSave; delete s.tv; if(s.en) delete s.en.t; for(const k of Object.keys(s)) if(/^lifeHint/.test(k)) delete s[k]; return s; })())"
# (La note affichée est recalculée par le jeu deux fois par seconde de jeu, à partir de l'état : sur une machine lente, elle peut être
# en retard d'un calcul au moment du relevé. On la recalcule donc avant chaque relevé, pour comparer deux notes à jour.)
MONDE = """JSON.stringify((()=>{ try{ calcRating(); }catch(e){} return {clients:custs.map(c=>[c.id,c.st,+c.x.toFixed(2),+c.y.toFixed(2),c.sitting?1:0,c.seat?c.seat.id:0,c.order?c.order.dish:'',+(c.pat||0).toFixed(1),+(c.t||0).toFixed(2)]),equipe:crew.map(a=>[a.s.id,a.s.role,+a.x.toFixed(2),+a.y.toFixed(2),a.job?Object.keys(a.job).join():'',a.carry||'']),
 commandes:orders.map(o=>[o.c&&o.c.id,o.dish,o.st,o.si||0]),boissons:drinkOrders.map(d=>[d.c&&d.c.id,d.k,d.st]),sales:[...dirty],dechets:trash.map(t=>[t.id,t.x,t.y]),objets:items.map(i=>[i.id,+i.t.toFixed(2)]),bulles:moms.map(m=>[m.id,m.k]),
 feux:[...stoveBusy],menage:[...cleaning],bar:[...barBusy],vaisselle:[...dishStack],libres:[...freeSince].length,note:+rating.toFixed(4),simT:+simT.toFixed(3),spawnT:+spawnT.toFixed(3),itemT:+itemT.toFixed(3),rush:!!rush,ev:ev?ev.k:null,recompenses:rwQ.length,succes:achQ.length,
 imprevus:incs.map(I=>[I.id,I.k,I.n||0,I.need||0,+(I.t||0).toFixed(2),+(I.T||0).toFixed(2),I.done?1:0,I.f?I.f.id:0,I.c?I.c.id:0,I.x||0,I.y||0]),casses:[...incBroken],fumees:incSmoke.map(s=>[s.f.id,+s.t.toFixed(2)])}; })())"""
# Ce qui reste chez le joueur : sa terrasse (tables, clients attablés, commandes), les passants de sa rue, l'événement en cours.
DEHORS = """JSON.stringify({terrasse:!!(TERR.root&&TERR.root.visible),places:TERR.seats.map(s=>[s.busy?1:0,s.w&&s.w.sit?1:0,s.ord?s.ord.k:'',s.ord&&s.ord.served?1:0,s.ord?+s.ord.t.toFixed(2):0]),
 boissons:[...TERR.sp.values()].filter(o=>o.visible).length,rue:city.walkers.map(w=>[w.id,+w.fx.toFixed(2),+w.fy.toFixed(2),w.sit?1:0,w.end||'']),
 ev:ev?[ev.k,+ev.t.toFixed(2)]:null,fx:evFx?[evFx.k,evFx.objs.length,evFx.objs.filter(o=>o.visible).length,evFx.acts.length]:null,figurants:evA.length,noir:document.body.classList.contains('blackout')})"""
# Chaque personnage (clients et équipe), champ par champ : nombres, textes, oui/non ; pour un champ qui est un objet (sa table, sa
# commande, son trajet, sa tâche), une signature : l'identifiant de l'objet, ou ses clés et ses valeurs simples, ou le contenu d'une liste.
PERSOS = """JSON.stringify((()=>{ const R={}, simple=v=>{ const t=typeof v; return t==='number'?(Number.isFinite(v)?+v.toFixed(3):String(v)):(t==='string'||t==='boolean'||v===null)?v:undefined; };
  const sig=v=>{ if(Array.isArray(v)) return 'liste '+v.length+' '+JSON.stringify(v.slice(0,12).map(x=>Array.isArray(x)?x.map(simple):(x&&typeof x==='object')?(x.id!==undefined?'#'+x.id:Object.keys(x).sort().join()):simple(x)));
    if(v&&v.isObject3D) return '3d'; if(typeof v==='function') return 'ƒ'; if(v instanceof Map||v instanceof Set) return 'ens '+v.size;
    if(v&&typeof v==='object'&&(v.look!==undefined||(v.s&&v.path!==undefined))) return 'personnage '+(v.s?'équipe '+v.s.id:(v.kind||'client')+' '+v.id);
    if(v&&typeof v==='object'){ const o={}; for(const k of Object.keys(v).sort()){ const x=v[k], y=simple(x); o[k]=y!==undefined?y:(x&&typeof x==='object'&&x.id!==undefined)?'#'+x.id:Array.isArray(x)?'liste '+x.length:typeof x; } return (v.id!==undefined?'#'+v.id+' ':'')+JSON.stringify(o).slice(0,400); } return String(v); };
  for(const a of custs.concat(crew)){ const o={}; for(const k of Object.keys(a)){ const v=a[k], y=simple(v); o[k]=y!==undefined?y:sig(v); } R[(a.s?'équipe ':'client ')+(a.s?a.s.id:a.id)]=o; } return R; })())"""
VISITE = """JSON.stringify((()=>{ const ch=crew.filter(a=>a.s.role==='chef'), wa=crew.filter(a=>a.s.role==='waiter'); const h={}; for(const c of custs) h[c.st]=(h[c.st]||0)+1;
 return {on:VZ.on,mode:mode,carte:!!(document.getElementById('vzc')&&document.getElementById('vzc').classList.contains('on')),persos:agentRoot.visible,chefs:ch.length,serveurs:wa.length,clients:custs.length,assis:custs.filter(c=>c.sitting).length,mangent:custs.filter(c=>c.st==='eat').length,
  etats:h,auTravail:crew.filter(a=>a.job).length,enCuisine:ch.filter(a=>a.job&&['work','go','bring'].includes(a.job.s)).length,commandes:orders.length,servis:state.served,nom:state.name,niveau:state.level,carteDuJour:state.menu.length,
  toast:!!(document.querySelector('#toast.on')),fenetre:ui.panel||'',file:modalQ.length,recompense:!!(document.querySelector('#rw.on')),barre:!!document.querySelector('#vbar:not(.hide)'),hud:getComputedStyle(document.getElementById('bottom')).opacity,
  erreurs:VZ.err,heure:+gameHour().toFixed(1),taille:S,feux:state.furn.filter(f=>['stove','oven'].includes(kindOf(f))).length,plans:state.furn.filter(f=>kindOf(f)==='prep').length,
  terrasse:!!(TERR.root&&TERR.root.visible),boissonsTerr:[...TERR.sp.values()].filter(o=>o.visible).length,passantsTerr:city.walkers.filter(w=>w.venue&&w.venue.ours).length,rue:city.walkers.length,
  noir:document.body.classList.contains('blackout'),fx:evFx?evFx.k:null,figurants:evA.length,ev:ev?ev.k:null,rueBatie:cityKey===S}; })())"""


async def attendre(pg, D, cond, ms=15000, pas=150):
    """Attend qu'une expression du jeu soit vraie ; rend le temps passé (ms), ou None."""
    t = 0
    while t <= ms:
        if await D(cond):
            return t
        await pg.wait_for_timeout(pas); t += pas
    return None


async def main():
    for etape in (visite, publie):
        try:
            await etape()
        except Exception:      # les vérifications déjà faites restent affichées, avec l'endroit où le test s'est arrêté
            R.ok('le test va jusqu’au bout (%s)' % etape.__name__, False, ' | '.join(l.strip() for l in traceback.format_exc().splitlines()[-4:])[:900])
    R.fin()


async def publie():
    """La même visite dans le jeu publié (code compressé, aucun outil de test) : on passe par l'écran, comme un joueur."""
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': LARG, 'height': HAUT}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        # une partie où les annonces de l'histoire sont déjà vues et le registre signé (on ne peut pas les passer par le code, ici) :
        # il ne reste à l'arrivée que « Quoi de neuf ? » et les fenêtres qui la suivent
        P = json.loads(partie()); P.update({'n96': 1, 'n97': 1, 'n99': 1, 'saga5': 1, 'rap': 0, 'me': {'n': 'Sam', 'g': 'm'}, 'lastSave': int(time.time() * 1000)})
        await pg.add_init_script(init_partie(json.dumps(P), "localStorage.setItem('bv_lang','en');"))      # en anglais : la carte de voyage est traduite
        alertes = []
        pg.on('console', lambda m: alertes.append(m.text[:200]) if m.type in ('warning', 'error') and ('voisins' in m.text or 'TypeError' in m.text or 'ReferenceError' in m.text) else None)
        pg.on('pageerror', lambda e: alertes.append('erreur : ' + str(e)[:200]))
        await charger(pg, JEU_PROD, 2000)
        js = lambda code: pg.evaluate(code)

        async def jusqua(cond, ms=25000):
            t = 0
            while t <= ms:
                if await js(cond): return True
                await pg.wait_for_timeout(150); t += 150
            return False
        # on ferme ce qui s'ouvre à l'arrivée (« Quoi de neuf ? », rappel de l'histoire, conseils), puis : Ville, un voisin, « Visiter »
        ECRAN = "(()=>{ const c=document.getElementById('vzc'), sc=document.getElementById('sc'), m=document.getElementById('modal'); return {carte:!!(c&&c.classList.contains('on')),corps:document.body.className,scene:!!(sc&&!sc.classList.contains('hide')),fenetre:m&&!m.classList.contains('hide')?document.getElementById('mt').textContent:'',barre:!!document.querySelector('#vbar:not(.hide)')}; })()"
        calme = 0
        for _ in range(120):      # les fenêtres de l'arrivée s'enchaînent (150 ms entre deux, 400 ms avant une scène) : on attend deux secondes et demie sans rien d'ouvert
            libre = await js("(()=>{ const sc=document.getElementById('sc'); if(sc&&!sc.classList.contains('hide')){ sc.click(); return false; } const m=document.querySelector('#modal:not(.hide)'); if(m){ const x=m.querySelector('[data-a=\"close\"],.x,#mx'); if(x) x.click(); return false; } return !!document.getElementById('sVille'); })()")
            calme = calme + 1 if libre else 0
            if calme >= 10: break
            await pg.wait_for_timeout(250)
        await js("document.getElementById('sVille').click()")
        ouvert = await jusqua("!!document.querySelector('#modal:not(.hide) .vB.npc')", 15000)
        await js("document.querySelector('#modal .vB.npc').click()")
        fiche = await jusqua("!!document.querySelector('#modal:not(.hide) [data-a=\"vvisit\"]')", 8000)
        R.ok('jeu publié : la Ville s’ouvre, la fiche d’un voisin propose « Visiter »', ouvert and fiche, (ouvert, fiche))
        await js("document.querySelector('#modal [data-a=\"vvisit\"]').click()")
        carte = await js("(()=>{ const c=document.getElementById('vzc'); return c&&c.classList.contains('on')?c.innerText.replace(/\\s+/g,' ').trim():''; })()")
        R.ok('jeu publié : la carte de voyage s’affiche tout de suite, dans la langue du joueur', carte.upper().startswith('ON THE WAY TO') and 'LEVEL' in carte.upper(), carte)
        arrive = await jusqua("document.body.classList.contains('mpvis')&&!document.getElementById('vzc').classList.contains('on')&&!!document.querySelector('#vbar:not(.hide)')")
        await pg.wait_for_timeout(1500)
        R.ok('jeu publié : on arrive chez un voisin qui vit, sans erreur', arrive and await js("document.body.classList.contains('vzvie')") and not alertes, (alertes[:3], await js(ECRAN)))
        if CAP: os.makedirs(CAP, exist_ok=True); await pg.screenshot(path=os.path.join(CAP, 'publie_voisin.jpg'), type='jpeg', quality=72)
        await pg.wait_for_timeout(2500)
        await js("document.querySelector('#vbar [data-vb=\"quit\"]').click()")
        carte = await js("(()=>{ const c=document.getElementById('vzc'); return c&&c.classList.contains('on')?c.innerText.replace(/\\s+/g,' ').trim():''; })()")
        rentre = await jusqua("!document.body.classList.contains('showroom')&&!document.getElementById('vzc').classList.contains('on')")
        await pg.wait_for_timeout(1200)
        etat = await js("({vie:document.body.classList.contains('vzvie'),ville:!!document.querySelector('#modal:not(.hide) .vMap'),titre:document.getElementById('mt').textContent,hud:getComputedStyle(document.getElementById('bottom')).opacity})")
        R.ok('jeu publié : « Go home » ramène chez soi derrière la même carte, la Ville se rouvre, sans erreur', carte.upper().startswith('BACK TO') and rentre and not etat['vie'] and etat['ville'] and not alertes, (carte, etat, alertes[:3]))
        await b.close()


async def visite():
    noms = noms_globaux()
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': LARG, 'height': HAUT})
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','fr');"))
        if LENT:
            await pg.add_init_script(LENT)
        R.suivre(pg)
        await charger(pg, jeu_debug())
        D = DD(pg)
        await D(PASSER)
        # ---- un service en cours : clients assis, commandes en cuisine, boissons, une table sale ----
        await D("(()=>{ if(!isOpen()) setOpen(true); let g=0; while(g++<9000&&!(custs.filter(c=>c.sitting).length>=4&&orders.length>=2&&dirty.size>=1)){ update(.1); if(ui.panel){ modalQ.length=0; closeModal(); } } modalQ.length=0; closeModal(); return 1; })()")
        # ---- une terrasse avec du monde (il est 10 h 30, grand soleil), puis une panne de courant ----
        tr = json.loads(await D("""JSON.stringify((()=>{ state.terr={n:2}; dayOf().t=DAY_LEN*(10.5-8)/15; meteoK(); state.meteo.k='soleil'; if(lifeW) lifeW.rain=0; let g=0;
          while(g++<8000&&!(TERR.seats.some(s=>s.w&&s.w.sit&&s.ord)&&city.walkers.some(w=>!w.sit)&&custs.filter(c=>c.sitting).length>=5&&orders.length>=3&&dirty.size>=1)){ update(.1); meteoFx(.1); if(ui.panel){ modalQ.length=0; closeModal(); } }
          modalQ.length=0; closeModal(); if(ev) evEnd('test'); evStart('panne'); return {pas:g,places:TERR.seats.length,attables:TERR.seats.filter(s=>s.w&&s.w.sit).length,heure:+gameHour().toFixed(2)}; })())"""))
        await pg.wait_for_timeout(1500)
        await D("(()=>{ if(evFx) evFx.t=1.6; return 1; })()"); await pg.wait_for_timeout(1500)      # la panne est installée : salle dans le noir, bougies allumées
        # le service s'arrête là : on compare le même instant avant et après (la terrasse et la rue aussi sont figées)
        await D("(()=>{ window.__upd=update; update=function(){}; window.__mfx=meteoFx; meteoFx=function(){}; mpS(); state.rugs=state.rugs||[]; for(const a of custs.concat(crew)) if(!a.moving&&a.rotT!==undefined&&a.rot!==undefined) a.rot=a.rotT; return 1; })()")
        await pg.wait_for_timeout(900)
        # Le service est arrêté, mais l'affichage continue d'animer les personnages : un client servi remercie d'un signe de tête
        # (thankT), un autre finit de se tourner… Sur une machine lente, ces gestes durent plusieurs secondes. On attend donc que deux
        # relevés pris à une seconde d'écart soient identiques. Un champ qui bouge encore après vingt secondes change tout seul : il
        # ne dit rien de la visite, on ne le compare pas (même règle plus bas pour les variables globales du jeu).
        seuls = set(); pa = json.loads(await D(PERSOS)); tours = 0
        for tours in range(1, 21):
            await pg.wait_for_timeout(1000)
            pb = json.loads(await D(PERSOS))
            bouge = {k for qui in pa for k in set(pa[qui]) | set(pb.get(qui, {})) if not pareil(k, pa[qui].get(k), pb.get(qui, {}).get(k))}
            pa = pb
            if not bouge:
                break
            seuls = bouge
        else:
            pass
        if not bouge:
            seuls = set()
        m0 = json.loads(await D(MONDE)); e0 = await D(ETAT); d0 = json.loads(await D(DEHORS)); h0 = await D("+gameHour().toFixed(1)"); p0 = pa
        R.ok('service arrêté : les gestes en cours à l’écran sont terminés (ou notés comme changeant tout seuls)', len(seuls) <= 3, (tours, sorted(seuls)))
        R.ok('chez moi : une terrasse avec des clients attablés, des passants dans la rue, une panne de courant en cours', tr['places'] == 4 and tr['attables'] >= 1 and d0['terrasse'] and len(d0['rue']) >= 2 and d0['ev'] and d0['ev'][0] == 'panne' and d0['fx'] and d0['fx'][0] == 'panne' and d0['noir'], (tr, {k: (len(v) if isinstance(v, list) and k == 'rue' else v) for k, v in d0.items()}))
        dedans = "floaters.filter(f=>f.x>=0&&f.x<S&&f.y>=0&&f.y<S).length"      # les textes qui flottent dans ma salle (la rue a les siens)
        f0 = await D(dedans)
        R.ok('chez moi : un service en cours (clients assis, commandes, table sale)', len([c for c in m0['clients'] if c[4]]) >= 4 and len(m0['commandes']) >= 1 and len(m0['sales']) >= 1, {k: len(v) if isinstance(v, list) else v for k, v in m0.items()})
        n = await D(PHOTO + "(%s)" % json.dumps(noms))
        await pg.wait_for_timeout(1500)
        await D(PHOTO + "(%s)" % json.dumps(noms))
        auto = [d[0] for d in json.loads(await D(COMPARE + "(0,1,%s)" % json.dumps(IGNORE)))]      # ce qui change tout seul, service arrêté
        R.ok('empreinte du jeu prise avant la visite (toutes ses variables globales)', n > 600 and len(auto) <= 6, (n, auto))

        # ---- la visite, lancée comme le fait le joueur : la Ville est ouverte, une fenêtre attend son tour derrière elle ----
        nid = await D("(()=>{ const v=MP.all.filter(p=>p.npc).sort((a,b)=>b.lv-a.lv)[0]; return v?v.id:''; })()")
        await D("(()=>{ openPanel('ville','carte'); queueModal(()=>({title:'Fenêtre en attente',html:'<p>test</p>'})); return modalQ.length; })()")
        await D("ACT.vvisit(%s)" % json.dumps(nid))
        v = json.loads(await D(VISITE))
        R.ok('« Visiter » : la carte de voyage couvre l’écran tout de suite, la salle n’a pas encore changé', v['carte'] and v['mode'] == 'play' and not v['on'], v)
        t = await attendre(pg, D, "VZ.on&&!VZ.carte", 20000)
        v = json.loads(await D(VISITE))
        R.ok('la carte se lève sur une salle déjà vivante : équipe, clients assis', t is not None and v['mode'] == 'show' and v['persos'] and v['chefs'] >= 1 and v['serveurs'] >= 1 and v['assis'] >= 2 and v['barre'], (t, v))
        R.ok('… avec une carte du jour et un niveau qui sont ceux du voisin, pas les miens', v['servis'] < 200 and v['carteDuJour'] >= 1, v)
        R.ok('… à la même heure que chez moi (même ville, même ciel)', abs(v['heure'] - h0) < .15, (h0, v['heure']))
        R.ok('… ma terrasse, ses clients et mes passants ne m’ont pas suivi', not v['terrasse'] and v['passantsTerr'] == 0 and v['boissonsTerr'] == 0, {k: v[k] for k in ('terrasse', 'passantsTerr', 'boissonsTerr', 'rue')})
        R.ok('… ma panne de courant non plus : la salle du voisin est éclairée, sans bougies ni disjoncteur', not v['noir'] and v['fx'] is None and v['figurants'] == 0 and v['ev'] is None, {k: v[k] for k in ('noir', 'fx', 'figurants', 'ev')})
        R.ok('… une équipe à la mesure de sa cuisine : jamais plus de cuisiniers que de feux, ni que deux par plan de travail', 1 <= v['chefs'] <= min(3, v['feux'], 2 * max(1, v['plans'])) and 1 <= v['serveurs'] <= 5, {k: v[k] for k in ('chefs', 'serveurs', 'feux', 'plans')})
        # la sauvegarde faite en partant contient ma partie (pas celle du voisin), et plus rien ne s'y écrit ensuite
        sauve0 = await pg.evaluate("localStorage.getItem('bistroville_v2')")
        sv = json.loads(sauve0)
        R.ok('la sauvegarde faite en partant est bien la mienne (mon nom, mes meubles, mes clients servis)', sv.get('served') == json.loads(e0)['served'] and len(sv.get('furn', [])) == len(json.loads(e0)['furn']) and sv.get('name') == json.loads(e0)['name'], (sv.get('served'), len(sv.get('furn', [])), sv.get('name')))
        if CAP:
            os.makedirs(CAP, exist_ok=True); await pg.wait_for_timeout(600); await pg.screenshot(path=os.path.join(CAP, 'voisin_1.jpg'), type='jpeg', quality=72)
        # la salle vit : pendant douze secondes, on mange, la cuisine travaille, l'équipe se déplace
        vus = {'mangent': 0, 'enCuisine': 0, 'auTravail': 0, 'servis': v['servis'], 'toast': 0, 'fenetre': 0, 'recompense': 0, 'file': 0}; ecrit = False; pos = []
        for k in range(12):
            await pg.wait_for_timeout(1000)
            v = json.loads(await D(VISITE))
            vus['mangent'] = max(vus['mangent'], v['mangent']); vus['enCuisine'] = max(vus['enCuisine'], v['enCuisine']); vus['auTravail'] = max(vus['auTravail'], v['auTravail'])
            vus['toast'] += v['toast']; vus['fenetre'] += bool(v['fenetre']); vus['recompense'] += v['recompense']; vus['file'] = max(vus['file'], v['file'])
            if await pg.evaluate("localStorage.getItem('bistroville_v2')") != sauve0: ecrit = True
            pos.append(await D("JSON.stringify(crew.map(a=>[+a.fx.toFixed(1),+a.fy.toFixed(1)]))"))
            vus['rue'] = max(vus.get('rue', 0), v['rue'])
            if CAP and k in (5, 11): await pg.screenshot(path=os.path.join(CAP, 'voisin_%d.jpg' % (k // 5 + 1)), type='jpeg', quality=72)
        R.ok('… et sa rue aussi : des passants y marchent', vus['rue'] >= 1, vus['rue'])
        R.ok('chez le voisin, la salle vit : on mange ou on cuisine, l’équipe se déplace', (vus['mangent'] >= 1 or vus['enCuisine'] >= 1) and vus['auTravail'] >= 2 and len(set(pos)) >= 5, (vus, len(set(pos))))
        # une minute et demie de plus, en accéléré (ici la machine n'affiche que deux images par seconde, et le jeu avance d'un dixième
        # de seconde par image) : le service va au bout, des clients sont servis, paient et s'en vont
        av = json.loads(await D("""JSON.stringify((()=>{ const s0=state.served, ids=new Set(custs.map(c=>c.id)); let e=0, cuis=0, mange=0; for(let i=0;i<900;i++){ VZ.run=true; try{ vzCoeur(.1); }catch(x){ e++; } VZ.run=false;
            cuis=Math.max(cuis,crew.filter(a=>a.s.role==='chef'&&a.job&&a.job.s==='work').length); mange=Math.max(mange,custs.filter(c=>c.st==='eat').length); }
          return {servis:state.served-s0,partis:[...ids].filter(i=>!custs.some(c=>c.id===i)).length,nouveaux:custs.filter(c=>!ids.has(c.id)).length,cuisiniersAuFeu:cuis,mangentEnsemble:mange,err:e,file:modalQ.length,pieces:state.coins}; })())"""))
        v = json.loads(await D(VISITE))
        R.ok('… et le service va au bout : en une minute et demie, la cuisine travaille, des clients sont servis, paient, partent, d’autres arrivent', av['servis'] >= 3 and av['partis'] >= 3 and av['nouveaux'] >= 2 and av['cuisiniersAuFeu'] >= 1 and av['mangentEnsemble'] >= 2 and av['err'] == 0 and v['erreurs'] == 0, av)
        if await pg.evaluate("localStorage.getItem('bistroville_v2')") != sauve0: ecrit = True
        vus['toast'] += v['toast']; vus['fenetre'] += bool(v['fenetre']); vus['recompense'] += v['recompense']; vus['file'] = max(vus['file'], v['file'])
        R.ok('… la fenêtre qui attendait son tour chez moi ne s’est pas ouverte chez le voisin', await D("modalQ.length===1&&!ui.panel&&!scOn"), await D("JSON.stringify([modalQ.length,ui.panel,!!scOn])"))
        R.ok('… sans message, fenêtre ni récompense, et sans erreur', vus['toast'] == 0 and vus['fenetre'] == 0 and vus['recompense'] == 0 and vus['file'] <= 1 and v['erreurs'] == 0, (vus, v['erreurs']))
        R.ok('… et rien n’est écrit dans ma sauvegarde pendant la visite', not ecrit)
        R.ok('l’interface de jeu est masquée, et toucher la salle ne fait rien', float(v['hud']) < .05 and v['barre'], v['hud'])
        await pg.mouse.click(206, 420); await pg.wait_for_timeout(300)
        v2 = json.loads(await D(VISITE))
        R.ok('… (un toucher au milieu de la salle n’ouvre rien)', not v2['fenetre'] and not v2['toast'] and v2['on'], v2)

        # ---- le retour ----
        await pg.click('#vbar [data-vb="quit"]')
        v = json.loads(await D(VISITE))
        R.ok('« Rentrer chez moi » : la carte de voyage revient tout de suite', v['carte'], v)
        t = await attendre(pg, D, "!VZ.on&&!VZ.carte&&mode==='play'&&!MP.vis", 20000)
        await pg.wait_for_timeout(500)
        f_ville = await D("ui.panel==='ville'&&modalQ.length===1")
        await D("closeModal()"); await pg.wait_for_timeout(700)
        R.ok('au retour, la Ville se rouvre ; en la fermant, la fenêtre qui attendait s’affiche enfin', f_ville and await D("ui.panel==='custom'&&document.getElementById('mt').textContent.includes('Fenêtre en attente')"), (f_ville, await D("JSON.stringify([ui.panel,modalQ.length,document.getElementById('mt').textContent])")))
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(400)
        m1 = json.loads(await D(MONDE)); e1 = await D(ETAT); d1 = json.loads(await D(DEHORS))
        R.ok('de retour chez moi en moins de 20 s, personnages affichés', t is not None and await D("agentRoot.visible&&mode==='play'&&!showBak"), t)
        diff_m = [k for k in m0 if m0[k] != m1[k]]
        R.ok('mon service est exactement là où je l’avais laissé (clients, équipe, commandes, boissons, tables, déchets, note, horloges)', not diff_m, [(k, str(m0[k])[:120], str(m1[k])[:120]) for k in diff_m][:3])
        diff_d = [k for k in d0 if d0[k] != d1[k]]
        R.ok('ma terrasse, mes passants et ma panne de courant aussi (tables, clients attablés, commandes, bougies, salle dans le noir)', not diff_d, [(k, str(d0[k])[:140], str(d1[k])[:140]) for k in diff_d][:3])
        if e0 != e1:
            a, b_ = json.loads(e0), json.loads(e1); diff_e = [(k, str(a.get(k))[:80], str(b_.get(k))[:80]) for k in sorted(set(a) | set(b_)) if a.get(k) != b_.get(k)]
        else:
            diff_e = []
        R.ok('mon état sauvegardé est identique (pièces, niveau, équipe, compteurs du jour, succès, profil de la Ville…)', not diff_e, diff_e[:4])
        p1 = json.loads(await D(PERSOS))
        diff_p = [(qui, k, str(p0[qui].get(k))[:420], str(p1.get(qui, {}).get(k))[:420]) for qui in p0 for k in set(p0[qui]) | set(p1.get(qui, {})) if k not in seuls and not pareil(k, p0[qui].get(k), p1.get(qui, {}).get(k))]
        R.ok('chacun de mes clients et de mes équipiers est tel que je l’ai laissé, champ par champ (%d personnages)' % len(p0), set(p0) == set(p1) and not diff_p, diff_p[:8])
        await D(PHOTO + "(%s)" % json.dumps(noms))
        diff = json.loads(await D(COMPARE + "(1,2,%s)" % json.dumps(IGNORE + auto)))
        R.ok('aucune autre variable du jeu n’a changé entre avant et après la visite', not diff, diff[:6])
        f1 = await D(dedans)
        R.ok('aucun texte flottant du voisin n’est resté dans ma salle', f1 <= f0, (f0, f1))

        # ---- le service reprend ----
        await D("(()=>{ update=window.__upd; meteoFx=window.__mfx; return 1; })()")
        r = json.loads(await D("""JSON.stringify((()=>{ const s0=state.served, ids=new Set(custs.map(c=>c.id)); let err=0; for(let i=0;i<1500;i++){ try{ update(.1); }catch(e){ err++; } if(ui.panel){ modalQ.length=0; closeModal(); } }
          return {servis:state.served-s0,avant:ids.size,restes:custs.filter(c=>ids.has(c.id)).map(c=>c.st),err}; })())"""))
        # (un client peut attendre longtemps à la caisse pendant une panne de courant : on demande que presque tous soient repartis)
        R.ok('le service reprend : en deux minutes et demie, on sert de nouveau et les clients d’avant la visite finissent leur repas et s’en vont', r['servis'] >= 3 and r['err'] == 0 and len(r['restes']) <= max(2, r['avant'] // 5), r)
        # un car de touristes vient d'arriver : ses figurants (les touristes) et son car restent chez moi pendant la prochaine visite
        await D("(()=>{ modalQ.length=0; closeModal(); if(ev) evEnd('test'); evStart('car'); return 1; })()"); await pg.wait_for_timeout(2500)
        await D("(()=>{ modalQ.length=0; closeModal(); update=function(){}; meteoFx=function(){}; return 1; })()"); await pg.wait_for_timeout(500)

        # ---- un deuxième voisin, plus modeste, puis le bouton retour d'Android pendant le trajet ----
        m2 = json.loads(await D(MONDE)); e2 = await D(ETAT); d2 = json.loads(await D(DEHORS))
        R.ok('chez moi : un car de touristes est là, avec ses figurants', d2['fx'] and d2['fx'][0] == 'car' and d2['figurants'] == 5, d2['fx'])
        nid2 = await D("(()=>{ const v=MP.all.filter(p=>p.npc).sort((a,b)=>a.lv-b.lv)[0]; return v?v.id:''; })()")
        await D("mpVisit(%s)" % json.dumps(nid2))
        await D("mpVisit(%s); mpVisExit(); 1" % json.dumps(nid))      # des gestes pendant le trajet : ils sont ignorés
        t = await attendre(pg, D, "VZ.on&&!VZ.carte", 20000)
        v = json.loads(await D(VISITE))
        R.ok('un deuxième voisin, de petit niveau (les gestes faits pendant le trajet sont ignorés) : il vit lui aussi', t is not None and 1 <= v['chefs'] <= min(3, v['feux'], 2 * max(1, v['plans'])) and 1 <= v['serveurs'] <= 5 and v['clients'] >= 1 and v['niveau'] <= 10, v)
        R.ok('… sans mon car de touristes ni ses figurants', v['fx'] is None and v['figurants'] == 0 and v['ev'] is None, {k: v[k] for k in ('fx', 'figurants', 'ev')})
        await pg.wait_for_timeout(2500)
        await D("mpVisExit()")
        t = await attendre(pg, D, "!VZ.on&&!VZ.carte&&mode==='play'&&!MP.vis", 20000)
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(400)
        m3 = json.loads(await D(MONDE)); e3 = await D(ETAT); d3 = json.loads(await D(DEHORS))
        R.ok('deuxième retour : service et état toujours intacts', t is not None and m2 == m3 and e2 == e3, [k for k in m2 if m2[k] != m3[k]][:4])
        d2b = dict(d2); d3b = dict(d3); d2b.pop('fx'); f3 = d3b.pop('fx')      # le car continue sa manœuvre à chaque image : on compare sa présence, pas sa position
        R.ok('… le car de touristes et ses cinq figurants sont revenus, la terrasse et la rue n’ont pas bougé', d2b == d3b and f3 and f3[0] == 'car' and f3[3] == d2['fx'][3], [(k, str(d2b[k])[:120], str(d3b[k])[:120]) for k in d2b if d2b[k] != d3b[k]][:3] or f3)

        # ---- le bistrot d'un vrai joueur, plus grand que le mien : son aménagement arrive par le réseau ----
        n = await D("""(()=>{ const real=state, c=crew, k=custs; const g=newState(); state=g; g.size=16; defaultLayout(); const sn=mpSnap(); sn.n='Chez Sam'; state=real; crew=c; custs=k; setSize(); rebuildOcc();
          const p={id:'u_sam',n:'Chez Sam',b:'Sam',lv:18,d:0,sl:7,p:120,st:42,ft:[0,0],t:Date.now()}; MP.all.push(p); MP.byId.set(p.id,p); window.__dem=0;
          const g0=NET.drv.get.bind(NET.drv); NET.drv.get=function(cle){ if(cle==='bistros/u_sam'){ window.__dem++; return new Promise(r=>setTimeout(()=>r(JSON.parse(JSON.stringify(sn))),500)); } return g0(cle); };
          return sn.size; })()""")
        t0 = await D("S")
        await D("(()=>{ mpCard(MP.byId.get('u_sam')); return 1; })()"); await pg.wait_for_timeout(300)      # sa fiche s'ouvre : l'aménagement est déjà demandé
        dem1 = await D("window.__dem")
        await D("mpVisit('u_sam')")
        v = json.loads(await D(VISITE))
        R.ok('un vrai joueur : son aménagement est demandé dès l’ouverture de sa fiche, et la carte de voyage couvre l’attente du réseau', dem1 == 1 and v['carte'] and v['mode'] == 'play', (dem1, v['carte'], v['mode']))
        t = await attendre(pg, D, "VZ.on&&!VZ.carte", 20000)
        v = json.loads(await D(VISITE)); dem2 = await D("window.__dem")
        R.ok('… une seule demande au réseau en tout', dem2 == 1, dem2)
        R.ok('… sa salle (plus grande que la mienne) vit : équipe, clients, rue rebâtie à sa taille, sans ma terrasse', t is not None and n == 16 and v['taille'] == 16 and v['taille'] != t0 and v['chefs'] >= 1 and v['serveurs'] >= 1 and v['clients'] >= 1 and v['rueBatie'] and not v['terrasse'] and v['nom'] == 'Chez Sam', v)
        if CAP: await pg.wait_for_timeout(600); await pg.screenshot(path=os.path.join(CAP, 'joueur.jpg'), type='jpeg', quality=72)
        await pg.wait_for_timeout(2000)
        await pg.click('#vbar [data-vb="quit"]')
        t = await attendre(pg, D, "!VZ.on&&!VZ.carte&&mode==='play'&&!MP.vis", 20000)
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(400)
        m4 = json.loads(await D(MONDE)); e4 = await D(ETAT); d4 = json.loads(await D(DEHORS)); d4b = dict(d4); d4b.pop('fx')
        R.ok('troisième retour (d’une salle d’une autre taille) : service, état, terrasse et rue intacts, ma salle a retrouvé sa taille', t is not None and m2 == m4 and e2 == e4 and d2b == d4b and await D("S") == t0 and await D("cityKey===S"),
             [k for k in m2 if m2[k] != m4[k]][:4] + [(k, str(d2b[k])[:100], str(d4b[k])[:100]) for k in d2b if d2b[k] != d4b[k]][:2])

        # ---- un joueur dont l'aménagement n'arrive jamais (le réseau ne répond ni oui ni non) : la carte de voyage ne reste pas pour de bon ----
        await D("""(()=>{ const p={id:'u_muet',n:'Chez Muet',b:'Sam',lv:6,d:1,sl:9,p:10,st:40,ft:[0,0],t:Date.now()}; MP.all.push(p); MP.byId.set(p.id,p);
          const g0=NET.drv.get.bind(NET.drv); NET.drv.get=function(cle){ if(cle==='bistros/u_muet') return new Promise(()=>{}); return g0(cle); }; return 1; })()""")
        await D("mpVisit('u_muet')")
        await pg.wait_for_timeout(3000)
        attend = await D("!!VZ.carte&&!MP.vis&&mode==='play'")
        t = await attendre(pg, D, "!!MP.vis&&!VZ.carte", 30000)
        v = json.loads(await D(VISITE))
        R.ok('un joueur dont l’aménagement n’arrive jamais : la carte attend sept secondes, pas plus, puis la visite a lieu (aménagement type)', attend and t is not None and v['mode'] == 'show' and v['nom'] == 'Chez Muet' and v['barre'], (attend, t, v['mode'], v['nom']))
        await D("mpVisExit()")
        t = await attendre(pg, D, "!VZ.on&&!VZ.carte&&mode==='play'&&!MP.vis", 20000)
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(400)
        m5 = json.loads(await D(MONDE)); e5 = await D(ETAT)
        R.ok('… et on rentre chez soi comme d’habitude : service et état intacts', t is not None and m2 == m5 and e2 == e5, [k for k in m2 if m2[k] != m5[k]][:4])
        await b.close()

asyncio.run(main())
