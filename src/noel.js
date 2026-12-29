// ===================== NOËL CHEZ ODETTE (v0.99.9) =====================
// Du 1er au 25 décembre : un calendrier de l'Avent (une case par jour jusqu'au 24), des décos de Noël introuvables le reste de
// l'année, des bonnets rouges. La neige, la bûche et le chocolat chaud restent jusqu'au 6 janvier (HIVER_ON).
// v0.99.68 : le 26, le calendrier laisse la place au Nouvel An (fetes2.js) ; les cases oubliées sont données d'un coup (noelSolde).
// Pour tester une date : localStorage.bv_noel = '2026-12-05'.

function noelNow(){ const now=new Date(); try{ const o=localStorage.getItem('bv_noel')||localStorage.getItem('bv_fete'); if(o){ const d=new Date(o+'T12:00:00'); if(!isNaN(d)&&d>now) return d; } }catch(e){} return now; }   // l'aperçu s'efface tout seul quand la vraie date le rattrape
function noelOn(){ const d=noelNow(); return d.getMonth()===11&&d.getDate()<=25; }                                  // le calendrier, les bonnets, le bouton
function hiverOn(){ const d=noelNow(), m=d.getMonth(); return m===11||(m===0&&d.getDate()<=6); }                    // la neige et la carte de fête
const noelYear=()=>{ const d=noelNow(); return d.getMonth()===0?d.getFullYear()-1:d.getFullYear(); };
const noelDay=()=>{ const d=noelNow(); return d.getMonth()===11?Math.min(24,d.getDate()):(d.getMonth()===0&&d.getDate()<=6?24:0); };   // dernière case ouvrable
function noelS(){ const s=state.noel||(state.noel={}); if(!s.items) s.items={}; if(s.y!==noelYear()){ s.y=noelYear(); s.got={}; } if(!s.got) s.got={}; return s; }
const noelHas=k=>!!(state&&state.noel&&state.noel.items&&state.noel.items[k]);
const NOEL_ON=noelOn(), HIVER_ON=hiverOn();

// ---------- la carte de fête : bûche et chocolat chaud ----------
{ const B={id:'buche',n:'Bûche de Noël',e:'🪵',c:'Dessert',ing:['ble','oeuf','lait'],p:28,t:5,u:1,noel:1}, C={id:'choco',n:'Chocolat chaud',e:'🧋',p:6,u:1,src:'fridge',noel:1};
  DISHM.buche=B; DRINKM.choco=C; STEPS.buche=[['prep',4]]; FOOD_KEEP.choco=9;
  if(HIVER_ON){ DISH.push(B); DRINKS.push(C); } }
Object.assign(FOOD_BUILD,{
 buche:g=>{ const bark=_fm('#5e3520',{roughness:.85}), cut=_fm('#8a5a36',{roughness:.7}), cream=_fm('#f3e2c4',{roughness:.6});
  const L=fd(g,CY(.042,.042,.17,16),bark,0,.044,0); L.rotation.z=Math.PI/2;
  for(const s of [-1,1]){ const e=fd(g,CY(.04,.04,.004,16),cut,s*.086,.044,0); e.rotation.z=Math.PI/2; const sp=fd(g,TO(.022,.0035,Math.PI*1.6),cream,s*.089,.044,0); sp.rotation.y=Math.PI/2; }
  for(const x of [-.05,0,.05]){ const r=fd(g,TO(.0425,.0035),_fm('#4a2a18'),x,.044,0); r.rotation.y=Math.PI/2; }
  const gr=_fm('#2f7d4a',{roughness:.6}); for(const s of [-1,1]){ const l=fd(g,SP(.016,8,6),gr,s*.013,.088,0); l.scale.set(1.6,.35,.8); l.rotation.y=s*.5; }
  for(const [x,z] of [[0,.006],[-.006,-.006],[.007,-.004]]) fd(g,SP(.0065,6,5),_fm('#d42a2a',{roughness:.3}),x,.093,z);
  for(let i=0;i<7;i++) fd(g,SP(.0045,5,4),_fm('#ffffff'),-.07+i*.023,.085,(i%2?.013:-.011)); },
 choco:g=>{ const mug=_fm('#c8323a',{roughness:.45}); fd(g,CY(.036,.032,.07,16),mug,0,.035,0); fd(g,TO(.02,.006),mug,.04,.038,0);
  fd(g,CY(.033,.033,.004,16),_fm('#6b3a22',{roughness:.3}),0,.068,0);
  fd(g,SP(.026,10,8),_fm('#fffaf0',{roughness:.7}),0,.074,0).scale.y=.6;
  for(const [x,z,c] of [[.012,.01,'#ffffff'],[-.011,-.008,'#ffd0e0']]) fd(g,CY(.008,.008,.01,8),_fm(c),x,.086,z);
  fd(g,SP(.0045,5,4),_fm('#7a4a2a'),.003,.091,-.003); } });

// ---------- les décos de Noël (gagnées dans le calendrier, à toi pour toujours) ----------
const NOEL_IT={
 noelCour:{n:'Couronne de Noël',w:'Déco → Murs → Déco murale',img:()=>thumbs['wo:noelCour']||''},
 noelGuirl:{n:'Guirlande lumineuse',w:'Déco → Murs → Déco murale',img:()=>thumbs['wo:noelGuirl']||''},
 noelRug:{n:'Tapis de Noël',w:'Déco → Sols → Tapis',img:()=>{ try{ return swR('noelRug'); }catch(e){ return ''; } }},
 noelChaus:{n:'Chaussettes de Noël',w:'Déco → Murs → Déco murale',img:()=>thumbs['wo:noelChaus']||''},
 noelTree:{n:'Sapin de Noël',w:'Déco → Déco (dans ta réserve)',img:()=>thumbs.noelTree||thumbs['noelTree']||''}};
{ const ICO=()=>geo('nlIco7',()=>new THREE.IcosahedronGeometry(.07,0)), ICO5=()=>geo('nlIco5',()=>new THREE.IcosahedronGeometry(.05,0));
  const GR=()=>M('#2f7d4a',{roughness:.85,flatShading:true}), GR2=()=>M('#3d9a5a',{roughness:.85,flatShading:true});
  Object.assign(WALL3D,{
   noelCour(g){ for(let i=0;i<16;i++){ const a=i/16*6.283; W3(g,ICO(),i%2?GR():GR2(),Math.cos(a)*.17,Math.sin(a)*.17+.03,.06,a); }
    for(let i=0;i<8;i++){ const a=i/8*6.283+.3; W3(g,SP(.022,8,6),M('#d42a2a',{roughness:.4}),Math.cos(a)*.205,Math.sin(a)*.205+.03,.11); }
    const rd=M('#c8202a',{roughness:.5}); for(const s of [-1,1]){ W3(g,SP(.05,10,8),rd,s*.06,-.16,.12,0,[1.2,.7,.6]); W3(g,BX(.03,.12,.015),rd,s*.04,-.24,.11,s*.35); } W3(g,SP(.028,8,6),rd,0,-.16,.13);
    W3(g,SP(.034,10,8),mt('#e8c25a',.25),0,.2,.085); W3(g,CY(.004,.004,.08,6),M('#3a2a20'),0,.27,.03); return g; },
   noelGuirl(g){ const Y=x=>.2-.13*(1-(x/.46)**2);
    for(let i=0;i<=18;i++){ const x=-.46+i*.92/18; W3(g,ICO5(),i%2?GR():GR2(),x,Y(x),.05,i*.7); }
    const bl=['#ff5a5a','#ffd23f','#5ab8ff','#6be08a'].map(c=>M(c,{emissive:c,emissiveIntensity:1.2,roughness:.3}));
    for(let i=0;i<9;i++){ const x=-.41+i*.82/8; W3(g,SP(.022,8,6),bl[i%4],x,Y(x)-.048,.085); }
    for(const s of [-1,1]) W3(g,SP(.026,8,6),M('#c8202a',{roughness:.5}),s*.46,.21,.06); return g; },
   noelChaus(g){ W3(g,BX(.76,.045,.1),M('#7a4a2c',{roughness:.6}),0,.22,.05);
    const cols=['#d42a2a','#2f7d4a','#d42a2a'], wh=M('#ffffff',{roughness:.95}), gd=M('#f2c94c',{metalness:.4,roughness:.35});
    [-.24,0,.24].forEach((x,i)=>{ const c=M(cols[i],{roughness:.8}); W3(g,BX(.11,.2,.05),c,x,.06,.06); W3(g,BX(.15,.08,.05),c,x+.03,-.06,.06); W3(g,BX(.13,.05,.06),wh,x,.17,.066); W3(g,SP(.018,6,5),gd,x,.214,.06); }); return g; } });
  WOBJ.noelCour={n:'Couronne de Noël',p:0,noel:1}; WOBJ.noelGuirl={n:'Guirlande lumineuse',p:0,noel:1}; WOBJ.noelChaus={n:'Chaussettes de Noël',p:0,noel:1};
  RUGS.noelRug={n:'Tapis de Noël',p:0,d:4,u:1,noel:1,w:3,h:2,dr(x,W,H){ rugRR(x,W,H,'#f2c94c',3,6); x.fillStyle='#b3202a'; x.fillRect(9,9,W-18,H-18); x.strokeStyle='#2f7d4a'; x.lineWidth=5; x.strokeRect(16,16,W-32,H-32);
    const flake=(X,Y,R)=>{ x.save(); x.translate(X,Y); x.strokeStyle='#fff6ec'; x.lineWidth=2; x.lineCap='round'; for(let k=0;k<6;k++){ x.rotate(Math.PI/3); x.beginPath(); x.moveTo(0,0); x.lineTo(0,-R); x.moveTo(0,-R*.55); x.lineTo(-R*.28,-R*.78); x.moveTo(0,-R*.55); x.lineTo(R*.28,-R*.78); x.stroke(); } x.restore(); };
    const n=Math.max(2,Math.round(W/70)), m=Math.max(1,Math.round(H/70)); for(let i=0;i<n;i++) for(let j=0;j<m;j++) flake(26+(i+.5)*(W-52)/n,26+(j+.5)*(H-52)/m,Math.min(W/n,H/m)*.28);
    x.fillStyle='#2f7d4a'; for(let X=22;X<W-16;X+=26){ for(const yy of [11,H-11]){ x.beginPath(); x.moveTo(X,yy-6); x.lineTo(X+5,yy+5); x.lineTo(X-5,yy+5); x.closePath(); x.fill(); } } } };
  FURN.noelTree={n:'Sapin de Noël',cat:'Déco',p:0,d:10,u:1,kind:'decor',m:'noelTree',own:1}; }
// le sapin : pot, quatre étages, boules, guirlande qui brille, étoile, cadeaux au pied
function noelTreeBuild(g){ const pot=M('#9a3b2a',{roughness:.7});
 g.add(mesh(CY(.17,.13,.2,16),pot,0,.1,0)); g.add(mesh(CY(.18,.18,.03,16),M('#c8a24a',{metalness:.4,roughness:.4}),0,.2,0)); g.add(mesh(CY(.04,.05,.2,8),M('#6b4a2e'),0,.28,0));
 const gr=[M('#2f7d4a',{roughness:.85,flatShading:true}),M('#2a6f42',{roughness:.85,flatShading:true}),M('#358a52',{roughness:.85,flatShading:true})];
 const lv=[[.42,.5,.55],[.34,.44,.85],[.25,.38,1.1],[.15,.3,1.32]];
 lv.forEach(([r,h,y],i)=>g.add(mesh(geo('nlCone'+i,()=>new THREE.ConeGeometry(r,h,9)),gr[i%3],0,y,0)));
 const bc=['#e5484d','#f2c94c','#3f8fe0','#e5484d','#ffffff','#b56be0'], r=seeded(7);
 for(let i=0;i<16;i++){ const L=lv[Math.floor(r()*3)], a=r()*6.283, f=r()*.75, yy=L[2]-L[1]/2+L[1]*f*.8, rr=L[0]*(1-f*.8)*.98; g.add(mesh(SP(.032,10,8),M(bc[i%bc.length],{metalness:.35,roughness:.3}),Math.cos(a)*rr,yy,Math.sin(a)*rr,false)); }
 const lm=['#fff2a8','#ffb3b3','#b3e0ff'].map(c=>M(c,{emissive:c,emissiveIntensity:1.4,roughness:.3}));
 for(let i=0;i<28;i++){ const t=i/28, y=.36+t*1.04, a=t*6.283*3.2; let rad=.42; for(const L of lv) if(y>=L[2]-L[1]/2&&y<=L[2]+L[1]/2) rad=L[0]*(1-(y-(L[2]-L[1]/2))/L[1]); g.add(mesh(SP(.016,6,5),lm[i%3],Math.cos(a)*(rad+.01),y,Math.sin(a)*(rad+.01),false)); }
 const st=mesh(geo('nlStar',()=>new THREE.OctahedronGeometry(.075,0)),M('#ffd23f',{emissive:'#ffb000',emissiveIntensity:.9,metalness:.3,roughness:.3}),0,1.53,0,false); st.scale.set(1,1.25,.45); g.add(st);
 for(const [x,z,w,h,c,rb] of [[.28,.22,.18,.14,'#e5484d','#f2c94c'],[-.25,.26,.16,.18,'#3f8fe0','#ffffff'],[.05,.34,.14,.1,'#2fbf71','#e5484d']]){ g.add(mesh(BX(w,h,w),M(c,{roughness:.6}),x,h/2,z)); g.add(mesh(BX(w+.004,h+.004,.03),M(rb),x,h/2,z,false)); g.add(mesh(BX(.03,h+.004,w+.004),M(rb),x,h/2,z,false)); } }

// ---------- le calendrier de l'Avent ----------
const NOEL_R=[null,
 {co:120},{en:10},{ing:[['lait',3],['oeuf',3]]},{co:180},{co:150,en:5},{it:'noelCour'},
 {en:15},{co:220},{ing:[['ble',4],['fraise',3]]},{co:260},{en:20},{it:'noelGuirl'},
 {co:300},{ing:[['fromage',3],['viande',3]]},{co:320,en:10},{en:25},{co:360},{it:'noelRug'},
 {co:400},{it:'noelChaus'},{co:450,en:15},{ing:[['poisson',3],['poulet',3],['riz',3]]},{co:550},{it:'noelTree',co:800}];
const noelCo=b=>Math.round(b*(1+.2*((state.level||1)-1))/10)*10;
const noelTodo=()=>{ if(!noelOn()) return 0; const S2=noelS(), D=noelDay(); let n=0; for(let d=1;d<=D;d++) if(!S2.got[d]) n++; return n; };
function noelOpen(d){ const S2=noelS(); d=+d; if(!noelOn()||!(d>=1&&d<=noelDay())||S2.got[d]) return; S2.got[d]=1; const R=NOEL_R[d], its=[];
 if(R.co){ const c=noelCo(R.co); earn(c); dailyAdd('earned',c); its.push({coin:1,n:'+'+fmt(c)+' pièces'}); }
 if(R.en){ try{ energyTick(); state.en.v=Math.min(EN_MAX,state.en.v+R.en); }catch(e){} its.push({en:1,n:'+'+R.en+' énergie'}); }
 if(R.ing) for(const [k,q] of R.ing){ state.inv[k]=(state.inv[k]||0)+q; its.push(rwIng(k,q)); }
 if(R.it){ S2.items[R.it]=1; if(R.it==='noelTree'){ state.store=state.store||{}; state.store.noelTree=(state.store.noelTree||0)+1; } const I=NOEL_IT[R.it]; its.push({img:I.img(),n:I.n+' (déco de Noël)',r:4}); }
 try{ stAdd('noel'); }catch(e){} save(); renderPanel(); noelBtnT=0;
 rewardShow({title:d===24?'La grande case du 24 !':'Case du '+(d===1?'1er':d)+' décembre',sub:R.it?'Une déco de Noël t’attend : '+NOEL_IT[R.it].w+'.':(d<24?'Reviens demain pour la case suivante !':'Joyeux Noël !'),items:its}); }
function noelIc(R){ if(R.it){ const im=NOEL_IT[R.it].img(); return im?`<img src="${im}" alt="">`:deEmo('🎁'); } if(R.ing) return deEmo(ING[R.ing[0][0]].e); if(R.co) return '<i class="coin sm"></i>'; return deEmo('⚡'); }
function noelPanel(){ const S2=noelS(), D=noelDay(), now=noelNow(), left=noelTodo();
 let h=`<div class="nlHd"><div class="nlTr">${deEmo('🎄')}</div><div class="nlT"><b>Noël chez Odette</b><span>${now.getDate()<=24?'Une case par jour jusqu’au 24 décembre.':'Dernier jour pour ouvrir les cases oubliées.'}${left?' '+left+' à ouvrir !':''}</span></div></div>${toutNoelBtn()}<div class="nlG">`;
 for(let d=1;d<=24;d++){ const got=S2.got[d], can=!got&&d<=D, R=NOEL_R[d];
  h+=`<button class="nlC${got?' got':''}${can?' can':''}${R.it?' big':''}${d===D&&!got?' today':''}" data-a="noelopen" data-v="${d}"${can?'':' disabled'} aria-label="Case du ${d===1?'1er':d} décembre"><b>${d}</b>${got?`<i>${noelIc(R)}</i>`:can?'<em>Ouvrir</em>':'<u></u>'}</button>`; }
 h+=`</div><div class="nlM"><div><span>${foodThumbs['🪵']?`<img src="${foodThumbs['🪵']}" alt="">`:''}</span><p><b>Bûche de Noël</b>dessert, à mettre au menu</p></div><div><span>${foodThumbs['🧋']?`<img src="${foodThumbs['🧋']}" alt="">`:''}</span><p><b>Chocolat chaud</b>au frigo à boissons</p></div></div>
 <p class="center sub">La carte de fête dure jusqu’au 6 janvier. Les décos de Noël gagnées restent à toi pour toujours.</p>`;
 return {title:'Calendrier de l’Avent',html:h}; }
ICONS.noel='<path d="M12 2.500l3.300 4.500h-1.600l3.400 4.800h-1.900L19 17.500H5l3.800-5.700H6.900l3.400-4.800H8.700z"/><path d="M12 17.500v3.500"/>';
PICON.noel=['noel','#ff9a8a','#e5484d','#a8231f'];
PANELS.noel=noelPanel;
ACT.noelopen=v=>noelOpen(v);
ACT.noelcal=()=>{ closeModal(); setTimeout(()=>openPanel('noel'),220); };
if(NOEL_ON) MORE.push(['noel','Noël','noel','#ff9a8a','#e5484d','#a8231f']);
// icônes dessinées pour le sapin et le flocon
try{ ICO_P.tree='<path d="M12 2.200l3.600 5H14l3.800 5.200h-2.200L19.500 18h-15l3.900-5.600H6.200L10 7.200H8.400z" fill="#2f9e58" stroke="#1d6b3a" stroke-width="1" stroke-linejoin="round"/><rect x="10.800" y="18" width="2.400" height="3.300" rx=".600" fill="#8a5a36"/><circle cx="12" cy="2.700" r="1.600" fill="#f2c94c"/><circle cx="10.100" cy="10.600" r="1" fill="#e5484d"/><circle cx="14.200" cy="14.300" r="1" fill="#f2c94c"/><circle cx="9.300" cy="15.300" r="1" fill="#5ab8ff"/>';
 ICO_P.snow='<g stroke="#5aa9e0" stroke-width="1.800" stroke-linecap="round" fill="none"><path d="M12 2.500v19M3.800 7.300l16.400 9.400M3.800 16.700l16.400-9.400"/><path d="M9.700 4.300L12 6.500l2.300-2.200M9.700 19.700L12 17.500l2.300 2.200M4.500 10.100l2.900.900-.600-3M19.500 13.900l-2.900-.900.600 3M4.500 13.900l2.900-.900-.600 3M19.500 10.100l-2.900.900.600-3"/></g>';
 ICO_OF['🎄']='tree'; ICO_OF['❄']='snow'; icoMemo.clear(); }catch(e){}

// ---------- le bouton rouge, sur le côté ----------
let noelBtnT=0;
function noelBtn(){ let b=document.getElementById('sNoel'); if(!b){ b=document.createElement('button'); b.id='sNoel'; b.setAttribute('aria-label','Calendrier de l’Avent'); b.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS.noel}</svg><b>Noël</b><i class="hide"></i>`; document.body.appendChild(b); b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); openPanel('noel'); }); }
 const n=noelTodo(), i=b.querySelector('i'); if(i._n!==n){ i._n=n; i.textContent=n>9?'9+':n; i.classList.toggle('hide',!n); b.classList.toggle('glow',n>0); }
 b.classList.toggle('hide',mode!=='play'||!state.tuto); }
try{ INC_HUD.push('#sNoel'); }catch(e){}

// ---------- Odette ouvre la saison ----------
function noelIntro(){ const S2=noelS(); S2.intro=noelYear(); let added=false; if(!state.menu.includes('buche')&&state.menu.length<menuSlots()){ state.menu.push('buche'); added=true; }
 queueModal(()=>({title:'Noël chez Odette',html:`<div class="dlg"><div class="dlgA" style="width:64px;height:64px;border-color:${SAGA_WHO.o[1]}">${whoImg('o')}</div><div class="dlgT">${scT('« Noël approche, {{N}} ! On sort les guirlandes, on fait chauffer le chocolat, et chaque matin on ouvre une case du calendrier. Ma mère faisait déjà comme ça, ici même. »')}</div></div>
 <div class="incL"><div><span class="incI nlI">${deEmo('🎄')}</span><p><b>Le calendrier de l’Avent.</b> Une case par jour jusqu’au 24 : pièces, énergie, ingrédients, et cinq décos de Noël introuvables le reste de l’année (le sapin le 24). Le bouton rouge, à gauche.</p></div>
 <div><span class="incI nlI">${foodThumbs['🪵']?`<img src="${foodThumbs['🪵']}" alt="">`:deEmo('🎂')}</span><p><b>La carte de fête.</b> La bûche de Noël${added?' (déjà ajoutée à ton menu)':' (ajoute-la depuis le Menu)'} et le chocolat chaud, jusqu’au 6 janvier.</p></div>
 <div><span class="incI nlI">${deEmo('❄')}</span><p><b>La neige et les bonnets.</b> Le quartier se couvre de blanc, et ton équipe sort le bonnet rouge.</p></div></div>
 <p class="center"><button class="b green" data-a="noelcal">Ouvrir le calendrier</button></p>`})); }

// ---------- la neige ----------
let nlSnow=[], nlSnowTex=null, nlWT=0;
function noelFlakeTex(){ const c=document.createElement('canvas'); c.width=c.height=32; const x=c.getContext('2d'), g=x.createRadialGradient(16,16,0,16,16,16); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.5,'rgba(250,252,255,.95)'); g.addColorStop(.72,'rgba(170,190,215,.55)'); g.addColorStop(1,'rgba(170,190,215,0)'); x.fillStyle=g; x.fillRect(0,0,32,32); return new THREE.CanvasTexture(c); }
const nlOut=(x,z)=>!(x>-.4&&x<S+.4&&z>-.4&&z<S+.4);          // pas de neige dans la salle (on la voit d'en haut, sans toit)
function noelSnowInit(){ const tex=noelFlakeTex();
 for(const [N,size,v] of [[LITE?150:400,4.4,1],[LITE?120:330,2.7,.7]]){ const pos=new Float32Array(N*3), sp=new Float32Array(N);
  const put=i=>{ let x,z,k=0; do{ x=rnd(-14,S+14); z=rnd(-12,S+16); }while(!nlOut(x,z)&&k++<20); pos[i*3]=x; pos[i*3+2]=z; };
  for(let i=0;i<N;i++){ put(i); pos[i*3+1]=rnd(0,7.5); sp[i]=rnd(.45,1.05)*v; }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const P=new THREE.Points(g,new THREE.PointsMaterial({map:tex,color:'#ffffff',size,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:false}));
  P.frustumCulled=false; P.userData={sp,put}; scene.add(P); nlSnow.push(P); } }
// le sol se couvre de blanc, les touffes d'herbe, les buissons et les arbres aussi (on revérifie de temps en temps : le décor peut être reconstruit)
function noelWhiten(){ let ground=null;
 scene.traverse(o=>{ const P=o.geometry&&o.geometry.parameters;
  if(o.isMesh&&!o.isInstancedMesh&&P&&P.width===260&&P.height===260) ground=o;
  else if(o.isInstancedMesh&&o.instanceColor&&!o.userData.nlW&&(o.geometry.type==='IcosahedronGeometry'||(P&&P.radius===.045)||(o.userData.nb||o.count)===(LITE?500:2600))){ o.userData.nlW=1; const a=o.instanceColor.array; for(let i=0;i<a.length;i++) a[i]+=(.96-a[i])*.66; o.instanceColor.needsUpdate=true; } });
 if(ground&&ground.material.map!==nlSnowTex){ const old=ground.material.map;
  if(!nlSnowTex) nlSnowTex=canvasTex(256,256,x=>{ x.fillStyle='#f3f6fa'; x.fillRect(0,0,256,256); const r=seeded(9); for(let i=0;i<240;i++){ const X=r()*256, Y=r()*256, s=6+r()*24; x.fillStyle=['rgba(205,218,236,.4)','rgba(255,255,255,.7)','rgba(188,204,228,.28)'][i%3]; for(const [ox,oy] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){ x.beginPath(); x.ellipse(X+ox,Y+oy,s,s*.6,r()*3,0,6.283); x.fill(); } } },true);
  if(old&&old.repeat) nlSnowTex.repeat.copy(old.repeat); ground.material.map=nlSnowTex; ground.material.needsUpdate=true; } }
function noelSnowFx(dt){ if(!nlSnow.length) noelSnowInit(); const t=performance.now()/1000, k=Math.min(dt,.1);
 for(const S2 of nlSnow){ const P=S2.geometry.attributes.position, A=P.array, U=S2.userData, sp=U.sp;
  for(let i=0;i<sp.length;i++){ A[i*3+1]-=k*sp[i]*.85; A[i*3]+=Math.sin(t*.8+i)*k*.14; if(A[i*3+1]<0||!nlOut(A[i*3],A[i*3+2])){ U.put(i); A[i*3+1]=7.5; } }
  P.needsUpdate=true; } }

// ---------- les bonnets rouges ----------
let nlHatGeo=null, nlHatMat=null;
function noelHatGeo(){ if(nlHatGeo) return nlHatGeo; const col=(g,c)=>{ g=g.toNonIndexed(); const n=g.attributes.position.count, a=new Float32Array(n*3), C=new THREE.Color(c); for(let i=0;i<n;i++){ a[i*3]=C.r; a[i*3+1]=C.g; a[i*3+2]=C.b; } g.setAttribute('color',new THREE.BufferAttribute(a,3)); return g; };
 const cone=new THREE.ConeGeometry(.17,.3,14,1,true); cone.rotateX(-.45); cone.translate(0,.4,-.03);
 const brim=new THREE.TorusGeometry(.17,.045,7,18); brim.rotateX(Math.PI/2-.12); brim.translate(0,.27,0);
 const pom=new THREE.SphereGeometry(.05,9,7); pom.translate(0,.53,-.1);
 nlHatGeo=mergeGeometries([col(cone,'#d42a2a'),col(brim,'#ffffff'),col(pom,'#ffffff')],false); nlHatMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}); return nlHatGeo; }
const NAN_C=['#4a3aa8','#c8323a','#1f8a7a','#d4577a'];      // du 26 décembre au 1er janvier, les bonnets rouges deviennent des chapeaux pointus
function noelWears(a,S){ if(!(NOEL_ON||feteK()==='nouvelan')||!a||(a.s&&a.s.role==='story')||(a.look&&a.look.no)||S.hatK||S.hat||S.who) return false; const id=a.id||(a.s?a.s.id*7:0); return !!a.s||((id*7919)%100)<(a.kidF?55:35); }
// v0.99.48 : le bonnet fait partie du personnage (comme les autres chapeaux), et la coiffure s'arrange dessous. Posé après coup, il
// laissait passer les boucles, les chignons et les mèches.
if(typeof hdSpec==='function'){ const f=hdSpec; hdSpec=function(a){ const S=f(a); if(noelWears(a,S)){ S.hatK=NOEL_ON?'santa':'nan'; if(!NOEL_ON) S.nanC=NAN_C[(a.id||(a.s?a.s.id*7:0))%NAN_C.length]; } return S; }; }
function noelHat(a,o){ if(o&&o.hd) return; if(!NOEL_ON||!o||!a||(a.s&&a.s.role==='story')) return; const h=(o.B&&o.B.head)||o.head; if(!h) return; let S=o.S; if(!S){ try{ S=charSpec(a); }catch(e){ S={}; } }
 if(S.hatK||S.hat||S.who) return; try{ if(typeof hdWho==='function'&&hdWho(a)) return; }catch(e){}
 const id=a.id||(a.s?a.s.id*7:0); if(!a.s&&((id*7919)%100)>=(a.kidF?55:35)) return;
 const m=new THREE.Mesh(noelHatGeo(),nlHatMat); m.castShadow=false; m.userData.nlHat=1; h.add(m); }
{ const _mk=makeCharC; makeCharC=function(a){ const o=_mk(a); try{ noelHat(a,o); }catch(e){} return o; }; }

// ---------- après le 25 : les cases oubliées, données une seule fois à ceux qui avaient commencé le calendrier ----------
const rwOn=()=>{ const e=document.getElementById('rw'); return !!e&&e.className!==''; };      // une récompense est à l'écran (la fenêtre n'existe qu'à la première)
let noelSoldeT=0;
function noelSolde(){ const now=performance.now(); if(now<noelSoldeT) return; noelSoldeT=now+1000;
 if(!state.tuto||tutS||mode!=='play'||ui.panel||modalQ.length||rwOn()||scOn||cine||titleOn||(typeof visit!=='undefined'&&visit.on)) return;
 const S2=noelS(); if(S2.fin===S2.y) return; if(S2.intro!==S2.y&&!Object.keys(S2.got).length) return;
 S2.fin=S2.y; ACT.noelall('solde'); save(); }

// ---------- chaque image ----------
let noelCln=false;
function noelFx(dt){
 if(!HIVER_ON){ if(!noelCln&&state&&state.menu){ noelCln=true; if(state.menu.includes('buche')){ state.menu=state.menu.filter(id=>id!=='buche'); if(!state.menu.length) state.menu=['salade']; } if(state.pdj&&state.pdj.id==='buche') state.pdj=null; } return; }
 const now=performance.now(); if(now>nlWT&&typeof scene!=='undefined'&&scene&&city&&city.ready){ nlWT=now+2500; try{ noelWhiten(); }catch(e){ console.warn(e); } }   // en vraies secondes
 try{ noelSnowFx(dt); }catch(e){}
 if(!NOEL_ON){ noelSolde(); return; }
 noelBtnT-=dt; if(noelBtnT<=0){ noelBtnT=.5; try{ noelBtn(); }catch(e){} }
 if(state.tuto&&!tutS&&mode==='play'&&!ui.panel&&!scOn&&!cine&&!titleOn&&!(typeof visit!=='undefined'&&visit.on)&&(state.served>=5||dayOf().n>=2)&&noelS().intro!==noelYear()) noelIntro(); }   // (un nouveau joueur sert d'abord ses premiers clients)

// ---------- réglages : l'aperçu de Noël ----------
function noelOptHTML(){ let ov=null; try{ ov=localStorage.getItem('bv_noel'); if(ov&&!(new Date(ov+'T12:00:00')>new Date())) ov=null; }catch(e){}
 const real=new Date(), nov=real.getMonth()===10;
 if(ov) return `<h3>Noël</h3><div class="row col"><div class="info"><div class="t">Aperçu de Noël activé</div><div class="sub">Le jeu fait comme si on était le ${noelNow().getDate()===1?'1er':noelNow().getDate()} décembre.</div></div><button class="b" data-a="noelreal">Revenir à la date du jour</button></div>`;
 if(nov) return `<h3>Noël</h3><div class="row col"><div class="info"><div class="t">Noël chez Odette commence le 1er décembre</div><div class="sub">Envie d’y goûter tout de suite ? Le jeu fera comme si on était le 1er décembre (neige, calendrier, bûche).</div></div><button class="b" data-a="noelpre">Fêter Noël en avance</button></div>`;
 return ''; }
ACT.noelpre=()=>{ try{ localStorage.setItem('bv_noel',new Date().getFullYear()+'-12-01'); save(); }catch(e){} location.reload(); };
ACT.noelreal=()=>{ try{ localStorage.removeItem('bv_noel'); save(); }catch(e){} location.reload(); };

// ---------- succès ----------
try{ ACH.push({k:'noel',c:'qrt',i:'🎄',n:'Calendrier de l’Avent',d:'cases du calendrier ouvertes',t:[3,10,18,24],v:()=>aS('noel')}); ACHM.noel=ACH[ACH.length-1]; }catch(e){ console.warn(e); }
