# Les personnages à collectionner (v0.99.51, deuxième série en v0.99.56) : objectifs, arrivée, place d'honneur, repos, invités d'un jour, talents, fenêtre, sauvegarde.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('personnages : sept à gagner, six premium en invités, un talent chacun')
CAP = os.environ.get('PERSOS_CAPTURES')
CALME = "(()=>{ pkT=0; pkCalmeT=99; pkTic(); return 1; })()"      # un moment tranquille du jeu, tout de suite
SCENE = "(()=>{ let g=0; const v=[]; while(scOn&&g++<60){ if(scOn.who&&!v.includes(scOn.who)) v.push(scOn.who); if(scOn.typing) scTap(); scTap(); } return JSON.stringify(v); })()"


async def pose(pg):
    for _ in range(75):
        if not await pg.evaluate("document.querySelector('#modal').getAnimations({subtree:true}).some(a=>a.playState!=='finished'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity)"): return
        await pg.wait_for_timeout(200)


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        ctx = await b.new_context(viewport={'width': 360, 'height': 840}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        await pg.add_init_script(init_partie(partie()))
        R.suivre(pg)
        D = DD(pg)
        await charger(pg, jeu_debug(), 1200)
        J = lambda c: D('JSON.stringify(' + c + ')')

        # 1) les fiches sont complètes, et une partie d'avant apprend la nouvelle
        e = json.loads(await J("PK_K.map(k=>[k,!!ROLES[PK[k].r],PK[k].nom.length>2,PK[k].b.length>40,!!EV_IC[PK[k].ic],PK[k].pr?PK_DIT[k].out.length>20:PK[k].n>0&&typeof PK[k].v()==='number',PK_DIT[k].in.length>1,WHO_LOOK[k].role===PK[k].r,!!PORTRAIT[k]&&!!SAGA_WHO[k]])"))
        R.ok('treize fiches complètes', len(e) == 13 and all(all(x[1:]) for x in e), e)
        R.ok('« Quoi de neuf ? » les annonce', 'Des personnages à rencontrer' in await pg.evaluate("document.getElementById('mc').innerText"))
        await D(PASSER); await pg.wait_for_timeout(700); await D(PASSER)
        await D("(()=>{ window.__u=update; update=function(){}; modalQ.length=0; closeModal(); pkAuto=true; return 1; })()")

        # 2) dévoilés un par un (v0.99.77) : un seul à gagner au niveau 3, puis un tous les deux niveaux ; les premium aux niveaux 5 et 8
        e = json.loads(await J("pkS().vis"))
        R.ok('une partie d’avant garde les six personnages qu’elle voyait déjà', sorted(e) == ['amina', 'basile', 'honor', 'mado', 'perri', 'touss'], e)
        e = json.loads(await J("(()=>{ const f=(l,v)=>{ const a=state.level, p=state.pk; state.level=l; state.pk={}; pkInit(v); const r=pkVus().length; state.level=a; state.pk=p; return r; }; return [f(10,false),f(10,true),f(4,true),f(2,true)]; })()"))
        R.ok('nouvelle partie : arrivées étalées ; ancienne partie : rien de repris', e == [10, 12, 3, 0], e)
        e = json.loads(await J("(()=>{ const l=state.level, v=pkS().vis, o=[]; pkS().vis=[]; for(const n of [2,3,4,5,7,8,9,11,13,14]){ state.level=n; o.push([pkTop()!=='',pkVus().length]); } state.level=l; pkS().vis=v; return o; })()"))
        R.ok('la collection s’ouvre au niveau 3 avec Mado seule, puis s’étoffe peu à peu', e == [[False, 0], [True, 1], [True, 1], [True, 5], [True, 6], [True, 9], [True, 10], [True, 11], [True, 12], [True, 13]], e)
        e = json.loads(await J("[2,3,4,5,6,7,8,9,10,11,13,14,20].map(L=>pkNiveau(L).length)"))
        R.ok('chaque arrivée est annoncée au passage de niveau', e == [0, 1, 0, 2, 0, 1, 1, 1, 0, 1, 1, 1, 0], e)

        # 3) un objectif atteint : le personnage se présente, puis travaille ; il ne prend la place de personne
        e = json.loads(await J("(()=>{ state.pk={sur:1,vis:Object.keys(PK_AVANT)}; state.tot.drinks=state.tot.rushes=0; const m=maxStaff(), n=state.staff.length, w=wagesCost(); state.tot.served=PK.basile.n; pkT=0; pkCalmeT=99; pkTic(); return {gagne:pkS().o,scene:!!(scOn||modalQ.length),m,n,m2:maxStaff(),n2:state.staff.length,salaire:wagesCost()-w,q:crew.some(a=>a.s.pk==='basile')}; })()"))
        R.ok('objectif atteint : Basile entre, une place de plus pour lui', list(e['gagne']) == ['basile'] and e['scene'] and e['n2'] == e['n'] + 1 and e['m2'] == e['m'] + 1 and 60 < e['salaire'] < 110 and e['q'], e)
        await pg.wait_for_timeout(700); q = json.loads(await D(SCENE)); await pg.wait_for_timeout(600)
        R.ok('il se présente lui-même, avec Odette', 'basile' in q and 'o' in q, q)
        e = json.loads(await J("(()=>{ pkCalmeT=99; pkT=0; pkTic(); return [!!scOn,modalQ.length,state.staff.filter(s=>s.pk).length]; })()"))
        R.ok('une seule présentation', e == [False, 0, 1], e)

        # 4) ni poste, ni renvoi, ni démission
        e = json.loads(await J("(()=>{ const s=pkAt('basile'), n=state.staff.length; ACT.role(s.id); ACT.fire(s.id); s.mo=0; const q=modalQ.length; teamDay({served:900},-50); const r=[s.role,state.staff.length>=n-2&&!!pkAt('basile'),!s.quit]; modalQ.length=q; state.teamQ=[]; s.mo=90; return r; })()"))
        R.ok('un personnage garde son métier et ne démissionne pas', e == ['waiter', True, True], e)

        # 5) la fenêtre, avec de vrais touchers
        await D("(()=>{ modalQ.length=0; closeModal(); modalQ.length=0; openPanel('staff'); return 1; })()"); await pose(pg)
        e = json.loads(await J("(()=>{ const r=document.querySelector('#mc .row.tm.pk'); return [r.innerText.replace(/\\s+/g,' '),!!r.querySelector('[data-a=role]'),!!r.querySelector('[data-a=fire]')]; })()"))
        R.ok('Équipe : sa ligne dit son talent, sans « Poste » ni « Renvoyer »', 'Basile' in e[0] and 'Toujours à l’heure' in e[0] and not e[1] and not e[2], e)
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'equipe.png'))
        await pg.tap('#mc [data-a=pkopen]'); await pose(pg)
        try: await pg.wait_for_function("()=>!!document.querySelector('#pkCv.vis')", timeout=20000)
        except Exception: pass
        VUE = "(()=>{ const mc=document.getElementById('mc'), cv=document.getElementById('pkCv'), x=cv&&cv.getContext('2d'), d=x?x.getImageData(0,0,cv.width,cv.height).data:[]; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>200) n++; const g=mc.querySelector('.pkGe').getBoundingClientRect(), r=mc.getBoundingClientRect(); return {t:document.getElementById('mt').textContent,f:mc.querySelectorAll('.pkC').length,min:Math.min(...[...mc.querySelectorAll('.pkC')].map(b=>Math.min(b.getBoundingClientRect().width,b.getBoundingClientRect().height))),larg:mc.scrollWidth-mc.clientWidth,bas:Math.round(g.bottom-r.bottom),plein:x?+(n/(cv.width*cv.height)).toFixed(2):0,nom:mc.querySelector('.pkI b').textContent}; })()"
        e = json.loads(await J(VUE))
        R.ok('la collection tient à l’écran : douze visages, la fiche et son bouton sans défiler', e['t'] == 'Personnages' and e['f'] == 12 and e['larg'] <= 0 and e['bas'] <= 0 and e['min'] >= 44, e)
        R.ok('le personnage est là en 3D, vivant', .15 < e['plein'] < .8 and e['nom'] == 'Basile', e)
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'basile.png'))
        await pg.tap('#mc [data-a=pksel][data-v=victo]'); await pg.wait_for_timeout(1500)
        e = json.loads(await J("Object.assign(%s,{txt:document.getElementById('mc').innerText})" % VUE))
        R.ok('Victoire : premium, son talent, l’invitation gratuite, et l’achat en rubis, pas encore ouvert, dit en toutes lettres', e['nom'] == 'Victoire' and e['bas'] <= 0 and all(x in e['txt'] for x in ('Premium', 'Plat de maître', 'gratuitement', 'acheter un avec des rubis', 'Garder pour toujours', 'rien n’est à payer aujourd’hui')), e)
        if CAP: await pg.screenshot(path=os.path.join(CAP, 'victoire.png'))

        for k in ('touss', 'celes', 'palom'):      # deuxième série : même place, même fiche
            await pg.tap('#mc [data-a=pksel][data-v=%s]' % k); await pg.wait_for_timeout(1500)
            e = json.loads(await J(VUE)); R.ok(k + ' : sa fiche et son bouton tiennent aussi, en 3D', e['bas'] <= 0 and e['larg'] <= 0 and .15 < e['plein'] < .8, e)
            if CAP: await pg.screenshot(path=os.path.join(CAP, k + '.png'))

        # 6) au repos, puis de retour : il n'a rien oublié
        e = json.loads(await J("(()=>{ const s=pkAt('basile'); s.ev=EV_NEED[6]; s.xp=80; s.le=2; state.lec=1; evAutoOne(s); const k=evSk(s).length, a=[maxStaff(),state.staff.length]; ACT.pkout('basile'); const o=[!pkAt('basile'),!crew.some(c=>c.s.pk),maxStaff()===a[0]-1,state.staff.length===a[1]-1,state.lec]; ACT.pkin('basile'); const t=pkAt('basile'); return o.concat([t.ev===EV_NEED[6],t.xp,t.le,evSk(t).length===k&&k>4,evPts(t)>=0]); })()"))
        R.ok('au repos puis de retour : expérience, compétences et leçons gardées', e == [True, True, True, True, 1, True, 80, 2, True, True], e)
        e = json.loads(await J("(()=>{ const P=pkS(), k0=state.staff.length; state.tot.pdj=PK.amina.n; state.inc=state.inc||{}; state.inc.t=state.inc.t||{}; state.inc.t.spill=[PK.mado.n,0]; P.o.amina=P.o.mado=dayNow(); P.vu.amina=P.vu.mado=1; const m=maxStaff(); while(state.staff.length<m){ const s=mkStaffData('waiter'); s.q=1; s.d0=1; s.mo=70; state.staff.push(s); } const plein=[pkLibre(),pkGeste('mado').includes('Équipe complète')]; ACT.pkin('mado'); const a=!!pkAt('mado'); ACT.pkout('basile'); ACT.pkin('mado'); return [plein,a,!!pkAt('mado'),state.staff.length<=maxStaff()]; })()"))
        R.ok('équipe complète : un second personnage attend une place, ou la prend à un autre', e == [[False, True], False, True, True], e)

        # 7) un invité premium : gratuit, un à la fois, parti le soir, puis trois jours d'attente
        await D("(()=>{ delete dayOf().night; delete dayOf().closing; dayOf().t=200; closeModal(); modalQ.length=0; openPanel('perso'); return 1; })()"); await pose(pg)
        await pg.tap('#mc [data-a=pksel][data-v=victo]'); await pg.wait_for_timeout(300)
        w = json.loads(await J("[wagesCost(),state.staff.length,maxStaff()]"))
        await pg.tap('#mc [data-a=pkinv]'); await pg.wait_for_timeout(1300)
        q = json.loads(await D(SCENE)); await pg.wait_for_timeout(500)
        e = json.loads(await J("[wagesCost(),state.staff.length,maxStaff(),!!pkAt('victo'),wageOf(pkAt('victo')),evLv(pkAt('victo')),evPts(pkAt('victo'))]"))
        R.ok('Victoire arrive : gratuite, hors limite, déjà expérimentée', 'victo' in q and e[0] == w[0] and e[1] == w[1] + 1 and e[2] == w[2] + 1 and e[3] and e[4] == 0 and e[5] == 5 and e[6] == 0, [q, w, e])
        e = json.loads(await J("(()=>{ ACT.pkinv('nino'); const un=[!!pkAt('nino'),pkS().inv||null,pkGeste('nino').includes('Un invité à la fois')]; const s=pkAt('victo'); s.gn=12; s.gp=140; const n=dayNow(), Q=[], qm=queueModal; queueModal=f=>Q.push(f); state.day={n:n+1,night:1,t:0,inc:{},exp:{},served:0,c0:state.coins,e0:state.earned,hist:[]}; teamDay({served:40},100); queueModal=qm; const h=Q.map(f=>{ try{ return f.scene?'':f().title+f().html; }catch(e){ return ''; } }).join(' '); state.teamQ=[]; return {un,partie:!pkAt('victo'),bilan:h.includes('Au revoir, Victoire')&&h.includes('12 plats en cuisine')&&h.includes('+140 pièces')&&h.includes('rien n’est à payer'),attente:pkInvJ(),bouton:pkGeste('nino').includes('Prochaine invitation dans 2 jours')}; })()"))
        R.ok('un invité à la fois ; le soir il salue avec son bilan ; trois jours avant le suivant', e == {'un': [False, None, True], 'partie': True, 'bilan': True, 'attente': 2, 'bouton': True}, e)
        e = json.loads(await J("(()=>{ state.day.n+=2; const dispo=pkInvJ(), t=pkGeste('nino').includes('Inviter demain'); ACT.pkinv('nino'); const a=[pkS().inv,!!pkAt('nino')]; closeModal(); modalQ.length=0; delete state.day.night; state.day.t=30; pkS().vu.nino=1; pkT=0; pkCalmeT=99; pkTic(); return [dispo,t,a,!!pkAt('nino'),pkS().inv||null]; })()"))
        R.ok('le soir, l’invitation vaut pour le lendemain matin', e == [0, True, ['nino', False], True, None], e)

        # la toute première visite d'un premium est une surprise d'Odette, une seule fois
        e = json.loads(await J("(()=>{ const n=state.staff.length; for(const s of state.staff.filter(s=>s.inv)) pkSort(s); state.pk={o:{},r:{},vu:{}}; state.tot.served=state.tot.pdj=state.tot.drinks=state.tot.rushes=0; state.inc.t.spill=[0,0]; state.inc.t.complain=[0,0]; dayOf().t=60; const o=[]; state.level=4; pkT=0; pkCalmeT=99; pkTic(); o.push(!!pkAt('victo')); state.level=10; pkT=0; pkCalmeT=99; pkTic(); o.push(!!pkAt('victo'),!!(scOn||modalQ.length)); return o; })()"))
        await pg.wait_for_timeout(700); q = json.loads(await D(SCENE)); await pg.wait_for_timeout(500)
        f = json.loads(await J("(()=>{ pkSort(pkAt('victo')); delete pkS().gd; pkT=0; pkCalmeT=99; pkTic(); return [!!pkAt('victo'),!!scOn]; })()"))
        R.ok('la première visite est une surprise d’Odette, une seule fois, au niveau 5', e == [False, True, True] and q[:1] == ['o'] and 'victo' in q and f == [False, False], [e, q, f])

        # 8) les talents, un par un
        e = json.loads(await J("""(()=>{ const c0=crew, mk=(k,j)=>({s:{id:900,pk:k,role:PK[k].r,name:PK[k].nom,sk:{}},job:j||null,fx:3,fy:3}), f=(L,g)=>{ crew=L; try{ return g(); }finally{ crew=c0; } }, V=mk('victo'), D=mk('dorian').s, d=DISHM[state.menu[0]];
          const p0=f([],patRate), q0=f([],evQueue), B=mk('basile',{o:{c:{pat:80}}}), A=mk('amina'), hop=[]; for(let i=0;i<8;i++){ A.job={o:{}}; const x=evCook(A,'stove'), y=evCook(A,'prep'); hop.push(x===y?x:-1); }
          const calme=[evWalk(B)]; B.job.o.c.pat=30; calme.push(evWalk(B)); B.job={cs:[{pat:90},{pat:20}]}; calme.push(evWalk(B));
          const w=warming; warming=false; const bon=evBonus({order:{chef:V},fx:1,fy:1},d); warming=w;
          return {mado:[+(f([mk('mado')],patRate)/p0).toFixed(2),+(f([mk('mado')],evQueue)/q0).toFixed(2)],basile:calme,amina:hop,victo:[bon===Math.max(1,Math.round(dishPrice(d)*.2)),evSat({order:{chef:V}})],dorian:+evTip({evW:D}).toFixed(2),rythme:[tierOf(D).sp,tierOf(mk('mado').s).sp]}; })()"""))
        R.ok('chaque talent fait ce que dit sa fiche', e == {'mado': [.87, .87], 'basile': [1, 1.4, 1.4], 'amina': [1, 1, 1, .5, 1, 1, 1, .5], 'victo': [True, 3], 'dorian': 1.3, 'rythme': [1.3, 1.22]}, e)

        e = json.loads(await J("""(()=>{ const c0=crew, o0=orders, mk=(k,j)=>({s:{id:900,pk:k,role:PK[k].r,name:PK[k].nom,sk:{}},job:j||null,fx:3,fy:3,x:3,y:3,path:[]}), f=(L,g)=>{ crew=L; try{ return g(); }finally{ crew=c0; orders=o0; } }, d=DISHM[state.menu[0]], out={}, w=warming; warming=false;
          const bar=k=>({drink:{k:'mojito',st:'served',by:k&&mk(k)}}); out.perri=[drinkPay(bar()),drinkPay(bar('perri')),+evTip(bar('perri')).toFixed(2)];
          const H=mk('honor'), A=mk('amina',{o:{pkh:0}}), pl=n=>f([H,A],()=>{ orders=Array.from({length:n},()=>({st:'wait'})); return +(evCook(A,'stove')).toFixed(2); }); out.honor=[pl(3),pl(4)];
          const c={id:1,fx:3,fy:3,pat:20,orderBy:mk('touss'),table:state.furn.find(f=>kindOf(f)==='table')||state.furn[0]}; const n=orders.length, dn=drinkOrders.length; placeOrder(c); orders.length=n; drinkOrders.length=dn; out.touss=[c.pat,+evTip(c).toFixed(2)];
          const C=mk('celes'), ctr=state.furn.find(f=>kindOf(f)==='counter'), cc=()=>({dead:0}); out.celes=f([C],()=>{ const o={st:'cooking',dish:d.id,chef:C,c:cc()}, p={st:'wait',dish:d.id,c:cc()}, q={st:'wait',dish:'autre',c:cc()}; orders=[o,q,p]; C.x=C.fx=ctr.x; C.y=C.fy=ctr.y; C.job={o,s:'bring',ctr}; for(let i=0;i<40&&C.job;i++) chefAI(C,.1); return [o.st,p.st,q.st,p.at===ctr,p.chef===C]; });
          out.celesP=evBonus({order:{chef:C},fx:1,fy:1},d)===Math.max(1,Math.round(dishPrice(d)*.18));
          const P=mk('palom'), v={st:'wait',pat:50,seat:{},fx:4,fy:3}, l={st:'wait',pat:50,seat:{},fx:9,fy:9}, cu=custs, me={fx:3,fy:3}; custs=[v,l,me]; try{ serve({c:me,waiter:P}); }finally{ custs=cu; } out.palom=[+evWalk(P).toFixed(2),v.pat,l.pat];
          const E=mk('eloi'), I={k:'spill',x:3,y:3,t:9,T:9}; out.eloi=[evWipe(E),+evTip({evC:E.s}).toFixed(2),f([E],()=>[evAuto(I,1),evAuto(I,1),evAuto(I,1.1)]),f([],()=>evAuto({k:'spill',x:3,y:3},9))]; warming=w; return out; })()"""))
        R.ok('deuxième série : chaque talent fait ce que dit sa fiche', e == {'perri': [6, 9, 1.1], 'honor': [1, .8], 'touss': [100, 1.15], 'celes': ['ready', 'ready', 'wait', True, True], 'celesP': True, 'palom': [1.2, 70, 50], 'eloi': [.5, 1.2, [False, False, True], False]}, e)

        # 9) les treize en vrai service : le numéro de Nino, deux plats pour Dorian, personne ne se bloque
        e = json.loads(await J("""(()=>{ update=window.__u; mepGate=()=>false; const qm=queueModal; queueModal=()=>{}; incSpawn=()=>false; closeModal(); state.staff=[]; crew=[]; for(const k of PK_K){ pkS().vu[k]=1; if(!pkAt(k)) pkEntre(k); } dayOf().t=300; buildCrew(); setOpen(true); mode='play';
          let num=0, vite=0, mx=0, bloque=0; const imm={}, sv0=state.day.served; for(let i=0;i<9000;i++){ update(.1); if(ui.panel) closeModal(); if(scOn) scOn=null; for(const a of crew){ if(a.pkN>0) num++; if(a.pkV) vite++; const m=a.job?(imm[a.s.pk]=a.job===a.__j?(imm[a.s.pk]||0)+.1:0):0; a.__j=a.job; mx=Math.max(mx,m); } }
          const servis=state.day.served-sv0, place=[state.staff.length,maxStaff()], numeros=pkAt('nino').nn||0;   // puis Dorian seul à servir : les plats prêts l'attendent, il en prend deux
          for(const s of state.staff.filter(s=>s.role==='waiter'&&s.pk!=='dorian')) pkSort(s); { const d=dayOf(); d.t=300; delete d.closing; delete d.night; } buildCrew(); setOpen(true); let deux=0; for(let i=0;i<9000&&!deux;i++){ update(.1); if(ui.panel) closeModal(); if(scOn) scOn=null; for(const a of crew) if(a.tray&&a.s.pk==='dorian') deux++; }
          queueModal=qm; return {servis,deux:deux>0,numeros,vite:vite>0,plusLong:+mx.toFixed(0),place}; })()"""))
        R.ok('quinze minutes de service avec les treize : ils servent, et chacun joue son talent', e['servis'] > 60 and e['deux'] and e['numeros'] >= 4 and e['vite'] and e['plusLong'] < 60, e)
        e = json.loads(await J("(()=>{ const a=crew.find(a=>a.s.pk==='nino'); a.job=null; a.pkN=2; for(let i=0;i<4;i++) render(); const o=aObjs.get(a)||[...aObjs.values()].find(o=>o.jg), on=!!(o&&o.jg&&o.jg.visible&&o.jg.children.length===3); const y=o&&o.jg?o.jg.children.map(b=>b.position.y):[]; a.pkN=1.2; for(let i=0;i<4;i++) render(); const bouge=o&&o.jg?o.jg.children.some((b,i)=>Math.abs(b.position.y-y[i])>.02):false; a.pkN=0; for(let i=0;i<4;i++) render(); return [on,bouge,!!(o&&o.jg&&!o.jg.visible)]; })()"))
        R.ok('ses bouteilles volent pendant le numéro, et seulement là', e == [True, True, True], e)

        # les objectifs de la deuxième série, lus dans la partie
        e = json.loads(await J("(()=>{ state.tot.drinks=PK.perri.n; state.tot.rushes=PK.honor.n; state.inc.t.complain=[PK.touss.n,0]; const l=state.level, v=['perri','honor','touss'], P=pkS(); delete P.vis; for(const k of v){ delete P.o[k]; } pkAuto=true; const a=[], b=[]; for(const k of v){ state.level=pkNv(k)-1; pkT=0; pkTic(); a.push(!!P.o[k]); state.level=pkNv(k); pkT=0; pkTic(); b.push(!!P.o[k]); } state.level=l; return [a,b]; })()"))
        R.ok('boissons, coups de feu et réclamations : gagnés au niveau 9, 11 ou 13, pas avant', e == [[False] * 3, [True] * 3], e)
        # une partie de la v0.99.51 apprend l'arrivée des six nouveaux, une seule fois
        e = json.loads(await J("(()=>{ const a=state.pk2; delete state.pk2; const t=pkInit(true), u=pkInit(true); state.pk2=a; return [t.includes('Six nouveaux personnages'),u]; })()"))
        R.ok('« Quoi de neuf ? » annonce la deuxième série, une seule fois', e == [True, ''], e)

        # 10) la sauvegarde ; un invité oublié depuis hier n'est plus là au retour
        await D("(()=>{ update=function(){}; state.tot.served=state.tot.pdj=state.tot.drinks=state.tot.rushes=0; state.pk={o:{mado:3},r:{},vu:{mado:3}}; state.staff=state.staff.filter(s=>['mado','dorian'].includes(s.pk)); const s=mkStaffData('chef'); s.q=1; s.d0=1; s.mo=70; state.staff.push(s); pkAt('mado').ev=EV_NEED[5]; pkAt('dorian').inv=dayNow()-1; save(); return 1; })()")
        await pg.evaluate("sessionStorage.removeItem('bv_new')")
        sv = await pg.evaluate("localStorage.getItem('bistroville_v2')")
        pg2 = await ctx.new_page(); R.suivre(pg2); await pg2.add_init_script(init_partie(sv)); await charger(pg2, jeu_debug(), 1200)
        e = json.loads(await DD(pg2)("JSON.stringify([!!pkAt('mado')&&evLv(pkAt('mado')),!!pkAt('dorian'),state.staff.length,Object.keys(pkS().o),crew.some(a=>a.s.pk==='mado'),!!staffImg(pkAt('mado'))])"))
        R.ok('sauvegarde relue : Mado est là avec son niveau, l’invité d’hier est parti', e == [6, False, 2, ['mado'], True, True], e)
        await b.close()
    R.fin()

asyncio.run(main())
