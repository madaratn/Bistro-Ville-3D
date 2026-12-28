/* =========================================================
   LES EFFETS D'IMAGE EN DEUX PASSAGES (v0.99.49)
   Avant, une image traversait six fois tout l'écran (salle, ombres de contact, lueurs, étalonnage et flou, conversion des couleurs…).
   Sur un téléphone, chaque traversée relit et réécrit une douzaine de mégaoctets : c'est là que la puce graphique perdait son temps.
   Ici : la salle est dessinée une fois, les effets se préparent en petit (demi et quart de finesse), et un seul dernier passage mélange
   le tout : ombres de contact, lueurs, flou de maquette, couleurs, vignette. L'image est la même.
   Trois autres économies, invisibles elles aussi :
   - les lampes éteintes (de jour, les lampadaires) ne sont plus calculées pour chaque point de l'écran ;
   - l'ombre du soleil lit quatre points au lieu de seize : la puce graphique sait faire le mélange toute seule ;
   - si le téléphone peine, la finesse de la 3D descend un peu (jamais celle des textes) et remonte dès que possible.
   Pour comparer avec l'ancienne chaîne : localStorage bv_image=0.
   ========================================================= */
const IMG={on:true,s:1,gl:null,M:null,r11:false,r11non:false};
try{ if(localStorage.getItem('bv_image')==='0') IMG.on=false; }catch(e){}

/* ---------- lampes éteintes, ombre plus légère : dans les morceaux communs de la bibliothèque 3D ---------- */
{ const C=THREE.ShaderChunk, rem=(k,a,b)=>{ if(C[k].includes(a)) C[k]=C[k].replace(a,b); else { console.warn('lumière',k); return false; } return true; };
 try{ if(IMG.on){
  // les lampes allumées sont toujours les premières (src/render3d.js, « lampesMaj ») : une vraie boucle, qui s'arrête à la première éteinte
  { const L=C.lights_fragment_begin, a=L.indexOf('#pragma unroll_loop_start'), z='#pragma unroll_loop_end', b=L.indexOf(z,a), re='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
   if(a>0&&b>a&&L.slice(a,b).includes('getPointLightInfo( pointLight')&&L.slice(a,b).includes(re)) C.lights_fragment_begin=L.slice(0,a)+'for( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) { pointLight = pointLights[ i ]; if( pointLight.color == vec3( 0. ) ) break; getPointLightInfo( pointLight, geometryPosition, directLight ); if( directLight.visible ) '+re+' }'+L.slice(b+z.length); else console.warn('lumière','lampes'); }
  // le même filtre 3×3 qu'avant (mêmes poids), mais lu en quatre fois : la comparaison et le mélange de quatre points voisins sont faits par la puce
  if(!LITE&&renderer.shadowMap.enabled&&rem('shadowmap_pars_fragment','uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];',`uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		float getShadow( sampler2DShadow m, vec2 size, float force, float biais, float rayon, vec4 c ) { c.xyz /= c.w; c.z += biais; if( c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1. ) return 1.;
			vec2 p = c.xy * size + .5, f = fract( p ), b = floor( p ) - .5, wa = 2. - f, wb = 1. + f, a = ( b - 1. + 1. / wa ) / size, e = ( b + 1. + f / wb ) / size;
			float s = wa.x * wa.y * texture( m, vec3( a, c.z ) ) + wb.x * wa.y * texture( m, vec3( e.x, a.y, c.z ) ) + wa.x * wb.y * texture( m, vec3( a.x, e.y, c.z ) ) + wb.x * wb.y * texture( m, vec3( e, c.z ) );
			return mix( 1., s / 9., force ); }`)){ IMG.ombre=true; imgOmbre(); }
 } }catch(e){ console.warn('lumière',e); } }
// la carte d'ombre : une vraie image de profondeur, que la puce sait comparer et mélanger. Elle remplace l'image de couleurs seulement quand on la lit.
function imgOmbre(){ const sm=renderer.shadowMap, f=sm.render, carte=l=>{ const sh=l.shadow, n=sh.mapSize.x, m=sh.mapSize.y, rt=new THREE.WebGLRenderTarget(n,m,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RedFormat,generateMipmaps:false}), D=new THREE.DepthTexture(n,m,THREE.UnsignedIntType);
  D.minFilter=D.magFilter=THREE.LinearFilter; D.compareFunction=THREE.LessEqualCompare; rt.depthTexture=D; rt.imgC=rt.texture; sh.map=rt; sh.camera.updateProjectionMatrix(); };
 sm.render=function(L,sc,cm){ const M=[]; for(const l of L){ if(!l.isDirectionalLight||!l.shadow) continue; if(!l.shadow.map) carte(l); const rt=l.shadow.map; if(rt.imgC){ M.push(rt); rt.textures[0]=rt.imgC; } } try{ return f.call(this,L,sc,cm); } finally{ for(const rt of M) rt.textures[0]=rt.depthTexture; } }; }

/* ---------- les passages, écrits au plus près de la puce graphique ---------- */
const IMG_VS=`#version 300 es
out vec2 vUv; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const IMG_T=`#version 300 es
precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 o; uniform vec2 uK;   // uK : part utile des images (finesse variable)
`;
// ombres de contact : même calcul qu'avant (v0.97), la profondeur voyage avec le résultat pour que le flou ne la relise pas
const IMG_FS={
 ao:IMG_T+`uniform sampler2D tD; uniform vec2 px; uniform float near,far,tanF,aspect,radius,power;
 float vz(vec2 uv){ float d=texture(tD,min(uv,1.-px)*uK).x; return (near*far)/((far-near)*d-far); }
 vec3 vp(vec2 uv){ float z=vz(uv); return vec3((uv*2.-1.)*vec2(aspect*tanF,tanF)*(-z),z); }
 void main(){ float d=texture(tD,vUv*uK).x; if(d>=.99995){ o=vec4(1.,-500.,0.,1.); return; } vec3 P=vp(vUv);
  vec3 Pr=vp(vUv+vec2(px.x,0.)), Pl=vp(vUv-vec2(px.x,0.)), Pu=vp(vUv+vec2(0.,px.y)), Pd=vp(vUv-vec2(0.,px.y));
  vec3 dx=abs(Pr.z-P.z)<abs(P.z-Pl.z)?Pr-P:P-Pl, dy=abs(Pu.z-P.z)<abs(P.z-Pd.z)?Pu-P:P-Pd, n=normalize(cross(dx,dy));
  float rs=radius/(-P.z*tanF)*.5, a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, s=0.;
  for(int i=0;i<10;i++){ float k=(float(i)+.5)/10., a=a0+k*15.08, r=rs*sqrt(k); vec3 v=vp(vUv+vec2(cos(a)/aspect,sin(a))*r)-P; float vv=dot(v,v), f=max(1.-vv/(radius*radius),0.); s+=f*f*max((dot(v,n)-.014)/(vv+.004),0.); }
  o=vec4(max(.3,1./(1.+s*.2*power)),P.z,0.,1.); }`,
 flou:IMG_T+`uniform sampler2D tA; uniform vec2 dir; void main(){ vec2 c=texture(tA,vUv*uK).rg; float sum=c.r*.22, w=.22;
  for(int i=1;i<=4;i++){ float wi=i==1?.18:i==2?.12:i==3?.07:.03; for(int g=-1;g<=1;g+=2){ vec2 q=texture(tA,clamp(vUv+dir*float(i*g),vec2(0.),vec2(1.))*uK).rg; float ww=wi*max(0.,1.-abs(q.g-c.g)*2.2); sum+=q.r*ww; w+=ww; } }
  o=vec4(sum/w,c.g,0.,1.); }`,
 // lueurs : ce qui dépasse le seuil, en quart de finesse (quatre lectures pour ne pas scintiller), puis des flous de plus en plus larges
 vif:IMG_T+`uniform sampler2D tC; uniform vec2 px; uniform float seuil; vec3 g(vec2 d){ vec3 c=min(texture(tC,clamp(vUv+d*px,vec2(0.),1.-px*.5)*uK).rgb,vec3(60.)); return c*smoothstep(seuil,seuil+.01,dot(c,vec3(.299,.587,.114))); }
 void main(){ o=vec4((g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.25,1.); }`,
 gauss:IMG_T+`uniform sampler2D tC; uniform vec2 dir; uniform float P[6], R[6]; uniform int n; uniform float p0; void main(){ vec3 s=texture(tC,vUv*uK).rgb*p0; for(int i=0;i<n;i++){ vec2 d=dir*R[i]; s+=(texture(tC,clamp(vUv+d,vec2(0.),vec2(1.))*uK).rgb+texture(tC,clamp(vUv-d,vec2(0.),vec2(1.))*uK).rgb)*P[i]; } o=vec4(s,1.); }`,
 somme:IMG_T+`uniform sampler2D t0,t1,t2,t3; uniform vec4 f; void main(){ vec2 u=vUv*uK; o=vec4(texture(t0,u).rgb*f.x+texture(t1,u).rgb*f.y+texture(t2,u).rgb*f.z+texture(t3,u).rgb*f.w,1.); }`,
 // le dernier passage
 fin:IMG_T+`uniform sampler2D tC,tA,tB; uniform vec2 res,px; uniform float ao,lu,tilt,vig,sat,con,warm,expo,net,lis; uniform vec3 tint;
 vec3 rrt(vec3 v){ vec3 a=v*(v+.0245786)-.000090537, b=v*(.983729*v+.4329510)+.238081; return a/b; }
 vec3 aces(vec3 c){ const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777), O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602); c*=expo/.6; return clamp(O*rrt(I*c),0.,1.); }
 vec3 lit(vec2 u){ return texture(tC,clamp(u,vec2(0.),1.-px*.5)*uK).rgb; }
 float lum(vec3 c){ float l=dot(c,vec3(.3,.59,.11)); return sqrt(l/(1.+l)); }
 // v0.99.50 : les bords en escalier. Un bord se reconnaît au contraste avec les quatre voisins ; on le suit de part et d'autre jusqu'à ses bouts, et on
 // relit l'image un peu à côté, d'autant plus qu'on est près d'une marche (principe du « FXAA »). Loin d'un bord, on garde le point tel quel.
 vec3 net4(vec2 u,vec3 c,float a){ vec3 N=lit(u+vec2(0.,px.y)), Z=lit(u-vec2(0.,px.y)), E=lit(u+vec2(px.x,0.)), W=lit(u-vec2(px.x,0.)); float m=lum(c), n=lum(N), s=lum(Z), e=lum(E), w=lum(W), hi=max(m,max(max(n,s),max(e,w))), lo=min(m,min(min(n,s),min(e,w))), r=hi-lo;
  if(lis<.5||r<max(.028,hi*.1)){ if(net>0.) c=clamp(c+(c-(N+Z+E+W)*.25)*net*(1.-a*2.),min(c,min(min(N,Z),min(E,W))),max(c,max(max(N,Z),max(E,W)))); return c; }
  float nw=lum(lit(u+vec2(-px.x,px.y))), ne=lum(lit(u+px)), sw=lum(lit(u-px)), se=lum(lit(u+vec2(px.x,-px.y)));
  bool hz=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e)>=abs(nw+ne-2.*n)+2.*abs(e+w-2.*m)+abs(sw+se-2.*s);
  float A=hz?n:e, B=hz?s:w, ga=A-m, gb=B-m, pas=hz?px.y:px.x, g=.25*max(abs(ga),abs(gb)), mi=.5*m; if(abs(ga)>=abs(gb)) mi+=.5*A; else { mi+=.5*B; pas=-pas; }
  vec2 q=u, o=hz?vec2(px.x,0.):vec2(0.,px.y); if(hz) q.y+=pas*.5; else q.x+=pas*.5; vec2 q1=q-o, q2=q+o; float l1=lum(lit(q1))-mi, l2=lum(lit(q2))-mi; bool f1=abs(l1)>=g, f2=abs(l2)>=g;
  for(int i=0;i<9;i++){ if(f1&&f2) break; float k=i<3?1.:i<6?2.:4.; if(!f1){ q1-=o*k; l1=lum(lit(q1))-mi; f1=abs(l1)>=g; } if(!f2){ q2+=o*k; l2=lum(lit(q2))-mi; f2=abs(l2)>=g; } }
  float d1=hz?u.x-q1.x:u.y-q1.y, d2=hz?q2.x-u.x:q2.y-u.y, t=d1<d2?l1:l2, x=(t<0.)!=(m<mi)?.5-min(d1,d2)/(d1+d2):0., v=clamp(abs((2.*(n+s+e+w)+nw+ne+sw+se)/12.-m)/r,0.,1.); v=(3.-2.*v)*v*v; x=max(x,v*v*.55);
  if(hz) u.y+=x*pas; else u.x+=x*pas; return lit(u); }
 void main(){ vec3 c=lit(vUv); float d=abs(vUv.y-.52)*2., a=smoothstep(.5,1.,d)*tilt;
  if(a<.5&&lis+net>0.) c=net4(vUv,c,a);
  if(a>.01){ vec2 q=a*2.6/res; vec3 s=c*2.; for(int i=0;i<10;i++){ float t=float(i)*.6283+d*3., r=.45+.55*fract(float(i)*.618); s+=lit(vUv+vec2(cos(t),sin(t))*q*r); } c=s/12.; }
  if(ao>.5){ float k=texture(tA,vUv*uK).r; c*=vec3(k)+(1.-k)*tint; }
  if(lu>.5) c+=texture(tB,vUv*uK).rgb;
  float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat); c=(c-.18)*con+.18; c*=vec3(1.+warm,1.,1.-warm);
  vec2 q=vUv-.5; c*=1.-vig*smoothstep(.25,.95,dot(q,q)*2.2); c=aces(max(c,0.)); c=mix(c*12.92,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));
  o=vec4(c+(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.,1.); }`
};
function imgProg(nom){ const gl=IMG.gl, mk=(t,s)=>{ const h=gl.createShader(t); gl.shaderSource(h,s); gl.compileShader(h); return h; }, p=gl.createProgram(), v=mk(gl.VERTEX_SHADER,IMG_VS), f=mk(gl.FRAGMENT_SHADER,IMG_FS[nom]); gl.attachShader(p,v); gl.attachShader(p,f); gl.linkProgram(p); return {p,v,f,nom,u:null}; }
function imgPret(P){ const gl=IMG.gl; if(!gl.getProgramParameter(P.p,gl.LINK_STATUS)) throw new Error('image '+P.nom+' : '+(gl.getShaderInfoLog(P.f)||gl.getProgramInfoLog(P.p)||'?')); gl.deleteShader(P.v); gl.deleteShader(P.f); P.u={}; const n=gl.getProgramParameter(P.p,gl.ACTIVE_UNIFORMS); for(let i=0;i<n;i++){ const a=gl.getActiveUniform(P.p,i), k=a.name.replace('[0]',''); P.u[k]=gl.getUniformLocation(P.p,a.name); } }
// une petite image de travail, sans passer par la bibliothèque
function imgToile(fmt){ const gl=IMG.gl, T={t:gl.createTexture(),fb:gl.createFramebuffer(),fmt,w:0,h:0}; return T; }
function imgTaille(T,w,h){ if(T.w===w&&T.h===h) return; const gl=IMG.gl, st=renderer.state, F={rg:[gl.RG16F,gl.RG,gl.HALF_FLOAT],hdr:IMG.r11?[gl.R11F_G11F_B10F,gl.RGB,gl.HALF_FLOAT]:[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]}[T.fmt]; T.w=w; T.h=h; st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D,T.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
 gl.texImage2D(gl.TEXTURE_2D,0,F[0],w,h,0,F[1],F[2],null); for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v);
 st.bindFramebuffer(gl.FRAMEBUFFER,T.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.t,0); if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('image : format refusé '+T.fmt); }
const IMG_ACES=1.08;
function imgScene(){ const A=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:IMG.r11?THREE.RGBFormat:THREE.RGBAFormat,samples:GFX_AA,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false}); if(IMG.r11) A.texture.internalFormat='R11F_G11F_B10F'; if(GFX.aoOn){ A.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType); } return A; }
function imgInit(){ const gl=IMG.gl=renderer.getContext(); if(!gl.RG16F||(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('images à virgule absentes');
 const P={}; for(const k in IMG_FS) P[k]=imgProg(k);      // (relus à la première image : la puce a eu le temps de les préparer)
 // les flous des lueurs : mêmes largeurs que l'effet d'origine (5, 7, 9 et 11 points), lus deux par deux
 const gs=[5,7,9,11].map(R=>{ const w=[]; let t=0; for(let i=0;i<R;i++){ w.push(Math.exp(-.5*i*i/(R*R))); t+=w[i]*(i?2:1); } const Q=[], O=[]; for(let i=1;i<R;i+=2){ const a=w[i]/t, b=i+1<R?w[i+1]/t:0; Q.push(a+b); O.push((i*a+(i+1)*b)/(a+b)); } return {p0:w[0]/t,P:new Float32Array([...Q,0,0,0,0,0,0].slice(0,6)),R:new Float32Array([...O,0,0,0,0,0,0].slice(0,6)),n:Q.length}; });
 const T={a1:imgToile('rg'),a2:imgToile('rg')}; for(let i=0;i<4;i++){ T['v'+i]=imgToile('hdr'); T['h'+i]=imgToile('hdr'); } T.lu=imgToile('hdr');
 const A=imgScene(), M={P,T,gs,A,pr:1,w:2,h:2}; IMG.M=M;
 const U={res:{value:new THREE.Vector2(2,2)},tilt:{value:1},vig:{value:.26}};
 GFX.ao=GFX.aoOn?{enabled:true,power:5}:null; GFX.bloom={enabled:true,threshold:3,strength:.3}; GFX.fin={uniforms:U};
 GFX.comp={passes:[{constructor:{name:'Salle'}},{constructor:{name:'Ombres de contact ½'}},{constructor:{name:'Lueurs ¼'}},{constructor:{name:'Mélange final'}}],img:M,
  setPixelRatio(v){ M.pr=v; imgDim(M); },setSize(w,h){ M.w=w; M.h=h; imgDim(M); },
  dispose(){ A.dispose(); if(A.depthTexture) A.depthTexture.dispose(); for(const k in T){ gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].fb); } for(const k in P) gl.deleteProgram(P[k].p); if(IMG.M===M) IMG.M=null; },
  render(){ if(!M.pret){ try{ for(const k in P) imgPret(P[k]); M.pret=true; }catch(e){ console.warn('image',e); IMG.on=false; GFX.comp=null; gfxInit(); if(GFX.comp){ gfxResize(); GFX.comp.render(); } return; } } imgRend(M); }}; }
function imgDim(M){ const W=Math.max(8,Math.floor(M.w*M.pr)), H=Math.max(8,Math.floor(M.h*M.pr)); if(M.W===W&&M.H===H) return; M.W=W; M.H=H; M.A.setSize(W,H); const T=M.T, q=(n,d)=>Math.max(2,Math.ceil(n/d)); for(const k of ['a1','a2']) imgTaille(T[k],q(W,2),q(H,2)); for(let i=0;i<4;i++) for(const k of ['v','h']) imgTaille(T[k+i],q(W,4<<i),q(H,4<<i)); imgTaille(T.lu,q(W,4),q(H,4)); renderer.setRenderTarget(null); }
const _imV=new THREE.Vector4();
function imgRend(M){ const gl=IMG.gl, st=renderer.state, {P,T,A}=M, W=M.W, H=M.H, s=IMG.s, w=Math.max(8,Math.round(W*s)), h=Math.max(8,Math.round(H*s)), kx=w/W, ky=h/H, AO=!!(GFX.ao&&GFX.ao.enabled&&A.depthTexture), LU=GFX.bloom.enabled&&GFX.bloom.strength>0;
 // 1. la salle et la ville, dans la partie utile de l'image
 A.viewport.set(0,0,w,h); A.scissor.set(0,0,w,h); A.scissorTest=s<1; const old=renderer.getRenderTarget(); renderer.setRenderTarget(A); renderer.render(scene,camera);
 if(!AO&&!GFX_AA) gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);
 const pr=renderer.properties, tC=pr.get(A.texture).__webglTexture, tD=A.depthTexture?pr.get(A.depthTexture).__webglTexture:null; let n=0, U=null;
 st.setBlending(THREE.NoBlending); st.buffers.depth.setTest(false); st.buffers.depth.setMask(false); st.buffers.color.setMask(true); st.setCullFace(THREE.CullFaceNone); st.setScissorTest(false); st.disable(gl.POLYGON_OFFSET_FILL);
 const prog=p=>{ st.useProgram(P[p].p); U=P[p].u; n=0; }, tex=(k,t)=>{ st.activeTexture(gl.TEXTURE0+n); st.bindTexture(gl.TEXTURE_2D,t); gl.uniform1i(U[k],n++); }, f1=(k,v)=>gl.uniform1f(U[k],v), f2=(k,a,b)=>gl.uniform2f(U[k],a,b);
 const vers=(t,vw,vh)=>{ st.bindFramebuffer(gl.FRAMEBUFFER,t?t.fb:null); if(t) gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0]); st.viewport(_imV.set(0,0,vw,vh)); }, trace=()=>gl.drawArrays(gl.TRIANGLES,0,3);
 // 2. ombres de contact, en demi-finesse
 if(AO){ const aw=Math.max(2,Math.ceil(w/2)), ah=Math.max(2,Math.ceil(h/2)), ax=aw/T.a1.w, ay=ah/T.a1.h; prog('ao'); vers(T.a1,aw,ah); tex('tD',tD); f2('uK',kx,ky); f2('px',1/aw,1/ah); f1('near',camera.near); f1('far',camera.far); f1('tanF',Math.tan(camera.fov*Math.PI/360)); f1('aspect',camera.aspect); f1('radius',.5); f1('power',GFX.ao.power); trace();
  prog('flou'); vers(T.a2,aw,ah); tex('tA',T.a1.t); f2('uK',ax,ay); f2('dir',1/aw,0); trace(); vers(T.a1,aw,ah); n=0; tex('tA',T.a2.t); f2('dir',0,1/ah); trace(); M.ax=ax; M.ay=ay; }
 // 3. lueurs, en quart de finesse et moins
 if(LU){ const D=[0,1,2,3].map(i=>[Math.max(2,Math.ceil(w/(4<<i))),Math.max(2,Math.ceil(h/(4<<i)))]), K=D.map(([a,b],i)=>[a/T['v'+i].w,b/T['v'+i].h]);
  prog('vif'); vers(T.lu,D[0][0],D[0][1]); tex('tC',tC); f2('uK',kx,ky); f2('px',1/w,1/h); f1('seuil',GFX.bloom.threshold); trace(); let src=T.lu, sk=K[0];
  prog('gauss'); for(let i=0;i<4;i++){ const G=M.gs[i], [a,b]=D[i]; gl.uniform1i(U.n,G.n); f1('p0',G.p0); gl.uniform1fv(U.P,G.P); gl.uniform1fv(U.R,G.R); vers(T['h'+i],a,b); n=0; tex('tC',src.t); f2('uK',sk[0],sk[1]); f2('dir',1/a,0); trace(); vers(T['v'+i],a,b); n=0; tex('tC',T['h'+i].t); f2('uK',K[i][0],K[i][1]); f2('dir',0,1/b); trace(); src=T['v'+i]; sk=K[i]; }
  const r=.55, q=GFX.bloom.strength, F=x=>(x+(1.2-2*x)*r)*q; prog('somme'); vers(T.lu,D[0][0],D[0][1]); for(let i=0;i<4;i++) tex('t'+i,T['v'+i].t); f2('uK',K[0][0],K[0][1]); gl.uniform4f(U.f,F(1)+F(.8),F(.6),F(.4),F(.2)); trace(); M.lk=K[0]; }
 // 4. le mélange, directement à l'écran
 const fu=GFX.fin.uniforms, cv=renderer.domElement; prog('fin'); if(old){ renderer.setRenderTarget(old); st.viewport(_imV.set(0,0,old.width,old.height)); } else vers(null,cv.width,cv.height); tex('tC',tC); tex('tA',AO?T.a1.t:tC); tex('tB',LU?T.lu.t:tC); f2('uK',kx,ky); f2('px',1/w,1/h); f2('res',W,H); f1('ao',AO?1:0); f1('lu',LU?1:0); f1('tilt',fu.tilt.value); f1('vig',fu.vig.value); f1('sat',1.14); f1('con',1.05); f1('warm',.03); f1('expo',renderer.toneMappingExposure); f1('lis',GFX_AA?0:1); f1('net',s<.97?Math.min(.6,(1-s)*1.5):0); gl.uniform3f(U.tint,.2,.11,.07); trace();
 st.activeTexture(gl.TEXTURE0); st.buffers.depth.setTest(true); st.buffers.depth.setMask(true); renderer.setRenderTarget(old); }      // la profondeur redevient modifiable : sans cela, l'ombre de l'image suivante ne serait pas effacée
{ const f=gfxInit; gfxInit=function(){ if(!IMG.on) return f(); try{ imgInit(); }catch(e){ console.warn('image',e); IMG.on=false; GFX.comp=null; f(); } }; }
// le téléphone peut reprendre la puce graphique à un jeu mis de côté : au retour, nos passages et leurs images sont refaits
// (jusqu'ici, la lumière d'ambiance et l'ombre du soleil ne revenaient pas : la salle restait sombre jusqu'au prochain lancement)
renderer.domElement.addEventListener('webglcontextrestored',()=>{ try{ IMG.M=null; GFX.comp=null; const L=[scene]; if(BUST.sc) L.push(BUST.sc); for(const sc of L) sc.traverse(o=>{ if(o.isLight&&o.shadow) o.shadow.map=null; });
 if(IMG.ombre) imgOmbre(); ENV=envFait(); for(const sc of L) sc.environment=ENV; }catch(e){ console.warn('retour',e); } });

/* ---------- la finesse suit le téléphone ---------- */
// On regarde la durée moyenne des images, par paquets de 40. Trop longue : on économise d'abord ce qui ne se voit pas (ombre du soleil recalculée
// une image sur trois, couleurs de travail plus compactes), puis la finesse de la 3D passe au plus bas pour voir. Si cela n'apporte rien (c'est le
// processeur qui peine, pas la puce graphique), on la rend. Sinon elle remonte cran par cran jusqu'au plus fin qui reste fluide.
// Les textes et les menus ne changent jamais.
const RES={min:.6,last:0,ft:0,k:0,etat:'libre',s0:1,ft0:0,plaf:1,plafT:0,hold:0,eco:0,bon:0,lent:0,vite:false,att:0,rate:0,on:false};
try{ RES.on=!navigator.webdriver||localStorage.getItem('bv_res_test')==='1'; const m=JSON.parse(localStorage.getItem('bv_finesse')||'null'); if(m&&RES.on){ IMG.s=Math.min(1,Math.max(RES.min,+m.s||1)); RES.eco0=!!m.e; } }catch(e){}
const resFini=()=>!RES.on||!IMG.on||!GFX.on||LITE||!!(RES.eco&&(IMG.s<=RES.min+.01||performance.now()<RES.hold));
function resR11(){ if(IMG.r11||IMG.r11non) return; const gl=renderer.getContext(); if(!gl.getExtension('EXT_color_buffer_float')){ IMG.r11non=true; return; } IMG.r11=true; const c=GFX.comp; if(c&&c.img){ try{ c.dispose(); }catch(e){} GFX.comp=null; } }
function resEco(v){ RES.eco=v; PF.ombre=v?3:2; if(v) resR11(); resNote(); }
function resNote(){ try{ localStorage.setItem('bv_finesse',JSON.stringify({s:IMG.s,e:RES.eco})); }catch(e){} }
function resMesure(now){ if(!RES.on||!IMG.on||!GFX.on||LITE) return; if(RES.eco0){ RES.eco0=false; resEco(1); }
 const d=now-RES.last; RES.last=now; if(!(d>0)||d>150||document.hidden||mode!=='play'||ui.panel){ RES.k=0; RES.ft=0; return; }
 RES.ft+=d; if(++RES.k<40) return; const m=RES.ft/RES.k, T=optG('fps',0)===1?33.4:16.7; RES.k=0; RES.ft=0; RES.m=m; if(RES.att>0){ RES.att--; return; }      // un paquet de repos après chaque changement
 if(RES.etat==='essai'){ RES.etat='libre'; if(m<RES.ft0*.94){ RES.rate=0; RES.vite=true; RES.plaf=RES.s0; RES.plafT=now+90000; resNote(); } else { IMG.s=RES.s0; RES.hold=now+45000*Math.pow(2,Math.min(4,RES.rate++)); resNote(); return; } }
 if(RES.etat==='monte'){ RES.etat='libre'; if(m>T*1.15){ IMG.s=RES.s0; RES.plaf=RES.s0; RES.plafT=now+90000; RES.att=1; RES.vite=false; } resNote(); return; }
 if(now>RES.plafT) RES.plaf=1;
 if(m>T*1.2){ RES.bon=0; if(++RES.lent<2) return; RES.lent=0; if(!RES.eco){ resEco(1); RES.att=1; return; } if(IMG.s>RES.min+.01&&now>=RES.hold){ RES.ft0=m; RES.s0=IMG.s; IMG.s=RES.min; RES.etat='essai'; RES.att=1; } return; }
 RES.lent=0; if(m<T*1.07&&IMG.s<RES.plaf-.01){ if(++RES.bon>=(RES.vite?2:12)){ RES.bon=0; RES.s0=IMG.s; IMG.s=Math.min(RES.plaf,+(IMG.s+.1).toFixed(2)); RES.etat='monte'; RES.att=1; } } else RES.bon=0; }
{ const f=gfxRender; gfxRender=function(){ if(NEUF49){ NEUF49=false; try{ if(optG('res',0)>0) optSet('res',0); }catch(e){} } resMesure(performance.now()); return f(); }; }

