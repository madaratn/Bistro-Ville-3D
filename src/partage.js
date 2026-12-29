/* =========================================================
   v0.99.13 : RAPPELS SUR LE TÉLÉPHONE ET PHOTO DU BISTROT
   Rappels : appli Android seulement, au choix du joueur, au plus un par jour, jamais la nuit (10 h – 20 h).
   Programmés quand on quitte l'appli, effacés quand on revient.
   Photo : la vue du moment, en carte postale (1080 × 1350), à partager ou enregistrer.
   ========================================================= */
// --- rappels
const RAP_IDS=[7101,7102,7103,7104,7105];
const rapOn=()=>!!APP_CAP&&!!state&&state.rap===1;
const rapCall=(m,o)=>APP_CAP.nativePromise('LocalNotifications',m,o||{});
function rapHour(ts){ const d=new Date(ts), h=d.getHours()+d.getMinutes()/60; if(h<10) d.setHours(10,0,0,0); else if(h>=20){ d.setDate(d.getDate()+1); d.setHours(10,0,0,0); } return d.getTime(); }
function rapGarden(){ let best=0; const now=Date.now(); for(const p of (state.garden||[])){ const I=p&&ING[p.k]; if(!I||!I.g) continue; const t=p.at+I.g.t*1000; if(t>now+5*60e3&&(!best||t<best)) best=t; } return best; }
function rapPlan(){ const now=Date.now(), L=[];
 const g=rapGarden(); if(g) L.push({id:7101,at:rapHour(g),title:'Ton potager est prêt',body:'Mamie Odette : « Les légumes n’attendent que toi. Viens les cueillir ! »'});
 L.push(...matRappel());
 if(typeof NOEL_ON!=='undefined'&&NOEL_ON){ const d=new Date(now); d.setDate(d.getDate()+1); d.setHours(10,0,0,0); if(d.getMonth()===11&&d.getDate()<=24) L.push({id:7102,at:d.getTime(),title:'Une case du calendrier t’attend',body:`La case du ${d.getDate()===1?'1er':d.getDate()} décembre est prête à ouvrir chez Odette.`}); }
 L.push({id:7103,at:rapHour(now+24*3600e3),title:'Le bistrot t’attend',body:'Mamie Odette : « Les habitués demandent après toi. On rouvre ? »'});
 L.push({id:7104,at:rapHour(now+72*3600e3),title:'Chez Odette',body:'Pinson a remis le couvert. Il ne manque plus que toi !'});
 L.sort((a,b)=>a.at-b.at); const out=[], days=new Set();
 for(const n of L){ const k=new Date(n.at).toDateString(); if(days.has(k)) continue; days.add(k); out.push(n); }   // jamais plus d'un rappel par jour
 return out; }
function rapCancel(){ if(!APP_CAP) return Promise.resolve(); return rapCall('cancel',{notifications:RAP_IDS.map(id=>({id}))}).catch(()=>{}); }
function rapSchedule(){ if(!rapOn()) return;
 rapCancel().then(()=>{ const L=rapPlan().map(n=>({id:n.id,title:n.title,body:n.body,channelId:'odette',smallIcon:'ic_stat_odette',iconColor:'#e5484d',isExactNotification:false,schedule:{at:new Date(n.at).toISOString(),allowWhileIdle:true}}));
  if(L.length) rapCall('schedule',{notifications:L}).catch(e=>console.warn(e)); }); }
function rapEnable(){ if(!APP_CAP) return;
 rapCall('requestPermissions').then(r=>{
  if(r&&r.display==='granted'){ state.rap=1; save(); rapCall('createChannel',{id:'odette',name:'Rappels de Chez Odette',description:'Potager prêt, calendrier de l’Avent, le bistrot t’attend',importance:3,visibility:1}).catch(()=>{}); toast('Rappels activés : au plus un par jour, jamais la nuit.'); }
  else { state.rap=0; save(); toast('Les notifications sont bloquées : autorise-les pour Chez Odette dans les réglages du téléphone.'); }
  try{ renderPanel(); }catch(e){} })
 .catch(e=>{ console.warn(e); state.rap=0; save(); toast('Les rappels ne marchent pas sur ce téléphone.'); try{ renderPanel(); }catch(_){} }); }
function rapDisable(){ state.rap=0; save(); rapCancel(); toast('Rappels désactivés.'); try{ renderPanel(); }catch(e){} }
{ const f=appPause; appPause=function(){ f(); try{ rapSchedule(); }catch(e){ console.warn(e); } }; }
{ const f=appResume; appResume=function(){ f(); try{ if(rapOn()) rapCancel(); }catch(e){} }; }
function rapHTML(){ if(!APP_CAP) return '';
 return `<h3>Rappels sur le téléphone</h3><p class="sub">Odette te prévient quand ton potager est prêt, quand une case du calendrier t’attend, ou si le bistrot s’ennuie de toi. Au plus un rappel par jour, entre 10 h et 20 h.</p><div class="avB"><button class="b${state.rap===1?' alt':''}" data-a="${state.rap===1?'rapOff':'rapOn'}">${state.rap===1?'Rappels activés · les couper':'Activer les rappels'}</button></div>`; }
ACT.rapOn=()=>rapEnable(); ACT.rapOff=()=>rapDisable();
ACT.rapYes=()=>{ closeModal(); rapEnable(); }; ACT.rapNo=()=>{ state.rap=0; save(); closeModal(); };
{ const f=optGameHTML; optGameHTML=function(){ return f()+rapHTML(); }; }
PANELS.rapask=()=>({title:'Des rappels ?',html:`<div class="phAsk"><img src="${foodThumbs['who:o']||''}" alt=""><p>Mamie Odette : « Tu veux que je te fasse signe quand ton potager est prêt, ou quand une case du calendrier t’attend ? Au plus une fois par jour, et jamais la nuit, promis. »</p></div><div class="avB"><button class="b" data-a="rapYes">Oui, préviens-moi</button><button class="b alt" data-a="rapNo">Non merci</button></div><p class="sub center">Tu pourras changer d’avis dans Réglages → Jeu.</p>`});
PICON.rapask=['quiz','#ffe08a','#f2b33d','#b9772e'];
// on le propose une fois, au jour 3, dans l'appli, quand l'écran est libre
setInterval(()=>{ try{ if(!APP_CAP||state.rap!==undefined||!state.tuto||dayOf().n<3||!tipFree()||performance.now()-tipT<20000) return;
 state.rap=null; save(); openPanel('rapask'); }catch(e){} },2000);

// --- photo du bistrot
const PH={req:null,img:null,busy:false};
{ const f=gfxRender; gfxRender=function(){ f(); if(PH.req){ const cb=PH.req; PH.req=null; let u=null; try{ u=renderer.domElement.toDataURL('image/jpeg',.92); }catch(e){ console.warn(e); } cb(u); } }; }
function phRR(x,X,Y,W,H,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); }
function phFit(x,t,w,size,weight){ let s=size; do{ x.font=`${weight} ${s}px Fredoka,system-ui,sans-serif`; if(x.measureText(t).width<=w) break; s-=2; }while(s>24); return t; }
function phCompose(src,done){ const im=new Image();
 im.onload=()=>{ try{
  const W=1080,H=1350,c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  x.fillStyle='#5e3719'; x.fillRect(0,0,W,H); x.fillStyle='#fff6e6'; phRR(x,22,22,W-44,H-44,30); x.fill();
  const px=52,py=52,pw=W-104,ph=1010; x.save(); phRR(x,px,py,pw,ph,22); x.clip();
  const s=Math.max(pw/im.width,ph/im.height), dw=im.width*s, dh=im.height*s; x.drawImage(im,px+(pw-dw)/2,py+(ph-dh)/2,dw,dh); x.restore();
  x.strokeStyle='rgba(94,55,25,.35)'; x.lineWidth=4; phRR(x,px,py,pw,ph,22); x.stroke();
  const name=state.name||'Chez Odette'; x.fillStyle='#3e2210'; x.textAlign='left'; x.textBaseline='alphabetic'; phFit(x,name,pw-16,66,700); x.fillText(name,px+8,py+ph+94);
  const nSv=state.served||0, jr=dayOf().n, nt=(+(rating||0)).toFixed(1).replace('.',',');
  let sub=nSv>1?`Jour ${jr} · note ${nt} · ${nSv.toLocaleString('fr-FR')} clients servis`:`Jour ${jr} · note ${nt}`;   // avant le 2e client, pas de compteur (« 1 clients »)
  try{ if(LANG!=='fr'){ const t=lgTr(sub); if(t) sub=t; } }catch(e){}   // la légende de la photo, dans la langue du jeu
  x.fillStyle='#8a5730'; phFit(x,sub,pw-16,36,500); x.fillText(sub,px+8,py+ph+148);
  x.textAlign='right'; x.fillStyle='#c0392b'; x.font='700 32px Fredoka,system-ui,sans-serif'; x.fillText('Chez Odette',W-60,H-56);
  x.fillStyle='#a07a55'; x.font='500 22px Fredoka,system-ui,sans-serif'; x.fillText('Fargati Production',W-60,H-28);
  done(c.toDataURL('image/jpeg',.9)); }catch(e){ console.warn(e); done(null); } };
 im.onerror=()=>done(null); im.src=src; }
function phTake(){ if(PH.busy) return; PH.busy=true; closeModal();
 const fail=()=>{ PH.busy=false; PH.req=null; toast('La photo n’a pas pu être prise sur cet appareil.'); };
 const to=setTimeout(fail,4000);
 setTimeout(()=>{ PH.req=u=>{ clearTimeout(to); if(!u) return fail(); phCompose(u,res=>{ PH.busy=false; if(!res) return fail(); PH.img=res; try{ sfx('coin'); }catch(e){} openPanel('photo'); }); }; },300); }
function phCanShare(){ try{ if(APP_CAP) return true; if(!navigator.canShare) return false; return navigator.canShare({files:[new File([new Uint8Array(1)],'x.jpg',{type:'image/jpeg'})]}); }catch(e){ return false; } }
PANELS.photo=()=>({title:'Photo du bistrot',html:PH.img?`<div class="phBox"><img src="${PH.img}" alt="Photo de ton bistrot"></div><div class="avB">${phCanShare()?'<button class="b" data-a="phShare">Partager</button>':''}${phCanSave()?'<button class="b'+(phCanShare()?' alt':'')+'" data-a="phSave">Enregistrer</button>':''}<button class="b alt" data-a="phAgain">Nouvelle photo</button></div><p class="sub center">Astuce : avec le mode « Regarder » (l’œil, en haut), la vue se promène toute seule. Attends un joli cadrage, puis reprends la photo.</p>`:'<p class="center sub">Aucune photo pour l’instant.</p>'});
PICON.photo=['photo','#9fe8c0','#2fae6e','#1c7d4a'];
ICONS.photo='<path d="M4 8h3.2l1.8-2.5h6l1.8 2.5H20v11H4z"/><circle cx="12" cy="13.2" r="3.6"/>';
ACT.phShare=()=>{ const u=PH.img; if(!u) return; const b64=u.split(',')[1];
 if(APP_CAP){ APP_CAP.nativePromise('Filesystem','writeFile',{path:'chez-odette-photo.jpg',data:b64,directory:'CACHE'})
   .then(r=>APP_CAP.nativePromise('Share','share',{title:'Mon bistrot chez Odette',text:'Mon bistrot dans Chez Odette',files:[r.uri],dialogTitle:'Partager ta photo'}))
   .catch(e=>{ const m=String((e&&e.message)||e); if(!/cancel/i.test(m)){ console.warn(e); toast('Partage impossible.'); } }); return; }
 try{ const bin=atob(b64), a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i);
  const f=new File([a],'chez-odette.jpg',{type:'image/jpeg'}); navigator.share({files:[f],title:'Mon bistrot chez Odette'}).catch(e=>{ if(!e||e.name!=='AbortError') ACT.phSave(); }); }catch(e){ ACT.phSave(); } };
// dans la visionneuse d'artefacts, l'enregistrement passe par sa propre demande de confirmation
let PH_DL=null; const PH_CL=()=>{ try{ return !!(window.claude&&typeof window.claude.use==='function'); }catch(e){ return false; } };
try{ if(PH_CL()) window.claude.use('downloads').then(d=>{ PH_DL=d||null; try{ if(ui.panel==='photo') renderPanel(); }catch(e){} }).catch(()=>{}); }catch(e){}
const phCanSave=()=>!APP_CAP&&(!!PH_DL||!PH_CL());
ACT.phSave=()=>{ const u=PH.img; if(!u) return;
 if(PH_DL){ const bin=atob(u.split(',')[1]), a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i);
  PH_DL.save({filename:'chez-odette.jpg',data:a}).then(()=>toast('Photo enregistrée.')).catch(e=>{ const c=e&&e.code; if(c==='declined') return; toast(c==='rate_limited'?'Patiente un instant, puis réessaie.':'Enregistrement impossible ici.'); }); return; }
 try{ const l=document.createElement('a'); l.href=u; l.download='chez-odette.jpg'; document.body.appendChild(l); l.click(); l.remove(); }catch(e){ toast('Appuie longuement sur la photo pour l’enregistrer.'); } };
ACT.phAgain=()=>phTake();
{ const f=ACT.go; ACT.go=function(v){ if(v==='photo'){ closeModal(); phTake(); return; } return f.apply(this,arguments); }; }
MORE.push(['photo','Photo du bistrot','photo','#9fe8c0','#2fae6e','#1c7d4a']);
