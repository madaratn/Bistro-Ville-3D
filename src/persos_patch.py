# Les personnages à collectionner (v0.99.51) : les points d'accroche de src/persos.js dans l'équipe, les comptes et le service.
# -- leur rythme et leur salaire ; un invité d'un jour ne coûte rien
RX("const tierOf=s=>TIERS[s.q===undefined?1:s.q];","const tierOf=s=>pkDe(s)?pkTier(s):TIERS[s.q===undefined?1:s.q];")
RX("const wageOf=s=>Math.round((tierOf(s).wage","const wageOf=s=>s.inv?0:Math.round((tierOf(s).wage")
# -- la place d'honneur : le premier personnage (et un invité) ne prend la place de personne
RX("const maxStaff=()=>Math.min(9,3+Math.floor(state.level/2));","const maxStaff=()=>Math.min(9,3+Math.floor(state.level/2))+pkPlace();")
# -- un personnage ne démissionne pas et ne demande pas d'entretien
RX("perHead=d.served/Math.max(1,state.staff.length), list=state.staff.slice();","perHead=d.served/Math.max(1,state.staff.length), list=state.staff.filter(s=>!pkDe(s));")
# -- la fenêtre Équipe : le bandeau de la collection, et une ligne à eux
RX("payés chaque soir.</p>`+evTop();\n  html+=state.staff.map(s=>{ const R=ROLES[s.role]","payés chaque soir.</p>`+evTop()+pkTop();\n  html+=state.staff.slice().sort((a,b)=>(pkDe(b)?1:0)-(pkDe(a)?1:0)).map(s=>{ if(pkDe(s)) return pkRow(s); const R=ROLES[s.role]")
# -- la fin du repas : la part de Dorian dans le pourboire
RX("+(warming?0:evBonus(c,d));","+(warming?0:evBonus(c,d)); if(!warming) pkPourb(c,tip);")
# -- au chargement : les invités d'hier sont partis, et les anciennes parties apprennent la nouvelle
RX(" { const h=evInit(loaded); if(h) NEWS.push(h); }\n"," { const h=evInit(loaded); if(h) NEWS.push(h); }\n { const h=pkInit(loaded); if(h) NEWS.push(h); }\n")
# -- le passage au niveau 3, puis 5 : la collection s'ouvre
RX(" if(L===2) un.push('🧹 Agents d\\'entretien');"," if(L===2) un.push('🧹 Agents d\\'entretien'); un.push(...pkNiveau(L));")
