/* =========================================================
   LES INGRÉDIENTS SPÉCIAUX (v0.99.83)
   Demande de Sally : « pour les ingrédients spéciaux et le fait qu'on peut les utiliser pour booster un plat, c'est pas bien organisé :
   dès qu'on prend les récompenses ça se ferme tout seul, et tout le monde pense qu'il n'y a rien d'autre là-bas ».
   - avant : « Récupérer » fermait la fenêtre, et le boost était tout en bas, sous les sept objectifs. Personne ne le voyait ;
   - maintenant : deux volets, « Booster un plat » et « En gagner ». Après une récompense, la fenêtre reste ouverte sur le premier,
     l'ingrédient gagné déjà choisi : il ne reste qu'à toucher le plat. Le prix d'avant et celui d'après sont affichés ;
   - on y arrive aussi depuis la carte, le garde-manger, et toute récompense qui contient un ingrédient spécial (coffre du jour…).
   Les règles et les sauvegardes ne changent pas : épique +15 %, légendaire +30 %, un seul ingrédient par plat (state.sub), et un plat
   déjà boosté n'accepte qu'un ingrédient d'une rareté supérieure.
   ui.exV : le volet ('boost', 'gagner', ou rien : celui qui sert le plus) · ui.exK : l'ingrédient choisi · ui.exD : le plat mis en tête
   ========================================================= */
const exPct=k=>ING[k].r>=4?30:15;
const exMiens=()=>Object.keys(ING).filter(k=>ING[k].r>=3&&state.inv[k]>0).sort((a,b)=>ING[b].r-ING[a].r);
const exPeut=(id,k)=>{ const c=state.sub&&state.sub[id]; return !c||ING[c].r<ING[k].r; };      // ce plat accepte-t-il cet ingrédient ?
const exDispo=()=>exMiens().filter(k=>state.menu.some(id=>exPeut(id,k)));                       // les ingrédients qui peuvent servir tout de suite
function exPrix(id,k){ const s=state.sub; state.sub=Object.assign({},s,{[id]:k}); try{ return dishPrice(DISHM[id]); }finally{ state.sub=s; } }
function exOuvre(v,k,id){ if(ui.panel!=='exc') openPanel('exc'); ui.exV=v; ui.exK=k||null; ui.exD=id||null; renderPanel(); $('#mc').scrollTop=0; }
// ouverte autrement (menu Plus, onglet) : la fenêtre choisit elle-même son volet
{ const f=openPanel; openPanel=function(p){ if(p==='exc'&&ui.panel!=='exc') ui.exV=ui.exK=ui.exD=null; return f.apply(this,arguments); }; }

const exNb=n=>n?` <i class="acTd">${n>9?'9+':n}</i>`:'';
function exBoost(){ const L=exMiens(), D=exDispo(); if(!L.includes(ui.exK)) ui.exK=D[0]||L[0]||null; const k=ui.exK;
 let h='';
 if(k) h+=`<div class="exN"><i>1</i><span>Choisis un ingrédient</span></div><div class="exI">${L.map(q=>`<button class="${q===k?'on':''}" aria-pressed="${q===k}" style="--rc:${RAR[ING[q].r][1]}" data-a="exk" data-v="${q}"><u>×${state.inv[q]}</u><span class="exP">${ING[q].e}</span><span>${ING[q].n}</span><em>+${exPct(q)} %</em></button>`).join('')}</div>
  <div class="exN"><i>2</i><span>Choisis le plat à booster</span></div>${state.menu.some(id=>exPeut(id,k))?'<p class="sub">Il se vendra plus cher, pour toujours. L’ingrédient est utilisé.</p>':'<p class="sub">Tous tes plats ont déjà un ingrédient aussi rare. Garde celui-ci pour un nouveau plat.</p>'}`;
 else h+='<div class="exO"><p><b>Tu n’as pas d’ingrédient spécial en ce moment.</b><br>Chacun booste un plat : il se vend 15 ou 30 % plus cher, pour toujours.</p><button class="b green" data-a="exv" data-v="gagner">Voir comment en gagner</button></div>';
 // les plats qu'on peut booster d'abord, le plus cher en tête : c'est là que le boost rapporte le plus
 const P=state.menu.map(id=>({id,ok:!!k&&exPeut(id,k),p:dishPrice(DISHM[id])})).sort((a,b)=>(b.id===ui.exD)-(a.id===ui.exD)||b.ok-a.ok||b.p-a.p);
 return h+P.filter(x=>k||(state.sub&&state.sub[x.id])).map(({id,ok,p})=>{ const d=DISHM[id], s=state.sub&&state.sub[id];
  return `<div class="row ${id===ui.exD?'exV':''}"><div class="emo">${d.e}</div><div class="info"><div class="t">${d.n}</div>${s?`<div class="sub">${'Boosté : '+ING[s].n+' (+'+exPct(s)+' %)'}</div>`:''}<div class="exPx"><span>${p} 🪙</span>${ok?`<span>➜</span><b>${exPrix(id,k)} 🪙</b>`:''}</div></div>${ok?`<button class="b sm green" data-a="subdo" data-v="${id}">Booster</button>`:''}</div>`; }).join(''); }
function exGagner(){ const X=xq();
 return '<p class="center sub">Ces ingrédients ne s’achètent pas et ne poussent pas : remplis un objectif pour en gagner un, autant de fois que tu veux.</p>'+toutExcBtn()+
 EXQ.map(q=>{ const I=ING[q.k], v=(X.c[q.c]||0)-(X.got[q.k]||0)*q.n, rd=xqReady(q); return `<div class="row exq ${rd>0?'ready':''}" style="--rc:${RAR[I.r][1]}"><div class="emo">${I.e}</div><div class="info"><div class="t">${I.n} ${rarTag(I)}</div><div class="sub">${q.t}</div><div class="bar"><i style="width:${Math.min(100,100*v/q.n)}%"></i></div><div class="sub">${Math.min(v,q.n)} / ${q.n} · en stock : ${state.inv[q.k]||0}</div></div>${rd>0?`<button class="b sm green" data-a="xclaim" data-v="${q.k}">Récupérer</button>`:''}</div>`; }).join(''); }
PANELS.exc=()=>{ const n=toutExcN(), d=exDispo().length, v=ui.exV||(ui.exV=n||!exMiens().length?'gagner':'boost');
 return {title:'Ingrédients spéciaux',html:`<div class="exS"><button class="${v==='boost'?'on':''}" aria-pressed="${v==='boost'}" data-a="exv" data-v="boost"><span>Booster un plat</span>${exNb(d)}</button><button class="${v==='gagner'?'on':''}" aria-pressed="${v==='gagner'}" data-a="exv" data-v="gagner"><span>En gagner</span>${exNb(n)}</button></div>`+(v==='boost'?exBoost():exGagner())}; };

ACT.exv=v=>{ ui.exV=v; ui.exD=null; renderPanel(); $('#mc').scrollTop=0; };
ACT.exk=k=>{ ui.exK=k; renderPanel(); };
ACT.exgo=id=>exOuvre('boost',null,id||null);
// une récompense : la fenêtre reste ouverte dessous, déjà sur « Booster un plat » avec l'ingrédient gagné
function exRecu(k,o){ save(); exOuvre('boost',k); rewardShow(Object.assign({fin:'Choisir un plat à booster'},o)); }
ACT.xclaim=k=>{ const q=EXQ.find(q=>q.k===k); if(!q||xqReady(q)<=0) return; const X=xq(); X.got[k]=(X.got[k]||0)+1; state.inv[k]=(state.inv[k]||0)+1; addXP(20);
 exRecu(k,{title:RAR[ING[k].r][0]+' !',sub:q.t,items:[rwIng(k),{xp:1,n:'+20 XP'}]}); };
ACT.xclaimall=()=>{ const X=xq(), got={}; let n=0;
 for(const q of EXQ){ let g=0; while(xqReady(q)>0&&g++<50){ X.got[q.k]=(X.got[q.k]||0)+1; state.inv[q.k]=(state.inv[q.k]||0)+1; got[q.k]=(got[q.k]||0)+1; n++; } }
 if(!n) return; addXP(20*n); const L=Object.keys(got).sort((a,b)=>ING[a].r-ING[b].r);
 exRecu(L[L.length-1],{title:'Ingrédients spéciaux',sub:n+' ingrédients gagnés',items:[...L.map(k=>rwIng(k,got[k])),{xp:1,n:'+'+20*n+' XP'}]}); };
ACT.subdo=id=>{ const k=ui.exK, d=DISHM[id]; if(!d||!k||!(state.inv[k]>0)||!exPeut(id,k)) return; state.inv[k]--; (state.sub||(state.sub={}))[id]=k; ui.exD=null; sfx('level'); save(); renderPanel();
 rewardShow({chest:false,fin:'Super !',title:'Plat boosté',sub:d.n+' se vend maintenant '+dishPrice(d)+' pièces',items:[{img:foodThumbs[d.e],n:d.n,r:ING[k].r},rwIng(k)]}); };

// ---------- les autres chemins ----------
// toute récompense qui contient un ingrédient spécial (coffre du jour, calendrier, niveau…) propose d'aller booster un plat
function exBouton(S2,el){ if(S2.o.fin) return; const it=(S2.o.items||[]).find(i=>i.k&&ING[i.k]&&ING[i.k].r>=3&&exDispo().includes(i.k)); if(!it) return;
 const b=document.createElement('button'); b.className='rwBo'; b.textContent='Booster un plat'; el.appendChild(b);
 b.addEventListener('click',e=>{ e.stopPropagation(); rewardStep(true); if(rwS!==S2) exOuvre('boost',it.k); }); }
// la carte : ce qui booste le plat, ou de quoi le booster
function exCarte(id){ const s=state.sub&&state.sub[id]; if(s) return `<span class="exC"><span>${ING[s].n}</span> +${exPct(s)} %</span>`;
 return exMiens().length?`<button class="exC" data-a="exgo" data-v="${id}">Booster</button>`:''; }
// le garde-manger : les ingrédients spéciaux y sont rangés, on dit à quoi ils servent
{ const f=PANELS.garden; PANELS.garden=function(){ const r=f.apply(this,arguments); if(ui.tab==='stock'&&exDispo().length) r.html='<div class="exO exG"><p>Tes ingrédients épiques et légendaires servent à booster un plat.</p><button class="b green" data-a="exgo">Booster un plat</button></div>'+r.html; return r; }; }
// la pastille : un ingrédient à récupérer, ou un ingrédient prêt à servir
{ const f=todo; todo=function(){ const T=f.apply(this,arguments); try{ if(exDispo().length){ T.exc=(T.exc||0)+1; T.more=(T.more||0)+1; } }catch(e){} return T; }; }

// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function exInit(vieux){ if(state.ex83) return ''; state.ex83=1; return vieux?'<div class="row"><div class="emo">🟤</div><div class="info"><div class="t">Booster un plat, c’est plus simple</div><div class="sub">Truffe, safran, caviar… Récupère un ingrédient spécial, puis choisis tout de suite le plat à vendre plus cher. C’est dans Plus, Jardin et ingrédients, onglet Boost.</div></div></div>':''; }
