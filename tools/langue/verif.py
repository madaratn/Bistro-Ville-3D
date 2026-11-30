"""Garde-fou de la version anglaise : signale tout texte français affiché sans traduction.

  python3 tools/langue/verif.py          (depuis la racine du projet)

1. construit le jeu en mode debug ;
2. extrait les textes du code (textes.py) et vérifie, dans le jeu, que chacun a sa traduction
   (dictionnaire exact, gabarits # et @, textes composés) ;
3. ouvre toutes les fenêtres sur une partie de test et relève ce qui s'affiche encore en français ;
4. parcourt toute l'histoire (chapitres, choix, épilogues).
5. rejoue chaque fête de l'année (et Noël) en aperçu : bouton, accueil, fenêtre et réglages.
Sortie : la liste des manques (aussi dans tools/langue/manquants.json) ; code 1 s'il en reste.
Les textes volontairement en français (noms propres, « Français ») vont dans tools/langue/ignore.txt.
Nécessite Playwright et Chrome (variable CHROME), comme les autres tests du dossier tools.
"""
import asyncio, json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
DBG = os.environ.get('VERIF_OUT', '/tmp/verif_langue.html')

def norm(s):
    return re.sub(r'\s+', ' ', s.replace(' ', ' ').replace(' ', ' ').replace('’', "'")).strip()

def main():
    env = dict(os.environ, DEBUG='1', OUT=DBG)
    r = subprocess.run([sys.executable, 'src/build3d.py'], cwd=RACINE, env=env, capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:]); sys.exit(2)
    # le script du jeu tel qu'il est assemblé (correctifs compris), sans le dictionnaire lui-même
    main = open(os.path.join(RACINE, 'build', 'main.js'), encoding='utf-8').read()
    for f in ('langue_en.js', 'langue.js'):
        main = main.replace(open(os.path.join(RACINE, 'src', f), encoding='utf-8').read(), '')
    tmp = os.path.join('/tmp', 'verif_langue_main.js')
    open(tmp, 'w', encoding='utf-8').write(main)
    out = subprocess.run([sys.executable, os.path.join(ICI, 'textes.py'), tmp], capture_output=True, text=True, encoding='utf-8', errors='replace')
    statiques = json.loads(out.stdout)
    ignore = set()
    p_ign = os.path.join(ICI, 'ignore.txt')
    if os.path.exists(p_ign):
        for ln in open(p_ign, encoding='utf-8'):
            ln = ln.rstrip('\n')
            if ln.strip() and not ln.startswith('//'):
                ignore.add(norm(ln))
    res = asyncio.run(dans_le_jeu(statiques))
    manques = {}
    for cle, L in res.items():
        L2 = [x for x in L if norm(x[0]) not in ignore and norm(x[0]).replace('#', '') != '']
        manques[cle] = L2
    json.dump(manques, open(os.path.join(ICI, 'manquants.json'), 'w'), ensure_ascii=False, indent=1)
    total = sum(len(v) for v in manques.values())
    noms = {'code': 'textes du code', 'fenetres': 'fenêtres ouvertes', 'histoire': 'histoire', 'fetes': 'fêtes en aperçu'}
    for cle, L in manques.items():
        print(f'{noms.get(cle, cle)} : {len(L)} sans traduction')
        for t, src in L[:400]:
            print('   ', src[:14].ljust(14), '|', t[:160])
    print('OK : tout est traduit.' if total == 0 else f'{total} texte(s) à traduire (détail : tools/langue/manquants.json).')
    sys.exit(0 if total == 0 else 1)

JS_STATIQUE = r"""(L)=>{ const miss=[]; for(const [t,f] of L){ const k=lgN(t);
  if(EN.get(k)!==undefined||lgLook(k)!==undefined||lgComp(k,0)!==undefined) continue;
  if(k.includes('#')){ const k2=k.replace(/#/g,'@'); if(EN.get(k2)!==undefined) continue;
   let ok=false; const n=(k.match(/#/g)||[]).length; for(let m=1;m<(1<<Math.min(n,6))&&!ok;m++){ let i=0; const k3=k.replace(/#/g,()=>((m>>(i++))&1)?'@':'#'); if(EN.get(k3)!==undefined) ok=true; } if(ok) continue; }
  miss.push([t,f]); } return miss; }"""

JS_FENETRES = r"""()=>{ storyRecap.done=1; state.rap=0; state.n96=1; state.n97=1; state.n99=1; state.saga5=1; state.saga6=1; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){};
 { let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } } modalQ.length=0; closeModal();
 const out=new Map(); const add=(t,src)=>{ if(!t) return; const k=lgN(t); if(!k||!/[A-Za-zÀ-ÿ]{2}/.test(k)) return; if(EN.get(k)!==undefined||lgLook(k)!==undefined||lgComp(k,0)!==undefined) return; const k2=k.replace(LG_NUM,'#'); if(!out.has(k2)) out.set(k2,src); };
 const walk=(root,src)=>{ if(!root) return; const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ if(n.parentElement&&n.parentElement.closest('script,style,svg,[translate="no"]')) continue; add(n.nodeValue,src);} root.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e=>{ for(const a of ['aria-label','placeholder','title']){ const v=e.getAttribute(a); if(v) add(v,src+'@'+a); } }); };
 walk(document.body,'hud');
 for(const p of Object.keys(PANELS)){ if(['scene','scenes','stall','rapask','belmenu','showlist'].includes(p)) continue; const tabs=(typeof TABS!=='undefined'&&TABS[p])?TABS[p].map(t=>t[0]):[null]; for(const t of tabs){ try{ openPanel(p,t); walk(document.querySelector('#modal'),p+(t?':'+t:'')); }catch(e){ out.set('ERR '+p+':'+t+' '+e.message,'err'); } } }
 for(const t of ['img','son','confort','jeu','partie']){ try{ openPanel('settings',t); walk(document.querySelector('#modal'),'settings:'+t); }catch(e){} }
 closeModal(); return [...out.entries()]; }"""

JS_HISTOIRE = r"""()=>{ const miss=[]; const seen=new Set(); const walk=(v,d)=>{ if(d>8||v==null) return; if(typeof v==='string'){ if(/[a-zà-ÿ]{3}|[A-ZÀ-Ý]{3}/.test(v)&&v.length>3&&!seen.has(v)&&!/^[a-z0-9_/#.-]+$/.test(v)&&!/^[A-Z0-9_]+$/.test(v)){ seen.add(v); const k=lgN(v); if(EN.get(k)===undefined&&lgLook(k)===undefined&&lgComp(k,0)===undefined) miss.push([v,'histoire']); } return; } if(typeof v==='function') return; if(Array.isArray(v)){ for(const x of v) walk(x,d+1); return; } if(typeof v==='object'){ for(const k in v) walk(v[k],d+1); } };
 walk(SAGA,0); walk(NB,0); walk(SAGA_SEASONS,0); try{ for(const q of QUIZ){ for(const x of [q[0],...q[1]]){ const k=lgN(String(x)); if(/[A-Za-zÀ-ÿ]{2}/.test(k)&&EN.get(k)===undefined&&lgLook(k)===undefined) miss.push([x,'quiz']); } } }catch(e){}
 for(const f of ['storyEpilogue','storyEpilogue5','storyEpilogue6','storyEpilogue7','storyEpilogue8']){ try{ if(typeof window[f]==='function'||eval('typeof '+f)==='function') walk(eval(f)(),0); }catch(e){} }
 return miss; }"""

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
             'halloween': lambda y: datetime.date(y, 10, 31), 'noel': lambda y: datetime.date(y, 12, 10)}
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
        await pg.add_init_script("if(!sessionStorage.getItem('x')){ localStorage.clear(); localStorage.setItem('bv_lite','1'); localStorage.setItem('bistroville_v2',%s); localStorage.setItem(%s,%s); sessionStorage.setItem('x','1'); }" % (json.dumps(sv), json.dumps(cle), json.dumps(d)))
        await pg.goto('file://' + DBG); await pg.wait_for_timeout(7000)
        D = lambda js: pg.evaluate("c=>window.__dbg('('+c+')()')", js)
        for t, src in await D(JS_FETE):
            vus.setdefault(t, src)
        await b.close()
    return [[t, src] for t, src in vus.items()]

async def dans_le_jeu(statiques):
    from playwright.async_api import async_playwright
    sv = open(os.path.join(ICI, 'partie_test.json')).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 684}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script("if(!sessionStorage.getItem('x')){ localStorage.clear(); localStorage.setItem('bv_lite','1'); localStorage.setItem('bistroville_v2',%s); sessionStorage.setItem('x','1'); }" % json.dumps(sv))
        await pg.goto('file://' + DBG); await pg.wait_for_timeout(7000)
        D = lambda js, arg=None: pg.evaluate("([c,a])=>window.__dbg('('+c+')('+JSON.stringify(a)+')')", [js, arg])
        res = {'code': await D(JS_STATIQUE, statiques), 'fenetres': await D(JS_FENETRES), 'histoire': await D(JS_HISTOIRE)}
        await b.close()
        res['fenetres'] = [[k, v] for k, v in res['fenetres']]
        res['fetes'] = await fetes_dans_le_jeu(p, sv)
        return res

if __name__ == '__main__':
    main()
