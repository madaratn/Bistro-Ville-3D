/* =========================================================
   L'APPLI ANDROID (v0.99.11)
   - bouton retour du téléphone : ferme ce qui est ouvert (fenêtre, coffre, mini-jeu, mode déco,
     mode « Regarder », visite), sinon « Appuie encore sur retour pour quitter »
   - quand on quitte l'appli (ou qu'on change d'onglet sur le web) : sauvegarde, son en pause
   Le bouton retour passe par le module App de Capacitor (pont natif, sans bibliothèque à charger).
   Si le pont manque, Android garde son comportement habituel.
   ========================================================= */
const APP_CAP=(()=>{ try{ const C=window.Capacitor; return C&&typeof C.getPlatform==='function'&&C.getPlatform()==='android'&&typeof C.addListener==='function'&&typeof C.nativePromise==='function'?C:null; }catch(e){ return null; } })();
let appQuitT=0, appBg=false, appAcWas=false;
function appVis(el){ if(!el||!el.isConnected||el.classList.contains('hide')||el.classList.contains('out')) return false; const cs=getComputedStyle(el); return cs.display!=='none'&&cs.visibility!=='hidden'; }   // sans regarder l'opacité : une fenêtre qui apparaît en fondu compte déjà
function appHint(s){ let e=document.getElementById('appQ'); if(!e){ e=document.createElement('div'); e.id='appQ'; document.body.appendChild(e); }
 e.textContent=s; e.classList.add('on'); clearTimeout(appHint.t); appHint.t=setTimeout(()=>e.classList.remove('on'),2300); }
function appExit(){ try{ save(); }catch(e){} const C=APP_CAP; if(!C) return;
 C.nativePromise('App','exitApp',{}).catch(()=>{ try{ C.nativePromise('App','minimizeApp',{}).catch(()=>{}); }catch(e){} }); }
// ce que fait le bouton retour : la couche du dessus se ferme, comme avec son propre bouton
function appBack(){
 const now=performance.now();
 const quit=()=>{ if(now-appQuitT<2500){ appQuitT=0; appExit(); return; } appQuitT=now; appHint('Appuie encore sur retour pour quitter le jeu'); };
 try{
  const rw=document.getElementById('rw'); if(rw&&rw.classList.contains('on')){ rewardNext(); return; }   // coffre : comme un toucher
  const mg=document.getElementById('mg');
  if(mg&&appVis(mg)){ const q=mg.querySelector('[data-m="quit"]'); if(q&&appVis(q)) mgAct('quit'); return; }   // mini-jeu : seulement entre deux parties
  const ti=document.getElementById('title');
  if(ti&&appVis(ti)){ const b=ti.querySelector('[data-t="back"]'); if(b&&appVis(b)) b.click(); else quit(); return; }
  const tu=document.getElementById('tut');
  if(tu&&appVis(tu)&&tu.classList.contains('tip')){ const n=tu.querySelector('.tuNext'); if(n) n.click(); return; }   // un conseil d'Odette : « Compris »
  if(appVis(document.getElementById('prolog'))||appVis(tu)) return quit();   // prologue, tutoriel : on ne casse pas l'enchaînement
  if(ui.panel&&appVis(document.getElementById('modal'))){ closeModal(); return; }
  if(scOn) return quit();   // une scène de l'histoire : rien à fermer
  if(mode==='edit'){ exitEdit(); return; }
  // v0.99.42 : en visite (un bistrot voisin, un restaurant témoin), retour ramène chez soi ; pendant le trajet, il ne fait rien
  if(typeof VZ!=='undefined'&&VZ.carte) return;
  if(typeof showBak!=='undefined'&&showBak&&mode==='show'){ showExit(); return; }
  if(typeof watch!=='undefined'&&watch.on){ watchStop(); return; }
  if(typeof visit!=='undefined'&&visit.on){ exitVisit(); return; }
 }catch(e){ console.warn(e); }
 quit();
}
// quitter l'appli (ou cacher l'onglet) : on sauvegarde et on coupe le son ; au retour, le son reprend
function appPause(){ if(appBg) return; appBg=true; try{ save(); }catch(e){} try{ appAcWas=!!(AC&&AC.state==='running'); if(appAcWas) AC.suspend(); }catch(e){} }
function appResume(){ if(!appBg) return; appBg=false; try{ if(appAcWas&&AC&&AC.state==='suspended') AC.resume(); }catch(e){} appAcWas=false; }
try{ document.addEventListener('visibilitychange',()=>{ if(document.hidden) appPause(); else appResume(); }); window.addEventListener('pagehide',()=>{ try{ save(); }catch(e){} }); }catch(e){}
if(APP_CAP){ try{
 APP_CAP.addListener('App','backButton',d=>{ if(d) appBack(); });
 APP_CAP.addListener('App','appStateChange',d=>{ if(!d) return; if(d.isActive===false) appPause(); else if(d.isActive) appResume(); });
 APP_CAP.nativePromise('App','toggleBackButtonHandler',{enabled:true}).catch(()=>{});   // l'appli laisse le retour au jeu seulement une fois l'écoute en place
}catch(e){ console.warn(e); } }
