# Combien de gestes le jeu demande-t-il au joueur ? Un « joueur appliqué » joue des journées entières en accéléré
# (difficulté normale, vitesse ×1) : il touche tout ce que le jeu lui présente, 2 secondes après son apparition.
# Le tableau donne, par service, les gestes par minute de jeu et leur répartition (caisse, imprévus, bulles, fenêtres…).
#
#   python3 tools/mesure_clics.py [jours=1] [partie=tests/parties/partie.json] [jeu_debug.html] [joueur=applique|distrait]
#
# « distrait » : il ne règle que les imprévus et ferme les fenêtres ; il n'encaisse pas, ne calme personne.
# « rien » : il ouvre le bistrot et ferme les fenêtres, c'est tout.  DIFF=0, 1 ou 2 : la difficulté (Détente, Normale, Chef).
# « tranquille » : comme l'appliqué, mais il ne passe à la caisse qu'une fois toutes les 11 secondes.
#
# COUP=0, 1 ou 2 : toujours le même coup du patron (cuisine, tournée, pourboires), pour comparer les trois ; sinon le plus utile.
#
# Sert à vérifier les réglages « moins de clics » (v0.99.32) avant et après un changement.
import asyncio, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests'))
from playwright.async_api import async_playwright
from commun import navigateur, init_partie, jeu_debug, charger, D as DD

JOURS = int(sys.argv[1]) if len(sys.argv) > 1 else 1
PARTIE = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tests', 'parties', 'partie.json')
if len(sys.argv) > 3 and sys.argv[3]:
    os.environ['JEU_DEBUG'] = sys.argv[3]
RIEN = len(sys.argv) > 4 and sys.argv[4] == 'rien'
DISTRAIT = RIEN or len(sys.argv) > 4 and sys.argv[4] == 'distrait'
RYTHME = 11 if len(sys.argv) > 4 and sys.argv[4] == 'tranquille' else 0

JOUEUR = r"""(()=>{
 const M=window.__M={g:{},vus:new Map(),t:0,jour:{},lost0:0};
 const add=(k,n)=>{ const s=(()=>{ try{ return dayOf().night?'nuit':(mepCur()?'mise en place':svcNow().s); }catch(e){ return '?'; } })(); const G=M.g[s]||(M.g[s]={}); G[k]=(G[k]||0)+(n||1); };
 const vu=(id,delai)=>{ const t=M.vus.get(id); if(t===undefined){ M.vus.set(id,M.t); return false; } return M.t-t>=delai; };
 M.sec={};   // secondes de jeu passées dans chaque service (bistrot ouvert ou mise en place)
 window.__joueur=function(){ M.t+=1;
  { const s=dayOf().night?'nuit':(mepCur()?'mise en place':svcNow().s); M.sec[s]=(M.sec[s]||0)+1; }
  // les fenêtres : un geste pour chacune
  if(scOn){ let g=0; while(scOn&&g++<200){ if(scOn.wait==='ask'){ scPick(0); add('scène'); continue; } if(scOn.wait==='me'){ scSign('m'); continue; } if(scOn.typing) scTap(); scTap(); add('scène'); } return; }
  const r=document.querySelector('#rw'); if(r&&r.className){ if(!M.rwOn){ M.rwOn=1; add('récompense'); } r.click(); } else M.rwOn=0;
  if(ui.panel){ const b=document.querySelector('#modal [data-a="daygo"]'); if(vu('p'+document.querySelector('#mt').textContent,1)){ add('fenêtre'); if(b) ACT.daygo(); else closeModal(); } return; }
  const d=dayOf();
  if(d.night){ if(vu('nuit'+d.n,2)){ add('ouvrir'); setOpen(true); } return; }
  // la mise en place : chaque tâche demande ses gestes
  if(typeof mepCur==='function'&&mepCur()){ const P=mepCur(), L=mepLeft(P); if(L.length){ const x=L[0]; mepTap(x.id); add('mise en place'); } else if(P.ready||mepDone(P)){ if(vu('ouv'+d.n,1)){ add('ouvrir'); setOpen(true); } } return; }
  if(!isOpen()&&!d.closing){ if(vu('ouv2'+d.n,2)){ add('ouvrir'); setOpen(true); } return; }
  // la caisse : une tablée qui veut payer
  const fait=new Set(); if(!M.distrait)
  for(const c of custs){ if(c.st!=='bill'||c.dead||c.cashT===undefined||fait.has(c)) continue; const grp=(c.grp?c.grp.m:[c]).filter(m=>!m.dead&&m.st==='bill'); grp.forEach(m=>fait.add(m));
   if(vu('b'+c.id,2)&&M.t-(M.dern||-99)>=(M.rythme||0)){ M.dern=M.t; const n0=custs.filter(x=>x.st==='bill').length; incCashTap(c); add('caisse'); M.encG=(M.encG||0)+1; M.encC=(M.encC||0)+(n0-custs.filter(x=>x.st==='bill').length); break; } }   // un geste par seconde au plus
  // les imprévus : autant de gestes que demandé
  if(!M.rien) for(const I of incs){ if(I.done) continue; if(vu('i'+I.id,2)){ const need=(I.need||1)-(I.n||0); for(let k=0;k<need;k++) incTap(I.id); add('imprévu',need); M.inc=(M.inc||0)+1; break; } }
  // les bulles : pourboires, client à calmer, cuisson, gâteau, disjoncteur, photo…
  if(!M.distrait) for(const m of moms.slice()){ if(vu('m'+m.id,2)){ momTap(m.id); add(m.k==='tip'?'pourboire':m.k==='calm'?'calmer':m.k==='cook'?'cuisson':'bulle d’événement'); break; } }
  // le coup du patron : celui qui touche le plus de monde
  if(!M.distrait&&typeof cpPlein==='function'&&cpPlein()&&!cpA){ const n=CP_K.map(K=>K[3]()), k=M.coup>=0?(n[M.coup]>=3?M.coup:-1):n[1]>=4?1:n[0]>=6&&n[0]>n[2]?0:n[2]>=4?2:-1; if(k>=0){ cpJoue(CP_K[k][0]); add('coup du patron',2); M.cp=(M.cp||[0,0,0]); M.cp[k]++; } }
 };
 { const f=incSvEnd; incSvEnd=function(s){ const r=f.apply(this,arguments); if(incReport) (M.med=M.med||[]).push([s.k,incReport.n,incReport.rw,s.lost,s.ok,s.ko,s.n,s.n?Math.round(s.ss/s.n):0]); return r; }; }
 { const f=elBreak; elBreak=function(){ M.brk=(M.brk||0)+(elN()>=3?1:0); return f.apply(this,arguments); }; }
 const u0=incUnpaid; incUnpaid=function(c){ M.unp=(M.unp||0)+1; return u0(c); };
 return 1; })()"""

AVANCE = "(n=>{ for(let i=0;i<n;i++){ update(.1); if(i%10===9) window.__joueur(); } const d=dayOf(); return JSON.stringify({n:d.n,h:+gameHour().toFixed(2),night:!!d.night,served:d.served,coins:state.coins}); })"


async def main():
    async with async_playwright() as p:
        b = await navigateur(p)
        pg = await b.new_page(viewport={'width': 360, 'height': 700})
        await pg.add_init_script(init_partie(open(PARTIE, encoding='utf-8').read()))
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        D = DD(pg)
        await charger(pg, jeu_debug(), 1500)
        await D("(()=>{ state.speed=1; render=function(){}; (state.opt=state.opt||{}).diff=%d; return 1; })()" % int(os.environ.get('DIFF', '1')))
        info = json.loads(await D("JSON.stringify({niveau:state.level,jour:dayOf().n,places:seatCount(),equipe:state.staff.length,diff:incDiff(),S,DAY_LEN})"))
        print('partie :', info)
        await D(JOUEUR)
        await D("(()=>{ __M.distrait=%s; __M.rythme=%d; __M.coup=%d; __M.rien=%s; return 1; })()" % ('true' if DISTRAIT else 'false', RYTHME, int(os.environ.get('COUP', '-1')), 'true' if RIEN else 'false'))
        j0 = info['jour']; tot = {}
        while True:
            e = json.loads(await D("(%s)(3000)" % AVANCE))
            if e['n'] >= j0 + JOURS and not e['night'] and e['h'] > 8.2:
                break
            if errs:
                print('ERREUR', errs[:2]); break
        M = json.loads(await D("JSON.stringify({g:__M.g,sec:__M.sec,unp:__M.unp||0,encG:__M.encG||0,encC:__M.encC||0,inc:__M.inc||0,med:__M.med||[],brk:__M.brk||0,cp:__M.cp||[],hist:dayOf().hist.slice(-%d),tips:__M.tips||[]})" % JOURS))
        cats = sorted({k for g in M['g'].values() for k in g})
        print('\n%-14s %6s %7s  %s' % ('service', 'min', 'gestes', '  '.join('%s' % c for c in cats)))
        T = 0; S = 0
        for s, g in M['g'].items():
            sec = M['sec'].get(s, 0); n = sum(g.values()); T += n; S += sec
            print('%-14s %6.1f %7d  %s   → %.1f gestes/min' % (s, sec / 60, n, '  '.join('%*d' % (len(c), g.get(c, 0)) for c in cats), n / max(1, sec) * 60))
        print('%-14s %6.1f %7d  → %.1f gestes par minute de jeu' % ('total', S / 60, T, T / max(1, S) * 60))
        print('encaissements : %d gestes pour %d clients · partis sans payer : %d · imprévus : %d' % (M['encG'], M['encC'], M['unp'], M['inc']))
        print('médailles [service, critères réussis, pièces, fâchés, réglés, ratés, repas, satisfaction] :', M['med'], '· élans brisés :', M['brk'], '· coups du patron [cuisine, tournée, pourboires] :', M['cp'])
        for h in M['hist']:
            print('  jour %d : %d clients servis, recettes %d, dépenses %d, résultat %d' % (h['n'], h['served'], h['rev'], h['cost'], h['net']))
        if M['hist']:
            H = M['hist']; heures = S / 3600
            print('  par heure de jeu : %d clients, recettes %d, dépenses %d, résultat %d' % tuple(round(sum(h[k] for h in H) / max(.01, heures)) for k in ('served', 'rev', 'cost', 'net')))
        await b.close()

asyncio.run(main())
