# Accessibilité des écrans principaux, au format téléphone :
#  - axe-core (l'outil de référence) : contrastes des textes (4,5:1), noms des boutons et des champs, images ;
#  - zones de toucher : chaque bouton se touche dans un carré d'au moins 48 × 48 px (recommandation Android),
#    zone invisible comprise, sauf là où un voisin cliquable ou le bord d'une zone qui défile l'arrête.
# En français sur tous les écrans, puis en anglais et en espagnol sur ceux qui ont le plus de texte.
import asyncio, json, os, subprocess
from playwright.async_api import async_playwright
from commun import Resultats, SORTIE, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('accessibilité (contrastes, noms, zones de toucher)')
ICI = os.path.dirname(os.path.abspath(__file__))
AXE = os.path.join(ICI, 'node_modules', 'axe-core', 'axe.min.js')
REGLES = ['color-contrast', 'button-name', 'label', 'link-name', 'image-alt', 'input-button-name', 'aria-required-attr', 'aria-valid-attr-value', 'nested-interactive']
ECRANS = [
    ('jeu', ''), ('menu', "openPanel('menu','carte')"), ('recettes', "openPanel('menu','plats')"), ('équipe', "openPanel('staff')"),
    ('compétences', "(()=>{ ui.ev=state.staff.find(s=>!s.vet).id; openPanel('evo'); })()"), ('personnages · à gagner', "(()=>{ ui.pk='mado'; openPanel('perso'); })()"),
    ('personnages · premium', "(()=>{ ui.pk='nino'; openPanel('perso'); })()"),
    ('histoire', "openPanel('story')"), ('carnet', "openPanel('carnet')"), ('aujourd’hui', "openPanel('today')"), ('plus', "openPanel('more')"),
    ('succès', "openPanel('succes')"), ('la Ville', "openPanel('ville','carte')"), ('réglages · jeu', "openPanel('settings','jeu')"),
    ('réglages · image', "openPanel('settings','image')"), ('réglages · partie', "openPanel('settings','partie')"), ('note', "openPanel('rating')"),
    ('mini-jeux', "openPanel('daily')"), ('potager', "openPanel('garden','potager')"), ('marché', "openPanel('garden','marche')"),
    ('profil', "(()=>{ state.me=state.me||{n:'Alex',g:'m'}; ui.pfic=true; openPanel('profil'); })()"),
    ('comptes', "openPanel('gestion')"), ('souvenirs', "openPanel('souvenirs')"),
    ('déco', "closeModal(); enterEdit()"), ('déco, table choisie', "(()=>{ const f=state.furn.find(f=>kindOf(f)==='table'); sel=f; editUI(); })()"),
    ('scène et choix', "(()=>{ exitEdit(); sceneQ({lines:[['o','Te revoilà, mon grand ! On reprend ?'],['?','x',[['Oui',{}],['Non',{}]]]]}); })()"),
]
# attend la fin des fondus et des glissements en cours (6 s au plus), puis met au repos les animations en boucle
CALME = """async()=>{ const fin=document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity);
 await Promise.race([Promise.all(fin.map(a=>a.finished.catch(()=>0))), new Promise(r=>setTimeout(r,6000))]);
 window.__boucles=document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations===Infinity);
 window.__boucles.forEach(a=>{ a.pause(); a.currentTime=0; }); return window.__boucles.length; }"""
REPRISE = "()=>{ (window.__boucles||[]).forEach(a=>{ try{ a.play(); }catch(e){} }); window.__boucles=[]; }"
AUSSI = ('menu', 'équipe', 'personnages · premium', 'profil', 'histoire', 'la Ville', 'réglages · jeu', 'comptes', 'déco')   # en anglais et en espagnol

ZONES = r"""(()=>{ const out=[]; const sel='button,a[href],[role=button],input,select,textarea';
 // les animations en boucle (bouton qui se dandine pour attirer l'œil) sont mises au repos le temps de la mesure
 const boucles=document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations===Infinity); boucles.forEach(a=>{ a.pause(); a.currentTime=0; });
 const vis=e=>{ const r=e.getBoundingClientRect(); if(r.width<2||r.height<2) return null; if(r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth) return null; let p=e; while(p){ const t=getComputedStyle(p); if(t.display==='none'||t.visibility==='hidden'||+t.opacity===0||t.pointerEvents==='none') return null; p=p.parentElement; } return r; };
 const clip=e=>{ let p=e.parentElement; while(p&&p!==document.body){ const s=getComputedStyle(p); if(s.overflow!=='visible'||s.overflowX!=='visible'||s.overflowY!=='visible') return p.getBoundingClientRect(); p=p.parentElement; } return null; };
 for(const e of document.querySelectorAll(sel)){ if(e.closest('[aria-hidden=true]')) continue; const r=vis(e); if(!r) continue;
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  { const c0=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,cx)),Math.min(innerHeight-1,Math.max(0,cy))); if(!c0||(c0!==e&&!e.contains(c0))) continue; }   // caché sous une fenêtre
  const hx=Math.max(r.width,48)/2-1.5, hy=Math.max(r.height,48)/2-1.5, C=clip(e), bad=[];
  for(const [x,y] of [[cx-hx,cy],[cx+hx,cy],[cx,cy-hy],[cx,cy+hy]]){
   if(x<0||y<0||x>=innerWidth||y>=innerHeight) continue;
   if(C&&(x<C.left||x>C.right||y<C.top||y>C.bottom)) continue;   // bord d'une zone qui défile
   const h=document.elementFromPoint(x,y); if(!h||h===e||e.contains(h)) continue; const o=h.closest(sel); if(o&&o!==e) continue; bad.push(Math.round(x-cx)+','+Math.round(y-cy)); }
  if(bad.length) out.push((e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className).trim().split(/\s+/)[0])+' «'+(e.getAttribute('aria-label')||e.innerText||'').trim().slice(0,24)+'» '+Math.round(r.width)+'×'+Math.round(r.height)); }
 boucles.forEach(a=>a.play()); return out; })()"""


def axe_dispo():
    if not os.path.exists(AXE):
        subprocess.run(['npm', 'install', '--silent', '--no-audit', '--no-fund'], cwd=ICI, check=True)
    return open(AXE, encoding='utf-8').read()


async def langue(p, lg, ecrans):
    b = await navigateur(p)
    ctx = await b.new_context(viewport={'width': 360, 'height': 740}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % lg))
    R.suivre(pg, lg)
    D = DD(pg)
    await charger(pg, jeu_debug())
    await D(PASSER)
    await D("(()=>{ if(!isOpen()) setOpen(true); for(let i=0;i<400;i++) update(.1); modalQ.length=0; closeModal(); return 1 })()")
    await pg.add_script_tag(content=axe_dispo())
    for nom, js in ecrans:
        if js:
            await D("(()=>{ " + js + "; return 1 })()")
        await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{ const t=document.querySelector('#toast'); if(t) t.classList.remove('on'); }")
        await pg.evaluate(CALME)
        ax = await pg.evaluate("async R=>{ const r=await axe.run(document,{runOnly:{type:'rule',values:R}}); return r.violations.map(v=>v.id+' ×'+v.nodes.length+' : '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+((n.any[0]||n.all[0]||{}).message||'').replace(/^Element has insufficient color contrast of /,'contraste ').slice(0,90)).join(' | ')) }", REGLES)
        R.ok('%s · %s : axe-core sans défaut' % (lg, nom), not ax, ax[:3])
        z = await pg.evaluate(ZONES)
        R.ok('%s · %s : zones de toucher de 48 px' % (lg, nom), not z, z[:4])
        if lg != 'fr':   # les étiquettes ajoutées par src/acces.js sont dans la langue du jeu
            fr = await D("(()=>{ const F=new Set(Object.values(Object.assign({},ACC_SYM,ACC_E,ACC_A,ACC_ID,ACC_MOM,ACC_IN))); return [...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).filter(l=>F.has(l)); })()")
            R.ok('%s · %s : étiquettes traduites' % (lg, nom), not fr, fr[:4])
            ax = ax or fr
        if ax or z:
            await pg.screenshot(path=os.path.join(SORTIE, 'acces_%s_%s.png' % (lg, nom.replace(' ', '_').replace('’', '').replace('·', ''))))
        await pg.evaluate(REPRISE)
        if nom not in ('jeu', 'déco', 'déco, table choisie', 'scène et choix'):
            await D("closeModal(); 1")
    await b.close()


async def main():
    async with async_playwright() as p:
        await langue(p, 'fr', ECRANS)
        for lg in ('en', 'es'):
            await langue(p, lg, [e for e in ECRANS if e[0] in AUSSI or e[0] == 'jeu'])
    R.fin()

asyncio.run(main())
