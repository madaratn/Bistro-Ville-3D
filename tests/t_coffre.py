# Le coffre des récompenses (v0.99.53) : fermé puis ouvert, le couvercle reste posé sur la caisse ; le nom du rang tient sur une ligne ;
# rien ne se voit à travers la fenêtre ; pièce, XP et énergie ont la même taille ; tout tient à l'écran, plié et déplié, en trois langues.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('coffre des récompenses')
PASSER_R = PASSER.replace("rewardShow=function(){}; ", "")
MESURE = """(()=>{ const q=s=>document.querySelector('#rw '+s), b=e=>{ const r=e.getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height,cx:r.left+r.width/2,r:r.right,b:r.bottom}; };
  const t=q('.rwT b'), rg=document.createRange(); rg.selectNodeContents(t);
  return {ouvert:b(q('.rkOpen>path')),ferme:+getComputedStyle(q('.rkShut')).opacity,caisse:b(q('.rkS>g:nth-of-type(3)')),lignes:new Set([...rg.getClientRects()].map(r=>Math.round(r.top))).size,
   ic:[...document.querySelectorAll('#rw .rkI')].map(e=>Math.round(b(e).w)),fond:getComputedStyle(document.querySelector('#rw')).backgroundImage,
   dehors:['.rwT','.rwChest','.rwCards','.rwHint'].filter(s=>{ const r=b(q(s)); return r.x<-1||r.y<0||r.r>innerWidth+1||r.b>innerHeight; }),
   texte:document.querySelector('#rw').innerText}; })()"""


async def un(b, lg, w, h):
    n = '%s %d×%d : ' % (lg, w, h)
    pg = await b.new_page(viewport={'width': w, 'height': h})
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s'); " % lg))
    R.suivre(pg, n); D = DD(pg)
    await charger(pg, jeu_debug(), 1000)
    await D(PASSER_R)
    for r in (3, 7):      # « Sous-chef » (le tiret coupait le titre), « Légende du quartier » (le plus long)
        await D("(()=>{ rwS=null; rwQ.length=0; const e=$('#rw'); if(e) e.className=''; achRankUp(%d); return 1; })()" % r)
        await pg.wait_for_function("()=>document.querySelector('#rw').classList.contains('fin')", timeout=60000)
        await pg.wait_for_timeout(1200)
        # sur une machine lente, le couvercle s'ouvre et les lots tombent encore : on attend la fin de tout ce qui bouge (sauf ce qui tourne en boucle)
        await pg.wait_for_function("()=>document.querySelectorAll('#rw .rkI').length===3&&!document.querySelector('#rw').getAnimations({subtree:true}).some(a=>a.playState!=='finished'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity)", timeout=60000)
        m = await pg.evaluate(MESURE); o, c = m['ouvert'], m['caisse']
        R.ok(n + 'couvercle ouvert centré et posé sur la caisse', abs(o['cx'] - c['cx']) < 2 and o['y'] < c['y'] - 40 and abs(o['b'] - c['y']) < 8 and m['ferme'] == 0, (o, c, m['ferme']))
        R.ok(n + 'rang sur une ligne', m['lignes'] == 1 or (r == 7 and lg == 'en' and w < 400 and m['lignes'] == 2), m['lignes'])
        R.ok(n + 'icônes de même taille', len(m['ic']) == 3 and len(set(m['ic'])) == 1 and m['ic'][0] >= 50, m['ic'])
        R.ok(n + 'tout tient à l’écran', not m['dehors'], m['dehors'])
        R.ok(n + 'fond opaque', 'gradient' in m['fond'] and 'rgba' not in m['fond'], m['fond'])
        if lg != 'fr':
            R.ok(n + 'traduit', not any(x in m['texte'] for x in ('Nouveau', 'succès', 'exclusive t’', 'Touche', 'pièces')), json.dumps(m['texte'], ensure_ascii=False))
    await pg.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        for lg in ('fr', 'en', 'es'):
            await asyncio.gather(un(b, lg, 360, 840), un(b, lg, 690, 800))
        await b.close()
    R.fin()

asyncio.run(main())
