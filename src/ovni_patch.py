# v0.99.28 : la soucoupe volante (src/ovni.js, src/ovni.css)
# -- la journée qui commence est mise de côté (c'est elle que les extraterrestres rejouent en cas d'échec)
RX("fresh=1; delete d.night;","fresh=1; try{ ovniSnap(d); }catch(e){} delete d.night;")
# -- pendant le défi, les curieux affluent : deux fois plus de clients
RX(" spawnT-=dt*(rush?3:1)*storyMul()*svcNow().flow; svcTick();"," spawnT-=dt*(rush?3:1)*storyMul()*svcNow().flow*ovniFlow(); svcTick();")
# -- la nouvelle de la version
RX(" if(!state.ac26){ state.ac26=1;",
   " if(!state.ov28){ state.ov28=1; if(loaded) NEWS.push(`<div class=\"row\"><div class=\"emo\">🛸</div><div class=\"info\"><div class=\"t\">Une drôle de lumière dans le ciel</div><div class=\"sub\">Des voisins jurent avoir vu une soucoupe volante au-dessus du quartier. Si elle se pose devant le bistrot, garde ton sang-froid : il paraît qu’ils aiment les défis…</div></div></div>`); }\n if(!state.ac26){ state.ac26=1;")
# -- pendant la visite de la soucoupe, le temps reste en vitesse normale
RX("const gameSpeed=()=>{ const s=state.speed|0;","const gameSpeed=()=>{ if(typeof ev!=='undefined'&&ev&&ev.k==='ovni') return 1; const s=state.speed|0;")
# -- pendant le défi, les autres fenêtres attendent (l'offre de Rosa, un succès… cachaient les bulles des photos alors que le chrono tournait)
RX("function nextModal(){ if(scOn) return;",
   "function nextModal(){ if(scOn) return; if(modalQ.length&&typeof ev!=='undefined'&&ev&&ev.k==='ovni'&&ev.ph==='go'){ clearTimeout(nextModal._o); nextModal._o=setTimeout(nextModal,1500); return; }")
