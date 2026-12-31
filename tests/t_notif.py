# Des notifications plus petites (v0.99.73, src/notif_patch.py) : deux lignes au plus, un long texte tourne ses lignes jusqu'au bout,
# sans toucher les boutons, l'étiquette d'événement ni le chrono ; l'objectif s'affiche en entier. Trois langues, plié et déplié.
import asyncio, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('notifications')
# le message arrive en glissant de 8 px : sur une machine lente, on attend qu'il soit posé et mesuré avant de regarder
POSE = "()=>{ const t=document.getElementById('toast'), m=new DOMMatrix(getComputedStyle(t).transform); return t.classList.contains('on')&&m.m42===0&&t.querySelector('.ntT').scrollTop===0; }"


async def pose(pg):
    await pg.wait_for_timeout(200)
    try: await pg.wait_for_function(POSE, timeout=5000)
    except Exception: pass
    await pg.wait_for_timeout(100)

COURT = "toast('Cuisine fermée.'); 1"
LONG = "toast('Nouveau : la place du marché, en face du bistrot. Fais glisser la vue pour te promener dans le quartier, et touche tes voisins pour les saluer.'); 1"
BUT = {'fr': 'Histoire : Récolte le potager trois fois (1/3)', 'en': 'Story: Harvest the vegetable garden three times', 'es': 'Historia: Cosecha el huerto tres veces esta semana'}
VU = """()=>{ const b=e=>{ const r=e.getBoundingClientRect(); return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}; }, T=document.getElementById('toast'), t=b(T), x=T.querySelector('.ntT');
 const touche=[...document.querySelectorAll('#sideL,#sTous,#sSpd,#side>button:not(#sJour),#sJour,#rushbar')].filter(e=>{ const r=b(e); return r.w&&r.l<t.r&&r.r>t.l&&r.t<t.b&&r.b>t.t; }).map(e=>e.id);
 return {on:T.classList.contains('on'),sui:T.classList.contains('sui'),h:t.h,l:t.l,r:t.r,t:t.t,b:t.b,haut:x.scrollTop,vue:x.clientHeight,tout:x.scrollHeight,touche}; }"""


async def cas(b, langue, w, h):
    nom = '%s %d×%d' % (langue, w, h)
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    pg = await ctx.new_page(); R.suivre(pg, nom); D = DD(pg)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 800)
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
    await D("update=function(){}; modalQ.length=0; closeModal(); window.__t=toast; 1"); await pg.wait_for_timeout(300)
    # un message court ne reste que deux secondes : on le mesure dans l'image même où il est posé ; s'il est parti avant (machine lente), on le redemande
    for _ in range(3):
        await D(COURT)
        try: c = await (await pg.wait_for_function("()=>(%s)()&&(%s)()" % (POSE, VU), timeout=5000)).json_value(); break
        except Exception: c = await pg.evaluate(VU)
    R.ok(nom + ' : un message court tient sur une ligne', c['on'] and not c['sui'] and c['tout'] <= 17 and c['h'] < 34, c)
    # le jeu ne dit plus rien d'autre pendant qu'on suit le long message
    await D(LONG); await D("toast=function(){}; 1"); await pose(pg); e = await pg.evaluate(VU)
    await pg.screenshot(path=os.path.join(SORTIE, 'notif_%s_%d.png' % (langue, w)))
    R.ok(nom + ' : un long message ne dépasse pas deux lignes', e['on'] and e['h'] <= 50 and e['b'] < 150, e)
    R.ok(nom + ' : il reste dans l’écran, sans toucher un bouton', e['l'] >= 0 and e['r'] <= w and not e['touche'], e)
    fin = e['haut'] + e['vue'] >= e['tout'] - 1
    R.ok(nom + ' : la flèche dit s’il y a une suite', e['sui'] == (not fin), e)
    try: await pg.wait_for_function("()=>{ const t=document.querySelector('#toast .ntT'); return t.scrollTop+t.clientHeight>=t.scrollHeight-1; }", timeout=20000); vu = True
    except Exception: vu = False
    v = await pg.evaluate(VU); R.ok(nom + ' : le texte est montré jusqu’au bout', vu and v['on'] and not v['sui'], v)
    try: await pg.wait_for_function("()=>!document.getElementById('toast').classList.contains('on')", timeout=20000); vu = True
    except Exception: vu = False
    R.ok(nom + ' : puis le message s’en va', vu)
    g = await D("(()=>{ goalPick=()=>({id:'story',t:%r,v:1,n:3}); goalDraw(true); const t=document.querySelector('#goal .gt'); return {vu:t.clientHeight,tout:t.scrollHeight,large:t.scrollWidth-t.clientWidth}; })()" % BUT[langue])
    try: await pg.wait_for_function("()=>getComputedStyle(document.documentElement).getPropertyValue('--gh')===document.getElementById('goal').offsetHeight+'px'", timeout=10000)
    except Exception: pass
    await pg.wait_for_timeout(600)      # la fin du petit rebond de l'objectif
    R.ok(nom + ' : l’objectif se lit en entier', g['tout'] <= g['vu'] + 1 and g['large'] <= 1, g)
    p = await pg.evaluate("""()=>{ let x=document.getElementById('dx'), faux=!x; if(faux){ x=document.createElement('div'); x.id='dx'; document.body.appendChild(x); } const c=x.className, h=x.innerHTML; x.className=''; x.style.animation='none'; if(!h) x.textContent='Défi';
      const r=[x.getBoundingClientRect().bottom,document.getElementById('goal').getBoundingClientRect().top,document.getElementById('goal').getBoundingClientRect().bottom,document.getElementById('bottom').getBoundingClientRect().top]; x.style.animation=''; x.className=c; x.innerHTML=h; if(faux) x.remove(); return r; }""")
    R.ok(nom + ' : un défi express se pose au-dessus de l’objectif, et l’objectif au-dessus du menu', p[0] <= p[1] and p[2] <= p[3] + 6, p)
    if langue == 'fr' and w == 360:
        await D("document.getElementById('rushbar').className=''; document.getElementById('rushbar').innerHTML='<b>1:30</b><span>série ×3</span>'; rushHud=function(){}; toast=window.__t; 1")
        await D(LONG); await pose(pg); e = await pg.evaluate(VU)
        R.ok('pendant un coup de feu, le message passe sous le chrono', not e['touche'] and e['t'] > 130, e)
        await D("document.getElementById('rushbar').className='hide'; document.body.classList.add('fs2'); 1"); await D(LONG); await pose(pg); e = await pg.evaluate(VU)
        R.ok('en très grand texte, le message reste entre les boutons', not e['touche'] and e['h'] <= 62, e)
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for langue in ('fr', 'en', 'es'):
            await asyncio.gather(cas(b, langue, 360, 840), cas(b, langue, 690, 800))
        await b.close()
    R.fin()

asyncio.run(main())
