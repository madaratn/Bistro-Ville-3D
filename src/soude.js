/* =========================================================
   LE GRAND REGROUPEMENT (v0.99.49) : le même décor, avec bien moins de dessins
   Un téléphone passe surtout son temps à recevoir des ordres de dessin : un par objet et par matière. Une salle pleine à midi en
   demandait 1 200 par image (une chaise : cinq, une table dressée : quarante-cinq, chaque volute de fumée : un).
   Ici, on prépare tout d'avance :
   - une seule matière pour tout ce qui est opaque et uni : couleur, brillance, métal et veinage voyagent avec les sommets ;
   - la ville et la salle sont soudées en quelques grands morceaux. Ce qui bouge (canards, manège, girouettes…) en fait partie aussi :
     chaque pièce mobile a sa « place » dans une petite image qui contient sa position ;
   - les meubles, les plats et les accessoires pareils sont dessinés tous ensemble, en une fois ;
   - la fumée, les étincelles et les étoiles aussi.
   Rien n'est retiré à l'image. Le jeu y perd un peu de mémoire (la géométrie est copiée), pas de détails.
   Une surveillance tourne en fond : si une pièce soudée se met à bouger, elle est rendue à sa liberté et le morceau est refait.
   Pour comparer avec l'ancien affichage : localStorage bv_nosoude=1.
   ========================================================= */
const SD={on:true,err:0,uid:0,lots:{},inst:new Map(),rec:new Map(),extra:new WeakSet(),nomat:new WeakSet(),tard:[],root:null,t:{}};
try{ if(localStorage.getItem('bv_nosoude')==='1') SD.on=false; }catch(e){}
const SD_L=5;                 // la « couche » des pièces dont le dessin est confié au regroupement : la caméra ne les voit pas, le doigt oui
const SD_W=32;                // places par ligne dans l'image des positions (3 points par place)

/* ---------- la matière commune ---------- */
const SD_VS=`attribute vec3 aLp; attribute vec4 aLn; varying vec3 vSdP; varying vec4 vSdN; varying vec2 vSdM; varying vec3 vSdE;
#ifdef SD_SLOT
attribute vec2 aId; uniform highp sampler2D sdT;
ivec2 sdAt(float i){ int k=int(i+.5); return ivec2((k%${SD_W})*3,k/${SD_W}); }
#else
attribute vec4 aEm;
#endif`;
const SD_FS=`varying vec3 vSdP; varying vec4 vSdN; varying vec2 vSdM; varying vec3 vSdE;
float mdH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float mdN(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mdH(i),mdH(i+vec2(1.,0.)),f.x),mix(mdH(i+vec2(0.,1.)),mdH(i+vec2(1.,1.)),f.x),f.y); }`;
// le veinage du bois et le brossé du métal : les mêmes formules que matDetail (src/render3d.js), choisies par sommet
const SD_GRAIN=`float roughnessFactor=vSdM.x;
 { vec3 an=abs(vSdN.xyz); bool gm=vSdN.w<.25; vec2 ab=an.y>.7?vSdP.xz:(an.x>an.z?vSdP.yz:vSdP.yx); if(gm&&an.y<=.7) ab=ab.yx; vec2 q=ab*(gm?vec2(1.6,90.):vec2(2.4,44.));
   float k=1.-smoothstep(.3,1.,fwidth(q.y));
   if(vSdN.w<.75){ if(gm){ float g=mdN(q); diffuseColor.rgb*=1.+(g-.5)*.07*k; roughnessFactor=clamp(roughnessFactor+(g-.5)*.34*k,.05,1.); }
    else { float g=mdN(q)*.62+mdN(q*vec2(2.3,.37)+7.3)*.38; diffuseColor.rgb*=1.+(g-.52)*.26*k; roughnessFactor=clamp(roughnessFactor+(g-.5)*.22*k,.05,1.); } } }`;
const SD_SLOTP=`ivec2 sdA=sdAt(aId.x); vec4 sdX=texelFetch(sdT,sdA,0), sdY=texelFetch(sdT,sdA+ivec2(1,0),0), sdZ=texelFetch(sdT,sdA+ivec2(2,0),0);`;
function sdPatch(m,tex){ const sl=!!tex; if(sl) m.defines=Object.assign({},m.defines||{},{SD_SLOT:''});
 m.onBeforeCompile=sh=>{ if(sl) sh.uniforms.sdT={value:tex};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+SD_VS)
   .replace('#include <color_vertex>','#include <color_vertex>\n { float v=floor(color.a*65535.+.5), h=floor(v/256.); vSdM=vec2((v-h*256.)/255.,h/255.); }')
   .replace('#include <beginnormal_vertex>',sl?SD_SLOTP+`
 vec3 sdC0=vec3(sdX.x,sdY.x,sdZ.x), sdC1=vec3(sdX.y,sdY.y,sdZ.y), sdC2=vec3(sdX.z,sdY.z,sdZ.z), sdNn=normal/max(vec3(dot(sdC0,sdC0),dot(sdC1,sdC1),dot(sdC2,sdC2)),vec3(1e-9));
 vec3 objectNormal=vec3(dot(sdX.xyz,sdNn),dot(sdY.xyz,sdNn),dot(sdZ.xyz,sdNn)); vSdE=texelFetch(sdT,sdAt(aId.y),0).rgb;`:'vec3 objectNormal=vec3(normal); vSdE=aEm.rgb*(aEm.a*8.);')
   .replace('#include <begin_vertex>',sl?'vec4 sdQ=vec4(position,1.); vec3 transformed=vec3(dot(sdX,sdQ),dot(sdY,sdQ),dot(sdZ,sdQ)); vSdP=aLp; vSdN=aLn;':'vec3 transformed=vec3(position); vSdP=aLp; vSdN=aLn;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+SD_FS)
   .replace('#include <roughnessmap_fragment>',SD_GRAIN).replace('#include <metalnessmap_fragment>','float metalnessFactor=vSdM.y;')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vSdE;'); };
 m.customProgramCacheKey=()=>'sd1'; return m; }
const sdMat=tex=>sdPatch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}),tex||null);
function sdDepth(tex){ const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}); m.defines={SD_SLOT:''};
 m.onBeforeCompile=sh=>{ sh.uniforms.sdT={value:tex}; sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>\nattribute vec2 aId; uniform highp sampler2D sdT;\nivec2 sdAt(float i){ int k=int(i+.5); return ivec2((k%${SD_W})*3,k/${SD_W}); }`)
  .replace('#include <begin_vertex>',SD_SLOTP+' vec4 sdQ=vec4(position,1.); vec3 transformed=vec3(dot(sdX,sdQ),dot(sdY,sdQ),dot(sdZ,sdQ));'); };
 m.customProgramCacheKey=()=>'sdd1'; return m; }
let _sdM=null; const sdMatI=()=>_sdM||(_sdM=sdMat(null));      // celle des objets pareils dessinés ensemble
// la même, pour le verre et les bouteilles : la transparence voyage aussi avec les sommets (les plus opaques sont dessinés d'abord)
let _sdV2=null; function sdMatV(){ if(_sdV2) return _sdV2; const m=sdPatch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,transparent:true}),null), f=m.onBeforeCompile; m.onBeforeCompile=sh=>{ f(sh); sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aOp; varying float vSdO;').replace('#include <begin_vertex>','#include <begin_vertex>\n vSdO=aOp;').replace('vSdP=aLp;','vSdO=aOp; vSdP=aLp;'); sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSdO;').replace('float roughnessFactor=vSdM.x;','float roughnessFactor=vSdM.x; diffuseColor.a=vSdO;'); }; m.customProgramCacheKey=()=>'sd1v'; return _sdV2=m; }
const sdVerre=o=>{ const m=o.material, g=o.geometry; return !!(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.sd&&m&&!Array.isArray(m)&&m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&m.transparent&&m.opacity>0&&m.opacity<=1&&m.blending===THREE.NormalBlending&&m.depthWrite&&!m.map&&!m.normalMap&&!m.alphaMap&&!m.vertexColors&&!m.flatShading&&!sdLuit(m)&&!SD.nomat.has(o)&&!SD.nomat.has(m)&&!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&g&&g.attributes.position&&o.renderOrder===0); };

/* ---------- souder des pièces : une liste devient une seule géométrie ---------- */
const sdSorte=m=>m.userData&&m.userData.gr==='wd'?1:m.userData&&m.userData.gr==='mt'?2:0;
const sdLuit=m=>!!(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0);
// peut-on souder cet objet sans changer l'image ? (opaque, uni, matière ordinaire)
function sdOK(o){ const m=o.material, g=o.geometry; if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.isBatchedMesh||o.sd||!m||Array.isArray(m)||!g||!g.attributes.position||o.renderOrder!==0||!o.receiveShadow||SD.nomat.has(o)||SD.nomat.has(m)) return false;
 return !!(m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.transparent&&!m.map&&!m.normalMap&&!m.roughnessMap&&!m.metalnessMap&&!m.alphaMap&&!m.emissiveMap&&!m.bumpMap&&!m.aoMap&&!m.lightMap&&!m.displacementMap&&!m.wireframe&&m.side!==THREE.BackSide&&m.depthTest&&m.depthWrite&&m.visible&&m.fog&&!m.alphaTest&&!m.polygonOffset&&m.toneMapped&&m.envMapIntensity===1&&!m.envMap
  &&(!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')||m.userData.gr)&&!Object.keys(g.morphAttributes).length); }
const sdOKi=o=>{ const m=o.material, g=o.geometry; return !!(m&&m.isMeshStandardMaterial&&!m.transparent&&!m.map&&!m.normalMap&&m.side!==THREE.BackSide&&(!Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')||m.userData.gr)&&g&&g.attributes.position&&o.receiveShadow!==undefined); };
const sdRaw=(a,n)=>{ if(!a.isInterleavedBufferAttribute&&!a.normalized&&a.itemSize===3&&a.array.BYTES_PER_ELEMENT>=4) return a.array; const o=new Float32Array(n*3); for(let i=0;i<n;i++){ o[i*3]=a.getX(i); o[i*3+1]=a.getY(i); o[i*3+2]=a.getZ(i); } return o; };
const _sdN3=new THREE.Matrix3();
// ---- des formes plus légères, à l'œil pareilles : l'écart de silhouette reste sous un tiers de point à l'écran ----
// Une planche aux bords arrondis comptait 588 triangles pour un arrondi de deux centimètres : 44 suffisent, l'éclairage reste doux.
function sdBoite(w,h,d,r,n){ r=Math.min(r,w/2,h/2,d/2); const P=[], N=[], I=[], cs=[], id=(c,i,j)=>cs[c]+i*(n+1)-i*(i-1)/2+j;      // sommet (i,j,n-i-j) du coin c
 for(let c=0;c<8;c++){ const s=[c&1?1:-1,c&2?1:-1,c&4?1:-1]; cs.push(P.length/3); for(let i=0;i<=n;i++) for(let j=0;j<=n-i;j++){ const v=[i,j,n-i-j], l=Math.hypot(...v); [w,h,d].forEach((q,k)=>{ const u=v[k]/l; P.push(s[k]*(q/2-r+u*r)); N.push(s[k]*u); }); } }
 const tri=(a,b,c)=>{ const g=(i,k)=>P[i*3+k], u=[0,1,2].map(k=>g(b,k)-g(a,k)), v=[0,1,2].map(k=>g(c,k)-g(a,k)), x=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; if(Math.hypot(...x)<1e-12) return; const o=[0,1,2].reduce((t,k)=>t+x[k]*(N[a*3+k]+N[b*3+k]+N[c*3+k]),0); if(o>=0) I.push(a,b,c); else I.push(a,c,b); }, quad=(a,b,c,e)=>{ tri(a,b,c); tri(a,c,e); };
 for(let c=0;c<8;c++) for(let i=0;i<n;i++) for(let j=0;j<n-i;j++){ tri(id(c,i,j),id(c,i+1,j),id(c,i,j+1)); if(j<n-i-1) tri(id(c,i+1,j),id(c,i+1,j+1),id(c,i,j+1)); }
 for(let c=0;c<8;c++) for(let k=0;k<n;k++){ if(!(c&1)) quad(id(c,0,k),id(c,0,k+1),id(c|1,0,k+1),id(c|1,0,k)); if(!(c&2)) quad(id(c,k,0),id(c,k+1,0),id(c|2,k+1,0),id(c|2,k,0)); if(!(c&4)) quad(id(c,k,n-k),id(c,k+1,n-k-1),id(c|4,k+1,n-k-1),id(c|4,k,n-k)); }
 for(const s of [0,1]){ quad(id(s,n,0),id(s|2,n,0),id(s|6,n,0),id(s|4,n,0)); quad(id(s*2,0,n),id(s*2|1,0,n),id(s*2|5,0,n),id(s*2|4,0,n)); quad(id(s*4,0,0),id(s*4|1,0,0),id(s*4|3,0,0),id(s*4|2,0,0)); }
 const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); g.setIndex(I); return g; }
// la même forme qu'à sa création ? (sinon elle a été tournée ou étirée depuis, et on n'y touche pas)
function sdPareil(a,b){ const P=a.attributes.position, Q=b.attributes.position; if(P.count!==Q.count) return false; for(let k=0;k<9;k++){ const i=Math.floor(k*(P.count-1)/8); if(Math.abs(P.getX(i)-Q.getX(i))+Math.abs(P.getY(i)-Q.getY(i))+Math.abs(P.getZ(i)-Q.getZ(i))>1e-4) return false; } return true; }
const SD_TOURS=[[.02,6],[.05,10],[.1,14],[.2,18],[.3,24]], sdTours=(r,n)=>{ for(const [R,k] of SD_TOURS) if(r<R) return Math.min(n,k); return n; };      // côtés nécessaires pour un rond de ce rayon
function sdAllege(g,s){ const p=g.parameters, T=g.type, u=g.userData&&g.userData.rb;
 if(u){ const [w,h,d,r]=u; if(!g.boundingBox) g.computeBoundingBox(); const a=g.boundingBox.max, b=g.boundingBox.min; if([a.x-w/2,a.y-h/2,a.z-d/2,b.x+w/2,b.y+h/2,b.z+d/2].some(v=>Math.abs(v)>1e-4)) return null; const q=Math.min(r,w/2,h/2,d/2)*s; return sdBoite(w,h,d,r,q<.035?1:q<.12?2:3); }
 if(!p) return null; let A=null, B=null;
 if(T==='TorusGeometry'){ A=[p.radius,p.tube,p.radialSegments,p.tubularSegments,p.arc]; B=[p.radius,p.tube,Math.min(p.radialSegments,p.tube*s<.012?4:p.tube*s<.03?6:8),Math.max(4,Math.ceil(sdTours(p.radius*s,p.tubularSegments*6.283/p.arc)*p.arc/6.283)),p.arc]; }
 else if(T==='SphereGeometry'){ const k=sdTours(p.radius*s*1.15,p.widthSegments); A=[p.radius,p.widthSegments,p.heightSegments,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength]; if(k<p.widthSegments) B=[p.radius,k,Math.max(3,Math.min(p.heightSegments,Math.ceil(k*.7*Math.max(.5,p.thetaLength/Math.PI)))),...A.slice(3)]; }
 else if(T==='CapsuleGeometry'){ const k=sdTours(p.radius*s*1.15,p.radialSegments); A=[p.radius,p.length,p.capSegments,p.radialSegments]; B=[p.radius,p.length,Math.min(p.capSegments,Math.max(2,Math.round(k*.35))),k]; }
 else if(T==='CylinderGeometry'){ const k=Math.max(3,Math.ceil(sdTours(Math.max(p.radiusTop,p.radiusBottom)*s,p.radialSegments*6.283/p.thetaLength)*p.thetaLength/6.283)); A=[p.radiusTop,p.radiusBottom,p.height,p.radialSegments,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength]; if(k<p.radialSegments) B=[p.radiusTop,p.radiusBottom,p.height,k,...A.slice(4)]; }
 if(!B||A.every((v,i)=>v===B[i])) return null; const C={TorusGeometry:THREE.TorusGeometry,SphereGeometry:THREE.SphereGeometry,CapsuleGeometry:THREE.CapsuleGeometry,CylinderGeometry:THREE.CylinderGeometry}[T]; return sdPareil(g,new C(...A))?new C(...B):null; }
// une forme sans index répète ses sommets : on garde chacun une seule fois
function sdIndexe(g){ const pos=g.attributes.position, nor=g.attributes.normal; if(g.index||!nor||g.attributes.color||pos.count<12) return g; const n=pos.count, A=sdRaw(pos,n), N=sdRaw(nor,n), M=1<<Math.ceil(Math.log2(n*2)), tab=new Int32Array(M).fill(-1), map=new Uint32Array(n), seul=[], K=new Int32Array(n*6);
 for(let i=0;i<n;i++){ let h=17; for(let c=0;c<3;c++){ K[i*6+c]=Math.round(A[i*3+c]*2e4); K[i*6+3+c]=Math.round(N[i*3+c]*400); } for(let c=0;c<6;c++) h=Math.imul(h,31)+K[i*6+c]|0; h=(h^h>>>15)&(M-1); for(;;){ const t=tab[h]; if(t<0){ tab[h]=i; map[i]=seul.length; seul.push(i); break; } let e=true; for(let c=0;c<6;c++) if(K[t*6+c]!==K[i*6+c]){ e=false; break; } if(e){ map[i]=map[t]; break; } h=(h+1)&(M-1); } }
 if(seul.length>n*.8) return g; const P2=new Float32Array(seul.length*3), N2=new Float32Array(seul.length*3); seul.forEach((i,j)=>{ for(let c=0;c<3;c++){ P2[j*3+c]=A[i*3+c]; N2[j*3+c]=N[i*3+c]; } }); const o=new THREE.BufferGeometry(); o.setAttribute('position',new THREE.BufferAttribute(P2,3)); o.setAttribute('normal',new THREE.BufferAttribute(N2,3)); o.setIndex(new THREE.BufferAttribute(map,1)); return o; }
const SDG=new WeakMap();
function sdLeger(g,s){ let C=SDG.get(g); if(!C) SDG.set(g,C=new Map()); const k=Math.round(Math.log2(Math.max(1e-3,s))*2); let r=C.get(k); if(r) return r; try{ r=sdAllege(g,s); }catch(e){ console.warn('forme',e); } r=sdIndexe(r||g); C.set(k,r); return r; }
// chaque pièce : {g géométrie, mat matière, m matrice, cast ombre portée, sl place, em place de sa lumière, loc veinage dans le repère du tout}
function sdGeo(L,lot){ let nv=0, ni=0, grain=false, lum=false;
 for(const p of L){ if(!p.mat.flatShading&&!p.mat.vertexColors) p.g=sdLeger(p.g,p.m.getMaxScaleOnAxis()); const pos=p.g.attributes.position, n=p.g.index?p.g.index.count:pos.count, two=p.mat.side===THREE.DoubleSide?2:1; p.ni=n-n%3; p.flat=!!p.mat.flatShading; p.nv=p.flat?p.ni:pos.count; nv+=p.nv*two; ni+=p.ni*two; if(sdSorte(p.mat)) grain=true; if(!lot&&sdLuit(p.mat)&&p.mat.emissiveIntensity>0) lum=true; }
 const Q=L.some(p=>p.cast)?L.filter(p=>p.cast).concat(L.filter(p=>!p.cast)):L;
 const P=new Float32Array(nv*3), N=new Int16Array(nv*4), C=new Uint16Array(nv*4), I=new (nv>65535?Uint32Array:Uint16Array)(ni), LP=grain?new Uint16Array(nv*4):null, LN=grain?new Int8Array(nv*4):null, ID=lot?new Uint16Array(nv*2):null, EM=lum?new Uint16Array(nv*4):null, OP=L[0]&&L[0].mat.transparent?new Uint8Array(nv):null;
 const H=THREE.DataUtils.toHalfFloat, B=[1e9,1e9,1e9,-1e9,-1e9,-1e9]; let v=0, k=0, nc=0; const T=new Float64Array(18);
 for(const p of Q){ const g=p.g, m=p.mat, n=g.attributes.position.count; if(!g.attributes.normal&&!p.flat) g.computeVertexNormals();
  const A=sdRaw(g.attributes.position,n), Nn=p.flat?null:sdRaw(g.attributes.normal,n), ix=g.index?g.index.array:null, e=p.m.elements, det=p.m.determinant(), neg=det<0, nm=_sdN3.getNormalMatrix(p.m).elements, gr=sdSorte(m), v0=v, k0=k;
  const col=p.col||m.color, vc=m.vertexColors&&g.attributes.color?g.attributes.color:null, q=x=>x<=0?0:x>=1?65535:Math.round(x*65535), R=q(col.r), G=q(col.g), Bl=q(col.b), S2=Math.round(Math.min(1,Math.max(0,m.roughness))*255)+256*Math.round(Math.min(1,Math.max(0,m.metalness))*255);
  const put=(i,x,y,z,nx,ny,nz)=>{ const a=v*3, b=v*4; P[a]=x; P[a+1]=y; P[a+2]=z; const l=32767/(Math.hypot(nx,ny,nz)||1); N[b]=Math.round(nx*l); N[b+1]=Math.round(ny*l); N[b+2]=Math.round(nz*l);
   if(vc){ C[b]=q(col.r*vc.getX(i)); C[b+1]=q(col.g*vc.getY(i)); C[b+2]=q(col.b*vc.getZ(i)); } else { C[b]=R; C[b+1]=G; C[b+2]=Bl; } C[b+3]=S2;
   if(x<B[0]) B[0]=x; if(y<B[1]) B[1]=y; if(z<B[2]) B[2]=z; if(x>B[3]) B[3]=x; if(y>B[4]) B[4]=y; if(z>B[5]) B[5]=z; v++; };
  if(p.flat){ for(let t=0;t<p.ni;t+=3){ for(let c=0;c<3;c++){ const j=t+(neg?[0,2,1][c]:c), i=(ix?ix[j]:j)*3, x=A[i], y=A[i+1], z=A[i+2]; T[c*3]=e[0]*x+e[4]*y+e[8]*z+e[12]; T[c*3+1]=e[1]*x+e[5]*y+e[9]*z+e[13]; T[c*3+2]=e[2]*x+e[6]*y+e[10]*z+e[14]; T[9+c]=i/3; }
    const ax=T[3]-T[0], ay=T[4]-T[1], az=T[5]-T[2], bx=T[6]-T[0], by=T[7]-T[1], bz=T[8]-T[2], nx=ay*bz-az*by, ny=az*bx-ax*bz, nz=ax*by-ay*bx;
    for(let c=0;c<3;c++){ I[k++]=v; put(T[9+c],T[c*3],T[c*3+1],T[c*3+2],nx,ny,nz); } } }
  else { for(let i=0;i<n;i++){ const j=i*3, x=A[j], y=A[j+1], z=A[j+2], a=Nn[j], b=Nn[j+1], c=Nn[j+2]; put(i,e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14],nm[0]*a+nm[3]*b+nm[6]*c,nm[1]*a+nm[4]*b+nm[7]*c,nm[2]*a+nm[5]*b+nm[8]*c); }
   if(neg) for(let t=0;t<p.ni;t+=3){ I[k++]=v0+(ix?ix[t]:t); I[k++]=v0+(ix?ix[t+2]:t+2); I[k++]=v0+(ix?ix[t+1]:t+1); } else if(ix) for(let t=0;t<p.ni;t++) I[k++]=v0+ix[t]; else for(let t=0;t<p.ni;t++) I[k++]=v0+t; }
  if(LP){ if(gr){ for(let i=v0;i<v;i++){ const b=i*4, o=(i-v0)*3; if(p.loc||p.flat){ LP[b]=H(P[i*3]); LP[b+1]=H(P[i*3+1]); LP[b+2]=H(P[i*3+2]); LN[b]=N[b]/258; LN[b+1]=N[b+1]/258; LN[b+2]=N[b+2]/258; } else { LP[b]=H(A[o]); LP[b+1]=H(A[o+1]); LP[b+2]=H(A[o+2]); LN[b]=Nn[o]*127; LN[b+1]=Nn[o+1]*127; LN[b+2]=Nn[o+2]*127; } LN[b+3]=gr===1?64:0; } } else for(let i=v0;i<v;i++) LN[i*4+3]=127; }
  if(EM&&sdLuit(m)&&m.emissiveIntensity>0){ const er=m.emissive.r*m.emissiveIntensity, eg=m.emissive.g*m.emissiveIntensity, eb=m.emissive.b*m.emissiveIntensity, mx=Math.max(er,eg,eb), a=q(mx/8); for(let i=v0;i<v;i++){ const b=i*4; EM[b]=q(er/mx); EM[b+1]=q(eg/mx); EM[b+2]=q(eb/mx); EM[b+3]=a; } }
  if(m.side===THREE.DoubleSide){ const d=v-v0, kk=k-k0; for(let i=0;i<d;i++){ const s=v0+i, t=v+i; for(let c=0;c<3;c++){ P[t*3+c]=P[s*3+c]; N[t*4+c]=-N[s*4+c]; } for(let c=0;c<4;c++) C[t*4+c]=C[s*4+c]; if(LP) for(let c=0;c<4;c++){ LP[t*4+c]=LP[s*4+c]; LN[t*4+c]=LN[s*4+c]; } if(EM) for(let c=0;c<4;c++) EM[t*4+c]=EM[s*4+c]; }
   for(let t=0;t<kk;t+=3){ I[k0+kk+t]=I[k0+t]+d; I[k0+kk+t+1]=I[k0+t+2]+d; I[k0+kk+t+2]=I[k0+t+1]+d; } v+=d; k+=kk; }
  if(ID) for(let i=v0;i<v;i++){ ID[i*2]=p.sl; ID[i*2+1]=p.em||0; }
  if(OP) for(let i=v0;i<v;i++) OP[i]=Math.round(m.opacity*255);
  p.k0=k0; p.k1=k; if(p.cast) nc=k; }
 const g=new THREE.BufferGeometry(), at=(n,a,s,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,s,z));
 at('position',P,3); at('normal',N,4,true); at('color',C,4,true); if(LP){ const b=new THREE.BufferAttribute(LP,4); b.isFloat16BufferAttribute=true; g.setAttribute('aLp',b); at('aLn',LN,4,true); } if(ID) at('aId',ID,2); if(EM) at('aEm',EM,4,true); if(OP) at('aOp',OP,1,true);
 g.setIndex(new THREE.BufferAttribute(I,1)); g.boundingBox=new THREE.Box3(new THREE.Vector3(B[0],B[1],B[2]),new THREE.Vector3(B[3],B[4],B[5])); g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere()); g.userData.nc=nc; return g; }
// l'ombre du soleil ne dessine que les pièces qui en portent une : elles sont rangées en premier
function sdOmbre(me){ const g=me.geometry, nc=g.userData.nc; me.castShadow=nc>0&&!LITE; me.receiveShadow=true; me.onBeforeShadow=()=>{ g.setDrawRange(0,nc); }; me.onAfterShadow=()=>{ g.setDrawRange(0,Infinity); }; }
const _sdM4=new THREE.Matrix4();
function sdRel(n,base){ const m=new THREE.Matrix4(); if(n===base) return m; m.copy(n.matrix); for(let q=n.parent;q&&q!==base;q=q.parent) m.premultiply(q.matrix); return m; }

/* ---------- les grands morceaux : la ville et la salle ---------- */
// tout ce que le jeu garde en main est peut-être animé : on fouille ses listes, et ces objets-là gardent une place à eux
function sdRefs(out,v,d,vu){ if(!v||typeof v!=='object'||d>6) return; if(v.isObject3D){ if(!out.has(v)){ out.add(v); sdRefs(out,v.userData,d+1,vu); } return; } if(v.isMaterial||v.isTexture||v.isBufferGeometry||ArrayBuffer.isView(v)||v.nodeType||vu.has(v)) return; vu.add(v);
 if(Array.isArray(v)||v instanceof Set) for(const x of v) sdRefs(out,x,d+1,vu); else if(v instanceof Map) for(const x of v.values()) sdRefs(out,x,d+1,vu); else for(const k in v) if(k!=='walkers') sdRefs(out,v[k],d+1,vu); }
function sdMobiles(kind){ const out=new Set(), vu=new Set(); if(kind==='ville'){ sdRefs(out,city,0,vu); sdRefs(out,life,0,vu); } else sdRefs(out,statAnim,0,vu); return out; }
const SD_CELL=16;
function sdSoude(kind){ const root=kind==='ville'?cityRoot:staticRoot, t0=performance.now(); sdLibere(kind,true); if(!root.children.length) return;
 root.updateMatrixWorld(true); try{ viewTag(); }catch(e){} root.updateMatrixWorld();
 const dyn=sdMobiles(kind); dyn.delete(root); const isDyn=n=>dyn.has(n)||SD.extra.has(n);
 const nodes=[null,root], idx=new Map(), slot=n=>{ let i=idx.get(n); if(i===undefined){ i=nodes.length; nodes.push(n); idx.set(n,i); } return i; };
 const l={kind,root,nodes,R:[],V:[],ves:[],me:[],wn:[],wd:null,wi:0,mats:new Map()}, lot=[], cells=new Map(), W=new Set(), vis=new Map(), pris=[];
 const tagOf=o=>kind==='ville'?o.userData.side:o.userData.wall, murs=[], _b=new THREE.Box3(), _t=new THREE.Vector3();
 // un mur, une haie, un immeuble qui s'efface quand la caméra passe derrière : une place par groupe, que viewUpdate allume et éteint
 const groupe=top=>{ const u=top.userData, t=tagOf(top); if(!t||t==='-') return 1; const k=t==='a'?'a'+u.az.toFixed(3)+'|'+u.azW:t; let n=vis.get(k); if(!n){ n=new THREE.Object3D(); n.userData=kind==='ville'?{side:t,az:u.az,azW:u.azW,sdV:1}:{wall:t,az:u.az,azW:u.azW,sdV:1}; n.visible=top.visible; n.matrixAutoUpdate=false; root.add(n); l.V.push(n); vis.set(k,n); } return slot(n); };
 const walk=(n,sl,base,top,libre)=>{ if(!(n===top&&libre)&&!n.visible&&!isDyn(n)) return; if(isDyn(n)){ sl=slot(n); base=n; }
  if(sdOK(n)){ const m=sdRel(n,base), g=n.geometry; if(Math.abs(m.determinant())>1e-12){ if(!g.boundingSphere) g.computeBoundingSphere(); const c=g.boundingSphere.center.clone().applyMatrix4(m), r=g.boundingSphere.radius*m.getMaxScaleOnAxis();
    const p={g,mat:n.material,m,cast:n.castShadow&&r>=PF.petit,sl,em:sdLuit(n.material)?slot(n.material):0,z:c.x+c.z+c.y*.6}; pris.push(n);
    if(sl===1&&kind==='ville'&&r<SD_CELL){ const k=Math.floor(c.x/SD_CELL)+','+Math.floor(c.z/SD_CELL); let L=cells.get(k); if(!L) cells.set(k,L=[]); L.push(p); } else lot.push(p);
    l.mats.set(n.material,1); for(let q=n;q&&q!==base&&q!==root;q=q.parent) W.add(q); } }
  for(const c of n.children) walk(c,sl,base,top,libre); };
 const tops=root.children.filter(o=>{ if(o.userData.sdV||o.userData.sdL||o.isInstancedMesh) return false; let peau=false; o.traverse(q=>{ if(q.isSkinnedMesh) peau=true; }); return !peau; });
 // les bâtiments : ce qui est dedans (poutres du bas, dalle) s'efface avec eux au lieu de rester posé dans l'herbe
 if(kind==='ville') for(const top of tops) if(tagOf(top)==='a'&&!isDyn(top)){ _b.setFromObject(top); _b.getSize(_t); if(_t.x>1.4&&_t.y>1.4&&_t.z>1.4) murs.push({b:_b.clone().expandByScalar(.3),n:nodes[groupe(top)]}); }
 for(const top of tops){ const t=tagOf(top); let sl=groupe(top); if(sl===1&&murs.length&&!isDyn(top)&&top.visible){ _b.setFromObject(top); if(!_b.isEmpty()) for(const m of murs) if(m.b.containsBox(_b)){ sl=slot(m.n); break; } } walk(top,sl,null,top,!!t&&t!=='-'); }
 if(!pris.length) return;
 // les petites séries (volets, rebords, jardinières, pierres du muret) étaient un dessin chacune : leurs copies rejoignent le morceau, avec la place de leur maison
 if(kind==='ville') for(const im of root.children.slice()){ if(!im.isInstancedMesh||im.count>=300||im.count<2||im.geometry.type==='IcosahedronGeometry'||im.geometry.type==='CylinderGeometry'||!sdOKi(im)) continue;      // (la forêt reste à part : elle est triée selon le champ, voir sdVerdure)
   const C=im.instanceColor, g=im.geometry, mt=im.material; if(!g.boundingSphere) g.computeBoundingSphere(); if(im.geometry.attributes.position.count*im.count>40000) continue;
  for(let i=0;i<im.count;i++){ const m=new THREE.Matrix4(); im.getMatrixAt(i,m); const c=g.boundingSphere.center.clone().applyMatrix4(m), r=g.boundingSphere.radius*m.getMaxScaleOnAxis(); let sl=1; if(c.y>.5) for(const q of murs) if(q.b.containsPoint(c)){ sl=slot(q.n); break; } const p={g,mat:mt,m,cast:im.castShadow&&r>=PF.petit,sl,em:sdLuit(mt)?slot(mt):0,z:c.x+c.z+c.y*.6}; if(C) p.col=new THREE.Color().fromArray(C.array,i*3).multiply(mt.color); if(sl===1){ const k=Math.floor(c.x/SD_CELL)+','+Math.floor(c.z/SD_CELL); let L=cells.get(k); if(!L) cells.set(k,L=[]); L.push(p); } else lot.push(p); }
  l.mats.set(mt,1); l.R.push({o:im,p:root}); root.remove(im); }
 if(kind==='ville') for(const n of idx.keys()) if(n.parent===root&&!n.userData.sdV){ _b.setFromObject(n); if(!_b.isEmpty()){ _t.setFromMatrixPosition(n.matrixWorld); n.sdR=Math.max(_b.max.distanceTo(_t),_b.min.distanceTo(_t))/Math.max(.01,n.scale.x,n.scale.y,n.scale.z)*1.3; } }
 // l'image des positions, et les morceaux
 const H=Math.max(1,Math.ceil(nodes.length/SD_W)), data=new Float32Array(SD_W*3*H*4), tex=new THREE.DataTexture(data,SD_W*3,H,THREE.RGBAFormat,THREE.FloatType); tex.needsUpdate=true; l.tex=tex; l.data=data; l.mat=sdMat(tex); l.dm=sdDepth(tex);
 const pose=(L,fixe)=>{ L.sort((a,b)=>b.z-a.z); const me=new THREE.Mesh(sdGeo(L,true),l.mat); me.customDepthMaterial=l.dm; me.frustumCulled=fixe; me.matrixAutoUpdate=false; sdOmbre(me); me.userData={sdL:1,side:'-',wall:'-',pfO:1}; l.me.push(me); };
 if(lot.length) pose(lot,false); for(const L of cells.values()) pose(L,true);
 // les pièces soudées quittent la scène (les enfants d'abord) ; celles qui bougent restent, sans être dessinées
 for(let i=pris.length-1;i>=0;i--){ const n=pris[i]; if(isDyn(n)||n.children.length){ l.R.push({o:n,ly:1}); n.layers.set(SD_L); continue; } let q=n; do{ const p=q.parent; l.R.push({o:q,p}); p.remove(q); q=p; } while(q&&q!==root&&!q.isMesh&&!q.children.length&&!isDyn(q)&&!q.isLight); }
 for(const me of l.me) root.add(me);
 l.wn=[...W]; l.wd=new Float64Array(l.wn.length*10); l.wv=l.wn.map(n=>n.parent===root&&tagOf(n)&&tagOf(n)!=='-'?null:n.visible); l.wm=l.wn.map(n=>n.material||null); l.wn.forEach((n,i)=>sdNote(n,l.wd,i*10)); for(const m of l.mats.keys()) l.mats.set(m,sdTeinte(m));
 if(kind==='ville') sdVerdure(l,murs); SD.lots[kind]=l; SD.t[kind]=Math.round(performance.now()-t0); sdPlaces(l); }
const sdNote=(n,D,o)=>{ const p=n.position, q=n.quaternion, s=n.scale; D[o]=p.x; D[o+1]=p.y; D[o+2]=p.z; D[o+3]=q._x; D[o+4]=q._y; D[o+5]=q._z; D[o+6]=q._w; D[o+7]=s.x; D[o+8]=s.y; D[o+9]=s.z; };
const sdTeinte=m=>m.color.r+m.color.g*7+m.color.b*53+m.roughness*301+m.metalness*907;
const sdBouge=(l,i)=>{ const n=l.wn[i], D=l.wd, o=i*10, p=n.position, q=n.quaternion, s=n.scale; return D[o]!==p.x||D[o+1]!==p.y||D[o+2]!==p.z||D[o+3]!==q._x||D[o+4]!==q._y||D[o+5]!==q._z||D[o+6]!==q._w||D[o+7]!==s.x||D[o+8]!==s.y||D[o+9]!==s.z||(l.wv[i]!==null&&l.wv[i]!==n.visible)||l.wm[i]!==(n.material||null); };
// la surveillance : une cinquantaine de pièces par image. Au premier mouvement on regarde tout, on libère ce qui bouge, on resoude.
function sdVeille(l){ const N=l.wn.length; if(!N) return; let vu=false; for(let k=0;k<48;k++){ l.wi=(l.wi+1)%N; if(sdBouge(l,l.wi)){ vu=true; break; } }
 if(!vu&&l.wi<48) for(const [m,t] of l.mats) if(sdTeinte(m)!==t){ SD.nomat.add(m); vu=true; SD.tard.push(l.kind+' matière '+(m.color?m.color.getHexString():'')); }
 if(!vu) return; for(let i=0;i<N;i++) if(sdBouge(l,i)){ const n=l.wn[i]; if(l.wm[i]!==(n.material||null)) SD.nomat.add(n); else SD.extra.add(n); SD.tard.push(l.kind+' '+(l.wm[i]!==(n.material||null)?'M':l.wv[i]!==n.visible?'V':'T')+' '+n.type+' '+(n.geometry?n.geometry.type:'')+' '+[n.position.x,n.position.y,n.position.z].map(v=>v.toFixed(1)).join()); }
 sdLibere(l.kind,false); try{ viewUpdate(); }catch(e){} if((SD.n=(SD.n||0)+1)>24) SD.stop=l.kind; else sdSoude(l.kind); }
// défaire un morceau : les pièces retrouvent leur place d'origine
function sdLibere(kind,jete){ const l=SD.lots[kind]; if(!l) return; SD.lots[kind]=null; for(const me of l.me){ if(me.parent) me.parent.remove(me); me.geometry.dispose(); } for(const n of l.V) if(n.parent) n.parent.remove(n); for(let i=l.R.length-1;i>=0;i--){ const r=l.R[i]; if(r.ly) r.o.layers.set(0); else if(!r.o.parent&&(r.p===l.root||r.p.parent)) r.p.add(r.o); } for(const v of l.veg||[]){ const im=v.im; im.instanceMatrix.array.set(v.M); im.instanceMatrix.clearUpdateRanges(); im.instanceMatrix.needsUpdate=true; if(v.C&&im.instanceColor){ im.instanceColor.array.set(v.C); im.instanceColor.clearUpdateRanges(); im.instanceColor.needsUpdate=true; } im.count=v.n; im.visible=true; } l.tex.dispose(); l.mat.dispose(); l.dm.dispose(); try{ viewSig=''; }catch(e){} }
// les places : position de chaque pièce mobile, lumière de chaque matière qui luit. On n'envoie l'image à la puce graphique que si elle change.
function sdPlaces(l){ const D=l.data, N=l.nodes, r=l.root, F=l.ex||(l.ex=new Float64Array(N.length*9).fill(NaN)); let ch=false;
 for(let i=1;i<N.length;i++){ const n=N[i], o=i*12, f=i*9; if(n.isMaterial){ const k=n.emissiveIntensity, a=n.emissive.r*k, b=n.emissive.g*k, c=n.emissive.b*k; if(F[f]!==a||F[f+1]!==b||F[f+2]!==c){ F[f]=D[o]=a; F[f+1]=D[o+1]=b; F[f+2]=D[o+2]=c; ch=true; } continue; }
  let q=n; while(q&&q!==r&&q.visible) q=q.parent; if(q!==r){ if(F[f]!==Infinity){ F[f]=Infinity; for(let k=0;k<12;k++) D[o+k]=0; ch=true; } continue; }
  const e=n.matrixWorld.elements; if(F[f]===e[12]&&F[f+1]===e[13]&&F[f+2]===e[14]&&F[f+3]===e[0]&&F[f+4]===e[1]&&F[f+5]===e[2]&&F[f+6]===e[5]&&F[f+7]===e[6]&&F[f+8]===e[10]) continue;
  F[f]=e[12]; F[f+1]=e[13]; F[f+2]=e[14]; F[f+3]=e[0]; F[f+4]=e[1]; F[f+5]=e[2]; F[f+6]=e[5]; F[f+7]=e[6]; F[f+8]=e[10]; for(let k=0;k<3;k++){ D[o+k*4]=e[k]; D[o+k*4+1]=e[4+k]; D[o+k*4+2]=e[8+k]; D[o+k*4+3]=e[12+k]; } ch=true; }
 if(ch) l.tex.needsUpdate=true; }

/* ---------- herbe, fleurs, forêt : seulement ce qui est dans le champ ---------- */
// Ces milliers de brins sont déjà dessinés ensemble, mais tous, même derrière la caméra. On garde la liste complète et on ne montre que
// ceux du champ (avec de la marge, ombres comprises). La liste est refaite quand la caméra a bougé d'une case, pas à chaque image.
// Même chose pour les fenêtres, volets et jardinières des maisons : elles s'effacent maintenant avec leur maison quand la caméra passe
// derrière (elles restaient suspendues en l'air).
const _sdV=new THREE.Vector3(), _sdF=new THREE.Frustum();
function sdVerdure(l,murs){ l.veg=[]; for(const im of l.root.children){ if(!im.isInstancedMesh||im.count<40) continue; const n=im.count, M=im.instanceMatrix.array.slice(0,n*16), C=im.instanceColor?im.instanceColor.array.slice(0,n*3):null, g=im.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); const c=g.boundingSphere.center, r=g.boundingSphere.radius, X=new Float32Array(n*4); let V=null;
  for(let i=0;i<n;i++){ _sdM4.fromArray(M,i*16); _sdV.copy(c).applyMatrix4(_sdM4); X[i*4]=_sdV.x; X[i*4+1]=_sdV.y; X[i*4+2]=_sdV.z; X[i*4+3]=r*_sdM4.getMaxScaleOnAxis()+4; if(_sdV.y>.5) for(const m of murs) if(m.b.containsPoint(_sdV)){ (V||(V=new Array(n)))[i]=m.n; break; } } im.userData.nb=n; im.frustumCulled=false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); l.veg.push({im,n,M,C,X,V,nl:!!im.userData.nlW}); } l.vk=''; }
function sdChamp(l){ if(!l.veg||!l.veg.length) return; const e=camera.matrixWorld.elements, k=[Math.round(e[12]),Math.round(e[13]),Math.round(e[14]),Math.round(e[8]*12),Math.round(e[9]*12),Math.round(e[10]*12),Math.round(camera.fov*2),camera.aspect.toFixed(1),noelOn()?1:0,viewSig].join(); if(k===l.vk) return; l.vk=k;
 _sdM4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _sdF.setFromProjectionMatrix(_sdM4); const Q=_sdF.planes;
 for(const v of l.veg){ const im=v.im, A=im.instanceMatrix.array, B=im.instanceColor&&im.instanceColor.array, X=v.X; if(im.userData.nlW&&!v.nl&&v.C){ v.nl=true; for(let i=0;i<v.C.length;i++) v.C[i]+=(.96-v.C[i])*.66; } let j=0;
  for(let i=0;i<v.n;i++){ const o=i*4, x=X[o], y=X[o+1], z=X[o+2], r=-X[o+3]; let dans=true; for(let q=0;q<6;q++){ const P=Q[q], N=P.normal; if(N.x*x+N.y*y+N.z*z+P.constant<r){ dans=false; break; } } if(!dans||(v.V&&v.V[i]&&!v.V[i].visible)) continue; for(let c=0;c<16;c++) A[j*16+c]=v.M[i*16+c]; if(B&&v.C) for(let c=0;c<3;c++) B[j*3+c]=v.C[i*3+c]; j++; }
  im.count=j; im.visible=j>0; const b=im.instanceMatrix; b.clearUpdateRanges(); b.addUpdateRange(0,j*16); b.needsUpdate=true; if(B){ const c=im.instanceColor; c.clearUpdateRanges(); c.addUpdateRange(0,j*3); c.needsUpdate=true; } } }

/* ---------- les objets pareils, dessinés ensemble ---------- */
function sdInst(key,geo,mat){ let I=SD.inst.get(key); if(!I){ I={key,geo,mat:mat||sdMatI(),n:0,cap:0,a:null,im:null,ch:false}; SD.inst.set(key,I); } return I; }
function sdGrandit(I){ const cap=Math.max(4,I.cap*2), im=new THREE.InstancedMesh(I.geo,I.mat,cap); im.frustumCulled=false; im.matrixAutoUpdate=false; if(I.a) im.instanceMatrix.array.set(I.a); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if(I.geo.userData.nc!==undefined) sdOmbre(im); if(I.im){ SD.root.remove(I.im); I.im.dispose(); } SD.root.add(im); const d=new Float64Array(cap*16).fill(NaN); if(I.d) d.set(I.d); I.d=d; I.im=im; I.a=im.instanceMatrix.array; I.cap=cap; I.ch=true; }
// (I.d garde les derniers nombres exacts : une chaise qui n'a pas bougé ne coûte que quelques comparaisons)
function sdMet(I,e){ if(I.n>=I.cap){ if(!I.cap) SD.inst.set(I.key,I); sdGrandit(I); } const d=I.d, o=I.n++*16; if(d[o+12]===e[12]&&d[o+13]===e[13]&&d[o+14]===e[14]&&d[o]===e[0]&&d[o+1]===e[1]&&d[o+2]===e[2]&&d[o+5]===e[5]&&d[o+6]===e[6]&&d[o+10]===e[10]) return; const a=I.a; for(let k=0;k<16;k++) d[o+k]=a[o+k]=e[k]; I.ch=true; }
function sdCueille(o){ if(!o.visible) return; if(o.sd) sdMet(o.sd,o.matrixWorld.elements); const c=o.children; for(let i=0,l=c.length;i<l;i++) sdCueille(c[i]); }
const _sdS=new THREE.Sphere(new THREE.Vector3(),3.4), SD_TENU=['tray','tub','tab','tpe','menuB','phone','fork','pal','bro','outil','outil2','serv'];
function sdEnsemble(){ for(const I of SD.inst.values()) I.n=0;
 for(const r of scene.children){ if(r===cityRoot||r===staticRoot||r===SD.root||!r.visible) continue;
  // les personnages : on ne fouille pas leurs os, on sait ce qu'ils peuvent tenir
  if(r===agentRoot){ for(const o of aObjs.values()){ if(o.on===false||!o.root.visible) continue; if(!o.hd){ sdCueille(o.root); continue; } for(const k of SD_TENU){ const p=o[k]; if(p&&p.visible&&p.parent&&p.parent.visible) sdCueille(p); } for(const q of o.root.children) if(!q.isSkinnedMesh) sdCueille(q); } }
  else if(r===furnRoot){ for(const g of r.children){ const e=g.matrixWorld.elements; _sdS.center.set(e[12],.6,e[14]); if(g.visible&&_sdF.intersectsSphere(_sdS)) sdCueille(g); } } else sdCueille(r); }
 for(const I of SD.inst.values()){ const im=I.im; if(!im) continue; if(im.count!==I.n) im.count=I.n; im.visible=I.n>0; if(I.ch){ I.ch=false; const b=im.instanceMatrix; b.clearUpdateRanges(); b.addUpdateRange(0,I.n*16); b.needsUpdate=true; } } }
// ce qu'on n'a plus vu depuis une vingtaine de secondes (une voiture passée, un plat servi) rend sa mémoire à la puce graphique
function sdMenage(){ for(const [k,I] of SD.inst){ if(I.n){ I.vide=0; continue; } if((I.vide=(I.vide||0)+1)<3||!I.im) continue; SD.root.remove(I.im); I.im.dispose(); if(!k.startsWith('plat|')) I.geo.dispose(); I.im=null; I.a=I.d=null; I.cap=0; if(I.tmp) SD.inst.delete(k); } }
// la recette d'un objet : quelles pièces souder, autour de quels nœuds mobiles. Elle sert ensuite à tous ses pareils.
function sdRecette(g,N,mob,key,tout){ const ix=new Map(N.map((n,i)=>[n,i])), parts=new Map(), verre=new Map(); g.updateMatrixWorld(true);
 const walk=(n,base)=>{ if(n!==g){ if(mob.has(n)) base=n; else if(!n.visible) return; } const ok=sdOK(n)&&(tout||!SD_LUI.has(n.material)), ve=!ok&&n!==base&&!n.children.length&&sdVerre(n); if(ok||ve){ const M=ve?verre:parts; let p=M.get(base); if(!p) M.set(base,p={r:ix.get(base),L:[],rm:[]}); p.L.push({g:n.geometry,mat:n.material,m:sdRel(n,base),cast:!ve&&n.castShadow,loc:1}); p.rm.push(ix.get(n)); } for(const c of n.children) walk(c,base); };
 walk(g,g); const R={n:N.length,parts:[],mob:[...mob].map(n=>ix.get(n)).filter(i=>i!==undefined)}; for(const p of parts.values()) R.parts.push({r:p.r,rm:p.rm,geo:sdGeo(p.L,false),I:null,key:key+'/'+p.r});
 for(const p of verre.values()){ if(p.L.length<2) continue; p.L.sort((a,b)=>b.mat.opacity-a.mat.opacity); R.parts.push({r:p.r,rm:p.rm,geo:sdGeo(p.L,false),I:null,key:key+'/v'+p.r,ve:1}); } return R; }
const SD_LUI=new Set(); try{ SD_LUI.add(cityWin); SD_LUI.add(cityGlass); SD_LUI.add(bulbMat); SD_LUI.add(headMat); }catch(e){}
function sdNoeud(geo,I){ const me=new THREE.Mesh(geo,I.mat); me.layers.set(SD_L); me.sd=I; me.matrixAutoUpdate=false; me.castShadow=false; return me; }
function sdBloc(g,key,mob,tout){ if(!SD.on) return g; const N=[]; g.traverse(n=>N.push(n)); const k=(LITE?'L|':'')+(key||'#'+(SD.uid++)); let R=SD.rec.get(k); if(R&&R.n!==N.length){ R=null; } if(!R){ R=sdRecette(g,N,mob||new Set(),k,tout); if(key) SD.rec.set(k,R); }
 const M=mob||new Set(R.mob.map(i=>N[i]));
 for(const p of R.parts){ const base=N[p.r]; let soi=false; if(!p.I){ p.I=sdInst(p.key,p.geo,p.ve?sdMatV():null); p.I.tmp=!key; } for(let i=p.rm.length-1;i>=0;i--){ const n=N[p.rm[i]]; if(n===base){ soi=true; continue; } if(n.children.length) n.layers.set(SD_L); else { let q=n; do{ const a=q.parent; a.remove(q); q=a; } while(q&&q!==base&&!q.isMesh&&!q.children.length&&!M.has(q)&&!q.isLight); } }
  if(soi){ base.layers.set(SD_L); base.sd=p.I; } else base.add(sdNoeud(p.geo,p.I)); }
 return g; }
// un meuble animé (four, évier, juke-box…) : on le fait jouer à vide pour savoir ce qui bouge
function sdEssai(g){ const ud=g.userData, mob=new Set(), N=[]; g.traverse(n=>N.push(n)); const D=new Float64Array(N.length*10), V=N.map(n=>n.visible), Mt=N.map(n=>n.material||null), E=N.map(n=>n.material&&n.material.emissive?n.material.emissiveIntensity+n.material.emissive.getHex():0); N.forEach((n,i)=>sdNote(n,D,i*10));
 const voir=()=>N.forEach((n,i)=>{ if(i===0) return; if((n.material||null)!==Mt[i]) SD.nomat.add(n); else if(E[i]!==(n.material&&n.material.emissive?n.material.emissiveIntensity+n.material.emissive.getHex():0)) SD.nomat.add(n.material); if(V[i]!==n.visible||sdBouge({wn:N,wd:D,wv:V,wm:Mt},i)) mob.add(n); });
 const joue=f=>{ try{ f(); voir(); }catch(e){} };
 if(ud.anim) for(const T of [.37,1.9,4.21,7.7]) joue(()=>ud.anim(T));
 if(ud.cook){ for(const d of ['soupe','steak','pizza','croissant']) for(const k of [.05,.5,.95]) for(const fin of [false,true]) joue(()=>ud.cook(d,{k,fin,last:true})); joue(()=>ud.cook(undefined)); }
 if(ud.stack){ joue(()=>ud.stack(12)); joue(()=>ud.stack(0)); }
 for(const k in ud){ const v=ud[k]; if(v&&v.isObject3D) mob.add(v); else if(v&&v.isMaterial) SD.nomat.add(v); else if(Array.isArray(v)) for(const x of v) if(x&&x.isObject3D) mob.add(x); }
 return mob; }
{ const f=bakeByMat; bakeByMat=function(){ if(SD.on) return; return f.apply(this,arguments); }; }
{ const f=lfBake; lfBake=function(root,g){ if(!SD.on) return f.apply(this,arguments); const o=new THREE.Group(); g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); o.add(g); o.userData.side='-'; root.add(o); return o; }; }
function sdMeuble(g,key){ const ud=g.userData; if(ud.plates) for(const p of ud.plates) sdBloc(p,'reste'+vsCle()); sdBloc(g,'M|'+key,SD.rec.has((LITE?'L|':'')+'M|'+key)?null:sdEssai(g)); }      // (la recette suffit pour les suivants)
{ const f=furnBake; furnBake=function(g,key){ if(SD.on) try{ return sdMeuble(g,key); }catch(e){ console.warn('soude',key,e); } return f(g,key); }; }

/* ---------- plats, assiettes, accessoires ---------- */
// les assiettes et les plats posés : une place n'existe que lorsqu'elle a servi (une salle vide n'en traîne plus des centaines)
{ const f=itemsGroup, h=setItems;
 itemsGroup=function(g,y,n,spread){ if(!SD.on) return f(g,y,n,spread); const it=new THREE.Group(); it.position.y=y; it.userData={n,spread}; g.add(it); g.userData.items=it; };
 setItems=function(g,list){ const it=g.userData.items; if(SD.on&&it&&it.userData.n){ const U=it.userData; while(it.children.length<Math.min(U.n,list.length)){ const i=it.children.length, slot=new THREE.Group(); slot.position.x=(i-(U.n-1)/2)*U.spread; slot.add(sdBloc(vsPlat()||sdAssiette(),'assiette'+vsCle()),new THREE.Object3D()); const s=emoSprite('🍽️',.27); slot.add(s); slot.userData.sp=s; slot.visible=false; it.add(slot); } } return h(g,list); }; }
function sdAssiette(){ const g=new THREE.Group(); g.add(mesh(CY(.12,.085,.022,24),M('#ffffff',{roughness:.25}),0,-.105,0,false)); const r=mesh(TO(.1,.008),M('#e9e3d8'),0,-.093,0,false); r.rotation.x=Math.PI/2; g.add(r); return g; }
// un plat : ses morceaux opaques sont soudés dans l'ordre où on les mange, une bouchée retire la fin de la liste
const SDF=new Map();
function sdPlat(p){ let R=SDF.get(p); if(R!==undefined) return R; p.updateMatrixWorld(true); const L=[], fin=[], reste=[]; p.children.forEach((c,i)=>{ c.traverse(n=>{ if(!n.visible) return; if(sdOK(n)&&!SD_LUI.has(n.material)) L.push({g:n.geometry,mat:n.material,m:sdRel(n,p),cast:false,loc:1}); else if(n.isMesh||n.isSprite) reste.push([i,n]); }); fin.push(L.length); });
 R=null; if(L.length&&reste.every(([,n])=>n.parent===p&&!n.children.length)){ const geo=sdGeo(L,false); R={geo,fid:p.userData.fid,n:p.children.length,fin:fin.map(k=>k?L[k-1].k1:0),reste,et:[]}; } SDF.set(p,R); return R; }
function sdEtape(R,k){ let I=R.et[k]; if(!I){ const g=new THREE.BufferGeometry(); for(const n in R.geo.attributes) g.setAttribute(n,R.geo.attributes[n]); g.setIndex(R.geo.index); g.setDrawRange(0,k>0?R.fin[k-1]:0); g.boundingSphere=R.geo.boundingSphere; g.boundingBox=R.geo.boundingBox; I=R.et[k]=sdInst('plat|'+R.fid+'|'+k,g); } return I; }
{ const f=setFood, h=eatFood;
 setFood=function(o,sp,emo,y){ if(!SD.on) return f(o,sp,emo,y); const ud=o.userData; if(ud.fk===emo) return; const p=foodProto(emo), R=p&&sdPlat(p); if(!R) return f(o,sp,emo,y); ud.fk=emo; if(ud.fo){ o.remove(ud.fo); ud.fo=null; }
  const n=sdNoeud(R.geo,sdEtape(R,R.n)); n.matrixAutoUpdate=true; n.position.y=y; n.sdR=R; n.sdS=R.n; for(const [i,m] of R.reste){ const c=m.clone(); c.userData.sdI=i; n.add(c); } o.add(n); ud.fo=n; sp.visible=false; };
 eatFood=function(o,pr){ const R=o.sdR; if(!R) return h(o,pr); const keep=FOOD_KEEP[R.fid]||0, m=R.n-keep, k=keep+(pr<=0?m:Math.max(0,Math.ceil((1-pr)*m))); if(k===o.sdS) return; o.sdS=k; o.sd=sdEtape(R,Math.min(k,R.n)); for(const c of o.children) c.visible=c.userData.sdI<k; }; }
// ce que les gens tiennent : plateau, bac, tablette, menu, téléphone, fourchette
{ const f=charProps; charProps=function(){ const o=f.apply(this,arguments); if(SD.on) try{ for(const k of ['tray','tab','tpe','menuB','phone','fork']) if(o[k]) sdBloc(o[k],'tenu|'+k+(k==='tray'||k==='fork'?vsCle():'')); if(o.tub) sdBloc(o.tub,'tenu|tub',new Set([o.tubPl])); }catch(e){ console.warn('soude',e); } return o; }; }

// voitures, vélos, affaires des passants, panneau de la porte, tables de la terrasse
const sdMob=u=>{ const o=new Set(); sdRefs(o,u,0,new Set()); return o; };
{ const f=makeCar; makeCar=function(){ const g=f.apply(this,arguments); try{ sdBloc(g,null,sdMob(g.userData),true); }catch(e){ console.warn('soude',e); } return g; }; }
{ const f=lfBike; lfBike=function(){ const g=f.apply(this,arguments); try{ sdBloc(g,null,sdMob(g.userData)); }catch(e){ console.warn('soude',e); } return g; }; }
function sdDivers(){ if(signG&&!signG.sdV){ signG.sdV=1; sdBloc(signG,'panneau',sdMob(signG.userData)); } if(TERR.root&&!TERR.root.sdV){ TERR.root.sdV=1; sdBloc(TERR.root,null); }
 for(const o of aObjs.values()) if(o.on!==false&&o.hd) for(const q of o.root.children) if(!q.isSkinnedMesh&&!q.sdV){ q.sdV=1; if(q.isGroup) sdBloc(q,null,sdMob(q.userData)); } }

/* ---------- les personnages : tous en un seul dessin ---------- */
// Chaque personnage était un dessin (deux avec son ombre) et envoyait ses 27 os (37 depuis la v0.99.52) dans sa propre petite image. Ici, tous partagent le même
// grand maillage et la même image d'os : une ligne par personnage. Un nouveau venu n'écrit que sa part.
const FNB=HDN.length;
const FOU={V:4096,I:19200,N:0,qui:[],g:null,me:null,D:null,tex:null,haut:-1,mat:null,dm:null,plein:[]};
const FOU_VS=`attribute vec2 aBo; attribute vec2 aBw; uniform highp sampler2D sdO;
void fouOs(float b,out vec4 x,out vec4 y,out vec4 z){ int k=int(b+.5); ivec2 p=ivec2((k%${HDN.length})*3,k/${HDN.length}); x=texelFetch(sdO,p,0); y=texelFetch(sdO,p+ivec2(1,0),0); z=texelFetch(sdO,p+ivec2(2,0),0); }`;
const FOU_M=`vec4 fX,fY,fZ,gX,gY,gZ; fouOs(aBo.x,fX,fY,fZ); fouOs(aBo.y,gX,gY,gZ); fX=fX*aBw.x+gX*aBw.y; fY=fY*aBw.x+gY*aBw.y; fZ=fZ*aBw.x+gZ*aBw.y;`;
const FOU_P='vec4 fP=vec4(position,1.); vec3 transformed=vec3(dot(fX,fP),dot(fY,fP),dot(fZ,fP));';
function fouGrandit(){ const N=FOU.N?FOU.N*2:24, old=FOU.g, g=new THREE.BufferGeometry(), at=(n,a,k,z)=>{ const b=new THREE.BufferAttribute(a,k,z); if(old&&old.attributes[n]) a.set(old.attributes[n].array); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n,b); };
 at('position',new Float32Array(N*FOU.V*3),3); at('normal',new Int16Array(N*FOU.V*4),4,true); at('color',new Uint16Array(N*FOU.V*4),4,true); at('aBo',new Uint16Array(N*FOU.V*2),2); at('aBw',new Uint16Array(N*FOU.V*2),2,true);
 const ix=new Uint32Array(N*FOU.I); if(old) ix.set(old.index.array); g.setIndex(new THREE.BufferAttribute(ix,1)); g.index.setUsage(THREE.DynamicDrawUsage); g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);
 const D=new Float32Array(3*FNB*N*4); if(FOU.D) D.set(FOU.D); const T=new THREE.DataTexture(D,3*FNB,N,THREE.RGBAFormat,THREE.FloatType); T.needsUpdate=true; if(FOU.tex) FOU.tex.dispose(); FOU.tex=T; FOU.D=D; FOU.N=N;
 if(!FOU.mat){ const b=hdMat(), m=FOU.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0}); FOU.u={value:T}; m.onBeforeCompile=sh=>{ b.onBeforeCompile(sh); sh.uniforms.sdO=FOU.u; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+FOU_VS).replace('#include <beginnormal_vertex>',FOU_M+' vec3 objectNormal=vec3(dot(fX.xyz,normal),dot(fY.xyz,normal),dot(fZ.xyz,normal));').replace('#include <begin_vertex>',FOU_P); }; m.customProgramCacheKey=()=>'hd3f';
  const d=FOU.dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}); d.onBeforeCompile=sh=>{ sh.uniforms.sdO=FOU.u; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+FOU_VS).replace('#include <begin_vertex>',FOU_M+FOU_P); }; d.customProgramCacheKey=()=>'hd3fd'; }
 FOU.u.value=T; if(FOU.me) SD.root.remove(FOU.me); const me=FOU.me=new THREE.Mesh(g,FOU.mat); me.customDepthMaterial=FOU.dm; me.frustumCulled=false; me.matrixAutoUpdate=false; me.castShadow=!LITE; me.receiveShadow=true; SD.root.add(me); if(old) old.dispose(); FOU.g=g; }
// un personnage arrive : il prend la première ligne libre et y écrit sa forme
function fouEntre(o){ const G=o.mesh.geometry, A=G.attributes, n=A.position.count, k=G.index.count; if(n>FOU.V||k>FOU.I||o.mesh.skeleton.bones.length!==FNB||A.color.itemSize!==4) return -1;
 let s=FOU.qui.indexOf(null); if(s<0) s=FOU.qui.length; if(s>=FOU.N){ if(FOU.N>=192) return -1; fouGrandit(); } FOU.qui[s]=o; const g=FOU.g.attributes, v0=s*FOU.V, i0=s*FOU.I, q=x=>x<=0?0:x>=1?65535:Math.round(x*65535);
 g.position.array.set(A.position.array.subarray(0,n*3),v0*3); const N=g.normal.array, C=g.color.array, B=g.aBo.array, W=g.aBw.array, an=A.normal.array, ac=A.color.array, ab=A.skinIndex.array, aw=A.skinWeight.array;
 for(let i=0;i<n;i++){ const a=(v0+i)*4, b=(v0+i)*2, j=i*4; N[a]=an[i*3]*32767; N[a+1]=an[i*3+1]*32767; N[a+2]=an[i*3+2]*32767; C[a]=q(ac[j]); C[a+1]=q(ac[j+1]); C[a+2]=q(ac[j+2]); C[a+3]=q(ac[j+3]); B[b]=s*FNB+ab[j]; B[b+1]=s*FNB+ab[j+1]; W[b]=q(aw[j]); W[b+1]=65535-W[b]; }
 const I=FOU.g.index.array, ai=G.index.array; for(let i=0;i<k;i++) I[i0+i]=v0+ai[i]; I.fill(v0,i0+k,i0+FOU.I);
 for(const nom of ['position','normal','color','aBo','aBw']){ const t=g[nom]; t.addUpdateRange(v0*t.itemSize,n*t.itemSize); t.needsUpdate=true; } FOU.g.index.addUpdateRange(i0,FOU.I); FOU.g.index.needsUpdate=true; return s; }
function fouSort(o){ if(!o||o.fou===undefined) return; const s=o.fou; o.fou=undefined; if(s>=0&&FOU.qui[s]===o){ FOU.qui[s]=null; FOU.D.fill(0,s*FNB*12,(s+1)*FNB*12); FOU.ch=true; } }
{ const f=charFree; charFree=function(o){ fouSort(o); return f(o); }; }
const sdAutre=p=>{ for(const c of p.children){ if(!c.visible) continue; if((c.isMesh||c.isSprite||c.isPoints)&&!c.sd&&(c.layers.mask&1)) return true; if(sdAutre(c)) return true; } return false; };      // reste-t-il, là-dessous, quelque chose à dessiner à l'ancienne ?
function fouPas(){ if(!FOU.N) fouGrandit(); const vis=agentRoot.visible, D=FOU.D; let haut=-1, ch=!!FOU.ch; FOU.ch=false;
 for(const o of aObjs.values()){ if(!o.hd||!o.mesh) continue; let s=o.fou; if(s===undefined){ if(!vis||o.on===false||!o.root.visible) continue; s=o.fou=fouEntre(o); if(s>=0){ o.mesh.layers.set(SD_L); o.mesh.sdOs=true; } } if(s<0) continue;
  let k=s*FNB*12; if(!vis||o.on===false||!o.root.visible){ if(D[k]||D[k+1]||D[k+2]||D[k+3]){ D.fill(0,k,k+FNB*12); ch=true; } continue; }
  if(s>haut) haut=s; if(o.root.sdDort&&(D[k]||D[k+1]||D[k+2])) continue; ch=true; let reste=false; for(const t of SD_TENU){ const p=o[t]; if(p&&p.visible&&(((p.isMesh||p.isSprite)&&!p.sd)||sdAutre(p))){ reste=true; break; } } o.mesh.visible=reste;      // (caché, la bibliothèque ne parcourt plus ses os ; sdMonde, lui, continue)
  const B=o.mesh.skeleton.bones, V=o.mesh.skeleton.boneInverses; for(let i=0;i<FNB;i++){ const a=B[i].matrixWorld.elements, b=V[i].elements, b0=b[0],b1=b[1],b2=b[2],b4=b[4],b5=b[5],b6=b[6],b8=b[8],b9=b[9],b10=b[10],b12=b[12],b13=b[13],b14=b[14];
   for(let r=0;r<3;r++){ const x=a[r], y=a[4+r], z=a[8+r]; D[k++]=x*b0+y*b1+z*b2; D[k++]=x*b4+y*b5+z*b6; D[k++]=x*b8+y*b9+z*b10; D[k++]=x*b12+y*b13+z*b14+a[12+r]; } } }
 FOU.me.visible=haut>=0; FOU.g.setDrawRange(0,(haut+1)*FOU.I); if(ch) FOU.tex.needsUpdate=true; }

/* ---------- fumée, vapeur, étincelles, notes : un seul dessin par image de base ---------- */
const SDP=new Map();
function sdNuage(tex){ let C=SDP.get(tex); if(C) return C; const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3)); g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1],2)); g.setIndex([0,1,2,0,2,3]); g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e6);
 const m=new THREE.ShaderMaterial({uniforms:{map:{value:tex},fc:{value:new THREE.Color()},fn:{value:70},ff:{value:170}},transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,
  vertexShader:'attribute vec4 iP; attribute vec4 iC; varying vec2 vUv; varying vec4 vC; varying float vF; void main(){ vec4 mv=modelViewMatrix*vec4(iP.xyz,1.); mv.xy+=position.xy*iP.w; vUv=uv; vC=iC; vF=-mv.z; gl_Position=projectionMatrix*mv; }',
  fragmentShader:'uniform sampler2D map; uniform vec3 fc; uniform float fn,ff; varying vec2 vUv; varying vec4 vC; varying float vF;\nvoid main(){ vec4 t=texture2D(map,vUv); float ad=step(1.5,vC.a), a=(vC.a-ad*2.)*t.a; gl_FragColor=vec4(t.rgb*vC.rgb,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,smoothstep(fn,ff,vF)); gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.-ad)); }'});
 const me=new THREE.Mesh(g,m); me.frustumCulled=false; me.matrixAutoUpdate=false; me.renderOrder=1; C={g,m,me,cap:0,n:0,P:null,C:null}; SDP.set(tex,C); SD.root.add(me); return C; }
const _sdCol=new Map(), sdCol=c=>{ let k=_sdCol.get(c); if(!k){ k=new THREE.Color(c); _sdCol.set(c,k); } return k; };
{ const f=spawnPart; spawnPart=function(tex,col,x,y,z,vx,vy,vz,life,size,grow,add){ if(!SD.on) return f.apply(this,arguments);
  parts.push({sp:{sdp:1,tex,add:!!add,c:sdCol(col),position:{x,y,z},scale:{v:size,setScalar(s){ this.v=s; }},material:{opacity:1,dispose(){}}},vx,vy,vz,t:life,T:life,size,grow:grow||0}); }; }
function sdNuages(){ for(const C of SDP.values()) C.n=0; const vis=fxRoot.visible;
 if(vis) for(const p of parts){ const s=p.sp; if(!s.sdp) continue; const C=sdNuage(s.tex); if(C.n>=C.cap){ C.cap=Math.max(64,C.cap*2); const P=new Float32Array(C.cap*4), K=new Float32Array(C.cap*4); if(C.P){ P.set(C.P); K.set(C.C); C.g.dispose(); } C.P=P; C.C=K; for(const [n,a] of [['iP',P],['iC',K]]){ const b=new THREE.InstancedBufferAttribute(a,4); b.setUsage(THREE.DynamicDrawUsage); C.g.setAttribute(n,b); } }
  const o=C.n++*4, P=C.P, K=C.C; P[o]=s.position.x; P[o+1]=s.position.y; P[o+2]=s.position.z; P[o+3]=s.scale.v; K[o]=s.c.r; K[o+1]=s.c.g; K[o+2]=s.c.b; K[o+3]=Math.max(0,Math.min(1,s.material.opacity))+(s.add?2:0); }
 for(const C of SDP.values()){ C.me.visible=C.n>0; C.g.instanceCount=C.n; if(!C.n) continue; for(const n of ['iP','iC']){ const b=C.g.attributes[n]; b.clearUpdateRanges(); b.addUpdateRange(0,C.n*4); b.needsUpdate=true; } const u=C.m.uniforms; u.fc.value.copy(scene.fog.color); u.fn.value=scene.fog.near; u.ff.value=scene.fog.far; } }

/* ---------- où est chaque chose : on ne recalcule pas ce qui est caché ---------- */
// three.js refait à chaque image la position de tous les nœuds, y compris des plateaux rangés, des assiettes vides, des poêles éteintes.
// Un nœud caché est simplement noté « à refaire » : sa position est recalculée, avec celle de ses enfants, quand il réapparaît.
const _sdUM=THREE.Object3D.prototype.updateMatrixWorld;
// une girouette, un canard, un cerf-volant hors du champ : inutile de savoir où il est exactement (sa taille a été mesurée à la soudure)
function sdHors(k){ const p=k.position, Q=_sdF.planes, r=-(k.sdR*Math.max(k.scale.x,k.scale.y,k.scale.z)+5); for(let i=0;i<4;i++){ const n=Q[i].normal; if(n.x*p.x+n.y*p.y+n.z*p.z+Q[i].constant<r) return true; } return false; }
function sdMonde(o,force){ if(o.matrixAutoUpdate) o.updateMatrix();
 if(o.matrixWorldNeedsUpdate||force){ if(o.matrixWorldAutoUpdate){ if(o.parent===null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix); } o.matrixWorldNeedsUpdate=false; force=true; }
 const c=o.children, loin=o===cityRoot; for(let i=0,l=c.length;i<l;i++){ const k=c[i]; if(loin&&k.sdR&&sdHors(k)){ k.matrixWorldNeedsUpdate=true; continue; } if(!k.visible&&!k.sdOs){ k.matrixWorldNeedsUpdate=true; continue; } if(k.sdDort&&!force&&!k.matrixWorldNeedsUpdate) continue; if(k.updateMatrixWorld===_sdUM) sdMonde(k,force); else if(k.isSkinnedMesh&&k.bindMode===THREE.AttachedBindMode){ sdMonde(k,force); if(!k.sdOs) k.bindMatrixInverse.copy(k.matrixWorld).invert(); } else k.updateMatrixWorld(force); } }

/* ---------- à chaque image, juste avant de dessiner ---------- */
{ const f=rebuildStatic; rebuildStatic=function(){ sdLibere('salle',true); const r=f.apply(this,arguments); SD.d_salle=true; return r; }; }
{ const f=buildCity; buildCity=function(root){ if(root===cityRoot) sdLibere('ville',true); const r=f.apply(this,arguments); if(root===cityRoot) SD.d_ville=true; return r; }; }
function sdImage(){ if(!SD.root){ SD.root=new THREE.Group(); SD.root.matrixAutoUpdate=false; scene.add(SD.root); }
 try{ sunFollow(); }catch(e){} if(camera.parent===null) camera.updateMatrixWorld(); _sdM4.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse); _sdF.setFromProjectionMatrix(_sdM4); sdMonde(scene,false); lampesMaj();
 for(const k of ['salle','ville']){ const root=k==='ville'?cityRoot:staticRoot; if(!root.visible) continue; if(SD['d_'+k]&&SD.stop!==k){ SD['d_'+k]=false; sdSoude(k); } const l=SD.lots[k]; if(l){ sdPlaces(l); sdVeille(l); sdChamp(l); } }
 if((SD.im=(SD.im||0)+1)%8===1) sdDivers(); if(SD.im%600===0) sdMenage(); fouPas(); sdEnsemble(); sdNuages(); }
// en cas de panne, on revient à l'affichage d'avant : tout est rendu à la scène, et ce qui était dessiné ensemble l'est de nouveau un par un
function sdArret(){ SD.on=false; sdLibere('ville',false); sdLibere('salle',false); if(SD.root){ scene.remove(SD.root); SD.root=null; } for(const o of fObjs.values()) furnRoot.remove(o.g); fObjs.clear(); parts=parts.filter(p=>!p.sp.sdp);
 for(const o of aObjs.values()) if(o.mesh&&o.mesh.sdOs){ o.fou=undefined; o.mesh.sdOs=false; o.mesh.visible=true; o.mesh.layers.set(0); }
 scene.traverse(o=>{ if(o.sd){ o.sd=null; o.sdR=null; o.layers.set(0); if(o.geometry.userData.nc!==undefined) sdOmbre(o); } }); }
{ const f=gfxRender; gfxRender=function(){ if(!SD.on){ lampesMaj(); return f(); } try{ sdImage(); }catch(e){ console.warn('soude',e); if(++SD.err>2) sdArret(); } const au=scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate=false; try{ return f(); } finally{ scene.matrixWorldAutoUpdate=au; } }; }
{ const f=pickFurn; pickFurn=function(){ ray.layers.enable(SD_L); return f.apply(this,arguments); }; }
