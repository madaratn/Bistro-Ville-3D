# L'évolution de l'équipe (v0.99.47) : les points d'accroche de src/evolution.js dans le service, la fenêtre Équipe et l'histoire.
def RX(a,b,n=1):
    global js
    c=js.count(a); assert c==n,('evo_patch',a[:80],c); js=js.replace(a,b)
# l'expérience (la vitesse gagnée sur le tas garde son propre compteur, sans annonce)
RX("function gainStaff(a){ const b=staffLv(a.s); a.s.xp++; if(staffLv(a.s)>b){ floatAt(a.fx,a.fy,'⬆️ '+a.s.name,'#2f9e63'); }","function gainStaff(a){ a.s.xp++; evGain(a);")
# le service
RX("a.moving=false; a.speed=(a.s.role==='waiter'?1.5:1.25)*staffMul(a);","a.moving=false; a.speed=(a.s.role==='waiter'?1.5:1.25)*staffMul(a)*evWalk(a);")
RX("o.steps[o.si].t/sp/staffMul(a)*(1-.05*mastS(o.dish))","o.steps[o.si].t/sp/staffMul(a)*(1-.05*mastS(o.dish))*evCook(a,o.steps[o.si].k)")
RX("j.T=j.t=(DRINKM[d.k].t||4)/(FURN[j.st.t].speed||1)/staffMul(a);","j.T=j.t=(DRINKM[d.k].t||4)/(FURN[j.st.t].speed||1)/staffMul(a)*evMix(a);")
RX(":.9+.3*j.cs.length)/Math.sqrt(staffMul(a));",":.9+.3*j.cs.length)/Math.sqrt(staffMul(a))*evTab(a);")
RX("j.tt=2.2/Math.sqrt(staffMul(a));","j.tt=2.2/Math.sqrt(staffMul(a))*evWipe(a);")
RX("(!c.only&&Math.random()>.6)","(!c.only&&Math.random()>(evTbl(c,'g2')?.75:.6))")
RX("case 'wait': c.pat-=dt*patRate();","case 'wait': c.pat-=dt*patRate()*(evTbl(c,'g1')?.87:1);")
RX("*incPatMul()*(c.mepQ&&!isOpen()?mepQPat():1);","*incPatMul()*evQueue()*(c.mepQ&&!isOpen()?mepQPat():1);")
RX("+(drinkPay(c)?6:0); sat=clamp(sat,0,100);\n const tip=sat>70?Math.round(price*(sat-70)/100*projTip()*souvTip()*elMul()*axTip()):0;",
   "+(drinkPay(c)?6:0)+evSat(c); sat=clamp(sat,0,100);\n const tip=(sat>70?Math.round(price*(sat-70)/100*projTip()*souvTip()*elMul()*axTip()*evTip(c)):0)+(warming?0:evBonus(c,d));")
RX("Math.max(.18,FOOD_COST-.01*[","Math.max(.18,FOOD_COST-evFood()-.01*[")
RX("· tes voisins du marché te font un prix","· bons prix au marché et cuisiniers économes")
# la fenêtre Équipe
RX("payés chaque soir.</p>`;\n  html+=state.staff.map(s=>{ const R=ROLES[s.role], L=staffLv(s), T=tierOf(s);","payés chaque soir.</p>`+evTop();\n  html+=state.staff.map(s=>{ const R=ROLES[s.role], L=evLv(s), T=tierOf(s);")
RX("</span> niveau ${L}/5 · ","</span> niveau ${L}/10 · ")
RX("Le retenir · prime de ${keepCost(s)}</button>`:''}</div>","Le retenir · prime de ${keepCost(s)}</button>`:''}${evBtn(s)}</div>")
RX("Un employé gagne de l’expérience en travaillant : il va plus vite, et demande ${Math.round(10*DAYK)} pièces de plus par niveau.","Un employé gagne de l’expérience en travaillant : il va plus vite, son salaire monte un peu, et chaque niveau donne un point de compétence.")
# l'histoire : une leçon d'Odette par chapitre terminé
RX("  const rw=storyReward(ch); earn(rw); addXP(20+ch*4);","  const rw=storyReward(ch); earn(rw); evLesson(); addXP(20+ch*4);")
RX("(total +${2*(ch+1)} %)${C.item?' · '+FURN[C.item].n+' dans ta réserve':''}</p>","(total +${2*(ch+1)} %)${C.item?' · '+FURN[C.item].n+' dans ta réserve':''}</p><div class=\"evoL\">${evIc('star')}<div><b>Une leçon d’Odette</b><span>Un point de compétence à offrir à l’employé de ton choix, dans Équipe.</span></div></div>")
RX("<span>Un souvenir du quartier pour le vaisselier d’Odette : <u>+2 % de pourboires</u></span>","<span>Une leçon d’Odette : <u>un point de compétence pour l’employé de ton choix</u></span><span>Un souvenir du quartier pour le vaisselier d’Odette : <u>+2 % de pourboires</u></span>")
RX(" if(!state.dj33){ state.dj33=1;"," { const h=evInit(loaded); if(h) NEWS.push(h); }\n if(!state.dj33){ state.dj33=1;")
# un employé très expérimenté se paie un peu plus (au-delà du niveau 5)
RX("const wageOf=s=>Math.round((tierOf(s).wage+10*(staffLv(s)-1))*","const wageOf=s=>Math.round((tierOf(s).wage+10*(staffLv(s)-1)+12*Math.max(0,evLv(s)-5))*")
