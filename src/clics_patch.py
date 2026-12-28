# v0.99.32 : moins de clics pendant le service (retours des premiers joueurs).
# En difficulté normale, le patron donne un coup de main à la caisse : le cercle vidé, l'équipe encaisse à sa place
# (src/imprevus.js : incCashOf, incStaffPays). En chef, la caisse reste au patron seul.
# -- les serveurs encaissent les tables que le patron a laissées (ou toutes, en détente)
RX("if(greetJob(a)||orderJob(a)||(!incCash()&&billJob(a))) return;","if(greetJob(a)||orderJob(a)||billJob(a)) return;")
RX("for(const c of custs.filter(c=>c.st==='bill'&&!c.billBy&&c.table).sort((x,y)=>(y.billT||0)-(x.billT||0))){ const ps=partyOf(c,'bill');",
   "for(const c of custs.filter(c=>c.st==='bill'&&!c.billBy&&c.table&&!incCashOf(c)).sort((x,y)=>(y.billT||0)-(x.billT||0))){ const ps=partyOf(c,'bill');")
# -- sans serveur libre, le client règle en partant (comme en détente)
RX("   if(!incCash()){ if(!c.billBy&&(c.billT>16||!hostOn())) finishMeal(c);","   if(!incCashOf(c)){ if(!c.billBy&&(c.billT>16||!hostOn())) finishMeal(c);")
# -- pas de bulle de pourboire en plus pour une table que le patron a laissée à l'équipe
RX("function momTip(c,price,sat){ if(incCashing){ incCashTip(c,price); return; } if(warming||rush||sat<=55||mode!=='play') return;",
   "function momTip(c,price,sat){ if(incCashing){ incCashTip(c,price); return; } if(warming||rush||sat<=55||mode!=='play'||(c&&c.cashOff)) return;")

# ---------- « Tout récupérer » (src/tout.js) : le bouton dans les fenêtres qui ont plusieurs choses à prendre ----------
RX("  html+=`<h3>Missions du jour</h3>`;","  html+=`<h3>Missions du jour</h3>`+toutMissionsBtn();")
RX("et récolte tes ingrédients.</p><div class=\"plots\">';","et récolte tes ingrédients.</p>'+toutRecolteBtn()+'<div class=\"plots\">';")
RX("  html+=EXQ.map(q=>{ const I=ING[q.k], v=(X.c[q.c]||0)-(X.got[q.k]||0)*q.n, rd=xqReady(q);","  html+=toutExcBtn()+EXQ.map(q=>{ const I=ING[q.k], v=(X.c[q.c]||0)-(X.got[q.k]||0)*q.n, rd=xqReady(q);")

# ---------- la fenêtre de récompense : les lots défilent tout seuls, un seul toucher pour tout récupérer ----------
# (avant : un toucher pour ouvrir le coffre, un par lot, un pour récupérer ; trois missions et le coffre du jour demandaient 15 touchers)
_a=js.index("function rewardShow(o){ if(!o._now&&"); _b=js.index("const rwIng=(k,q=1)=>")
_old=js[_a:_b]
assert _old.count("sfx('pop'); if(o.chest===false) setTimeout(rewardNext,250); }")==1 and _old.count("function rewardNext(){ const S2=rwS, el=$('#rw'); if(!S2||!el) return; const its=S2.o.items;")==1 and len(_old)<3200, len(_old)
js=js[:_a]+r"""function rewardShow(o){ if(!o._now&&(rwS||mode!=='play'||scBusy()||(typeof mgOn!=='undefined'&&mgOn))){ rwQ.push(o); return; } let el=$('#rw'); if(!el){ el=document.createElement('div'); el.id='rw'; document.body.appendChild(el); el.addEventListener('click',rewardNext); }
 const S2=rwS={o,i:-1,open:false}; el.className='on'+(o.chest===false?' nochest':'')+((o.items||[]).length>6?' many':''); el.innerHTML=`${o.chest===false?'<div class="rwRays"></div>':''}<div class="rwT">${o.kick?`<em>${o.kick}</em>`:''}<b${/-/.test(o.title)&&o.title.length<16?' class="nw"':''}>${o.title}</b>${o.sub?`<span>${o.sub}</span>`:''}</div>${o.chest===false?'':rkHtml()}<div class="rwCards n${(o.items||[]).length}"></div><div class="rwHint">Touche pour ouvrir</div>`;
 sfx('pop'); S2.au=setTimeout(()=>{ if(rwS===S2&&!S2.open) rewardStep(false); },o.chest===false?250:1400); }   // sans toucher, le coffre s'ouvre tout seul
function rewardNext(){ rewardStep(true); }                // un toucher (ou le bouton retour d'Android)
function rewardStep(tap){ const S2=rwS, el=$('#rw'); if(!S2||!el) return; const its=S2.o.items||[], hint=el.querySelector('.rwHint');
 if(!S2.open){ clearTimeout(S2.au); S2.open=true; el.classList.add('open'); sfx('level'); if(navigator.vibrate) try{ navigator.vibrate([20,40,30]); }catch(e){} hint.textContent='Touche pour continuer'; S2.lock=performance.now()+450; S2.au=setTimeout(()=>{ if(rwS===S2) rewardStep(false); },650); return; }
 if(tap&&performance.now()<(S2.lock||0)) return;
 if(S2.done){ if(!tap) return; clearTimeout(S2.au); el.className=''; el.innerHTML=''; rwS=null; hud(); if(ui.panel) renderPanel(); setTimeout(rwFlush,300); return; }
 const one=quiet=>{ S2.i++; const it=its[S2.i], r=it.r||0, c=document.createElement('div'); c.className='rwC r'+r; c.style.setProperty('--rc',it.coin?'#f2b33d':it.xp?'#3f8fe0':it.en?'#f2a81d':RAR[r][1]);
  c.innerHTML=`<div class="rwI">${it.coin?rkIcon('coin'):it.xp?rkIcon('xp'):it.en?rkIcon('en'):it.tx?`<strong class="rwX">${it.tx}</strong>`:`<img src="${it.img||''}" alt="">`}</div><b>${it.n}</b><span>${it.coin||it.xp||it.en||it.tx?'':it.tag||RAR[r][0]}</span>`;
  el.querySelector('.rwCards').appendChild(c); el.style.setProperty('--rc',c.style.getPropertyValue('--rc')); if(!quiet){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); sfx(r>=3?'level':'coin'); } };
 clearTimeout(S2.au);
 if(S2.i<its.length-1){ if(tap){ let n=0; while(S2.i<its.length-1) one(n++>0); }    // un toucher pendant le défilé : tout s'affiche d'un coup
  else one(false); }
 if(S2.i>=its.length-1){ S2.done=true; S2.lock=performance.now()+(tap?420:350); el.classList.add('fin'); hint.textContent='Touche pour récupérer'; }   // un court verrou : on ne ferme pas la fenêtre par mégarde
 else S2.au=setTimeout(()=>{ if(rwS===S2) rewardStep(false); },430); }
"""+js[_b:]

# ---------- la nouvelle de la version (« Quoi de neuf ? »), pour les joueurs qui ont appris les anciennes règles ----------
RX(" if(!state.lg29){ state.lg29=1;",
   " if(!state.cl32){ state.cl32=1; if(loaded) NEWS.push(`<div class=\"row\"><div class=\"emo\">👆</div><div class=\"info\"><div class=\"t\">Moins de gestes à faire</div><div class=\"sub\">En difficulté Normale, un seul toucher règle un imprévu, et un seul encaisse toutes les tables qui attendent. Pas le temps ? Ton équipe encaisse à ta place. Dans les menus, « Tout récupérer » ramasse tout d’un coup.</div></div></div>`); }\n if(!state.lg29){ state.lg29=1;")

# ---------- « Comment jouer » (Réglages → Jeu) : la caisse, nouvelle règle ----------
RX("Ensuite, ton équipe s’occupe du service, sauf la caisse (en difficulté normale ou chef) : quand une table veut payer, touche sa bulle verte avant que le cercle se vide, sinon elle part sans payer.",
   "Ensuite, ton équipe s’occupe du service. Quand une table veut payer, touche sa bulle verte : tu gagnes le pourboire du patron, et un seul toucher encaisse toutes les tables qui attendent (en difficulté chef, la caisse est à toi seul : sans toi, la table part sans payer).")

# ---------- la file des fenêtres : une fenêtre affichée n'est plus jamais remplacée par la suivante ----------
# closeModal() demande la fenêtre suivante 150 ms plus tard. Si, entre-temps, une autre fenêtre s'est affichée d'elle-même (queueModal sur un
# écran libre), la minuterie la remplaçait par celle d'après : la première était perdue sans avoir été lue (le message de la soucoupe, par
# exemple, et le défi partait tout seul). La suivante attend maintenant que celle qui est affichée soit fermée.
RX("function nextModal(){ if(scOn) return; if(modalQ.length&&typeof ev!=='undefined'","function nextModal(){ if(scOn||ui.panel) return; if(modalQ.length&&typeof ev!=='undefined'")
