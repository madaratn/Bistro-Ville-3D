/* =========================================================
   LES FÊTES D'HIVER (v0.99.14)
   - la galette des rois, du 2 au 31 janvier : une fève se cache dans les galettes ; qui la trouve devient
     roi du jour (couronne, pourboire) ; douze fèves à collectionner, la vitrine des fèves au bout
   - la Chandeleur, du 1er au 9 février : les crêpes font fureur ; « Fais sauter la crêpe », trois essais par jour,
     la poêle d'or au bout de cinq crêpes réussies
   Aperçu dans les Réglages (le jeu fait comme si on y était), comme pour Noël.
   ========================================================= */
function feteNow(){ const now=new Date(); try{ const o=localStorage.getItem('bv_fete'); if(o){ const d=new Date(o+'T12:00:00'); if(!isNaN(d)&&d>now) return d; } }catch(e){} return now; }
function paquesDate(y){ const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1; return new Date(y,mo-1,da); }   // le dimanche de Pâques (calendrier grégorien)
function feteK(d){ d=d||feteNow(); const m=d.getMonth(), j=d.getDate();
 if((m===11&&j>=26)||(m===0&&j===1)) return 'nouvelan'; if(m===0&&j>=2) return 'galette'; if(m===1&&j<=9) return 'chandeleur'; if(m===1&&j>=10&&j<=16) return 'valentin';
 const dd=Math.round((new Date(d.getFullYear(),m,j)-paquesDate(d.getFullYear()))/864e5); if(dd>=-6&&dd<=1) return 'paques';
 if(m===5&&j>=18&&j<=24) return 'musique'; if(m===6&&j>=10&&j<=16) return 'juillet'; if((m===9&&j>=25)||(m===10&&j===1)) return 'halloween';
 return null; }
const FETE=feteK();
function feteS(){ const s=state.fete||(state.fete={}), d=feteNow(), y=d.getFullYear()-(d.getMonth()===0&&d.getDate()===1?1:0);   // le 1er janvier, c'est encore la fête commencée en décembre
 if(s.y!==y){ s.y=y; s.intro={}; s.rois=0; s.gn=0; s.p2={}; } if(!s.intro) s.intro={}; if(!s.feves) s.feves={}; return s; }   // les fèves et les crêpes réussies restent d'une année à l'autre
const feteGive=k=>{ const n=noelS(); n.items[k]=1; };

// ---------- la galette ----------
{ const G={id:'galette',n:'Galette des rois',e:'🫓',c:'Dessert',ing:['ble','oeuf','lait'],p:30,t:6,u:1,fete:1};
  DISHM.galette=G; STEPS.galette=[['prep',2.5],['stove',3.5]];
  if(FETE==='galette') DISH.push(G); }
Object.assign(FOOD_BUILD,{
 galette:g=>{ const gold=_fm('#d99a45',{roughness:.5}), top=_fm('#e8b25c',{roughness:.45}), dark=_fm('#8f5222',{roughness:.6}), cr=_fm('#f5c842',{roughness:.35,metalness:.25});
  fd(g,CY(.094,.098,.022,28),gold,0,.012,0); fd(g,CY(.088,.088,.004,28),top,0,.024,0);
  for(let i=0;i<8;i++){ const l=fd(g,BX(.17,.003,.004),dark,0,.0265,0); l.rotation.y=i/8*Math.PI; }
  const cz=-.034; fd(g,CY(.04,.04,.024,18),cr,0,.04,cz);
  for(let i=0;i<7;i++){ const a=i/7*6.283, t=fd(g,CY(0,.011,.022,4),cr,Math.cos(a)*.036,.062,cz+Math.sin(a)*.036); t.rotation.y=-a; }
  fd(g,SP(.008,6,5),_fm('#d42a2a',{roughness:.3}),0,.042,cz+.041); } });
const FV_SVG={
 crown:'<path d="M3.5 17.5h17l-1.4-9.3-4.2 3.8L12 5l-2.9 7-4.2-3.8z" fill="#f5c842" stroke="#b8860b" stroke-width="1.2" stroke-linejoin="round"/><rect x="3.5" y="17.5" width="17" height="2.6" rx=".8" fill="#e0a92e" stroke="#b8860b" stroke-width="1.2"/><circle cx="12" cy="14.6" r="1.4" fill="#d42a2a"/>',
 croissant:'<path d="M3 15c1.5-6.5 7-10 12.5-9 2.4.4 4.3 1.7 5.5 3.4-2.5-.9-5.1-.5-7 .9-2.2 1.6-3.2 4.2-3.1 6.7-2.5-.4-5.4-.9-7.9-2z" fill="#e0a046" stroke="#9a5a1e" stroke-width="1.1" stroke-linejoin="round"/><path d="M8.5 8.8l1.7 3.4M12.3 7l.6 3.6" stroke="#9a5a1e" stroke-width="1" stroke-linecap="round"/>',
 tour:'<path d="M12 2.5l1.2 5h-2.4zM10.8 7.5h2.4l1.3 6h-5zM9.5 13.5h5l3 7.5h-3.2c-.4-2.2-1.4-3.6-2.3-3.6s-1.9 1.4-2.3 3.6H6.5z" fill="#8a6a4a" stroke="#5a4028" stroke-width="1" stroke-linejoin="round"/><path d="M9 13.5h6" stroke="#5a4028" stroke-width="1.4"/>',
 chat:'<path d="M5 9.5L5.5 4l4 3.5h5L18.5 4l.5 5.5c.8 1.2 1.2 2.6 1.2 4 0 4-3.6 6.8-8.2 6.8s-8.2-2.8-8.2-6.8c0-1.4.4-2.8 1.2-4z" fill="#f2a24a" stroke="#9a5a1e" stroke-width="1.1" stroke-linejoin="round"/><circle cx="9.3" cy="13" r="1.1" fill="#3a2a20"/><circle cx="14.7" cy="13" r="1.1" fill="#3a2a20"/><path d="M11 15.4h2l-1 1z" fill="#d45a6a"/>',
 baguette:'<path d="M3.5 17.5c-1-1 .2-3 2.8-5.6L12 6.2c2.6-2.6 4.6-3.8 5.6-2.8l2.9 2.9c1 1-.2 3-2.8 5.6L12 17.6c-2.6 2.6-4.6 3.8-5.6 2.8z" fill="#e0a046" stroke="#9a5a1e" stroke-width="1.1"/><path d="M8 13.5l2.5 1M11 10.5l2.5 1M14 7.5l2.5 1" stroke="#9a5a1e" stroke-width="1.2" stroke-linecap="round"/>',
 violon:'<path d="M12 9.5c2.4 0 3.6 1.4 3.2 3-.3 1 .9 1.6.9 3.3 0 2.6-2 4.2-4.1 4.2s-4.1-1.6-4.1-4.2c0-1.7 1.2-2.3.9-3.3-.4-1.6.8-3 3.2-3z" fill="#b5651d" stroke="#6b3a10" stroke-width="1"/><path d="M12 2.5v9M11 3h2" stroke="#3a2a20" stroke-width="1.6" stroke-linecap="round"/><path d="M10.6 14.5c.4-.3.6-.7.6-1.1M13.4 14.5c-.4-.3-.6-.7-.6-1.1" stroke="#3a2a20" stroke-width=".9" fill="none"/>'};
const fvSvg=k=>`<svg class="fvI" viewBox="0 0 24 24" aria-hidden="true">${FV_SVG[k]}</svg>`;
const FEVES=[{k:'couronne',n:'La couronne',e:'👑',v:'crown'},{k:'etoile',n:'L’étoile',e:'⭐'},{k:'croissant',n:'Le croissant',e:'🥐',v:'croissant'},{k:'tour',n:'La tour Eiffel',e:'🗼',v:'tour'},
 {k:'chat',n:'Le chat du quartier',e:'🐈',v:'chat'},{k:'tasse',n:'La tasse de café',e:'☕'},{k:'baguette',n:'La baguette',e:'🥖',v:'baguette'},{k:'fromage',n:'Le fromage',e:'🧀'},
 {k:'fraise',n:'La fraise',e:'🍓'},{k:'lune',n:'La lune',e:'🌙'},{k:'violon',n:'Le violon',e:'🎻',v:'violon'},{k:'odette',n:'Mamie Odette',e:'👵'}];
const feveIc=f=>f.k==='odette'?(foodThumbs['who:o']?`<img src="${foodThumbs['who:o']}" alt="">`:'O'):f.v?fvSvg(f.v):deEmo(f.e);
let glCrGeo=null, glCrMat=null;
function galCrownGeo(){ if(glCrGeo) return glCrGeo; const P=[]; const ring=new THREE.CylinderGeometry(.15,.155,.07,18,1,true); ring.translate(0,.3,0); P.push(ring.toNonIndexed());
 for(let i=0;i<8;i++){ const a=i/8*Math.PI*2, c=new THREE.ConeGeometry(.032,.075,4); c.translate(Math.cos(a)*.15,.37,Math.sin(a)*.15); P.push(c.toNonIndexed()); }
 glCrGeo=mergeGeometries(P,false); glCrMat=new THREE.MeshStandardMaterial({color:'#f2c94c',metalness:.55,roughness:.3,side:THREE.DoubleSide}); return glCrGeo; }
function galCrownTo(o){ const h=o&&((o.B&&o.B.head)||o.head); if(!h||h.children.some(c=>c.userData&&c.userData.glCrown)) return;
 for(const c of h.children) if(c.userData&&c.userData.nlHat) c.visible=false;
 const m=new THREE.Mesh(galCrownGeo(),glCrMat); m.castShadow=false; m.userData.glCrown=1; h.add(m); }
{ const f=makeCharC; makeCharC=function(a){ const o=f(a); try{ if(a&&a.roi) galCrownTo(o); }catch(e){} return o; }; }
function feveFound(c){ const S=feteS(); S.rois=(S.rois||0)+1; stAdd('rois');
 c.roi=1; try{ galCrownTo(aObjs.get(c)); }catch(e){}
 const miss=FEVES.filter(f=>!S.feves[f.k]), F=miss.length?miss[Math.floor(Math.random()*miss.length)]:FEVES[Math.floor(Math.random()*FEVES.length)];
 const tip=20+Math.min(40,state.level*2)+(miss.length?0:20); earn(tip);
 try{ floatAt(c.fx+.5,c.fy,'+'+tip+' 🪙','#ffd23f'); floatAt(c.fx+.5,c.fy-.4,'Vive le roi !','#fff3c4'); }catch(e){}
 try{ sfx('level'); }catch(e){}
 if(miss.length){ S.feves[F.k]=1; const n=FEVES.length-miss.length+1;
  toast(`La fève ! Un client devient roi du jour, et tu gagnes « ${F.n} » (${n}/${FEVES.length}).`);
  if(n===FEVES.length){ feteGive('galVitrine'); setTimeout(()=>toast('Collection complète ! La vitrine des fèves t’attend dans Déco → Murs → Déco murale.'),2600); } }
 else toast('La fève ! Un client devient roi du jour : +'+tip+' pièces.');
 save(); }
{ const f=serve; serve=function(o){ f(o); try{ if(FETE==='galette'&&o&&o.dish==='galette'&&o.c){ const S=feteS(); S.gn=(S.gn||0)+1; if(Math.random()<.2||S.gn>=5){ S.gn=0; feveFound(o.c); } } }catch(e){ console.warn(e); } }; }   // une part sur cinq, et jamais plus de cinq galettes sans fève
// en saison, la galette (en janvier) et les crêpes (à la Chandeleur) partent beaucoup
{ const f=pickDish; pickDish=function(c){ try{ const k=FETE==='galette'?'galette':FETE==='chandeleur'?'crepe':null; if(k&&menuNow().includes(k)&&Math.random()<.3) return k; }catch(e){} return f(c); }; }
function galPanel(){ const S=feteS(), n=FEVES.filter(f=>S.feves[f.k]).length, R=S.rois||0;
 let h=`<div class="nlHd glHd"><div class="nlTr">${fvSvg('crown')}</div><div class="nlT"><b>La galette des rois</b><span>Tout janvier, une fève se cache dans les galettes. Celui qui la trouve devient roi du jour !</span></div></div><div class="glG">`;
 for(const f of FEVES){ const got=S.feves[f.k]; h+=`<div class="glF${got?' got':''}"><span>${got?feveIc(f):'?'}</span><b>${got?f.n:'À trouver'}</b></div>`; }
 h+=`</div><p class="center"><b>${n} / ${FEVES.length} fèves</b> · ${R} roi${R>1?'s':''} couronné${R>1?'s':''} cette année</p><p class="sub center">${n<FEVES.length?'La collection complète t’offre la vitrine des fèves, une déco murale introuvable autrement.':'Collection complète ! La vitrine des fèves est dans Déco → Murs → Déco murale.'}</p>`;
 if(FETE==='galette'&&!state.menu.includes('galette')) h+=`<p class="center"><button class="b green" data-a="galAdd">Mettre la galette au menu</button></p>`;
 return {title:'La galette des rois',html:h}; }
ACT.feteAdd=id=>{ if(!DISHM[id]||state.menu.includes(id)) return; if(state.menu.length>=menuSlots()){ toast('Ton menu est plein : retire un plat depuis le Menu, puis reviens.'); return; } state.menu.push(id); sfx('coin'); toast(id==='galette'?'La galette des rois est au menu.':'Les crêpes sont au menu.'); save(); try{ renderPanel(); }catch(e){} };
ACT.galAdd=()=>ACT.feteAdd('galette');

// ---------- la Chandeleur ----------
const CF={x:.1,dir:1,zone:[.42,.6],raf:0,t:0,msg:'',flip:0};
function cfLeft(){ const S=feteS(), d=new Date().toDateString(); return S.cfDay===d?Math.max(0,3-(S.cfN||0)):3; }
function cfZone(){ const w=Math.max(.12,.2-(feteS().flips||0)*.006), a=.12+Math.random()*(.76-w); CF.zone=[a,a+w]; }
function cfTick(ts){ CF.raf=0; if(ui.panel!=='chandeleur') return; const dt=CF.t?Math.min(.05,(ts-CF.t)/1000):0; CF.t=ts;
 CF.x+=CF.dir*dt*.95; if(CF.x>1){ CF.x=1; CF.dir=-1; } else if(CF.x<0){ CF.x=0; CF.dir=1; }
 const c=document.getElementById('cfC'); if(c) c.style.left=(CF.x*100)+'%';
 CF.raf=requestAnimationFrame(cfTick); }
function chandPanel(){ const S=feteS(), left=cfLeft(), F=S.flips||0;
 if(!CF.raf){ CF.t=0; CF.raf=requestAnimationFrame(cfTick); }
 const crepe='<i class="cfCrepe"></i>';
 const h=`<div class="nlHd fcHd"><div class="nlTr">${deEmo('🥞')}</div><div class="nlT"><b>La Chandeleur</b><span>Jusqu’au 9 février, les crêpes font fureur au bistrot.</span></div></div>
 <div class="cfBox"><div class="cfPan"><div class="cfCr${CF.flip?' up':''}${CF.flip<0?' miss':''}" id="cfCr">${crepe}</div><div class="cfP"></div></div>
 <div class="cfBar"><i class="cfZ" style="left:${CF.zone[0]*100}%;width:${(CF.zone[1]-CF.zone[0])*100}%"></i><b class="cfC" id="cfC" style="left:${CF.x*100}%"></b></div>
 <p class="center cfMsg">${CF.msg||'Touche « Fais sauter ! » quand le curseur passe dans la zone dorée.'}</p>
 <p class="center"><button class="b green" data-a="cfFlip"${left?'':' disabled'}>${left?`Fais sauter ! (${left} essai${left>1?'s':''})`:'Reviens demain pour trois nouveaux essais'}</button></p></div>
 <p class="sub center">La tradition : on fait sauter sa crêpe une pièce dans la main gauche, pour être riche toute l’année. Crêpes réussies : ${F}${F<5?` · encore ${5-F} pour la poêle d’or`:' · la poêle d’or est à toi'}.</p>${state.menu.includes('crepe')?'':'<p class="center"><button class="b" data-a="feteAdd" data-v="crepe">Mettre les crêpes au menu</button></p>'}`;
 return {title:'La Chandeleur',html:h}; }
ACT.cfFlip=()=>{ const left=cfLeft(); if(!left) return; const S=feteS(), d=new Date().toDateString(); if(S.cfDay!==d){ S.cfDay=d; S.cfN=0; } S.cfN++;
 const ok=CF.x>=CF.zone[0]&&CF.x<=CF.zone[1];
 if(ok){ S.flips=(S.flips||0)+1; stAdd('crepes'); const n=15+Math.min(45,state.level*3); earn(n); try{ sfx('coin'); }catch(e){} CF.flip=1;
  CF.msg=`Retournée du premier coup ! +${n} pièces.`;
  if(S.flips===5){ feteGive('crepePoele'); CF.msg+=' Et voici la poêle d’or (Déco → Murs → Déco murale) !'; } }
 else { CF.flip=-1; CF.msg='Oups, elle est retombée à côté ! '+(S.cfN<3?'Encore un essai ?':'Tu retenteras demain.'); try{ sfx('pop'); }catch(e){} }
 cfZone(); save(); try{ renderPanel(); }catch(e){} setTimeout(()=>{ CF.flip=0; },700); };
PANELS.galette=galPanel; PANELS.chandeleur=chandPanel;
PICON.galette=['crown','#ffe08a','#f2b33d','#b9772e']; PICON.chandeleur=['crown','#ffd2a8','#f08a3d','#b9582e'];
ICONS.crown='<path d="M4 18h16l-1.5-9-4.2 3.6L12 6l-2.3 6.6L5.5 9z"/><path d="M5 21h14"/>';

// ---------- les décos des fêtes (à toi pour toujours) ----------
Object.assign(WALL3D,{
 galVitrine(g){ const wd=M('#7a4a2c',{roughness:.6}), bk=M('#f3e6cf',{roughness:.9});
  W3(g,BX(.56,.52,.03),bk,0,.03,.02);
  for(const y of [-.23,-.07,.09,.27]) W3(g,BX(.62,.025,.09),wd,0,y,.06);
  for(const x of [-.3,.3]) W3(g,BX(.03,.53,.1),wd,x,.03,.06);
  const cols=['#f2c94c','#e5484d','#5ab8ff','#6be08a','#ffffff','#c9a6ff','#ff9a3d','#8a5730','#ffd0e0','#3d9a5a','#d4a017','#7b5cf0'];
  for(let r=0;r<3;r++) for(let i=0;i<4;i++){ const k=r*4+i, x=-.2+i*.133, y=-.215+r*.16+.03, mm=M(cols[k],{roughness:.3}); W3(g,CY(.02,.025,.045,10),mm,x,y,.07); W3(g,SP(.016,8,6),mm,x,y+.034,.07); }
  W3(g,SP(.03,10,8),mt('#e8c25a',.25),0,.31,.06); return g; },
 crepePoele(g){ const gd=mt('#e8c25a',.25), crp=M('#f0c27a',{roughness:.7}), brn=M('#b8742a',{roughness:.75});
  const p=W3(g,CY(.15,.12,.035,24),gd,0,.04,.05); p.rotation.x=Math.PI/2;
  const q=W3(g,CY(.115,.115,.008,24),crp,0,.04,.072); q.rotation.x=Math.PI/2;
  for(const [x,y] of [[-.04,.07],[.05,.0],[-.01,-.02],[.03,.09]]){ const s=W3(g,CY(.012,.012,.004,8),brn,x,y,.078); s.rotation.x=Math.PI/2; }
  W3(g,BX(.05,.24,.03),M('#3a2a20',{roughness:.6}),0,-.25,.05);
  W3(g,SP(.022,8,6),gd,0,.22,.03); return g; } });
WOBJ.galVitrine={n:'Vitrine des fèves',p:0,noel:1,fete:'Fête des rois'}; WOBJ.crepePoele={n:'La poêle d’or',p:0,noel:1,fete:'Chandeleur'};

// ---------- Odette ouvre la fête, le bouton, le ménage ----------
function feteIntro(k){ const S=feteS(); S.intro[k]=1; let added=false; const id=k==='galette'?'galette':'crepe';
 if(!state.menu.includes(id)&&state.menu.length<menuSlots()&&DISHM[id]&&(DISHM[id].u||1)<=state.level){ state.menu.push(id); added=true; }
 const pic=e=>foodThumbs[e]?`<img src="${foodThumbs[e]}" alt="">`:deEmo(e);
 const body=k==='galette'
  ?`« En janvier, on tire les rois, {{N}} ! Une fève se cache dans la galette : celui qui la trouve porte la couronne. Ma grand-mère glissait des fèves en porcelaine, je les ai toutes gardées… enfin, presque. »`
  :`« Le 2 février, c’est la Chandeleur : des crêpes pour tout le monde ! Et chez nous, on les fait sauter une pièce dans la main gauche. Ça porte chance, il paraît. »`;
 const rows=k==='galette'
  ?`<div><span class="incI nlI">${pic('🫓')}</span><p><b>La galette des rois.</b> Au menu${added?' (déjà ajoutée)':' (ajoute-la depuis le Menu)'} jusqu’au 31 janvier. Les clients en raffolent.</p></div>
    <div><span class="incI nlI">${fvSvg('crown')}</span><p><b>La fève.</b> Environ une part sur cinq la cache : le client devient roi du jour, couronne sur la tête, et te laisse un beau pourboire.</p></div>
    <div><span class="incI nlI">${fvSvg('croissant')}</span><p><b>La collection.</b> Douze fèves à trouver. Toutes réunies, elles t’offrent la vitrine des fèves. Le bouton doré, à gauche.</p></div>`
  :`<div><span class="incI nlI">${pic('🥞')}</span><p><b>Les crêpes font fureur.</b> ${added?'Elles sont au menu, ':'Mets-les au menu : '}les clients en commandent bien plus jusqu’au 9 février.</p></div>
    <div><span class="incI nlI">${deEmo('🍳')}</span><p><b>Fais sauter la crêpe.</b> Trois essais par jour : retourne-la au bon moment pour gagner des pièces.</p></div>
    <div><span class="incI nlI">${deEmo('🏆')}</span><p><b>La poêle d’or.</b> Cinq crêpes réussies, et elle est à toi, en déco murale.</p></div>`;
 queueModal(()=>({title:k==='galette'?'La galette des rois':'La Chandeleur',html:`<div class="dlg"><div class="dlgA" style="width:64px;height:64px;border-color:${SAGA_WHO.o[1]}">${whoImg('o')}</div><div class="dlgT">${scT(body)}</div></div><div class="incL">${rows}</div><p class="center"><button class="b green" data-a="feteOpen">${k==='galette'?'Voir les fèves':'Faire sauter une crêpe'}</button></p>`})); }
ACT.feteOpen=()=>{ closeModal(); setTimeout(()=>{ if(FETE) openPanel(FETE); },220); };
function feteBtn(){ let b=document.getElementById('sFete'); if(!b){ b=document.createElement('button'); b.id='sFete'; document.body.appendChild(b); b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); if(FETE) openPanel(FETE); }); }
 if(b._k!==FETE){ b._k=FETE; b.className=FETE||''; b.setAttribute('aria-label',FETE==='galette'?'La galette des rois':'La Chandeleur'); b.innerHTML=`<span>${FETE==='galette'?fvSvg('crown'):deEmo('🥞')}</span><b>${FETE==='galette'?'Rois':'Crêpes'}</b>`; }
 b.classList.toggle('glow',FETE==='chandeleur'&&cfLeft()>0);
 b.classList.toggle('hide',!FETE||mode!=='play'||!state.tuto); }
try{ INC_HUD.push('#sFete'); }catch(e){}
let feteCln=false;
setInterval(()=>{ try{
 if(!state||!state.menu) return;
 if(FETE!=='galette'&&!feteCln){ feteCln=true; if(state.menu.includes('galette')){ state.menu=state.menu.filter(id=>id!=='galette'); if(!state.menu.length) state.menu=['salade']; } if(state.pdj&&state.pdj.id==='galette') state.pdj=null; }
 if(!FETE) return;
 feteBtn();
 const S=feteS();
 if(!S.intro[FETE]&&FETE===feteK()&&!rwOn()&&state.tuto&&!tutS&&mode==='play'&&!ui.panel&&!modalQ.length&&!scOn&&!cine&&!titleOn&&!(typeof visit!=='undefined'&&visit.on)&&(state.served>=5||dayOf().n>=2)) feteIntro(FETE);
}catch(e){ console.warn(e); } },500);
const FETE_N={galette:'de la galette des rois',chandeleur:'de la Chandeleur',valentin:'de la Saint-Valentin',paques:'de Pâques',musique:'de la fête de la musique',juillet:'du 14 juillet',halloween:'d’Halloween',nouvelan:'du Nouvel An'};
function feteOptHTML(){ let ov=null; try{ ov=localStorage.getItem('bv_fete'); if(ov&&!(new Date(ov+'T12:00:00')>new Date())) ov=null; }catch(e){}
 if(ov) return `<h3>Fêtes de l’année</h3><div class="row col"><div class="info"><div class="t">Aperçu ${FETE_N[FETE]||'de la fête'} activé</div><div class="sub">Le jeu fait comme si on était le ${feteNow().toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}.</div></div><button class="b" data-a="fetereal">Revenir à la date du jour</button></div>`;
 if(FETE) return '';
 const B=(k,l)=>`<button class="b sm" data-a="fetepre" data-v="${k}">${l}</button>`;
 return `<h3>Fêtes de l’année</h3><div class="row col"><div class="info"><div class="t">La galette, la Chandeleur, la Saint-Valentin, Pâques, la fête de la musique, le 14 juillet, Halloween et le Nouvel An</div><div class="sub">Envie d’y goûter tout de suite ? Le jeu fera comme si on y était.</div></div><div class="avB f2Pre">${B('galette','Galette')}${B('chandeleur','Chandeleur')}${B('valentin','Saint-Valentin')}${B('paques','Pâques')}${B('musique','Musique')}${B('juillet','14 juillet')}${B('halloween','Halloween')}${B('nouvelan','Nouvel An')}</div></div>`; }
ACT.fetepre=v=>{ const now=new Date(), y=now.getFullYear(); const at=Y=>v==='galette'?new Date(Y,0,10):v==='chandeleur'?new Date(Y,1,2):v==='valentin'?new Date(Y,1,14):v==='paques'?paquesDate(Y):v==='musique'?new Date(Y,5,21):v==='juillet'?new Date(Y,6,14):v==='halloween'?new Date(Y,9,31):v==='nouvelan'?new Date(Y,11,31):null;
 let d=at(y); if(!d) return; if(d<=now) d=at(y+1); const p=n=>String(n).padStart(2,'0'); try{ localStorage.setItem('bv_fete',d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())); save(); }catch(e){} location.reload(); };
ACT.fetereal=()=>{ try{ localStorage.removeItem('bv_fete'); save(); }catch(e){} location.reload(); };
try{ ACH.push({k:'rois',c:'qrt',i:'👑',n:'Vive le roi !',d:'clients couronnés par la fève',t:[1,5,12,25],v:()=>aS('rois')}); ACHM.rois=ACH[ACH.length-1];
     ACH.push({k:'crepes',c:'qrt',i:'🥞',n:'Crêpes qui sautent',d:'crêpes retournées à la Chandeleur',t:[1,5,10,20],v:()=>aS('crepes')}); ACHM.crepes=ACH[ACH.length-1]; }catch(e){ console.warn(e); }
