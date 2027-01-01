/* =========================================================
   LES FORMES DE TÊTE (v0.99.93)
   ---------------------------------------------------------
   Tout ce qui tient à la tête (crâne, oreilles, cheveux, barbe, lunettes, chapeaux) est modelé sur un œuf (HDH), puis déformé
   ensemble au montage du personnage : rien ne se traverse, et une nouvelle coiffure n'a rien à prévoir.
   n  : la rondeur des angles (2 = l'œuf d'avant, 3 = nettement carré)
   sx, sy : largeur et hauteur ; ma : la mâchoire, plus large (+) ou plus fine (-)
   ========================================================= */
const TETES={
 carre:{n:2.85,sx:.985,sy:.97,ma:.07},
 large:{n:2.7,sx:1.02,sy:.965,ma:.05},
 haut:{n:2.7,sx:.94,sy:1.04,ma:.05},
 doux:{n:2.45,sx:.985,sy:.985,ma:.02},
 fin:{n:2.6,sx:.975,sy:1,ma:-.045}};
// les personnages de l'histoire gardent toujours la leur
const TETE_QUI={o:'doux',b:'haut',c:'fin',j:'fin',s:'carre',p:'haut',l:'large',r:'large',y:'carre',a:'carre',z:'doux'};
// tirée du numéro de la personne, à part : ses cheveux, sa tenue et le reste ne changent pas
function teteDe(S,id){ if(S.who){ if(TETE_QUI[S.who]) return TETE_QUI[S.who]; id=0; for(const c of S.who) id=(id*31+c.charCodeAt(0))%99991; } const r=seeded(id*53+7)(); if(S.kid) return r<.6?'doux':r<.8?'carre':'large';
 if(S.fem) return r<.3?'doux':r<.58?'fin':r<.76?'haut':r<.9?'carre':'large'; return r<.38?'carre':r<.6?'large':r<.82?'haut':r<.92?'doux':'fin'; }
// déforme un point du repère de la tête ; loin du crâne (bord d'un chapeau de paille, longs cheveux), la forme s'efface
function tetePt(T,x,y,z,o){ const a=Math.abs(x)/HDH[0], b=Math.abs(y-HDH[3])/HDH[1], c=Math.abs(z)/HDH[2], L=Math.hypot(a,b,c); let f=1; 
 if(L>1e-5){ const w=1-sst(1.35,1.95,L), q=L/Math.pow(Math.pow(a,T.n)+Math.pow(b,T.n)+Math.pow(c,T.n),1/T.n); f=1+(q*.985-1)*w; }
 const m=1+T.ma*sst(.1,-.75,(y-HDH[3])/HDH[1])*(1-sst(1.35,1.95,L)); o[0]=x*f*T.sx*m; o[1]=HDH[3]+(y-HDH[3])*f*T.sy; o[2]=z*f; return o; }
// les os du visage suivent la peau
function teteOs(S,R){ const T=TETES[S.tete]; if(!T) return R; for(const n of ['eyeR','eyeL','browR','browL','arcs','mSmile','mOpen']) R[n]=tetePt(T,R[n][0],R[n][1],R[n][2],[]); return R; }
// le maillage monté : on déforme ce que porte l'os de la tête ; yeux, sourcils et bouche ont déjà bougé avec leurs os
function teteGeo(S,g,wp){ const T=TETES[S.tete]; if(!T) return g; const P=g.attributes.position.array, N=g.attributes.normal.array, I=g.attributes.skinIndex.array, W=g.attributes.skinWeight.array, H=wp.head, E=1e-4, o=[],a=[],b=[],c=[], tt=new Set([HDI.head,HDI.hair1,HDI.hair2]);
 for(let i=0,n=P.length/3;i<n;i++){ const k=i*3, q=i*4, w=(tt.has(I[q])?W[q]:0)+(tt.has(I[q+1])?W[q+1]:0); if(w<.01) continue; const x=P[k]-H[0], y=P[k+1]-H[1], z=P[k+2]-H[2]; tetePt(T,x,y,z,o);
  tetePt(T,x+E,y,z,a); tetePt(T,x,y+E,z,b); tetePt(T,x,y,z+E,c); for(let j=0;j<3;j++){ a[j]-=o[j]; b[j]-=o[j]; c[j]-=o[j]; }
  const nx=N[k],ny=N[k+1],nz=N[k+2];      // la normale suit : cofacteurs de la déformation
  let X=(b[1]*c[2]-b[2]*c[1])*nx+(c[1]*a[2]-c[2]*a[1])*ny+(a[1]*b[2]-a[2]*b[1])*nz, Y=(b[2]*c[0]-b[0]*c[2])*nx+(c[2]*a[0]-c[0]*a[2])*ny+(a[2]*b[0]-a[0]*b[2])*nz, Z=(b[0]*c[1]-b[1]*c[0])*nx+(c[0]*a[1]-c[1]*a[0])*ny+(a[0]*b[1]-a[1]*b[0])*nz; const l=Math.hypot(X,Y,Z);
  if(l>0){ N[k]=X/l; N[k+1]=Y/l; N[k+2]=Z/l; } P[k]+=(o[0]-x)*w; P[k+1]+=(o[1]-y)*w; P[k+2]+=(o[2]-z)*w; }
 return g; }
