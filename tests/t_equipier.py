# Le profil de chaque membre de l'équipe (v0.99.88) : tout le monde a le sien, ouvert depuis Mon équipe ou en touchant l'employé en salle ; 3D, chiffres, flèches, trois langues, plié et déplié.
import asyncio, json, os
from playwright.async_api import async_playwright
from commun import Resultats, PASSER, jeu_debug, navigateur, partie, init_partie, D as DD, charger

R = Resultats('profil de chaque membre de l’équipe')
CAP = os.environ.get('EQUIPIER_CAPTURES')
TIENT = "(()=>{ const m=document.getElementById('mc'), out=[...m.querySelectorAll('*')].filter(e=>{ const r=e.getBoundingClientRect(); return r.width&&(r.left<-1||r.right>innerWidth+1); }).length; const B=[...m.querySelectorAll('.eqD,.eqD *,.eqS *,.eqX *')].filter(e=>!e.closest('.pkV')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').length; return [m.scrollWidth<=m.clientWidth+1,out,B]; })()"
EQUIPE = "(()=>{ update=function(){}; modalQ.length=0; closeModal(); state.lec=0; pkS().o.basile=1; pkEntre('basile'); pkEntre('victo',1); evAutoOne(state.staff.find(s=>!s.vet&&!s.pk)); return 1; })()"


async def ouvrir(b, vp, langue='fr'):
    ctx = await b.new_context(viewport=vp, has_touch=True, is_mobile=True)
    pg = await ctx.new_page(); R.suivre(pg, langue)
    await pg.add_init_script(init_partie(partie(), "localStorage.setItem('bv_lang','%s');" % langue))
    await charger(pg, jeu_debug(), 1000)
    return ctx, pg, DD(pg)


async def principal(b):
    ctx, pg, D = await ouvrir(b, {'width': 360, 'height': 840})
    J = lambda c: D('JSON.stringify(' + c + ')')
    R.ok('« Quoi de neuf ? » l’annonce à une ancienne partie', 'Chaque employé a son profil' in await pg.evaluate("document.getElementById('mc').innerText"))
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(EQUIPE)

    # 1) depuis Mon équipe, avec de vrais touchers
    await D("(()=>{ openPanel('staff'); return 1; })()"); await pg.wait_for_timeout(700)
    e = json.loads(await J("[state.staff.length,document.querySelectorAll('#mc .row.tm .eqL').length,document.querySelectorAll('#mc .row.tm .eqP').length]"))
    R.ok('chaque ligne de l’équipe mène à un profil', e[0] == e[1] == e[2] and e[0] >= 5, e)
    try: await pg.wait_for_function("()=>[...document.querySelectorAll('#mc .row.tm:not(.pk) .eqP img')].every(i=>i.src.startsWith('data:image/jpeg'))", timeout=30000); ok = True
    except Exception: ok = False
    R.ok('le petit portrait de chaque employé est la photo de son personnage en 3D', ok)
    if CAP: await pg.wait_for_timeout(300); await pg.screenshot(path=os.path.join(CAP, 'equipe.png'))
    await pg.tap('#mc .row.tm .eqL'); await pg.wait_for_timeout(500)
    R.ok('« Profil » ouvre la fiche du premier', json.loads(await J("[ui.panel,document.querySelector('.eqD .pkI b').textContent]")) == ['equipier', 'Basile'])
    try: await pg.wait_for_function("()=>!!document.querySelector('#eqCv.vis')", timeout=20000)
    except Exception: pass
    PLEIN = "(()=>{ const cv=document.getElementById('eqCv'), d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]>200) n++; return +(n/(cv.width*cv.height)).toFixed(2); })()"
    x = json.loads(await J(PLEIN)); R.ok('Basile est là en 3D', .12 < x < .85, x)

    # 2) les flèches font le tour de tout le monde ; chaque fiche dit vrai
    n = json.loads(await J('state.staff.length')); vus = []; faux = []
    for _ in range(n):
        e = json.loads(await J("(()=>{ const s=eqWho(), m=document.getElementById('mc'), t=m.innerText.replace(/[\\u202f\\u00a0]/g,' '), S=[...m.querySelectorAll('.eqS b')].map(b=>b.textContent.replace(/\\s/g,'')); return {id:s.id,nom:t.includes(s.name)&&t.includes(pkMet(s)),niv:t.includes('Niveau '+evLv(s)+' sur 10'),paie:S[3]===String(s.inv?0:wageOf(s)),t:S[1]===String(eqTaches(s)),comp:m.querySelectorAll('.eqK>div').length===evSk(s).length,recit:s.pk?t.includes(PK[s.pk].b)&&t.includes(PK[s.pk].tn):m.querySelectorAll('.eqQ dd').length===4,tient:%s}; })()" % TIENT))
        vus.append(e['id'])
        if not all(e[k] for k in ('nom', 'niv', 'paie', 't', 'comp', 'recit')) or e['tient'] != [True, 0, 0]: faux.append(e)
        await pg.tap('#mc .eqF[data-v="1"]'); await pg.wait_for_timeout(350)
    R.ok('les flèches passent tout le monde en revue, chacun une fois', len(set(vus)) == n and json.loads(await J('ui.eq')) == vus[0], vus)
    R.ok('chaque fiche : nom, métier, niveau, salaire, tâches, compétences, histoire ; plié, rien ne dépasse', not faux, faux)
    e = json.loads(await J("(()=>{ const L=state.staff.filter(s=>!s.pk).map(s=>[EQ_V,EQ_A,EQ_D,EQ_R].map((T,i)=>eqTire(T,s,[5,7,11,5][i],[3,1,6,8][i])).join('/')); return [new Set(L).size,L.length]; })()"))
    R.ok('deux employés n’ont pas la même histoire', e[0] == e[1], e)

    # 3) vers les compétences ; un employé qui s'en va le dit ; un numéro inconnu ne casse rien
    await D("(()=>{ ACT.eqva(state.staff.find(s=>!s.vet&&!s.pk).id); return 1; })()"); await pg.wait_for_timeout(300); await pg.tap('#mc .eqB [data-a=evo]'); await pg.wait_for_timeout(300)
    R.ok('la fiche mène aux compétences du même employé', json.loads(await J("[ui.panel,ui.ev==ui.eq]")) == ['evo', True])
    e = json.loads(await J("(()=>{ const s=state.staff.find(s=>!s.vet&&!s.pk); s.quit=dayNow()+2; ACT.eqva(s.id); const a=document.querySelector('#mc .eqN').innerText; s.quit=0; s.mo=undefined; ACT.eqva(999999); return [a,ui.panel,document.querySelectorAll('.eqD').length]; })()"))
    R.ok('une démission se lit sur la fiche ; un employé disparu ne la casse pas', 'part dans 2 jours' in e[0] and e[1:] == ['equipier', 1], e)

    # 4) en salle : toucher un employé ouvre son profil, sauf en plein coup de feu
    e = json.loads(await J("(()=>{ closeModal(); const a=crew.find(c=>!c.s.pk), r=rush; rush=null; eqTouche(a); const o=[ui.panel,ui.eq===a.s.id]; closeModal(); rush={}; eqTouche(a); o.push(ui.panel); rush=r; return o; })()"))
    R.ok('toucher un employé en salle : son profil ; en plein coup de feu, juste son nom', e == ['equipier', True, None], e)
    await ctx.close()


async def ecran(b, langue, vp, nom):
    ctx, pg, D = await ouvrir(b, vp, langue)
    J = lambda c: D('JSON.stringify(' + c + ')')
    await D(PASSER); await pg.wait_for_timeout(500); await D(PASSER); await D(EQUIPE)
    faux = []
    for i in range(json.loads(await J('state.staff.length'))):
        await D("(()=>{ ACT.eqva(eqOrdre()[%d].id); return 1; })()" % i); await pg.wait_for_timeout(250)
        t = json.loads(await J(TIENT)); x = await pg.evaluate("document.getElementById('mc').innerText")
        if t != [True, 0, 0] or (langue != 'fr' and any(m in x for m in ('Vient de', 'Humeur', 'équipe', 'Garde-robe', 'Niveau', 'vitesse'))): faux.append([i, t, x[:120]])
        if CAP and i in (0, 3): await pg.wait_for_timeout(1500); await pg.screenshot(path=os.path.join(CAP, '%s-%d.png' % (nom, i)))
    R.ok(nom + ' : tous les profils tiennent à l’écran, dans la bonne langue', not faux, faux)
    await ctx.close()


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        await principal(b)
        for a in (('fr', {'width': 690, 'height': 800}, 'déplié'), ('en', {'width': 360, 'height': 840}, 'anglais'), ('es', {'width': 360, 'height': 840}, 'espagnol')):
            await ecran(b, *a)
        await b.close()
    R.fin()

asyncio.run(main())
