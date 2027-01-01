/* =========================================================
   LA GARDE-ROBE DE L'ÉQUIPE (v0.99.87)
   Demandes de Sally (31 décembre) : « des habits premium pour le personnel », « que chaque personnage soit customizable sur les habits »,
   « les personnes premium ont des habits premium en plus de ce qui est disponible pour tous les autres ».
   - Chacun s'habille à part : haut, tablier, coiffe, cou, détail, couleur du bas. Une pièce « metier » veut dire : comme d'origine.
   - TN_P : les pièces pour tout le monde. Les simples sont gratuites ; les premium (pr) s'achètent une fois en pièces du jeu, à partir
     d'un niveau du bistrot (nv), et toute l'équipe peut ensuite les porter. Purement décoratif : aucun bonus.
   - TN_X : les habits exclusifs des six personnages premium, taillés sur leur tenue (src/premium.js). Le premier est offert.
   - state.tn={a:{pièce:1}, p:{personnage:habits}} ; un employé ordinaire garde les siens dans sa fiche (s.hab). Absent : tenue
     d'origine. Habits : {h,t,c,n,a} les pièces, {hc,tc,cc,nc,ac,bc} les couleurs. Ne pas renommer les clés de TN_P, TN_X et TN_C ;
     une clé inconnue est ignorée.
   ========================================================= */
const TN_C={blanc:['Blanc','#fbf8f0'],gris:['Gris','#8d95a1'],noir:['Noir','#25252f'],marine:['Bleu marine','#26396b'],bleu:['Bleu','#4a8fd6'],turq:['Turquoise','#2aa39b'],vert:['Vert','#3f8a52'],menthe:['Menthe','#a9dcc0'],jaune:['Jaune','#f0bd3e'],orange:['Orange','#e5792f'],rouge:['Rouge','#c92f3c'],bord:['Bordeaux','#7d2038'],rose:['Rose','#f1a0bf'],violet:['Violet','#7650b0'],brun:['Brun','#80502f']};
const TN_S={h:'Haut',t:'Tablier',c:'Coiffe',n:'Cou',a:'Détail',b:'Bas'};
const TN_P={
 h:{metier:{n:'D’origine'},marin:{n:'Marinière'},chemise:{n:'Chemise'},polo:{n:'Polo'},roule:{n:'Col roulé'},
  brode:{n:'Gilet brodé',pr:2400,nv:6},soiree:{n:'Veste de soirée',pr:3200,nv:8},officier:{n:'Veste d’officier',pr:4200,nv:10},paillettes:{n:'Veste à paillettes',pr:5500,nv:13}},
 t:{metier:{n:'D’origine'},aucun:{n:'Sans tablier'},court:{n:'Court'},long:{n:'Long'},bavette:{n:'À bavette'},cuir:{n:'Cuir cousu',pr:1500,nv:5},satin:{n:'Satin brodé d’or',pr:2600,nv:9}},
 c:{metier:{n:'D’origine'},aucun:{n:'Tête nue'},toque:{n:'Toque'},casquette:{n:'Casquette'},beret:{n:'Béret'},canotier:{n:'Canotier'},fichu:{n:'Fichu'},
  borsa:{n:'Borsalino à plume',pr:1400,nv:5},fleurs:{n:'Couronne de fleurs',pr:1600,nv:7},grande:{n:'Grande toque d’or',pr:2200,nv:9},hdf:{n:'Haut-de-forme',pr:2800,nv:11}},
 n:{metier:{n:'D’origine'},aucun:{n:'Rien'},noeud:{n:'Nœud papillon'},cravate:{n:'Cravate'},echarpe:{n:'Écharpe'},soie:{n:'Foulard de soie',pr:900,nv:4},laval:{n:'Lavallière',pr:1300,nv:7}},
 a:{metier:{n:'Rien'},lunettes:{n:'Lunettes rondes'},rose:{n:'Rose au revers',pr:800,nv:4},etoile:{n:'Étoile d’or',pr:1200,nv:6},montre:{n:'Montre à gousset',pr:1800,nv:8},cape:{n:'Grande cape',pr:3000,nv:12}},
};
// les habits exclusifs : pal remplace les couleurs de leur tenue d'origine, x ajoute des pièces
const TN_X={
 victo:{x1:{n:'Blanche de gala',nv:5,pal:{'#262631':'#fbf6ea','#0e0e15':'#c9bfae','#8c2338':'#26396b','#5f1424':'#141f40','#17171f':'#26396b','#07070c':'#141f40'}},
  x2:{n:'Nuit étoilée',pr:4000,nv:9,pal:{'#262631':'#2a3f86','#0e0e15':'#131d47','#8c2338':'#e9c25c','#5f1424':'#a57a1f','#17171f':'#1a2757','#07070c':'#0b1230','#ffffff':'#e6ebff','#b9bccb':'#93a0d6'},x:'astres'}},
 dorian:{x1:{n:'Habit d’ivoire',nv:5,pal:{'#1b1c27':'#f6eedb','#0a0b12':'#cdbf9f','#34374c':'#d8c7a2','#fbf3df':'#7d2038','#d9cba8':'#4b1020','#e9dcbb':'#94304a','#3b4f96':'#7d2038'}},
  x2:{n:'Velours émeraude',pr:4000,nv:9,pal:{'#1b1c27':'#17614a','#0a0b12':'#08291f','#34374c':'#0d3b2d','#3b4f96':'#e0b24a'},x:'cape'}},
 nino:{x1:{n:'Soir de Broadway',nv:5,pal:{'#8e2740':'#23242f','#561325':'#0f1016','#6d1a30':'#50546a','#eaa93a':'#fbf8f0','#f2b94e':'#ffffff','#f4c063':'#ffffff','#b87c1e':'#c9c2b2','#2f7a5c':'#c92f3c','#174a36':'#6d101b','#6b4128':'#2b2d3a','#3f2415':'#14151d','#d8a765':'#b9bec9','#c08d52':'#8b90a0'}},
  x2:{n:'Carnaval',pr:4000,nv:9,pal:{'#8e2740':'#1f9a96','#561325':'#c93a78','#6d1a30':'#f3c54a','#eaa93a':'#f07fa8','#f2b94e':'#ffd9e6','#f4c063':'#ffd9e6','#b87c1e':'#b34a76','#2f7a5c':'#f0a52e','#174a36':'#a5620c','#6b4128':'#5b3a96','#3f2415':'#331d5c','#d8a765':'#f3c54a','#c08d52':'#8b66cf'},x:'confettis'}},
 celes:{x1:{n:'Pistache',nv:8,pal:{'#f6a9c5':'#b4dba0','#d9769c':'#6fa45c','#8a3f63':'#4d7a45','#5a2340':'#294a26','#f3b9cd':'#dcefc9','#ec94b5':'#8fc27a','#b9557d':'#4d7a45','#ffdbe6':'#eef7e2','#e6b7c6':'#b9d3a6','#ffe3ec':'#eaf6df','#ffe9f0':'#f0f8e8','#e79dbb':'#9ec58a','#f48fb1':'#8fc27a','#f0709b':'#7fb868','#8a2f52':'#3d6637'}},
  x2:{n:'Chocolat doré',pr:4000,nv:11,pal:{'#f6a9c5':'#7a4a30','#d9769c':'#d8a53a','#8a3f63':'#4a2918','#5a2340':'#22110a','#f3b9cd':'#e6bd55','#ec94b5':'#d8a53a','#b9557d':'#8f6614','#ffdbe6':'#f3dfc2','#e6b7c6':'#c9a679','#ffe3ec':'#5b3420','#ffe9f0':'#6b3f28','#e79dbb':'#3a1f12','#f48fb1':'#d8a53a','#f0709b':'#5b3420','#8a2f52':'#3a1f12'},x:'perles'}},
 palom:{x1:{n:'Tango noir',nv:8,pal:{'#cf2836':'#2a2630','#7d0f22':'#0d0b11','#e23a47':'#3a3542','#8f1529':'#17141c','#ec4854':'#c92f3c','#1a151d':'#a81f30','#3a3040':'#5f0d1a','#050307':'#4d0914'}},
  x2:{n:'Flamenca du soleil',pr:4000,nv:11,pal:{'#cf2836':'#f0a92c','#7d0f22':'#a8600e','#e23a47':'#f7c24a','#8f1529':'#c07a18','#ec4854':'#ffffff','#1a151d':'#1f6f86','#3a3040':'#0f3d4c','#050307':'#0b2f3b','#ff5a64':'#ffffff','#9c1226':'#f0a92c'},x:'pois'}},
 eloi:{x1:{n:'Laboratoire',nv:8,pal:{'#efe3c8':'#cfe6ea','#c9b78f':'#8fb4bb','#96592f':'#f4f1e8','#5b3217':'#c5bfae','#e2b87a':'#2aa39b','#4a2c1b':'#2b5f6b','#2f7f8a':'#e5792f','#184a52':'#9a4510','#fbf3de':'#ffffff'}},
  x2:{n:'Aviateur',pr:4000,nv:11,pal:{'#efe3c8':'#8a5a34','#c9b78f':'#54331a','#96592f':'#38517f','#5b3217':'#1c2b4a','#e2b87a':'#e6bd55','#2f7f8a':'#fbf6ea','#184a52':'#c4b89d','#fbf3de':'#e9d9b4'},x:'ailes'}},
};
// ce que chaque métier porte quand on quitte une tenue taillée d'une pièce
const TN_BASE={chef:{fit:'chef',apron:'short',apC:'#ece5d8'},waiter:{fit:'waiter',apron:'long',apC:'#22242c'},barman:{fit:'waiter',apron:'long',apC:'#22242c'},cleaner:{fit:'cleaner',apron:'bib',apC:'#1f7d80'}};
const TN_HAUT={victo:'#262631',celes:'#f6a9c5',palom:'#cf2836',eloi:'#efe3c8'};      // la couleur de leurs manches
const tnA=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
const tnEt=()=>{ let T=state.tn; if(!T||typeof T!=='object'||Array.isArray(T)) T=state.tn={}; for(const k of ['a','p']) if(!T[k]||typeof T[k]!=='object') T[k]={}; return T; };
const tnPiece=(z,k,pk)=>tnA(TN_P[z],k)?TN_P[z][k]:z==='h'&&pk&&tnA(TN_X,pk)&&tnA(TN_X[pk],k)?TN_X[pk][k]:null;
const tnCle=(z,k,pk)=>k[0]==='x'&&z==='h'&&pk?pk+':'+k:z+':'+k;
const tnA1=(z,k,pk)=>{ const p=tnPiece(z,k,pk); return !!p&&(!p.pr||!!tnEt().a[tnCle(z,k,pk)]); };
// les habits de quelqu'un, relus : une clé inconnue compte pour rien
function tnHab(s){ if(!s||!state) return null; const h=s.tnE||(s.pk?state.tn&&state.tn.p&&state.tn.p[s.pk]:s.hab); if(!h||typeof h!=='object') return null; const o={}; let n=0;
 for(const z of 'htcna') if(h[z]&&h[z]!=='metier'&&tnPiece(z,h[z],s.pk)){ o[z]=h[z]; n++; } for(const z of 'htcnab') if(tnA(TN_C,h[z+'c'])){ o[z+'c']=h[z+'c']; n++; } return n?o:null; }
const tnSig=h=>h?['h','t','c','n','a','hc','tc','cc','nc','ac','bc'].map(k=>h[k]||'').join('.'):'';
const tnTaille=(S,h)=>!!S.px&&(!h||!h.h||h.h[0]==='x');      // porte-t-il une tenue taillée d'une pièce ?

// ---------- habiller : la fiche du personnage (hdSpec), puis ses pièces (hdItems) ----------
function tnDe(a){ const s=a&&a.s; if(!s) return null; if(s.tnE||s.pk||s.hab) return tnHab(s); if(s.role==='story'||!s.outfit) return null; const w=hdWho(a); return w&&tnA(PK,w)?tnHab({pk:w}):null; }
const tnFonce=c=>{ const q=hdC(c); return q.r+q.g+q.b<.25; };
function tnPose(S,h){ const col=z=>h[z+'c']?TN_C[h[z+'c']][1]:null, role=S.tnR, taille=tnTaille(S,h), X=taille&&h.h?TN_X[S.px][h.h]:null; S.tn=h; S.tnG=!taille&&!!S.px;
 if(h.bc&&!taille) S.bottom=col('b'); if(h.bc&&taille&&!['celes','palom'].includes(S.px)) S.bottom=col('b');
 if(X){ S.tnPal=X.pal; S.tnX=X.x||null; if(X.x==='cape') S.cape=['#0f4231','#e0b24a']; const m=TN_HAUT[S.px]; if(m) S.top=S.sleeveC=X.pal[m]; }
 if(!taille&&h.h){ const c=col('h'), haut=h.h, n0=S.neckw, vest0=S.vest; Object.assign(S,{sleeveC:null,vest:null,lap:false,tails:0,susp:null,torch:null,marin:null,cape:null,etoile:null,rose:null,lis:null,galon:null,carte:0,macaron:0,volants:null,btn:0,btnC:null,col:null,outils:0,fit:'shirt',sl:'long',tail:false});
  if(S.px){ const B=TN_BASE[role]||TN_BASE.waiter; S.apron=S.bot==='skirt'?null:B.apron; S.apC=B.apC; S.neckw=null; S.pxTr=null; }
  if(haut==='marin'){ S.top='#fdfbf4'; S.marin=c||'#2a4a86'; S.col='ring'; } else if(haut==='chemise'){ S.top=c||'#dbe8f6'; S.col='flaps'; S.btn=3; } else if(haut==='polo'){ S.top=c||'#3f8a6a'; S.sl='short'; S.col='flaps'; S.btn=2; } else if(haut==='roule'){ S.top=c||'#7d2038'; S.tnRoul=1; }
  else { S.tnH=haut; S.tnHC=c||{brode:'#5b2348',soiree:'#20222f',officier:'#a62634',paillettes:'#4a3a9c'}[haut]; S.top=haut==='brode'||haut==='soiree'?'#fdfaf1':S.tnHC; S.sleeveC=haut==='brode'?null:S.tnHC; if(haut==='soiree'){ S.neckw=null; S.apC=S.apron==='short'?'#fdfaf1':S.apC; } if(haut!=='brode'&&!h.n) S.neckw=null; }
  if(n0==='kerchief'&&haut!=='chemise'&&!S.tnH&&!S.px) S.neckw='kerchief'; if(haut==='roule'&&!h.n) S.neckw=null; if(vest0&&!h.n&&haut!=='chemise'&&haut!=='brode') S.neckw=null; }
 else if(h.hc){ const c=col('h'); if(S.px){ S.tnTeint=c; if(TN_HAUT[S.px]&&S.px!=='eloi') S.top=S.sleeveC=c; } else if(S.vest){ if(S.sleeveC===S.vest) S.sleeveC=c; S.vest=c; } else { S.top=c; if(S.sleeveC) S.sleeveC=c; } }
 if(!taille){ if(h.t){ const T={aucun:null,court:'short',long:'long',bavette:'bib'}; S.torch=null; if(h.t in T){ S.apron=T[h.t]; if(S.px||!S.apC) S.apC='#f4efe6'; } else { S.apron=null; S.belt=false; S.tnT=h.t; S.tnTC=col('t')||(h.t==='cuir'?null:'#23253a'); } if(h.t!=='aucun'&&h.t!=='bavette'&&(S.bot==='skirt'||S.bot==='dress')) S.bot='pants'; } if(h.tc&&S.apron) S.apC=col('t'); }
 if(h.c){ const K={aucun:null,toque:'toque',casquette:'cap',beret:'beret',canotier:'straw',fichu:'foulard',borsa:'fedora',fleurs:null,grande:'toque',hdf:'hdf'}; Object.assign(S,{hatK:K[h.c],hatC:col('c')||{casquette:'#a62634',beret:'#26396b',fichu:'#c92f3c',borsa:'#4a4038',hdf:'#1c1d26'}[h.c]||null,hatB:h.c==='borsa'?'#e6bd55':h.c==='hdf'?'#b3202f':null,couronne:null,fleur:null,lunettes:null,pois:h.c==='fichu'?'#ffffff':null,toqC:null,tnCo:1,pxCap:0}); if(h.c==='fleurs') S.couronne=[col('c')||'#f7b8cf','#ffffff','#f3cf5a']; if(h.c==='toque'&&h.cc) S.toqC=col('c'); }
 else if(h.cc){ S.hatC=col('c'); if(S.hatK==='toque') S.toqC=col('c'); }
 if(!taille){ if(h.n){ S.neckl=false; S.neckC=null; S.neckw={noeud:'bowtie',cravate:'tie',echarpe:'scarf'}[h.n]||null; if(h.n==='noeud') S.neckC=col('n')||'#b3202f'; else if(h.n==='soie'||h.n==='laval'){ S.tnN=h.n; S.tnNC=col('n')||(h.n==='soie'?'#2f7a5c':'#fffaf0'); } } else if(h.nc&&S.neckw==='bowtie') S.neckC=col('n'); }
 if(h.a==='lunettes'){ S.glasses='round'; S.gcol=col('a')||'#2b2b30'; } else if(h.a==='cape'){ const c=col('a')||'#2f2148'; S.cape=[c,shade(c,tnFonce(c)?.25:-.3)]; } else if(h.a) S.tnD=h.a;
 S.trim=tnFonce(S.top)?shade(S.top,.22):shade(S.top,-.14); return S; }
{ const f=hdSpec; hdSpec=function(a){ const S=f(a), h=tnDe(a); if(!h) return S; S.tnR=a.s.pk?PK[a.s.pk].r:a.s.role; try{ return tnPose(S,h); }catch(e){ console.warn('tenue',e); return f(a); } }; }

// les couleurs maîtresses des tenues taillées : [teinte, ombre], reprises quand on change seulement la couleur du haut
const TN_M={victo:[['#262631'],['#0e0e15']],dorian:[['#1b1c27'],['#0a0b12','#34374c']],nino:[['#8e2740'],['#561325','#6d1a30']],celes:[['#f6a9c5','#ec94b5'],['#d9769c','#b9557d']],palom:[['#cf2836','#e23a47','#ec4854'],['#7d0f22','#8f1529']],eloi:[['#96592f'],['#5b3217']]};
const TN_COIF=['pxTqB','pxTq0','pxTq1','pxTqF0.268','pxTqF0.33','pxTqF0.332','pxCer','pxCerT','pxPlume','pxPeigne','pxRoseC'];
Object.assign(HDP,{
 tnRoul:()=>hdT('tnRoul',()=>{ const g=hgJoin(hgMove(hgTorus(.062,.059,.0145,24,7,{ry:.017}),0,.374,0),hgMove(hgTorus(.0575,.0545,.0135,24,7,{ry:.0165}),0,.4,0)); g.wf=hdWT; return g; }),
 // brandebourgs de la veste d'officier : quatre rangs de galon, une boucle à chaque bout
 tnBrand:bt=>hdT('tnBra'+bt,()=>{ const V=PXL.veste(bt), L=[]; for(let i=0;i<4;i++){ const y=.29-i*.042, w=.62-i*.055; for(const s of [-1,1]) L.push(pxGalon(V,pxTrait(9,t=>[s*(.06+w*t),y+.006*Math.sin(t*Math.PI)]),.0035,.0044,5,hdWT),pxGalon(V,pxTrait(9,t=>{ const q=t*Math.PI*2; return [s*(.06+w+.055-.055*Math.cos(q)),y+.0115*Math.sin(q)]; }),.0035,.0034,5,hdWT)); } return Object.assign(hgJoin(...L),{wf:hdWT}); }),
 tnBrandB:bt=>hdT('tnBrb'+bt,()=>{ const V=PXL.veste(bt), L=[]; for(let i=0;i<4;i++) for(const a of [-.1,.1]) L.push(pxPose(V,hgEll(9,6,0,0,0,.0105,.0105,.0065),a,.29-i*.042,.005)); return Object.assign(hgJoin(...L),{wf:hdWT}); }),
 // sous un tablier, la veste s'arrête à la taille : rien ne dépasse au travers
 tnVeste:bt=>hdT('tnVe'+bt,()=>{ const g=pxEtoffe(pxBuste(bt,.011).filter(q=>q[0]>.158).concat([[.15,hdTr(bt,.15,1)+.008,hdTr(bt,.15,2)+.008]]),{seg:30,rent:0}); g.wf=hdWT; return g; }),
 // un semis sur une étoffe : 0 paillettes, 1 étoiles, 2 pois ; toujours aux mêmes places
 tnSemis:(k,cle,L,n,r,y0,y1,a0,a1,d,wf)=>hdT('tnSe'+k+cle,()=>{ const q=seeded(41), o=[], et=R=>{ const P=[0,0,.004],I=[]; for(let i=0;i<10;i++){ const e=i%2?R*.45:R, b=i/10*Math.PI*2; P.push(Math.sin(b)*e,Math.cos(b)*e,0); I.push(0,1+(i+1)%10,1+i); } return {P,I}; };
   for(let i=0;i<n;i++){ const t=(i+.5)/n, y=y0+(y1-y0)*((i*.618034)%1), a=a0+(a1-a0)*((t+(q()-.5)*.6/n+1)%1), R=r*(.75+q()*.5); o.push(pxPose(L,k===1?et(R):hgEll(k===2?9:6,k===2?6:4,0,0,0,R,R,R*(k===2?.3:.45)),a,y,d)); } return Object.assign(hgJoin(...o),{wf:wf||hdWT}); }),
 tnRinceau:bt=>hdT('tnRin'+bt,()=>{ const V=pxBuste(bt,.0095), L=[]; for(const s of [-1,1]){ L.push(pxGalon(V,pxTrait(18,t=>[s*(.5+.13*Math.sin(t*Math.PI*3)),.128+.155*t]),.003,.0032,5,hdWT)); for(let i=0;i<5;i++){ const y=.142+i*.03, e=i%2?1:-1; L.push(pxGalon(V,pxTrait(8,t=>{ const q=t*4.6; return [s*(.5+e*.12+e*(.13-.02*q)*Math.cos(q)*.8),y+(.013-.0018*q)*Math.sin(q)]; }),.003,.0026,4,hdWT),pxPose(V,hgEll(7,5,0,0,0,.0062,.0062,.004),s*(.5-e*.2),y+.012,.003)); } } return Object.assign(hgJoin(...L),{wf:hdWT}); }),
 tnGrec:()=>hdT('tnGrec',()=>{ const P=[0,0,.008],I=[]; for(let i=0;i<10;i++){ const q=i%2?.0125:.029, a=i/10*Math.PI*2; P.push(Math.sin(a)*q,Math.cos(a)*q,0); I.push(0,1+(i+1)%10,1+i); } return hgMove({P,I},0,.299,.1665); }),
 // les petites ailes de laiton d'Éloi, de chaque côté du sac à vapeur
 tnAiles:()=>hdT('tnAil',()=>{ const L=[]; for(const s of [-1,1]) for(let i=0;i<5;i++){ const a=.95-i*.3, l=.2-i*.018, x=s*.085, y=.29-i*.012, z=-.2; L.push(hgTube([[x,y,z],[x+s*Math.cos(a)*l*.55,y+Math.sin(a)*l*.6,z-.012],[x+s*Math.cos(a)*l,y+Math.sin(a)*l*.86,z-.026]],t=>[.0205*Math.sin((.2+t*.72)*Math.PI),.004],7,{up:[0,0,1]})); } const g=hgJoin(...L); g.wf=()=>[1,1,1]; g.xf=(x,y,z)=>sst(.13,.26,Math.abs(x))*.6; return g; }),
});
function tnCoudre(it,S,wp){ const K=HDK, M=HD_BM, T=HDP, bt=S.bt, w=S.w, h=S.h, H=S.tn, OR='#e6bd55';
 const add=(t,at,c,k,bm,c2,o)=>{ if(t&&t.n) it.push(Object.assign({t,at,c:hdC(c),k:k===undefined?1:k,bm},c2?{c2:hdC(c2)}:{},o||{})); }, tor=(t,c,k,c2)=>add(t,wp.body,c,k,M.T,c2,{sx:w,sy:h}), hd=(t,c,k,c2)=>add(t,wp.head,c,k,M.H,c2);
 // reprendre quelques pièces d'une tenue premium, dans d'autres couleurs
 const prend=(px,L,pal,o)=>{ const ok=new Set(L), P=c=>pal&&c&&pal[c]||c, nul=()=>{}; o=o||{}; PX_PIECES[px]({S,K,bt,tor:(n,mk,c,k,c2,t)=>{ if(ok.has(n)&&!(S.apron&&px==='victo'&&(n==='ceint'||n==='boucle'))) tor(n==='V'&&S.apron?T.tnVeste(bt):t||hdT('px'+px+n+bt,mk),P(c),k,c2&&P(c2)); }, hd:nul, jambe:nul, pied:nul,
  bras:(n,c)=>{ if(o.bras) for(const s of [-1,1]) add(T[n](),wp.body,P(c),1,s<0?M.eaR:M.eaL,null,{sx:w,sy:h,mir:s<0}); },
  ep:(n,mk,c,k)=>{ if(!ok.has(n)) return; const t=hdT('px'+px+n,()=>{ const g=mk(); g.wf=(x,y,z)=>[0,1,1-sst(.07,.155,x)*.75]; return g; }); for(const s of [-1,1]) add(t,wp.body,P(c),k,s<0?M.eaR:M.eaL,null,{sx:w,sy:h,mir:s<0}); },
  arm:(s,t,c,k,mir,c2)=>{ if(o.bras) add(t,s<0?wp.armR:wp.armL,P(c),k,s<0?M.aR:M.aL,c2&&P(c2),{mir:!!mir}); }}); };
 const c=S.tnHC, f=c&&shade(c,tnFonce(c)?.16:-.3), n=c&&shade(c,-.5), libre=!H.n;
 if(S.tnRoul) tor(T.tnRoul(),shade(S.top,tnFonce(S.top)?.1:-.08));
 if(S.tnH==='officier'){ prend('victo',['V','ceint','boucle','col','color','epl'],{'#262631':c,'#0e0e15':n,'#8c2338':'#fbf3df'},{bras:1}); tor(T.tnBrand(bt),OR,K.metal); tor(T.tnBrandB(bt),'#f6dc8c',K.metal); }
 else if(S.tnH==='soiree') prend('dorian',['gil','gilB','plas','frac','rev','col',...(libre?['noeud']:[])],{'#1b1c27':c,'#0a0b12':n,'#34374c':f,'#fbf3df':f,'#d9cba8':n,'#fffef9':'#15161c','#c9ccd8':'#34374c'},{bras:1});
 else if(S.tnH==='brode'){ prend('nino',['gil','chem','gilG','gilB','col'],{'#8e2740':c,'#6d1a30':OR,'#eaa93a':'#fdfaf1','#b87c1e':'#cfc6b2','#f2b94e':'#ffffff','#561325':OR}); tor(T.tnRinceau(bt),'#f0cc6a',K.metal); for(const s of [-1,1]){ add(T.pxRevers(-.176,.0365,.02),s<0?wp.armR:wp.armL,'#ffffff',1,s<0?M.aR:M.aL); add(T.pxRevers(-.042,.0475,.011),s<0?wp.armR:wp.armL,OR,K.metal,s<0?M.aR:M.aL); } }
 else if(S.tnH==='paillettes'){ const V=PXL.veste(bt), cl=shade(c,.45); prend('victo',['V','col'],{'#262631':c,'#0e0e15':n},{bras:0}); const b=S.apron||S.tnT?1:0, y0=b?.168:.108; tor(T.tnSemis(0,'V'+b+bt,V,170,.0066,y0,.332,-Math.PI,Math.PI,.0015),cl,K.metal); tor(T.tnSemis(0,'W'+b+bt,V,60,.0052,y0,.33,-Math.PI,Math.PI,.002),'#fff2c4',K.metal); tor(hdT('tnPaF'+bt,()=>pxGalon(V,pxTrait(8,t=>[0,.34-.23*t]),.003,[.004,.007],5,hdWT)),OR,K.metal);
  for(const s of [-1,1]){ add(T.pxEpaule(),wp.body,c,1,s<0?M.eaR:M.eaL,null,{sx:w,sy:h,mir:s<0}); add(T.pxPoignet(),s<0?wp.armR:wp.armL,OR,K.metal,s<0?M.aR:M.aL); add(hdT('tnPaM',()=>{ const o=[], q=seeded(9); for(let i=0;i<44;i++){ const y=-.012-.128*((i*.618034)%1), a=i*2.4, r=.0455-(-y)*.072; o.push(hgMove(hgRot(hgEll(6,4,0,0,0,.0058,.0058,.0026),0,a,0),Math.sin(a)*r,y,Math.cos(a)*r)); } return Object.assign(hgJoin(...o),{wf:pxWA}); }),s<0?wp.armR:wp.armL,cl,K.metal,s<0?M.aR:M.aL); } }
 if(S.tnT==='cuir'){ const q=S.tnTC, pal=q?{'#6b4128':q,'#3f2415':shade(q,-.4),'#d8a765':shade(q,.35),'#c08d52':shade(q,.25)}:null; prend('nino',['tab','tabO','tabH','lien','riv','poche'],pal); }
 else if(S.tnT==='satin'){ const q=S.tnTC, A=PXL.tablier(bt,-.105,.006), md=(a,t)=>1+.02*t*Math.cos(a*9); tor(hdT('tnSa'+bt,()=>pxEtoffe(A,{seg:34,a0:-1.42,a1:1.42,dos:1,mod:md,creux:22})),q,K.gloss,shade(q,-.4)); tor(hdT('tnSaO'+bt,()=>Object.assign(hgJoin(pxOurlet(A,-.092,.002,[.0045,.0065],34,{a0:-1.42,a1:1.42,mod:md}),pxOurlet(A,-.072,.0025,.0024,34,{a0:-1.4,a1:1.4,mod:md})),{wf:pxW})),OR,K.metal); tor(hdT('tnSaH'+bt,()=>pxOurlet(A,.142,.002,[.005,.012],40,{wf:hdWT})),OR,K.metal); tor(T.tnSemis(1,'S'+bt,A,15,.0135,-.05,.1,-1.15,1.15,.0065,pxW),'#f3d27a',K.metal); }
 if(S.tnN==='soie') prend('nino',['foul'],{'#2f7a5c':S.tnNC,'#174a36':shade(S.tnNC,-.4)}); else if(S.tnN==='laval'){ prend('celes',['lava'],{'#8a3f63':S.tnNC}); tor(hdT('tnLa'+bt,()=>{ const mk=s=>hgTube([[s*.004,.342,.096],[s*.02,.3,.118],[s*.03,.245,hdFz(bt,.03,.245,.022)]],t=>[.0045,.011+.012*t],7); return Object.assign(hgJoin(mk(-1),mk(1)),{wf:hdWT,xf:(x,y)=>sst(.33,.24,y)*.4}); }),S.tnNC,1,shade(S.tnNC,-.3)); }
 if(S.tnD==='rose') prend('dorian',['rose','feuil']);
 const loin=S.px&&!S.tnG?.011:0; if(S.tnD==='etoile') tor(hdT('tnEt'+bt+loin,()=>Object.assign(pxPose(PXL.veste(bt),(()=>{ const P=[0,0,.009],I=[]; for(let i=0;i<10;i++){ const r=i%2?.013:.03, a=i/10*Math.PI*2; P.push(Math.sin(a)*r,Math.cos(a)*r,0); I.push(0,1+(i+1)%10,1+i); } return {P,I}; })(),.66,.274,.008+loin,-.08),{wf:hdWT})),'#ffd76a',K.metal);
 else if(S.tnD==='montre') tor(hdT('tnMo'+bt+loin,()=>{ const G=pxBuste(bt,.0135+loin), g=pxGalon(G,pxTrait(12,t=>[.03+.6*t,.2-.034*Math.sin(t*Math.PI)-.012*t]),.0055,.0034,5,hdWT), p=pxP(G,.63,.182,.011); return Object.assign(hgJoin(g,hgEll(11,8,p[0],p[1]-.006,p[2],.0155,.0155,.0075)),{wf:hdWT}); }),OR,K.metal);
 if(H.c==='grande'){ for(let i=it.length-1;i>=0;i--) if([T.toque(0),T.toque(1),T.toqueB()].includes(it[i].t)) it.splice(i,1); const q=h=>H.cc?TN_C[H.cc][1]:'#ffffff'; hd(T.pxToqueB(),q()); hd(T.pxToque(1),q(),1,H.cc?shade(q(),-.25):'#b9bccb'); hd(T.pxToqueF(.268),OR,K.metal); hd(T.pxToqueF(.33),OR,K.metal); hd(T.tnGrec(),'#ffd76a',K.metal); }
 if(H.c==='borsa') hd(hdT('tnPlu',()=>hgMove(hgRot(hgTube(hgArc(8,t=>[Math.sin(t*1.3)*.03,t*.15,-t*t*.055]),t=>[.017*Math.sin((.12+t*.86)*Math.PI),.0035],7,{up:[1,0,0]}),-.25,-1.1,-.2),.158,.30,.035)),'#e6bd55',K.hair);
 // les couleurs des pièces ordinaires qui en avaient une fixe
 const teint=(t,c)=>{ for(const e of it) if(e.t===t){ e.c=hdC(c); if(e.c2) e.c2=hdC(shade(c,-.25)); } };
 if(H.c==='canotier') teint(T.strawBand(),H.cc?TN_C[H.cc][1]:'#a62634'); if(H.n==='cravate') teint(T.tie(bt),H.nc?TN_C[H.nc][1]:'#26396b'); if(H.n==='echarpe') teint(T.scarf(),H.nc?TN_C[H.nc][1]:'#c92f3c'); if(!H.n&&H.nc&&!S.px){ const c=TN_C[H.nc][1]; teint(T.kerchief(),c); teint(T.scarf(),c); teint(T.tie(bt),c); }
 if(S.tnX) tnBijou(S,tor); }
// ce que les habits exclusifs ont de plus que leurs couleurs
function tnBijou(S,tor){ const bt=S.bt, K=HDK, T=HDP, OR='#f3d27a';
 if(S.tnX==='astres'){ tor(T.tnSemis(1,'A'+bt,PXL.tablier(bt,-.115,.008),20,.0145,-.085,.07,-1.3,1.3,.006,pxW),OR,K.metal); tor(T.tnSemis(1,'Q'+bt,PXL.basque(bt),12,.0115,.035,.1,1.5,Math.PI*2-1.5,.008,pxW),OR,K.metal); }
 else if(S.tnX==='confettis'){ const V=pxBuste(bt,.0095); ['#ffd84a','#ff6f9c','#ffffff'].forEach((c,i)=>tor(T.tnSemis(0,'N'+i+bt,V,16,.0066,.115,.21,i*.13-3,i*.13+3,.002),c,K.gloss)); }
 else if(S.tnX==='perles') tor(T.tnSemis(2,'C'+bt,PXL.cloche(bt,-.052,.034),46,.0078,-.035,.09,1.15,Math.PI*2-1.15,.003,pxW),OR,K.metal);
 else if(S.tnX==='pois'){ const e=(y0,y1,r0,r1)=>[0,.35,.7,1].map(t=>[y0+(y1-y0)*t,r0+(r1-r0)*Math.pow(t,1.25),r0*.925+(r1*.94-r0*.925)*Math.pow(t,1.25)]); tor(T.tnSemis(2,'P1'+bt,e(.128,.012,hdTr(bt,.128,1)+.01,.228),34,.0105,.03,.105,-Math.PI,Math.PI,.002,pxW),'#ffffff'); tor(T.tnSemis(2,'P2'+bt,e(.05,-.045,.178,.25),30,.0105,-.03,.0,-Math.PI,Math.PI,.004,pxW),'#ffffff'); }
 else if(S.tnX==='ailes') tor(T.tnAiles(),'#d9a441',K.metal,'#fff0bd'); }
{ const f=hdItems; hdItems=function(S,wp,E){ if(!S.tn) return f(S,wp,E); const px=S.px; let it; if(!S.tnG) it=f(S,wp,E); else { const M=HD_BM, tete=f(S,wp,E), t=new Set([M.H,M.H1,M.H2,M.eR,M.eL,M.cR,M.cL,M.vR,M.vL,M.iR,M.iL,M.bR,M.bL,M.arcs,M.mS,M.mO]); S.px=null; try{ it=f(S,wp,E); } finally{ S.px=px; } it=it.filter(e=>!t.has(e.bm)).concat(tete.filter(e=>t.has(e.bm))); }      // un autre haut : il garde sa coiffe et ses cheveux
  if(S.tnCo&&px){ const ote=new Set(TN_COIF.map(k=>HD.tpl.get(HD.q+'|'+k)).filter(Boolean)); it=it.filter(e=>!ote.has(e.t)); }
  // les couleurs d'un habit exclusif, ou la seule teinte du haut (la peau, les yeux et les cheveux ne sont pas concernés)
  let pal=S.tnPal; if(!S.tnG&&S.tnTeint){ const c=S.tnTeint, M=TN_M[px]; pal={}; M[0].forEach((k,i)=>pal[k]=i?shade(c,.12*i):c); M[1].forEach((k,i)=>pal[k]=shade(c,i?-.35:-.5)); }
  if(pal&&!S.tnG){ const Q=new Map(Object.keys(pal).map(k=>[hdC(k),hdC(pal[k])])); for(const e of it){ if(e.k===HDK.skin&&e.t!==HDP.shirt(S.bt)&&hdC(S.skin)===e.c||e.c===hdC('#ffffff')&&e.k!==1) continue; if(Q.has(e.c)) e.c=Q.get(e.c); if(e.c2&&Q.has(e.c2)) e.c2=Q.get(e.c2); } }
  tnCoudre(it,S,wp); return it; }; }

// ---------- changer d'habits en salle, tout de suite ----------
function tnRefait(s){ const a=crew.find(c=>c.s===s), o=a&&aObjs.get(a); if(o){ agentRoot.remove(o.root); charFree(o); aObjs.delete(a); } }

// ---------- les portraits : on photographie celui qui a changé, une fois, dès qu'il y a un moment ----------
const TN={ori:{},ph:{},att:{},t:0,cv:null};
const tnHum=s=>{ const m=s.mo===undefined?70:s.mo; return s.quit?'gruff':m>=75?'grin':m>=50?'smile':m>=30?'':'stern'; };
const tnPers=s=>s.pk?{id:WHO_LOOK[s.pk].id,s:Object.assign({},s,{id:WHO_LOOK[s.pk].id})}:{id:s.id*7,s};
function tnCar(s,q){ const a=tnPers(s), o=makeCharHD(a,q||HD.qBust); for(const p of [o.tray,o.tub,o.tab,o.tpe,o.menuB,o.fork,o.phone]) if(p) p.visible=false; o.root.position.set(0,0,0); o.root.rotation.y=.26; o.mesh.frustumCulled=false; o.root.updateMatrixWorld(true);
 const v=new THREE.Vector3(); o.B.head.getWorldPosition(v); const g=o.mesh.geometry; g.computeBoundingBox(); const top=g.boundingBox.max.y*o.sc, hy=v.y, bas=hy-.17, H=Math.min(top,hy+.62)+.015-bas; return {k:s.pk||'',a,o,hy,top,cy:bas+H/2,d:H/2/Math.tan(9.5*Math.PI/180),E:null}; }
const tnJette=c=>{ if(!c) return; if(BUST.root===c.o.root){ BUST.sc.remove(c.o.root); BUST.root=null; } try{ charFree(c.o); }catch(e){} };
const tnPret=()=>BUST.on&&BUST.ok&&HD.on&&typeof renderer!=='undefined'&&!!renderer;
function tnPhoto(s,ex){ const N=224; bustInit(); bustSize(N,N); const c=tnCar(s); try{ for(let j=0;j<8;j++){ BUST.T+=.1; bustAnim(c,.1,{ex}); } c.o.blinkT=3; bustAnim(c,.01,{ex}); bustRender(c,null); bustReadNow(); const cv=TN.cv||(TN.cv=document.createElement('canvas')); cv.width=cv.height=N; const x=cv.getContext('2d'), im=x.createImageData(N,N); bustPut(x,im,false); return cv.toDataURL('image/jpeg',.9); } finally{ tnJette(c); } }
{ const f=staffImg; staffImg=function(s){ if(!s||s.pk||!tnPret()) return f(s); const h=tnHab(s), ex=tnHum(s), k=s.id+'|'+s.role+'|'+ex+'|'+(h?tnSig(h):'')+'|'+s.name; if(TN.ph[k]) return TN.ph[k]; TN.att[s.id]={s,k,ex}; return f(s); }; }
function tnVisage(k){ const h=tnHab({pk:k}); if(TN.ori[k]===undefined) TN.ori[k]=foodThumbs['who:'+k]; if(!h){ foodThumbs['who:'+k]=TN.ori[k]; delete TN.att[k]; tnFace(); } else if(tnPret()) TN.att[k]={s:{pk:k,role:PK[k].r,name:PK[k].nom},pk:k,ex:''}; }
function tnFace(){ try{ for(const k in scFaceC) delete scFaceC[k]; }catch(e){} }
setInterval(()=>{ try{ const K=Object.keys(TN.att); if(!K.length||!tnPret()||document.hidden||scBusy()||BUST.shots||(BUST.wait&&!bustPoll(.35))||warming||ui.panel==='hab'||ui.panel==='perso'||ui.panel==='equipier'||(!thumbsReady)) return; const t=TN.att[K[0]]; delete TN.att[K[0]]; const u=tnPhoto(t.s,t.ex); if(t.pk){ foodThumbs['who:'+t.pk]=u; tnFace(); } else { TN.ph[t.k]=u; document.querySelectorAll('.eqP').forEach(b=>{ if(b.dataset.v==t.s.id) b.firstElementChild.src=u; }); } if(K.length===1&&['staff','evo'].includes(ui.panel)){ const m=$('#mc'), y=m.scrollTop; renderPanel(); m.scrollTop=y; } }catch(e){ console.warn('portrait',e); TN.att={}; } },350);

// ---------- la fenêtre ----------
PICON.hab=['toque','#ffc6dc','#d9578c','#9a2f5e'];
ICONS.cintre='<path d="M12 8.500V7.200a2.300 2.300 0 1 0-2.300-2.300"/><path d="M12 8.500l9 6.500a1.700 1.700 0 0 1-1 3H4a1.700 1.700 0 0 1-1-3z"/>'; PICON.hab[0]='cintre';
MORE.push(['hab','Tenues','cintre','#ffc6dc','#d9578c','#9a2f5e']); PG_G.shop.L.push(['hab','Tenues']);
// tous ceux qu'on peut habiller : l'équipe, puis les personnages gagnés et les premium qui ne sont pas là
function tnTous(){ const L=state.staff.map(s=>({c:s.pk?'k'+s.pk:'s'+s.id,s})); for(const k of PK_K) if(!pkAt(k)&&(PK[k].pr?state.level>=pkNv(k):pkS().o[k])) L.push({c:'k'+k,s:{pk:k,role:PK[k].r,name:PK[k].nom,abs:1}}); return L; }
function tnQui(){ const L=tnTous(); return L.find(x=>x.c===ui.tnQ)||L.find(x=>x.s.pk&&PK[x.s.pk].pr&&!x.s.abs)||L[0]; }
const tnBrut=s=>s.pk?tnEt().p[s.pk]||{}:s.hab||{};
function tnGarde(s,h){ for(const k in h) if(!h[k]||h[k]==='metier') delete h[k]; const v=Object.keys(h).length; if(s.pk){ if(v) tnEt().p[s.pk]=h; else delete tnEt().p[s.pk]; tnVisage(s.pk); } else { if(v) s.hab=h; else delete s.hab; } tnRefait(s.pk?pkAt(s.pk):s); save(); }
// ce qu'il porte dans la fenêtre : ses habits, plus la pièce premium qu'on regarde avant de l'acheter
function tnVu(s){ const h=Object.assign({},tnBrut(s)); if(ui.tnE){ h[ui.tnE[0]]=ui.tnE[1]; } return h; }
const tnUne=(s,h)=>!!s.pk&&!!PK[s.pk].pr&&(!h.h||h.h==='metier'||h.h[0]==='x');      // tenue taillée d'une pièce
const tnZones=s=>[...(s.pk&&TN_X[s.pk]?['x']:[]),...'htcnab'];
function tnListe(s,z){ if(z==='x') return [['metier',{n:'D’origine'}],...Object.entries(TN_X[s.pk])]; if(z==='b') return []; return Object.entries(TN_P[z]); }
PANELS.hab=()=>{ const L=tnTous(), q=tnQui(), s=q.s, Z=tnZones(s); if(ui.tnQ!==q.c){ ui.tnQ=q.c; ui.tnE=null; ui.tnZ=null; } if(!Z.includes(ui.tnZ)) ui.tnZ=Z[0]; const z=ui.tnZ, zp=z==='x'?'h':z, h=tnVu(s), H=tnBrut(s), une=tnUne(s,h), bloc=une&&(z==='t'||z==='n'), E=ui.tnE, pE=E&&tnPiece(E[0],E[1],s.pk), por=h[zp]||'metier', nom=s.pk?PK[s.pk].nom:s.name;
 let o=`<div class="tnQ" role="group" aria-label="Qui habiller ?">${L.map(x=>`<button class="${x.c===q.c?'on':''} ${x.s.pk&&PK[x.s.pk].pr?'pr':''}" data-a="tnqui" data-v="${x.c}" aria-pressed="${x.c===q.c}"><img src="${staffImg(x.s)}" alt=""><span>${x.s.pk?PK[x.s.pk].nom:x.s.name}</span></button>`).join('')}</div>`;
 o+=`<div class="tnH"><div class="tnV"><canvas id="tnCv" aria-hidden="true"></canvas></div><div class="tnI"><b>${nom}</b><small>${pkMet(s)}</small>`;
 if(pE){ const lv=state.level>=pE.nv, so=state.coins>=pE.pr; o+=`<em class="tnPr">Premium</em><p>${pE.n}</p>${lv?`<button class="b sm green" data-a="tnach" ${so?'':'disabled'}>Acheter · ${fmt(pE.pr)} 🪙</button>${so?'':`<p class="tnN">Il te manque ${fmt(pE.pr-state.coins)} pièces.</p>`}`:`<p class="tnN">🔒 Bistrot niveau ${pE.nv}</p>`}<button class="b sm alt" data-a="tnnon">Pas maintenant</button>`; }
 else o+=`<p class="tnN">${s.pk&&PK[s.pk].pr?'Ses habits exclusifs, et toute la garde-robe de l’équipe.':'Choisis une pièce : la tenue change tout de suite.'}</p>${Object.keys(H).length?'<button class="b sm alt" data-a="tnraz">Tenue d’origine</button>':''}${s.abs?'':`<button class="b sm alt" data-a="eqva" data-v="${s.id}">Profil</button>`}`;
 o+=`</div></div><div class="tnZ ${Z.length>6?'t7':''}" role="group" aria-label="Pièces">${Z.map(k=>`<button class="${k===z?'on':''} ${k==='x'?'pr':''}" data-a="tnz" data-v="${k}" aria-pressed="${k===z}">${k==='x'?'Exclusif':TN_S[k]}</button>`).join('')}</div>`;
 if(bloc) o+='<p class="tnB">Cette tenue est cousue d’une seule pièce. Pour changer le tablier et le cou, choisis d’abord un autre haut.</p>';
 else { const T=tnListe(s,z); if(T.length) o+=`<div class="tnG">${T.map(([k,p])=>{ const a=tnA1(zp,k,s.pk), on=k===por, lv=!p.pr||a||state.level>=p.nv, u=tnImg(s,zp,k); return `<button class="${on?'on':''} ${p.pr||z==='x'&&k!=='metier'?'pr':''} ${lv?'':'lk'}" data-a="tnp" data-v="${zp}:${k}" aria-pressed="${on}"><span class="tnT"><img ${u?`src="${u}"`:''} data-tn="${zp}:${k}" alt="">${p.pr?'<i>Premium</i>':''}</span><b>${z==='a'&&k==='metier'?'Rien':p.n}</b>${p.pr?a?'<small class="ok">À toi</small>':lv?`<small>${fmt(p.pr)} 🪙</small>`:`<small>🔒 Niveau ${p.nv}</small>`:z==='x'&&k!=='metier'?'<small class="ok">Offert</small>':''}</button>`; }).join('')}</div>`;
  const col=z==='x'?por==='metier':z==='b'?true:z==='h'?!(por[0]==='x'):z==='a'?['lunettes','cape'].includes(por):por!=='aucun'; if(col&&!(z==='b'&&une&&['celes','palom'].includes(s.pk))) o+=`<h3>${z==='b'?'Couleur du bas':'Couleur'}</h3><div class="tnC"><button class="or ${h[zp+'c']?'':'on'}" data-a="tnc" data-v="${zp}:" aria-pressed="${!h[zp+'c']}">D’origine</button>${Object.keys(TN_C).map(k=>`<button class="${h[zp+'c']===k?'on':''}" data-a="tnc" data-v="${zp}:${k}" aria-label="${TN_C[k][0]}" aria-pressed="${h[zp+'c']===k}"><i style="background:${TN_C[k][1]}"></i></button>`).join('')}</div>`; else if(z==='b') o+='<p class="tnB">Sa jupe fait partie de sa tenue : choisis un autre haut pour changer la couleur du bas.</p>'; }
 o+='<p class="sub">Les habits sont là pour le plaisir des yeux : ils ne changent pas le service. Une pièce premium achetée est à toi pour toujours, et toute l’équipe peut la porter. Un habit exclusif ne va qu’à son personnage.</p>';
 return {title:'Garde-robe',html:o}; };
const tnRend=()=>{ const m=$('#mc'), y=m.scrollTop, r=m.querySelector('.tnQ'), x=r?r.scrollLeft:0; renderPanel(); m.scrollTop=y; const n=m.querySelector('.tnQ'); if(n) n.scrollLeft=x; tnVoir(); setTimeout(tnVoir,80); };
function tnVoir(){ const n=$('#mc').querySelector('.tnQ'), b=n&&n.querySelector('.on'); if(!b) return; const a=b.offsetLeft-n.offsetLeft; if(a<n.scrollLeft||a+b.offsetWidth>n.scrollLeft+n.clientWidth) n.scrollLeft=a-(n.clientWidth-b.offsetWidth)/2; }
function tnMet(z,k){ const s=tnQui().s, h=Object.assign({},tnBrut(s)); h[z]=k; if(z==='h'&&k[0]==='x') delete h.hc; if(z!=='h'&&k==='aucun') delete h[z+'c']; ui.tnE=null; tnGarde(s,h); tnVue.joie=1.4; }
ACT.tnqui=c=>{ ui.tnQ=c; ui.tnE=null; ui.tnZ=null; sfx('pop'); tnRend(); };
ACT.tnz=z=>{ ui.tnZ=z; ui.tnE=null; sfx('pop'); tnRend(); };
ACT.tnp=v=>{ const [z,k]=v.split(':'), s=tnQui().s, p=tnPiece(z,k,s.pk); if(!p) return; if(tnA1(z,k,s.pk)) tnMet(z,k); else ui.tnE=[z,k]; sfx('pop'); tnRend(); };
ACT.tnc=v=>{ const [z,k]=v.split(':'), s=tnQui().s, h=Object.assign({},tnBrut(s)); if(k&&!tnA(TN_C,k)) return; if(k) h[z+'c']=k; else delete h[z+'c']; tnGarde(s,h); sfx('pop'); tnRend(); };
ACT.tnnon=()=>{ ui.tnE=null; sfx('pop'); tnRend(); };
ACT.tnraz=()=>{ ui.tnE=null; tnGarde(tnQui().s,{}); sfx('pop'); tnRend(); };
ACT.tnach=()=>{ const E=ui.tnE, s=tnQui().s, p=E&&tnPiece(E[0],E[1],s.pk); if(!p||!p.pr||tnA1(E[0],E[1],s.pk)||state.level<p.nv||state.coins<p.pr) return; state.coins-=p.pr; tnEt().a[tnCle(E[0],E[1],s.pk)]=1; tnMet(E[0],E[1]); sfx('level'); vib(20); hud(); toast(p.n+' : c’est à toi !'); tnRend(); };
ACT.tnva=c=>{ ui.tnQ=c; ui.tnE=null; ui.tnZ=null; openPanel('hab'); };

// ---------- le personnage en 3D, et une petite photo de chaque pièce portée par lui ----------
const tnVue={on:false,c:null,k:'',lt:0,acc:0,joie:0,tour:0,cv:null,file:[],vig:{}};
const tnBaseK=s=>(s.pk||s.id+s.role)+'|', tnImg=(s,z,k)=>tnVue.vig[tnBaseK(s)+z+k]||'';
function tnFerme(){ tnVue.on=false; tnJette(tnVue.c); tnVue.c=null; tnVue.k=''; if(!scBusy()){ try{ BUST.slots[0].k=null; BUST.slots[0].cv=null; }catch(e){} } }
function tnBoucle(t){ const cv=ui.panel==='hab'?document.getElementById('tnCv'):null; if(!cv||!tnVue.on) return tnFerme(); requestAnimationFrame(tnBoucle);
 const dt=Math.min(.2,(t-tnVue.lt)/1000||0); tnVue.lt=t; tnVue.acc+=dt; if(document.hidden||scBusy()||BUST.shots||tnVue.acc<(LITE?.07:.04)) return;
 try{ tnImage(cv,tnVue.acc); }catch(e){ console.warn('garde-robe',e); tnFerme(); } tnVue.acc=0; }
function tnImage(cv,dt){ if(!tnPret()) return; const s0=tnQui().s, s=Object.assign({},s0,{tnE:tnVu(s0)}), key=tnBaseK(s0)+tnSig(tnHab(s)), S=BUST.slots[0]; BUST.T+=dt; if(!bustPoll(dt)) return;
 const dpr=Math.min(window.devicePixelRatio||1,LITE?1.4:2), W=Math.max(64,Math.round(cv.clientWidth*dpr/8)*8), H=Math.max(64,Math.round(cv.clientHeight*dpr/8)*8); bustInit(); bustSize(W,H);
 if(tnVue.k!==key){ const n=tnCar(s); tnJette(tnVue.c); tnVue.c=n; tnVue.k=key; const top=Math.max(1.02,n.top+.03); n.vue={ay:top/2-.01,ad:Math.max(top+.05,.8*H/W)/2/Math.tan(9.5*Math.PI/180)}; S.n=0; }
 if(S.cv!==cv||S.k!=='tn'||cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; S.cv=cv; S.k='tn'; S.ctx=cv.getContext('2d'); S.img=S.ctx.createImageData(W,H); S.n=0; }
 const c=tnVue.c; tnVue.joie=Math.max(0,tnVue.joie-dt); tnVue.tour+=dt; bustAnim(c,dt,{act:1,on:true,side:0,ex:tnVue.joie>0?'grin':''}); c.o.root.rotation.y=.1+Math.sin(tnVue.tour*.6)*.55; bustRender(Object.assign({},c,c.vue),{act:1,on:1,side:0});
 if(!S.n){ bustReadNow(); bustPut(S.ctx,S.img,true); S.n=1; cv.classList.add('vis'); return; }
 const i=[...document.querySelectorAll('#mc .tnT img:not([src])')][0]; if(i){ const [z,k]=i.dataset.tn.split(':'), u=tnVignette(s0,z,k,W,H); tnVue.vig[tnBaseK(s0)+z+k]=u; i.src=u; const V=Object.keys(tnVue.vig); if(V.length>220) delete tnVue.vig[V[0]]; } else bustAsk(0); }
// la pièce seule, sur sa tenue d'origine (sur une chemise s'il porte une tenue d'une pièce et qu'on regarde un tablier ou un foulard)
function tnVignette(s,z,k,W,H){ const e={[z]:k}; if(s.pk&&PK[s.pk].pr&&(z==='t'||z==='n')) e.h='chemise'; const c=tnCar(Object.assign({},s,{tnE:e}),HD.q); try{ const N=132, m=Math.min(W,H), [dy,tl]={h:[-.2,.5],t:[-.36,.62],c:[.2,.62],n:[-.05,.42],a:k==='lunettes'?[.12,.46]:[-.14,.6]}[z]; for(let j=0;j<5;j++) bustAnim(c,.1,{act:1,on:true,side:0,ex:'smile'}); c.o.blinkT=3; bustAnim(c,.01,{act:1,on:true,side:0,ex:'smile'}); c.o.root.rotation.y=z==='a'&&k==='cape'?.75:.22;
  bustRender(Object.assign({},c,{ay:c.hy+dy,ad:tl*H/m/2/Math.tan(9.5*Math.PI/180)}),{act:1,on:1,side:0}); bustReadNow(); const a=tnVue.cA||(tnVue.cA=document.createElement('canvas')), b=tnVue.cB||(tnVue.cB=document.createElement('canvas')); a.width=W; a.height=H; b.width=b.height=N; const x=a.getContext('2d'); bustPut(x,x.createImageData(W,H),true); b.getContext('2d').drawImage(a,(W-m)/2,(H-m)/2,m,m,0,0,N,N); return b.toDataURL('image/png'); } finally{ tnJette(c); } }
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments); if(ui.panel==='hab'&&!tnVue.on){ tnVue.on=true; tnVue.lt=performance.now(); requestAnimationFrame(tnBoucle); setTimeout(tnVoir,60); } return r; }; }

// ---------- les chemins : le profil de chacun (bouton « Garde-robe », src/profils.js), et la fiche d'un personnage ----------
{ const f=pkGeste; pkGeste=function(k){ const h=f(k); return PK[k].pr||pkS().o[k]?h+`<p class="tnF"><button class="b sm alt" data-a="tnva" data-v="k${k}">Habiller</button></p>`:h; }; }
// au lancement : les visages de ceux qui ont changé de tenue, et une ligne dans « Quoi de neuf ? »
function tnInit(vieux){ try{ for(const k in tnEt().p) if(tnA(PK,k)) tnVisage(k); }catch(e){ console.warn(e); } if(state.tn87) return ''; state.tn87=1; return vieux?'<div class="row"><div class="emo">👗</div><div class="info"><div class="t">Habille ton équipe</div><div class="sub">Chaque employé et chaque personnage a sa garde-robe : hauts, tabliers, coiffes, couleurs et pièces premium. Ouvre Équipe, puis Profil et Garde-robe.</div></div></div>':''; }
