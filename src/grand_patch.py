# v0.99.72 : une salle plus grande, et des meubles qui se posent là où l'on voit de la place (demande de Sally, 29 décembre :
# « visuellement je vois de l'espace mais j'arrive pas à mettre des chaises ou tables » ; « je veux que le resto paraît plus grand »).

# ---------- les tailles : on commence à 11×11 (au lieu de 9×9) et on finit à 16×16 (au lieu de 14×14) ----------
# Les paliers (niveaux 3, 5, 8, 12) et leurs prix ne changent pas. Au niveau 3, le 9×9 ne servait à rien : on y était déjà.
RX("const EXP=[{s:8,u:1,p:0},{s:9,u:3,p:1000},{s:10,u:5,p:3500},{s:12,u:8,p:11000},{s:14,u:12,p:30000}];",
   "const EXP=[{s:11,u:1,p:0},{s:12,u:3,p:1000},{s:13,u:5,p:3500},{s:14,u:8,p:11000},{s:16,u:12,p:30000}];\n"
   "// l'ancienne taille d'une partie déjà commencée, et celle du même palier aujourd'hui\n"
   "const AGR={8:11,9:11,10:13,12:14,14:16};\n"
   "// la déco se compte par case : chaque palier garde son ancienne surface, pour que personne ne perde d'étoiles en s'agrandissant\n"
   "const DECO_AIRE={11:81,12:90,13:100,14:144,16:196};")
RX("Math.round((45+S*S*.25)*DAYK)","Math.round((45+(DECO_AIRE[S]||S*S)*.25)*DAYK)")      # la facture non plus ne monte pas
RX("level:1,size:9,","level:1,size:11,")
RX("const kitDefW=s=>s>=12?6:s>=10?5:4;","const kitDefW=s=>s>=14?6:s>=13?5:4;")
RX("decor/(S*S)*4","decor/(DECO_AIRE[S]||S*S)*4")
RX(" setSize(); installKitchen(); state.kit=1;"," state.gr72=1; setSize(); installKitchen(); state.kit=1;")
RX("'Plus de place pour des tables et de la déco'","(e.s*e.s-S*S)+' cases de plus pour tes tables et ta déco'")

# Une partie déjà commencée passe à la taille de son palier. Rien ne bouge dans la salle : les cases en plus arrivent à droite et devant.
RX(" if(loaded&&state.size<9){ state.size=9; state.grew=1; }"," if(loaded&&state.size<9) state.size=9;")
RX(" if(!state.kit){ const r=installKitchen();"," const agr=grandir();\n if(!state.kit){ const r=installKitchen();")
RX(" const NEWS=[];\n"," const NEWS=[];\n if(agr) NEWS.push(`<div class=\"row\"><div class=\"emo\">📐</div><div class=\"info\"><div class=\"t\">Ta salle s’agrandit</div><div class=\"sub\">C’est offert : elle passe de ${agr}×${agr} à ${S}×${S} cases. Tes meubles n’ont pas bougé, la place en plus est à droite et devant.</div></div></div>`);\n")
RX("function boot(){","""function grandir(){
 if(state.gr72) return ''; state.gr72=1; const s=AGR[state.size]; if(!s) return '';
 const s0=state.size, oR=Object.assign({},KR); state.size=s; setSize(); kitchenResized(oR); fixZones(); return s0;
}
function boot(){""")

# ---------- où peut-on poser ? les mêmes chemins que l'équipe et les clients ----------
# Depuis la v0.99.35, le personnel longe tous les meubles et les clients se faufilent en biais ; la vérification, elle, ne
# connaissait que les cases vides et refusait des places où tout le monde passait. Elle demande maintenant leur vrai chemin.
RX("function layoutIssues(){","""function vraiChemin(f,client){ if(blocked(DX,S-1)) return false;
 return !!(client?bfs(DX,S-1,(x,y)=>x===f.x&&y===f.y,true,'d'):bfs(DX,S-1,(x,y)=>inRest(x,y)&&!inKitchen(x,y)&&!blocked(x,y)&&Math.max(Math.abs(x-f.x),Math.abs(y-f.y))<=(kindOf(f)==='table'?2:1),false,'s')); }      // (une table entourée se sert à deux cases, comme dans pathToFurn)
function layoutIssues(){""")
RX("else if((k==='counter'||k==='dish')&&!near(f,seen,true)) I.set(id,'pass');","else if((k==='counter'||k==='dish')&&!near(f,seen,true)&&!vraiChemin(f)) I.set(id,'pass');")
RX("else if((k==='chair'||k==='wbench')&&!near(f,seen,false)) I.set(id,'seat');","else if((k==='chair'||k==='wbench')&&!near(f,seen,false)&&!vraiChemin(f,true)) I.set(id,'seat');")
RX("else if(k==='table'&&!near(f,seen,true)) I.set(id,'table');","else if(k==='table'&&!near(f,seen,true)&&!vraiChemin(f)) I.set(id,'table');")
RX("else if((k==='fridge'||k==='bar'||k==='bin')&&!near(f,seen,true)) I.set(id,'service');\n }\n return I;","else if((k==='fridge'||k==='bar'||k==='bin')&&!near(f,seen,true)&&!vraiChemin(f)) I.set(id,'service');\n }\n return I;")

# Les cases que la vérification refusera, connues avant de toucher : une case collée au passe-plat, ou dans la cuisine.
RX("function placeCheck(x,y,mover,type){","""function caseRefusee(x,y,mover,type){
 if(!inKitchen(x,y)&&!state.furn.some(f=>(kindOf(f)==='counter'||kindOf(f)==='dish')&&Math.abs(f.x-x)<=1&&Math.abs(f.y-y)<=1)) return false;
 const v0=occVer, before=layoutIssues(), f=mover||{id:-1,t:type,x,y}, ox=f.x, oy=f.y; if(mover){ f.x=x; f.y=y; } else state.furn.push(f);
 rebuildOcc(); const bad=newIssue(before); if(mover){ f.x=ox; f.y=oy; } else state.furn.pop();
 rebuildOcc(); occVer=v0; oxC=null; return !!bad;
}
// le doigt tombe à côté : la case libre la plus proche, si elle est à moins d'une demi-case (une chaise préfère celle qui touche une table)
function caseProche(px,py,mover,type){
 const cx=Math.floor(px), cy=Math.floor(py), libre=(x,y)=>canPlace(x,y,mover,type)&&!caseRefusee(x,y,mover,type); if(libre(cx,cy)) return null;
 let best=null, bd=.42; const ch=FURN[type].kind==='chair';
 for(const [dx,dy] of D8){ const x=cx+dx, y=cy+dy, d=Math.hypot(Math.max(x-px,0,px-x-1),Math.max(y-py,0,py-y-1)); if(d>.42||!libre(x,y)) continue;
  const v=d-(ch&&D4.some(([a,b])=>{ const t=fAt(x+a,y+b); return t&&kindOf(t)==='table'; })?.2:0); if(v<bd){ bd=v; best=[x,y]; } }
 return best;
}
function placeCheck(x,y,mover,type){""")
RX(" if(!canPlace(x,y,mover,type||mover.t)) return 'Case occupée ou hors du restaurant.';"," if(isDoorC(x,y)) return 'Garde cette case libre : c’est le passage de la porte.';\n if(!canPlace(x,y,mover,type||mover.t)) return 'Case occupée ou hors du restaurant.';")
RX("placing?'Touche une case pour le poser.'","placing?'Touche une case verte. En rouge, c’est déjà pris.'")

# ---------- le jardin dehors, à gauche du resto (src/jardin.js) : l'annonce pour ceux qui ont déjà une partie ----------
RX(" const NEWS=[];\n"," const NEWS=[];\n if(!state.jd72){ state.jd72=1; if(loaded) NEWS.push(`<div class=\"row\"><div class=\"emo\">🌱</div><div class=\"info\"><div class=\"t\">Le jardin est dehors, à gauche</div><div class=\"sub\">Tes plantes y sont déjà. Touche une parcelle pour planter ou récolter, sans passer par un menu.</div></div></div>`); }\n")
