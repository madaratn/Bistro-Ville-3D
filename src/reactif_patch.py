# Des serveurs plus réactifs (v0.99.55) : choix de la tâche, temps morts, croisements et allure.
# Les niveaux et les compétences gardent leur effet : ils s'ajoutent à cette base (voir evWalk, evTab, « Double plateau »...).
def RX(a,b,n=1):
    global js
    c=js.count(a); assert c==n,('reactif_patch',a[:80],c); js=js.replace(a,b)
# -- l'allure : un débutant marche un peu plus vite, un expert presque pas (il était déjà rapide) ; les cuisiniers ne changent pas
RX("a.speed=(a.s.role==='waiter'?1.5:1.25)*staffMul(a)*evWalk(a);","a.speed=staffPas(a)*evWalk(a);")
RX("function gainStaff(a){ a.s.xp++; evGain(a); a.speed=1.25*staffMul(a); }",
"""function gainStaff(a){ a.s.xp++; evGain(a); }
function staffPas(a){ const m=staffMul(a), r=a.s.role; if(r==='chef') return 1.25*m; const w=r==='waiter'; return Math.max((w?1.5:1.25)*m,(w?1.75:1.42)*Math.pow(m,.8)); }""")
# -- départs et virages plus francs pour l'équipe (les clients gardent leur pas de promenade)
RX(" a.rot=lerpAng(a.rot,want,dt*7); a.rotT=a.rot;"," a.rot=lerpAng(a.rot,want,dt*(a.s?10:7)); a.rotT=a.rot;")
RX(" let vmax=a.speed*(rem<.7?Math.max(.3,rem/.7):1)*al*al;"," let vmax=a.speed*(rem<.7?Math.max(a.s?.42:.3,rem/.7):1)*(a.s?al:al*al);")
RX(" a.v=Math.min(vmax,(a.v||0)+dt*a.speed*2);\n a.moving"," a.v=Math.min(vmax,(a.v||0)+dt*a.speed*(a.s?3.2:2));\n a.moving")
# -- croisements : deux employés en route se croisent d'une épaule (avoidPass les écarte) au lieu de s'attendre
RX("function whoBlocks(a,x,y){\n for(const b of TRF){ if(b===a||b.ghostT>0) continue;","function whoBlocks(a,x,y){\n for(const b of TRF){ if(b===a||b.ghostT>0) continue; if(a.s&&b.s&&a.path.length&&b.path&&b.path.length&&!b.detour&&(b.moving?Math.cos((a.rot||0)-(b.rot||0))<.5:b.blockBy===a)) continue;")
# ils s'écartent plus tôt et plus vite, chacun de son côté : on se frôle, on ne se traverse pas
RX("  if(d>.62) continue; if(d<1e-3)","  const eq=!!(a.s&&b.s), R0=eq?.95:.62; if(d>R0) continue; if(d<1e-3)")
RX("const ov=(.62-d)/.62,","const ov=Math.min(1,(R0-d)/R0*(eq?1.5:1)),")
RX(" const k=Math.min(1,dt*4);\n for(const a of ag){"," for(const a of ag){ const k=Math.min(1,dt*(a.s?8:4));")
# le client reste prioritaire, mais on ne l'attend plus aussi longtemps
RX("a.yieldT=(a.yieldT||0)+dt; if(a.yieldT<5) return false;","a.yieldT=(a.yieldT||0)+dt; if(a.yieldT<1.2) return false;")
RX("a.yieldT=(a.yieldT||0)+dt; if(a.yieldT<3){","a.yieldT=(a.yieldT||0)+dt; if(a.yieldT<.7){")
# la politesse n'est comptée qu'une fois par case : avant, elle repartait de zéro dès qu'une autre personne gênait
RX("  a.yieldT=0;\n }\n const b=whoBlocks(a,n[0],n[1]);\n if(!b){"," }\n const b=whoBlocks(a,n[0],n[1]);\n if(!b){ if(dt>0) a.yieldT=0;")
RX("a.psT=(a.psT||0)+dt; if(a.psT<1.2){","a.psT=(a.psT||0)+dt; if(a.psT<(a.s?.5:1.2)){")
RX("   else if(a.waitT>.5&&!a.tried){","   else if(a.waitT>(a.s?.25:.5)&&!a.tried){")
RX("  if(a.waitT>2.2){ a.ghostT=1.2; a.waitT=0; }","  if(a.waitT>(a.s?1.3:2.2)){ a.ghostT=1.2; a.waitT=0; }")
# -- temps morts : ramasser, poser, saluer
RX("if(j.s==='pick'){ if(arrived(a,dt,.35,o.at)){","if(j.s==='pick'){ if(arrived(a,dt,.25,o.at)){")
RX("else if(j.s==='serve'){ if(arrived(a,dt,.45,o.c)){","else if(j.s==='serve'){ if(arrived(a,dt,.35,o.c)){")
RX("if(arrived(a,dt,.9,j.f)){ d.st='carried';","if(arrived(a,dt,.6,j.f)){ d.st='carried';")
RX("if(j.s==='dserve'){ if(arrived(a,dt,.45,d.c)){","if(j.s==='dserve'){ if(arrived(a,dt,.35,d.c)){")
RX("if(j.s==='lead'){ if(arrived(a,dt,.6,j.t2)){","if(j.s==='lead'){ if(arrived(a,dt,.3,j.t2)){")
RX("c.st='look'; c.t=rnd(1.8,2.8);","c.st='look'; c.t=rnd(1.3,2);")
# -- l'accueil : le serveur part dès que le client passe la porte, et arrive quand il a fini de regarder
RX(" for(const c of custs.filter(c=>c.st==='host'&&!c.hostBy).sort("," for(const c of custs.filter(c=>(c.st==='host'||c.st==='look')&&!c.hostBy&&(!only||c===only)).sort(")
RX("function greetJob(a){","function greetJob(a,only){")
RX("  if(c.dead||c.st!=='host'&&j.s==='go'){","  if(c.dead||c.st!=='host'&&c.st!=='look'&&j.s==='go'){")
RX("  if(j.s==='go'){ if(arrived(a,dt,.4,c)){ a.wave=1; c.say='👋'; c.sayT=1; j.s='hello'; j.t=.65; } return; }",
   "  if(j.s==='go'){ if(arrived(a,dt,.2,c)){ if(c.st==='look'){ c.t=Math.min(c.t,.25); a.arr=.2; return; } a.wave=1; c.say='👋'; c.sayT=1; j.s='hello'; j.t=.6; } return; }")
# -- commandes, additions, boissons : on peut viser un client précis
RX("function orderJob(a){\n for(const c of custs.filter(c=>c.st==='order'&&!c.orderBy&&c.table)","function orderJob(a,only){\n for(const c of custs.filter(c=>c.st==='order'&&!c.orderBy&&c.table&&(!only||c===only))")
RX("function billJob(a){\n for(const c of custs.filter(c=>c.st==='bill'&&!c.billBy&&c.table&&!incCashOf(c))","function billJob(a,only){\n for(const c of custs.filter(c=>c.st==='bill'&&!c.billBy&&c.table&&!incCashOf(c)&&(!only||c===only))")
RX("function drinkJob(a,isBarman,urgent){\n const U=d=>drinkHere(d)&&(!urgent||d.c.st==='wait');","function drinkJob(a,isBarman,urgent,only){\n const U=d=>drinkHere(d)&&(!urgent||d.c.st==='wait')&&(!only||d===only);")
RX("o.st='ready'; o.at=j.ctr;","o.st='ready'; o.rT=simT; o.at=j.ctr;")
# -- le choix : ce qui presse et ce qui est près, au lieu d'un ordre fixe
RX("""  if(custs.some(c=>c.st==='order'&&!c.orderBy&&c.ordT>9)&&orderJob(a)) return;
  const o=orders.find(o=>o.st==='ready'&&!o.waiter);
  if(o){ const p=pathToFurn(a,o.at); if(p){ o.waiter=a; a.job={o,s:'pick'}; a.path=p; return; } }
  if(greetJob(a)||orderJob(a)||billJob(a)) return;
  if(drinkJob(a,false,true)||drinkJob(a,false)) return;
""","""  if(waiterPick(a)) return;
  if(drinkJob(a,false)) return;
""")
RX("function waiterAI(a,dt){","""// Chaque demande a une note : son importance, plus l'attente, moins le trajet. Rien n'est oublié : l'attente finit toujours par l'emporter.
// Si un collègue libre est nettement plus près, on la lui laisse (deux secondes au plus).
function waiterPick(a){
 const L=[], libres=crew.filter(b=>b!==a&&b.s.role==='waiter'&&!b.job&&!b.detour), D=(b,f)=>Math.hypot(f.x-b.fx,f.y-b.fy);
 const add=(f,base,t,c,go)=>{ const d=D(a,f); if(t<2&&libres.some(b=>D(b,f)<d-1.5)) return; L.push([base+t+(c&&c.pat<45?(45-c.pat)*.25:0)-d*.9,go]); };
 for(const o of orders) if(o.st==='ready'&&!o.waiter&&!o.cancel&&o.at) add(o.at,6,simT-(o.rT===undefined?simT:o.rT),o.c,()=>{ const p=pathToFurn(a,o.at); if(!p) return false; o.waiter=a; a.job={o,s:'pick'}; a.path=p; return true; });
 for(const c of custs){ if(c.dead) continue;
  if((c.st==='host'||c.st==='look')&&!c.hostBy&&(!c.grp||c.grp.lead===c||c.grp.lead.dead||c.st==='host')) add(c,5,c.st==='host'?c.hostT||0:0,null,()=>greetJob(a,c));
  else if(c.st==='order'&&!c.orderBy&&c.table&&partyOf(c,'order')) add(c.table,4,c.ordT||0,c,()=>orderJob(a,c));
  else if(c.st==='bill'&&!c.billBy&&c.table&&!incCashOf(c)&&partyOf(c,'bill')) add(c.table,3,c.billT||0,null,()=>billJob(a,c)); }
 for(const d of drinkOrders){ if(d.cancel||!drinkHere(d)||d.c.st!=='wait') continue; const pret=d.st==='ready'&&!d.w&&d.at; if(!pret&&!(d.st==='wait'&&DRINKM[d.k].src==='fridge')) continue;
  if(d.t0===undefined) d.t0=simT; const f=pret?d.at:state.furn.find(f=>kindOf(f)==='fridge'); if(f) add(f,0,(simT-d.t0)*.45,null,()=>drinkJob(a,false,true,d)); }
 L.sort((p,q)=>q[0]-p[0]); for(const r of L) if(r[1]()) return true;
 return false;
}
function waiterAI(a,dt){""")
