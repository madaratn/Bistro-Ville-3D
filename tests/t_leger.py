# Le mode léger (v0.99.58) : bords lissés, ombres au sol, couleurs, finesse qui suit le téléphone ; et le début de l'histoire en images.
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from commun import D as dbg, PASSER, Resultats, charger, init_partie, jeu_debug, navigateur, partie

JEU = jeu_debug()
R = Resultats('mode léger')


async def ouvrir(p, sv, extra='', w=360, h=840, leger=True, dpr=2):
    b = await navigateur(p); ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True); pg = await ctx.new_page(); R.suivre(pg)
    await pg.add_init_script(init_partie(sv, extra="localStorage.setItem('bv_lite','%s'); localStorage.setItem('bv_lang','fr'); %s" % ('1' if leger else '0', extra), leger=leger))
    await charger(pg, JEU, 800); return b, pg, dbg(pg)


async def image(p):
    b, pg, D = await ouvrir(p, partie(), "localStorage.setItem('bv_res_test','1');"); await D(PASSER)
    r = json.loads(await D("(()=>{ render(); const gl=renderer.getContext(); return JSON.stringify({leger:LITE,lisse:gl.getContextAttributes().antialias,fin:renderer.getPixelRatio(),ton:renderer.toneMapping===5,vu:LG.me&&LG.me.visible,taches:LG.n,debout:[...aObjs].filter(([a,o])=>o.on!==false&&o.root.visible&&!a.sitting).length,meubles:[...fObjs.values()].filter(o=>lgPied(o.g)).length,err:!!LG.err}); })()"))
    R.ok('bords lissés, image plus fine, couleurs réglées', r['leger'] and r['lisse'] and r['fin'] > 1 and r['ton'], r)
    R.ok('une ombre sous chaque meuble et chaque personnage debout', r['vu'] and not r['err'] and r['meubles'] > 20 and r['taches'] == r['debout'] + r['meubles'], r)
    r = json.loads(await D("(()=>{ enterVisit(); render(); const a=LG.me.visible; exitVisit(); render(); return JSON.stringify([a,LG.me.visible]); })()"))
    R.ok('pas de tache chez Belmont, et elles reviennent ensuite', r == [False, True], r)
    # le téléphone qui peine : l'image redevient comme avant ; le bon téléphone la garde
    J = "((ms,sec)=>{ lgFin=1.3; Object.assign(LGF,{on:true,t0:0,n:0,lent:0,der:0}); localStorage.removeItem('bv_lgfin'); mode='play'; ui.panel=null; modalQ.length=0; let t=1e6; const fin=t+sec*1000; while(t<fin){ t+=ms; lgMesure(t); } return JSON.stringify([lgFin,!!localStorage.getItem('bv_lgfin')]); })"
    await D("(()=>{ gfxRender=function(){}; titleOn=false; warming=false; return 1; })()")
    bon = json.loads(await D(J + "(16.7,60)")); lent = json.loads(await D(J + "(33.4,60)"))
    R.ok('la finesse baisse seulement si le téléphone peine', bon == [1.3, False] and lent == [1, True], (bon, lent)); await b.close()
    b, pg, D = await ouvrir(p, partie(), leger=False); await D(PASSER)
    r = json.loads(await D("(()=>{ render(); return JSON.stringify([LITE,!!LG.me,GFX.on,renderer.toneMapping===4]); })()"))
    R.ok('la qualité Haute ne change pas', r == [False, False, True, True], r); await b.close()


async def debut(p, lang, w, h):
    b, pg, D = await ouvrir(p, None, "localStorage.setItem('bv_lang','%s');" % lang, w, h, dpr=1); fr = []; pages = []; n = 0
    while await pg.evaluate("!!document.querySelector('#prolog #prNext')") and n < 15:
        await pg.wait_for_timeout(250); t = await pg.evaluate("(document.querySelector('#prolog')||{}).innerText||''")      # (la dernière image peut se retirer pendant l'attente)
        if lang != 'fr' and any(m in t for m in ('Pinson, de la banque', 'Déchirer', 'reprends', 'Odette est tomb', 'Rembourse')):
            fr.append(t[:120])
        # on compte les pages vues, pas les touchers : sur une machine lente, l'avis qui se déchire et la fin qui s'efface en prennent plus
        # lire la page et toucher le bouton dans le même appel : sinon l'avis finit de se déchirer entre les deux, et « Mais… » passe sans être compté
        s = await pg.evaluate("(()=>{ const s=(document.querySelector('#prolog:not(.out) .inCap small')||{}).textContent||''; document.querySelector('#prNext')?.click(); return s; })()"); n += 1
        if s and s not in pages: pages.append(s)
    R.ok('début de l’histoire en images (%s, %d×%d) : trois pages, tout est traduit' % (lang, w, h), len(pages) == 3 and n < 15 and not fr, (n, pages, fr)); await b.close()


async def main():
    async with async_playwright() as p:
        await image(p)
        for a in (('fr', 360, 840), ('en', 690, 800), ('es', 360, 840)):
            await debut(p, *a)
    R.fin()
asyncio.run(main())
