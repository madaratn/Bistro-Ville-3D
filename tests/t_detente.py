# Médailles plus justes et mode Détente (v0.99.90, src/imprevus.js) : seuils selon le niveau, présence, propositions du mode tranquille ; trois langues, plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('médailles et mode Détente')
BOUTON = {'fr': 'Je préfère jouer tranquille', 'en': 'I’d rather take it easy', 'es': 'Prefiero jugar con calma'}
MEDAILLE = "const M=(diff,niv,s)=>{ (state.opt=state.opt||{}).diff=diff; state.level=niv; incReport=null; incSvEnd(Object.assign({k:'d',n:50,ss:50*85,lost:0,ok:5,ko:0,vip:0,g:0},s)); return incReport.n; };"


async def ouvrir(b, w, h, langue):
    ctx = await b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, reduced_motion='reduce')
    pg = await ctx.new_page(); R.suivre(pg, '%s %d' % (langue, w)); D = DD(pg)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000)
    return ctx, pg, D


async def regles(b):
    ctx, pg, D = await ouvrir(b, 360, 840, 'fr'); J = lambda c: D('JSON.stringify((()=>{ ' + c + ' })())')
    t = await pg.evaluate("document.getElementById('mc').innerText")
    R.ok('« Quoi de neuf ? » annonce les médailles et le mode tranquille, sans changer la difficulté', 'Des médailles plus justes' in t and 'Passer en Détente' in t and await D("incDiff()===1"), t[:300])
    await pg.evaluate("document.querySelector('#mc [data-a=chill]').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300)
    await pg.tap('#mc [data-a=chill]'); await pg.wait_for_timeout(300)
    R.ok('son bouton passe en Détente, et la partie le retient', await D("incDiff()===0&&JSON.parse(localStorage.getItem('bistroville_v2')).opt.diff===0"))
    await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D("window.__u=update; update=function(){}; modalQ.length=0; closeModal(); 1")
    e = json.loads(await J(MEDAILLE + "return [M(1,3,{ss:50*69}),M(1,3,{ss:50*60}),M(1,10,{ss:50*69,g:20}),M(1,10,{g:20}),M(1,10,{g:3}),M(1,10,{g:3,ok:1,ko:5}),M(1,5,{g:0}),M(2,3,{g:0}),M(2,3,{g:20})];"))
    R.ok('le régal suit le niveau ; à partir du niveau 6 (et en Chef) l’or demande d’être là', e == [3, 2, 2, 3, 2, 1, 3, 2, 3], e)
    e = json.loads(await J(MEDAILLE + "const o=[M(0,10,{g:0,ko:9,ok:0}),M(0,10,{lost:6}),M(0,10,{lost:20,ss:50*30})]; M(0,10,{}); const d=incReport.rw; M(1,10,{g:20}); o.push(d<incReport.rw,d>0); return o;"))
    R.ok('en Détente : accueil et régal seulement, jamais moins que le bronze, primes plus petites', e == [3, 3, 1, True, True], e)
    e = json.loads(await J("state.opt.diff=1; const d=dayOf(); d.night=false; d.sv=incSvNew(svcNow().k); const o=[]; dailyAdd('gest',1); o.push(d.sv.g); dailyAdd('help',1); o.push(d.sv.g); dailyAdd('served',1); o.push(d.sv.g); cpS().v=999; cpJoue('tour'); o.push(d.sv.g); return o;"))
    R.ok('un petit geste ou un coup de main compte 1, un coup du patron 4', e == [1, 2, 2, 6], e)
    e = json.loads(await J("const o=[]; for(const k of [0,1,2]){ state.opt.diff=k; o.push(patRate()); } state.opt.diff=0; state.level=10; custs.forEach(c=>c.pat=90); return [o[0]<o[1]*.6,o[1]<o[2]];"))
    R.ok('en Détente les clients patientent nettement plus', e == [True, True], e)
    # un vrai service en Détente : ni imprévu, ni caisse, et une médaille au bout
    e = json.loads(await J("incReport=null; rush=null; cpA=null; render=function(){}; let inc=0, cash=0; const n0=dayOf().served||0; for(let i=0;i<4500;i++){ __u(.1); inc+=incs.length; cash+=custs.filter(c=>c.cashT!==undefined).length; if(ui.panel){ modalQ.length=0; closeModal(); } if(incReport) break; } return [inc,cash,incReport?incReport.n:0,incReport?incReport.C.length:0,(dayOf().served||0)-n0];"))
    R.ok('un service entier en Détente : aucun imprévu, aucune caisse à tenir, une médaille', e[0] == 0 and e[1] == 0 and e[2] >= 2 and e[3] == 2 and e[4] > 10, e)
    # un soir difficile : la proposition vient une fois, et seulement à qui joue en Normale
    e = json.loads(await J("const S2=incS(), q=()=>{ let n=0; const f=setTimeout; window.setTimeout=(g)=>{ n++; return 0; }; try{ incSoir({n:5,lost:8,served:50}); }finally{ window.setTimeout=f; } return n; }; S2.dur=0; state.level=4; state.opt.diff=0; const o=[q()]; state.opt.diff=1; o.push(q(),q()); S2.dur=0; state.level=12; o.push(q()); return o;"))
    R.ok('après un soir difficile, Odette propose le mode tranquille une seule fois', e == [0, 1, 0, 0], e)
    await ctx.close()


async def ecran(b, langue, w, h):
    nom = '%s %d×%d' % (langue, w, h); ctx, pg, D = await ouvrir(b, w, h, langue)
    await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D("update=function(){}; modalQ.length=0; closeModal(); state.level=10; achBanner=function(){}; 1"); await pg.wait_for_timeout(300)
    await D("incSvEnd({k:'d',n:50,ss:4250,lost:0,ok:5,ko:0,vip:0,g:3}); incRepShow(); 1"); await pg.wait_for_timeout(600)
    e = await pg.evaluate("()=>{ const s=document.getElementById('svr'), r=s.getBoundingClientRect(); return {l:r.left,r:r.right,h:r.height,n:s.querySelectorAll('em i').length,deb:s.scrollWidth-s.clientWidth,t:s.innerText}; }")
    await pg.screenshot(path=os.path.join(SORTIE, 'medaille_%s_%d.png' % (langue, w)))
    R.ok(nom + ' : la médaille montre ses quatre critères sans déborder', e['l'] >= 0 and e['r'] <= w and e['n'] == 4 and e['deb'] <= 1 and e['h'] < 110, e)
    for cle, f in (('jour 2', 'incIntroCash'), ('jour 3', 'incIntroEv'), ('les deux', "incIntro.bind(null,'La salle a besoin de toi')")):
        await D("state.opt=state.opt||{}; state.opt.diff=1; (%s)(); nextModal(); 1" % f); await pg.wait_for_timeout(500)
        e = await pg.evaluate("()=>{ const m=document.getElementById('mc'), b=m.querySelector('[data-a=chill]'); if(!b) return null; b.scrollIntoView({block:'center'}); const r=b.getBoundingClientRect(); return {t:b.textContent,dans:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,large:m.scrollWidth<=m.clientWidth+1}; }")
        await pg.screenshot(path=os.path.join(SORTIE, 'detente_%s_%d.png' % (langue, w)))
        R.ok(nom + ' : la fenêtre (%s) propose de jouer tranquille' % cle, e and e['t'] == BOUTON[langue] and e['dans'] and e['large'], e)
        await pg.tap('#mc [data-a=chill]'); await pg.wait_for_timeout(300)
        R.ok(nom + ' : un toucher suffit (%s)' % cle, await D("incDiff()===0&&!ui.panel"))
    await D("incS().dur=0; state.level=4; state.opt.diff=1; incSoir({n:5,lost:8,served:50}); 1"); await pg.wait_for_timeout(200); await D("nextModal(); 1"); await pg.wait_for_timeout(500)
    await pg.screenshot(path=os.path.join(SORTIE, 'soir_%s_%d.png' % (langue, w)))
    await pg.tap('#mc .b.alt[data-a=close]'); await pg.wait_for_timeout(300)
    R.ok(nom + ' : « Je garde le défi » ne change rien', await D("incDiff()===1"))
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await regles(b)
        for langue in ('fr', 'en', 'es'):
            for w, h in ((360, 840), (690, 800)): await ecran(b, langue, w, h)
        await b.close()
    R.fin()

asyncio.run(main())
