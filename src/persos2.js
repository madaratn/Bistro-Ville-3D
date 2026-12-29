/* =========================================================
   LES PERSONNAGES À COLLECTIONNER, DEUXIÈME SÉRIE : apparence et pièces de costume
   ---------------------------------------------------------
   Perrine, Honoré et Toussaint se gagnent en jouant ; Célestine, Paloma et Éloi sont premium. Leurs fiches, leurs talents et leurs
   mots sont dans src/persos.js, avec la première série. Les pièces de costume sont des gabarits comme les autres (hdT, voir
   src/chars_hd.js), posées par une enveloppe de hdItems : une nouvelle pièce = une fonction dans HDP et une ligne plus bas.
   ========================================================= */
Object.assign(SAGA_WHO,{ perri:['Perrine','#4f8a4c'], honor:['Honoré','#2f5f9a'], touss:['Toussaint','#6a3f9a'], celes:['Célestine','#d0578a'], palom:['Paloma','#c2303a'], eloi:['Éloi','#1f7f86'], ondin:['Ondine','#b8860b'] });
Object.assign(WHO_LOOK,{
 perri:{id:10013,role:'barman',outfit:{skin:'#f6d3b6',hairC:'#c2602c',hair:'pony',top:'#fbf6ea',bottom:'#6b7f4f',shoes:'#8a5a34',hat:null,extras:[],accent:'#7fa65a',w:.96,h:1},
  hd:{sl:'long',col:'flaps',vest:null,btn:3,btnC:null,neckw:null,apron:'bib',apC:'#7fa65a',bot:'skirt',couronne:['#f7b8cf','#ffffff','#f3cf5a'],eye:'#4f7a4a',smile:1}},
 honor:{id:10017,role:'chef',outfit:{skin:'#6f4429',hairC:'#c9c5bd',hair:'short',top:'#fdfbf4',bottom:'#22345a',shoes:'#15161c',hat:null,extras:[],accent:'#c8323a',w:1.1,h:1},
  hd:{sl:'long',col:null,btn:0,neckw:'kerchief',apron:'short',apC:'#f4efe2',marin:'#2a4a86',eye:'#3a2616',smile:2}},
 touss:{id:10021,role:'waiter',outfit:{skin:'#a86e45',hairC:'#1d1612',hair:'short',top:'#ffffff',bottom:'#2a2434',shoes:'#15161c',hat:null,extras:['vest','bowtie'],accent:'#5f3a94',w:.98,h:1.05},
  hd:{vest:'#5f3a94',vlow:.1,sleeveC:null,neckC:'#e6bd55',apron:null,cape:['#2f2148','#c2374a'],carte:1,glove:'#ffffff',hatB:'#c2374a',eye:'#3a2616',smile:2}},
 celes:{id:10025,role:'chef',outfit:{skin:'#f8d9c2',hairC:'#e3b65c',hair:'bob',top:'#f7b3cb',bottom:'#6d4a63',shoes:'#ffffff',hat:'toque',extras:['buttons'],accent:'#fff3f7',w:1.02,h:.97},
  hd:{neckw:'bowtie',neckC:'#8a3f63',btn:-3,btnC:'#e6bd55',apron:'bib',apC:'#fff6ee',bot:'skirt',toqC:'#fbd3e0',hatB:'#8a3f63',macaron:1,eye:'#3f6f9f',smile:2}},
 palom:{id:10029,role:'waiter',outfit:{skin:'#c98a5e',hairC:'#17131a',hair:'bun',top:'#b8232f',bottom:'#b8232f',shoes:'#17131a',hat:null,extras:[],accent:'#17131a',w:.95,h:1.05},
  hd:{sl:'short',col:null,vest:null,btn:0,neckw:null,apron:null,bot:'skirt',lis:'#e6bd55',volants:['#17131a','#d8404a'],fleur:'#ffd9a0',eye:'#3a2616',smile:1}},
 eloi:{id:10033,role:'cleaner',outfit:{skin:'#efc19c',hairC:'#8f8a86',hair:'tuft',top:'#e9dcc0',bottom:'#2c6f78',shoes:'#5a3a22',hat:null,extras:[],accent:'#8a5a34',w:1,h:1.03},
  hd:{sl:'long',col:'flaps',btn:0,apron:'bib',apC:'#8a5a34',glove:'#5a3a22',susp:'#1f5a62',lunettes:'#d9a441',outils:1,eye:'#3f7f86',smile:1}},
 ondin:{id:10037,role:'cleaner',outfit:{skin:'#e8b48c',hairC:'#d8d4cc',hair:'bob',top:'#fdfbf4',bottom:'#22345a',shoes:'#f2bd2e',hat:null,extras:[],accent:'#c8323a',w:1.03,h:1.02},
  hd:{sl:'long',col:null,btn:0,neckw:'kerchief',neckC:'#c8323a',apron:'bib',apC:'#f2bd2e',marin:'#2a4a86',glove:'#22345a',fanal:1,eye:'#3f6f9f',smile:1}},
});
Object.assign(PORTRAIT,{
 perri:{age:0,fem:1,hair:'pony',expr:'warm',frk:1,fl:'couronne',lips:'#c8605a'},
 honor:{age:2,hair:'bald',hat:'bachi',hatc:'#ffffff',expr:'grin',mous:'bushy',wr:1,wide:1},
 touss:{age:0,hair:'short',hat:'hdf',hatc:'#241b36',expr:'grin',mous:'small'},
 celes:{age:0,fem:1,hair:'bob',hat:'toque',glasses:'cat',gcol:'#8a3f63',expr:'smile',ear:'#fffaf0',lips:'#c94a78'},
 palom:{age:1,fem:1,hair:'bun',expr:'smirk',fl:'fleur',ear:'#e8c46a',lips:'#b3202f'},
 eloi:{age:1,hair:'short',hat:'cap',hatc:'#9a683c',expr:'smile',mous:'curl',fl:'lunettes'},
 ondin:{age:2,fem:1,hair:'bob',hat:'suroit',hatc:'#f2bd2e',expr:'warm',wr:1,lips:'#b8505a'},
});
Object.assign(EV_IC,{ phare:'M9 21l1.200-11h3.600L15 21zM8 21h8M9.500 10h5V7h-5zM12 4v3M9 7l3-3 3 3M4 6l3 1.500M4 11l3-1.500M20 6l-3 1.500M20 11l-3-1.500', ancre:'M12 8v13M12 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8 11h8M4 14c0 4 4 7 8 7s8-3 8-7', carte:'M6 3h12v18H6zM12 8l3 4-3 4-3-4z', macaron:'M4 10a8 6 0 0 1 16 0zM4 10h16M5 13h14M4 15h16a8 5 0 0 1-16 0z', danse:'M13 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 8l-2 6 4 3v5M10 14l-4 7M12 9l6 3M12 9L6 8' });

// ---------- les pièces de costume ----------
Object.assign(HDP,{
 // une fleur à cinq pétales, tournée vers a (azimut), posée sur le crâne
 couronne:k=>hdT('cour'+k,()=>{ const L=[], N=11, at=(a,m,dy)=>{ const p=hdSk(a,.66-.2*Math.cos(a)*-.35,m); return [p[0],p[1]+(dy||0),p[2]]; };      // 0-1 pétales (une fleur sur deux), 2 cœurs, 3 feuillage
   if(k===3){ L.push(hgTube(hgArc(26,t=>at(t*Math.PI*2,1.1)),.0085,6,{up:[0,1,0]})); for(let i=0;i<N;i++){ const p=at((i+.5)/N*Math.PI*2,1.13), a=(i+.5)/N*Math.PI*2; L.push(hgMove(hgRot(hgEll(7,5,0,0,0,.026,.012,.008),0,a,.5),p[0],p[1]+.006,p[2])); } return hgJoin(...L); }
   for(let i=0;i<N;i++){ if(k<2&&i%2!==k) continue; const a=i/N*Math.PI*2, p=at(a,1.15), R=i%3?.017:.021; if(k===2){ const q=at(a,1.2); L.push(hgEll(7,5,q[0],q[1],q[2],.0095,.0095,.0095)); continue; }
    for(let j=0;j<5;j++){ const b=j/5*Math.PI*2; L.push(hgMove(hgRot(hgEll(7,5,Math.cos(b)*R*.85,Math.sin(b)*R*.85,0,R*.72,R*.72,.0075),-.25,a,0),p[0],p[1],p[2])); } } return hgJoin(...L); }),
 fleur:k=>hdT('fleu'+k,()=>{ const a=1.02, p=hdSk(a,.5,1.13), F=g=>hgMove(hgRot(g,-.35,a,0),p[0],p[1],p[2]); if(k===1) return F(hgEll(8,6,0,0,.014,.014,.014,.01)); if(k===2) return F(hgJoin(hgMove(hgRot(hgEll(8,5,0,0,0,.034,.014,.006),0,0,-.7),.036,-.04,-.004),hgMove(hgRot(hgEll(8,5,0,0,0,.034,.014,.006),0,0,.5),-.046,-.03,-.004)));
   const L=[]; for(let j=0;j<6;j++){ const b=j/6*Math.PI*2; L.push(hgMove(hgRot(hgEll(9,7,0,0,0,.03,.024,.009),0,-.3,b),Math.cos(b)*.03,Math.sin(b)*.03,0)); } return F(hgJoin(...L)); }),
 // la marinière : des rayures qui suivent le buste et les manches
 rayures:bt=>hdT('raya'+bt,()=>{ const L=[]; for(const y of [.172,.206,.24,.274,.308]) L.push(hgLoft([hdRing(bt,y+.0072,-.002),hdRing(bt,y+.0062,.0032),hdRing(bt,y-.0062,.0032),hdRing(bt,y-.0072,-.002)],24,{})); const g=hgJoin(...L); g.wf=hdWT; return g; }),
 rayuresM:()=>hdT('rayM',()=>{ const r=(y,q)=>hgLoft(hgY([[y+.0062,q-.002],[y+.0052,q+.0016],[y-.0052,q+.0012],[y-.0062,q-.0024]]),14,{}), g=hgJoin(r(-.02,.0452),r(-.05,.0412),r(-.078,.0372),r(-.106,.0345),r(-.13,.0325)); g.wf=(x,y,z)=>[0,1,sst(-.105,-.065,y)]; return g; }),
 bachi:k=>hdT('bach'+k,()=>k===1?hgLoft(hgY([[.254,.1645,.1605],[.258,.1665,.1625],[.292,.1665,.1625],[.296,.163,.159]]),26,{flip:1}):k===2?hgSph(12,9,(x,y,z)=>[x*.034,.372+y*.03,-.006+z*.034]):hgJoin(hgLoft(hgY([[.25,.163,.159],[.296,.1635,.1595]]),26,{flip:1}),hgLoft(hgY([[.292,.16,.156],[.304,.19,.186],[.322,.2,.196],[.34,.19,.186],[.35,.12,.118]]),28,{flip:1,capB:.004}))),      // bonnet de marin : ruban, pompon
 // chapeau de pluie des marins : calotte ronde, bord court devant et long sur la nuque ; 1 le ruban
 suroit:k=>hdT('suro'+k,()=>{ if(k) return hgLoft(hgY([[.268,.168,.164],[.272,.171,.167],[.29,.17,.166],[.294,.166,.162]]),28,{flip:1}); const pli=g=>hgMap(g,(x,y,z)=>{ const r=Math.hypot(x,z), b=sst(.17,.25,r), d=z<0?-z/r:0; return [x,y-b*(.012+.055*d),z*(1+b*.28*d)]; });
   return hgJoin(pli(hgLoft(hgY([[.256,.236,.226],[.264,.24,.23],[.274,.232,.222],[.28,.166,.162]]),32,{flip:1})),pli(hgLoft(hgY([[.256,.236,.226],[.252,.15,.146]]),32,{})),hgLoft(hgY([[.27,.166,.162],[.31,.168,.164],[.35,.154,.15],[.385,.118,.115],[.405,.066,.064]]),28,{flip:1,capB:.006})); }),
 // la petite lanterne de cuivre à la ceinture : 0 la monture, 1 la lumière
 fanal:(bt,k)=>hdT('fana'+bt+k,()=>{ const x=hdTr(bt,.1,1)+.045, y=.07, z=.03, g=k?hgEll(10,8,x,y,z,.019,.026,.019):hgJoin(hgLoft([[x,y-.036,z,.027,.027],[x,y-.026,z,.027,.027]],14,{flip:1,capB:.002}),hgLoft([[x,y+.024,z,.028,.028],[x,y+.032,z,.026,.026],[x,y+.048,z,.009,.009]],14,{flip:1,capB:.002}),...[0,1,2,3].map(i=>{ const a=i*Math.PI/2+.78, q=Math.cos(a)*.022, w=Math.sin(a)*.022; return hgTube([[x+q,y-.03,z+w],[x+q,y+.028,z+w]],.0035,5); }),hgTube(hgArc(12,t=>[x+Math.cos(t*Math.PI)*.018,y+.045+Math.sin(t*Math.PI)*.026,z]),.0035,5)); g.wf=hdWT; return g; }),
 hdf:k=>hdT('hdf'+k,()=>{ const P=g=>hgMove(hgRot(hgMove(g,0,-.27,0),-.07,0,-.1),0,.272,0); if(k) return P(hgLoft(hgY([[.279,.1575,.1535],[.283,.1605,.1565],[.318,.1585,.1545],[.322,.1555,.1515]]),28,{flip:1}));
   const b=hgMap(hgJoin(hgLoft(hgY([[.262,.238,.226],[.27,.241,.229],[.279,.236,.224],[.281,.155,.151]]),32,{flip:1}),hgLoft(hgY([[.262,.238,.226],[.258,.15,.146]]),32,{})),(x,y,z)=>[x,y+.5*x*x*sst(.15,.24,Math.abs(x)),z]);
   return P(hgJoin(b,hgLoft(hgY([[.272,.157,.153],[.33,.15,.146],[.42,.152,.148],[.488,.166,.162],[.498,.162,.158],[.5,.12,.118]]),30,{flip:1,capB:-.002}))); }),      // haut-de-forme du magicien, à peine penché
 cape:(bt,k)=>hdT('cape'+bt+k,()=>{ const D=k?-.004:0, ys=[.366,.34,.3,.24,.16,.08,0,-.075], W=[.55,.95,1.2,1.24,1.2,1.16,1.12,1.1], g=hgLoft(ys.map((y,i)=>[0,y,0,hdTr(bt,Math.max(y,.05),1)+D+.012+i*.0085,hdTr(bt,Math.max(y,.05),2)+D+.016+i*.0135]),22,Object.assign({a0:Math.PI-1.2,a1:Math.PI+1.2,mod:(a,i)=>1+.05*Math.cos((a-Math.PI)*7.5)*i/7},k?{flip:1}:{}));
   hgMap(g,(x,y,z)=>{ const w=W[Math.max(0,ys.findIndex(q=>q<=y+1e-6))]/1.2, r=Math.hypot(x,z), a=Math.atan2(x,-z)*w; return [Math.sin(a)*r,y,-Math.cos(a)*r]; }); g.wf=(x,y,z)=>y>.3?[1,1,1]:[0,1,1-sst(.05,.3,y)]; return g; }),
 agrafe:bt=>hdT('agra'+bt,()=>{ const mk=s=>hgEll(8,6,s*.072,.338,hdFz(bt,.072,.335,.006)-.012,.014,.014,.008), g=hgJoin(mk(-1),mk(1)); g.wf=hdWT; return g; }),
 carte:(bt,k)=>hdT('cart'+bt+k,()=>{ const x=.078,y=.262,z=hdFz(bt,x,y,.013), q=(w,h,d,dz)=>hgMap(hgSph(16,8,(a,b,c)=>{ const s=v=>Math.sign(v)*Math.pow(Math.abs(v),.3); return [s(a)*w,s(b)*h,c*d+dz]; }),(a,b,c)=>[a,b,c]), g=hgMove(hgRot(k?hgRot(q(.0085,.0085,.002,.0042),0,0,Math.PI/4):q(.02,.028,.003,0),-.08,.48,-.22),x,y+.02,z); g.wf=hdWT; return g; }),      // la carte qui dépasse de la poche
 macaron:(bt,k)=>hdT('maca'+bt+k,()=>{ const x=.074,y=.262,z=hdFz(bt,x,y,.022), g=hgMove(hgRot(k?hgEll(12,6,0,0,0,.0245,.0065,.018):hgJoin(hgEll(12,8,0,.0095,0,.026,.0115,.019),hgEll(12,8,0,-.0095,0,.026,.0115,.019)),.25,.45,-.25),x,y,z); g.wf=hdWT; return g; }),
 volants:(bt,k)=>hdT('vola'+bt+k,()=>{ const y0=k?.052:.0, d=k?.0:.006, R=k?[[.075,.19,.166],[.05,.203,.178],[.024,.221,.194]]:[[.022,.211,.181],[-.004,.222,.192],[-.036,.241,.21],[-.056,.252,.221]], g=hgLoft(R.map(r=>[0,r[0],.014,r[1]+d,r[2]+d]),44,{mod:(a,i)=>1+.028*i*Math.cos(a*13+(k?1.5:0))}); g.wf=hdWSk; return g; }),      // jupe de tango : deux rangs de volants
 lunettes:k=>hdT('lune'+k,()=>{ const C=s=>hdSk(s*.4,.53,1.135), V=(g,s)=>{ const p=C(s); return hgMove(hgRot(g,-.5,s*.4,0),p[0],p[1],p[2]); };      // 0 cerclage, 1 verres, 2 sangle
   if(k===1) return hgJoin(...[-1,1].map(s=>V(hgEll(14,8,0,0,.004,.036,.036,.009),s))); if(k===2) return hgTube(hgArc(26,t=>{ const a=.72+t*(Math.PI*2-1.44); return hdSk(a,.53-.2*Math.sin(t*Math.PI),1.15); }),[.0055,.016],6,{up:[0,1,0]});
   return hgJoin(...[-1,1].map(s=>V(hgRot(hgTorus(.0385,.0385,.0085,20,7,{ry:.0125}),Math.PI/2,0,0),s)),hgEll(8,6,0,C(1)[1],C(1)[2]+.012,.012,.008,.008)); }),
 outils:(bt,k)=>hdT('outi'+bt+k,()=>{ const x=-(hdTr(bt,.13,1)+.02), g=k?hgJoin(hgTube([[x-.004,.09,-.03],[x-.006,.17,-.03]],.0065,6),hgMove(hgRot(hgTorus(.0135,.0135,.0055,12,6,{a0:.6,a1:Math.PI*2-.6}),Math.PI/2,0,0),x-.006,.184,-.03),hgTube([[x-.004,.09,-.07],[x-.004,.165,-.07]],.0055,6)):hgMap(hgSph(16,10,(a,b,c)=>{ const s=v=>Math.sign(v)*Math.pow(Math.abs(v),.42); return [s(a)*.02,s(b)*.036,s(c)*.042]; }),(a,b,c)=>[a+x,b+.09,c-.05]); g.wf=hdWT; return g; }),
});
{ const f=hdItems; hdItems=function(S,wp,E){ const it=f(S,wp,E), T=HDP, K=HDK, M=HD_BM, bt=S.bt;
  const add=(t,at,c,k,bm,o)=>{ it.push(Object.assign({t,at,c:hdC(c),k:k===undefined?1:k,bm},o||{})); }, tor=(t,c,k)=>add(t,wp.body,c,k,M.T,{sx:S.w,sy:S.h}), hd=(t,c,k)=>add(t,wp.head,c,k,M.H);
  if(S.toqC) for(const e of it) if(e.t===T.toque(0)||e.t===T.toque(1)) e.c=e.c2=hdC(S.toqC);
  if(S.marin){ tor(T.rayures(bt),S.marin); for(const s of [-1,1]) add(T.rayuresM(),s<0?wp.armR:wp.armL,S.marin,1,s<0?M.aR:M.aL); }
  if(S.cape){ tor(T.cape(bt,0),S.cape[0]); tor(T.cape(bt,1),S.cape[1]); tor(T.agrafe(bt),'#e6bd55',K.metal); }
  if(S.carte){ tor(T.carte(bt,0),'#fffdf6',K.hair); tor(T.carte(bt,1),'#d0303c'); }
  if(S.macaron){ tor(T.macaron(bt,0),'#e8608f'); tor(T.macaron(bt,1),'#fff3dc'); }
  if(S.volants){ tor(T.volants(bt,0),S.volants[0]); tor(T.volants(bt,1),S.volants[1]); }
  if(S.outils){ tor(T.outils(bt,0),'#5a3a22'); tor(T.outils(bt,1),'#c4c9d0',K.metal); }
  if(S.fanal){ tor(T.fanal(bt,0),'#b8862e',K.metal); tor(T.fanal(bt,1),'#ffe9a0',K.gloss); }
  if(S.couronne){ hd(T.couronne(3),'#5f8f4a'); hd(T.couronne(0),S.couronne[0]); hd(T.couronne(1),S.couronne[1]); hd(T.couronne(2),S.couronne[2]); }
  if(S.fleur){ hd(T.fleur(2),'#3f8f57'); hd(T.fleur(0),S.fleur); hd(T.fleur(1),'#e0a53a'); }
  if(S.lunettes){ hd(T.lunettes(2),'#4a2f1e'); hd(T.lunettes(0),S.lunettes,K.metal); hd(T.lunettes(1),'#7fd0d8',K.gloss); }
  if(S.hatK==='bachi'){ hd(T.bachi(0),'#fdfbf4'); hd(T.bachi(1),'#22345a'); hd(T.bachi(2),'#d0303c',K.hair); }
  else if(S.hatK==='suroit'){ hd(T.suroit(0),S.hatC||'#f2bd2e',K.gloss); hd(T.suroit(1),'#22345a'); }
  else if(S.hatK==='hdf'){ hd(T.hdf(0),S.hatC||'#241b36'); hd(T.hdf(1),S.hatB||'#c2374a'); }
  return it; }; }

// ---------- les mêmes, dessinés (portraits de secours, quand la 3D manque) ----------
{ const f=portraitSVG; portraitSVG=function(k,L0,P0,bg0){ const s=f.apply(this,arguments), P=P0||PORTRAIT[k]||{}; if(!s||!(P.fl||P.hat==='bachi'||P.hat==='hdf'||P.hat==='suroit')) return s; let h=''; const c=P.hatc;
  const fl=(x,y,r,a,b)=>[0,1,2,3,4].map(i=>`<circle cx="${(x+Math.cos(i*1.2566)*r).toFixed(1)}" cy="${(y+Math.sin(i*1.2566)*r).toFixed(1)}" r="${r*.8}" fill="${a}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="${r*.6}" fill="${b}"/>`;
  if(P.fl==='couronne') h=[[60,66],[76,55],[92,49],[108,49],[124,55],[140,66]].map(([x,y],i)=>fl(x,y,6.5,i%2?'#ffffff':'#f7b8cf','#f3cf5a')).join('');
  if(P.fl==='fleur') h=fl(142,64,11,'#ffd9a0','#e0a53a');
  if(P.fl==='lunettes') h=`<path d="M56 66 Q100 44 144 66" stroke="#4a2f1e" stroke-width="7" fill="none"/>`+[82,118].map(x=>`<circle cx="${x}" cy="57" r="13" fill="#7fd0d8" stroke="#d9a441" stroke-width="5"/>`).join('');
  if(P.hat==='bachi') h=`<path d="M46 54 Q42 26 100 24 Q158 26 154 54Z" fill="#fdfbf4" stroke="#d9d3c4" stroke-width="2"/><path d="M56 52 Q100 42 144 52 l0 14 Q100 55 56 66Z" fill="#22345a"/><circle cx="100" cy="24" r="10" fill="#d0303c"/>`;
  if(P.hat==='suroit') h=`<path d="M58 56 Q56 20 100 18 Q144 20 142 56Z" fill="${c}"/><path d="M57 46 Q100 38 143 46 l0 10 Q100 48 57 56Z" fill="#22345a"/><path d="M34 72 Q44 50 100 50 Q156 50 166 72 Q130 60 100 60 Q70 60 34 72Z" fill="${shade(c,-.08)}"/>`;
  if(P.hat==='hdf') h=`<path d="M66 56 L62 6 Q100 -4 138 6 L134 56Z" fill="${c}"/><path d="M65 42 Q100 50 135 42 l-1 14 Q100 64 66 56Z" fill="#c2374a"/><path d="M40 56 Q100 76 160 56 Q150 72 100 72 Q50 72 40 56Z" fill="${shade(c,.12)}"/>`;
  return s.replace(/<\/g><\/svg>$/,h+'</g></svg>'); }; }
