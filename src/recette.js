
/* =========================================================
   INVENTER SA PROPRE RECETTE (v0.99.85)
   Choix de Sally (31 décembre), cinquième idée de l'étude des jeux de bistrot : trois ingrédients, une présentation, un nom, et le plat
   entre à la carte.
   - Trois recettes en tout, aux niveaux SG_NV. Elles sont en tête de l'onglet « Recettes » du menu.
   - state.sig={moi1:{n:nom, c:service, f:présentation, i:[trois ingrédients]}}. Absent : rien d'inventé. Ne pas renommer les clés de SG_F,
     de SG_C ni les identifiants SG_ID : ils sont dans state.sig, state.menu, state.dl, state.dm et state.sub.
   - Une recette est un plat comme les autres (DISHM) : améliorer, maîtriser, booster, mettre à l'ardoise, tout marche. Elle n'est PAS dans DISH,
     la liste des plats fixes du jeu.
   - L'accord (sgAccord) : aucun hasard. Deux ingrédients qui se marient (SG_OUI) font monter les étoiles, deux qui se fâchent (SG_NON) les
     font descendre. Tout est affiché avant de payer, prix compris.
   - Le prix suit les plats déjà ouverts au joueur (sgBase) : 80, 95 ou 110 % du meilleur plat du même service. La recette reste donc utile à
     tout niveau, sans jamais rendre les autres plats inutiles.
   - Coût : SG_Q de chaque ingrédient. Changer le nom, la présentation ou le service est gratuit ; on ne paie que les ingrédients nouveaux.
   ========================================================= */
const SG_ID=['moi1','moi2','moi3'], SG_NV=[4,10,18], SG_E=['🥙','🌮','🍤'], SG_Q=3, SG_MAX=22, SG_K=[0,.8,.95,1.1];
const SG_C={'Entrée':'Entrée','Plat':'Plat','Dessert':'Dessert'};
// présentation : nom, étapes en cuisine, morceaux qui restent quand on a tout mangé
const SG_F={assiette:['Assiette',[['prep',3],['stove',5]],1],bol:['Bol',[['prep',2.5],['stove',5.5]],1],tourte:['Tourte',[['prep',3],['oven',5]],0],pain:['Petit pain',[['prep',3],['stove',4]],0],coupe:['Coupe',[['prep',5]],3]};
const SG_OUI=['tomate-basilic','tomate-fromage','tomate-oignon','tomate-oeuf','tomate-laitue','laitue-citron','laitue-poulet','laitue-fromage','laitue-oeuf','laitue-crevette',
 'ble-beurre','ble-fromage','ble-tomate','ble-chocolat','ble-miel','ble-pomme','ble-viande','ble-lait','carotte-miel','carotte-oignon',
 'carotte-beurre','carotte-viande','carotte-citron','oignon-viande','oignon-fromage','oignon-beurre','patate-fromage','patate-beurre','patate-viande','patate-oignon',
 'patate-poulet','patate-poisson','fraise-basilic','fraise-lait','fraise-chocolat','fraise-citron','fraise-ble','piment-chocolat','piment-crevette','piment-poulet',
 'piment-riz','piment-tomate','piment-viande','pomme-miel','pomme-beurre','pomme-fromage','champi-poulet','champi-fromage','champi-oeuf','champi-beurre',
 'champi-riz','champi-viande','fromage-basilic','fromage-miel','fromage-oeuf','oeuf-lait','oeuf-beurre','oeuf-chocolat','oeuf-ble','lait-chocolat',
 'lait-miel','lait-riz','viande-basilic','poulet-citron','poulet-riz','poulet-miel','poulet-basilic','riz-poisson','riz-crevette','riz-carotte',
 'poisson-citron','poisson-beurre','poisson-basilic','citron-crevette','citron-miel','citron-beurre','citron-basilic','citron-oeuf','crevette-beurre','crevette-basilic',
 'miel-beurre','chocolat-beurre'];
const SG_NON=['poisson-chocolat','crevette-chocolat','viande-chocolat','poulet-chocolat','oignon-chocolat','laitue-chocolat','champi-chocolat','tomate-chocolat','fromage-chocolat','poisson-fraise',
 'crevette-fraise','viande-fraise','poulet-fraise','oignon-fraise','champi-fraise','patate-fraise','piment-fraise','poisson-pomme','crevette-pomme','poisson-lait',
 'crevette-lait','poisson-fromage','crevette-fromage','oignon-lait','citron-lait','poisson-viande','crevette-viande','champi-miel','patate-chocolat'];
const SG_SUCRE=['fraise','pomme','miel','chocolat'], SG_DESSERT=['ble','oeuf','lait','beurre','riz','citron','basilic','fromage','carotte','piment',...SG_SUCRE];
const SG_NOMS=['Le Petit Bonheur','Le Péché mignon','Le Retour du marché','Le Secret de la maison','La Belle Surprise','Le Dimanche en famille','Le Coup de cœur','La Folie du chef','Le Coin du feu','La Promesse du soir'];
const sgHas=(o,k)=>!!o&&Object.prototype.hasOwnProperty.call(o,k);
const sgPaire=(L,a,b)=>L.includes(a+'-'+b)||L.includes(b+'-'+a);
const sgIng=()=>ingEasy();
const sgNet=v=>pfNet(String(v||'').replace(/['`]/g,'’'),SG_MAX,/[<>&"{}|\\\/«»·@#$]/g);
const sgOuvert=i=>state.level>=SG_NV[i];
const sgR=id=>sgHas(state.sig,id)?state.sig[id]:null;
function sgOk(r){ return !!r&&typeof r==='object'&&typeof r.n==='string'&&sgNet(r.n)===r.n&&r.n.length>1&&sgHas(SG_C,r.c)&&sgHas(SG_F,r.f)&&Array.isArray(r.i)&&r.i.length===3&&new Set(r.i).size===3&&r.i.every(k=>typeof k==='string'&&sgHas(ING,k)&&ING[k].r<3); }

// ---------- l'accord et le prix ----------
// {s: étoiles (1 à 3), t: pourquoi}
function sgAccord(c,L){ const P=[[L[0],L[1]],[L[0],L[2]],[L[1],L[2]]], n=k=>ING[k].n, m=k=>ING[k].n.toLowerCase(), oui=P.filter(p=>sgPaire(SG_OUI,...p)), non=P.filter(p=>sgPaire(SG_NON,...p));
 if(c==='Dessert'){ const x=L.find(k=>!SG_DESSERT.includes(k)); if(x) return {s:1,t:n(x)+' dans un dessert ? Les clients vont faire une drôle de tête.'}; if(!L.some(k=>SG_SUCRE.includes(k))) return {s:Math.min(2,1+oui.length),t:'Pour un dessert, il manque quelque chose de sucré.'}; }
 else if(L.every(k=>SG_SUCRE.includes(k)||k==='lait')) return {s:1,t:'C’est bien sucré : j’en ferais plutôt un dessert.'};
 if(non.length) return {s:1,t:n(non[0][0])+' et '+m(non[0][1])+' se disputent l’assiette.'};
 if(oui.length>1) return {s:3,t:'Tout se marie : '+m(oui[0][0])+' et '+m(oui[0][1])+', c’est un régal !'};
 if(oui.length) return {s:2,t:n(oui[0][0])+' et '+m(oui[0][1])+' vont bien ensemble. Le troisième ne suit pas encore.'};
 return {s:1,t:'Rien ne se fâche, mais rien ne se marie non plus.'}; }
// le meilleur plat ouvert de ce service ; une entrée ou un dessert ne tombe pas trop loin derrière les plats
function sgBase(c){ const m=k=>Math.max(0,...DISH.filter(d=>d.c===k&&!d.noel&&!d.fete&&d.u<=state.level).map(d=>d.p)); return Math.max(m(c),c==='Plat'?0:m('Plat')*.6); }
const sgP=(c,L)=>Math.round(sgBase(c)*SG_K[sgAccord(c,L).s]);
function sgPrix(id,c,L){ return dishPrice({id,p:sgP(c,L)}); }

// ---------- le plat en 3D : une présentation, et trois garnitures ----------
// un morceau de chaque ingrédient (i : son rang, pour varier)
const SG_M={
 laitue:(g,x,y,z,i)=>{ const l=fd(g,IC(.03,0),_fm(['#6fbf5a','#8fd06a','#4fa34a'][i%3],{flatShading:true}),x,y+.012,z); l.scale.y=.55; l.rotation.y=i; },
 tomate:(g,x,y,z,i)=>{ const t=fd(g,CY(.02,.02,.009,14),_fm('#dd3a2c',{roughness:.3}),x,y+.009,z); t.rotation.set(.3,i,.15); fd(g,CY(.013,.013,.0095,12),_fm('#f0705a',{roughness:.3}),x,y+.0098,z).rotation.set(.3,i,.15); },
 ble:(g,x,y,z,i)=>{ const b=fd(g,RB(.026,.02,.026,.005),_fm(i%2?'#e0a552':'#edc684'),x,y+.012,z); b.rotation.set(.15,i*1.1,.1); },
 carotte:(g,x,y,z,i)=>{ const t=fd(g,CY(.017,.017,.008,12),_fm('#f08a2a',{roughness:.5}),x,y+.009,z); t.rotation.set(.25,i,-.2); },
 oignon:(g,x,y,z,i)=>{ const t=fd(g,TO(.016,.0042),_fm(i%2?'#f4e6f0':'#c98ab8',{roughness:.35}),x,y+.009,z); t.rotation.set(Math.PI/2+.25,.2,i); },
 patate:(g,x,y,z,i)=>{ const b=fd(g,RB(.024,.018,.034,.007),_fm(i%2?'#f0c65a':'#e3ad3f'),x,y+.011,z); b.rotation.y=i*1.3; },
 fraise:(g,x,y,z,i)=>{ fd(g,SP(.017,12,9),_fm('#e3283a',{roughness:.25}),x,y+.014,z).scale.y=1.15; fd(g,CY(.011,.004,.004,6),_fm('#4f9a3a'),x,y+.033,z); },
 piment:(g,x,y,z,i)=>{ const t=fd(g,TO(.016,.0052,Math.PI*1.1),_fm('#d82a22',{roughness:.2}),x,y+.009,z); t.rotation.set(Math.PI/2,0,i*1.4); },
 pomme:(g,x,y,z,i)=>{ const s=fd(g,SP(.022,10,8),_fm('#f6e3a4',{roughness:.4}),x,y+.011,z); s.scale.set(1.2,.45,.6); s.rotation.y=i*1.2; const p=fd(g,SP(.022,10,8),_fm('#d83a34',{roughness:.25}),x+Math.sin(i*1.2)*.004,y+.0125,z+Math.cos(i*1.2)*.004); p.scale.set(1.1,.4,.5); p.rotation.y=i*1.2; },
 champi:(g,x,y,z,i)=>{ fd(g,CY(.0065,.0075,.016,8),_fm('#f4ecdc'),x,y+.008,z); fd(g,SP(.018,12,6,0,Math.PI*2,0,Math.PI/2),_fm(i%2?'#b98a5a':'#a5744a',{roughness:.6}),x,y+.013,z).scale.y=.8; },
 fromage:(g,x,y,z,i)=>{ const b=fd(g,RB(.025,.017,.025,.003),_fm(i%2?'#f6c63a':'#fbdc74',{roughness:.5}),x,y+.01,z); b.rotation.y=i*.9; },
 oeuf:(g,x,y,z,i)=>{ const w=fd(g,SP(.022,14,9),_fm('#fffdf6',{roughness:.35}),x,y+.009,z); w.scale.set(1.15,.5,.95); fd(g,SP(.0105,10,8),_fm('#f2a01e',{roughness:.2}),x,y+.017,z).scale.y=.55; },
 lait:(g,x,y,z,i)=>{ const s=fd(g,SP(.021,12,8),_fm('#fffaf0',{roughness:.4}),x,y+.01,z); s.scale.y=.7; fd(g,SP(.01,10,7),_fm('#fffaf0',{roughness:.4}),x,y+.026,z); },
 viande:(g,x,y,z,i)=>{ const b=fd(g,RB(.038,.012,.026,.005),_fm(i%2?'#7a4028':'#8f4c30',{roughness:.5}),x,y+.01,z); b.rotation.set(.1,i*.9,.12); fd(g,RB(.03,.003,.004,.001),_fm('#3d2014'),x,y+.0175,z).rotation.set(.1,i*.9,.12); },
 poulet:(g,x,y,z,i)=>{ const b=fd(g,SP(.022,12,8),_fm(i%2?'#d08a3c':'#c0762c',{roughness:.45}),x,y+.013,z); b.scale.set(1.35,.7,.85); b.rotation.y=i*1.1; },
 riz:(g,x,y,z,i)=>{ fd(g,SP(.026,12,8),_fm('#fffdf6',{roughness:.9}),x,y+.006,z).scale.y=.6; for(let j=0;j<4;j++) fd(g,SP(.004,5,4),_fm('#ffffff'),x+Math.cos(j*1.7+i)*.014,y+.02,z+Math.sin(j*1.7+i)*.014).scale.set(1.8,1,1); },
 poisson:(g,x,y,z,i)=>{ const b=fd(g,RB(.042,.012,.024,.005),_fm('#f29a72',{roughness:.35}),x,y+.01,z); b.rotation.y=i*.8; for(const k of [-1,1]) fd(g,RB(.003,.0125,.0235,.001),_fm('#fbd3bd'),x+Math.cos(i*.8)*k*.009,y+.0103,z-Math.sin(i*.8)*k*.009).rotation.y=i*.8; },
 basilic:(g,x,y,z,i)=>{ for(const k of [-1,1]){ const l=fd(g,SP(.015,10,7),_fm(k>0?'#4f9f3c':'#3f8a34',{roughness:.45}),x+Math.cos(i)*k*.01,y+.013,z+Math.sin(i)*k*.01); l.scale.set(1.25,.25,.75); l.rotation.set(0,-i,k*.35); } },
 citron:(g,x,y,z,i)=>{ const q=.9; const a=fd(g,CY(.021,.021,.006,16),_fm('#f2cf2e',{roughness:.4}),x,y+.012,z); a.rotation.set(q*.5,i,0); fd(g,CY(.0165,.0165,.0066,14),_fm('#fdf3a0',{roughness:.3}),x,y+.0122,z).rotation.set(q*.5,i,0); },
 beurre:(g,x,y,z,i)=>{ fd(g,RB(.023,.012,.019,.003),_fm('#fff0a0',{roughness:.3}),x,y+.009,z).rotation.y=i*1.2; },
 miel:(g,x,y,z,i)=>{ const s=fd(g,SP(.02,12,8),_fm('#eda322',{roughness:.08}),x,y+.005,z); s.scale.set(1.25,.32,.9); s.rotation.y=i; fd(g,SP(.008,8,6),_fm('#f7bd48',{roughness:.08}),x,y+.012,z); },
 crevette:(g,x,y,z,i)=>{ const t=fd(g,TO(.015,.0068,Math.PI*1.25),_fm('#ff8f6b',{roughness:.35}),x,y+.012,z); t.rotation.set(Math.PI/2-.35,0,i*1.5); fd(g,SP(.006,8,6),_fm('#e5603f'),x+Math.cos(i*1.5)*.015,y+.013,z-Math.sin(i*1.5)*.015); },
 chocolat:(g,x,y,z,i)=>{ const b=fd(g,RB(.027,.01,.02,.002),_fm(i%2?'#4a2a1a':'#5e3826',{roughness:.3}),x,y+.01,z); b.rotation.set(.2,i*1.1,.15); } };
// la couleur de chacun, pour les sauces, les crèmes et les boules de glace
const SG_COUL={laitue:'#a5d07a',tomate:'#d8472f',ble:'#e8c78a',carotte:'#ee9440',oignon:'#e6c9a0',patate:'#f0d27a',fraise:'#f5869c',piment:'#d24a2a',pomme:'#e6cf7a',champi:'#c2a07a',fromage:'#f6d060',oeuf:'#f7d777',lait:'#fff6e6',viande:'#8a4a2c',poulet:'#dca050',riz:'#fbf3df',poisson:'#f0b494',basilic:'#6fae4c',citron:'#f7e468',beurre:'#fbe795',miel:'#eda838',crevette:'#f79a78',chocolat:'#5a3422'};
// pose n morceaux par ingrédient : en trois quartiers (melange=0) ou mêlés, dans un rond de rayon r
function sgGarni(g,L,y,r,n,melange){ L.forEach((k,j)=>{ for(let i=0;i<n;i++){ const a=melange?(i*3+j)*2.4:j*2.094+(i-(n-1)/2)*(2/n), d=melange?r*Math.sqrt((i*3+j+.6)/(3*n)):r*(i%2?.92:.5); SG_M[k](g,Math.cos(a)*d,y+(melange?.004*(i%2):0),Math.sin(a)*d,i+j); } }); }
const SG_B={
 assiette:(g,L)=>{ if(vsA()==='simple'){ fd(g,CY(.108,.092,.012,26),_fm('#ffffff',{roughness:.25}),0,.006,0); fd(g,TO(.101,.0028),_fm('#c8553d',{roughness:.35}),0,.0125,0).rotation.x=Math.PI/2; } fd(g,CY(.07,.074,.004,22),_fm(SG_COUL[L[0]],{roughness:.25}),0,.0135,0); sgGarni(g,L,.015,.064,5,0); },
 bol:(g,L)=>{ bowl(g,.1,'#3f6f9f',SG_COUL[L[0]],.072); sgGarni(g,L,.07,.066,4,0); },
 tourte:(g,L)=>{ fd(g,CY(.102,.086,.03,24),_fm('#d99a4e'),0,.015,0); fd(g,CY(.088,.088,.006,22),_fm(SG_COUL[L[0]],{roughness:.35}),0,.031,0); for(let i=0;i<18;i++){ const a=i/18*Math.PI*2; fd(g,SP(.0165,8,6),_fm(i%2?'#dfa050':'#c98438',{roughness:.5}),Math.cos(a)*.094,.033,Math.sin(a)*.094).scale.y=.7; } sgGarni(g,L,.032,.066,4,1); },
 pain:(g,L)=>{ fd(g,CY(.072,.066,.024,20),_fm('#d99a4e'),0,.012,0); L.forEach((k,j)=>{ fd(g,CY(.071-j*.002,.071-j*.002,.008,18),_fm(SG_COUL[k],{roughness:.4}),0,.028+j*.02,0); for(let i=0;i<7;i++){ const a=i*.898+j*.5; SG_M[k](g,Math.cos(a)*.062,.024+j*.02,Math.sin(a)*.062,i); } });
  const t=fd(g,SP(.073,18,10,0,Math.PI*2,0,Math.PI/2),_fm('#dfa052',{roughness:.5}),0,.092,0); t.scale.y=.72; for(let i=0;i<9;i++){ const a=i*2.4, r=.012+(i%3)*.017; fd(g,SP(.0048,5,4),_fm('#fff3dc'),Math.cos(a)*r,.092+.0525*Math.sqrt(1-r*r/.0053),Math.sin(a)*r); } },
 coupe:(g,L)=>{ const v=_fm('#dfeaf2',{roughness:.2}); fd(g,CY(.034,.042,.01,14),v,0,.005,0); fd(g,CY(.009,.009,.036,8),v,0,.028,0); const c=fd(g,bowlG(.068),_fm('#eaf3f8',{side:THREE.DoubleSide,roughness:.15,transparent:true,opacity:.7}),0,.1,0); c.scale.y=.85;
  L.forEach((k,j)=>{ const a=j*2.094+.5; fd(g,SP(.036,14,10),_fm(SG_COUL[k],{roughness:.75}),Math.cos(a)*.029,.108,Math.sin(a)*.029); }); fd(g,SP(.03,12,9),_fm('#fff7ea',{roughness:.8}),0,.138,0).scale.y=.8; L.forEach((k,j)=>{ const a=j*2.094+.5; SG_M[k](g,Math.cos(a)*.034,.136,Math.sin(a)*.034,j); }); } };
function sgPlat3D(r){ const g=new THREE.Group(); SG_B[r.f](g,r.i); return g; }

// ---------- les images : un petit appareil photo, rangé quand il ne sert plus ----------
const SG_PH={r:null,t:0,c:new Map()}, sgCle=r=>r.f+'|'+r.i.join()+vsCle();
// g : l'objet, v : d'où on le regarde, z : plus petit, plus près
function sgCliche(g,v,z){ let u='';
 try{ let A=SG_PH.r; if(!A){ const c=document.createElement('canvas'), T=320; c.width=c.height=T; const w=new THREE.WebGLRenderer({canvas:c,antialias:!LITE,alpha:true,preserveDrawingBuffer:true}); w.outputColorSpace=SRGB; w.toneMapping=THREE.ACESFilmicToneMapping; w.setPixelRatio(1); w.setSize(T,T,false);
   const sc=new THREE.Scene(); sc.environment=envDe(w); sc.environmentIntensity=.6; sc.add(new THREE.HemisphereLight(0xfff8ee,0xb89a7a,1.6)); const d=new THREE.DirectionalLight(0xffffff,2.2); d.position.set(-2,4,3); sc.add(d); A=SG_PH.r={c,w,sc,cm:new THREE.PerspectiveCamera(26,1,.05,50)}; }
  const b=new THREE.Box3(), m=new THREE.Vector3(), s=new THREE.Vector3(); A.sc.add(g); b.setFromObject(g); b.getCenter(m); b.getSize(s);
  const d=s.length()/2/Math.sin(13*Math.PI/180)*.92*(z||1); A.cm.position.set(m.x+d*v[0],m.y+d*v[1],m.z+d*v[2]); A.cm.lookAt(m); A.w.render(A.sc,A.cm); u=A.c.toDataURL(); A.sc.remove(g); }catch(e){ console.warn('recette',e); return ''; }
 clearTimeout(SG_PH.t); SG_PH.t=setTimeout(sgRange,5000); return u; }
function sgPhoto(r){ const k=sgCle(r); if(SG_PH.c.has(k)) return SG_PH.c.get(k); const g=sgPlat3D(r), a=vsA(); if(a==='simple') g.add(mesh(CY(.125,.09,.02,24),M('#ffffff',{roughness:.3}),0,-.011,0,false)); else { const p=vsDessin(a); p.position.y=-.011; g.add(p); }
 const u=sgCliche(g,[.25,.8,.55]); if(!u) return u; if(SG_PH.c.size>40) SG_PH.c.clear(); SG_PH.c.set(k,u); return u; }
function sgRange(){ const A=SG_PH.r; SG_PH.r=null; if(A) try{ A.w.dispose(); if(A.w.forceContextLoss) A.w.forceContextLoss(); }catch(e){} }

// ---------- la recette devient un plat du jeu ----------
let sgRev=0; const SG_VU={};
function sgPose(id,r){ const i=SG_ID.indexOf(id), e=SG_E[i], d=DISHM[id]||(DISHM[id]={id,e,u:1,moi:1}), F=SG_F[r.f];
 d.n=r.n; d.c=r.c; d.ing=r.i.slice(); d.p=sgP(r.c,r.i); STEPS[id]=F[1]; d.t=F[1].reduce((s,x)=>s+x[1],0);
 const pi=POT_DISH.indexOf(id); if(r.f==='bol'){ if(pi<0) POT_DISH.push(id); } else if(pi>=0) POT_DISH.splice(pi,1); if(r.f==='tourte') CUT_DISH[id]='knife'; else delete CUT_DISH[id];
 // le dessin : un identifiant neuf à chaque changement, car le dessin groupé garde les anciens (src/soude.js)
 const k=sgCle(r); if(SG_VU[id]!==k){ SG_VU[id]=k; const v=id+'#'+(++sgRev); foodProto(e); const a=FOOD_KEYS.get(e); if(a){ SDF.delete(FOOD_PROTO.get(a)); FOOD_PROTO.delete(a); delete FOOD_BUILD[a]; delete FOOD_KEEP[a]; }
  FOOD_KEYS.set(e,v); FOOD_BUILD[v]=g=>SG_B[r.f](g,r.i); FOOD_KEEP[v]=F[2]; delete foodThumbs[e]; delete foodImgs[e]; kdsSig=''; if(thumbsReady) sgVignette(id); }
 // son nom, choisi par le joueur, ne se traduit pas
 try{ const n=lgN(r.n); if(!EN.has(n)) EN.set(n,r.n); LG_NRE=LG_NRE2=null; LGC.clear(); }catch(x){} }
function sgVignette(id){ const r=sgR(id), e=SG_E[SG_ID.indexOf(id)]; if(!r||foodThumbs[e]) return; const u=sgPhoto(r); if(u){ foodThumbs[e]=u; delete foodImgs[e]; icoRe=null; kdsSig=''; } }
// relit la partie : ce qui est abîmé est écarté, et la carte ne garde que des plats qui existent
function sgSync(){ if(!state||visit.on) return; const S0=state.sig; if(S0!==undefined&&(typeof S0!=='object'||!S0||Array.isArray(S0))) delete state.sig;
 for(const id of SG_ID){ const r=sgR(id); if(sgOk(r)) sgPose(id,r); else { if(r) delete state.sig[id]; if(state.menu.includes(id)){ state.menu=state.menu.filter(x=>x!==id); if(!state.menu.length) state.menu=['salade']; } if(state.pdj&&state.pdj.id===id) state.pdj=null; if(state.cmd&&state.cmd.dish===id) state.cmd=null; } } }
{ const f=boot; boot=function(){ const g=load; let ok=false; load=function(){ const o=g.apply(this,arguments); if(o&&!ok){ ok=true; const s=state; state=o; try{ sgSync(); }finally{ state=s; } } return o; }; try{ return f.apply(this,arguments); }finally{ load=g; const t=setInterval(()=>{ if(!thumbsReady) return; clearInterval(t); SG_ID.forEach(sgVignette); try{ hud(); }catch(e){} },300); } }; }
// un niveau de plus : le prix suit, et une place de recette peut s'ouvrir
{ const f=levelUp; levelUp=function(){ try{ sgSync(); }catch(e){} return f.apply(this,arguments); }; }
const sgNiveau=L=>SG_NV.includes(L)?['📖 '+(L===SG_NV[0]?'Invente ta propre recette : ouvre Menu, puis Recettes':'Une recette de plus à inventer')]:[];
// servie : le client le dit parfois
const SG_DIT=['La recette de la maison !','Je n’ai jamais goûté ça !','Il faut que j’en parle au quartier !'];
{ const f=serve; serve=function(o){ const r=f.apply(this,arguments); try{ const d=DISHM[o.dish]; if(d&&d.moi&&o.c&&!o.c.say&&Math.random()<.35){ o.c.say=pick(SG_DIT); o.c.sayT=2.4; } }catch(e){} return r; }; }

// ---------- dans le menu : « Mes créations », en tête des recettes ----------
const sgEtoiles=s=>`<span class="sgE" aria-label="${s} / 3">${'★'.repeat(s)}<u>${'★'.repeat(3-s)}</u></span>`;
function sgMenu(){ let h='<div class="dHead"><i></i><b>Mes créations</b><i></i></div><div class="dGrid sgM">';
 SG_ID.forEach((id,i)=>{ const r=sgR(id), d=DISHM[id];
  if(!r){ h+=sgOuvert(i)?`<button class="dCard dAdd" data-a="sgo" data-v="${id}"><span>+</span>Inventer une recette</button>`:`<div class="dCard dAdd sgL"><span>🔒</span>Niveau ${SG_NV[i]}</div>`; return; }
  const L=lvl(id), inM=state.menu.includes(id), can=L<10&&d.ing.every(k=>(state.inv[k]||0)>=L);
  h+=`<div class="dCard ${inM?'on':''}"><div class="dPic">${foodIcon(d.e)}<span class="dPrice">${dishPrice(d)} 🪙</span><span class="dLv">Niv. ${L}</span>${inM?'<span class="dOn">À la carte</span>':''}</div><div class="dNm" translate="no">${d.n}</div>${mastRow(id)}<div class="ings">${L<10?d.ing.map(k=>ingTag(k,L)).join(''):'<span class="ok">Niveau max !</span>'}</div><div class="dBt">${L<10?`<button class="b sm green" data-a="upg" data-v="${id}" ${can?'':'disabled'}>Améliorer</button>`:''}<button class="b sm alt" data-a="sgo" data-v="${id}">Modifier</button>${inM?'':`<button class="b sm" data-a="addMenu" data-v="${id}" ${state.menu.length>=menuSlots()?'disabled':''}>+ Carte</button>`}</div></div>`; });
 return h+'</div>'; }
{ const f=menuHTML2; menuHTML2=function(){ const h=f.apply(this,arguments); if(ui.tab!=='plats') return h; const i=h.indexOf('<div class="dHead">'); return h.slice(0,i)+sgMenu()+h.slice(i); }; }

// ---------- la fenêtre ----------
// ui.sg : le brouillon {id,n,c,f,i:[]} ; il attend si le joueur va chercher un ingrédient
const sgNouveaux=B=>{ const r=sgR(B.id); return B.i.filter(k=>!r||!r.i.includes(k)); };
const sgManque=B=>sgNouveaux(B).filter(k=>(state.inv[k]||0)<SG_Q);
const sgChange=B=>{ const r=sgR(B.id); return !r||r.n!==B.n||r.c!==B.c||r.f!==B.f||r.i.some(k=>!B.i.includes(k)); };
function sgPuces(T,cur,act){ return `<div class="sgP">${Object.keys(T).map(k=>`<button class="${k===cur?'on':''}" data-a="${act}" data-v="${k}" aria-pressed="${k===cur}">${Array.isArray(T[k])?T[k][0]:T[k]}</button>`).join('')}</div>`; }
PANELS.recette=()=>{ const B=ui.sg; if(!B) return {title:'Ma recette',html:''}; const r=sgR(B.id), plein=B.i.length===3, A=plein?sgAccord(B.c,B.i):null, img=plein?sgPhoto(B):'', nv=sgNouveaux(B), mq=plein?sgManque(B):[];
 let h=`<div class="chH sgH">${img?`<img src="${img}" alt="">`:`<div class="sgV">${B.i.length} / 3</div>`}<div>${A?`${sgEtoiles(A.s)}<p>${A.t}</p><strong>${sgPrix(B.id,B.c,B.i)} 🪙</strong>`:'<p>Choisis trois ingrédients : je te dirai s’ils vont ensemble.<b>Mamie Odette</b></p>'}</div></div>`;
 h+=`<div class="chF"><label for="sgNom">Le nom de ton plat</label><div class="chN"><input type="text" id="sgNom" maxlength="${SG_MAX}" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="done" translate="no" value="${mpEsc(B.n)}"><button class="b alt sm" data-a="sgdes" aria-label="Un autre nom">🎲</button></div></div>`;
 h+=`<h3>Trois ingrédients</h3><div class="sgI">${sgIng().map(k=>{ const on=B.i.includes(k), q=state.inv[k]||0; return `<button class="${on?'on':''}${q<SG_Q&&!(r&&r.i.includes(k))?' peu':''}" data-a="sging" data-v="${k}" aria-pressed="${on}"><i>${foodIcon(ING[k].e)}</i><span>${ING[k].n}</span><small>×${q}</small></button>`; }).join('')}</div>`;
 h+=`<h3>La présentation</h3>${sgPuces(SG_F,B.f,'sgf')}<div class="sgA"><button class="b alt sm" data-a="vsva">Changer d’assiettes</button></div><h3>On le sert en</h3>${sgPuces(SG_C,B.c,'sgc')}`;
 h+='<div class="sgB">'; if(plein&&nv.length) h+=`<div class="ings sgQ"><small>Il te faut</small>${nv.map(k=>ingTag(k,SG_Q)).join('')}</div>`; else if(r&&plein) h+='<p class="sub center">Tu gardes les mêmes ingrédients : c’est gratuit.</p>';
 if(mq.length) h+=`<button class="b alt" data-a="sgch">${mq.some(k=>ING[k].b)?'Aller à l’épicerie':'Aller au potager'}</button>`;
 h+=`<button class="b green" data-a="sgfait" ${plein&&!mq.length?'':'disabled'}>${r?'Enregistrer':'Créer mon plat'}</button></div>`;
 return {title:r?'Modifier ma recette':'Inventer une recette',html:h}; };
PICON.recette=PICON.menu;
function sgGarde(){ const i=document.getElementById('sgNom'); if(i&&ui.sg){ const n=sgNet(i.value); if(n.length>1) ui.sg.n=n; } }
const sgRefait=()=>{ const m=$('#mc'), y=m.scrollTop; renderPanel(); m.scrollTop=y; };
const sgNom=a=>lgW(pick(SG_NOMS.filter(n=>lgW(n)!==a&&!SG_ID.some(id=>sgR(id)&&sgR(id).n===lgW(n)))));
ACT.sgo=id=>{ const i=SG_ID.indexOf(id); if(i<0||!sgOuvert(i)&&!sgR(id)) return; const r=sgR(id); if(!ui.sg||ui.sg.id!==id||r) ui.sg=r?{id,n:r.n,c:r.c,f:r.f,i:r.i.slice()}:{id,n:sgNom(''),c:'Plat',f:'assiette',i:[]}; openPanel('recette'); };
ACT.sging=k=>{ const B=ui.sg; if(!B||!sgHas(ING,k)||ING[k].r>=3) return; sgGarde(); if(B.i.includes(k)) B.i=B.i.filter(x=>x!==k); else if(B.i.length<3) B.i.push(k); else { toast('Trois ingrédients au plus : retires-en un d’abord.'); return; } sfx('pop'); sgRefait(); };
ACT.sgf=k=>{ if(!ui.sg||!sgHas(SG_F,k)) return; sgGarde(); ui.sg.f=k; sfx('pop'); sgRefait(); };
ACT.sgc=k=>{ if(!ui.sg||!sgHas(SG_C,k)) return; sgGarde(); ui.sg.c=k; sfx('pop'); sgRefait(); };
ACT.sgdes=()=>{ if(!ui.sg) return; ui.sg.n=sgNom(ui.sg.n); const i=document.getElementById('sgNom'); if(i) i.value=ui.sg.n; sfx('pop'); };
ACT.sgch=()=>{ if(!ui.sg) return; sgGarde(); openPanel('garden',sgManque(ui.sg).some(k=>ING[k].b)?'marche':'potager'); toast('Ta recette t’attend dans Menu, puis Recettes.'); };
ACT.sgfait=()=>{ const B=ui.sg; if(!B||B.i.length!==3) return; sgGarde(); const neuf=!sgR(B.id); if(sgManque(B).length||neuf&&!sgOuvert(SG_ID.indexOf(B.id))) return; const n={n:B.n,c:B.c,f:B.f,i:B.i.slice()}; if(!sgOk(n)) return;
 if(!sgChange(B)){ ui.sg=null; openPanel('menu','plats'); return; }
 for(const k of sgNouveaux(B)) state.inv[k]-=SG_Q; if(!state.sig) state.sig={}; state.sig[B.id]=n; sgPose(B.id,n); sgVignette(B.id); ui.sg=null;
 let mis=state.menu.includes(B.id); if(neuf&&!mis&&state.menu.length<menuSlots()){ state.menu.push(B.id); mis=true; } if(neuf) addXP(30); sfx('level'); save(); try{ hud(); }catch(e){} openPanel('menu','plats');
 if(!neuf){ toast('Ta recette est à jour.'); return; }
 const d=DISHM[B.id]; rewardShow({chest:false,fin:'Super !',title:'Ton plat est né !',sub:mis?'Il est à la carte : tes clients peuvent le commander.':'Ta carte est pleine : retire un plat pour lui faire une place.',items:[{img:foodThumbs[d.e]||'',n:d.n,r:2,tag:'Ta création'},{xp:1,n:'+30 XP'}]}); };
document.addEventListener('change',e=>{ if(e.target&&e.target.id==='sgNom'&&ui.sg){ sgGarde(); e.target.value=ui.sg.n; } });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target&&e.target.id==='sgNom'){ e.preventDefault(); e.target.blur(); } });
{ const f=closeModal; closeModal=function(){ if(ui.panel==='recette') sgGarde(); return f.apply(this,arguments); }; }
// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function sgInit(vieux){ if(state.sg85) return ''; state.sg85=1; return vieux?'<div class="row"><div class="emo">📖</div><div class="info"><div class="t">Invente ta propre recette</div><div class="sub">Trois ingrédients, une présentation, un nom : ton plat entre à la carte. C’est dans Menu, onglet Recettes, à partir du niveau 4.</div></div></div>':''; }
