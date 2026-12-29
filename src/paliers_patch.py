# Une récompense par niveau, de 15 à 30 (v0.99.78) : les points d'accroche de src/paliers.js.
# -- l'expérience demandée : inchangée jusqu'au niveau 14, puis nettement plus légère (6 000 au niveau 14, 150 de plus par niveau ;
#    du niveau 14 au niveau 30 : 114 000 au lieu de 325 000 environ)
RX("const xpNeed=l=>Math.round(150*Math.pow(l,1.6)/10)*10;","const xpNeed=l=>l<14?Math.round(150*Math.pow(l,1.6)/10)*10:6000+150*(l-14);")
# -- la fenêtre de passage de niveau : la récompense, puis la suivante. Le menu et l'équipe sont au complet au niveau 12 : on ne promet plus de place après
RX(" DISH.filter(d=>d.u===L).forEach(d=>un.push("," DISH.filter(d=>d.u===L&&!palDe(L)).forEach(d=>un.push(")
RX("if(L%3===0&&menuSlots()<=6) un.push(","if(L%3===0&&L<=12) un.push(")
RX("if(L%2===0) un.push('👥 Une place de plus","if(L%2===0&&L<=12) un.push('👥 Une place de plus")
RX("<b>Bravo, tu passes au niveau ${L} !</b></p>`+(un.length?","<b>Bravo, tu passes au niveau ${L} !</b></p>`+palHtml(L)+(un.length?")
RX(""".join(''):'')+`<p class="center"><button class="b" data-a="close">Super !</button></p>`}));""",""".join(''):'')+`<p class="center">${palBtn(L)}</p>`}));""")
# -- au chargement
RX(" { const h=pkInit(loaded); if(h) NEWS.push(h); }\n"," { const h=pkInit(loaded); if(h) NEWS.push(h); }\n { const h=palInit(loaded); if(h) NEWS.push(h); }\n")
# -- une déco de niveau encore fermée le dit
RX("toast('Déco exclusive : elle se débloque au rang « '+ACH_RK[WOBJ[d.wo].ach][0]+' ». Va voir tes succès !')","toast(achLockMsg(WOBJ[d.wo]))")
RX("${W.ach||W.noel?' excl':''}","${W.ach||W.noel||W.lv?' excl':''}")
RX(":W.ach?'Exclusif':",":W.ach||W.lv?'Exclusif':")
