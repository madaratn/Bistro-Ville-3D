# En visite (chez un voisin de la Ville, ou dans un restaurant témoin), l'aménagement d'un autre remplace le mien : mes clients et mon
# équipe ne doivent pas rester affichés, assis sur des chaises qui ne sont plus là (retour d'un joueur : « mes clients flottent dans l'air »).
# Depuis la v0.99.42, un voisin a sa propre équipe et ses propres clients (voir t_voisins.py) : ce sont eux qu'on voit chez lui, jamais
# les miens. Le restaurant témoin, lui, reste une salle d'exposition vide.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, jeu_debug, navigateur, init_partie, partie, D as DD, charger, PASSER

R = Resultats('visites : mes clients ne restent pas affichés chez les autres')
ETAT = "JSON.stringify({mode:mode,visite:!!MP.vis,temoin:!!showBak,persos:agentRoot.visible,clients:custs.length,assis:custs.filter(c=>c.sitting).length,equipe:crew.length,meubles:state.furn.length,barre:!!document.querySelector('#vbar:not(.hide)'),ids:custs.map(c=>'client '+c.id).concat(crew.map(a=>'équipe '+a.s.id)),vivant:typeof VZ!=='undefined'&&VZ.on})"


async def attendre(pg, D, cond, ms=20000):
    """Attend qu'une expression du jeu soit vraie (la carte de voyage couvre l'aller et le retour)."""
    t = 0
    while t <= ms:
        if await D(cond):
            return True
        await pg.wait_for_timeout(150); t += 150
    return False


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 412, 'height': 880})
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','fr');"))
        R.suivre(pg)
        await charger(pg, jeu_debug())
        D = DD(pg)
        await D(PASSER)
        # un service en cours : des clients assis, l'équipe au travail
        await D("(()=>{ if(!isOpen()) setOpen(true); let g=0; while(g++<6000&&custs.filter(c=>c.sitting).length<3){ update(.1); if(ui.panel){ modalQ.length=0; closeModal(); } } modalQ.length=0; closeModal(); return 1; })()")
        await D("(()=>{ update=function(){}; return 1; })()")      # le service s'arrête là : on compare les mêmes clients avant, pendant et après les visites
        await pg.wait_for_timeout(800)
        e0 = json.loads(await D(ETAT))
        R.ok('chez moi : des clients assis et mon équipe, affichés', e0['mode'] == 'play' and e0['assis'] >= 3 and e0['equipe'] > 0 and e0['persos'], e0)
        # ---- chez un voisin du jeu ----
        nid = await D("(()=>{ const v=MP.all.find(p=>p.npc); return v?v.id:''; })()")
        R.ok('la Ville a des voisins du jeu à visiter', bool(nid), nid)
        await D("mpVisit(%s)" % json.dumps(nid)); await attendre(pg, D, "!!MP.vis&&!VZ.carte"); await pg.wait_for_timeout(600)
        e1 = json.loads(await D(ETAT))
        R.ok('en visite chez un voisin : son aménagement, la barre de visite', e1['mode'] == 'show' and e1['visite'] and e1['barre'] and e1['meubles'] != e0['meubles'], e1)
        R.ok('en visite chez un voisin : aucun de mes clients, aucun membre de mon équipe n’est affiché', not (set(e1['ids']) & set(e0['ids'])), sorted(set(e1['ids']) & set(e0['ids']))[:6])
        R.ok('… ce sont son équipe et ses clients qu’on voit', e1['vivant'] and e1['persos'] and e1['equipe'] >= 2 and e1['clients'] >= 1, e1)
        await pg.screenshot(path=__import__('os').path.join(__import__('commun').SORTIE, 'visite_voisin.png'))
        await D("mpVisExit()"); await attendre(pg, D, "!MP.vis&&!VZ.carte&&mode==='play'"); await pg.wait_for_timeout(500)
        await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(500)
        e2 = json.loads(await D(ETAT))
        R.ok('de retour chez moi : tout le monde est là, affiché, aucun n’est perdu', e2['mode'] == 'play' and not e2['visite'] and e2['persos'] and e2['clients'] == e0['clients'] and e2['assis'] == e0['assis'] and e2['equipe'] == e0['equipe'] and e2['meubles'] == e0['meubles'] and sorted(e2['ids']) == sorted(e0['ids']), e2)
        # ---- dans un restaurant témoin ----
        await D("showEnter()"); await pg.wait_for_timeout(900)
        e3 = json.loads(await D(ETAT))
        R.ok('restaurant témoin : mes clients et mon équipe ne sont pas affichés', e3['mode'] == 'show' and e3['temoin'] and not e3['persos'], e3)
        await D("showExit()"); await pg.wait_for_timeout(900)
        e4 = json.loads(await D(ETAT))
        R.ok('sortie du restaurant témoin : tout le monde est de retour', e4['mode'] == 'play' and e4['persos'] and e4['clients'] == e0['clients'] and e4['meubles'] == e0['meubles'], e4)
        await b.close()
    R.fin()

asyncio.run(main())
