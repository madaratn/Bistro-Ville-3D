/* =========================================================
   MISES À JOUR AUTOMATIQUES DE L'APPLI ANDROID (v0.99.36) : ce que le jeu en montre
   Le travail est fait par src/maj_noyau.js, lancé avant le jeu (recherche, téléchargement, vérification,
   installation, retour en arrière si la nouvelle version ne démarre pas). Ici :
   - le jeu dit au noyau qu'il a bien démarré (quelques images affichées) ;
   - Réglages → Partie montre où l'on en est, avec « Vérifier » et « Installer » ;
   - une version arrivée pendant qu'on joue s'installe au retour dans l'appli, après une pause de deux minutes
     au moins (ou au prochain lancement) : jamais en plein service.
   Sur le web, rien de tout cela : la page est à jour à chaque visite.
   ========================================================= */
const MAJ=(()=>{ try{ const m=window.__maj; return m&&m.actif?m:null; }catch(e){ return null; } })();
let majT=0, majDit='';
function majSub(){ const m=MAJ, e=m.etat;
 if(e==='cherche') return 'Recherche d’une nouvelle version…';
 if(e==='charge') return `Téléchargement de la nouvelle version : ${m.pct} %`;
 if(e==='installe'||e==='bascule') return 'Installation de la nouvelle version…';
 if(m.pret) return 'Une nouvelle version est prête. Elle s’installera au prochain lancement du jeu, ou tout de suite avec ce bouton.';
 if(m.res==='net') return 'Pas de connexion pour l’instant : le jeu réessaiera tout seul.';
 if(m.res==='err') return 'Le téléchargement n’a pas abouti : le jeu réessaiera tout seul.';
 if(m.res==='apk') return 'La nouvelle version a besoin de la nouvelle appli : il faut l’installer une fois.';
 if(m.res==='rate') return 'La dernière version n’a pas démarré sur ce téléphone : le jeu garde celle-ci en attendant la suivante.';
 if(m.res==='ok') return 'Le jeu est à jour. Il se met à jour tout seul, sans réinstaller l’appli.';
 return 'Le jeu se met à jour tout seul, sans réinstaller l’appli.'; }
function majHTML(){ if(!MAJ) return ''; const occ=!!MAJ.etat;
 const btn=MAJ.pret&&!occ?'<button class="b sm green" data-a="majInst">Installer</button>':`<button class="b sm alt" data-a="majVerif" ${occ?'disabled':''}>Vérifier</button>`;
 return '<h3>Mises à jour</h3>'+oRow('Mises à jour automatiques',majSub(),btn); }
{ const f=optSaveHTML; optSaveHTML=function(){ const h=f(), m=majHTML(), k='<h3>Danger</h3>'; return m&&h.includes(k)?h.replace(k,m+k):h+m; }; }
ACT.majVerif=()=>{ if(MAJ){ sfx('pop'); MAJ.verifier(true); } };
ACT.majInst=()=>{ if(MAJ){ sfx('pop'); MAJ.installer(); } };
{ const f=avisReport; avisReport=function(){ let s=f(); try{ if(MAJ) s+=(s.endsWith('\n')?'':'\n')+'Mises à jour : '+MAJ.infos()+'\n'; }catch(e){} return s; }; }
// le message qui suit une installation (ou un retour en arrière), une fois l'écran de chargement parti
function majNote(){ const n=MAJ.note; if(!n) return; MAJ.lu();
 const dire=()=>{ if(document.getElementById('splash')){ setTimeout(dire,600); return; }
  setTimeout(()=>{ try{ toast(n.t==='ok'?'Le jeu vient de se mettre à jour.':'La mise à jour n’a pas pu démarrer : le jeu garde la version d’avant.'); }catch(e){} },1800); };
 dire(); }
if(MAJ){
 MAJ.sauver=()=>{ try{ save(); }catch(e){} try{ bkPush(true); }catch(e){} };
 // quelques images affichées, partie chargée : le jeu a démarré
 const t=setInterval(()=>{ try{ if(flowF>=5&&state){ clearInterval(t); MAJ.vivant(); setTimeout(majNote,400); } }catch(e){} },500);
 MAJ.ecouter(m=>{ try{
  if(ui.panel==='settings'&&ui.tab==='partie'&&!document.querySelector('#modal textarea:focus')) renderPanel();
  if(m.note) majNote();
  if(m.pret&&!m.etat&&m.pret!==majDit&&flowF>=5){ majDit=m.pret; toast('Une nouvelle version est prête : elle s’installera au prochain lancement du jeu.'); }
 }catch(e){} });
 // au retour dans l'appli : une version prête s'installe si la pause a duré ; sinon on regarde s'il y a du nouveau
 { const f=appPause; appPause=function(){ const r=f.apply(this,arguments); if(!majT) majT=Date.now(); return r; }; }
 { const f=appResume; appResume=function(){ const r=f.apply(this,arguments); try{ const abs=majT?Date.now()-majT:0; majT=0;
   if(MAJ.pret&&abs>=120000&&!scOn) MAJ.installer(); else MAJ.verifier(false); }catch(e){} return r; }; }
}
