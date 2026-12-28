# Partie réelle en accéléré, sans rien neutraliser : un « joueur » ferme les fenêtres, joue les scènes, fait la mise en place.
# Vérifie qu'aucune erreur ne survient, qu'aucune scène ne bloque et que les journées s'enchaînent.
# Durée : TESTS_PARTIE_S secondes (60 par défaut).
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
from commun import Resultats, BRUIT, jeu_debug, navigateur, partie, init_partie, D as DD, charger
R = Resultats('partie jouée en accéléré')
DUREE = int(os.environ.get('TESTS_PARTIE_S', '60'))
async def main():
  async with async_playwright() as p:
    b=await navigateur(p)
    ctx=await b.new_context(viewport={'width':360,'height':684},has_touch=True,is_mobile=True)
    pg=await ctx.new_page()
    await pg.add_init_script(init_partie(partie('ancienne')))
    R.suivre(pg, console=True)
    D=DD(pg)
    await charger(pg, jeu_debug())
    # on ferme les fenêtres comme le ferait un joueur, sans rien neutraliser
    await D("""(()=>{ window.__log=[]; const t0=toast; toast=function(s){ window.__log.push('T '+Math.round(gameHour()*10)/10+'h '+String(s).slice(0,90)); return t0(s); };
      window.__tick=function(){ // le « joueur » : ferme les fenêtres, ramasse ce qui traîne
        const H=Math.round(gameHour()*10)/10+'h ';
        if(scOn){ let g=0; window.__log.push('S '+H+'« '+(scOn.o.title||'')+' »'); while(scOn&&g++<90){ if(scOn.wait==='ask'){ const O=scOn.ask[2]; let i=Math.floor(Math.random()*O.length); if(scCost(O[i][1])>state.coins) i=(i+1)%O.length; window.__log.push('    ? '+scOn.ask[1]+' → '+O[i][0].slice(0,80)); scPick(i); const tg=document.querySelector('.scTag'); if(tg&&tg.textContent) window.__log.push('    ['+[...tg.querySelectorAll('span')].map(x=>x.textContent).join(' | ')+']'); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); if(scOn.wait==='card2'){ window.__log.push('    # '+document.querySelector('.scCard b').textContent); } else if(scOn.full&&scOn.who&&scOn._l!==scOn.full){ scOn._l=scOn.full; window.__log.push('    '+scOn.who+': '+scOn.full.slice(0,100)); } scTap(); } if(scOn) window.__log.push('!! scène bloquée '+scOn.wait); }
        else if(ui.panel){ window.__log.push('M '+H+document.querySelector('#mt').textContent); closeModal(); }
        else { const s2=storyStep(); if(s2&&s2.ok){ window.__log.push('* '+H+'étape validée : '+s2.S.g.t); ACT.sstep(); } }
        const r=document.querySelector('#rw'); if(r&&r.className){ r.click(); }
        if(typeof mepCur==='function'&&mepCur()&&!ui.panel&&!scOn){ const P=mepCur(); const L=mepLeft(P); if(L.length){ const x=L[0]; mepTap(x.id); } else if(P.ready){ window.__log.push('O '+H+'ouverture après la mise en place'); setOpen(true); } }
        return 1; }; })()""")
    await D("(()=>{ state.speed=3; pkAuto=true; })()")      # les personnages arrivent d'eux-mêmes, comme chez un joueur (src/persos.js)
    t0=time.time(); last=''
    d0=await D("dayOf().n"); c0=await D("state.coins");
    vu=False
    while time.time()-t0<DUREE or (not vu and time.time()-t0<DUREE+90):      # (jusqu'à ce qu'un personnage se soit présenté)
      vu=await D("Object.keys(pkS().vu).length>0||state.level<PK_NIVP")
      # avance rapide : on fait tourner la logique directement, comme le robot d'équilibrage, mais avec toutes les fenêtres et messages réels
      await D("(()=>{ for(let i=0;i<600;i++){ update(.1); if(i%20===0) window.__tick(); } })()")
      await pg.wait_for_timeout(250)
      st=json.loads(await D("JSON.stringify({h:Math.round(gameHour()*10)/10,day:dayOf().n,night:!!dayOf().night,open:isOpen(),cust:custs.length,coins:state.coins,ch:state.story.ch,step:state.story.step,el:elN(),elB:dayOf().elB||0,lost:dayOf().lost||0,cmd:state.cmd,pdj:state.pdj,fl:state.fl,ax:state.ax,tot:{pdj:state.tot.pdj,cmd:state.tot.cmd,dstars:state.tot.dstars}})"))
      if st['night']:
        await D("(()=>{ window.__tick(); if(state.story) delete state.story.doneDay; const d=dayOf(); window.__log.push('= nuit du jour '+(d.n-1)+' : '+JSON.stringify(d.hist[d.hist.length-1])+' étoiles '+JSON.stringify(state.stars)); setOpen(true); })()")
    log=json.loads(await D("JSON.stringify(window.__log)"))
    bloq=[l for l in log if l.startswith('!!')]
    R.ok('aucune scène bloquée', not bloq, bloq[:3])
    R.ok('les journées s’enchaînent', st['day']>d0, (d0,st['day']))
    R.ok('le bistrot gagne de l’argent', st['coins']!=c0, (c0,st['coins']))
    R.ok('l’histoire suit son cours (étape en cours lisible)', await D("!!storyStep()"), (st['ch'],st['step']))
    R.ok('des scènes, fenêtres et messages ont été vus', len(log)>=10, len(log))
    pk=json.loads(await D("JSON.stringify({niv:state.level,gagnes:Object.keys(pkS().o),vus:Object.keys(pkS().vu),invite:pkS().gd||0,reste:state.staff.filter(s=>s.inv&&s.inv<dayNow()).length,equipe:[state.staff.length,maxStaff()]})"))
    R.ok('un personnage est venu dans la partie, et aucun invité ne s’attarde', (pk['niv']<5 or pk['vus']) and not pk['reste'] and pk['equipe'][0]<=pk['equipe'][1], pk)
    if '-v' in sys.argv:
      for l in log[:200]: print('  ',l[:230])
    await b.close()
  R.fin()
asyncio.run(main())
