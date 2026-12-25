# v0.99.30 : rien ne bloque le personnel.
# Il contourne toujours un obstacle quand le détour est court. Sinon, il passe quand même : il longe le meuble au plus près
# (un quart de case lui suffit), de profil, plateau levé, un peu plus lentement ; un gros meuble de cuisine sans aucune place
# à côté, il l'enjambe. Les clients, eux, gardent leurs règles (ils se faufilent seulement entre tables, chaises et plantes).

# -- le passage : décalage dans la case de l'obstacle, et sa façon de passer (2 = le longer, 3 = l'enjamber)
RX("function bfs(sx,sy,isGoal,goalPass,zone){",
   """function passOff(cx,cy,nx,ny,kz){
 const f=fAt(nx,ny); if(!f||f===DUMMYF||!inRest(nx,ny)) return null;   // DUMMYF : la place d'une personne arrêtée (bfsAvoid), pas un meuble
 const dx=nx-cx, dy=ny-cy; if(dx&&dy) return null;                       // on n'entre dans un obstacle que tout droit
 const hard=HARD_K.includes(kindOf(f));
 // de quel côté longer : 3 = case libre, 2 = petit meuble, 1 = mur, autre zone ou gros meuble
 const side=(sx2,sy2)=>{ if(!inRest(sx2,sy2)||kz!==inKitchen(sx2,sy2)) return 1; const g=fAt(sx2,sy2); if(!g) return 3; return NARROW_K.includes(kindOf(g))?2:1; };
 let best=0, sg=1; for(const s of [1,-1]){ const v=side(nx+(dy?s:0),ny+(dx?s:0)); if(v>best){ best=v; sg=s; } }
 if(hard&&best<2) return [0,0,3];                                          // un comptoir, un fourneau, coincé entre deux murs : on l'enjambe
 const o=best===2?.3:.38;                                                   // au bord de la case : le dernier quart suffit
 return [dy?sg*o:0, dx?sg*o:0, 2];
}
function bfs(sx,sy,isGoal,goalPass,zone){""")
RX("if(blocked(nx,ny)&&!(g&&goalPass)){ sq=bfsDiag?squeezeOff(cx,cy,nx,ny,kz):null; if(!sq) continue; }",
   "if(blocked(nx,ny)&&!(g&&goalPass)){ sq=bfsDiag?squeezeOff(cx,cy,nx,ny,kz):null; if(!sq&&(kz||fz)) sq=passOff(cx,cy,nx,ny,kz); if(!sq) continue; }")
# -- passer coûte : le détour reste préféré s'il fait moins de 5 cases de plus (9 pour enjamber)
RX("const nc=c+(sq?3:1);","const nc=c+(sq?(sq[2]===3?10:sq[2]===2?6:3):1);")
# -- le chemin garde la façon de passer (5e valeur : 1 = se faufiler, 2 = longer, 3 = enjamber)
RX("p.push(o?[k%Wd,(k/Wd)|0,o[0],o[1]]:[k%Wd,(k/Wd)|0]);","p.push(o?[k%Wd,(k/Wd)|0,o[0],o[1],o[2]||1]:[k%Wd,(k/Wd)|0]);")
# -- à l'arrivée sur un point du chemin, on retient comment on y est (pour la pose, et pour ressortir à la même allure)
RX("a.x=n[0]; a.y=n[1]; a.fx=n[0]+(n[2]||0); a.fy=n[1]+(n[3]||0); a.path.shift();",
   "a.x=n[0]; a.y=n[1]; a.fx=n[0]+(n[2]||0); a.fy=n[1]+(n[3]||0); a.sqm=n[4]||0; a.path.shift();", 2)
# -- on passe plus lentement le long d'un obstacle, et encore plus en l'enjambant
RX("if(a.slowTo!==undefined) vmax=Math.min(vmax,a.slowTo);",
   "if(a.slowTo!==undefined) vmax=Math.min(vmax,a.slowTo);\n { const m=Math.max(n.length>4?n[4]:0, a.sqm>1&&inRest(a.x,a.y)&&blocked(a.x,a.y)?a.sqm:0); if(m>1) vmax*=m===3?.5:.65; }")
