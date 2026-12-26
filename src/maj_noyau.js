/* =========================================================
   MISES À JOUR AUTOMATIQUES DE L'APPLI ANDROID : LE NOYAU (v0.99.36)
   Ce script part avant le jeu, dans la page. Dans l'appli Android seulement, il regarde si une version plus
   récente est publiée (version.json, à côté du jeu en ligne), la télécharge, la vérifie (taille et empreinte
   SHA-256), l'écrit dans le dossier privé de l'appli, puis demande à l'appli de servir le jeu depuis ce dossier
   (module WebView de Capacitor, présent dans toutes les applis déjà installées : rien à changer côté Android).
   Garde-fous :
   - une version téléchargée n'est gardée pour de bon qu'après avoir démarré correctement (le jeu appelle vivant()) ;
     sinon l'appli revient d'elle-même à la version d'avant, et après deux ratés cette version est laissée de côté ;
   - sans réseau, ou si le serveur tarde, le jeu démarre comme d'habitude et la recherche continue derrière ;
   - jamais de retour vers une version plus ancienne ; une appli réinstallée repart de la version qu'elle contient.
   Le jeu (src/maj.js) ne fait qu'afficher : écran de chargement, Réglages, messages.
   Ce noyau ne dépend pas du reste du jeu : une version dont le jeu serait cassé saurait encore revenir en arrière.
   ========================================================= */
(function(){
'use strict';
var V="__MAJ_V__"/*MAJ_V*/, BASE=__MAJ_URL__, CLE='bv_maj', DOSSIER='maj', T0=Date.now();
var R=__MAJ_T__;         // réglages des essais (tests/t_maj.py) : vide dans le jeu publié
var ATTENTE=R.attente||2500,   // au lancement, le jeu attend la réponse du serveur au plus 2,5 s après l'ouverture de la page
    REPIT=400,                 // … et au moins 0,4 s une fois prêt à démarrer
    DL_MAX=R.dlMax||25000,     // … et un téléchargement au plus 25 s ; au-delà le jeu démarre et la suite se fait derrière
    PAUSE=R.pause||600000,     // entre deux recherches faites toutes seules, appli ouverte : 10 minutes
    GARDE=R.garde||60,         // une nouvelle version a 60 s (écran allumé) pour démarrer
    GARDE_ERR=R.gardeErr||20,  // … ou 20 s après une erreur
    RATES=2,                   // ratés de démarrage avant de laisser une version de côté
    BLOCAGE=R.blocage||86400000, // … pour un jour : passé ce délai, elle a droit à un nouvel essai
    DELAI_FICHE=R.delaiFiche||20000,                                  // le site a 20 s pour donner version.json (le jeu, lui, n'attend que 2,5 s)
    REPRISES=R.reprises||[15000,60000,180000,600000,600000,600000];   // après un échec (réseau lent, site en cours de publication) : nouveaux essais, appli ouverte
var M=window.__maj={v:V,actif:false,etat:'',pct:0,res:'',pret:'',dist:'',note:null,essai:false,journal:[],sauver:null};
var C=null, S={}, ecoutes=[], cbBoot=null, libre=false, enCours=null, vivant=false;
try{ var c=window.Capacitor; if(c&&typeof c.getPlatform==='function'&&c.getPlatform()==='android'&&typeof c.nativePromise==='function') C=c; }catch(e){}

function txt(e){ try{ return String(e&&e.message||e).slice(0,120); }catch(x){ return '?'; } }
function log(s){ try{ s=String(s); M.journal.push(s); if(M.journal.length>40) M.journal.shift(); console.log('[maj] '+s); }catch(e){} }
function lire(){ try{ var o=JSON.parse(localStorage.getItem(CLE)||'null'); return o&&typeof o==='object'&&!Array.isArray(o)?o:{}; }catch(e){ return {}; } }
function ecrire(){ try{ localStorage.setItem(CLE,JSON.stringify(S)); }catch(e){} }
function cmp(a,b){ var x=String(a).replace(/^v/,'').split('.'), y=String(b).replace(/^v/,'').split('.');
 for(var i=0;i<Math.max(x.length,y.length);i++){ var p=parseInt(x[i]||'0',10)||0, q=parseInt(y[i]||'0',10)||0; if(p!==q) return p<q?-1:1; } return 0; }
function bonne(v){ return typeof v==='string'&&/^\d{1,4}(\.\d{1,4}){1,3}$/.test(v); }      // sert aussi de nom de dossier
// Les ratés de démarrage, par version : combien (S.rate) et quand le dernier (S.rateQ). Après RATES ratés la version est laissée de
// côté, mais pas pour toujours : elle est réessayée une fois par jour. Sur un téléphone à court de mémoire, l'appli peut tomber au
// démarrage sans que la nouvelle version y soit pour rien (vu sur l'émulateur Android), et une bonne version ne doit pas rester bloquée.
function rates(v){ return +(S.rate&&S.rate[v])||0; }
function bloquee(v){ if(rates(v)<RATES) return false; var t=+(S.rateQ&&S.rateQ[v])||S.rateT||0; return Math.abs(Date.now()-t)<BLOCAGE; }
function rater(v){ if(!S.rate||typeof S.rate!=='object') S.rate={}; if(!S.rateQ||typeof S.rateQ!=='object') S.rateQ={}; S.rate[v]=rates(v)+1; S.rateQ[v]=Date.now(); S.rateT=Date.now(); S.rateV=v; }
function refroidi(v){ return !(S.rateV===v&&S.rateT&&Math.abs(Date.now()-S.rateT)<PAUSE); }   // après un raté, pas de nouvel essai de la même version dans la foulée
function attendre(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); }
function signal(){ M.pret=S.pret&&cmp(S.pret.v,V)>0&&!bloquee(S.pret.v)?S.pret.v:''; M.dist=S.dist||'';
 for(var i=0;i<ecoutes.length;i++){ try{ ecoutes[i](M); }catch(e){} } }
function aff(p){ try{ if(typeof window.__splMaj==='function') window.__splMaj(p); }catch(e){} }   // la ligne de l'écran de chargement
// un appel à l'appli, avec un délai : une réponse qui ne vient pas ne doit rien bloquer
function nat(p,m,o,ms){ return new Promise(function(ok,ko){ var fini=false, t=setTimeout(function(){ if(!fini){ fini=true; ko(new Error(p+'.'+m+' : pas de réponse')); } },ms||15000);
 try{ C.nativePromise(p,m,o||{}).then(function(r){ if(!fini){ fini=true; clearTimeout(t); ok(r); } },function(e){ if(!fini){ fini=true; clearTimeout(t); ko(e instanceof Error?e:new Error(p+'.'+m+' : '+txt(e))); } }); }
 catch(e){ if(!fini){ fini=true; clearTimeout(t); ko(e); } } }); }
function chemin(u){ var s=String(u||''); if(s.indexOf('file://')===0) s=s.slice(7); try{ s=decodeURIComponent(s); }catch(e){} return s; }

// ---------- le jeu attend le noyau pour démarrer, et lui dit quand il a démarré ----------
M.ecouter=function(f){ if(typeof f==='function') ecoutes.push(f); };
// Le jeu appelle avant() quand il est prêt à démarrer. Si le site n'a pas encore répondu, on lui laisse jusqu'à 2,5 s après l'ouverture
// de la page, et au moins un court instant : sur un téléphone lent, la réponse est souvent déjà là, en attente d'être lue.
M.avant=function(cb){ if(libre){ cb(); return; } cbBoot=cb; setTimeout(function(){ if(M.etat==='cherche') liberer(); },Math.max(REPIT,ATTENTE-(Date.now()-T0))); };
function liberer(){ if(libre) return; libre=true; aff(null); var f=cbBoot; cbBoot=null; if(f) setTimeout(f,0); }
M.lu=function(){ M.note=null; if(S.note){ delete S.note; ecrire(); } };
M.vivant=function(){ if(vivant||!M.actif) return; vivant=true; log('jeu démarré');
 if(M.essai){ confirmer(); return; }
 // hors essai : si l'appli sert déjà cette version depuis son dossier, on s'assure qu'elle le retiendra (sans effet sinon)
 nat('WebView','getServerBasePath',{},6000).then(function(r){ var d=r&&r.path; if(typeof d==='string'&&d.slice(-(DOSSIER.length+V.length+2))==='/'+DOSSIER+'/'+V) return nat('WebView','persistServerBasePath',{},6000); }).catch(function(){});
 setTimeout(menage,30000); };
function confirmer(){ nat('WebView','persistServerBasePath',{},8000).then(function(){
  if(S.essai&&S.essai.v===V) delete S.essai; if(S.rate) delete S.rate[V]; if(S.rateQ) delete S.rateQ[V]; S.note={t:'ok',v:V}; ecrire(); M.essai=false; M.note=S.note;
  log('version '+V+' confirmée'); signal(); menage();
 },function(e){ log('confirmation impossible : '+txt(e)); }); }
// les dossiers des versions dépassées sont effacés (on garde celle qui tourne et la plus récente téléchargée)
function menage(){ nat('Filesystem','readdir',{path:DOSSIER,directory:'DATA'}).then(function(r){ var L=(r&&r.files)||[], garde={}; garde[V]=1; if(S.pret) garde[S.pret.v]=1; if(S.essai) garde[S.essai.v]=1;
  for(var i=0;i<L.length;i++){ var n=typeof L[i]==='string'?L[i]:L[i]&&L[i].name; if(n&&!garde[n]) nat('Filesystem','rmdir',{path:DOSSIER+'/'+n,directory:'DATA',recursive:true}).catch(function(){}); } }).catch(function(){}); }

// ---------- une nouvelle version à l'essai : si elle ne démarre pas, retour à la précédente ----------
function garder(){ var vu=0, err=-1;
 window.addEventListener('error',function(){ if(err<0) err=vu; });
 var iv=setInterval(function(){ if(vivant){ clearInterval(iv); return; } if(document.hidden) return; vu++;
  if(vu>=GARDE||(err>=0&&vu-err>=GARDE_ERR)){ clearInterval(iv); revenir(); } },1000); }
function revenir(){ var e=S.essai; if(!e) return; log('la version '+V+' ne démarre pas : retour à la précédente');
 rater(e.v); S.note={t:'retour',v:e.v}; delete S.essai; ecrire();
 var a=e.avant, p=typeof a==='string'&&a.charAt(0)==='/'?nat('WebView','setServerBasePath',{path:a},8000):nat('WebView','setServerAssetPath',{path:'public'},8000);
 p.catch(function(x){ log('retour impossible : '+txt(x)); }); }

// ---------- chercher, télécharger, vérifier, écrire ----------
function charger(u,ms){ var ctl=null, t=0; try{ ctl=new AbortController(); t=setTimeout(function(){ try{ ctl.abort(); }catch(e){} },ms); }catch(e){ ctl=null; }
 return fetch(u,ctl?{cache:'no-store',signal:ctl.signal}:{cache:'no-store'}).then(function(r){ if(!r.ok){ clearTimeout(t); throw new Error('réponse '+r.status); } return {r:r,fin:function(){ clearTimeout(t); }}; },
  function(e){ clearTimeout(t); var x=new Error('réseau : '+txt(e)); x.net=1; throw x; }); }
async function fiche(){ var o=await charger(BASE+'version.json?t='+Date.now(),DELAI_FICHE), m;
 try{ m=await o.r.json(); }catch(e){ var x=new Error('réseau : '+txt(e)); x.net=1; throw x; }finally{ o.fin(); }
 if(!m||!bonne(m.v)||!(m.taille>0&&m.taille<40e6)||!/^[0-9a-f]{64}$/.test(String(m.sha256||''))) throw new Error('version.json illisible');
 return m; }
async function telecharger(u,taille){ var o=await charger(u,180000), r=o.r;
 try{
  if(!r.body||!r.body.getReader){ M.pct=50; return new Uint8Array(await r.arrayBuffer()); }
  var rd=r.body.getReader(), morceaux=[], n=0, vu=-9;
  for(;;){ var x=await rd.read(); if(x.done) break; morceaux.push(x.value); n+=x.value.length;
   if(n>taille){ try{ rd.cancel(); }catch(e){} throw new Error('fichier plus gros que prévu'); }
   var p=Math.min(99,Math.floor(n/taille*100)); M.pct=p; if(p-vu>=4){ vu=p; if(!libre) aff(p); signal(); } }
  var out=new Uint8Array(n), k=0; for(var i=0;i<morceaux.length;i++){ out.set(morceaux[i],k); k+=morceaux[i].length; }
  return out;
 }catch(e){ if(e&&(e.name==='AbortError'||e.name==='TypeError')){ var y=new Error('réseau : '+txt(e)); y.net=1; throw y; } throw e; }
 finally{ o.fin(); } }
async function empreinte(u8){ var h=new Uint8Array(await crypto.subtle.digest('SHA-256',u8)), s=''; for(var i=0;i<h.length;i++) s+=(h[i]<16?'0':'')+h[i].toString(16); return s; }
function b64(u8,a,b){ var s=''; for(var i=a;i<b;i+=0x8000) s+=String.fromCharCode.apply(null,u8.subarray(i,Math.min(b,i+0x8000))); return btoa(s); }
// le dossier d'une version téléchargée est-il bien là, entier, à l'endroit retenu ?
async function dossierBon(p){ try{ var st=await nat('Filesystem','stat',{path:DOSSIER+'/'+p.v+'/index.html',directory:'DATA'},8000);
  return !!st&&st.type!=='directory'&&+st.size===p.n&&chemin(st.uri)===p.d+'/index.html'; }catch(e){ return false; } }
// écrit par morceaux (en base 64, donc octet pour octet), puis relit la taille et l'emplacement
async function ecrireVersion(v,u8){ var dos=DOSSIER+'/'+v, f=dos+'/index.html', PAS=393216;      // 3 × 128 Ko : un multiple de 3, pour la base 64
 try{ await nat('Filesystem','rmdir',{path:dos,directory:'DATA',recursive:true},8000); }catch(e){}
 for(var a=0;a<u8.length;a+=PAS){ var o={path:f,directory:'DATA',data:b64(u8,a,Math.min(u8.length,a+PAS))};
  if(a===0){ o.recursive=true; await nat('Filesystem','writeFile',o,30000); } else await nat('Filesystem','appendFile',o,30000); }
 var st=await nat('Filesystem','stat',{path:f,directory:'DATA'},8000);
 if(!st||+st.size!==u8.length) throw new Error('fichier incomplet sur le téléphone');
 var d=chemin(st.uri); if(d.charAt(0)!=='/'||d.slice(-(f.length+1))!=='/'+f) throw new Error('emplacement inattendu : '+d.slice(0,80));
 return d.slice(0,-('/index.html'.length)); }
async function appliAssezRecente(min){ try{ var i=await nat('App','getInfo',{},6000); return !!i&&bonne(String(i.version||''))&&cmp(i.version,min)>=0; }catch(e){ return false; } }
async function chercher(){ var m=await fiche(); S.dist=m.v; ecrire();
 if(cmp(m.v,V)<=0) return 'ok';
 if(bloquee(m.v)) return 'rate';
 if(m.apk&&!(await appliAssezRecente(String(m.apk)))) return 'apk';
 if(S.pret&&S.pret.v===m.v&&(await dossierBon(S.pret))) return 'pret';
 log('version '+m.v+' trouvée : téléchargement'); M.etat='charge'; M.pct=0; signal();
 if(!libre){ aff(0); setTimeout(function(){ if(M.etat!=='bascule') liberer(); },DL_MAX); }
 var u8=await telecharger(BASE+'index.html?v='+encodeURIComponent(m.v),m.taille);
 if(u8.length!==m.taille) throw new Error('taille '+u8.length+' au lieu de '+m.taille);
 if((await empreinte(u8))!==m.sha256) throw new Error('empreinte différente');
 M.etat='installe'; M.pct=100; signal();
 var d=await ecrireVersion(m.v,u8);
 S.pret={v:m.v,d:d,n:m.taille}; ecrire(); log('version '+m.v+' prête');
 return 'pret'; }
function verifier(force,auDebut){
 if(!M.actif) return Promise.resolve('');
 if(enCours) return enCours;
 if(M.etat==='bascule') return Promise.resolve('');
 if(!force&&!auDebut&&S.vu&&Math.abs(Date.now()-S.vu)<PAUSE) return Promise.resolve(M.res);
 M.etat='cherche'; signal();
 enCours=chercher().then(function(r){ return r; },function(e){ log('recherche : '+txt(e)); return e&&e.net?'net':'err'; }).then(function(r){
  enCours=null; M.res=r; S.res=r; S.vu=Date.now(); ecrire(); M.etat=''; signal();
  if(r==='net'||r==='err') reprendre(); else reprises=0;
  if(r==='pret'&&!libre&&S.pret&&refroidi(S.pret.v)) return basculer(S.pret).then(function(){ return r; });     // le jeu n'a pas encore démarré : on installe tout de suite
  return r; });
 return enCours; }
M.verifier=function(force){ return verifier(!!force,false); };
// Un premier essai raté ne doit pas faire attendre le prochain lancement : on réessaie tout seul, de plus en plus rarement,
// et dès que le téléphone retrouve le réseau. La version trouvée ainsi s'installe au retour dans l'appli ou au lancement suivant.
var reprises=0, repT=0;
function reprendre(){ if(repT||reprises>=REPRISES.length) return; repT=setTimeout(function(){ repT=0; if((M.res==='net'||M.res==='err')&&!M.etat) verifier(true,false); },REPRISES[reprises++]); }
try{ window.addEventListener('online',function(){ if(M.actif&&M.res==='net'&&!M.etat) verifier(true,false); }); }catch(e){}

// ---------- passer à une version téléchargée ----------
async function basculer(p){
 if(!p||M.etat==='bascule') return false;
 if(!(await dossierBon(p))){ log('dossier de la version '+p.v+' introuvable'); if(S.pret&&S.pret.v===p.v){ delete S.pret; ecrire(); } signal(); return false; }
 var avant='public'; try{ var r=await nat('WebView','getServerBasePath',{},6000); if(r&&typeof r.path==='string'&&r.path) avant=r.path; }catch(e){}
 M.etat='bascule'; signal(); if(!libre) aff(100);
 try{ if(typeof M.sauver==='function') M.sauver(); }catch(e){}
 S.essai={v:p.v,d:p.d,de:V,avant:avant,t:Date.now()}; ecrire(); log('passage à la version '+p.v);
 var e0=null; try{ await nat('WebView','setServerBasePath',{path:p.d},8000); }catch(e){ e0=e; }
 if(!e0){ await attendre(8000); e0=new Error('la page ne s’est pas rechargée'); }               // la page se recharge ; si l'on est encore là, rien ne s'est passé
 log('installation impossible : '+txt(e0)); if(S.essai&&S.essai.v===p.v){ delete S.essai; rater(p.v); ecrire(); }
 M.etat=''; M.res='err'; signal(); return false; }
M.installer=function(){ var p=S.pret; if(!M.actif||!p||cmp(p.v,V)<=0||bloquee(p.v)||M.etat==='bascule'||enCours) return Promise.resolve(false); return basculer(p); };
M.infos=function(){ return 'v'+V+(M.essai?' à l’essai':'')+' · '+(M.etat||M.res||'en attente')+(M.pret?' · prête : '+M.pret:'')+(M.dist?' · publiée : '+M.dist:'')+(M.journal.length?' · '+M.journal.slice(-3).join(' / '):''); };

// ---------- au lancement ----------
function lancement(){
 S=lire();
 if(S.essai&&(!bonne(S.essai.v)||typeof S.essai.d!=='string')) delete S.essai;
 if(S.essai){
  if(S.essai.v===V){ M.essai=true; garder(); }
  else { rater(S.essai.v); S.note={t:'retour',v:S.essai.v}; log('la version '+S.essai.v+' n’a pas démarré ('+rates(S.essai.v)+')'); delete S.essai; }
 }
 if(S.pret&&(!bonne(S.pret.v)||typeof S.pret.d!=='string'||cmp(S.pret.v,V)<0||bloquee(S.pret.v))) delete S.pret;
 if(S.rate){ for(var k in S.rate) if(!bonne(k)||cmp(k,V)<0){ delete S.rate[k]; if(S.rateQ) delete S.rateQ[k]; } }                 // les ratés des versions dépassées ne servent plus (celle qui tourne garde les siens tant qu'elle est à l'essai)
 ecrire(); M.res=S.res||''; if(S.note) M.note=S.note; signal();
 log('version '+V+(M.essai?' (à l’essai)':''));
 if(M.essai){ liberer(); return; }                                                               // elle doit d'abord démarrer : rien d'autre pour l'instant
 var p=S.pret, suite=function(){ verifier(false,true).then(liberer,liberer); };
 if(p&&cmp(p.v,V)>0&&refroidi(p.v)){ aff(100); basculer(p).then(suite,suite); }                      // une version déjà téléchargée : elle s'installe avant même que le jeu démarre
 else suite(); }

if(!C||!BASE||typeof fetch!=='function'||!window.crypto||!crypto.subtle||typeof Promise!=='function'){ libre=true; return; }
M.actif=true;
try{ lancement(); }catch(e){ log('lancement : '+txt(e)); liberer(); }
})();
