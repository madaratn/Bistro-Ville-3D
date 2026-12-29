/* =========================================================
   LE MODE LÉGER, PLUS BEAU (v0.99.58)
   Sans les effets d'image, trois choses manquaient : les bords étaient en escalier, les personnages et les meubles flottaient (aucune ombre au
   sol) et les couleurs étaient ternes. Chacune revient ici par le chemin le moins cher :
   - bords : l'anticrénelage de la puce graphique (GL_AA) et une image un peu plus fine (lgFin) ; si le téléphone peine, elle redevient comme avant ;
   - ombres : une tache douce sous chacun, toutes dessinées en une seule fois ;
   - couleurs : le réglage de src/image.js, fait directement par chaque matière (aussi quand le joueur coupe les effets).
   ========================================================= */
// --- les couleurs : mêmes valeurs que le mélange final de src/image.js (sat, con, warm)
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 'vec3 CustomToneMapping( vec3 color ) { float l=dot(color,vec3(.2126,.7152,.0722)); color=mix(vec3(l),color,1.14); color=(color-.18)*1.05+.18; color*=vec3(1.03,1.,.97); return ACESFilmicToneMapping(max(color,vec3(0.))); }');
const lgDirect=()=>LITE||!GFX.on||!GFX.ok;      // l'image va droit à l'écran, sans mélange final

// --- les ombres au sol
const LG={me:null,n:0,max:0,m:new THREE.Matrix4()};
function lgToile(max){ const t=LG.me?LG.me.material.map:canvasTex(64,64,x=>{ const g=x.createRadialGradient(32,32,0,32,32,32); for(const [p,a] of [[0,1],[.35,.82],[.65,.34],[.85,.08],[1,0]]) g.addColorStop(p,`rgba(58,34,14,${a})`); x.clearRect(0,0,64,64); x.fillStyle=g; x.fillRect(0,0,64,64); });
 const old=LG.me, me=LG.me=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),old?old.material:new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),max);
 me.frustumCulled=false; me.matrixAutoUpdate=false; me.renderOrder=-1; me.raycast=()=>{}; me.instanceMatrix.setUsage(THREE.DynamicDrawUsage); LG.max=max; if(old){ scene.remove(old); old.geometry.dispose(); old.dispose(); } scene.add(me); }
function lgTache(x,y,z,w,d){ if(LG.n>=LG.max) return; const e=LG.me.instanceMatrix.array, i=LG.n++*16; e.fill(0,i,i+16); e[i]=w; e[i+5]=1; e[i+10]=d; e[i+12]=x; e[i+13]=y; e[i+14]=z; e[i+15]=1; }
const _lgB=new THREE.Box3();
// la place d'un meuble au sol, mesurée une fois par meuble, dans son propre repère (les objets plats n'en ont pas besoin)
function lgPied(g){ if(g.userData.lgP===undefined){ const p=g.position.clone(), r=g.rotation.y; g.position.set(0,0,0); g.rotation.y=0; g.updateMatrixWorld(true); _lgB.setFromObject(g); g.position.copy(p); g.rotation.y=r; g.updateMatrixWorld(true);
  g.userData.lgP=_lgB.isEmpty()||_lgB.max.y<.12?null:[(_lgB.min.x+_lgB.max.x)/2,(_lgB.min.z+_lgB.max.z)/2,_lgB.max.x-_lgB.min.x,_lgB.max.z-_lgB.min.z]; } return g.userData.lgP; }
function lgOmbres(){ const on=LITE&&!visit.on&&!cine; if(!on){ if(LG.me) LG.me.visible=false; return; }
 const veut=aObjs.size+fObjs.size; if(!LG.me||veut>LG.max) lgToile(Math.max(320,Math.ceil(veut*1.5))); LG.me.visible=true; LG.n=0;
 for(const o of fObjs.values()){ if(o.g.visible===false) continue; const P=lgPied(o.g); if(!P) continue; const r=o.g.rotation.y, c=Math.cos(r), s=Math.sin(r), w=Math.abs(c)*P[2]+Math.abs(s)*P[3], d=Math.abs(s)*P[2]+Math.abs(c)*P[3];
  lgTache(o.g.position.x+P[0]*c+P[1]*s+.07,.012,o.g.position.z-P[0]*s+P[1]*c-.04,w*1.45+.12,d*1.45+.12); }
 if(agentRoot.visible) for(const [a,o] of aObjs){ if(o.on===false||!o.root.visible||a.sitting) continue; const k=o.root.scale.x; lgTache(o.root.position.x+.06,.014,o.root.position.z-.03,.66*k,.52*k); }      // (assis, l'ombre de la chaise suffit)
 LG.me.count=LG.n; LG.me.material.opacity=.5-.14*nightF(); LG.me.instanceMatrix.needsUpdate=true; }

// --- la finesse : plus fine qu'avant, sauf si le téléphone ne suit pas (il est alors revu une semaine plus tard)
const LGF={on:false,t0:0,n:0,lent:0};
try{ const t=+(localStorage.getItem('bv_lgfin')||0); if(t&&Date.now()-t<7*864e5) lgFin=1; LGF.on=LITE&&lgFin>1&&(!navigator.webdriver||localStorage.getItem('bv_res_test')==='1'); }catch(e){}
function lgMesure(now){ if(!LGF.on||!LITE) return; const ok=mode==='play'&&!document.hidden&&!warming&&!ui.panel&&!(typeof titleOn!=='undefined'&&titleOn); if(!ok||!LGF.t0||now-LGF.der>1000){ LGF.t0=ok?now:0; LGF.n=0; LGF.der=now; return; }
 LGF.der=now; LGF.n++; const el=now-LGF.t0; if(el<4000) return; const ips=LGF.n*1000/el; LGF.t0=now; LGF.n=0; LGF.lent=ips<(optG('fps',0)===1?24:42)?LGF.lent+1:0;
 if(LGF.lent>=2){ LGF.on=false; lgFin=1; try{ localStorage.setItem('bv_lgfin',String(Date.now())); }catch(e){} resize(); } }

{ const f=gfxRender; gfxRender=function(){ renderer.toneMapping=lgDirect()?THREE.CustomToneMapping:THREE.ACESFilmicToneMapping; lgMesure(performance.now()); try{ lgOmbres(); }catch(e){ if(!LG.err){ LG.err=1; console.warn('leger',e); } } return f.apply(this,arguments); }; }
