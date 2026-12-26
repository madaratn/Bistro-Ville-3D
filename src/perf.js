/* =========================================================
   FLUIDITÉ (v0.99.38) : premiers gains, sans rien changer à ce qu'on voit
   Mesure (tools/mesure_perf.py, salle pleine, pleine qualité) : 87 % du temps d'une image part dans la 3D, 3 % dans la
   logique du jeu. Une image demandait environ 1 550 appels de dessin, dont la moitié pour l'ombre du soleil.
   - l'ombre du soleil est recalculée une image sur deux (elle redessine toute la scène) ;
   - les tout petits objets ne projettent plus d'ombre (invisible à l'œil, un appel de dessin chacun) ;
   - les personnages hors de l'écran ne sont plus animés (syncAgents, src/render3d.js) ;
   - sur un écran à 120 ou 144 Hz, le jeu s'en tient à une image sur deux : un rythme régulier, et un téléphone qui chauffe moins.
   ========================================================= */
const PF={n:0,ombre:2,petit:.16,t:0};
// l'ombre : une image sur PF.ombre. Entre deux, la carte d'ombre et sa matrice restent celles du dernier calcul, donc rien ne glisse.
// Le réglage ne vaut que le temps de ce rendu : tout autre dessin fait avec le même moteur retrouve le comportement habituel.
{ const f=gfxRender; gfxRender=function(){ const sm=renderer.shadowMap, au=sm.autoUpdate; try{ if(sm.enabled){ sm.autoUpdate=false; sm.needsUpdate=PF.ombre<=1||(PF.n++%PF.ombre===0); } return f(); } finally{ sm.autoUpdate=au; } }; }
// les petits objets du décor (moins de 16 cm de rayon) ne projettent plus d'ombre : vus une fois, plus jamais reparcourus
function pfOmbres(root){ let n=0; root.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.castShadow||o.userData.pfO) return;      // un objet instancié (pavés, feuillages) compte pour un seul appel et ses copies ont chacune leur taille : on n'y touche pas
  o.userData.pfO=1; const g=o.geometry; if(!g) return;
  if(!g.boundingSphere) g.computeBoundingSphere(); const e=o.matrixWorld.elements, s=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10]));
  if(g.boundingSphere&&g.boundingSphere.radius*s<PF.petit){ o.castShadow=false; n++; } }); return n; }
{ const f=render; render=function(){ const r=f.apply(this,arguments); try{ const now=performance.now(); if(now-PF.t>2500&&!LITE){ PF.t=now; pfOmbres(cityRoot); pfOmbres(staticRoot); } }catch(e){} return r; }; }
