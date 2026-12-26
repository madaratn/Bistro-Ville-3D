# v0.99.33 : la journée dure 20 minutes au lieu d'une heure, à vitesse de jeu égale (retours des premiers joueurs).
# Les clients arrivent, mangent et paient au même rythme qu'avant ; seule l'horloge va trois fois plus vite.
# Tout ce qui se compte « par jour » suit (DAYK = 1/3), pour que le bistrot gagne et dépense autant par minute de jeu :
# salaires, électricité, minimum du prêt, primes de service, de ponctualité et d'étoiles, seuils d'une journée.
# Ce qui se compte en jours (ancienneté, retraite des anciens, chapitres, calendrier du bistrot) ne change pas : ça avance donc trois fois plus vite.

RX("const DAY_LEN=3600;","const DAY_LEN=1200, DAYK=DAY_LEN/3600, HOUR_S=DAY_LEN/15;   // 20 minutes de jeu ; DAYK : part d'une ancienne journée d'une heure ; HOUR_S : secondes par heure d'horloge")

# ---------- l'horloge : pendant la mise en place, elle garde son ancien rythme (un quart d'heure d'horloge par minute passée à préparer) ----------
# (les repères de la mise en place, des médailles et des succès sont réglés dans leurs fichiers : miseenplace.js, imprevus.js, succes.js, avec DAYK et HOUR_S)
RX("function dayTick(dt){ const d=dayOf(); if(d.night) return; d.t+=dt;","function dayTick(dt){ const d=dayOf(); if(d.night) return; d.t+=dt*((typeof mepOn==='function'&&mepOn())?DAYK:1);")

# ---------- les dépenses de chaque soir ----------
RX("wageOf(s)*3","keepCost(s)",5)
RX("const wageOf=s=>Math.round((tierOf(s).wage+10*(staffLv(s)-1))*(1+.15*(s.rz||0)));","const wageOf=s=>Math.round((tierOf(s).wage+10*(staffLv(s)-1))*(1+.15*(s.rz||0))*DAYK);\nconst tierWage=T=>Math.round(T.wage*DAYK), keepCost=s=>Math.round(wageOf(s)*3/DAYK);   // la prime pour retenir un employé garde sa valeur d'avant")
RX("· salaire <b>${T.wage}</b> par jour","· salaire <b>${tierWage(T)}</b> par jour")
RX("toast(s.name+' rejoint l’équipe : '+T.n.toLowerCase()+', '+T.wage+' pièces par jour');","toast(s.name+' rejoint l’équipe : '+T.n.toLowerCase()+', '+tierWage(T)+' pièces par jour');")
RX("il va plus vite, et demande 10 pièces de plus par niveau.","il va plus vite, et demande ${Math.round(10*DAYK)} pièces de plus par niveau.")
RX("w=wageOf(s), up=Math.round(w*.15), prime=w*2;","w=wageOf(s), up=Math.round(w*.15), prime=Math.round(w*2/DAYK);")
RX("const out=[['Éclairage et chauffage de la salle',1,45+Math.round(S*S*.25)]]; for(const k in m) out.push([ELEC_N[k],m[k],ELEC[k]*m[k]]); return out; }",
   "const out=[['Éclairage et chauffage de la salle',1,Math.round((45+S*S*.25)*DAYK)]]; for(const k in m) out.push([ELEC_N[k],m[k],Math.max(1,Math.round(ELEC[k]*DAYK))*m[k]]); return out; }")
RX("return Math.min(left,Math.max(LOAN,Math.round(((I.food||0)+(I.drink||0))*.10))); }","return Math.min(left,Math.max(Math.round(LOAN*DAYK),Math.round(((I.food||0)+(I.drink||0))*.10))); }")

# ---------- les primes qui tombent une fois par jour ou par service ----------
RX("rw=n*Math.max(20+state.level*8,Math.round(((I.food||0)+(I.drink||0))*.01/5)*5);","rw=n*Math.max(Math.round((20+state.level*8)*DAYK),Math.round(((I.food||0)+(I.drink||0))*.01/5)*5);")
# un service dure 4 à 6 minutes : avec trois ou quatre imprévus, un seul raté ne doit pas coûter la médaille

# ---------- les seuils pensés pour une journée d'une heure ----------
RX("if(perHead>24) dm-=4;","if(perHead>24*DAYK) dm-=4;")
RX("const elTarget=()=>clamp(Math.round(seatCount()*1.25),8,40);","const elTarget=()=>clamp(Math.round(seatCount()*.9),6,28);   // une journée compte trois fois moins de clients : la série demandée pour l'étoile suit")
RX("n=clamp(Math.round((y||seatCount()*12)/Math.max(3,state.menu.length)*.8/2)*2,6,90),","n=clamp(Math.round((y||seatCount()*12*DAYK)/Math.max(3,state.menu.length)*.8/2)*2,4,90),")
RX("&&gt>=(state.dxd.nt||150)&&gt<DAY_LEN-300)","&&gt>=(state.dxd.nt||150)&&gt<DAY_LEN-150)")

# ---------- les textes ----------
RX("Une journée dure une heure de jeu (20 minutes en vitesse ×3).","Une journée dure 20 minutes de jeu (7 minutes en vitesse ×3).")
RX("{q:'#sJour',t:'L’heure du jeu. Une journée dure une heure (vingt minutes en vitesse ×3) :","{q:'#sJour',t:'L’heure du jeu. Une journée dure vingt minutes (sept en vitesse ×3) :")

# ---------- une partie d'avant : l'heure qu'il était est gardée, et la nouvelle s'annonce dans « Quoi de neuf ? » ----------
RX(" if(!state.cl32){ state.cl32=1;",
   " if(!state.dj33){ state.dj33=1; if(loaded){ try{ const d=state.day; if(d&&d.t>0&&!d.night){ d.t=Math.min(DAY_LEN*.985,d.t*DAYK); if(d.prep&&d.prep.t0) d.prep.t0*=DAYK; } if(state.dxd) delete state.dxd.nt; if(state.story&&state.story.gT) state.story.gT=0; }catch(e){}\n"
   "  NEWS.push(`<div class=\"row\"><div class=\"emo\">⏱️</div><div class=\"info\"><div class=\"t\">Des journées plus courtes</div><div class=\"sub\">Une journée dure maintenant 20 minutes au lieu d’une heure, sans rien accélérer : les clients vont au même rythme. Salaires, électricité et mensualité du prêt sont divisés par trois, pour que le bistrot gagne autant qu’avant.</div></div></div>`); } }\n"
   " if(!state.cl32){ state.cl32=1;")
