"""Garde-fou de la version anglaise : signale tout texte français affiché sans traduction.

  python3 tools/langue/verif.py          (depuis la racine du projet ; anglais)
  python3 tools/langue/verif.py es       (espagnol)

1. construit le jeu en mode debug ;
2. extrait les textes du code (textes.py) et vérifie, dans le jeu, que chacun a sa traduction
   (dictionnaire exact, gabarits # et @, textes composés) ;
   puis assemble toutes les phrases recollées par morceaux ('Encore '+n+' bonjours…', phrases.js), remplit leurs trous
   comme le jeu, et vérifie qu'aucun mot français ne reste dans la traduction (src/langue_phrases.js) ;
3. ouvre toutes les fenêtres sur une partie de test et relève ce qui s'affiche encore en français ;
4. parcourt toute l'histoire (chapitres, choix, épilogues).
5. rejoue chaque fête de l'année (et Noël) en aperçu : bouton, accueil, fenêtre et réglages ;
6. joue quelques journées en accéléré et relève tout ce qui passe à l'écran (bulles, messages, scènes, choix).
   Durée : VERIF_PARTIE secondes (90 par défaut, 0 pour sauter cette passe).
Sortie : la liste des manques (aussi dans tools/langue/manquants.json, ou manquants-es.json) ; code 1 s'il en reste.
Les textes volontairement en français (noms propres, « Français ») vont dans tools/langue/ignore.txt.
Nécessite Playwright et Chrome (variable CHROME), comme les autres tests du dossier tools.
"""
import asyncio, json, os, re, subprocess, sys, time

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..'))
sys.path.insert(0, os.path.join(RACINE, 'tests'))
from commun import url   # le jeu est servi par http://127.0.0.1, pas par file:// (voir tests/commun.py)
CHROME = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)   # sinon le Chromium de Playwright
PRET = "()=>document.readyState==='complete'&&!document.getElementById('splash')"   # le jeu est prêt : l'écran de chargement est parti
DBG = os.environ.get('VERIF_OUT', '/tmp/verif_langue.html')
LANGUE = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in ('en', 'es') else 'en'
# le jeu reste en français ; le dictionnaire contrôlé est celui de LANGUE (src/langue.js lit bv_lgcheck)
LS_LANGUE = "localStorage.setItem('bv_lgcheck','%s');" % LANGUE
PARTIE_S = int(os.environ.get('VERIF_PARTIE', '90'))   # secondes de partie jouée en accéléré (5e passe)

def norm(s):
    return re.sub(r'\s+', ' ', s.replace(' ', ' ').replace(' ', ' ').replace('’', "'")).strip()

def main():
    env = dict(os.environ, DEBUG='1', OUT=DBG)
    r = subprocess.run([sys.executable, 'src/build3d.py'], cwd=RACINE, env=env, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:]); sys.exit(2)
    # le script du jeu tel qu'il est assemblé (correctifs compris), sans le dictionnaire lui-même
    main = open(os.path.join(RACINE, 'build', 'main.js'), encoding='utf-8').read()
    for f in ('langue_en.js', 'langue_es.js', 'langue_phrases.js', 'langue.js'):
        main = main.replace(open(os.path.join(RACINE, 'src', f), encoding='utf-8').read(), '')
    tmp = os.path.join('/tmp', 'verif_langue_main.js')
    open(tmp, 'w', encoding='utf-8').write(main)
    out = subprocess.run([sys.executable, os.path.join(ICI, 'textes.py'), tmp], capture_output=True, text=True, encoding='utf-8', errors='replace')
    statiques = json.loads(out.stdout)
    out = subprocess.run(['node', os.path.join(ICI, 'phrases.js'), tmp], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if out.returncode != 0:
        print(out.stderr[-2000:]); sys.exit(2)
    recollees = json.loads(out.stdout)
    # un mot seul en gras (« les assiettes <b>sales</b> ») : textes.py le prend pour du code, et « sales » est aussi un mot anglais
    statiques += [[m, 'mot en gras'] for m in sorted(set(re.findall(r'<(?:b|i|em|strong)>([a-zà-ÿœ’-]{2,})</', main)))]
    ignore = set()
    p_ign = os.path.join(ICI, 'ignore.txt')
    if os.path.exists(p_ign):
        for ln in open(p_ign, encoding='utf-8'):
            ln = ln.rstrip('\n')
            if ln.strip() and not ln.startswith('//'):
                ignore.add(norm(ln))
    res = asyncio.run(dans_le_jeu(statiques, recollees))
    manques = {}
    for cle, L in res.items():
        L2 = [x for x in L if norm(x[0]) not in ignore and norm(x[0]).replace('#', '') != '']
        manques[cle] = L2
    json.dump(manques, open(os.path.join(ICI, 'manquants.json' if LANGUE == 'en' else 'manquants-%s.json' % LANGUE), 'w'), ensure_ascii=False, indent=1)
    print('langue contrôlée :', {'en': 'anglais', 'es': 'espagnol'}[LANGUE])
    total = sum(len(v) for v in manques.values())
    noms = {'code': 'textes du code', 'recollees': 'phrases recollées', 'fenetres': 'fenêtres ouvertes', 'histoire': 'histoire', 'fetes': 'fêtes en aperçu', 'partie': 'partie jouée'}
    for cle, L in manques.items():
        print(f'{noms.get(cle, cle)} : {len(L)} sans traduction')
        for t, src in L[:400]:
            print('   ', src[:14].ljust(14), '|', t[:160])
    print('OK : tout est traduit.' if total == 0 else f'{total} texte(s) à traduire (détail : tools/langue/' + ('manquants.json' if LANGUE == 'en' else 'manquants-%s.json' % LANGUE) + ').')
    sys.exit(0 if total == 0 else 1)

JS_STATIQUE = r"""(L)=>{ const miss=[];
 const ok=k=>{ if(EN.get(k)!==undefined||lgLook(k)!==undefined||lgComp(k,0)!==undefined) return true;
  if(k.includes('#')){ if(EN.get(k.replace(/#/g,'@'))!==undefined) return true;
   const n=(k.match(/#/g)||[]).length; for(let m=1;m<(1<<Math.min(n,6));m++){ let i=0; const k3=k.replace(/#/g,()=>((m>>(i++))&1)?'@':'#'); if(EN.get(k3)!==undefined) return true; } }
  return false; };
 for(const [t,f] of L){ const k=lgN(t); if(ok(k)) continue;
  // à l'écran, un titre de fenêtre perd son pictogramme ; un ${…} collé au texte n'y ajoute qu'un morceau facultatif
  const v=[k.replace(/^[^A-Za-zÀ-ÿ0-9«“"(¿¡#]+\s/,''), k.replace(/^#+(?=[A-Za-zÀ-ÿ])/,'').replace(/(?<=[^\s#])#+$/,'').replace(/(?<=[A-Za-zÀ-ÿ.)])#+(?=[.,;:!?]| )/g,'')].map(x=>x.trim()).filter(x=>x&&x!==k);
  if(v.some(ok)) continue;
  miss.push([t,f]); } return miss; }"""

JS_RECOLLEES = r"""(L)=>{ const mots=s=>(String(s).toLowerCase().match(/[a-zà-ÿœ]{2,}/g)||[]);
 // les mots qui trahissent le français : présents dans les textes d'origine, jamais dans les traductions
 const trad=new Set(); for(const v of EN.values()) for(const w of mots(v)) trad.add(w);
 const FR=new Set(); for(const k of EN.keys()) for(const w of mots(k)) if(!trad.has(w)) FR.add(w);
 // du code, pas du texte : nuanceurs, polices, sélecteurs, noms de classes ou de fichiers
 const code=/^\/\/|[;=]|void |\bvec\d|px |sans-serif|sampler|uniform|^[#.][a-z]|^\[|^image\/|^[a-zA-Z0-9_|.,:{}?-]+$|^[a-z][a-zA-Z0-9]*( [a-zA-Z0-9{}?-]+){1,3}$/;
 const T=k=>{ const r=lgLook(k); return r===undefined?lgComp(k,0):r; };
 const plat=DISHM[Object.keys(DISHM)[0]].n, F=['12','Rosa',plat,'','Équipe','une averse','12 journées','est','un passe-plat','quelques nuages'], out=[];
 LG_STRICT=true;
 try{ for(const [t,l] of L){ if(code.test(t)) continue; const fr=mots(t.replace(/\{\{[^}]*\}\}/g,'')).filter(w=>FR.has(w)); if(!fr.length) continue;
  // chaque trou « {?} » reçoit tour à tour un nombre, un prénom, un plat… : il suffit qu'un remplissage plausible soit bien traduit
  const h=Math.min((t.match(/\{\?\}/g)||[]).length,4), tot=Math.pow(F.length,h), N=Math.min(150,tot), pas=tot>N?Math.floor(tot/N)|1:1; let ok=false;
  for(const n of ['12','1']){ for(let i=0;i<N&&!ok;i++){ let c=i*pas,q=0; const k=lgN(t.replace(/\{n\}/g,n).replace(/\{\?\}/g,()=>{ if(q++>=h) return '12'; const v=F[c%F.length]; c=Math.floor(c/F.length); return v; }));
    const m=LG_MONDE[LG_T]; if(EN.get(k)!==undefined||m&&m[t]!==undefined){ ok=true; break; } const r=T(k); if(r!==undefined&&!mots(r).some(w=>fr.includes(w))) ok=true; } if(ok) break; }
  if(!ok) out.push([t.replace(/\{[n?]\}/g,'#'),'ligne '+l]); } }finally{ LG_STRICT=false; }
 return out; }"""

JS_FENETRES = r"""()=>{ storyRecap.done=1; state.rap=0; state.n96=1; state.n97=1; state.n99=1; state.saga5=1; state.saga6=1; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){};
 { let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } } modalQ.length=0; closeModal();
 const out=new Map(); const add=(t,src)=>{ if(!t) return; const k=lgN(t); if(!k||!/[A-Za-zÀ-ÿ]{2}/.test(k)) return; if(EN.get(k)!==undefined||lgLook(k)!==undefined||lgComp(k,0)!==undefined) return; const k2=k.replace(LG_NUM,'#'); if(!out.has(k2)) out.set(k2,src); };
 const walk=(root,src)=>{ if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ if(n.parentElement&&n.parentElement.closest('script,style,svg,[translate="no"]')) continue; add(n.nodeValue,src);} root.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e=>{ for(const a of ['aria-label','placeholder','title']){ const v=e.getAttribute(a); if(v) add(v,src+'@'+a); } }); };
 walk(document.body,'hud');
 try{ rParts.rep=Math.max(rParts.rep||0,1); }catch(e){}   // la ligne « Réputation » de la note ne s'affiche qu'avec un malus
 try{ const A=state.ax||(state.ax={h:0,p:0}); A.h=Math.max(A.h||0,2); A.p=Math.max(A.p||0,1); }catch(e){}   // « Tes réponses comptent » avec ses bonus
 for(const p of Object.keys(PANELS)){ if(['scene','scenes','stall','rapask','belmenu','showlist'].includes(p)) continue; const tabs=(typeof TABS!=='undefined'&&TABS[p])?TABS[p].map(t=>t[0]):[null]; for(const t of tabs){ try{ openPanel(p,t); walk(document.querySelector('#modal'),p+(t?':'+t:'')); }catch(e){ out.set('ERR '+p+':'+t+' '+e.message,'err'); } } }
 for(const t of ['img','son','confort','jeu','partie']){ try{ openPanel('settings',t); walk(document.querySelector('#modal'),'settings:'+t); }catch(e){} }
 closeModal(); return [...out.entries()]; }"""

JS_HISTOIRE = r"""()=>{ const miss=[]; const seen=new Set(); const walk=(v,d)=>{ if(d>8||v==null) return; if(typeof v==='string'){ if(/[a-zà-ÿ]{3}|[A-ZÀ-Ý]{3}/.test(v)&&v.length>3&&!seen.has(v)&&!/^[a-z0-9_/#.-]+$/.test(v)&&!/^[A-Z0-9_]+$/.test(v)){ seen.add(v); const k=lgN(v); if(EN.get(k)===undefined&&lgLook(k)===undefined&&lgComp(k,0)===undefined) miss.push([v,'histoire']); } return; } if(typeof v==='function') return; if(Array.isArray(v)){ for(const x of v) walk(x,d+1); return; } if(typeof v==='object'){ for(const k in v) walk(v[k],d+1); } };
 walk(SAGA,0); walk(NB,0); walk(SAGA_SEASONS,0); try{ for(const q of QUIZ){ for(const x of [q[0],...q[1]]){ const k=lgN(String(x)); if(/[A-Za-zÀ-ÿ]{2}/.test(k)&&EN.get(k)===undefined&&lgLook(k)===undefined) miss.push([x,'quiz']); } } }catch(e){}
 for(const f of ['storyEpilogue','storyEpilogue5','storyEpilogue6','storyEpilogue7','storyEpilogue8']){ try{ if(typeof window[f]==='function'||eval('typeof '+f)==='function') walk(eval(f)(),0); }catch(e){} }
 return miss; }"""

JS_PARTIE = r"""()=>{ storyRecap.done=0; achBanner=function(){}; achNudge=function(){};
 window.__miss=new Map(); window.__src='jeu';
 const add=(t)=>{ if(!t||typeof t!=='string') return; const k=lgN(t); if(!k||!/[A-Za-zÀ-ÿ]{2}/.test(k)) return; if(EN.get(k)!==undefined||lgLook(k)!==undefined||lgComp(k,0)!==undefined) return; const kn=k.replace(/mon grand|ma grande/g,'{{N}}'); if(kn!==k&&(EN.get(kn)!==undefined||lgLook(kn)!==undefined)) return; const k2=k.replace(LG_NUM,'#'); if(!window.__miss.has(k2)) window.__miss.set(k2,window.__src); };
 const skip='script,style,svg,[translate="no"],.scTxt,.scR,textarea,input';
 const chk=(n)=>{ if(!n) return; if(n.nodeType===3){ const e=n.parentElement; if(e&&e.closest(skip)) return; add(n.nodeValue); return; } if(n.nodeType!==1||n.closest(skip)) return; const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT); let x; while((x=w.nextNode())){ if(x.parentElement&&x.parentElement.closest(skip)) continue; add(x.nodeValue); } for(const e of [n,...n.querySelectorAll('[aria-label],[placeholder],[title]')]){ for(const a of ['aria-label','placeholder','title']){ const v=e.getAttribute&&e.getAttribute(a); if(v) add(v); } } };
 new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData'||m.type==='attributes') chk(m.target); else for(const n of m.addedNodes) chk(n); } }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder']});
 // les répliques des scènes : vérifiées entières, avant la machine à écrire
 const sp=scenePlay; scenePlay=function(o){ try{ const old=window.__src; window.__src='scène'; if(o.title) add(o.title); for(const l of (o.lines||[])){ if(!Array.isArray(l)) continue; if(l[0]==='?'){ for(const op of (l[2]||[])) if(Array.isArray(op)){ add(op[0]); if(op[1]&&op[1].tag) add(op[1].tag); } } else for(const x of l.slice(1)) if(typeof x==='string'&&/\s/.test(x)) add(x); } window.__src=old; }catch(e){} return sp.apply(this,arguments); };
 window.__tick=function(){
  if(scOn){ let g=0; while(scOn&&g++<90){ if(scOn.wait==='ask'){ const O=scOn.ask[2]; let i=Math.floor(Math.random()*O.length); if(scCost(O[i][1])>state.coins) i=(i+1)%O.length; scPick(i); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } }
  else if(ui.panel){ window.__src='fenêtre:'+ui.panel; closeModal(); window.__src='jeu'; }
  else { const s2=storyStep(); if(s2&&s2.ok) ACT.sstep(); }
  const r=document.querySelector('#rw'); if(r&&r.className) r.click();
  if(typeof mepCur==='function'&&mepCur()&&!ui.panel&&!scOn){ const P=mepCur(); const L=mepLeft(P); if(L.length) mepTap(L[0].id); else if(P.ready) setOpen(true); }
  try{ for(const x of incs.slice(0,2)) if(!x.done) incTap(x.id); }catch(e){}
  return 1; };
 state.speed=3; if(!isOpen()) setOpen(true); return 1; }"""

JS_FETE = r"""()=>{ storyRecap.done=1; state.rap=0; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){};
 { let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } }
 const out=new Map(); const add=(t,src)=>{ if(!t) return; const k=lgN(t); if(!k||!/[A-Za-zÀ-ÿ]{2}/.test(k)) return; if(EN.get(k)!==undefined||lgLook(k)!==undefined||lgComp(k,0)!==undefined) return; const kn=k.replace(/mon grand|ma grande/g,'{{N}}'); if(kn!==k&&(EN.get(kn)!==undefined||lgLook(kn)!==undefined)) return; const k2=k.replace(LG_NUM,'#'); if(!out.has(k2)) out.set(k2,src); };
 const walk=(root,src)=>{ if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ if(n.parentElement&&n.parentElement.closest('script,style,svg,[translate="no"]')) continue; add(n.nodeValue,src);} root.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e=>{ for(const a of ['aria-label','placeholder','title']){ const v=e.getAttribute(a); if(v) add(v,src+'@'+a); } }); };
 walk(document.body,'fête:hud');
 const k=(typeof FETE!=='undefined'&&FETE)||null;
 if(k){ try{ modalQ.length=0; closeModal(); feteIntro(k); walk(document.querySelector('#modal'),'fête:'+k+':accueil'); closeModal(); modalQ.length=0; }catch(e){ out.set('ERR accueil '+k+' '+e.message,'err'); }
  try{ openPanel(k); walk(document.querySelector('#modal'),'fête:'+k); closeModal(); }catch(e){ out.set('ERR fête '+k+' '+e.message,'err'); } }
 try{ openPanel('noel'); walk(document.querySelector('#modal'),'fête:noel'); closeModal(); }catch(e){}
 try{ openPanel('settings','jeu'); walk(document.querySelector('#modal'),'fête:réglages'); closeModal(); }catch(e){}
 modalQ.length=0; return [...out.entries()]; }"""

def dates_des_fetes():
    """La prochaine date de chaque fête (l'aperçu n'est pris en compte que pour une date à venir)."""
    import datetime
    auj = datetime.date.today()
    def paques(y):
        a, b, c = y % 19, y // 100, y % 100; d, e = b // 4, b % 4; f = (b + 8) // 25; g = (b - f + 1) // 3
        h = (19 * a + b - d - g + 15) % 30; i, k = c // 4, c % 4; l = (32 + 2 * e + 2 * i - h - k) % 7; m = (a + 11 * h + 22 * l) // 451
        mo = (h + l - 7 * m + 114) // 31; da = (h + l - 7 * m + 114) % 31 + 1
        return datetime.date(y, mo, da)
    quand = {'galette': lambda y: datetime.date(y, 1, 10), 'chandeleur': lambda y: datetime.date(y, 2, 2), 'valentin': lambda y: datetime.date(y, 2, 14),
             'paques': paques, 'musique': lambda y: datetime.date(y, 6, 21), 'juillet': lambda y: datetime.date(y, 7, 14),
             'halloween': lambda y: datetime.date(y, 10, 31), 'nouvelan': lambda y: datetime.date(y, 12, 31), 'noel': lambda y: datetime.date(y, 12, 10)}
    res = []
    for k, f in quand.items():
        d = f(auj.year)
        if d <= auj:
            d = f(auj.year + 1)
        res.append((k, 'bv_noel' if k == 'noel' else 'bv_fete', d.isoformat()))
    return res

async def fetes_dans_le_jeu(p, sv):
    vus = {}
    for k, cle, d in dates_des_fetes():
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 684}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script("if(window.name!=='bv_test'){ window.name='bv_test'; localStorage.clear(); localStorage.setItem('bv_lite','1'); localStorage.setItem('bv_ovni_off','1'); localStorage.setItem('bistroville_v2',%s); localStorage.setItem(%s,%s); %s }" % (json.dumps(sv), json.dumps(cle), json.dumps(d), LS_LANGUE))
        await pg.goto(url(DBG), wait_until='commit', timeout=120000); await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(500)
        D = lambda js: pg.evaluate("c=>window.__dbg('('+c+')()')", js)
        for t, src in await D(JS_FETE):
            vus.setdefault(t, src)
        await b.close()
    return [[t, src] for t, src in vus.items()]

async def dans_le_jeu(statiques, recollees):
    from playwright.async_api import async_playwright
    sv = open(os.path.join(ICI, 'partie_test.json')).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 684}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script("if(window.name!=='bv_test'){ window.name='bv_test'; localStorage.clear(); localStorage.setItem('bv_lite','1'); localStorage.setItem('bv_ovni_off','1'); localStorage.setItem('bistroville_v2',%s); %s }" % (json.dumps(sv), LS_LANGUE))
        await pg.goto(url(DBG), wait_until='commit', timeout=120000); await pg.wait_for_function(PRET, timeout=150000); await pg.wait_for_timeout(500)
        D = lambda js, arg=None: pg.evaluate("([c,a])=>window.__dbg('('+c+')('+JSON.stringify(a)+')')", [js, arg])
        res = {'code': await D(JS_STATIQUE, statiques), 'recollees': await D(JS_RECOLLEES, recollees), 'fenetres': await D(JS_FENETRES), 'histoire': await D(JS_HISTOIRE)}
        # une partie jouée en accéléré : bulles, messages, scènes, choix, tout ce qui passe à l'écran
        await D(JS_PARTIE)
        t0 = time.time()
        while time.time() - t0 < PARTIE_S:
            await D("()=>{ for(let i=0;i<600;i++){ update(.1); if(i%20===0) window.__tick(); } return 1; }")
            await pg.wait_for_timeout(120)
            if await D("()=>!!dayOf().night"):
                await D("()=>{ window.__tick(); if(state.story) delete state.story.doneDay; setOpen(true); return 1; }")
        res['partie'] = await D("()=>[...window.__miss.entries()]")
        await b.close()
        res['fenetres'] = [[k, v] for k, v in res['fenetres']]
        res['fetes'] = await fetes_dans_le_jeu(p, sv)
        return res

if __name__ == '__main__':
    main()
