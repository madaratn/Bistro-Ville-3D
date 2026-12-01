# Rappels sur le téléphone (accord, programmation au plus un par jour entre 10 h et 20 h, effacement au retour),
# photo du bistrot et feuille de partage, question « Des rappels ? » posée une seule fois.
import asyncio, json, os, datetime
from playwright.async_api import async_playwright
from commun import Resultats, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger
R = Resultats('rappels et photo à partager')
FAKE="""window.__capL={}; window.__capCalls=[];
window.Capacitor={ getPlatform:()=>'android', addListener:(p,e,cb)=>{ window.__capL[p+'.'+e]=cb; return {remove(){}}; },
  nativePromise:(p,m,o)=>{ window.__capCalls.push([p+'.'+m,o]);
    if(p==='LocalNotifications'&&m==='requestPermissions') return Promise.resolve({display:'granted'});
    if(p==='Filesystem'&&m==='writeFile') return Promise.resolve({uri:'file:///data/cache/'+o.path});
    return Promise.resolve({}); } };"""
SK="storyRecap.done=1; state.n96=1; state.n97=1; state.n99=1; state.saga5=1; achBanner=function(){}; achNudge=function(){}; rewardShow=function(){}; { let g=0; while(scOn&&g++<300){ if(scOn.wait==='ask'){ scPick(0); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); } modalQ.length=0; closeModal(); } 1"
async def main():
  async with async_playwright() as p:
    b=await navigateur(p)
    ctx=await b.new_context(viewport={'width':360,'height':684},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg=await ctx.new_page()
    await pg.add_init_script(FAKE+" "+init_partie(partie()))
    R.suivre(pg)
    D=DD(pg)
    calls=lambda name: pg.evaluate("n=>window.__capCalls.filter(c=>c[0]===n).map(c=>c[1])",name)
    await charger(pg, jeu_debug())
    await D("state.rap=0; "+SK); await pg.wait_for_timeout(800)
    ok=R.ok
    # réglages : activer les rappels
    await D("openPanel('settings','jeu'); 1"); await pg.wait_for_timeout(500)
    has=await D("!!document.querySelector('#mc [data-a=\"rapOn\"]')")
    await D("ACT.rapOn(); 1"); await pg.wait_for_timeout(500)
    ok('réglage « Activer les rappels » puis accord', has and await D("state.rap===1"), await D("state.rap"))
    ok('canal de notifications créé', len(await calls('LocalNotifications.createChannel'))==1)
    await D("closeModal(); state.garden=[{k:Object.keys(ING).find(k=>ING[k].g),at:Date.now()}]; 1")
    # on quitte l'appli : rappels programmés
    await pg.evaluate("()=>window.__capL['App.appStateChange']({isActive:false})"); await pg.wait_for_timeout(600)
    sch=await calls('LocalNotifications.schedule')
    L=sch[-1]['notifications'] if sch else []
    days=[datetime.datetime.fromisoformat(n['schedule']['at'].replace('Z','+00:00')).astimezone() for n in L]
    ok('rappels programmés en quittant', len(L)>=2, [(n['id'],n['title'],d.strftime('%d/%m %H:%M')) for n,d in zip(L,days)])
    ok('au plus un par jour, entre 10 h et 20 h', len({d.date() for d in days})==len(days) and all(10<=d.hour<20 for d in days))
    ok('jamais d’alarme exacte, icône et canal', all(n['isExactNotification'] is False and n['smallIcon']=='ic_stat_odette' and n['channelId']=='odette' for n in L))
    await pg.evaluate("()=>window.__capL['App.appStateChange']({isActive:true})"); await pg.wait_for_timeout(500)
    ok('rappels effacés au retour', len(await calls('LocalNotifications.cancel'))>=2)
    # photo
    await D("ACT.go('photo'); 1"); await pg.wait_for_timeout(2500)
    ok('photo prise et affichée', await D("ui.panel==='photo'&&!!PH.img&&PH.img.length>40000"), await D("PH.img?PH.img.length:0"))
    await pg.screenshot(path=os.path.join(SORTIE,'photo.png'))
    await D("ACT.phShare(); 1"); await pg.wait_for_timeout(800)
    w=await calls('Filesystem.writeFile'); s=await calls('Share.share')
    ok('partage : fichier écrit puis feuille de partage', len(w)==1 and w[0]['directory']=='CACHE' and len(s)==1 and s[0]['files']==['file:///data/cache/chez-odette-photo.jpg'])
    # la question des rappels, une fois, au jour 3+
    await D("closeModal(); delete state.rap; tipT=-1e9; tipBusyT=-1e9; "+SK); await pg.wait_for_timeout(9000)
    ok('question « Des rappels ? » posée une fois', await D("ui.panel==='rapask'&&state.rap===null"), await D("String(ui.panel)+' '+String(state.rap)"))
    await pg.screenshot(path=os.path.join(SORTIE,'question_rappels.png'))
    await D("ACT.rapNo(); 1"); await pg.wait_for_timeout(300)
    ok('« Non merci » retient la réponse', await D("state.rap===0&&!ui.panel"))
    await b.close()
  R.fin()
asyncio.run(main())
