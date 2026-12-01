# Copie de la partie dans la sauvegarde Google d'Android (plugin Preferences, simulé ici) :
# un nouveau téléphone retrouve la partie, la copie suit la partie, « Nouvelle partie » oublie l'ancienne copie.
import asyncio, json
from playwright.async_api import async_playwright
from commun import Resultats, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('sauvegarde Google d’Android')
SV = partie(); NIV = json.loads(SV)['level']; PIECES = json.loads(SV)['coins']
# faux Capacitor avec un plugin Preferences dont le contenu survit aux rechargements (comme le vrai, côté natif)
FAKE = """window.__capL={}; window.__capCalls=[];
window.__prefs=JSON.parse(sessionStorage.getItem('__prefs')||'{}');
window.Capacitor={ getPlatform:()=>'android', addListener:(p,e,cb)=>{ window.__capL[p+'.'+e]=cb; return {remove(){}}; },
  nativePromise:(p,m,o)=>{ window.__capCalls.push(p+'.'+m); if(p==='Preferences'){ const P=window.__prefs;
     if(m==='get') return Promise.resolve({value:P[o.key]===undefined?null:P[o.key]});
     if(m==='set'){ P[o.key]=o.value; sessionStorage.setItem('__prefs',JSON.stringify(P)); return Promise.resolve({}); }
     if(m==='remove'){ delete P[o.key]; sessionStorage.setItem('__prefs',JSON.stringify(P)); return Promise.resolve({}); } }
   return Promise.resolve({}); } };
// tous les messages (toasts) affichés depuis le démarrage : sur une machine lente, un conseil peut déjà avoir remplacé le premier
window.__toasts=[]; new MutationObserver(()=>{ const t=document.getElementById('toast'), s=t&&t.textContent;
  if(s&&window.__toasts[window.__toasts.length-1]!==s) window.__toasts.push(s); }).observe(document,{subtree:true,childList:true,characterData:true});"""


async def lancer(p, nom, init, etapes):
    b = await navigateur(p)
    ctx = await b.new_context(viewport={'width': 360, 'height': 684}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    # sessionStorage.clear() d'abord : la sauvegarde Google simulée vit dans sessionStorage, posée ensuite par init
    await pg.add_init_script("if(!sessionStorage.getItem('x')){ sessionStorage.clear(); }\n" + init_partie(None, "localStorage.setItem('bv_lang','fr'); " + init) + "\n" + FAKE)
    R.suivre(pg, nom)
    await charger(pg, jeu_debug())
    await etapes(pg, DD(pg))
    await b.close()


async def nouveau_telephone(pg, D):
    await pg.wait_for_timeout(3000)
    r = json.loads(await D("JSON.stringify({level:state.level,coins:state.coins,toast:(window.__toasts||[]).join(' | '),local:!!localStorage.getItem(SAVE_KEY)})"))
    R.ok('nouveau téléphone : la partie revient de la sauvegarde Google', r['level'] == NIV and r['coins'] >= PIECES * 0.9 and r['local'], r)
    R.ok('nouveau téléphone : le joueur est prévenu', 'sauvegarde' in r['toast'], r['toast'])


async def copie_suit(pg, D):
    a = await D("JSON.parse(window.__prefs[SAVE_KEY]||'{}').coins")
    await D("state.coins=123456; save(); appPause(); 1"); await pg.wait_for_timeout(500)
    b = await D("JSON.parse(window.__prefs[SAVE_KEY]||'{}').coins")
    R.ok('la copie est faite dès le démarrage', a is not None and a >= PIECES * 0.9, a)
    R.ok('la copie suit la partie quand l’appli passe en arrière-plan', b == 123456, b)


async def nouvelle_partie(pg, D):
    r = json.loads(await D("JSON.stringify({level:state.level,prefsLevel:JSON.parse(window.__prefs[SAVE_KEY]||'{}').level||null})"))
    R.ok('« Nouvelle partie » : l’ancienne copie ne revient pas', r['level'] < NIV and r['prefsLevel'] != NIV, r)


async def main():
    prefs = json.dumps({'bistroville_v2': SV})
    async with async_playwright() as p:
        await lancer(p, 'nouveau téléphone', "sessionStorage.setItem('__prefs',%s);" % json.dumps(prefs), nouveau_telephone)
        await lancer(p, 'copie', "localStorage.setItem('bistroville_v2',%s);" % json.dumps(SV), copie_suit)
        await lancer(p, 'nouvelle partie', "sessionStorage.setItem('__prefs',%s); sessionStorage.setItem('bv_new','1');" % json.dumps(prefs), nouvelle_partie)
    R.fin()

asyncio.run(main())
