# v0.99.78 : enlever un tapis d'un toucher, et un sol choisi qui couvre vraiment toute la salle (demande de Sally, 29 décembre :
# « j'ai mis des tapis, j'arrive pas à les enlever » ; « quand je choisis un sol, ça prend partout même si j'ai mis des carreaux avant »).
# Les tapis eux-mêmes sont dans src/deco3_tapis.js.

# ---------- toucher un tapis le choisit, dans tous les onglets ; un meuble posé dessus passe avant ----------
RX(" sel=null; ghost=null; editUI();\n}\nlet wantEdit=false;"," sel=null; ghost=null; rugTouche(x,y); editUI();\n}\nlet wantEdit=false;")
RX("function editUI(){ {","function editUI(){ if(sel||placing||wslot||etab==='zone'||rugSel) rugPick=null; {")
RX(" if(sel){ const F=FURN[sel.t], k=kindOf(sel);\n"," if(rugCur()) return rugSelHTML();\n if(sel){ const F=FURN[sel.t], k=kindOf(sel);\n")
RX("$('#ehint').textContent=sel?","$('#ehint').textContent=sel||rugCur()?")
RX("Choisis un tapis. Toucher un tapis posé le fait tourner.","Choisis un tapis, ou touche celui à enlever.")
RX("  else if(a==='desel'){ sel=null;","  else if(a==='rrot'){ if(rugCur()) rugTourner(rugPick); }\n  else if(a==='rrem'){ if(rugCur()) rugEnlever(rugPick); }\n  else if(a==='desel'){ rugPick=null; sel=null;")
RX(" rugMode=false; rugSel=null;\n"," rugMode=false; rugSel=null; rugPick=null;\n")

# ---------- « Toute la salle » : les carreaux posés un par un laissent la place (« Annuler » les remet) ----------
RX(" if(state[key]===i) return;\n"," const un=kind==='f'&&Object.keys(state.tiles||{}).length>0, net=()=>{ if(un){ state.tiles={}; state.tv=(state.tv||0)+1; } };\n if(state[key]===i){ if(un){ pushUndo(); net(); sfx('pop'); } return; }\n")
RX("if(own.includes(i)){ pushUndo(); state[key]=i; sfx('pop'); }","if(own.includes(i)){ pushUndo(); net(); state[key]=i; sfx('pop'); }")
RX("pushUndo(); state.coins-=it.p; (kind==='f'","pushUndo(); net(); state.coins-=it.p; (kind==='f'")
RX("state.ownF.push(i); state.floor=i; sfx('coin'); },","state.ownF.push(i); state.floor=i; state.tiles={}; state.tv=(state.tv||0)+1; sfx('coin'); },")
RX("useF:i=>{state.floor=+i;}","useF:i=>{state.floor=+i; state.tiles={}; state.tv=(state.tv||0)+1;}")

# ---------- l'annonce, pour ceux qui ont déjà une partie ----------
RX(" { const h=holdInit(loaded); if(h) NEWS.push(h); }\n"," { const h=holdInit(loaded); if(h) NEWS.push(h); }\n if(!state.tp76){ state.tp76=1; if(loaded) NEWS.push('<div class=\"row\"><div class=\"emo\">🧹</div><div class=\"info\"><div class=\"t\">Tapis et sols plus simples</div><div class=\"sub\">En déco, touche un tapis pour le déplacer ou l’enlever. Et un sol choisi couvre toute la salle, même les carreaux posés un par un.</div></div></div>'); }\n")
