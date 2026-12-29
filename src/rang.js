/* =========================================================
   LE CLASSEMENT DES VRAIS JOUEURS
   Choix de Sally (29 décembre) : de vrais joueurs, volontaires, sans messages. Puis (même jour) : on peut visiter leur bistrot.
   - rien ne part, et le serveur n'est même pas contacté, tant que le joueur n'a pas touché « Participer » (state.rg.on) ;
   - ce qui part : le nom du bistrot, l'icône choisie dans le profil, son niveau, ses points de la semaine (un par client servi), l'aménagement de sa salle
     (mpSnap : meubles, sols, murs, tapis), et une clé au hasard (state.rg.s)
     qui permet de retrouver sa fiche et de l'effacer. « Me retirer » efface la fiche sur le serveur ;
   - le serveur : server/classement/ (son adresse : RANG_URL dans src/build3d.py ; vide, tout ceci reste invisible) ;
   - le reste de la Ville (quartiers, confréries, voisins du jeu) ne change pas et reste sur l'appareil.
   ========================================================= */
const RG_URL=__RANG_URL__;
const RG={L:null,moi:null,wk:'',t:0,vol:false,err:false,sig:{}};
const rgS=()=>state.rg||(state.rg={}), rgOn=()=>!!RG_URL&&!!(state.rg&&state.rg.on), rgVu=()=>rgOn()&&!!RG.L&&RG.wk===mpWk();
function rgPoints(){ const r=rgS(), wk=mpWk(), sv=state.served||0; if(r.wk!==wk){ r.wk=wk; r.p=0; } if(typeof r.s0!=='number'||r.s0>sv) r.s0=sv; r.p=(r.p||0)+sv-r.s0; r.s0=sv; return r.p; }
// v0.99.75 : mes points montent dès qu'un client est servi, sans attendre le prochain envoi, et mon rang suit
function rgVif(){ if(!rgVu()||!RG.moi) return; const p=rgPoints(), m=RG.L.find(q=>q.me); if(p<=RG.moi.p) return; RG.moi.p=p; if(m){ m.p=p; RG.L.sort((a,b)=>b.p-a.p); RG.moi.rang=RG.L.indexOf(m)+1; } }
async function rgAppel(ou,o){ const c=new AbortController(), tm=setTimeout(()=>c.abort(),9000); try{ const r=await fetch(RG_URL+'/api/'+ou,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'}); if(!r.ok) throw new Error('http '+r.status); return await r.json(); } finally{ clearTimeout(tm); } }
// ce qui vient du serveur est nettoyé comme la fiche d'un autre joueur de la Ville
function rgLit(x){ const e=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.min(b,Math.max(a,Math.floor(v))):a, f=q=>({id:'rg'+mpTxt(q.id,24),v:!!q.v,n:mpTxt(q.n,18)||'Bistrot',ic:PF_K.includes(q.ic)?q.ic:'t1',lv:e(q.lv,1,99),p:e(q.p,0,1e7),me:!!q.me}); if(!x||!Array.isArray(x.top)) throw new Error('format'); RG.L=x.top.slice(0,50).filter(q=>q&&typeof q==='object').map(f); RG.wk=mpTxt(x.wk,12); RG.moi=x.moi&&typeof x.moi==='object'?Object.assign(f(x.moi),{rang:e(x.moi.rang,1,1e7),me:true}):null; }
async function rgEnvoie(){ if(!rgOn()||RG.vol) return; RG.vol=true; RG.t=Date.now(); const r=state.rg; try{ const x=await rgAppel('score',{s:r.s,n:mpTxt(state.name,18),lv:state.level,p:rgPoints(),wk:mpWk(),ic:pfIc()}); if(state.rg===r&&r.on){ rgLit(x); RG.err=false; await rgPlan(r); } }catch(e){ RG.err=true; } RG.vol=false; rgMontre(); }
// l'aménagement ne part que s'il a changé depuis le dernier envoi. Un refus n'empêche pas le classement : on réessaie au prochain passage
async function rgPlan(r){ if(mode!=='play'||showBak) return; const d=mpSnap(); delete d.n; const j=JSON.stringify(d); let h=7; for(let i=0;i<j.length;i++) h=(h*31+j.charCodeAt(i))|0; if(r.h===h&&RG.moi&&RG.moi.v) return; try{ await rgAppel('plan',{s:r.s,d}); if(state.rg===r){ r.h=h; if(RG.moi) RG.moi.v=true; if(RG.L) for(const p of RG.L) if(p.me) p.v=true; } }catch(e){} }
// la fiche d'un vrai joueur, au format des bistrots de la Ville : c'est elle que lisent la visite (mpVisit) et la carte du bandeau
const rgFiche=id=>{ const p=rgVu()&&RG.L.find(q=>q.id===id); return p?Object.assign(mpClean({id:p.id,n:p.n,lv:p.lv,p:p.p}),{rg:1,me:p.me,v:p.v,ic:p.ic}):null; };
const rgVisite=id=>{ const f=rgFiche(id); return rgAppel('visite',{s:state.rg.s,id:id.slice(2)}).then(x=>Object.assign({},x.d,{n:f?f.n:''})); };
function rgCarte(p){ const i=RG.L.findIndex(q=>q.id===p.id)+1; return `<div class="vCard"><div class="vcH"><span class="rgI">${pfImg(p.me?pfIc():p.ic)}</span><div><b translate="no">${mpEsc(p.n)}</b><span>${p.me?'Ton bistrot':'Joueur'}</span></div><em>Niv. ${p.me?state.level:p.lv}</em></div><div class="vcS"><i><b>${fmt(p.p)}</b>points</i><i><b>${i}<small>e</small></b>cette semaine</i></div>${p.me?'':`<div class="vcB">${p.v?`<button class="b sm" data-a="vvisit" data-v="${mpEsc(p.id)}">Visiter</button>`:''}</div>`}</div>`; }
const rgMontre=()=>{ if(ui.panel==='ville'&&ui.tab==='rang'&&MP.sub==='v') mpLive(); };
Object.assign(ACT,{
 rgon:()=>{ const r=rgS(); if(!r.s){ const a=new Uint8Array(20); crypto.getRandomValues(a); r.s=Array.from(a,x=>x.toString(16).padStart(2,'0')).join(''); } r.on=1; r.bye=0; r.s0=state.served||0; RG.err=false; save(); sfx('level'); rgEnvoie(); },
 rgoff:()=>{ if(!ui.rgq){ ui.rgq=true; return; } ui.rgq=false; const r=state.rg; if(!r) return; r.on=0; RG.L=RG.moi=null; save();      // la clé reste jusqu'à ce que le serveur confirme : sans réseau, le retrait est retenté
  r.bye=1; rgRetrait(); },
 rgsig:v=>{ if(RG.sig[v]||!rgOn()) return; RG.sig[v]=1; rgAppel('signale',{s:state.rg.s,id:v.slice(2)}).catch(()=>{ delete RG.sig[v]; }); toast('Merci, ce nom est signalé.'); },
 rgmaj:()=>{ rgEnvoie(); } });
function rgRetrait(){ const r=state.rg; if(!r||!r.bye||r.on||!r.s||!RG_URL) return; if(RG.vol){ setTimeout(rgRetrait,1000); return; }      // un envoi en route arriverait après l'effacement
 rgAppel('retrait',{s:r.s}).then(()=>{ if(state.rg===r&&!r.on){ state.rg={}; save(); toast('Tu as quitté le classement : ta fiche est effacée.'); } }).catch(()=>{}); }
function rgHTML(){ rgVif(); if(rgOn()&&!RG.vol&&Date.now()-RG.t>3e4) setTimeout(rgEnvoie,0);      // l'ouvrir le met à jour
 if(!rgOn()) return `<div class="row col vIntro"><div class="info"><div class="t">Compare-toi à de vrais joueurs</div><div class="sub">Si tu participes, le jeu envoie le nom de ton bistrot, ton icône, ton niveau, tes points de la semaine et l’aménagement de ta salle. Les autres joueurs les voient et peuvent visiter ton bistrot. Rien d’autre ne part, et tu peux te retirer quand tu veux.</div></div><div class="oBt"><button class="b green" data-a="rgon">Participer</button></div></div><p class="center sub">Un client servi vaut un point, à partir du moment où tu participes. Le classement repart de zéro chaque lundi.</p>`;
 let h=''; if(!RG.L) h+=RG.err?'<p class="center sub">Le classement ne répond pas pour l’instant.</p><p class="center"><button class="b sm" data-a="rgmaj">Réessayer</button></p>':'<p class="center sub">Le classement arrive…</p>';
 else{ const row=(p,i)=>`<div class="vR rgR${p.me?' me':''}"><i class="vRk">${i}</i><span class="rgI">${pfImg(p.me?pfIc():p.ic)}</span><div><b translate="no">${mpEsc(p.n)}</b><span>Niv. ${p.me?state.level:p.lv}</span></div><em>${fmt(p.p)}</em>${p.me||!p.v?'':`<button class="b sm" data-a="vvisit" data-v="${mpEsc(p.id)}">Visiter</button>`}${p.me?'':`<button class="rgF" data-a="rgsig" data-v="${mpEsc(p.id)}" aria-label="Signaler ce nom" ${RG.sig[p.id]?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h12l-2.500 4L17 12H5"/></svg></button>`}</div>`;
  h+=RG.L.map((p,i)=>row(p,i+1)).join(''); if(RG.moi&&!RG.L.some(p=>p.me)) h+='<p class="center sub">…</p>'+row(RG.moi,RG.moi.rang); if(RG.err) h+='<p class="center sub">Le classement ne répond pas pour l’instant.</p>'; }
 return h+`<p class="center"><button class="b alt sm" data-a="rgoff">${ui.rgq?'Sûr ? Ta fiche sera effacée':'Me retirer du classement'}</button></p>`; }
// la mention « Hors ligne : voisins du jeu » serait fausse au-dessus de vrais joueurs
if(RG_URL){ const f=mpPanel; mpPanel=function(){ const o=f(); if(ui.tab==='rang'&&MP.sub==='v') o.html=o.html.replace(/<span class="vNet [^>]*>[^<]*<\/span>/,'<span></span>'); return o; }; }
// l'onglet « Vrais joueurs », en tête des classements de la Ville, seulement quand un serveur existe
if(RG_URL){ MP.sub='v'; const f=mpRankHTML; mpRankHTML=function(){ const v=MP.sub==='v', seg=`<button class="${v?'on':''}" data-a="vsub" data-v="v">Vrais joueurs</button>`; const h=f().replace('<div class="oSeg vSeg">','<div class="oSeg vSeg">'+seg); return v?h.slice(0,h.indexOf('</div>')+6)+rgHTML():h; };
 // toutes les cinq minutes, écran allumé ; un premier envoi peu après l'ouverture du jeu
 setInterval(()=>{ try{ if(!state||document.hidden) return; if(state.rg&&state.rg.bye&&!state.rg.on){ if(Date.now()-RG.t>6e4){ RG.t=Date.now(); rgRetrait(); } return; } if(rgOn()&&Date.now()-RG.t>(RG.L&&!RG.err?3e5:12e4)) rgEnvoie(); }catch(e){ console.warn('rang',e); } },5000); }
