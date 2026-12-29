/* =========================================================
   LE PROFIL DU RESTAURANT (v0.99.54)
   ---------------------------------------------------------
   Demande d'un joueur : « une partie où on peut voir mes données, mon nom, le pseudo, une icône que je peux choisir pour me
   représenter, où je peux mettre le nom du restaurant, avec des informations basiques sur le restaurant ».
   Une seule fenêtre : l'icône, le nom du bistrot, le pseudo, puis les chiffres du bistrot. Elle s'ouvre en touchant l'icône à côté
   du niveau (en haut de l'écran), ou dans Plus → Profil.
   Rien n'est demandé deux fois : le pseudo est le nom signé dans le registre d'Odette (state.me.n), le nom du bistrot est celui de
   l'enseigne (state.name). Seule l'icône est nouvelle (state.prof.ic) ; elle reste dans la partie et n'est jamais envoyée à la Ville.
   Pour ajouter une icône : une entrée dans PF_TETES, PF_BETES ou PF_PLATS. Ne pas renommer une clé, elle est dans les sauvegardes.
   ========================================================= */
// ---------- les icônes ----------
// des visages (dessinés par portraitSVG, comme ceux de l'histoire) : peau, cheveux, vêtement, fond, puis le visage
const pfT=(skin,hairC,top,bg,p,extras)=>({L:{outfit:{skin,hairC,top,accent:'#fffaf0',extras:extras||[]}},P:p,bg});
const PF_TETES={
 t1:pfT('#f2c9a4','#5a3420','#fffaf0','#e5674a',{age:0,hair:'short',hat:'toque',expr:'grin'},['buttons']),
 t2:pfT('#8a5636','#1d1612','#fffaf0','#3fa56f',{age:0,fem:1,hair:'bun',hat:'toque',expr:'smile',ear:'#e8c46a'},['buttons']),
 t3:pfT('#e2ac80','#2a1a12','#2f6fa8','#f2b33d',{age:0,fem:1,hair:'pony',expr:'grin'},['apron']),
 t4:pfT('#6f4229','#15110e','#c8423a','#4f8fd8',{age:0,hair:'curly',expr:'smile'},['apron']),
 t5:pfT('#f4d2b6','#c8553a','#3f8f6a','#b98cff',{age:0,fem:1,hair:'bob',expr:'smile',frk:1}),
 t6:pfT('#eec39a','#20202a','#4a5a78','#5fb8b0',{age:1,hair:'slick',expr:'smile',glasses:'rect',gcol:'#2b2b30'}),
 t7:pfT('#c98f66','#2a1d16','#fffaf0','#d9803a',{age:1,hair:'short',expr:'warm',beard:1},['bowtie']),
 t8:pfT('#f0c6a0','#e9e6e0','#7a4a86','#e88aa8',{age:2,fem:1,hair:'bun',expr:'warm',glasses:'round',gcol:'#c9a13a',wr:1},['scarf']),
};
// des animaux coiffés d'une toque : pelage, museau, fond, oreilles
const PF_BETES={ b1:['#f0a04a','#fff3e0','#5fb8b0','chat'], b2:['#d9622b','#fff6ea','#6fae5a','renard'], b3:['#9a6a42','#e6c79c','#f2b33d','ours'], b4:['#efe6dc','#ffffff','#e88aa8','lapin'] };
// les vignettes des plats du jeu
const PF_PLATS={ p1:['🥐','#ffe2ad'], p2:['🍔','#ffd0bd'], p3:['🍰','#ffd3e0'], p4:['☕','#e4d3c0'] };
const PF_K=[...Object.keys(PF_TETES),...Object.keys(PF_BETES),...Object.keys(PF_PLATS)];
function pfBete(k){ const [c,m,bg,o]=PF_BETES[k], d=shade(c,-.18); let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="g" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="${shade(bg,.55)}"/><stop offset="1" stop-color="${shade(bg,.08)}"/></radialGradient></defs><rect width="200" height="200" fill="url(#g)"/>`;
 s+=`<path d="M34 204q4-44 66-44t66 44z" fill="#fffaf0"/><path d="M78 160l22 20 22-20-8 26-14-6-14 6z" fill="#d8433b"/>`;
 for(const x of [-1,1]){ const X=v=>100+x*v;
  if(o==='ours') s+=`<circle cx="${X(50)}" cy="72" r="19" fill="${c}"/><circle cx="${X(50)}" cy="72" r="10" fill="${m}"/>`;
  else if(o==='lapin') s+=`<path d="M${X(34)} 84Q${X(48)} 14 ${X(70)} 24Q${X(84)} 40 ${X(54)} 92Z" fill="${c}"/><path d="M${X(46)} 80Q${X(54)} 34 ${X(66)} 36Q${X(72)} 48 ${X(53)} 84Z" fill="#f6b9c4"/>`;
  else s+=`<path d="M${X(20)} 70L${X(58)} 34Q${X(66)} 62 ${X(58)} 98Z" fill="${c}"/><path d="M${X(34)} 68L${X(54)} 48Q${X(58)} 66 ${X(52)} 84Z" fill="${o==='renard'?'#4a2a1c':'#f6b9c4'}"/>`; }
 s+=`<path d="M40 112Q40 66 100 66T160 112Q160 164 100 164T40 112Z" fill="${c}"/>`;
 if(o==='renard') s+=`<path d="M42 118Q70 108 100 134Q130 108 158 118Q152 164 100 164T42 118Z" fill="${m}"/>`; else s+=`<ellipse cx="100" cy="136" rx="${o==='ours'?28:32}" ry="21" fill="${m}"/>`;
 if(o==='chat') s+=`<path d="M46 104l18 4M44 118l18 1M154 104l-18 4M156 118l-18 1" stroke="${d}" stroke-width="5" stroke-linecap="round"/>`;
 for(const x of [72,128]) s+=`<ellipse cx="${x}" cy="108" rx="8.500" ry="10.500" fill="#2a1a12"/><circle cx="${x+3}" cy="104" r="3.400" fill="#fff"/>`;
 for(const x of [56,144]) s+=`<ellipse cx="${x}" cy="128" rx="9" ry="6" fill="#ff8f8f" opacity=".45"/>`;
 s+=`<path d="M91 124h18q0 9-9 11-9-2-9-11z" fill="${o==='lapin'?'#e8839a':'#3a2016'}"/><path d="M100 135v5M86 140q7 9 14 0q7 9 14 0" fill="none" stroke="#3a2016" stroke-width="3.500" stroke-linecap="round"/>`;
 return s+`<path d="M72 74V50q-18-4-14-20 5-14 22-10 8-14 20-14t20 14q17-4 22 10 4 16-14 20v24q-28-9-56 0z" fill="#fff" stroke="#d9cdbb" stroke-width="3"/><path d="M72 60q28-9 56 0" fill="none" stroke="#d9cdbb" stroke-width="3"/></svg>`; }
const PF_URL={};
function pfUrl(k){ if(PF_PLATS[k]) return foodThumbs[PF_PLATS[k][0]]||''; if(PF_URL[k]) return PF_URL[k]; const T=PF_TETES[k]; return PF_URL[k]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(T?portraitSVG(k,T.L,T.P,T.bg):pfBete(k)); }
const pfIc=()=>{ const k=state.prof&&state.prof.ic; return PF_K.includes(k)?k:'t1'; };
const pfImg=k=>{ const u=pfUrl(k), p=PF_PLATS[k]; return `<span class="pfI${p?' plat':''}"${p?` style="--bg:${p[1]}"`:''}>${u?`<img src="${u}" alt="">`:p?p[0]:''}</span>`; };

// ---------- écrire le pseudo et le nom : pendant la frappe (rien ne se perd si l'appli se ferme), le message à la fin ----------
const pf={sale:false,t:0};
const pfNet=(v,n,re)=>String(v||'').replace(re,'').replace(/\s+/g,' ').trim().slice(0,n).trim();
function pfLire(){ clearTimeout(pf.t); if(!pf.sale||ui.panel!=='profil') return false; pf.sale=false; let ch=false; const a=document.getElementById('pfNom'), b=document.getElementById('pfPseudo');
 const nom=a?pfNet(a.value,16,/[<>"{}|\\`]/g):'', ps=b?pfNet(b.value,12,/[<>&"'{}|\\\/]/g):'';      // un champ vidé garde l'ancien nom
 if(nom&&nom!==state.name){ state.name=nom; ch=true; } if(ps&&state.me&&ps!==state.me.n){ state.me.n=ps; ch=true; }
 if(ch) save(); return ch; }
document.addEventListener('input',e=>{ const i=e.target&&e.target.id; if(i==='pfNom'||i==='pfPseudo'){ pf.sale=pf.modif=true; clearTimeout(pf.t); pf.t=setTimeout(pfLire,900); } });
document.addEventListener('change',e=>{ const i=e.target&&e.target.id; if(i!=='pfNom'&&i!=='pfPseudo') return; pfLire(); e.target.value=i==='pfNom'?state.name:meN(); if(pf.modif){ pf.modif=false; sfx('pop'); toast('Profil enregistré'); } });
document.addEventListener('keydown',e=>{ const i=e.target&&e.target.id; if(e.key==='Enter'&&(i==='pfNom'||i==='pfPseudo')){ e.preventDefault(); e.target.blur(); } });
{ const f=closeModal; closeModal=function(){ pfLire(); pf.modif=false; return f.apply(this,arguments); }; }

// ---------- la fenêtre ----------
function pfPlat(){ let k=null, n=0; for(const id in state.dm||{}) if(DISHM[id]&&state.dm[id]>n){ n=state.dm[id]; k=id; } return k?{d:DISHM[k],n}:null; }
function pfPanel(){ const ic=pfIc(), need=xpNeed(state.level), P=pfPlat(), st=state.story, R=ACH_RK[achRk()];
 const tu=(i,c,v,l)=>`<div class="pfS"><i style="--c:${c}">${ICONS[i]?svg(i):evIc(i)}</i><b>${v}</b><span>${l}</span></div>`;
 let h=`<div class="pfH"><button class="pfA" data-a="pfic" aria-expanded="${!!ui.pfic}">${pfImg(ic)}<em>${ui.pfic?'Fermer':'Changer'}</em></button><div class="pfF"><label for="pfNom">Nom du restaurant</label><input type="text" id="pfNom" maxlength="16" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${mpEsc(state.name)}">`;
 h+=state.me?`<label for="pfPseudo">Ton pseudo</label><input type="text" id="pfPseudo" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Ton pseudo" value="${mpEsc(meN())}">`:`<label>Ton pseudo</label><button class="b sm" data-a="meEdit">Signer le registre</button>`;
 h+='</div></div>';
 if(ui.pfic) h+=`<h3>Choisis ton icône</h3><div class="pfG">${PF_K.map((k,i)=>`<button class="${k===ic?'on':''}" data-a="pfset" data-v="${k}" aria-pressed="${k===ic}" aria-label="Icône ${i+1}">${pfImg(k)}</button>`).join('')}</div>`;
 h+=`<button class="pfR" data-a="go" data-v="settings"><i>${svg('gear')}</i><span><b>Réglages</b><small>Son, image, langue, sauvegarde</small></span><u>›</u></button>`;
 h+=`<div class="pfN"><div class="lvb">${state.level}</div><div><div class="pfNt"><b>Niveau ${state.level}</b><span>${fmt(Math.floor(state.xp))} / ${fmt(need)} XP</span></div><div class="acBar big"><i style="width:${Math.min(100,100*state.xp/need).toFixed(1)}%;--tc:#4f9bf0"></i></div></div></div>`;
 h+=palLigne();
 h+='<h3>Le bistrot en chiffres</h3><div class="pfC">'+tu('star','#f2a81d',(Math.round(rating*10)/10).toFixed(1).replace('.',','),'Note')+tu('clock','#3fa56f',dayNow(),'Jour')+tu('hand','#e0457f',fmt(aT('served')),'Clients servis')
  +tu('plate','#e5674a',seatCount(),'Places assises')+tu('team','#3a82f0',state.staff.length,'Dans l’équipe')+tu('menu','#8a5cf0',st?Math.min(st.ch,SAGA.length)+' / '+SAGA.length:'0','Chapitres finis')+'</div>';
 h+=`<div class="pfL"><div><span>Rang de chef</span><b>${R[0]}</b></div>${P?`<div><span>Plat le plus servi</span><b class="pfP">${foodIcon(P.d.e)}<u>${P.d.n}</u></b></div>`:''}</div>`;
 h+='<p class="sub center pfV">Ton profil reste sur ton appareil. Si tu rejoins une Ville en ligne, les autres joueurs voient ton pseudo et le nom de ton restaurant, pas ton icône.</p>';
 return {title:'Profil',html:h}; }
PANELS.profil=()=>pfPanel();
ICONS.profil='<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20.500c0-4.200 3.300-7 7.500-7s7.500 2.800 7.500 7"/>';
PICON.profil=['profil','#ffc9a3','#e5674a','#a83c24'];
MORE.unshift(['profil','Profil','profil','#ffc9a3','#e5674a','#a83c24']);
ACT.pfic=()=>{ pfLire(); ui.pfic=!ui.pfic; sfx('pop'); renderPanel(); };
ACT.pfset=k=>{ if(!PF_K.includes(k)) return; pfLire(); state.prof=Object.assign({},state.prof,{ic:k}); ui.pfic=false; save(); sfx('level'); vib(15); renderPanel(); hud(); toast('Profil enregistré'); };

// ---------- en haut de l'écran : l'icône, avec le niveau en pastille ----------
{ const L=$('#pLvl'), a=document.createElement('span'), vieux=L.onclick; a.id='pAva'; L.insertBefore(a,L.firstChild); L.setAttribute('role','button'); L.tabIndex=0;
 const pfHud=()=>{ const k=pfIc(), u=pfUrl(k), c=k+(u?1:0); if(a._k!==c){ a._k=c; a.innerHTML=pfImg(k); } const t=accT('Profil')+' · '+state.level; if(L._t!==t){ L._t=t; L.setAttribute('aria-label',t); } };
 L.onclick=e=>{ if(mode!=='play'||tutS||!state.tuto||visit.on||scBusy()) return vieux&&vieux.call(L,e); ui.pfic=false; sfx('pop'); openPanel('profil'); };
 L.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); L.click(); } });
 const f=hud; hud=function(){ const r=f.apply(this,arguments); try{ pfHud(); }catch(e){} return r; }; }

// ---------- anciennes parties ----------
function pfInit(vieux){ if(state.pf54) return ''; state.pf54=1; return vieux?`<div class="row"><div class="emo">${pfImg('t1')}</div><div class="info"><div class="t">Ton profil</div><div class="sub">Choisis ton icône, ton pseudo et le nom du restaurant. Pour l’ouvrir, touche ton icône en haut de l’écran.</div></div></div>`:''; }
