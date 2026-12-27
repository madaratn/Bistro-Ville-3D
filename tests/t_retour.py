# Bouton retour d'Android et mise en arrière-plan : il ferme ce qui est ouvert dans le bon ordre
# (fenêtre, déco, Regarder, mini-jeu, coffre), demande deux appuis pour quitter, coupe et reprend le son.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger
R = Resultats('bouton retour et arrière-plan (Android)')
FAKE="""window.__capL={}; window.__capCalls=[];
window.Capacitor={ getPlatform:()=>'android', addListener:(p,e,cb)=>{ window.__capL[p+'.'+e]=cb; return {remove(){}}; },
  nativePromise:(p,m,o)=>{ window.__capCalls.push(p+'.'+m); return Promise.resolve({}); } };"""
SK="storyRecap.done=1; state.rap=0; state.n96=1; state.n97=1; state.n99=1; state.saga5=1; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){}; { let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } modalQ.length=0; closeModal(); } 1"
async def main():
  async with async_playwright() as p:
    b=await navigateur(p)
    ctx=await b.new_context(viewport={'width':360,'height':684},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg=await ctx.new_page()
    await pg.add_init_script(FAKE+" "+init_partie(partie()))
    R.suivre(pg)
    D=DD(pg)
    await charger(pg, jeu_debug())
    await D("storyRecap.done=1; state.rap=0; state.n96=1; state.n97=1; state.n99=1; state.saga5=1; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){}; { let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } modalQ.length=0; closeModal(); } 1")
    await pg.wait_for_timeout(800)
    ok=R.ok
    back=lambda: pg.evaluate("()=>window.__capL['App.backButton']({canGoBack:false})")
    calls=await pg.evaluate("()=>window.__capCalls.slice()")
    ok('écoute du bouton retour en place', 'App.toggleBackButtonHandler' in calls and await pg.evaluate("()=>!!window.__capL['App.backButton']"), calls)
    # 1) fenêtre
    await D(SK); await pg.wait_for_timeout(200)
    await D("openPanel('settings','jeu'); 1"); await pg.wait_for_timeout(300)
    await D("JSON.stringify({rw:!!(document.getElementById('rw')&&document.getElementById('rw').classList.contains('on')),mg:appVis(document.getElementById('mg')),ti:appVis(document.getElementById('title')),pr:appVis(document.getElementById('prolog')),tut:appVis(document.getElementById('tut')),p:ui.panel,m:appVis(document.getElementById('modal')),sc:!!scOn,q:appQuitT})")
    await back(); await pg.wait_for_timeout(300)
    ok('retour ferme la fenêtre', await D("ui.panel!=='settings'"), await D("JSON.stringify({p:ui.panel,h:$('#modal').classList.contains('hide'),q:modalQ.length,sc:!!scOn,t:$('#mt').textContent})"))
    # 2) mode déco
    await D(SK); await pg.wait_for_timeout(200)
    await D("enterEdit(); 1"); await pg.wait_for_timeout(300); await back(); await pg.wait_for_timeout(300)
    ok('retour quitte le mode déco', await D("mode==='play'"))
    # 3) regarder
    await D(SK); await pg.wait_for_timeout(200)
    await D("watchStart(); 1"); await pg.wait_for_timeout(300); w=await D("watch.on"); await back(); await pg.wait_for_timeout(300)
    ok('retour arrête le mode Regarder', w and await D("!watch.on"))
    # 4) mini-jeu (menu)
    await D(SK); await pg.wait_for_timeout(200)
    await D("mgOpen(); 1"); await pg.wait_for_timeout(300); await back(); await pg.wait_for_timeout(300)
    ok('retour ferme le menu des mini-jeux', await D("mgOn===null&&$('#mg').className==='hide'"))
    # 4 bis) en visite chez un voisin (v0.99.42) : retour ne fait rien pendant le trajet, puis ramène chez soi
    nid=await D("(()=>{ const v=MP.all.find(p=>p.npc); return v?v.id:''; })()")
    await D("mpVisit(%s)"%json.dumps(nid)); await back(); await pg.wait_for_timeout(200)
    c0=await pg.evaluate("()=>window.__capCalls.filter(x=>x==='App.exitApp').length")
    hint=await D("!!document.getElementById('appQ')&&document.getElementById('appQ').classList.contains('on')")
    ok('retour pendant le trajet vers un voisin : rien ne se passe (ni message, ni sortie)', c0==0 and not hint and await D("!!VZ.carte"), (c0,hint))
    for _ in range(140):
      if await D("!!MP.vis&&!VZ.carte"): break
      await pg.wait_for_timeout(150)
    en_visite=await D("!!MP.vis&&mode==='show'")
    await back()
    for _ in range(140):
      if await D("!MP.vis&&!VZ.carte&&mode==='play'"): break
      await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(300)
    ok('retour chez un voisin : on rentre chez soi', en_visite and await D("!MP.vis&&!showBak&&mode==='play'&&crew.length>0"), en_visite)
    await D("(()=>{ modalQ.length=0; closeModal(); return 1; })()"); await pg.wait_for_timeout(300)
    # 5) coffre
    await D("window.__rn=0; rewardNext=function(){ window.__rn++; $('#rw').className=''; }; { let e=$('#rw'); if(!e){ e=document.createElement('div'); e.id='rw'; document.body.appendChild(e); } e.className='on'; } 1")
    await back(); await pg.wait_for_timeout(200)
    ok('retour ouvre le coffre comme un toucher', await D("window.__rn===1"))
    # 6) scène : rien ne se ferme, message pour quitter
    await D("scOn={wait:'me'}; 1"); await back(); await pg.wait_for_timeout(300)
    hint=await D("!!document.getElementById('appQ')&&document.getElementById('appQ').classList.contains('on')")
    ok('pendant une scène : message « appuie encore »', hint and await D("!!scOn"))
    await D("scOn=null; 1"); await pg.wait_for_timeout(2700)
    # 7) rien d'ouvert : deux fois retour pour quitter
    await D(SK); await pg.wait_for_timeout(200)
    await D("state.lastSave=0; 1")
    await back(); await pg.wait_for_timeout(400)
    c1=await pg.evaluate("()=>window.__capCalls.filter(x=>x==='App.exitApp').length")
    hint=await D("document.getElementById('appQ').classList.contains('on')")
    await back(); await pg.wait_for_timeout(400)
    c2=await pg.evaluate("()=>window.__capCalls.filter(x=>x==='App.exitApp').length")
    ok('premier retour : message, pas de sortie', hint and c1==0)
    ok('deuxième retour : sauvegarde et sortie', c2==1 and await D("state.lastSave>0"), c2)
    # 8) son : appli en arrière-plan
    await pg.touchscreen.tap(180,420); await pg.wait_for_timeout(500)
    await D("audioInit(); AC&&AC.resume(); 1"); await pg.wait_for_timeout(500)
    s0=await D("AC?AC.state:'none'")
    await pg.evaluate("()=>window.__capL['App.appStateChange']({isActive:false})"); await pg.wait_for_timeout(400)
    s1=await D("AC?AC.state:'none'")
    await pg.evaluate("()=>window.__capL['App.appStateChange']({isActive:true})"); await pg.wait_for_timeout(400)
    s2=await D("AC?AC.state:'none'")
    ok('son coupé en arrière-plan puis repris', s0=='running' and s1=='suspended' and s2=='running', (s0,s1,s2))
    # 9) onglet caché (web)
    await pg.evaluate("()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(400)
    s3=await D("AC?AC.state:'none'")
    await pg.evaluate("()=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange')); }"); await pg.wait_for_timeout(400)
    s4=await D("AC?AC.state:'none'")
    ok('onglet caché : son en pause puis repris', s3=='suspended' and s4=='running', (s3,s4))
    await pg.screenshot(path=os.path.join(SORTIE,'retour.png'))
    await b.close()
  R.fin()
asyncio.run(main())
