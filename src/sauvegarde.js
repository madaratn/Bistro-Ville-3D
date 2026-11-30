/* =========================================================
   LA SAUVEGARDE AUTOMATIQUE (v0.99.23)
   Sur Android, la partie est recopiée dans les préférences natives (fichier « CapacitorStorage »),
   que la sauvegarde Google d'Android emporte quand le joueur l'a activée. Sur un nouveau téléphone,
   ou après une réinstallation, le jeu la retrouve au premier lancement. Rien ne passe par nous.
   ========================================================= */
const BK={ok:false,t:0,last:'',tm:0,had:(()=>{ try{ return !!localStorage.getItem(SAVE_KEY); }catch(e){ return true; } })()};   // lu avant boot(), qui enregistre tout de suite une partie neuve
const bkCall=(m,o)=>APP_CAP.nativePromise('Preferences',m,o||{});
function bkPush(force){ if(!APP_CAP||!BK.ok) return; const now=Date.now();
 if(!force&&now-BK.t<20000){ if(!BK.tm) BK.tm=setTimeout(()=>{ BK.tm=0; bkPush(true); },20000-(now-BK.t)); return; }
 let v=null; try{ v=localStorage.getItem(SAVE_KEY); }catch(e){} if(!v||v===BK.last) return;
 BK.t=now; BK.last=v; bkCall('set',{key:SAVE_KEY,value:v}).catch(e=>console.warn(e)); }
async function bkBoot(){ if(!APP_CAP) return;
 try{
  if(localStorage.getItem('bv_restored')){ localStorage.removeItem('bv_restored'); setTimeout(()=>{ try{ toast('Partie retrouvée grâce à la sauvegarde de ton téléphone.'); }catch(e){} },2500); }
  if(sessionStorage.getItem('bv_new')){ await bkCall('remove',{key:SAVE_KEY}).catch(()=>{}); }      // nouvelle partie voulue : on oublie l'ancienne copie
  else if(!BK.had){                                                         // rien sur l'appareil : un nouveau téléphone, ou une réinstallation ?
   const r=await bkCall('get',{key:SAVE_KEY}), v=r&&r.value; let o=null; try{ o=v?JSON.parse(v):null; }catch(e){}
   if(o&&o.v===1){ wiping=true; localStorage.setItem(SAVE_KEY,v); localStorage.setItem('bv_restored','1'); location.reload(); return; } }
 }catch(e){ console.warn(e); }
 BK.ok=true; bkPush(true); }
{ const f=save; save=function(){ const r=f.apply(this,arguments); try{ if(!wiping) bkPush(false); }catch(e){} return r; }; }
{ const f=appPause; appPause=function(){ const r=f.apply(this,arguments); try{ bkPush(true); }catch(e){} return r; }; }
{ const f=optSaveHTML; optSaveHTML=function(){ let h=f(); if(APP_CAP) h=h.replace('<h3>Sauvegarde</h3>','<h3>Sauvegarde</h3><p class="sub">Ta partie est aussi copiée dans la sauvegarde Google de ton téléphone. Sur un nouveau téléphone (même compte Google, sauvegarde activée dans les réglages d’Android), le jeu la retrouve tout seul.</p>'); return h; }; }
setTimeout(()=>{ bkBoot(); },0);
