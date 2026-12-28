/* =========================================================
   LES PROGRAMMES GRAPHIQUES PRÊTS D'AVANCE (v0.99.49)
   Chaque façon de dessiner (un verre transparent, une bulle, une flamme, la pluie, la nuit…) demande un petit programme à la puce graphique.
   Ils étaient préparés au moment où le jeu en avait besoin : une cinquantaine de petits gels pendant la première journée, bien plus longs
   sur un téléphone modeste. Maintenant :
   - ceux de la première image sont demandés tous ensemble derrière l'écran de chargement (la puce en prépare plusieurs à la fois) ;
   - les autres sont préparés pendant l'écran d'accueil, un par un et sans rien bloquer, essayés une fois sur un objet minuscule, puis gardés.
   ========================================================= */
const PREP={et:0,im:0,t0:0,L:null,i:0,g:null,att:0,par:false,fini:false};      // et : 0 à faire, 1 demandés, 2 prêts
// un objet minuscule pour chaque façon de dessiner que le jeu emploie (tests/t_rendu.py joue les situations et vérifie qu'il n'en manque pas)
function prepTrousse(){ const L=[], T=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1), P=new THREE.PlaneGeometry(1,1), S=o=>new THREE.MeshStandardMaterial(o||{}), B=o=>new THREE.MeshBasicMaterial(o||{}), D2=THREE.DoubleSide, tr={transparent:true}, un={transparent:true,side:D2,depthWrite:false,forceSinglePass:true}; T.needsUpdate=true;
 const C=P.clone(); C.setAttribute('color',new THREE.BufferAttribute(new Float32Array(12).fill(1),3));
 const pose=(o,om)=>{ o.frustumCulled=false; o.castShadow=!!om; o.receiveShadow=true; L.push(o); }, seul=(m,om,geo)=>pose(new THREE.Mesh(geo||P,m),om), lot=(m,coul,om)=>{ const o=new THREE.InstancedMesh(P,m,1); o.setMatrixAt(0,new THREE.Matrix4()); if(coul) o.setColorAt(0,new THREE.Color(1,1,1)); pose(o,om); };
 pose(new THREE.Sprite(new THREE.SpriteMaterial({map:T,transparent:true,depthWrite:false}))); for(const o of [tr,{map:T,...tr},un,{map:T,...un},{},{map:T},{...tr,fog:false}]) seul(B(o)); if(LITE||!GFX.on) for(const o of [{...tr,toneMapped:false},{map:T,toneMapped:false}]) seul(B(o));
 if(!LITE){ seul(M('#8a5a30',{roughness:.61}),1); seul(M('#c9ced4',{metalness:.8,roughness:.31}),1); }
 for(const o of [{},tr,{map:T},{map:T,...tr},{flatShading:true},{side:D2},{map:T,alphaTest:.5},{map:T,normalMap:T,roughnessMap:T}]) seul(S(o),1);
 lot(S(),0,1); lot(S(),1,1); lot(S({flatShading:true}),1,1); lot(S({...tr}),0,1); lot(B({map:T,...tr}),1); seul(S({map:T,alphaTest:.35,side:D2}),1); seul(S({vertexColors:true,side:D2}),1,C);
 pose(new THREE.LineSegments(P,new THREE.LineBasicMaterial({...tr}))); pose(new THREE.Points(P,new THREE.PointsMaterial({map:T,size:1,...tr,depthWrite:false,sizeAttenuation:false}))); return L; }
// demander des programmes avec les vraies lampes, la vraie ombre et la vraie image de travail : ils serviront tels quels
function prepDemande(L,cm,sc,rt){ const av=renderer.getRenderTarget(), M=GFX.on&&!LITE&&GFX.comp&&GFX.comp.img; if(rt||M) renderer.setRenderTarget(rt||M.A);
 try{ renderer.compile({traverse(f){ for(const o of L) f(o); },traverseVisible(){}},cm||camera,sc||scene); } finally{ renderer.setRenderTarget(av); } }
const prepVus=(root,cm)=>{ const L=[]; root.traverseVisible(o=>{ if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&o.layers.test(cm.layers)) L.push(o); }); return L; };
const prepPrets=()=>renderer.info.programs.every(p=>p.isReady());
function prepDebut(){ PREP.t0=performance.now(); try{ PREP.par=!!renderer.getContext().getExtension('KHR_parallel_shader_compile'); }catch(e){}
 if(SD.on) sdImage(); else { lampesMaj(); scene.updateMatrixWorld(); } if(GFX.on&&!LITE&&GFX.ok&&!GFX.comp){ gfxInit(); if(GFX.comp) gfxResize(); }
 prepDemande(prepVus(scene,camera)); }
// la suite, une fois le jeu à l'écran : quelques demandes par image, puis chaque objet est dessiné une fois dès que son programme est prêt
function prepSuite(){ let robot=false; try{ robot=!!navigator.webdriver&&localStorage.getItem('bv_prep_test')!=='1'; }catch(e){} if(robot){ PREP.fini=true; return; }
 if(!PREP.L){ if(document.getElementById('splash')) return; PREP.L=prepTrousse(); const g=PREP.g=new THREE.Group(); g.scale.setScalar(1e-5); g.matrixAutoUpdate=true; for(const o of PREP.L){ o.visible=false; g.add(o); } scene.add(g); PREP.i=0; PREP.j=0; return; }
 PREP.g.position.set(cam.tx,.5,cam.tz); for(const o of PREP.L) if(o.visible){ o.visible=false; o.prep=2; }
 if(PREP.att-->0) return; const pas=PREP.par?3:1; if(PREP.i<PREP.L.length&&(PREP.par||PREP.j>=PREP.i)){ prepDemande(PREP.L.slice(PREP.i,PREP.i+pas)); PREP.i+=pas; if(!PREP.par) PREP.att=6; return; }
 while(PREP.j<Math.min(PREP.i,PREP.L.length)){ const o=PREP.L[PREP.j], p=renderer.properties.get(o.material).currentProgram; if(p&&!p.isReady()) return; PREP.j++; o.visible=true; if(o.castShadow) PF.n=0;      // (l'ombre du soleil est refaite sur cette image-là)
  PREP.att=PREP.par?1:12; return; }
 if(PREP.i>=PREP.L.length&&PREP.j>=PREP.L.length){ PREP.g.visible=false; if(prepActeur()) PREP.fini=true; } }
// les grands personnages des dialogues ont leurs propres lampes, donc leurs propres programmes : Odette, la première à parler, est prête avant sa première phrase
function prepActeur(){ if(!(BUST.on&&BUST.ok&&HD.on)||scOn||BUST.shots) return true;
 if(!PREP.a){ if(BUST.pool.o) return true; PREP.a=1; bustInit(); bustChar('o'); return false; } const c=BUST.pool.o; if(!c) return true;
 if(PREP.a===1){ PREP.a=2; bustSize(16,16); if(BUST.root) BUST.sc.remove(BUST.root); BUST.sc.add(c.o.root); BUST.root=c.o.root; prepDemande(prepVus(BUST.sc,BUST.cm),BUST.cm,BUST.sc,BUST.rt); return false; }
 if(!prepPrets()) return false; const m={act:1,on:true,side:0,ex:''}; bustAnim(c,.1,m); bustRender(c,m); c.E=null; return true; }
{ const f=gfxRender; gfxRender=function(){ if(PREP.et===2){ PREP.im++; if(!PREP.fini) try{ prepSuite(); }catch(e){ console.warn('programmes',e); PREP.fini=true; } return f.apply(this,arguments); }
  try{ if(!PREP.et){ PREP.et=1; prepDebut(); return; } if(performance.now()-PREP.t0<8000&&!prepPrets()) return; }catch(e){ console.warn('programmes',e); }
  PREP.et=2; return f.apply(this,arguments); }; }
// la puce graphique reprise puis rendue par le téléphone : tout est à préparer de nouveau, de la même façon
renderer.domElement.addEventListener('webglcontextrestored',()=>{ PREP.et=0; PREP.i=PREP.j=0; PREP.att=0; PREP.fini=false; if(PREP.L) for(const o of PREP.L) o.visible=false; if(PREP.g) PREP.g.visible=true; });
