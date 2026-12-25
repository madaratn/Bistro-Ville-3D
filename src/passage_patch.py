# v0.99.30, revu en v0.99.31 : rien ne bloque le personnel, et personne ne saute.
# Il contourne toujours un obstacle quand le détour est court. Sinon, il passe quand même : il longe le meuble au plus près
# (un quart de case lui suffit), de profil, plateau levé, en se faisant mince, un peu plus lentement.
# Un gros meuble de cuisine sans aucune place à côté : il fait le tour, même loin ; il ne s'y glisse qu'en tout dernier
# recours (s'il n'existe aucun autre chemin). Les clients, eux, gardent leurs règles (tables, chaises, plantes).

# -- le passage : le décalage dans la case de l'obstacle, la façon de passer (2 = le longer) et ce que ça coûte
RX("function bfs(sx,sy,isGoal,goalPass,zone){",
   """const PASS_C=6, PASS_DUR=40;   // longer un obstacle vaut un détour de 5 cases ; un gros meuble sans place à côté, de 39 (autant dire : seulement s'il n'y a rien d'autre)
function passOff(cx,cy,nx,ny,kz,fz,hint){
 const f=fAt(nx,ny); if(!f||f===DUMMYF||!inRest(nx,ny)) return null;      // DUMMYF : la place d'une personne arrêtée (bfsAvoid), pas un meuble
 const dx=nx-cx, dy=ny-cy; if(dx&&dy) return null;                       // on n'entre dans un obstacle que tout droit
 const hard=HARD_K.includes(kindOf(f));
 // de quel côté longer : 3 = case libre, 2 = meuble de salle ou objet de déco (il reste de la place entre les deux), 1 = mur, autre zone ou gros meuble
 const side=(sx2,sy2)=>{ if(!inRest(sx2,sy2)||(!fz&&kz!==inKitchen(sx2,sy2))) return 1; const g=fAt(sx2,sy2); if(!g) return 3; return HARD_K.includes(kindOf(g))?1:2; };
 const pref=hint?(Math.sign(dy?hint[0]:hint[1])||1):1;                     // deux obstacles de suite : on reste du même côté
 let best=0, sg=pref; for(const s of [pref,-pref]){ const v=side(nx+(dy?s:0),ny+(dx?s:0)); if(v>best){ best=v; sg=s; } }
 const o=best===1?.4:.47;                                                  // au bord de la case : le dernier quart suffit
 return [dy?sg*o:0, dx?sg*o:0, 2, hard&&best<2?PASS_DUR:PASS_C];
}
function bfs(sx,sy,isGoal,goalPass,zone){""")
RX("if(blocked(nx,ny)&&!(g&&goalPass)){ sq=bfsDiag?squeezeOff(cx,cy,nx,ny,kz):null; if(!sq) continue; }",
   "if(blocked(nx,ny)&&!(g&&goalPass)){ sq=bfsDiag?squeezeOff(cx,cy,nx,ny,kz):null; if(!sq&&(kz||fz)) sq=passOff(cx,cy,nx,ny,kz,fz,inSq); if(!sq) continue; }")
# -- les coûts ne sont plus tous les mêmes (3, 6 ou 40 selon le côté par lequel on aborde l'obstacle) : une case d'obstacle
#    déjà vue peut être reprise par un côté moins cher, et son ancienne étiquette est alors ignorée
RX("const Wd=S,N=S*(S+2),prev=new Int32Array(N).fill(-2),si=sy*Wd+sx, off=new Map(); prev[si]=-1;",
   "const Wd=S,N=S*(S+2),prev=new Int32Array(N).fill(-2),cost=new Int32Array(N),si=sy*Wd+sx, off=new Map(); prev[si]=-1;")
RX("   const ci=q[h], cx=ci%Wd, cy=(ci/Wd)|0, inSq=off.get(ci);",
   "   const ci=q[h]; if(cost[ci]!==c) continue;   // étiquette périmée\n   const cx=ci%Wd, cy=(ci/Wd)|0, inSq=off.get(ci);")
RX("    const ni=ny*Wd+nx; if(prev[ni]!==-2) continue;\n    if(inSq&&",
   "    const ni=ny*Wd+nx; if(prev[ni]!==-2&&!(off.has(ni)&&cost[ni]>c+3)) continue;\n    if(inSq&&")
RX("    prev[ni]=ci; if(sq) off.set(ni,sq);",
   "    const nc=c+(sq?(sq[3]||3):1); if(prev[ni]!==-2&&nc>=cost[ni]) continue;\n    prev[ni]=ci; cost[ni]=nc; if(sq) off.set(ni,sq); else off.delete(ni);")
RX("    const nc=c+(sq?3:1); (B[nc]||(B[nc]=[])).push(ni);","    (B[nc]||(B[nc]=[])).push(ni);")
# -- le chemin garde la façon de passer (5e valeur : 1 = se faufiler entre tables et chaises, 2 = longer un obstacle)
RX("p.push(o?[k%Wd,(k/Wd)|0,o[0],o[1]]:[k%Wd,(k/Wd)|0]);","p.push(o?[k%Wd,(k/Wd)|0,o[0],o[1],o[2]||1]:[k%Wd,(k/Wd)|0]);")
# -- à l'arrivée sur un point du chemin, on retient comment on y est (pour la pose, et pour ressortir à la même allure)
RX("a.x=n[0]; a.y=n[1]; a.fx=n[0]+(n[2]||0); a.fy=n[1]+(n[3]||0); a.path.shift();",
   "a.x=n[0]; a.y=n[1]; a.fx=n[0]+(n[2]||0); a.fy=n[1]+(n[3]||0); a.sqm=n[4]||0; a.path.shift();", 2)
# -- on passe plus lentement le long d'un obstacle
RX("if(a.slowTo!==undefined) vmax=Math.min(vmax,a.slowTo);",
   "if(a.slowTo!==undefined) vmax=Math.min(vmax,a.slowTo);\n { const m=Math.max(n.length>4?n[4]:0, a.sqm>1&&inRest(a.x,a.y)&&blocked(a.x,a.y)?a.sqm:0); if(m>1) vmax*=.65; }")
