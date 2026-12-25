# Nouvelle partie avec le prologue en 3D (celui des téléphones récents : le grand bistrot d'autrefois simulé pour de bon),
# lu jusqu'au bout, puis la première scène avec le café offert à M. Pinson.
# Rien du bistrot d'autrefois ne doit rester dans la vraie partie : avant la v0.99.27, ses commandes de boissons restaient,
# et le serveur les portait une à une à des tables vides, en allers-retours sans fin.
# Les machines de test ont peu de cœurs : le jeu y choisit le mode léger (prologue en images). On force donc la 3D.
import asyncio, os
from playwright.async_api import async_playwright
from commun import SORTIE, DATE_CALME, Resultats, navigateur, jeu_debug, charger, D as DD, UNE_FOIS

R = Resultats('prologue en 3D, puis la première scène (café offert à M. Pinson)')

ETAT = r"""(()=>{ const w=crew.find(a=>a.s.role==='waiter');
 return { boissons:drinkOrders.filter(d=>!d.cancel&&d.st!=='served').length, clients:custs.length, imprevus:(typeof incs!=='undefined'?incs.length:0),
  serveur:w?(w.job?Object.keys(w.job).join(','):'')+(w.carry?' ['+w.carry+']':''):'?', ouvert:isOpen(), lite:LITE }; })()"""


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 360, 'height': 740})
        await pg.add_init_script(UNE_FOIS + "localStorage.clear(); localStorage.setItem('bv_lite','0'); localStorage.setItem('bv_fete','%s'); }" % DATE_CALME)
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1000)
        e = await D(ETAT)
        R.ok('le jeu est en 3D (pas en mode léger)', e['lite'] is False, e)
        R.ok('le prologue en 3D est lancé', await D("typeof cine!=='undefined'&&!!cine"))
        await pg.wait_for_timeout(1500)
        R.ok('le grand bistrot d’autrefois sert ses clients (et leurs boissons)', (await D("custs.length")) > 10, await D("custs.length+' clients, '+drinkOrders.length+' boissons'"))
        # le prologue, page après page
        for _ in range(20):
            if not await pg.evaluate("!!document.querySelector('#prNext')"):
                break
            try:
                await pg.click('#prNext', timeout=20000)
            except Exception:   # sur une machine lente, la 3D du prologue peut retarder le geste : on appuie directement
                await pg.evaluate("(()=>{ const b=document.querySelector('#prNext'); if(b) b.click(); })()")
            await pg.wait_for_timeout(1300)
        await pg.wait_for_function("()=>!document.querySelector('#prolog')", timeout=30000)
        # la première scène : prénom, puis le café offert à M. Pinson
        vu = []
        for _ in range(90):
            st = await pg.evaluate("(()=>{ const s=document.querySelector('#sc'); if(!s||!/\\bin\\b/.test(s.className)) return 'off'; if(document.querySelector('.scMe input')) return 'me'; if(document.querySelector('.scCh [data-c]')) return 'ask'; return 'line'; })()")
            if st == 'off':
                if vu:
                    break
                await pg.wait_for_timeout(500)
                continue
            vu.append(st)
            if st == 'me':
                await pg.fill('.scMe input', 'Sam'); await pg.click('[data-g=m]')
            elif st == 'ask':
                await pg.click('.scCh [data-c="0"]')
            else:
                await pg.mouse.click(180, 300)
            await pg.wait_for_timeout(350)
        R.ok('première scène jouée, café offert à M. Pinson', 'ask' in vu, ''.join(x[0] for x in vu))
        e = await D(ETAT)
        R.ok('rien ne reste du bistrot d’autrefois (boissons, clients, imprévus)', e['boissons'] == 0 and e['clients'] == 0 and e['imprevus'] == 0, e)
        # bistrot fermé : le serveur attend, les mains vides
        occupe = []
        for _ in range(8):
            e = await D(ETAT)
            if e['serveur']:
                occupe.append(e['serveur'])
            await pg.wait_for_timeout(600)
        R.ok('bistrot fermé : le serveur ne porte rien et n’a rien à faire', not occupe and not e['ouvert'], occupe[:3])
        await pg.screenshot(path=os.path.join(SORTIE, 'prologue3d.png'))
        await b.close()
    R.fin()

asyncio.run(main())
