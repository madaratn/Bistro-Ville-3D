# Une récompense par niveau, de 15 à 30 (v0.99.79) : la liste complète, l'expérience allégée, la fenêtre de niveau, les verrous, les projets offerts,
# Ondine au niveau 20, la fête du niveau 25, les anciennes parties servies d'un coup, et la liste du profil en trois langues, pliée et dépliée.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, SORTIE, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('récompenses de niveau : de 15 à 30, une à chaque niveau')
FIGE = "(()=>{ update=function(){}; modalQ.length=0; closeModal(); return 1; })()"


async def ouvrir(p, niveau, langue='fr', taille=(360, 840), **plus):
    b = await navigateur(p); ctx = await b.new_context(viewport={'width': taille[0], 'height': taille[1]}, has_touch=True, is_mobile=True); pg = await ctx.new_page()
    s = json.loads(partie()); s['level'] = niveau; s['xp'] = 0; s['lang'] = langue; s.update(plus)
    await pg.add_init_script(init_partie(json.dumps(s), extra="localStorage.setItem('bv_lang','%s');" % langue)); R.suivre(pg, '%s %d' % (langue, taille[0]))
    await charger(pg, jeu_debug(), 1200); D = DD(pg)
    return b, pg, D, (lambda c: D('JSON.stringify(' + c + ')'))


async def regles(p):
    b, pg, D, J = await ouvrir(p, 14)
    neuf = await pg.evaluate("document.getElementById('mc').innerText")
    R.ok('« Quoi de neuf ? » l’annonce à une partie d’avant', 'Une récompense à chaque niveau' in neuf and 'Tu en as déjà' not in neuf, neuf[:200])
    await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D(FIGE)
    e = json.loads(await J("PAL.map(p=>[p.l,p.t==='plat'?!!DISHM[p.k]&&DISH.includes(DISHM[p.k])&&DISHM[p.k].u===p.l&&!!STEPS[p.k]&&!!FOOD_BUILD[p.k]&&DISHM[p.k].ing.every(i=>!!ING[i]):p.t==='mur'?!!WALL3D[p.k]&&WOBJ[p.k].lv===p.l&&WOBJ[p.k].p===0:p.t==='tapis'?RUGS[p.k].lv===p.l&&RUGS[p.k].p===0:p.t==='proj'?PROJ.some(q=>q.k===p.k&&q.u===p.l&&q.p===0):p.t==='perso'?!!PK[p.k]&&PK[p.k].n===p.l:p.t==='fete'])"))
    R.ok('seize paliers, de 15 à 30, chacun avec son objet, gratuit', [x[0] for x in e] == list(range(15, 31)) and all(x[1] for x in e), e)
    e = json.loads(await J("[xpNeed(1),xpNeed(13),xpNeed(14),Array.from({length:16},(_,i)=>xpNeed(14+i)).reduce((a,b)=>a+b,0),Array.from({length:40},(_,i)=>xpNeed(15+i)>xpNeed(14+i)).every(Boolean),new Set(DISH.map(d=>d.e)).size===DISH.length]"))
    R.ok('expérience : inchangée jusqu’au niveau 14, puis trois fois plus légère', e == [150, 9090, 6000, 114000, True, True], e)
    # chaque passage de niveau, par la vraie fonction : la récompense et la suivante
    e = json.loads(await J("""(()=>{ const o=[], qm=queueModal; let f=null; queueModal=g=>{ f=g; }; state.level=1; state.xp=0; for(let l=2;l<=31;l++){ addXP(xpNeed(state.level)); const h=f().html, p=palDe(l), n=PAL.find(x=>x.l>l); o.push([l,state.level===l,p?h.includes('Ta récompense')&&h.includes('<b>'+palVue(p).n+'</b>'):!h.includes('Ta récompense'),l<14||!n?!h.includes('plN'):h.includes('Au niveau '+n.l),/Une place de plus/.test(h),(state.proj&&['kiosque','lanternes','ballon'].filter(projHas).length)||0,h.includes('data-a="palvoir"')]); } queueModal=qm; return o; })()"""))
    R.ok('chaque passage de niveau montre sa récompense, puis la suivante', all(x[1] and x[2] and x[3] for x in e), [x for x in e if not (x[1] and x[2] and x[3])])
    R.ok('plus de « place de plus » promise quand tout est complet (après le niveau 12)', [x[0] for x in e if x[4]] == [2, 3, 4, 6, 8, 9, 10, 12], [x[0] for x in e if x[4]])
    R.ok('les trois projets sont construits aux niveaux 17, 23 et 28, avec « Aller voir »', [x[5] for x in e if x[0] in (16, 17, 22, 23, 27, 28)] == [0, 1, 1, 2, 2, 3] and [x[0] for x in e if x[6]] == [17, 23, 28], [x for x in e if x[6]])
    # verrous : un niveau trop bas ne peut rien poser
    e = json.loads(await J("(()=>{ const l=state.level, o=[]; for(const n of [15,16,30]){ state.level=n; o.push(['lvCuivre','lvLune','lvCoucou','lvVitrail'].map(k=>achLocked(WOBJ[k])).concat(['lvAgrumes','lvEtang','lvPaon'].map(k=>achLocked(RUGS[k])))); } state.level=18; state.rugs=[]; rugSel='lvAgrumes'; rugTap(6,8); const a=state.rugs.length, t=achLockTx(RUGS.lvAgrumes), c=rugCards().includes('🔒 niv. 19'); state.level=19; for(let y=5;y<S&&!state.rugs.length;y++) rugTap(6,y); const b=state.rugs.length; state.rugs=[]; rugSel=null; state.level=l; return [o,a,t,c,b]; })()"))
    R.ok('une déco de niveau reste verrouillée jusque-là, puis se pose', e[0][0] == [True] * 7 and e[0][1] == [False] + [True] * 6 and e[0][2] == [False] * 7 and e[1:] == [0, '🔒 niv. 19', True, 1], e)
    e = json.loads(await J("(()=>{ state.level=30; life.pvT=0; const v=()=>{ life.pvT=0; lifeProjVis(life); return [life.gKios,life.gLant,life.gBal].map(o=>o.visible); }, a=v(); const i=rueI(life.kiosP[0]), j=rueJ(life.kiosP[1]); rueProjets(true); const g=rueLibre(i,j); delete state.proj.kiosque; const c=v(); rueProjets(true); const h=rueLibre(i,j); state.proj.kiosque=1; return [a,g,c[0],h]; })()"))
    R.ok('kiosque, lanternes et montgolfière se voient une fois offerts, et les passants contournent le kiosque', e == [[True] * 3, False, False, True], e)
    e = json.loads(await J("(()=>{ const n=mpSnap(); state.wallObj={N:{'3':'lvVitrail'},W:{}}; state.rugs=[{t:'lvPaon',x:3,y:6,r:0}]; const s=mpSnap(); return [s.wallObj.N['3'],JSON.stringify(s.rugs).includes('lvPaon')]; })()"))
    R.ok('le vitrail du niveau 30 part avec la salle : les visiteurs le voient', e == ['lvVitrail', True], e)
    await b.close()


async def rencontres(p):
    b, pg, D, J = await ouvrir(p, 22)
    neuf = await pg.evaluate("document.getElementById('mc').innerText")
    R.ok('une partie déjà au niveau 22 apprend qu’elle a tout reçu', 'Tu en as déjà gagné 8' in neuf, neuf[:300])
    await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D(FIGE)
    e = json.loads(await J("[projHas('kiosque'),projHas('lanternes'),state.level>=DISHM.volauvent.u,achLocked(WOBJ.lvLune),achLocked(WOBJ.lvCoucou),palInit(true)]"))
    R.ok('kiosque construit, plats et décos ouverts, une seule annonce', e == [True, False, True, False, True, ''], e)
    # Ondine se présente, puis donne 10 % d'expérience
    e = json.loads(await J("(()=>{ state.staff=state.staff.slice(0,4); for(const k of PK_K) if(k!=='ondin'){ pkS().o[k]=PK[k].pr?undefined:1; pkS().vu[k]=1; } pkAuto=true; pkT=0; pkCalmeT=99; pkTic(); return [!!pkS().o.ondin,!!pkAt('ondin'),!!(scOn||modalQ.length)]; })()"))
    await pg.wait_for_timeout(700)
    q = json.loads(await D("(()=>{ let g=0; const v=[]; while(scOn&&g++<60){ if(scOn.who&&!v.includes(scOn.who)) v.push(scOn.who); if(scOn.typing) scTap(); scTap(); } return JSON.stringify(v); })()"))
    R.ok('Ondine arrive avec sa scène', e == [True, True, True] and 'ondin' in q and 'o' in q, [e, q])
    e = json.loads(await J("(()=>{ const w=warming; warming=false; state.xp=0; for(let i=0;i<10;i++) addXP(5); const a=state.xp, c=crew; crew=[]; state.xp=0; addXP(50); const r=state.xp; crew=c; warming=w; return [a,r,Number.isInteger(a)]; })()"))
    R.ok('son carnet : 10 % d’expérience en plus, sans décimales', e == [55, 50, True], e)
    # la fête du niveau 25, une seule fois
    e = json.loads(await J("(()=>{ modalQ.length=0; closeModal(); const a=palSurp(); window.__lots=0; rewardShow=o=>{ window.__lots=o.items.length; }; state.level=25; const c0=state.coins, t0=state.inv.truffe||0; pkT=0; pkCalmeT=99; pkTic(); return [a,palSurp(),c0,t0]; })()"))
    await pg.wait_for_timeout(700); await D("(()=>{ let g=0; while(scOn&&g++<60){ if(scOn.typing) scTap(); scTap(); } return 1; })()"); await pg.wait_for_timeout(500)
    f = json.loads(await J("[state.coins,state.inv.truffe||0,state.en.v>=EN_MAX,window.__lots===5,state.palF]"))
    R.ok('la fête du niveau 25 : 5 000 pièces, l’énergie et trois ingrédients rares, une seule fois', e[:2] == [False, False] and f == [e[2] + 5000, e[3] + 3, True, True, 1], [e, f])
    await b.close()


async def ecrans(p, langue, taille):
    b, pg, D, J = await ouvrir(p, 19, langue, taille, pal77=1); await D(PASSER); await pg.wait_for_timeout(600); await D(PASSER); await D(FIGE)
    mots = {'fr': ('Récompenses de niveau', 'Personnage à rencontrer', 'Ta récompense'), 'en': ('Level rewards', 'A character to meet', 'Your reward'), 'es': ('Recompensas de nivel', 'Un personaje por conocer', 'Tu recompensa')}[langue]
    await D("(()=>{ openPanel('profil'); return 1; })()"); await pg.wait_for_timeout(500); t = await pg.evaluate("document.getElementById('mc').innerText")
    R.ok('%s %d : le profil montre la prochaine récompense' % (langue, taille[0]), mots[0] in t and 'Ondine' in t, t[:200])
    await pg.tap('#mc .plP'); await pg.wait_for_timeout(700)
    e = json.loads(await J("(()=>{ const mc=document.getElementById('mc'), L=[...mc.querySelectorAll('.plR')]; return {n:L.length,ok:mc.querySelectorAll('.plR.ok').length,nx:mc.querySelectorAll('.plR.nx').length,larg:mc.scrollWidth-mc.clientWidth,coupe:L.filter(r=>[...r.querySelectorAll('b,small')].some(x=>x.scrollWidth>x.clientWidth+1)).length,img:L.filter(r=>{ const i=r.querySelector('.plI img'); return i&&!(i.complete&&i.naturalWidth>40); }).length,t:mc.innerText}; })()"))
    R.ok('%s %d : seize lignes, cinq gagnées, la suivante mise en avant, rien de coupé' % (langue, taille[0]), (e['n'], e['ok'], e['nx'], e['larg'] <= 0, e['coupe'], e['img']) == (16, 5, 1, True, 0, 0) and mots[1] in e['t'], e)
    await pg.screenshot(path=os.path.join(SORTIE, 'paliers_%s_%d.png' % (langue, taille[0])))
    await D("(()=>{ closeModal(); state.xp=0; addXP(xpNeed(19)); return 1; })()"); await pg.wait_for_timeout(300)
    # la fenêtre monte du bas de l'écran : on la mesure une fois posée (sur une machine lente, l'arrivée dure plus d'une seconde)
    # puis le portrait rebondit dedans et dépasse un instant de quelques pixels : on attend que tout soit calme quatre fois de suite
    calme = 0
    for _ in range(80):
        r = await J("(()=>{ const m=document.getElementById('mc'); return !!m.querySelector('.b[data-a=close]')&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect.target&&(a.effect.target.contains(m)||m.contains(a.effect.target)&&a.effect.getTiming().iterations!==Infinity)); })()")
        calme = calme + 1 if r in (True, 'true') else 0
        if calme >= 4: break
        await pg.wait_for_timeout(250)
    e = json.loads(await J("(()=>{ const mc=document.getElementById('mc'), b=mc.querySelector('.b[data-a=close]').getBoundingClientRect(); return [mc.innerText,b.bottom<=innerHeight,mc.scrollWidth<=mc.clientWidth]; })()"))
    R.ok('%s %d : la fenêtre de niveau tient à l’écran, bouton compris' % (langue, taille[0]), mots[2] in e[0] and 'Ondine' in e[0] and e[1] and e[2], e)
    await b.close()


async def main():
    async with async_playwright() as p:
        await asyncio.gather(regles(p), rencontres(p))
        for langue in ('fr', 'en', 'es'):
            await asyncio.gather(*(ecrans(p, langue, t) for t in ((360, 840), (690, 800))))
    R.fin()

asyncio.run(main())
