/* =========================================================
   « TOUT RÉCUPÉRER » (v0.99.32) : un seul bouton quand plusieurs choses se récupèrent dans la même fenêtre.
   Missions du jour (avec le coffre), potager, ingrédients d'exception, calendrier de l'Avent.
   Les succès avaient déjà le leur (achAll). Les boutons n'apparaissent qu'à partir de deux choses à prendre.
   ========================================================= */
const toutEn=(v0)=>{ const g=state.en.v-v0; return g>0?{en:1,n:'+'+g+' énergie'}:{en:1,n:'Énergie pleine'}; };
const toutBtn=(a,l,n)=>n>=2?`<p class="center toutP"><button class="b green tout" data-a="${a}">${l} (${n})</button></p>`:'';

// ---------- missions du jour : les missions prêtes, puis le coffre si elles sont toutes faites ----------
function toutMissionsN(){ const D=dailyCheck(), ok=m=>(D.c[MISSIONS[m.i].k]||0)>=MISSIONS[m.i].n; return D.m.filter(m=>!m.done&&ok(m)).length+(!D.chest&&D.m.every(m=>m.done||ok(m))?1:0); }
const toutMissionsBtn=()=>toutBtn('claimall','Tout récupérer',toutMissionsN());
ACT.claimall=()=>{ const D=dailyCheck(); let co=0, en=0, xp=0, n=0; try{ energyTick(); }catch(e){} const v0=state.en.v;
 for(const m of D.m){ if(m.done) continue; const M2=MISSIONS[m.i]; if((D.c[M2.k]||0)<M2.n) continue; m.done=true; earn(M2.r); co+=M2.r; en+=3; xp+=8; n++; }
 if(n){ state.en.v=Math.min(EN_MAX,state.en.v+en); addXP(xp); }
 if(!D.chest&&D.m.every(m=>m.done)){   // le coffre s'ouvre dans la foulée : une seule fenêtre de récompense pour le tout
  const c0=state.coins, rs=rewardShow; let cap=null; rewardShow=o=>{ cap=o; }; try{ ACT.chest(); }finally{ rewardShow=rs; }
  if(cap){ const lots=(cap.items||[]).filter(it=>!it.coin&&!it.xp&&!it.en); co+=state.coins-c0;
   rewardShow(Object.assign({},cap,{items:[...lots,{coin:1,n:'+'+fmt(co)+' pièces'}].concat(en?[toutEn(v0)]:[],[{xp:1,n:'+'+(xp+15)+' XP'}])})); return; } }
 if(!n) return;
 rewardShow({chest:false,title:n>1?n+' missions réussies':'Mission réussie',sub:'',items:[{coin:1,n:'+'+fmt(co)+' pièces'},toutEn(v0),{xp:1,n:'+'+xp+' XP'}]}); };

// ---------- potager : toutes les parcelles mûres ----------
const toutMur=p=>!!p&&(Date.now()-p.at)/1000>=ING[p.k].g.t;
const toutRecolteBtn=()=>toutBtn('harvestall','Tout récolter',state.garden.filter(toutMur).length);
ACT.harvestall=()=>{ let n=0; state.garden.forEach((p,i)=>{ if(!toutMur(p)) return; const I=ING[p.k]; dailyAdd('harvest',1); state.inv[p.k]=(state.inv[p.k]||0)+I.g.y; state.garden[i]=null; addXP(2); n++; });
 if(n){ sfx('coin'); toast('Tout est récolté : '+n+' parcelles.'); } };

// ---------- ingrédients d'exception : toutes les quêtes remplies ----------
const toutExcN=()=>EXQ.reduce((s,q)=>s+Math.max(0,xqReady(q)),0);
const toutExcBtn=()=>toutBtn('xclaimall','Tout récupérer',toutExcN());
ACT.xclaimall=()=>{ const X=xq(), got={}; let n=0;
 for(const q of EXQ){ let g=0; while(xqReady(q)>0&&g++<50){ X.got[q.k]=(X.got[q.k]||0)+1; state.inv[q.k]=(state.inv[q.k]||0)+1; got[q.k]=(got[q.k]||0)+1; n++; } }
 if(!n) return; addXP(20*n); closeModal();
 rewardShow({title:'Ingrédients d’exception',sub:n+' ingrédients gagnés',items:[...Object.keys(got).sort((a,b)=>ING[a].r-ING[b].r).map(k=>rwIng(k,got[k])),{xp:1,n:'+'+20*n+' XP'}]}); };

// ---------- calendrier de l'Avent : toutes les cases qu'on peut ouvrir ----------
const toutNoelBtn=()=>toutBtn('noelall','Tout ouvrir',noelTodo());
ACT.noelall=v=>{ const solde=v==='solde'; if(!noelOn()&&!(solde&&hiverOn())) return; const S2=noelS(), D=noelDay(), ing={}, decos=[]; let co=0, en=0, n=0; try{ energyTick(); }catch(e){} const v0=state.en.v;
 for(let d=1;d<=D;d++){ if(S2.got[d]) continue; S2.got[d]=1; n++; const R=NOEL_R[d];
  if(R.co){ const c=noelCo(R.co); earn(c); dailyAdd('earned',c); co+=c; }
  if(R.en) en+=R.en;
  if(R.ing) for(const [k,q] of R.ing){ state.inv[k]=(state.inv[k]||0)+q; ing[k]=(ing[k]||0)+q; }
  if(R.it){ S2.items[R.it]=1; if(R.it==='noelTree'){ state.store=state.store||{}; state.store.noelTree=(state.store.noelTree||0)+1; } const I=NOEL_IT[R.it]; decos.push({img:I.img(),n:I.n,r:4,deco:1}); }
  try{ stAdd('noel'); }catch(e){} }
 if(!n) return; if(en) state.en.v=Math.min(EN_MAX,state.en.v+en);
 save(); noelBtnT=0;
 // neuf cartes au plus : les décos d'abord, puis les ingrédients ; ceux qui ne tiennent pas à l'écran sont comptés sur une dernière carte
 const ks=Object.keys(ing).sort((a,b)=>ING[b].r-ING[a].r||ing[b]-ing[a]), place=9-decos.length-(co?1:0)-(en?1:0);
 const vus=ks.length>place?ks.slice(0,Math.max(0,place-1)):ks, reste=ks.length-vus.length;
 rewardShow({title:'Calendrier de l’Avent',sub:solde?'Le calendrier est fini : voici tes cases oubliées.':n+' cases ouvertes',items:[...decos,...vus.map(k=>rwIng(k,ing[k]))].concat(reste?[{tx:'+'+reste,n:'autres ingrédients'}]:[],co?[{coin:1,n:'+'+fmt(co)+' pièces'}]:[],en?[toutEn(v0)]:[])}); };

// ---------- un toucher n'est plus perdu quand la fenêtre se redessine sous le doigt ----------
// Certaines fenêtres se redessinent toutes seules (le potager, chaque seconde, pour ses comptes à rebours). Si cela tombe entre l'appui
// et le relâchement, le bouton pressé n'existe plus et le navigateur n'envoie le clic à personne : le toucher ne faisait rien.
// On retrouve alors le bouton redessiné au même endroit et, s'il fait bien la même chose, on le déclenche.
{ let dn=null, vu=0; const M=$('#modal');
  M.addEventListener('pointerdown',e=>{ const b=e.target&&e.target.closest&&e.target.closest('[data-a]'); dn=b?{b,a:b.dataset.a,v:b.dataset.v||'',x:e.clientX,y:e.clientY,t:performance.now()}:null; },true);
  M.addEventListener('click',e=>{ if(e.target&&e.target.closest&&e.target.closest('[data-a]')) vu=performance.now(); },true);
  document.addEventListener('pointerup',e=>{ const d=dn; dn=null; if(!d||d.b.isConnected) return;                      // le bouton pressé est toujours là : le clic normal suffit
    const t0=performance.now(); if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>14||t0-d.t>800) return;                       // un glissement ou un appui long : pas un toucher
    setTimeout(()=>{ if(vu>=t0-5||!ui.panel) return; const el=document.elementFromPoint(d.x,d.y), b=el&&el.closest&&el.closest('#modal [data-a]');
      if(b&&!b.disabled&&b.dataset.a===d.a&&(b.dataset.v||'')===d.v) b.click(); },60); },true); }
