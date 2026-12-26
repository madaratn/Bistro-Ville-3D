# v0.99.35 : deux chaises sur la même case, dos à dos, entre deux tables (demande du 26 décembre).
# Chaque chaise est déjà dessinée contre sa table (décalage de 0,43) : le milieu de la case reste libre, et l'équipe comme les
# clients passent entre les deux. Une case porte donc au plus deux chaises, tournées chacune vers sa table, les deux tables se faisant face.

# ---------- l'occupation : une seconde chaise par case (occ2) ----------
RX("function rebuildOcc(){ occVer++; occ=new Map(); for(const f of state.furn) occ.set(f.x+','+f.y,f); }",
   "let occ2=new Map();   // la seconde chaise d'une case partagée\n"
   "function rebuildOcc(){ occVer++; occ=new Map(); occ2=new Map(); for(const f of state.furn){ const k=f.x+','+f.y, o=occ.get(k); if(o&&FURN[o.t].kind==='chair'&&FURN[f.t].kind==='chair'&&!occ2.has(k)) occ2.set(k,f); else occ.set(k,f); } }\n"
   "// la chaise qui partage la case ; l'axe des deux chaises quand on peut passer entre elles (chacune a sa table, en face l'une de l'autre)\n"
   "const duoMate=ch=>{ if(!occ2.size) return null; const k=ch.x+','+ch.y, b=occ2.get(k); if(!b) return null; const a=occ.get(k); return a===ch?b:b===ch?a:null; };\n"
   "function duoAxis(x,y){ const k=x+','+y, b=occ2.get(k); if(!b) return null; const a=occ.get(k), ta=seatTable(a), tb=seatTable(b); if(!ta||!tb||ta===tb) return null; return [Math.abs(ta.x-a.x),Math.abs(ta.y-a.y)]; }\n"
   "// entre deux chaises dos à dos, on traverse la case par son milieu, dans le sens du passage seulement (les tables sont de part et d'autre)\n"
   "function duoOff(cx,cy,nx,ny){ if(!occ2.size) return null; const ax=duoAxis(nx,ny); if(!ax) return null; const dx=nx-cx, dy=ny-cy; if((dx&&dy)||(dx&&ax[0])||(dy&&ax[1])) return null; return [0,0,2,2]; }")
# dos à dos, chaque chaise garde sa table : jamais celle de l'autre
# (l'aperçu d'une seconde chaise, avant de la poser, se tourne déjà vers la table d'en face)
RX("function seatTable(ch){ if(ch.r!==undefined){ const d=RDIR[ch.r], f=fAt(ch.x+d[0],ch.y+d[1]); if(f&&kindOf(f)==='table') return f; } for(const [dx,dy] of D4){ const f=fAt(ch.x+dx,ch.y+dy); if(f&&kindOf(f)==='table') return f; } return null; }",
   "function seatTable(ch){ let pris=null; if(ch.id===undefined){ const o=fAt(ch.x,ch.y); if(o&&o!==ch&&kindOf(o)==='chair') pris=seatTable(o); }\n"
   " if(ch.r!==undefined){ const d=RDIR[ch.r], f=fAt(ch.x+d[0],ch.y+d[1]); if(f&&kindOf(f)==='table'&&f!==pris) return f; } if(occ2.size&&duoMate(ch)) return null;\n"
   " for(const [dx,dy] of D4){ const f=fAt(ch.x+dx,ch.y+dy); if(f&&kindOf(f)==='table'&&f!==pris) return f; } return null; }")

# ---------- le chemin : on passe entre les deux chaises (équipe et clients) ----------
RX("if(blocked(nx,ny)&&!(g&&goalPass)){ sq=bfsDiag?squeezeOff(cx,cy,nx,ny,kz):null;",
   "if(blocked(nx,ny)&&!(g&&goalPass)){ sq=duoOff(cx,cy,nx,ny); if(!sq) sq=bfsDiag?squeezeOff(cx,cy,nx,ny,kz):null;")
# … et l'agencement en tient compte : ce qui se trouve derrière deux chaises dos à dos reste accessible
RX("const seen=flood(DX,S-1,(x,y)=>inRest(x,y)&&!inKitchen(x,y)&&!blocked(x,y));",
   "const seen=flood(DX,S-1,(x,y)=>inRest(x,y)&&!inKitchen(x,y)&&(!blocked(x,y)||(occ2.size>0&&!!duoAxis(x,y))));")

# ---------- le mode déco : poser une seconde chaise sur la case ----------
RX(" const o=fAt(x,y); if(o&&o!==ignore) return false;\n return true;\n}",
   " const o=fAt(x,y); if(o&&o!==ignore&&!duoOK(x,y,ignore,type)) return false;\n return true;\n}\n"
   "// une seconde chaise sur la case : il faut une seule chaise déjà là, avec sa table d'un côté et une autre table juste en face\n"
   "function duoSpot(x,y,mover){ const L=state.furn.filter(f=>f!==mover&&f.x===x&&f.y===y); if(L.length!==1||kindOf(L[0])!=='chair') return null;\n"
   " const o=L[0]; let i=-1; const tab=k=>{ const d=RDIR[k], g=fAt(x+d[0],y+d[1]); return !!g&&kindOf(g)==='table'; };\n"
   " if(o.r!==undefined&&tab(o.r)) i=o.r; else for(const k of [1,3,0,2]) if(tab(k)){ i=k; break; }      // la table de la chaise déjà là (même ordre que seatTable)\n"
   " return i>=0&&tab((i+2)%4)?{o,i}:null; }\n"
   "function duoOK(x,y,mover,type){ const t=type||(mover&&mover.t); return !!t&&FURN[t].kind==='chair'&&!!duoSpot(x,y,mover); }")
RX(" if(!canPlace(x,y,mover)) return 'Case occupée ou hors du restaurant.';\n const before=layoutIssues();\n let f=mover, ox, oy;\n"
   " if(mover){ ox=mover.x; oy=mover.y; mover.x=x; mover.y=y; }\n else { f={id:state.nid,t:type,x,y}; state.furn.push(f); }\n rebuildOcc();\n const bad=newIssue(before);\n"
   " if(bad){ if(mover){mover.x=ox;mover.y=oy;} else state.furn.pop(); rebuildOcc(); return issueMsg(bad); }",
   " if(!canPlace(x,y,mover,type||mover.t)) return 'Case occupée ou hors du restaurant.';\n const before=layoutIssues();\n let f=mover, ox, oy;\n"
   " const duo=FURN[type||mover.t].kind==='chair'?duoSpot(x,y,mover):null, r0=mover?mover.r:undefined, ro0=duo?duo.o.r:undefined;\n"
   " if(mover){ ox=mover.x; oy=mover.y; mover.x=x; mover.y=y; }\n else { f={id:state.nid,t:type,x,y}; state.furn.push(f); }\n"
   " if(duo){ duo.o.r=duo.i; f.r=(duo.i+2)%4; }                       // dos à dos : chacune regarde sa table\n rebuildOcc();\n const bad=newIssue(before);\n"
   " if(bad){ if(mover){mover.x=ox;mover.y=oy; if(r0===undefined) delete mover.r; else mover.r=r0;} else state.furn.pop(); if(duo){ if(ro0===undefined) delete duo.o.r; else duo.o.r=ro0; } rebuildOcc(); return issueMsg(bad); }")
RX("const f=state.furn[state.furn.length-1]; state.nid++; if(prot!==undefined&&ROTATABLE(F.kind)) f.r=prot;",
   "const f=state.furn[state.furn.length-1]; state.nid++; if(prot!==undefined&&ROTATABLE(F.kind)&&!duoMate(f)) f.r=prot;\n"
   " if(duoMate(f)&&!state.duoVu){ state.duoVu=1; setTimeout(()=>toast('Deux chaises dos à dos : chacune a sa table, et on passe entre les deux.'),250); }")
RX("  if(fAt(x,y)){ ghost={x,y}; toast('Case occupée'); return; }","  if(fAt(x,y)&&!duoOK(x,y,null,placing)){ ghost={x,y}; toast('Case occupée'); return; }")
# toucher l'une des deux chaises sélectionne bien celle-là
RX("function editTap(x,y){ if(etab==='sols'&&rugMode)","function editTap(x,y,pf){ if(etab==='sols'&&rugMode)")
RX(" const f=fAt(x,y); wslot=null;\n if(f){ if(sel===f) sel=null;"," const f=(pf&&pf.x===x&&pf.y===y&&state.furn.includes(pf)?pf:null)||fAt(x,y); wslot=null;\n if(f){ if(sel===f) sel=null;")
# pivoter : dos à dos, une chaise ne peut pas se tourner vers la table de l'autre
RX("function rotateFurn(f){ pushUndo();","function rotateFurn(f){ if(kindOf(f)==='chair'&&duoMate(f)){ sfx('pop'); toast('Deux chaises dos à dos : chacune garde sa table.'); return; } pushUndo();")
RX("Chaises:'Colle la chaise à une table (pas en diagonale). Les banquettes servent de salle d’attente.'","Chaises:'Colle la chaise à une table (pas en diagonale). Entre deux tables, une case accepte deux chaises dos à dos. Les banquettes servent de salle d’attente.'")

# ---------- s'asseoir : sur une case partagée, on recule moins la chaise (l'autre est juste derrière) ----------
RX("P=[ch.x+d[0]*.43,ch.y+d[1]*.43], P0=[ch.x+d[0]*.02,ch.y+d[1]*.02];","P=[ch.x+d[0]*.43,ch.y+d[1]*.43], k0=duoMate(ch)?.15:.02, P0=[ch.x+d[0]*k0,ch.y+d[1]*k0];")
