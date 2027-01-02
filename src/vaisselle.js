/* =========================================================
   LA VAISSELLE PREMIUM (v0.99.86)
   Demande de Sally (31 décembre) : « Tu peux faire assiette et couvert premium ? »
   - Deux rayons : les assiettes (VS_A) et les couverts (VS_C). On mélange comme on veut. Fenêtre : Plus, Boutique premium, onglet La vaisselle (src/boutique.js).
   - Tout se paie en rubis (src/rubis.js), à partir d'un niveau du bistrot. C'est décoratif : ni bonus, ni prix des plats. Ce qui est acheté reste.
   - On les voit partout : sous les plats en salle et au passe, sur les tables dressées, dans la main des clients, sur le plateau du serveur,
     à la plonge, dans les restes, et sous les recettes inventées.
   - state.vs={o:[achetés], a:assiettes choisies, c:couverts choisis}. Absent : le service simple, exactement celui d'avant. Ne pas renommer
     les clés de VS_A et VS_C (les deux listes n'ont aucune clé en commun, sauf « simple »).
   - Un dessin nouveau se fait dans une seule fonction : le décor (d) posé sur l'aile de l'assiette, ou le manche (h) d'un couvert.
   ========================================================= */
// n nom, nv niveau du bistrot, p prix, c couleur, b couleur du bord, f fond, m réglages de matière, d décor(g, matière du bord)
const VS_OR={metalness:.75,roughness:.24};
const vsTour=(n,f)=>{ for(let i=0;i<n;i++) f(i/n*Math.PI*2,i); };
const VS_A={
 simple:{n:'Service simple',nv:1,p:0,c:'#ffffff',b:'#e9e3d8'},
 bleuet:{n:'Bleuets des champs',nv:4,p:20,c:'#fdfdfb',b:'#2f5fb3',f:'#f3f7ff',d:g=>vsTour(8,(a,i)=>{ vsPose(g,SP(.0085,10,6),_fm('#3f74d1',{roughness:.3}),a,.117,.4); for(const s of [-1,1]) vsPose(g,SP(.0058,8,5),_fm('#7fa6ea',{roughness:.3}),a+s*.13,.117,.4); vsPose(g,SP(.0034,6,4),_fm('#f2c94c',{roughness:.3}),a,.117,1.5); for(const s of [-1,1]) vsPose(g,SP(.0052,8,5),_fm('#5fa05a',{roughness:.4}),a+s*.27,.117,.3); })},
 gres:{n:'Grès du potier',nv:6,p:35,c:'#7f9670',b:'#6e4426',f:'#9db08a',m:{roughness:.55},d:g=>{ vsTour(26,(a,i)=>vsPose(g,SP(.0026+(i%3)*.0007,5,4),_fm('#4a3524',{roughness:.7}),a+Math.sin(i*7.3)*.1,.104+((i*37)%11)*.0024,.5)); const t=fd(g,TO(.072,.0016),_fm('#6d8460',{roughness:.6}),0,.0105,0); t.rotation.x=Math.PI/2; }},
 rosier:{n:'Roseraie',nv:8,p:65,c:'#fff6ea',b:'#dba93f',or:1,f:'#fffaf2',d:g=>vsTour(6,a=>{ vsPose(g,SP(.0115,12,7),_fm('#e8708c',{roughness:.35}),a,.117,.45); vsPose(g,SP(.0072,10,6),_fm('#f6a3b6',{roughness:.35}),a,.1175,1); vsPose(g,SP(.0036,7,5),_fm('#d24a6c',{roughness:.35}),a,.118,2.6); for(const s of [-1,1]){ vsPose(g,SP(.0068,8,5),_fm('#5f9f55',{roughness:.4}),a+s*.15,.117,.3); vsPose(g,SP(.0045,8,5),_fm('#f6a3b6',{roughness:.35}),a+s*.27,.117,.5); } })},
 nuit:{n:'Nuit étoilée',nv:11,p:100,c:'#1f2f63',b:'#e8b93f',or:1,f:'#2a3d7c',m:{roughness:.16},d:g=>{ vsTour(9,(a,i)=>{ const s=vsPose(g,vsEtoile(),_fm('#f7cf5a',VS_OR),a,.1165,1); s.position.y+=.0016; s.scale.setScalar(i%3?.0075:.0125); }); vsTour(18,(a,i)=>vsPose(g,SP(.0019,5,4),_fm('#fff3c8'),a+.17,.106+((i*5)%4)*.007,1)); }},
 emeraude:{n:'Feuille d’émeraude',nv:14,p:150,c:'#07563d',b:'#e2b243',or:1,f:'#0c7350',m:{roughness:.14},d:g=>{ vsTour(12,a=>{ const l=vsPose(g,SP(.019,12,7),_fm('#16906a',{roughness:.14}),a,.12,.2); l.scale.set(1,.2,.78); const v=vsPose(g,RB(.026,.0016,.0018,.0006),_fm('#e2b243',VS_OR),a,.12,1); v.position.y+=.0038; }); vsTour(12,a=>vsPose(g,SP(.0038,8,6),_fm('#f0c65a',VS_OR),a+Math.PI/12,.129,1)); }},
 soleil:{n:'Grand service doré',nv:18,p:250,c:'#fffdf8',b:'#e6b33a',or:1,f:'#fffdf8',d:g=>{ const o=_fm('#e6b33a',VS_OR); fd(g,vsAile(.106,.131),o,0,.0008,0); vsTour(24,a=>vsPose(g,SP(.0046,9,6),_fm('#fffaf0',{roughness:.12}),a,.119,1)); const t=fd(g,TO(.082,.0022),o,0,.0105,0); t.rotation.x=Math.PI/2; vsTour(12,a=>{ const r=vsPose(g,RB(.013,.0014,.0022,.0006),o,a,.091,1); r.position.y=.0108; }); }} };
// m le métal, h le manche (sinon tout en métal), v la virole entre les deux
const VS_C={
 simple:{n:'Couverts simples',nv:1,p:0,m:'#d9dde3'},
 olivier:{n:'Bois d’olivier',nv:4,p:15,m:'#d9dde3',h:'#a8662c',mh:{roughness:.55},v:'#e3c078'},
 cuivre:{n:'Cuivre rosé',nv:7,p:30,m:'#d97a55'},
 nacre:{n:'Manches de nacre',nv:10,p:65,m:'#e4e8ee',h:'#fff3ee',mh:{roughness:.12},v:'#e6b33a'},
 dore:{n:'Couverts dorés',nv:16,p:165,m:'#efb932',v:'#fff0b8',perle:1} };
const vsHas=(o,k)=>!!o&&typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
const vsS=()=>state&&!showBak&&state.vs&&typeof state.vs==='object'?state.vs:null;      // en visite, la vaisselle du voisin est la simple
const vsAcquis=k=>k==='simple'||!!(state.vs&&Array.isArray(state.vs.o)&&state.vs.o.includes(k));
function vsA(){ const s=vsS(); return s&&vsHas(VS_A,s.a)&&vsAcquis(s.a)?s.a:'simple'; }
function vsC(){ const s=vsS(); return s&&vsHas(VS_C,s.c)&&vsAcquis(s.c)?s.c:'simple'; }
const vsCle=()=>{ const a=vsA(), c=vsC(); return a==='simple'&&c==='simple'?'':'~'+a+'~'+c; };      // ajoutée au nom des dessins gardés en mémoire ; vide pour le service simple

// ---------- les assiettes ----------
// l'assiette premium : un fond plat où repose le plat, et une aile qui remonte. Même place et même hauteur que l'assiette simple.
const vsY=r=>r<.098?.0095:.0095+(r-.098)*.25;
const vsForme=()=>geo('vsf',()=>new THREE.LatheGeometry([[0,-.011],[.074,-.011],[.088,-.006],[.134,.0135],[.1355,.0165],[.133,.0183],[.098,.0095],[.0001,.0095]].map(p=>new THREE.Vector2(p[0],p[1])),36));
const vsAile=(a,b)=>geo('vsa'+a+','+b,()=>new THREE.LatheGeometry([[a,vsY(a)],[b,vsY(b)],[b,vsY(b)+.0006],[a,vsY(a)+.0006]].map(p=>new THREE.Vector2(p[0],p[1])),36));
const vsEtoile=()=>geo('vse',()=>{ const s=new THREE.Shape(); for(let i=0;i<10;i++){ const a=i*Math.PI/5+Math.PI/2, r=i%2?.45:1; s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r); } return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2); });
// pose une pièce sur l'aile, tournée vers le bord ; k aplatit la pièce
function vsPose(g,ge,m,a,r,k){ const o=fd(g,ge,m,Math.cos(a)*r,vsY(r)+.0004,Math.sin(a)*r); o.rotation.y=-a; o.scale.y=k; return o; }
function vsDessin(k){ const A=VS_A[k], g=new THREE.Group(), bm=_fm(A.b,A.or?VS_OR:{roughness:.3}); fd(g,vsForme(),_fm(A.c,A.m||{roughness:.18}),0,0,0); fd(g,CY(.094,.094,.002,30),_fm(A.f||A.c,A.m||{roughness:.18}),0,.0092,0);
 fd(g,TO(.1335,.0022),bm,0,.0176,0).rotation.x=Math.PI/2; if(A.d) A.d(g,bm); return g; }
// sous un plat (place d'une table, du passe…) : rien pour le service simple, qui garde son dessin d'origine
function vsPlat(){ const k=vsA(); if(k==='simple') return null; const g=vsDessin(k); g.position.y=-.105; const o=new THREE.Group(); o.add(g); return o; }
const vsCoul=(d,b)=>{ const k=vsA(); return k==='simple'?d:VS_A[k][b?'b':'c']; };

// ---------- les couverts ----------
// q : 'f' fourchette, 'k' couteau. À plat, le long de z, la tête vers -z ; longueur 0,104
function vsCouvert(k,q){ const C=VS_C[k], g=new THREE.Group(), m=_fm(C.m,{metalness:.8,roughness:.22}), h=C.h?_fm(C.h,C.mh):m;
 fd(g,RB(.0105,.005,.048,.0024),h,0,.0025,.028); fd(g,RB(.0062,.0036,.02,.0015),m,0,.0025,-.004); if(C.v) fd(g,RB(.0112,.0056,.005,.0018),_fm(C.v,VS_OR),0,.0026,.004); if(C.perle||C.v) fd(g,SP(.0056,8,6),_fm(C.v,VS_OR),0,.003,.052).scale.y=.6;
 if(q==='f'){ fd(g,RB(.018,.0036,.016,.0016),m,0,.0025,-.02); for(let i=0;i<4;i++) fd(g,RB(.0028,.003,.026,.001),m,-.0072+i*.0048,.0025,-.039); }
 else { fd(g,RB(.0125,.003,.044,.0014),m,.001,.0025,-.031); }
 return g; }
// sur la table dressée (tableSets, src/render3d.js) : rend vrai si les couverts premium sont posés
function vsDresse(q,L,R){ const k=vsC(); if(k==='simple') return false; if(L){ const f=vsCouvert(k,'f'); f.position.set(-.121,.005,0); f.scale.setScalar(1.12); q.add(f); } if(R){ const c=vsCouvert(k,'k'); c.position.set(.121,0,0); c.scale.setScalar(1.12); q.add(c); } return true; }
// dans la main du client : remplace la fourchette d'origine (même place, les dents vers le bas)
function vsMain(){ const k=vsC(); if(k==='simple') return null; const g=vsCouvert(k,'f'); g.rotation.x=-Math.PI/2; g.scale.setScalar(1.25); g.position.set(0,-.215,0); return g; }

// ---------- changer de service : ce qui est déjà en salle suit tout de suite ----------
let vsVu='';
function vsRefait(){ for(const o of fObjs.values()){ const it=o.g.userData.items; if(o.g.userData.kind==='table'||!it) continue; if(it.userData.n) it.clear(); else o.key='~'; }      // les tables, elles, sont refaites (leur clé contient vsCle)
 for(const o of aObjs.values()){ if(!o.tray||!o.fork) continue; const p=charProps(); for(const k of ['tray','fork']){ o[k].clear(); while(p[k].children.length) o[k].add(p[k].children[0]); } o.tsp=p.tsp; o.tray.userData.fk=undefined; o.tray.userData.fo=null; for(const c of ['fork','tray']) o[c].traverse(m=>{ if(m.isMesh) m.castShadow=false; });
  if(o.gsT) for(const k in o.gsT) if(k.endsWith('assiette')){ const t=o.gsT[k]; t.removeFromParent(); delete o.gsT[k]; for(const c of ['outil','outil2']) if(o[c]===t) o[c]=null; } } }
{ const f=syncFurn; syncFurn=function(){ const k=vsCle(); if(k!==vsVu){ vsVu=k; try{ vsRefait(); }catch(e){ console.warn('vaisselle',e); } } return f.apply(this,arguments); }; }

// ---------- la fenêtre ----------
// une image de chaque pièce, prise une fois par l'appareil photo des recettes (src/recette.js)
const VS_IM=new Map();
function vsImage(q,k){ const id=q+k; if(VS_IM.has(id)) return VS_IM.get(id); const g=new THREE.Group();
 if(q==='a'){ if(k==='simple') g.add(sdAssiette()); else g.add(vsDessin(k)); }
 else [['f',-1],['k',1]].forEach(([t,s])=>{ const o=vsCouvert(k,t); o.position.x=s*.017; o.rotation.y=-s*.16; g.add(o); });
 const u=sgCliche(g,q==='a'?[.12,.9,.42]:[.05,.97,.22],q==='a'?.86:1.02); if(u) VS_IM.set(id,u); return u; }
// la table telle qu'elle est dressée, avec le premier plat de la carte
function vsTable(){ const a=vsA(), c=vsC(), d=DISHM[state.menu[0]], id='t'+a+c+(d?FOOD_KEYS&&FOOD_KEYS.get(d.e)||d.id:''); if(VS_IM.has(id)) return VS_IM.get(id); const g=new THREE.Group(), n=new THREE.Group(); fd(g,CY(.215,.215,.012,40),_fm('#b9804a',{roughness:.6}),0,-.02,0);
 const s=a==='simple'?sdAssiette():vsDessin(a); if(a==='simple') s.position.y=.105; g.add(s); const p=d&&foodProto(d.e); if(p){ const o=p.clone(true); o.position.y=.012; g.add(o); }
 fd(n,RB(.05,.004,.12,.002),_fm('#c8553d',{roughness:.95}),0,-.012,0); n.position.x=-.168; g.add(n); const f=vsCouvert(c,'f'), k=vsCouvert(c,'k'); f.position.set(-.168,-.01,0); k.position.set(.165,-.014,0); f.scale.setScalar(1.15); k.scale.setScalar(1.15); g.add(f,k);
 const u=sgCliche(g,[.1,.86,.5],.68); if(u) VS_IM.set(id,u); return u; }
function vsCarte(q,T,k){ const P=T[k], ici=(q==='a'?vsA():vsC())===k, eu=vsAcquis(k), haut=state.level>=P.nv;
 const bt=ici?'<span class="vsN ici">✓ Sur tes tables</span>':eu?`<button class="b sm alt" data-a="vsmet" data-v="${q}/${k}">Choisir</button>`:haut?`<button class="b sm green vsB" data-a="vsprend" data-v="${q}/${k}" ${rbN()<P.p?'disabled':''}><small>${rbAtt('v'+k)?'Confirmer':'Acheter'}</small><b>${rbPx(P.p)}</b></button>`:`<span class="vsN">🔒 Niveau ${P.nv}</span>`;
 return `<div data-vs="${q}/${k}" class="dCard vsC ${ici?'on':''} ${eu||haut?'':'lock'}"><div class="dPic"><img src="${vsImage(q,k)}" alt="">${P.p?'<span class="vsP">Premium</span>':''}${eu||haut?'':`<span class="dPrice">${rbPx(P.p)}</span>`}</div><div class="dNm">${P.n}</div>${bt}</div>`; }
const vsRayon=(n,q,T)=>`<div class="dHead"><i></i><b>${n}</b><i></i></div><div class="dGrid">${Object.keys(T).map(k=>vsCarte(q,T,k)).join('')}</div>`;
PANELS.vais=()=>({title:'La vaisselle',html:rbBarre()+`<div class="chH vsH"><img src="${vsTable()}" alt=""><div><p>Voilà ta table. Ce que tu choisis se voit tout de suite en salle.<b>C’est pour le plaisir des yeux : les prix des plats ne changent pas.</b></p></div></div>`+vsRayon('Assiettes','a',VS_A)+vsRayon('Couverts','c',VS_C)});
ICONS.vais='<circle cx="13.5" cy="12" r="7.5"/><circle cx="13.5" cy="12" r="3.6"/><path d="M3 4v5M3 9v11"/>';
PICON.vais=['vais','#ffe08a','#d79a1e','#8a5a10'];
// v : 'a/bleuet' ou 'c/olivier'
const vsLit=v=>{ const [q,k]=String(v).split('/'), T=q==='a'?VS_A:q==='c'?VS_C:null; return T&&vsHas(T,k)?[q,k,T[k]]:null; };
function vsMet(q,k){ if(!state.vs) state.vs={o:[]}; state.vs[q]=k; try{ sgSync(); SG_ID.forEach(sgVignette); }catch(e){ console.warn('vaisselle',e); } save(); }      // les recettes inventées se dressent dans la nouvelle assiette
ACT.vsmet=v=>{ const L=vsLit(v); if(!L||!vsAcquis(L[1])) return; vsMet(L[0],L[1]); sfx('pop'); vib(10); };
ACT.vsprend=v=>{ const L=vsLit(v); if(!L) return; const [q,k,P]=L; if(vsAcquis(k)||state.level<P.nv||rbN()<P.p||!rbSur('v'+k)||!rbPaye(P.p)) return; if(!state.vs) state.vs={}; if(!Array.isArray(state.vs.o)) state.vs.o=[]; state.vs.o.push(k); vsMet(q,k); sfx('coin'); vib(20); toast('C’est acheté, et déjà sur tes tables.'); };
ACT.vsva=()=>{ if(ui.sg) sgGarde(); openPanel('vais'); if(ui.sg) toast('Ta recette t’attend dans Menu, puis Recettes.'); };
const vsNiveau=L=>[...Object.values(VS_A),...Object.values(VS_C)].some(P=>P.p&&P.nv===L)?['🍽 '+(L<5?'De la vaisselle premium : ouvre Plus, Boutique premium':'De nouvelles pièces de vaisselle premium')]:[];
// une partie lue : on écarte ce qui est abîmé. Ceux qui avaient déjà une partie ont une ligne dans « Quoi de neuf ? »
function vsInit(vieux){ const s=state.vs; if(s!==undefined){ if(!s||typeof s!=='object'||Array.isArray(s)) delete state.vs; else s.o=Array.isArray(s.o)?[...new Set(s.o.filter(k=>k!=='simple'&&(vsHas(VS_A,k)||vsHas(VS_C,k))))]:[]; }
 if(state.vs86) return ''; state.vs86=1; return vieux?'<div class="row"><div class="emo">🍽</div><div class="info"><div class="t">De la vaisselle premium</div><div class="sub">Six services d’assiettes et quatre de couverts, à acheter en rubis. C’est dans Plus, Boutique premium, onglet La vaisselle.</div></div></div>':''; }
