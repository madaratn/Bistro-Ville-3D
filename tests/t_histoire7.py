# Saison 7 (« La carte postale de Bretagne ») jouée de son premier chapitre jusqu'à la fin de l'histoire :
# chaque étape validée, choix alternés, épilogue, pages du carnet et souvenirs.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger
R = Resultats('saison 7 jusqu’à la fin de l’histoire')
SKIP="""(pick=>{ const T=[]; let g=0; while(scOn&&g++<400){ const t=scOn.o&&scOn.o.title; if(t&&T[T.length-1]!==t) T.push(t); if(scOn.wait==='ask'){ scPick(pick); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } modalQ.length=0; if(ui.panel) closeModal(); return T; })"""
async def main():
  async with async_playwright() as p:
    b=await navigateur(p)
    ctx=await b.new_context(viewport={'width':360,'height':684},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg=await ctx.new_page()
    await pg.add_init_script(init_partie(partie()))
    R.suivre(pg)
    D=DD(pg)
    await charger(pg, jeu_debug())
    i0=await D("storyRecap.done=1; state.rap=0; state.saga6=1; state.saga7=1; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){}; state.me={n:'Sam',g:'m'}; "+SKIP+"(0); const i=SAGA.findIndex(C=>C.t==='La carte postale'); const st=state.story; st.ch=i; st.step=0; st.seen=i-1; st.pages=i; st.started=0; storyCheck.hold=0; i")
    nch=await D("SAGA.length")
    R.ok('premier chapitre de la saison 7 trouvé', isinstance(i0,int) and 0<i0<nch, (i0,nch))
    seen=[]; shots=0
    for it in range(60):
      await D("storyCheck.hold=0; try{ storyCheck(); }catch(e){} 1"); await pg.wait_for_timeout(450)
      sc=await D("scOn?JSON.stringify({t:scOn.o.title,who:(scOn.lines&&scOn.lines[scOn.i]||[''])[0]}):''")
      if sc and shots<3:
        j=json.loads(sc)
        if j['who'] and j['who'][0] in 'eg':
          await pg.screenshot(path=os.path.join(SORTIE,f'saison7_dialogue{shots}.png')); shots+=1
      pick=it%2
      T=await D(SKIP+f"({pick})"); seen+= [t for t in T if not seen or seen[-1]!=t]
      st=json.loads(await D("JSON.stringify({ch:state.story.ch,step:state.story.step,seen:state.story.seen,end:storyEnd()})"))
      if st['end']: break
      if st['seen']==st['ch']:
        await D("""(()=>{ const st=state.story, s=storyStep(); if(!s) return 0; const g=s.g||(SAGA[st.ch].steps[st.step]||{}).g; if(!g) return 0;
          if(g.k==='elan') st.eb=999; else if(g.k==='rush') st.rb=99999; else if(g.k==='rating') rating=5; else { st.base=st.base||{}; st.base[g.k]=-1e7; }
          ACT.sstep(); return 1; })()""")
        await pg.wait_for_timeout(300)
    T=await D(SKIP+"(0)"); seen+=T
    await pg.wait_for_timeout(600)
    res=json.loads(await D("JSON.stringify({ch:state.story.ch,pages:state.story.pages,end:storyEnd(),fl:{c:state.fl.carte,f:state.fl.farine,b:state.fl.billig},souv:souvN(),souvLen:SOUV.length})"))
    titres=[t for i,t in enumerate(seen) if t and (i==0 or seen[i-1]!=t)]
    R.ok('des scènes de la saison 7 ont été jouées', len(titres)>=6, titres[:8])
    R.ok('l’histoire arrive à sa fin', res['end'], res)
    R.ok('toutes les pages du carnet retrouvées', res['pages']>=nch, (res['pages'],nch))
    R.ok('souvenirs de la saison 7 posés dans le vaisselier', res['souv']==res['souvLen'], (res['souv'],res['souvLen']))
    await D("openPanel('story'); 1"); await pg.wait_for_timeout(800)
    txt=await D("($('#mc').innerText||'')")
    R.ok('le panneau Histoire s’ouvre à la fin', len(txt)>40, txt[:120].replace('\n',' | '))
    await pg.screenshot(path=os.path.join(SORTIE,'saison7_fin.png'))
    ep=json.loads(await D("JSON.stringify(storyEpilogue7().map(l=>l[1]+' : '+l[2].slice(0,60)))"))
    R.ok('épilogue de la saison 7', len(ep)>=4, ep[:2])
    await b.close()
  R.fin()
asyncio.run(main())
