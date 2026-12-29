/* =========================================================
   LES FÊTES DE L'ANNÉE (v0.99.23)
   Après Noël, la galette et la Chandeleur : la Saint-Valentin, Pâques, la fête de la musique, le 14 juillet,
   Halloween et le Nouvel An (v0.99.68, du 26 décembre au 1er janvier). Chaque fête a son plat, sa petite chasse (des bulles à attraper pendant le service)
   et une déco murale à gagner, à toi pour toujours. Les dates sont dans feteK (fetes.js).
   ========================================================= */
const F2_SVG={
 heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6s-7.4-4.5-9.3-9C1.4 8.4 3.4 5 6.8 5c2 0 3.5 1.1 4.4 2.6h1.6C13.7 6.1 15.2 5 17.2 5c3.4 0 5.4 3.4 4.1 6.6-1.9 4.5-9.3 9-9.3 9z" fill="#e5487a"/><path d="M7 8.2c-1 .3-1.7 1.2-1.8 2.3" stroke="#ffd0dc" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>',
 egg:'<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="13" rx="7" ry="8.8" fill="#8a4a24"/><path d="M5.4 11.4c2.1 1.4 4.2-1 6.6 0s4.5-1.4 6.6 0" stroke="#f2c94c" stroke-width="1.7" fill="none"/><path d="M5.3 15c2.1 1.3 4.3-1 6.7 0s4.6-1.3 6.7 0" stroke="#e5484d" stroke-width="1.5" fill="none"/></svg>',
 note:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.6l10-2.1v12" stroke="#2a8fb0" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="17.6" r="3" fill="#2a8fb0"/><circle cx="16.5" cy="15.5" r="3" fill="#2a8fb0"/></svg>',
 star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 6 6.4.6-4.9 4.2 1.5 6.3L12 16.2l-5.6 3.4 1.5-6.3L3 9.1l6.4-.6z" fill="#2f5fb8"/><circle cx="12" cy="11.6" r="2.6" fill="#fff"/><circle cx="12" cy="11.6" r="1.3" fill="#e5484d"/></svg>',
 candy:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.6 8.6l4 3.4-4 3.4zM21.4 8.6l-4 3.4 4 3.4z" fill="#ff9a3d"/><circle cx="12" cy="12" r="5.4" fill="#ff9a3d"/><path d="M9 9.4l6 5.2" stroke="#fff3dc" stroke-width="1.7" stroke-linecap="round"/><path d="M8.2 12.6l3.4 3" stroke="#fff3dc" stroke-width="1.4" stroke-linecap="round"/></svg>',
 voeu:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3l2 6.200 6.200 2-6.200 2-2 6.200-2-6.200-6.200-2 6.200-2z" fill="#f2b33d" stroke="#b9772e" stroke-width="1.100" stroke-linejoin="round"/><path d="M19 2.500l.900 2.600 2.600.900-2.600.900-.900 2.600-.900-2.600-2.600-.900 2.600-.900z" fill="#7b5cf0"/><path d="M18.500 16l.800 2.200 2.200.800-2.200.800-.800 2.200-.800-2.200-2.200-.800 2.200-.800z" fill="#e5487a"/></svg>' };
const FT2={
 valentin:{n:'La Saint-Valentin',lbl:'Cœurs',ic:'heart',col:'#e5487a',when:'Du 10 au 16 février',dish:'coeur',goal:14,deco:'valCoeurs',decoN:'La guirlande de cœurs',
  say:'« La Saint-Valentin, {{N}} ! Ce bistrot a vu passer plus de demandes en mariage que la mairie. Cette semaine, on met une bougie sur chaque table pour deux. »',
  dishT:'Le cœur coulant.',dishS:'Au menu jusqu’au 16 février. Le dessert des amoureux, à partager ou pas.',
  howT:'Les cœurs.',how:'Un cœur s’envole parfois au-dessus d’une table : touche-le, et les amoureux laissent un pourboire de plus.',
  decoT:'La guirlande de cœurs.',decoS:'Quatorze cœurs attrapés, et elle est à toi, en déco murale.',goalT:'Cœurs attrapés',addT:'Le cœur coulant est au menu.',btn:'Voir les cœurs'},
 paques:{n:'Pâques',lbl:'Œufs',ic:'egg',col:'#b0702a',when:'La semaine de Pâques',dish:'nid',goal:20,deco:'paqPanier',decoN:'Le panier d’œufs',
  say:'« Pâques, {{N}} ! Quand j’étais petite, ma mère cachait des œufs en chocolat dans toute la salle, jusque dans les pots de fleurs. On en retrouvait encore en juin. »',
  dishT:'Le nid de Pâques.',dishS:'Au menu jusqu’au lundi de Pâques. Du chocolat, et trois petits œufs dedans.',
  howT:'La chasse aux œufs.',how:'Des œufs en chocolat se cachent dans la salle : touche-les avant qu’un client ne les trouve.',
  decoT:'Le panier d’œufs.',decoS:'Vingt œufs trouvés, et il est à toi, en déco murale.',goalT:'Œufs trouvés',addT:'Le nid de Pâques est au menu.',btn:'Voir les œufs'},
 musique:{n:'La fête de la musique',lbl:'Notes',ic:'note',col:'#2a8fb0',when:'Du 18 au 24 juin',dish:'hotdog',goal:21,deco:'musAffiche',decoN:'L’affiche de la fête',
  say:'« Le 21 juin, toute la rue joue de quelque chose, {{N}}. Même Albert sort son harmonica. Il ne connaît qu’un air, mais il le joue avec beaucoup de conviction. »',
  dishT:'Le hot-dog de la fête.',dishS:'Au menu jusqu’au 24 juin. Il se mange debout, entre deux chansons.',
  howT:'Les notes.',how:'Des notes s’envolent des tables : attrape-les, et les clients chantent en laissant un pourboire.',
  decoT:'L’affiche de la fête.',decoS:'Vingt et une notes, comme le 21 juin, et elle est à toi, en déco murale.',goalT:'Notes attrapées',addT:'Le hot-dog de la fête est au menu.',btn:'Voir les notes'},
 juillet:{n:'Le 14 juillet',lbl:'Feux',est:'sont',ic:'star',col:'#2f5fb8',when:'Du 10 au 16 juillet',dish:'tricolore',goal:14,deco:'julFanions',decoN:'Les fanions tricolores',
  say:'« Le 14 juillet, on sort les tables dans la rue et on regarde le feu d’artifice depuis la terrasse, {{N}}. Le Capitaine dit qu’on le voit mieux d’un bateau. Il le dit tous les ans. »',
  dishT:'La coupe tricolore.',dishS:'Au menu jusqu’au 16 juillet. Myrtille, vanille, fraise : la seule glace qui se mange au garde-à-vous.',
  howT:'Les étincelles.',how:'Le soir, le feu d’artifice éclaire le quartier, et des étincelles tombent sur les tables : attrape-les !',
  decoT:'Les fanions tricolores.',decoS:'Quatorze étincelles, et ils sont à toi, en déco murale.',goalT:'Étincelles attrapées',addT:'La coupe tricolore est au menu.',btn:'Voir les étincelles'},
 halloween:{n:'Halloween',lbl:'Bonbons',ic:'candy',col:'#e0702a',when:'Du 25 octobre au 1er novembre',dish:'potiron',goal:31,deco:'halCitrouille',decoN:'La citrouille sculptée',
  say:'« Halloween, {{N}} ! Les enfants du quartier passent en costume, et Zoé a promis de leur faire peur. Elle s’est déguisée en Belmont. Ça marche très bien. »',
  dishT:'La soupe de potiron.',dishS:'Au menu jusqu’au 1er novembre. Servie dans sa citrouille, bien chaude.',
  howT:'Des bonbons ou un sort !',how:'Des petits monstres réclament des bonbons aux tables : touche leur bulle pour les servir.',
  decoT:'La citrouille sculptée.',decoS:'Trente et un bonbons, et elle est à toi, en déco murale.',goalT:'Bonbons donnés',addT:'La soupe de potiron est au menu.',btn:'Voir les bonbons'},
 nouvelan:{n:'Le Nouvel An',lbl:'Nouvel An',ic:'voeu',col:'#4a3aa8',when:'Du 26 décembre au 1er janvier',dish:'jacques',goal:12,deco:'nanHorloge',decoN:'L’horloge de minuit',
  say:'« Le Nouvel An, {{N}} ! Ici, à minuit, on tape sur les casseroles et on embrasse tout le monde, même Pinson. Et chacun fait un vœu. Le mien s’est déjà réalisé : le bistrot est ouvert. »',
  dishT:'Le gratin de Saint-Jacques.',dishS:'Au menu jusqu’au 1er janvier. Servi dans sa coquille, bien doré.',
  howT:'Les vœux.',how:'Des vœux s’envolent des tables : attrape-les, et les clients laissent un pourboire de plus. Le soir, le feu d’artifice éclaire le quartier.',
  decoT:'L’horloge de minuit.',decoS:'Douze vœux, comme les douze coups de minuit, et elle est à toi, en déco murale.',goalT:'Vœux attrapés',addT:'Le gratin de Saint-Jacques est au menu.',btn:'Voir les vœux'} };
const f2Svg=k=>F2_SVG[k]||'';

// ---------- les plats de fête ----------
{ const D=[{id:'coeur',n:'Cœur coulant',e:'💝',c:'Dessert',ing:['chocolat','oeuf','beurre'],p:32,t:6,u:1,fete:1},
   {id:'nid',n:'Nid de Pâques',e:'🪺',c:'Dessert',ing:['chocolat','oeuf','lait'],p:30,t:6,u:1,fete:1},
   {id:'hotdog',n:'Hot-dog de la fête',e:'🌭',c:'Plat',ing:['viande','ble','oignon'],p:28,t:5,u:1,fete:1},
   {id:'tricolore',n:'Coupe tricolore',e:'🍧',c:'Dessert',ing:['fraise','lait','miel'],p:26,t:4,u:1,fete:1},
   {id:'potiron',n:'Soupe de potiron',e:'🎃',c:'Entrée',ing:['carotte','oignon','lait'],p:24,t:5,u:1,fete:1},
   {id:'jacques',n:'Gratin de Saint-Jacques',e:'🐚',c:'Entrée',ing:['poisson','lait','beurre'],p:32,t:5,u:1,fete:1}];
  for(const G of D){ DISHM[G.id]=G; STEPS[G.id]=G.id==='tricolore'?[['prep',3]]:[['prep',2.2],['stove',3.2]]; if(FT2[FETE]&&FT2[FETE].dish===G.id) DISH.push(G); } }
Object.assign(FOOD_BUILD,{
 coeur:g=>{ const ch=_fm('#5a2a18',{roughness:.45}), dk=_fm('#3e1a0e',{roughness:.5}), rs=_fm('#d42a4a',{roughness:.35});
  const a=fd(g,CY(.045,.045,.05,22),ch,-.026,.03,0); const b=fd(g,CY(.045,.045,.05,22),ch,.026,.03,0); const c=fd(g,BX(.064,.05,.064),ch,0,.03,.028); c.rotation.y=Math.PI/4;
  fd(g,CY(.03,.03,.004,16),dk,-.022,.057,0); fd(g,CY(.03,.03,.004,16),dk,.022,.057,0);
  for(const [x,z] of [[-.03,-.018],[.028,-.02],[0,.035]]) fd(g,SP(.009,8,6),rs,x,.064,z); },
 nid:g=>{ const br=_fm('#6a3a1c',{roughness:.7}), lt=_fm('#8a5228',{roughness:.7});
  const n=fd(g,TO(.055,.022),br,0,.03,0); n.rotation.x=Math.PI/2; fd(g,CY(.05,.045,.02,20),lt,0,.018,0);
  for(const [x,z,c] of [[-.018,-.01,'#f2c94c'],[.02,-.006,'#e5487a'],[0,.022,'#5ab8ff']]){ const e=fd(g,SP(.017,12,10),_fm(c,{roughness:.3}),x,.046,z); e.scale.set(1,1.3,1); } },
 hotdog:g=>{ const bun=_fm('#d9984a',{roughness:.6}), sa=_fm('#a2452a',{roughness:.45}), mu=_fm('#f2c230',{roughness:.4});
  const b=fd(g,CY(.03,.03,.16,16),bun,0,.03,0); b.rotation.z=Math.PI/2; b.scale.set(1,1,.8);
  const s=fd(g,CY(.018,.018,.18,12),sa,0,.052,0); s.rotation.z=Math.PI/2;
  for(let i=0;i<5;i++){ const m=fd(g,SP(.008,6,5),mu,-.06+i*.03,.07,(i%2?.006:-.006)); m.scale.set(1.6,.6,1); } },
 tricolore:g=>{ const gl=_fm('#f4f1ea',{roughness:.2}), bl=_fm('#4a6fd8',{roughness:.5}), wh=_fm('#fbf6e8',{roughness:.5}), rd=_fm('#e04848',{roughness:.5});
  fd(g,CY(.02,.03,.012,16),gl,0,.006,0); fd(g,CY(.008,.008,.03,8),gl,0,.027,0); fd(g,CY(.06,.03,.04,18),gl,0,.062,0);
  fd(g,SP(.026,12,10),bl,-.024,.09,.006); fd(g,SP(.026,12,10),wh,.024,.09,.006); fd(g,SP(.026,12,10),rd,0,.104,-.02);
  fd(g,BX(.003,.05,.003),_fm('#8a5a2a'),.012,.135,-.012); const f=fd(g,BX(.03,.018,.002),bl,.027,.152,-.012); f.material=bl; },
 potiron:g=>{ const or=_fm('#e8822a',{roughness:.55}), so=_fm('#f0a23a',{roughness:.4}), st=_fm('#5a6a2a',{roughness:.7}), cr=_fm('#fff3dc',{roughness:.3});
  const p=fd(g,SP(.06,18,12),or,0,.045,0); p.scale.set(1,.72,1);
  for(let i=0;i<8;i++){ const a=i/8*6.283, r=fd(g,SP(.014,6,8),or,Math.cos(a)*.054,.045,Math.sin(a)*.054); r.scale.set(.6,2.2,.6); }
  fd(g,CY(.045,.045,.006,20),so,0,.088,0); fd(g,SP(.012,8,6),cr,.012,.092,-.01); fd(g,CY(.006,.008,.024,6),st,-.045,.1,.03); },
 jacques:g=>{ const sh=_fm('#d98a6a',{roughness:.6}), rib=_fm('#b8603f',{roughness:.6}), cr=_fm('#e8b04a',{roughness:.5}), go=_fm('#a8621c',{roughness:.5}), gr=_fm('#3d8a4a',{roughness:.7});
  const c=fd(g,CY(.085,.05,.022,24),sh,0,.014,0); c.scale.set(1,1,.9);
  for(let i=0;i<9;i++){ const a=(i-4)*.3, r=fd(g,SP(.012,8,6),rib,Math.sin(a)*.082,.026,-Math.cos(a)*.074); r.scale.set(.8,.7,1.5); r.rotation.y=-a; }
  fd(g,BX(.05,.018,.022),rib,0,.018,.076);
  fd(g,CY(.066,.066,.012,22),cr,0,.03,-.002).scale.z=.88;
  for(const [x,z] of [[-.026,-.016],[.026,-.018],[0,.024]]){ fd(g,CY(.02,.022,.018,14),cr,x,.042,z); fd(g,CY(.015,.018,.005,14),go,x,.053,z); }
  for(const [x,z] of [[0,-.008],[-.03,.02],[.034,.012],[.004,-.044]]) fd(g,BX(.008,.003,.005),gr,x,.057,z).rotation.y=x*40; } });

// ---------- les décos à gagner ----------
Object.assign(WALL3D,{
 valCoeurs(g){ const rope=M('#c9a27a',{roughness:.8}); W3(g,BX(.7,.012,.012),rope,0,.18,.03);
  const cols=['#e5487a','#ff8fb0','#d42a4a','#ff8fb0','#e5487a'];
  for(let i=0;i<5;i++){ const x=-.28+i*.14, y=.1-Math.abs(i-2)*.02, m=M(cols[i],{roughness:.35});
   W3(g,SP(.035,12,10),m,x-.024,y,.04); W3(g,SP(.035,12,10),m,x+.024,y,.04); const t=W3(g,BX(.06,.06,.05),m,x,y-.03,.04); t.rotation.z=Math.PI/4; W3(g,BX(.004,.06,.004),rope,x,y+.06,.035); }
  return g; },
 paqPanier(g){ const wk=M('#b07a3c',{roughness:.85}), dk=M('#8a5a2a',{roughness:.8});
  W3(g,BX(.3,.03,.12),dk,0,-.12,.06); const bk=W3(g,CY(.16,.12,.14,20),wk,0,-.04,.08); bk.scale.set(1,1,.55);
  const h=W3(g,TO(.13,.012,Math.PI),wk,0,.03,.08); h.rotation.z=0;
  for(const [x,c] of [[-.08,'#f2c94c'],[-.02,'#e5487a'],[.04,'#5ab8ff'],[.1,'#6be08a'],[.01,'#8a4a24']]){ const e=W3(g,SP(.032,12,10),M(c,{roughness:.3}),x,.03+(x===.01?.03:0),.1); e.scale.set(1,1.3,.8); }
  return g; },
 musAffiche(g){ const fr=M('#2a2a30',{roughness:.5}), pa=M('#fbf3e0',{roughness:.9}), bl=M('#2a8fb0',{roughness:.5}), rd=M('#e5484d',{roughness:.5}), ye=M('#f2c94c',{roughness:.5});
  W3(g,BX(.42,.56,.02),fr,0,0,.02); W3(g,BX(.38,.52,.022),pa,0,0,.024);
  W3(g,BX(.3,.09,.024),rd,0,.17,.027); W3(g,SP(.05,12,10),bl,-.07,-.12,.03); W3(g,BX(.016,.2,.012),bl,-.03,-.03,.03); W3(g,SP(.05,12,10),bl,.08,-.08,.03); W3(g,BX(.016,.2,.012),bl,.12,.01,.03); W3(g,BX(.17,.03,.012),bl,.045,.1,.03,-.18);
  W3(g,SP(.025,10,8),ye,-.13,.05,.03); W3(g,SP(.018,10,8),ye,.14,-.18,.03); return g; },
 julFanions(g){ const rope=M('#f4f1ea',{roughness:.8}); W3(g,BX(.74,.01,.01),rope,0,.16,.03);
  const cols=['#2f5fb8','#fbf6e8','#e04848','#2f5fb8','#fbf6e8','#e04848','#2f5fb8'];
  for(let i=0;i<7;i++){ const t=W3(g,CY(.05,.05,.012,3),M(cols[i],{roughness:.6}),-.3+i*.1,.11-Math.abs(i-3)*.012,.035); t.rotation.x=Math.PI/2; }
  return g; },
 halCitrouille(g){ const or=M('#e8822a',{roughness:.55}), st=M('#5a6a2a',{roughness:.7}), wd=M('#7a4a2a',{roughness:.7}), gl=M('#ffd27a',{emissive:'#ff9a2e',emissiveIntensity:1.2});
  W3(g,BX(.34,.025,.16),wd,0,-.14,.08); const p=W3(g,SP(.12,20,14),or,0,-.04,.1); p.scale.set(1.15,.85,.9);
  for(let i=0;i<8;i++){ const a=i/8*6.283, r=W3(g,SP(.03,8,10),or,Math.cos(a)*.12,-.04,.1+Math.sin(a)*.09); r.scale.set(.7,2.6,.7); }
  W3(g,CY(.012,.018,.06,8),st,0,.07,.1);
  for(const x of [-.045,.045]){ const e=W3(g,CY(.022,.022,.01,3),gl,x,-.01,.185); e.rotation.x=Math.PI/2; }
  const m=W3(g,BX(.11,.022,.01),gl,0,-.075,.188); m.rotation.z=0; return g; },
 nanHorloge(g){ const gd=mt('#e8c25a',.25), nv=M('#2a2a5a',{roughness:.5}), iv=M('#fbf3e0',{roughness:.7}), st=M('#ffe9a0',{emissive:'#ffc94a',emissiveIntensity:.9,roughness:.3});
  const d=(r,h,m,z)=>{ const c=W3(g,CY(r,r,h,32),m,0,.03,z); c.rotation.x=Math.PI/2; return c; };
  d(.25,.05,gd,.03); d(.225,.056,nv,.032); d(.165,.06,iv,.034);
  for(let i=0;i<12;i++){ const a=i/12*6.283; W3(g,SP(i%3?.011:.018,8,6),st,Math.sin(a)*.195,.03+Math.cos(a)*.195,.064); }
  W3(g,BX(.02,.1,.01),nv,-.004,.075,.07,.04); W3(g,BX(.013,.14,.01),nv,.004,.095,.076,-.04); W3(g,SP(.018,10,8),gd,0,.03,.078);   // minuit tapant
  W3(g,SP(.03,10,8),gd,0,.3,.05); for(const s of [-1,1]) W3(g,SP(.02,8,6),gd,s*.055,.285,.05);
  return g; } });
WOBJ.valCoeurs={n:'Guirlande de cœurs',p:0,noel:1,fete:'Saint-Valentin'}; WOBJ.paqPanier={n:'Panier d’œufs',p:0,noel:1,fete:'Pâques'};
WOBJ.musAffiche={n:'Affiche de la fête de la musique',p:0,noel:1,fete:'Fête de la musique'}; WOBJ.julFanions={n:'Fanions tricolores',p:0,noel:1,fete:'14 juillet'};
WOBJ.halCitrouille={n:'Citrouille sculptée',p:0,noel:1,fete:'Halloween'}; WOBJ.nanHorloge={n:'Horloge de minuit',p:0,noel:1,fete:'Nouvel An'};

// ---------- la chasse : des bulles à attraper pendant le service ----------
const F2={b:[],t:12,fw:4};
const ft2P=k=>{ const S=feteS(); S.p2=S.p2||{}; return S.p2[k]||0; };
const ft2Live=()=>mode==='play'&&!ui.panel&&!scOn&&!(typeof cine!=='undefined'&&cine)&&!(typeof titleOn!=='undefined'&&titleOn)&&!!state.tuto&&!(typeof visit!=='undefined'&&visit.on)&&!document.body.classList.contains('watch');
function ft2Spawn(){ const F=FT2[FETE]; if(!F) return;
 if(FETE==='paques'){ let L=[]; try{ L=mepCells(()=>true); }catch(e){} if(!L.length) return; const [x,y]=pick(L); F2.b.push({id:uid++,x:x+.5,y:.42,z:y+.5,gx:x,gy:y,t0:performance.now(),life:16000}); return; }
 if(FETE==='juillet'){ const h=gameHour(); if(h<19&&h>6) return; }
 const L=custs.filter(c=>c.sitting&&c.seat&&!F2.b.some(b=>b.c===c)); if(!L.length) return; const c=pick(L);
 F2.b.push({id:uid++,c,t0:performance.now(),life:14000}); }
function ft2Catch(b){ const F=FT2[FETE]; if(!F) return; F2.b=F2.b.filter(x=>x!==b);
 const S=feteS(); S.p2=S.p2||{}; S.p2[FETE]=(S.p2[FETE]||0)+1; const n=Math.round(6+(state.level||1)*1.5);
 earn(n); try{ dailyAdd('earned',n); }catch(e){} sfx('coin'); try{ vib(12); }catch(e){}
 const gx=b.c?b.c.fx:b.gx, gy=b.c?b.c.fy:b.gy; try{ floatAt(gx,gy,'+'+n+' 🪙',F.col); }catch(e){}
 if(S.p2[FETE]===F.goal&&!noelHas(F.deco)){ feteGive(F.deco); sfx('level'); setTimeout(()=>{ try{ toast(F.decoN+' '+(F.est||'est')+' à toi ! Déco → Murs → Déco murale.'); }catch(e){} },400); }
 save(); try{ if(ui.panel===FETE) renderPanel(); }catch(e){} }
function ft2Ov(){ const F=FT2[FETE]; if(!F||!F2.b.length) return; const now=performance.now();
 for(const b of F2.b){ let x,y,z; if(b.c){ if(!custs.includes(b.c)||!b.c.sitting){ b.dead=1; continue; } x=b.c.fx+.5; y=1.78; z=b.c.fy+.5; } else { x=b.x; y=b.y; z=b.z; }
  const p=Math.max(0,1-(now-b.t0)/b.life); if(p<=0){ b.dead=1; continue; }
  const e=ovPut('f2'+b.id,x,y,z,'ob',`<div class="bb f2b ${FETE}"><span>${f2Svg(F.ic)}</span></div>`); if(e){ e.style.setProperty('--p',(p*100).toFixed(0)+'%'); e.style.setProperty('--c',F.col); } }
 F2.b=F2.b.filter(b=>!b.dead); }
{ const f=terrOv; terrOv=function(){ f(); try{ ft2Ov(); ft2Fw(); }catch(e){ console.warn(e); } }; }
{ const f=tap; tap=function(sx,sy){ try{ if(FT2[FETE]&&ft2Live()){ for(const b of F2.b){ const x=b.c?b.c.fx+.5:b.x, y=b.c?1.78:b.y, z=b.c?b.c.fy+.5:b.z; if(near(sx,sy,x,y,z,Math.max(34,innerHeight*.05))){ ft2Catch(b); return; } } } }catch(e){ console.warn(e); } return f(sx,sy); }; }
// le 14 juillet et au Nouvel An, le feu d'artifice tire tous les soirs
let f2FwT=0;
function ft2Fw(){ if((FETE!=='juillet'&&FETE!=='nouvelan')||mode!=='play'||typeof lifeFirework!=='function'||typeof life==='undefined'||!life) return; const h=gameHour(); if(h<21.3&&h>5.5) return;
 const now=performance.now(); if(now<f2FwT) return; f2FwT=now+rnd(2600,6500); const L=life;
 try{ lifeFirework(L.c+rnd(-9,9),rnd(5.5,8.5),S+rnd(18,21)); if(Math.random()<.4) setTimeout(()=>{ try{ lifeFirework(L.c+rnd(-9,9),rnd(5.5,8.5),S+rnd(18,21)); }catch(e){} },350); }catch(e){} }
// ---------- le passage à la nouvelle année : un compte à rebours dans la fenêtre, puis le cadeau de minuit (une fois par an, jusqu'au 6 janvier) ----------
function nanMinuit(){ const d=feteNow(); if(d.getMonth()!==11) return ''; const m=Math.max(1,Math.ceil((new Date(d.getFullYear()+1,0,1)-d)/6e4)), j=Math.floor(m/1440), h=Math.floor(m%1440/60);
 return j?`Minuit dans ${j} j ${h} h`:`Minuit dans ${h} h ${m%60} min`; }
function nanCadeau(){ const d=feteNow(), y=d.getFullYear(); if(d.getMonth()!==0||d.getDate()>6||state.nan===y) return;
 if(!ft2Live()||tutS||modalQ.length||rwOn()||!(state.served>=5||dayOf().n>=2)) return;
 state.nan=y; const c=noelCo(600); earn(c); dailyAdd('earned',c); energyTick(); const v0=state.en.v; state.en.v=Math.min(EN_MAX,v0+20); save();
 rewardShow({title:`Bonne année ${y} !`,sub:'Le cadeau de minuit de Mamie Odette',items:[{coin:1,n:'+'+fmt(c)+' pièces'},toutEn(v0)]});
 for(let i=0;i<6;i++) setTimeout(()=>{ try{ lifeFirework(life.c+rnd(-9,9),rnd(5.5,8.5),S+rnd(18,21)); }catch(e){} },i*450); }
setInterval(()=>{ try{ if(!state||!state.menu) return; nanCadeau();
 for(const k in FT2){ const id=FT2[k].dish; if(FETE!==k&&state.menu.includes(id)){ state.menu=state.menu.filter(x=>x!==id); if(!state.menu.length) state.menu=['salade']; if(state.pdj&&state.pdj.id===id) state.pdj=null; } }
 if(!FT2[FETE]||!ft2Live()||!isOpen()||dayOf().night) return;
 F2.t-=1; if(F2.t<=0&&F2.b.length<2){ ft2Spawn(); F2.t=rnd(18,34); }
}catch(e){ console.warn(e); } },1000);

// ---------- le panneau de chaque fête ----------
function ft2Panel(k){ const F=FT2[k], P=ft2P(k), own=noelHas(F.deco), D=DISHM[F.dish], inM=state.menu.includes(F.dish), pc=Math.min(100,Math.round(100*P/F.goal));
 const pic=foodThumbs[D.e]?`<img src="${foodThumbs[D.e]}" alt="">`:f2Svg(F.ic);
 let h=`<div class="f2Hd" style="--fc:${F.col}"><span>${f2Svg(F.ic)}</span><div><b>${F.n}</b><em>${F.when}</em></div></div>
 <p>${F.how}</p>
 <div class="row col"><div class="info"><div class="t">${F.goalT} : ${Math.min(P,F.goal)} / ${F.goal}</div><div class="sub">${own?F.decoN+' '+(F.est||'est')+' à toi. Les suivants rapportent toujours des pièces.':F.decoS}</div></div><div class="f2Bar" style="--fc:${F.col}"><i style="width:${own?100:pc}%"></i></div></div>
 <div class="row"><span class="f2Pic">${pic}</span><div class="info"><div class="t">${F.dishT}</div><div class="sub">${F.dishS}</div></div>${inM?'<span class="b sm green">Au menu</span>':`<button class="b sm" data-a="feteAdd" data-v="${F.dish}">Mettre au menu</button>`}</div>`;
 const mn=k==='nouvelan'?nanMinuit():''; if(mn) h+=`<div class="row"><span class="f2Pic">${f2Svg(F.ic)}</span><div class="info"><div class="t">${mn}</div><div class="sub">Un cadeau de Mamie Odette t’attend à la nouvelle année. Passe le prendre jusqu’au 6 janvier.</div></div></div>`;
 return {title:F.n,html:h}; }
for(const k in FT2){ PANELS[k]=()=>ft2Panel(k); PICON[k]=['f2'+FT2[k].ic,'#ffe0c8',FT2[k].col,'#7a3a1a']; }
Object.assign(ICONS,{ f2heart:'<path d="M12 20s-7-4.3-8.8-8.6C2 8.4 3.9 5.2 7.1 5.2c1.9 0 3.3 1 4.1 2.4h1.6c.8-1.4 2.2-2.4 4.1-2.4 3.2 0 5.1 3.2 3.9 6.2C19 15.7 12 20 12 20z"/>',
 f2egg:'<path d="M12 3.5c3.6 0 6.5 5.3 6.5 9.6S15.6 20.5 12 20.5 5.5 17.4 5.5 13.1 8.4 3.5 12 3.5z"/><path d="M6 12.2c2 1.2 4-.8 6 0s4-1.2 6 0"/>',
 f2note:'<path d="M9 17.5V5.6l10-2.1v12"/><circle cx="6.5" cy="17.6" r="2.6"/><circle cx="16.5" cy="15.5" r="2.6"/>',
 f2star:'<path d="M12 3l2.5 5.6 6.1.6-4.6 4 1.4 6L12 16l-5.4 3.2 1.4-6-4.6-4 6.1-.6z"/>',
 f2candy:'<circle cx="12" cy="12" r="4.8"/><path d="M7.2 12L3 8.6v6.8zM16.8 12L21 8.6v6.8z"/>',
 f2voeu:'<path d="M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z"/>' });
{ const f=ACT.feteAdd; ACT.feteAdd=id=>{ const k=Object.keys(FT2).find(x=>FT2[x].dish===id); if(!k) return f(id);
  if(!DISHM[id]||state.menu.includes(id)) return; if(state.menu.length>=menuSlots()){ toast('Ton menu est plein : retire un plat depuis le Menu, puis reviens.'); return; }
  state.menu.push(id); sfx('coin'); toast(FT2[k].addT); save(); try{ renderPanel(); }catch(e){} }; }

// ---------- Odette ouvre la fête, le bouton de côté ----------
{ const f=feteIntro; feteIntro=function(k){ const F=FT2[k]; if(!F) return f(k); const S=feteS(); S.intro[k]=1; let added=false;
  if(!state.menu.includes(F.dish)&&state.menu.length<menuSlots()&&DISHM[F.dish]){ state.menu.push(F.dish); added=true; }
  const D=DISHM[F.dish], pic=foodThumbs[D.e]?`<img src="${foodThumbs[D.e]}" alt="">`:f2Svg(F.ic);
  const rows=`<div><span class="incI nlI">${pic}</span><p><b>${F.dishT}</b> ${added?'Il est déjà à ton menu. ':''}${F.dishS}</p></div>
   <div><span class="incI nlI">${f2Svg(F.ic)}</span><p><b>${F.howT}</b> ${F.how}</p></div>
   <div><span class="incI nlI">${f2Svg(F.ic)}</span><p><b>${F.decoT}</b> ${F.decoS}</p></div>`;
  queueModal(()=>({title:F.n,html:`<div class="dlg"><div class="dlgA" style="width:64px;height:64px;border-color:${SAGA_WHO.o[1]}">${whoImg('o')}</div><div class="dlgT">${scT(F.say)}</div></div><div class="incL">${rows}</div><p class="center"><button class="b green" data-a="feteOpen">${F.btn}</button></p>`})); }; }
{ const f=feteBtn; feteBtn=function(){ const F=FT2[FETE]; if(!F) return f();
  let b=document.getElementById('sFete'); if(!b){ b=document.createElement('button'); b.id='sFete'; document.body.appendChild(b); b.addEventListener('click',()=>{ try{ audioInit(); }catch(e){} sfx('pop'); if(FETE) openPanel(FETE); }); }
  if(b._k!==FETE){ b._k=FETE; b.className=FETE; b.setAttribute('aria-label',F.n); b.innerHTML=`<span>${f2Svg(F.ic)}</span><b>${F.lbl}</b>`; }
  b.classList.toggle('glow',F2.b.length>0);
  b.classList.toggle('hide',mode!=='play'||!state.tuto); }; }

// ---------- un succès pour toute l'année ----------
const FT_DECOS=['galVitrine','crepePoele','valCoeurs','paqPanier','musAffiche','julFanions','halCitrouille','nanHorloge'];
try{ ACH.push({k:'fetes',c:'qrt',i:'🎉',n:'Toute l’année',d:'décos de fête gagnées',t:[1,3,5,7],v:()=>FT_DECOS.filter(k=>noelHas(k)).length}); ACHM.fetes=ACH[ACH.length-1]; }catch(e){ console.warn(e); }
