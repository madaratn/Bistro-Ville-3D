/* =========================================================
   L'ÉVOLUTION DE L'ÉQUIPE (v0.99.47) : dix niveaux, une grille de neuf compétences par métier, et les leçons d'Odette
   Retour d'un joueur : « l'histoire ne donne pas beaucoup d'avantages… une grille d'expérience pour les chefs, les serveurs, tout le
   staff ; quand ils gagnent un niveau, une compétence qui aide dans le service. »
   - s.ev : l'expérience de métier (un cuisinier fait moins de gestes qu'un serveur : EV_W compense). Dix niveaux, un point par niveau.
     La vitesse gagnée sur le tas (s.xp, plafonnée à +40 %) ne change pas : une partie en cours garde son rythme.
   - s.sk[métier] : les compétences apprises. Trois spécialités de trois paliers, qui coûtent 1, 1 et 2 points. Neuf points par les
     niveaux, douze pour tout apprendre : il faut choisir, ou offrir des leçons. Changer de poste ne perd rien.
   - state.lec : les leçons d'Odette. Un chapitre terminé = une leçon = un point à offrir (EV_LEC au plus par employé). Un employé qui
     s'en va rend les siennes.
   Les effets sont branchés dans le service par src/evo_patch.py et par les fonctions enveloppées plus bas.
   ========================================================= */
const EV_NEED=[0,40,110,220,380,600,880,1220,1620,2080], EV_MAX=10, EV_LEC=3, EV_TIER=[1,4,7], EV_COST=[1,1,2];
const EV_W={chef:3,waiter:1,barman:2,cleaner:1.6};
const EV_IC={knife:'M4 20l5-5M8 16L20 4c1 6-3 11-9 13z',flame:'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10z',bolt:'M13 2L5 14h6l-1 8 8-12h-6z',salt:'M9 9h6l2 12H7zM9 9V6a3 3 0 0 1 6 0v3M11 5.500h.01M13 5.500h.01',plate:'M3 14a9 9 0 0 1 18 0zM2 17h20M12 5V3',star:'M12 3l2.700 5.800 6.300.700-4.700 4.300 1.300 6.200L12 17l-5.600 3 1.300-6.200L3 9.500l6.300-.700z',hand:'M7 12V6a1.500 1.500 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11 6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-11 3.500L3.500 14A1.500 1.500 0 0 1 6 12.500z',leaf:'M5 19C4 9 11 4 20 4c0 9-5 16-15 15zM5 19l8-8',shield:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',shoe:'M3 17V9l5 1c2 3 5 4 9 4 3 0 4 1 4 3zM3 20h18',note:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3',tray:'M4 9h16M6 9a6 6 0 0 1 12 0M4 17h16M6 17a6 6 0 0 1 12 0',smile:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.500 14a4 4 0 0 0 7 0M9 10h.01M15 10h.01',glass:'M5 4h14l-7 8zM12 12v7M8 20h8',heart:'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',door:'M6 21V3h12v18M4 21h16M14.500 12h.01',eye:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',talk:'M4 5h16v11H10l-5 4v-4H4z',wrench:'M14 7a4 4 0 0 1 5-4l-2 3 1 2 3-1a4 4 0 0 1-5 4l-8 9-3-3z',drop:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',broom:'M20 4l-8 8M12 12l-7 3 1 5 6-1 3-5z',spark:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2'};
const evIc=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${EV_IC[k]||EV_IC.star}"/></svg>`;
// [clé, icône, nom, effet]
const EVO={
 chef:[['Vitesse','#e5773d',[['v1','knife','Couteau rapide','Prépare 15 % plus vite sur le plan de travail.'],['v2','flame','Feu vif','Cuit 15 % plus vite au fourneau et au four.'],['v3','bolt','Coup de collier','Dès que trois commandes attendent, travaille 30 % plus vite.']]],
       ['Goût','#c9486b',[['g1','salt','Assaisonnement juste','Ses plats plaisent davantage : +2 % de satisfaction.'],['g2','plate','Belle assiette','+5 % de pourboire sur ses plats.'],['g3','star','Plat signature','Un plat sur dix est exceptionnel : le client paie moitié plus.']]],
       ['Sang-froid','#3f7fc4',[['s1','hand','Main sûre','Deux fois moins de départs de feu à son poste.'],['s2','leaf','Rien ne se perd','Les courses du jour coûtent un peu moins cher.'],['s3','shield','Réflexe pompier','Éteint seul sa poêle en trois secondes si tu ne le fais pas.']]]],
 waiter:[['Vitesse','#e5773d',[['v1','shoe','Pas léger','Marche 10 % plus vite.'],['v2','note','Carnet rapide','Commande et addition 30 % plus rapides.'],['v3','tray','Double plateau','Emporte deux plats prêts à la fois.']]],
       ['Contact','#c9486b',[['g1','smile','Beau sourire','Les clients qu’il a pris en charge patientent 15 % plus longtemps.'],['g2','glass','Bon conseil','Vend plus de boissons : trois clients sur quatre en prennent une.'],['g3','heart','Du charme','+8 % de pourboire à ses tables.']]],
       ['Œil vif','#3f7fc4',[['s1','door','Accueil soigné','Les clients qu’il installe sont plus contents : +2 % de satisfaction.'],['s2','eye','Physionomiste','Personne ne part sans payer à ses tables.'],['s3','talk','Médiateur','Calme seul une plainte à ses tables en trois secondes.']]]],
 barman:[['Vitesse','#e5773d',[['v1','glass','Coup de shaker','Prépare les cocktails 20 % plus vite.'],['v2','shoe','Pas léger','Marche 10 % plus vite.'],['v3','clock','Heure de pointe','Dès que deux boissons attendent, travaille 30 % plus vite.']]],
       ['Goût','#c9486b',[['g1','star','Verres choisis','Ses boissons se vendent 20 % plus cher.'],['g2','smile','Recette maison','Un client servi par lui est plus content : +2 % de satisfaction.'],['g3','heart','Tournée signature','Une boisson sur cinq rapporte le double de son prix en pourboire.']]],
       ['Comptoir','#3f7fc4',[['s1','talk','Mot gentil','Sa boisson fait patienter le client presque deux fois plus.'],['s2','hand','Habitués du bar','+6 % de pourboire des clients qu’il a servis.'],['s3','wrench','Bricoleur','Répare seul le frigo et le bar en six secondes.']]]],
 cleaner:[['Vitesse','#e5773d',[['v1','shoe','Pas léger','Marche 10 % plus vite.'],['v2','broom','Coup d’éponge','Nettoie une table 35 % plus vite.'],['v3','bolt','Grand rangement','En passant, nettoie aussi la table libre la plus proche.']]],
       ['Propreté','#c9486b',[['g1','spark','Table nette','Les clients d’une table qu’il a nettoyée sont plus contents : +2 % de satisfaction.'],['g2','clock','Entrée accueillante','La file patiente 20 % plus longtemps devant la porte.'],['g3','heart','Comme neuf','+6 % de pourboire aux tables qu’il a nettoyées.']]],
       ['Entretien','#3f7fc4',[['s1','drop','Sol sec','Les flaques disparaissent deux fois plus vite.'],['s2','shield','Entretien suivi','Deux fois moins de pannes.'],['s3','wrench','Dépanneur maison','Répare seul une machine en six secondes.']]]]};
// ordre conseillé (« Choisir pour moi ») : ce qui aide tout de suite, puis ce qui rapporte
const EV_AUTO={chef:['v1','g1','v2','g2','g3','s1','v3','s2','s3'],waiter:['v1','g1','v2','g2','v3','s1','g3','s2','s3'],barman:['g1','v1','s1','v2','g2','g3','s2','v3','s3'],cleaner:['v1','g1','v2','g2','g3','s1','v3','s2','s3']};
const evAll=r=>EVO[r].flatMap(b=>b[2]), evTier=k=>+k[1]-1, evCost=k=>EV_COST[evTier(k)];
const evLv=s=>{ const x=s.ev||0; let l=1; while(l<EV_MAX&&x>=EV_NEED[l]) l++; return l; };
const evSk=s=>((s.sk||(s.sk={}))[s.role]||(s.sk[s.role]=[]));
const evSpent=s=>evSk(s).reduce((t,k)=>t+evCost(k),0), evPts=s=>evLv(s)-1+(s.le||0)-evSpent(s);
// [possible, raison]
function evCan(s,k){ const L=evSk(s), t=evTier(k); if(L.includes(k)) return [0,'Apprise']; if(t&&!L.includes(k[0]+t)) return [0,'Apprends d’abord la compétence du dessus.'];
 if(evLv(s)<EV_TIER[t]) return [0,'Se débloque au niveau '+EV_TIER[t]+'.']; if(evPts(s)<evCost(k)) return [0,evCost(k)>1?'Il faut 2 points.':'Il faut 1 point.']; return [1,'']; }
const evOpen=s=>evAll(s.role).some(x=>evCan(s,x[0])[0]);                        // un point à donner, et de quoi le donner
const evTodo=()=>state.staff.filter(s=>!s.vet&&!s.inv&&evOpen(s)).length;
const evHas=(s,k)=>!!(s&&s.sk&&s.sk[s.role]&&s.sk[s.role].includes(k));
const evUse=(a,r,k)=>!!(a&&a.s&&a.s.role===r&&evHas(a.s,k)), evCrew=(r,k)=>crew.some(a=>evUse(a,r,k));

// ---------- l'expérience ----------
function evGain(a){ const s=a.s; if(!s||warming||cine||(s.ev||0)>=EV_NEED[EV_MAX-1]) return; const b=evLv(s); s.ev=(s.ev||0)+(EV_W[s.role]||1); const n=evLv(s); if(n>b){ floatAt(a.fx,a.fy-.4,'Niveau '+n+' !','#2f9e63'); sparkle(a.fx,a.fy,10,'#ffe08a'); if(s.inv) evAutoOne(s); else if(!s.vet&&mode==='play'){ toast(s.name+' passe au niveau '+n+' : une compétence à choisir dans Équipe.'); try{ badgeUpd(); }catch(e){} } } }
// première fois : l'expérience déjà acquise compte (jusqu'au niveau 5), et chaque chapitre déjà terminé donne sa leçon
function evInit(vieux){ if(state.evo) return ''; state.evo=1; const st=state.story, ch=st&&st.v?st.ch||0:0; state.lec=(state.lec||0)+ch;
 for(const s of state.staff) if(s.ev===undefined) s.ev=Math.min(EV_NEED[4],Math.round((s.xp||0)*(EV_W[s.role]||1)));
 return vieux?`<div class="row"><div class="emo">🎓</div><div class="info"><div class="t">Ton équipe évolue</div><div class="sub">Dix niveaux et neuf compétences par métier : ouvre Équipe pour choisir. Chaque chapitre de l’histoire donne une leçon d’Odette, un point à offrir à l’employé de ton choix.${ch?'<br>Tes chapitres déjà terminés comptent : <b>'+ch+' leçon'+(ch>1?'s':'')+'</b>.':''}</div></div></div>`:''; }
function evLesson(){ state.lec=(state.lec||0)+1; }
function evBack(s){ if(s&&s.le){ state.lec=(state.lec||0)+s.le; s.le=0; } }
{ const f=teamGo; teamGo=function(s){ evBack(s); return f.apply(this,arguments); }; }
{ const f=ACT.fire; ACT.fire=function(id){ const s=state.staff.find(x=>x.id==id), n=state.staff.length; const r=f.apply(this,arguments); if(s&&state.staff.length<n) evBack(s); return r; }; }

// ---------- les effets dans le service ----------
const evWalk=a=>(evUse(a,'waiter','v1')||evUse(a,'barman','v2')||evUse(a,'cleaner','v1')?1.1:1)*pkPas(a);
const evCook=(a,k)=>(k==='prep'?(evUse(a,'chef','v1')?.85:1):(evUse(a,'chef','v2')?.85:1))/(evUse(a,'chef','v3')&&orders.filter(o=>o.st==='wait'&&!o.cancel).length>=3?1.3:1)*pkHop(a);
const evMix=a=>(evUse(a,'barman','v1')?.8:1)/(evUse(a,'barman','v3')&&drinkOrders.filter(d=>d.st==='wait'&&!d.cancel).length>=2?1.3:1);
const evTab=a=>evUse(a,'waiter','v2')?.7:1, evWipe=a=>(evUse(a,'cleaner','v2')?.65:1)*pkPropre(a);
const evFood=()=>.015*Math.min(3,state.staff.filter(s=>s.role==='chef'&&evHas(s,'s2')).length);
const evQueue=()=>(evCrew('cleaner','g2')?.8:1)*pkCalm(), evSpill=()=>evCrew('cleaner','s1')?15:crew.some(a=>a.s.role==='cleaner')?30:90;
const evChef=c=>c&&c.order?c.order.chef:null, evBar=c=>c&&c.drink&&c.drink.st==='served'?c.drink.by:null;
function evSat(c){ return (evUse(evChef(c),'chef','g1')?2:0)+(evHas(c.evS,'s1')&&c.evS.role==='waiter'?2:0)+(evUse(evBar(c),'barman','g2')?2:0)+(evHas(c.evC,'g1')&&c.evC.role==='cleaner'?2:0); }
const evTbl=(c,k)=>!!(c&&c.evW&&c.evW.role==='waiter'&&evHas(c.evW,k));       // le serveur qui a pris sa commande
function evTip(c){ return 1+(evUse(evChef(c),'chef','g2')?.05:0)+(evTbl(c,'g3')?.08:0)+(evUse(evBar(c),'barman','s2')?.06:0)+(evHas(c.evC,'g3')&&c.evC.role==='cleaner'?.06:0); }
// plat signature et tournée signature : un pourboire en plus, compté à la fin du repas
function evBonus(c,d){ let b=0; const a=evChef(c); if(d&&evUse(a,'chef','g3')){ a.s.sg=(a.s.sg||0)+1; if(a.s.sg>=10){ a.s.sg=0; b+=Math.round(dishPrice(d)*.5); floatAt(c.fx,c.fy-.9,'Plat signature !','#c9486b'); } }
 const m=evBar(c); if(evUse(m,'barman','g3')){ m.s.sd=(m.s.sd||0)+1; if(m.s.sd>=5){ m.s.sd=0; b+=drinkPay(c)*2; floatAt(c.fx,c.fy-.9,'Tournée signature !','#c9486b'); } } return b; }
{ const f=drinkPay; drinkPay=function(c){ const v=f(c); return v&&evUse(evBar(c),'barman','g1')?Math.max(v+1,Math.round(v*1.2)):v; }; }
{ const f=placeOrder; placeOrder=function(c){ c.evW=c.orderBy&&c.orderBy.s||null; return f(c); }; }
{ const f=drinkWork; drinkWork=function(a,j,dt){ if(j&&j.d&&a.s.role==='barman') j.d.by=a; return f(a,j,dt); }; }
{ const f=serveDrink; serveDrink=function(d){ f(d); if(evUse(d.by,'barman','s1')) d.c.pat=Math.min(100,(d.c.pat||0)+18); }; }
const evNet=new Map();                                                           // table → l'agent qui l'a nettoyée en dernier
{ const f=sitDown; sitDown=function(c){ const r=f.apply(this,arguments); c.evW=null; c.evC=c.table&&!c.dirtyStart?evNet.get(c.table.id)||null:null; return r; }; }
{ const f=svcWork; svcWork=function(a,j,dt){ const g=j.svc==='greet'&&j.s==='go'?j:null; f(a,j,dt); if(g&&j.s==='hello') for(const m of j.ms) m.evS=a.s; }; }
{ const f=cleanWork; cleanWork=function(a,j,dt){ const w=j.s==='wipe'; f(a,j,dt); if(!w||j.s==='wipe') return; if(a.s.role!=='cleaner'){ evNet.delete(j.t.id); return; } evNet.set(j.t.id,a.s);
  if(evHas(a.s,'v3')){ let b=null, bd=3.6; for(const [id,n] of dirty){ if(n<=0||cleaning.has(id)) continue; const t=state.furn.find(x=>x.id===id); if(!t||tableOccupied(t)) continue; const d=Math.hypot(t.x-j.t.x,t.y-j.t.y); if(d<bd){ bd=d; b=t; } }
   if(b){ j.n=(j.n||1)+(dirty.get(b.id)||1); dirty.delete(b.id); freeSince.delete(b.id); evNet.set(b.id,a.s); sparkle(b.x,b.y,5,'#bfe9ff'); } } }; }
// double plateau : au passe, le serveur prend aussi un second plat prêt, et enchaîne sur l'autre client
{ const f=waiterAI; waiterAI=function(a,dt){ const j=a.job, s=j&&j.s; f(a,dt);
  if(j&&s==='pick'&&a.job===j&&j.s==='serve'&&!a.tray&&(evHas(a.s,'v3')||a.s.pk==='dorian')){ const o=orders.find(o=>o!==j.o&&o.st==='ready'&&!o.waiter&&!o.cancel&&o.at===j.o.at&&o.c&&o.c.st==='wait'); if(o){ o.waiter=a; o.st='carried'; a.tray=o; } }
  if(!a.job&&a.tray){ const o=a.tray; a.tray=null; if(!o.cancel&&o.st==='carried'&&o.waiter===a&&o.c&&!o.c.dead&&o.c.st==='wait'){ a.job={o,s:'serve'}; a.path=toSeat(a,o.c); a.carry=DISHM[o.dish].e; } } }; }
function evTrayBack(a){ const o=a&&a.tray; if(!o) return; a.tray=null; if(!o.cancel&&o.st==='carried'&&o.waiter===a){ o.st=o.at&&state.furn.includes(o.at)?'ready':'wait'; o.waiter=null; if(o.st==='wait') o.chef=null; } }
{ const f=ACT.role; ACT.role=function(id){ evTrayBack(crew.find(c=>c.s.id==id)); return f.apply(this,arguments); }; }
// ---------- les imprévus : plus rares, ou réglés par l'équipe ----------
{ const f=incFireCand; incFireCand=function(){ return f().filter(a=>!evHas(a.s,'s1')||Math.random()<.5); }; }
{ const f=incBrokeCand; incBrokeCand=function(){ return evCrew('cleaner','s2')&&Math.random()<.5?[]:f(); }; }
{ const f=incDashCand; incDashCand=function(){ return f().filter(c=>!evTbl(c,'s2')); }; }
// Réglé sans le joueur : pas d'énergie gagnée ni de succès (toucher la bulle reste mieux), mais pas de casse non plus.
function evAuto(I,rt){ let w=null, T=3; if(I.k==='fire'){ if(I.a&&evUse(I.a,'chef','s3')) w=I.a.s; } else if(I.k==='complain'){ if(evTbl(I.c,'s3')) w=I.c.evW; }
 else if(I.k==='broke'){ T=6; const a=crew.find(a=>evUse(a,'cleaner','s3')||(evUse(a,'barman','s3')&&['fridge','bar'].includes(kindOf(I.f)))); if(a) w=a.s; }
 if(!w) return false; I.evT=(I.evT||0)+rt; if(I.evT<T) return false;
 I.done=true; I.won=true; incFinish(I); const [x,y]=incCell(I); if(I.k==='complain'){ const c=I.c; c.pat=Math.max(c.pat,80); c.mood='happy'; c.say='Merci, c’est gentil'; c.sayT=1.6; } floatAt(x,y,'Réglé par '+w.name,'#2f9e63'); sparkle(x,y,6); return true; }

// L'équipe est refaite chaque soir (repos, départs) : ce que chacun tenait est rendu. Avant, un poste en cours d'usage à ce moment-là
// (four, évier, bar) restait « occupé » pour toujours, et la cuisine finissait par ne plus rien pouvoir cuire.
function evFree(a){ evTrayBack(a); const j=a.job; if(!j) return; if(j.st){ stoveBusy.delete(j.st.id); barBusy.delete(j.st.id); }
 if(j.o&&!j.o.cancel&&j.o.st!=='served'&&j.o.st!=='eat'){ const o=j.o; if((o.st==='ready'||o.st==='carried')&&o.at&&state.furn.includes(o.at)){ o.st='ready'; o.waiter=null; } else { o.st='wait'; o.chef=o.waiter=o.at=null; } }
 if(j.d&&!j.d.cancel&&j.d.st!=='served'){ j.d.st='wait'; j.d.w=j.d.at=null; }
 for(const t of [j.t,j.table,j.t2]) if(t){ if(t.tg===a) t.tg=null; else cleaning.delete(t.id); }
 for(const c of custs) for(const k of ['hostBy','orderBy','billBy']) if(c[k]===a) c[k]=null; a.job=null; a.carry=null; }
{ const f=buildCrew; buildCrew=function(){ for(const a of crew) try{ evFree(a); }catch(e){ console.warn(e); } return f.apply(this,arguments); }; }

// ---------- la fenêtre ----------
const evWho=()=>state.staff.find(s=>s.id==ui.ev)||state.staff[0];
const evPlu=(n,a)=>n+' '+a+(n>1?'s':'');
function evTop(){ const n=evTodo(), l=state.lec||0; let h='';
 if(n) h+=`<p class="center evoAll"><button class="b green" data-a="evauto" data-v="*">Choisir pour moi (${evPlu(n,'employé')})</button></p>`;
 if(l) h+=`<div class="evoL">${evIc('star')}<div><b>${l>1?l+' leçons d’Odette à offrir':'Une leçon d’Odette à offrir'}</b><span>Ouvre un employé et offre-lui un point de compétence.</span></div></div>`;
 return h; }
function evBtn(s){ if(s.vet) return ''; const p=evPts(s), o=evOpen(s); return `<button class="b sm ${o?'green':'alt'} evoB" data-a="evo" data-v="${s.id}">Compétences${o?' · '+evPlu(p,'point'):''}</button>`; }
PICON.evo=['star','#ffd98a','#e5a03d','#a8691a'];
PANELS.evo=function(){ const s=evWho(), R=ROLES[s.role], L=evLv(s), P=evPts(s), l=state.lec||0, le=s.le||0, mx=L>=EV_MAX, a=EV_NEED[L-1], b=EV_NEED[L]||a, A=evAll(s.role);
 let k=ui.es; if(!A.some(x=>x[0]===k)||ui.esW!==s.id){ const o=EV_AUTO[s.role]; k=o.find(q=>evCan(s,q)[0])||o.find(q=>!evSk(s).includes(q))||o[0]; ui.es=k; ui.esW=s.id; }
 const S0=A.find(x=>x[0]===k), C=evCan(s,k), own=evSk(s).includes(k), br=EVO[s.role].find(x=>x[2].includes(S0));
 let h=`<p class="ergoR"><button class="b alt sm" data-a="evback">Toute l’équipe</button></p>
 <div class="evoH"><div class="tmF"><img src="${staffImg(s)}" alt=""></div><div class="info"><div class="t">${s.name} · ${pkMet(s)}</div><div class="sub">${mx?'Niveau 10 sur 10 : au sommet de son métier':'Niveau '+L+' sur 10'}</div><span class="bar"><i style="width:${mx?100:Math.round(100*((s.ev||0)-a)/(b-a))}%"></i></span></div><div class="evoP ${P?'on':''}"><b>${P}</b><span>${P>1?'points':'point'}</span></div></div>`;
 h+=`<div class="evoD" style="--c:${br[1]}"><i>${evIc(S0[1])}</i><div><b>${S0[2]}</b><p>${S0[3]}</p>${own||C[0]?'':`<em>${C[1]}</em>`}</div>${own?'<span class="evoK">Apprise</span>':`<button class="b sm green" data-a="evlearn" data-v="${k}" ${C[0]?'':'disabled'}>Apprendre · ${evCost(k)>1?'2 points':'1 point'}</button>`}</div>`;
 h+='<div class="evoG">'+EVO[s.role].map(([n,c,Q])=>`<div class="evoC" style="--c:${c}"><h4>${n}</h4>${Q.map(q=>{ const o=evSk(s).includes(q[0]), y=evCan(s,q[0])[0]; return `<button class="evoN ${o?'ok':y?'can':'no'} ${q[0]===k?'sel':''}" data-a="evsel" data-v="${q[0]}" aria-pressed="${q[0]===k}"><i>${evIc(q[1])}</i><span>${q[2]}</span></button>`; }).join('')}</div>`).join('')+'</div>';
 if(l||le) h+=`<div class="evoL">${evIc('star')}<div><b>Leçons d’Odette : ${le} sur ${EV_LEC} pour ${s.name}</b><span>${l?(l>1?'Tu en as '+l+' à offrir.':'Tu en as une à offrir.'):'Termine un chapitre de l’histoire pour en gagner une.'}</span></div>${l&&le<EV_LEC?'<button class="b sm" data-a="evgive">Offrir</button>':''}</div>`;
 else h+='<p class="sub">Chaque chapitre terminé de l’histoire donne une leçon d’Odette : un point de plus, à offrir à qui tu veux.</p>';
 const sp=evSpent(s), co=evReset(s); if(sp) h+=`<p class="center"><button class="b sm alt" data-a="evreset" ${state.coins<co?'disabled':''}>Reprendre les points · ${co} pièces</button></p>`;
 return {title:'Compétences',html:h}; };
const evReset=s=>30*evSpent(s);
ACT.evo=v=>{ ui.ev=v; ui.es=null; openPanel('evo'); };
ACT.evback=()=>{ openPanel('staff'); };
ACT.evsel=v=>{ ui.es=v; sfx('pop'); };
function evLearn(s,k){ if(!evCan(s,k)[0]) return false; evSk(s).push(k); const a=crew.find(c=>c.s===s); if(a) sparkle(a.fx,a.fy,12,'#ffe08a'); return true; }
ACT.evlearn=k=>{ const s=evWho(); if(!evLearn(s,k)) return; sfx('level'); vib(20); toast(s.name+' apprend : '+evAll(s.role).find(x=>x[0]===k)[2]); ui.es=null; ui.esW=0; save(); badgeUpd(); };
ACT.evgive=()=>{ const s=evWho(); if(!(state.lec>0)||(s.le||0)>=EV_LEC||s.vet) return; state.lec--; s.le=(s.le||0)+1; sfx('level'); toast('Leçon offerte à '+s.name+' : un point de plus.'); ui.esW=0; save(); badgeUpd(); };
ACT.evreset=()=>{ const s=evWho(), c=evReset(s); if(!evSpent(s)||state.coins<c) return; state.coins-=c; s.sk[s.role]=[]; sfx('coin'); toast(s.name+' a repris ses points.'); ui.esW=0; save(); badgeUpd(); };
// au mieux, dans l'ordre conseillé ; les leçons, elles, restent au choix du joueur
function evAutoOne(s){ let n=0, g=0; while(g++<12){ const k=EV_AUTO[s.role].find(q=>evCan(s,q)[0]); if(!k||!evLearn(s,k)) break; n++; } return n; }
ACT.evauto=v=>{ let n=0; for(const s of state.staff) if(!s.vet&&(v==='*'||s.id==v)) n+=evAutoOne(s); if(!n) return; sfx('level'); toast(n>1?n+' compétences apprises.':'Une compétence apprise.'); save(); badgeUpd(); };
{ const f=todo; todo=function(){ const T=f.apply(this,arguments); try{ T.staff+=evTodo(); }catch(e){} return T; }; }
