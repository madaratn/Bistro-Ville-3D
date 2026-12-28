/* =========================================================
   v0.99.12 : PREMIERS CLIENTS, QUALITÉ AUTOMATIQUE, AVIS DES TESTEURS
   ========================================================= */
// --- 1) nouvelle partie : les deux premiers clients arrivent et paient vite (premières pièces en moins d'une minute)
const DEB_N=2;
const debOn=()=>{ try{ return !!(state&&state.debut&&!warming&&dayOf().n===1&&(state.served||0)<DEB_N); }catch(e){ return false; } };
setInterval(()=>{ try{
 if(!debOn()||state.debutC||!isOpen()||mode!=='play'||scBusy()) return;
 if(custs.some(c=>c.st!=='pass'&&c.st!=='leave')){ state.debutC=1; return; }   // quelqu'un est déjà là
 const sx=clamp(DX+(Math.random()<.5?-2:2),0,S-1);   // à deux pas de la porte, pas au bout de la rue
 if(spawnCust(false,{sx,looks:[randLook()]})){ state.debutC=1; spawnT=Math.max(spawnT,5); }
}catch(e){ console.warn(e); } },300);
{ const f=updCust; updCust=function(c,dt){ f(c,dt); if(c.dead||!debOn()) return;
  if(c.st==='menu') c.t-=dt;                     // choisit deux fois plus vite
  else if(c.st==='eat') c.t-=dt*.7;              // mange plus vite
  else if(c.st==='bill'&&!c.billBy&&(c.billT||0)>3&&!incCash()) finishMeal(c);   // paie sans attendre
}; }
{ const f=dishSteps; dishSteps=function(id){ const L=f(id); if(debOn()) for(const s of L) s.t*=.55; return L; }; }   // et la cuisine se dépêche

// --- 2) qualité automatique : si le téléphone peine, on allège petit à petit (jamais si le joueur a réglé lui-même)
const AQ={on:false,fr:0,t0:0,low:0,hold:0};
const AQ_MIN=27;      // images par seconde en dessous desquelles on allège (22 jusqu'à la v0.99.37 : un jeu à 25 restait « un peu lent » sans que rien ne bouge)
const ACT_hd0=ACT.opthd;
try{ AQ.on=!LITE&&((!navigator.webdriver&&localStorage.getItem('bv_qman')!=='1')||localStorage.getItem('bv_aq_test')==='1'); }catch(e){}
for(const k of ['optq','optao','optgfx','optlite','opthd']){ const f=ACT[k]; if(f) ACT[k]=function(){ try{ localStorage.setItem('bv_qman','1'); }catch(e){} AQ.on=false; return f.apply(this,arguments); }; }
{ const f=ACT.opt; ACT.opt=function(v){ if(/^res:/.test(String(v))){ try{ localStorage.setItem('bv_qman','1'); }catch(e){} AQ.on=false; } return f.apply(this,arguments); }; }
function aqStep(){
 if(GFX.aoOn) optAO(false);
 else if(GFX.on){ GFX.on=false; try{ localStorage.setItem('bv_gfx','0'); }catch(e){} }
 else if(HD.on) ACT_hd0();
 else if(optG('res',0)<2) optSet('res',optG('res',0)+1);
 else { try{ localStorage.setItem('bv_lite','1'); }catch(e){} AQ.on=false; toast('Le jeu reste lent sur ce téléphone : le mode léger s’activera au prochain lancement.'); return; }
 let n=0; try{ n=+(localStorage.getItem('bv_aq')||0)+1; localStorage.setItem('bv_aq',String(n)); }catch(e){}
 if(n===1) toast('Graphismes allégés pour que le jeu reste fluide. Tu peux les changer dans Réglages → Image.');
}
function aqFrame(ts){ requestAnimationFrame(aqFrame); if(!AQ.on) return;
 const ok=mode==='play'&&!document.hidden&&!warming&&!(typeof titleOn!=='undefined'&&titleOn)&&!(typeof cine!=='undefined'&&cine)&&!document.getElementById('prolog');
 if(!ok||ts<AQ.hold||!AQ.t0){ AQ.t0=ok&&ts>=AQ.hold?ts:0; AQ.fr=0; return; }
 AQ.fr++; const el=ts-AQ.t0;
 if(el>=6000){ const fps=AQ.fr*1000/el; AQ.t0=ts; AQ.fr=0;
  if(fps<(optG('fps',0)===1?22:AQ_MIN)){      // en mode « 30 images par seconde », l'ancien seuil : le plafond lui-même ne doit pas passer pour une lenteur
    if(typeof resFini==='function'&&!resFini()){ AQ.low=0; return; }      // d'abord la finesse de la 3D, qui se voit moins (src/image.js)
    if(++AQ.low>=2){ AQ.low=0; try{ aqStep(); }catch(e){ console.warn(e); } AQ.hold=ts+4000; AQ.t0=0; } } else AQ.low=0; } }
requestAnimationFrame(aqFrame);

// --- 3) le journal des erreurs (il reste sur l'appareil) et « Ton avis »
const ERR_K='bv_errlog';
let ERRS=null, errT=0;
function errLoad(){ if(!ERRS){ try{ ERRS=JSON.parse(localStorage.getItem(ERR_K)||'[]'); }catch(e){ ERRS=[]; } if(!Array.isArray(ERRS)) ERRS=[]; } return ERRS; }
function errPush(m,src){ try{ const L=errLoad(), msg=String(m||'?').slice(0,220), last=L[L.length-1];
 if(last&&last.m===msg){ last.n=(last.n||1)+1; last.t=Date.now(); }
 else { let d=0; try{ d=dayOf().n; }catch(e){} L.push({t:Date.now(),m:msg,s:String(src||'').slice(0,90),d}); }
 while(L.length>25) L.shift();
 if(!errT) errT=setTimeout(()=>{ errT=0; try{ localStorage.setItem(ERR_K,JSON.stringify(ERRS)); }catch(e){} },2000);
}catch(e){} }
window.addEventListener('error',e=>{ if(e&&e.message) errPush(e.message,((e.filename||'').split('/').pop()||'')+':'+(e.lineno||0)); });
window.addEventListener('unhandledrejection',e=>{ const r=e&&e.reason; errPush('promesse : '+((r&&r.message)||r),''); });
{ const cw=console.warn; console.warn=function(...a){ try{ const x=a.find(v=>v instanceof Error); if(x) errPush(x.message,(String(x.stack||'').split('\n')[1]||'').trim()); }catch(e){} return cw.apply(console,a); }; }
function avisDevice(){ const ua=navigator.userAgent||'', a=/Android ([\d.]+);\s*([^;)]+)/.exec(ua), ch=/Chrome\/(\d+)/.exec(ua);
 return (a?'Android '+a[1]+' · '+a[2].trim():/iPhone|iPad/.test(ua)?'iOS':'ordinateur')+(ch?' · Chrome '+ch[1]:''); }
function avisReport(){ const L=errLoad(); let d=1; try{ d=dayOf().n; }catch(e){}
 const q=LITE?'mode léger':(GFX.on?'effets visuels':'sans effets')+(optG('res',0)?' · résolution '+[100,80,60][optG('res',0)]+' %':'');
 let s=`Chez Odette ${GAME_V} · ${APP_CAP?'appli Android':'navigateur'}\nJour ${d} · niveau ${state.level||1} · ${state.served||0} clients servis\nAppareil : ${avisDevice()}\nÉcran : ${innerWidth}×${innerHeight} · ${q}\n`;
 s+=L.length?`Erreurs récentes (${L.length}) :\n`+L.slice(-12).map(e=>{ const t=new Date(e.t); const p=n=>String(n).padStart(2,'0'); return `- ${p(t.getDate())}/${p(t.getMonth()+1)} ${p(t.getHours())}:${p(t.getMinutes())} · jour ${e.d} · ${e.m}${e.n>1?' (×'+e.n+')':''}${e.s?' · '+e.s:''}`; }).join('\n'):'Aucune erreur enregistrée.';
 return s; }
function copyText(t,ok){ const fb=()=>{ try{ const a=document.createElement('textarea'); a.value=t; a.setAttribute('readonly',''); a.style.cssText='position:fixed;left:-9999px;top:0'; document.body.appendChild(a); a.select(); const r=document.execCommand('copy'); a.remove(); if(r) ok(); else toast('Copie impossible ici.'); }catch(e){ toast('Copie impossible ici.'); } };
 try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok,fb); else fb(); }catch(e){ fb(); } }
function openExt(u){ try{ if(APP_CAP){ location.href=u; return; } const w=window.open(u,'_blank','noopener'); if(!w) toast('Ouvre ce lien dans ton navigateur : '+u.replace(/^https:\/\//,'').split('?')[0]); }catch(e){ toast('Lien impossible à ouvrir ici.'); } }
function avisHTML(){ const n=errLoad().length;
 return `<h3>Ton avis</h3><p class="sub">Un bug, une idée, un moment préféré ? Dis-le à Fargati Production : chaque retour compte.</p>
 <div class="avB"><button class="b" data-a="avisGh">Écrire sur GitHub</button>${APP_CAP?'<button class="b" data-a="avisPlay">Avis sur le Play Store</button>':''}<button class="b alt" data-a="avisCopy">${ui.avisOk?'Rapport copié !':'Copier le rapport'}</button></div>
 <p class="sub">Le rapport contient la version du jeu, ton téléphone et ${n?`les ${n} dernière${n>1?'s':''} erreur${n>1?'s':''}`:'les dernières erreurs (aucune pour l’instant)'}. Rien ne part tout seul : c’est toi qui le colles où tu veux, par exemple dans un message.</p>`; }
ACT.avisGh=()=>{ const body=`**Ce qui s’est passé, ou ton idée :**\n\n\n**Ce que tu attendais :**\n\n\n---\n${avisReport()}`; openExt('https://github.com/madaratn/Bistro-Ville-3D/issues/new?title='+encodeURIComponent('Avis : ')+'&body='+encodeURIComponent(body.slice(0,5000))); };
ACT.avisPlay=()=>openExt('https://play.google.com/store/apps/details?id=com.fargati.chezodette');
ACT.avisCopy=()=>copyText(avisReport(),()=>{ ui.avisOk=true; try{ renderPanel(); }catch(e){} setTimeout(()=>{ ui.avisOk=false; },4000); });
{ const f=optSaveHTML; optSaveHTML=function(){ return avisHTML()+f(); }; }
PANELS.avis=()=>({title:'Ton avis',html:avisHTML()});
PICON.avis=['quiz','#9fe0ff','#3aa0e0','#1f6fa8'];
MORE.push(['avis','Ton avis','quiz','#9fe0ff','#3aa0e0','#1f6fa8']);
