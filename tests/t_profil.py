# Le profil du restaurant (v0.99.54) : l'ouvrir, choisir une icône, changer le pseudo et le nom, les chiffres, la sauvegarde, une ancienne partie.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('profil du restaurant : icône, pseudo, nom, chiffres')
CAP = os.environ.get('PROFIL_CAPTURES')
TIENT = "(()=>{ const m=document.getElementById('mc'), out=[...m.querySelectorAll('*')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.left<-1||r.right>innerWidth+1); }).length; return [m.scrollWidth<=m.clientWidth+1,out]; })()"


async def pret(pg, D):
    await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
    await D("(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(400)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 360, 'height': 840}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); await pg.add_init_script(init_partie(partie())); R.suivre(pg); D = DD(pg)
        await charger(pg, jeu_debug(), 1200)
        J = lambda c: D('JSON.stringify(' + c + ')')

        # 1) une partie d'avant : elle s'ouvre, l'annonce est là, l'icône de départ aussi
        R.ok('« Quoi de neuf ? » annonce le profil', 'Ton profil' in await pg.evaluate("document.getElementById('mc').innerText"))
        await pret(pg, D)
        e = json.loads(await J("[state.prof===undefined,pfIc(),!!document.querySelector('#pAva img'),PF_K.length,PF_K.every(k=>pfUrl(k).startsWith('data:')||pfUrl(k).length>20)]"))
        R.ok('ancienne partie : une icône par défaut, seize au choix, toutes dessinées', e == [True, 't1', True, 16, True], e)

        # 2) de vrais touchers : ouvrir, choisir une icône
        await D("(()=>{ state.me={n:'Alex',g:'m'}; return 1; })()")
        await pg.tap('#pLvl'); await pg.wait_for_timeout(900)
        e = json.loads(await J("[ui.panel,document.getElementById('pfNom').value===state.name,document.getElementById('pfPseudo').value]"))
        R.ok('toucher l’icône ouvre le profil, avec le nom et le pseudo déjà connus', e == ['profil', True, 'Alex'], e)
        R.ok('plié : rien ne dépasse', json.loads(await J(TIENT)) == [True, 0])
        await pg.tap('#modal [data-a=pfic]'); await pg.wait_for_timeout(700)
        R.ok('plié, icônes ouvertes : rien ne dépasse', json.loads(await J(TIENT)) == [True, 0])
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'icones.png'))
        await pg.fill('#pfPseudo', 'Sam'); await pg.tap('#modal [data-a=pfset][data-v=b2]'); await pg.wait_for_timeout(500)
        e = json.loads(await J("[state.prof.ic,state.me.n,state.me.g,!document.querySelector('#modal .pfG'),document.querySelector('#pAva img').src===pfUrl('b2')]"))
        R.ok('icône choisie, affichée en haut ; le pseudo en cours de frappe est gardé', e == ['b2', 'Sam', 'm', True, True], e)

        # 3) les noms : nettoyés, limités, jamais vides ; fermer la fenêtre pendant la frappe ne perd rien
        await pg.fill('#pfNom', '  Au <b>Bon</b>   Coin de Paris '); await pg.press('#pfNom', 'Enter'); await pg.wait_for_timeout(300)
        n = json.loads(await J("[state.name,document.getElementById('pfNom').value]"))
        R.ok('nom nettoyé et limité à 16 lettres', n[0] == n[1] and '<' not in n[0] and '>' not in n[0] and 0 < len(n[0]) <= 16, n)
        await pg.fill('#pfNom', '   '); await pg.press('#pfNom', 'Enter')
        R.ok('un nom vidé garde l’ancien', json.loads(await J("[state.name,document.getElementById('pfNom').value]")) == n)
        await pg.fill('#pfNom', "L'Ami & Co"); await D("(()=>{ closeModal(); return 1; })()")
        e = json.loads(await J("[state.name,mpDoc().n,mpDoc().b,JSON.stringify(mpDoc()).includes('b2')]"))
        R.ok('fermé en pleine frappe : gardé ; la Ville reçoit nom et pseudo, jamais l’icône', e == ["L'Ami & Co", "L'Ami & Co", 'Sam', False], e)

        # 4) les chiffres sont ceux de la partie
        await D("(()=>{ openPanel('profil'); return 1; })()"); await pg.wait_for_timeout(700)
        e = json.loads(await J("[[...document.querySelectorAll('#modal .pfS b')].map(x=>x.textContent.replace(/\\s/g,'')),[String(dayNow()),String(aT('served')),String(seatCount()),String(state.staff.length)]]"))
        R.ok('les chiffres du bistrot', e[0][1:5] == e[1] and len(e[0]) == 6, e)
        await D("(()=>{ closeModal(); openPanel('more'); return 1; })()"); await pg.wait_for_timeout(700)
        await pg.tap('#modal .moreB[data-v=profil]'); await pg.wait_for_timeout(700)
        R.ok('Plus → Profil', await D("ui.panel") == 'profil')

        # 4 bis) les réglages depuis le profil (v0.99.63) : visibles sans défiler, et le nom en cours de frappe est gardé
        v = await pg.evaluate("()=>{ const r=document.querySelector('#modal .pfR').getBoundingClientRect(); return r.top>=0&&r.bottom<=innerHeight&&r.height>=48; }")
        await pg.fill('#pfPseudo', 'Lou'); await pg.tap('#modal .pfR'); await pg.wait_for_timeout(700)
        e = json.loads(await J("[ui.panel,state.me.n,!!document.querySelector('#modal .lgR')]"))
        R.ok('profil → réglages, langue comprise ; la frappe est gardée', v and e == ['settings', 'Lou', True], (v, e))
        await D("(()=>{ state.me.n='Sam'; closeModal(); return 1; })()")

        # 5) registre pas encore signé : on le propose, sans décider à la place du joueur
        await D("(()=>{ closeModal(); window.__me=state.me; state.me=null; openPanel('profil'); return 1; })()")
        R.ok('registre pas signé : le bouton pour le signer', await D("!!document.querySelector('#modal [data-a=meEdit]')&&!document.querySelector('#modal #pfPseudo')"))
        await D("(()=>{ state.me=window.__me; renderPanel(); return 1; })()")

        # 6) déplié, puis la sauvegarde relue
        await pg.set_viewport_size({'width': 690, 'height': 800}); await pg.wait_for_timeout(500)
        R.ok('déplié : rien ne dépasse', json.loads(await J(TIENT)) == [True, 0])
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'deplie.png'))
        await D("(()=>{ closeModal(); save(); return 1; })()")
        sv = await pg.evaluate("localStorage.getItem('bistroville_v2')"); await pg.close()
        pg2 = await ctx.new_page(); R.suivre(pg2); await pg2.add_init_script(init_partie(sv)); await charger(pg2, jeu_debug(), 1200)
        e = json.loads(await DD(pg2)("JSON.stringify([state.name,state.me.n,pfIc()])"))
        R.ok('sauvegarde relue : nom, pseudo et icône', e == ["L'Ami & Co", 'Sam', 'b2'], e)
        await b.close()
    R.fin()

asyncio.run(main())
