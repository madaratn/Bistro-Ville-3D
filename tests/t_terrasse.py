# La terrasse (retour d'un joueur : « l'emplacement des tables de la terrasse gêne, il est juste devant la porte et aussi dans le
# banc d'attente »). Pour chaque taille de salle : aucune table devant une porte, sur un banc d'attente, sur la boîte aux lettres
# ou chez le voisin ; les parasols ne se touchent pas ; personne ne perd une table déjà achetée. Puis un service : les passants
# viennent s'asseoir, sont servis et paient.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import SORTIE, Resultats, jeu_debug, navigateur, init_partie, partie, D as DD, charger, PASSER

R = Resultats('terrasse : des tables qui ne gênent ni les portes ni les bancs')
# Pour une taille de salle : les emplacements, et tout ce qu'ils doivent éviter (mêmes repères que le décor : src/render3d.js, src/life4.js, src/city.js)
PLAN = """JSON.stringify((()=>{ const S0=state.size, L=[];
 for(const s of [9,10,11,12,13,15]){ state.size=s; setSize();
  const anciens=[]; for(const d of [2.6,4.6,6.6]) for(const sg of [-1,1]){ const x=DX+sg*d; if(x>=.9&&x<=S-.9) anciens.push(x); }
  L.push({S:s,entree:DX,sortie:DXO,bancs:[DX-3,DX-2].filter(b=>b>=0&&b<S),xs:terrXs(),avant:anciens.length}); }
 state.size=S0; setSize(); return L; })())"""


def gene(x, a, b, w=.67):      # la table et ses deux chaises (0,67 de chaque côté) touchent-elles l'intervalle [a, b] ?
    return x + w > a and x - w < b


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 900, 'height': 620})
        await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','fr');"))
        R.suivre(pg)
        await charger(pg, jeu_debug())
        D = DD(pg)
        await D(PASSER)
        plan = json.loads(await D(PLAN))
        pb = []; perdu = []; serre = []
        for P in plan:
            S, xs = P['S'], P['xs']
            for x in xs:
                if gene(x, P['entree'], P['entree'] + 1): pb.append((S, x, 'entrée'))
                if gene(x, P['sortie'], P['sortie'] + 1): pb.append((S, x, 'sortie'))
                for bx in P['bancs']:
                    if gene(x, bx, bx + 1): pb.append((S, x, 'banc'))
                if gene(x, -1.35, -1.05): pb.append((S, x, 'boîte aux lettres'))
                if x + .67 > S + 3.45: pb.append((S, x, 'Le Belmont'))
                if x - .67 < -1.9: pb.append((S, x, 'banc public'))
            for i in range(len(xs)):
                for j in range(i + 1, len(xs)):
                    if abs(xs[i] - xs[j]) < 1.6: serre.append((S, xs[i], xs[j]))
            if len(xs) < min(4, P['avant']): perdu.append((S, P['avant'], len(xs)))
        R.ok('aucune table devant une porte, sur un banc, sur la boîte aux lettres ni chez le voisin (salles de 9 à 15 cases)', not pb, pb or [(P['S'], P['xs']) for P in plan])
        R.ok('les parasols ne se touchent pas (1,6 case entre deux tables)', not serre, serre)
        R.ok('personne ne perd une table déjà achetée (au moins autant de places qu’avant)', not perdu, perdu or [(P['S'], P['avant'], len(P['xs'])) for P in plan])
        R.ok('deux tables au moins dès la plus petite salle', all(len(P['xs']) >= 2 for P in plan), [(P['S'], len(P['xs'])) for P in plan])
        # ---- un service : grand soleil, midi, deux tables ----
        e = json.loads(await D("""JSON.stringify((()=>{ state.terr={n:2,tot:0}; state.meteo=state.meteo||{}; state.meteo.d=dayOf().n; state.meteo.k='soleil'; if(lifeW){ lifeW.rain=0; lifeW.t=999; }
          if(!isOpen()) setOpen(true); const d=dayOf(); d.t=DAY_LEN*4.2/15; TERR.key=''; terrBuild(); modalQ.length=0; closeModal();
          return {tables:TERR.seats.length/2,xs:[...new Set(TERR.seats.map(s=>s.tx))],z:TERR.seats[0].z-S,ouverte:terrOpenNow(),S,DX,DXO}; })())"""))
        R.ok('deux tables posées, terrasse ouverte', e['tables'] == 2 and e['ouverte'], e)
        R.ok('les deux tables sont à droite de la porte de sortie', all(x - .67 > e['DXO'] + 1 for x in e['xs']), e)
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path=os.path.join(SORTIE, 'terrasse.png'))
        r = json.loads(await D("""JSON.stringify((()=>{ let assis=0, servis=0, g=0; const t0=(state.terr.tot||0);
          while(g++<9000){ update(.1); meteoFx(.1); if(ui.panel){ modalQ.length=0; closeModal(); } const d=dayOf(); if(gameHour()>19) d.t=DAY_LEN*4.2/15;
            assis=Math.max(assis,TERR.seats.filter(s=>s.w&&s.w.sit).length); if((state.terr.tot||0)-t0>=2&&assis>=1) break; }
          return {assis,payes:(state.terr.tot||0)-t0,pas:g}; })())"""))
        R.ok('des passants s’assoient en terrasse, sont servis et paient', r['assis'] >= 1 and r['payes'] >= 2, r)
        await b.close()
    R.fin()

asyncio.run(main())
