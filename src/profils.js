/* =========================================================
   LE PROFIL DE CHAQUE MEMBRE DE L'ÉQUIPE (v0.99.88)
   Demande de Sally : « je veux que on puisse voir le profil de tous les membres du staff ».
   Une seule fiche pour tout le monde, employés ordinaires et personnages : le personnage en 3D, son métier, son humeur, qui il est,
   ses chiffres et ses compétences. Elle s'ouvre depuis Mon équipe (visage, nom ou « Profil ») ou en touchant l'employé en salle ;
   les flèches passent d'un collègue à l'autre. « Compétences » et « Garde-robe » (src/tenues.js) partent d'ici.
   - Qui il est : un personnage a son histoire (PK). Pour un employé ordinaire, la ville, ce qu'il aime et son rêve sont tirés de son
     numéro (s.id) : toujours les mêmes, sans rien ajouter à la sauvegarde. C'est du récit, sans aucun effet sur le service. Ajouter
     une ligne à EQ_V, EQ_A, EQ_D ou EQ_R changerait le profil des employés déjà là : en remplacer une est sans risque.
   - Les textes sont écrits sans accord au masculin ou au féminin.
   ========================================================= */
const EQ_V=['Lyon','Marseille','Lille','Nantes','Strasbourg','Toulouse','Rennes','Montreuil','Ajaccio','Grenoble','Bruxelles','Dakar'];
const EQ_A=['le bruit d’une salle pleine','les vieux vinyles','les marchés du dimanche','les mots croisés','la pluie sur les vitres','les parties de pétanque','les romans policiers','le café très serré','danser dans la cuisine','les trains de nuit','les tartes encore tièdes','les films en noir et blanc'];
const EQ_D=['les assiettes ébréchées','le réveil du lundi','le café tiède','les chaises qui grincent','partager une addition en neuf','les torchons mal pliés','les courants d’air','les parapluies mouillés','les couteaux mal aiguisés','les téléphones à table','les nappes de travers','la coriandre'];
const EQ_R=['ouvrir une crêperie au bord de la mer','faire le tour du monde en train','inventer un dessert à son nom','apprendre le piano','gagner un concours de tartes','écrire un livre de cuisine','adopter un très grand chien','voir une aurore boréale','chanter une fois au cabaret','avoir un potager sur les toits','traverser l’Atlantique à la voile','cuisiner un jour pour Mamie Odette'];
const eqTire=(L,s,m,p)=>{ const n=s.id||0, k=L.length; return L[((n*m+Math.floor(n/k)*(p%5+1)+p)%k+k)%k]; };      // m premier avec 12 : douze numéros à la suite donnent douze réponses, et la douzaine suivante est décalée
const eqOrdre=()=>state.staff.slice().sort((a,b)=>(pkDe(b)?1:0)-(pkDe(a)?1:0));      // le même ordre que dans Mon équipe
const eqWho=()=>state.staff.find(s=>s.id==ui.eq)||eqOrdre()[0];
const eqCoul=s=>s.pk?SAGA_WHO[s.pk][1]:{chef:'#d0632c',waiter:'#3f86c4',barman:'#8a4fd0',cleaner:'#1f9391'}[s.role]||'#b0763f';
// tâches faites depuis l'embauche (s.xp en compte une par plat, table, boisson… ; un personnage arrive avec un peu d'avance, voir pkFiche)
const eqTaches=s=>Math.max(0,Math.round((s.xp||0)-(s.pk?pkDe(s).pr?75:50:0)));
const eqVit=s=>'×'+(Math.round(staffMul({s})*100)/100).toFixed(2).replace('.',',');

PICON.equipier=['team','#6db7ff','#3a82f0','#2559b8'];
PANELS.equipier=function(){ const s=eqWho(), p=pkDe(s), L=evLv(s), mx=L>=EV_MAX, a=EV_NEED[L-1], b=EV_NEED[L]||a, T=tierOf(s), O=eqOrdre(), n=O.indexOf(s), A=evAll(s.role).filter(x=>evSk(s).includes(x[0])), c=eqCoul(s), m=teamMood(s), op=evOpen(s), J=teamAge(s); ui.eq=s.id;
 let h=`<div class="eqT"><button class="b alt sm" data-a="evback">Toute l’équipe</button>${O.length>1?`<span><button class="eqF" data-a="eqgo" data-v="-1" aria-label="Employé précédent">‹</button><b>${n+1} / ${O.length}</b><button class="eqF" data-a="eqgo" data-v="1" aria-label="Employé suivant">›</button></span>`:''}</div>`;
 h+=`<div class="pkD eqD ${p&&p.pr?'pr':''}" style="--c:${c}"><div class="pkV"><img src="${staffImg(s)}" alt=""><canvas id="eqCv" aria-hidden="true"></canvas></div>
 <div class="pkI"><b translate="no">${s.name}</b><small>${pkMet(s)}</small><div class="pkEt">${p?`<em class="${p.pr?'pr':'la'}">${p.pr?'Premium':'Personnage'}</em>`:`<em>${s.vet?'Ancien':T.n}</em>`}${s.inv?'<em class="la">Jusqu’à ce soir</em>':''}${teamStars(s)}</div>${p?`<p>${p.b}</p>`:''}${s.inv?'':`<div class="eqM"><span>Humeur</span>${s.vet?'':`<i class="bar"><u style="width:${Math.max(4,s.mo)}%;background:${m[1]}"></u></i>`}<b style="color:${m[1]}">${m[0]}</b></div>`}</div>
 ${p?`<div class="pkTal"><i>${evIc(p.ic)}</i><div><b>${p.tn}</b><span>${p.td}</span></div></div>`:`<dl class="eqQ"><div><dt>Vient de</dt><dd>${eqTire(EQ_V,s,5,3)}</dd></div><div><dt>Adore</dt><dd>${eqTire(EQ_A,s,7,1)}</dd></div><div><dt>Déteste</dt><dd>${eqTire(EQ_D,s,11,6)}</dd></div><div><dt>Son rêve</dt><dd>${eqTire(EQ_R,s,5,8)}</dd></div></dl>`}
 <div class="eqB"><button class="b sm alt" data-a="tnva" data-v="${s.pk?'k'+s.pk:'s'+s.id}">Garde-robe</button>${s.vet?'':`<button class="b sm ${op&&!s.inv?'green':'alt'}" data-a="evo" data-v="${s.id}">Compétences${op&&!s.inv?' · '+evPlu(evPts(s),'point'):''}</button>`}</div></div>`;
 if(!p&&(s.vet||s.quit||teamOff(s))) h+=`<div class="eqN">${teamInfo(s).replace(/^<div class="tmM">.*?<\/em><\/div>/,'')}</div>`;
 h+=`<div class="eqX"><div><b>Niveau ${L} sur ${EV_MAX}</b><span>${mx?'Au sommet de son métier':fmt(b-(s.ev||0))+' XP avant le niveau '+(L+1)}</span></div><i class="bar"><u style="width:${mx?100:Math.round(100*((s.ev||0)-a)/(b-a))}%"></u></i></div>`;
 h+=`<div class="eqS"><div><b>${fmt(Math.max(1,J))}</b><span>${J>1?'jours dans l’équipe':'jour dans l’équipe'}</span></div><div><b>${fmt(eqTaches(s))}</b><span>${eqTaches(s)>1?'tâches faites':'tâche faite'}</span></div><div><b>${eqVit(s)}</b><span>vitesse</span></div><div><b>${s.inv?'0':fmt(wageOf(s))}</b><span>pièces par jour</span></div></div>`;
 h+=`<h3>Compétences apprises</h3>`+(A.length?`<div class="eqK">${A.map(x=>`<div><i style="--c:${EVO[s.role].find(g=>g[2].includes(x))[1]}">${evIc(x[1])}</i><span><b>${x[2]}</b><small>${x[3]}</small></span></div>`).join('')}</div>`:'<p class="sub">Aucune compétence apprise pour l’instant.</p>');
 return {title:'Profil',html:h}; };
ACT.eqva=v=>{ ui.eq=v; eqVue.joie=1.4; sfx('pop'); openPanel('equipier'); };
ACT.eqgo=v=>{ const O=eqOrdre(), i=O.indexOf(eqWho()); ui.eq=O[(i+ +v+O.length)%O.length].id; eqVue.joie=1.4; sfx('pop'); $('#mc').scrollTop=0; };

// ---------- les entrées : la ligne de l'équipe (src/profils_patch.py, pkRow) et l'employé touché en salle (tap, src/render3d.js) ----------
const eqBtn=s=>`<button class="b sm alt eqL" data-a="eqva" data-v="${s.id}">Profil</button>`;
// en plein coup de feu ou pendant le tutoriel, un toucher perdu n'ouvre pas une fenêtre : on dit seulement qui c'est
function eqTouche(a){ if(!state.tuto||rush||mode!=='play') return toast(ROLES[a.s.role].e+' '+a.s.name+' — '+ROLES[a.s.role].n+' niv. '+evLv(a.s)); ACT.eqva(a.s.id); }

// ---------- en 3D, vivant, dans sa tenue du moment (même moteur que la fiche des personnages, voir pkImage) ----------
const eqVue={on:false,c:null,id:null,lt:0,acc:0,joie:0,tour:0};
function eqJette(){ tnJette(eqVue.c); eqVue.c=null; eqVue.id=null; }
function eqCar(s){ if(eqVue.c&&eqVue.id===s.id) return eqVue.c; eqJette(); eqVue.id=s.id; eqVue.tour=0; return eqVue.c=tnCar(s); }
function eqBoucle(t){ const cv=ui.panel==='equipier'?document.getElementById('eqCv'):null; if(!cv||!eqVue.on){ eqVue.on=false; eqJette(); if(!scBusy()&&BUST.slots[0].cv&&BUST.slots[0].cv.id==='eqCv'){ BUST.slots[0].k=null; BUST.slots[0].cv=null; } return; } requestAnimationFrame(eqBoucle);
 const dt=Math.min(.2,(t-eqVue.lt)/1000||0); eqVue.lt=t; eqVue.acc+=dt; if(document.hidden||scBusy()||BUST.shots||eqVue.acc<(LITE?.07:.04)) return;
 try{ eqImage(cv,eqVue.acc); }catch(e){ console.warn('profil',e); eqVue.on=false; cv.remove(); } eqVue.acc=0; }
function eqImage(cv,dt){ if(!tnPret()){ cv.remove(); return; } BUST.T+=dt; if(!bustPoll(dt)) return;
 const S=eqWho(), dpr=Math.min(window.devicePixelRatio||1,LITE?1.4:2), W=Math.max(64,Math.round(cv.clientWidth*dpr/8)*8), H=Math.max(64,Math.round(cv.clientHeight*dpr/8)*8), s=BUST.slots[0];
 bustInit(); bustSize(W,H); const c=eqCar(S); if(s.cv!==cv||cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; s.cv=cv; s.k=null; s.ctx=cv.getContext('2d'); s.img=s.ctx.createImageData(W,H); s.n=0; }
 eqVue.joie=Math.max(0,eqVue.joie-dt); eqVue.tour+=dt; const mo=S.vet?70:S.mo; bustAnim(c,dt,{act:1,on:true,side:0,ex:eqVue.joie>0&&!S.quit?'grin':S.pk?'':S.quit?'stern':mo>=50?'smile':mo>=30?'':'sad'}); c.o.root.rotation.y=.18+Math.sin(eqVue.tour*.7)*.42;
 bustRender(Object.assign({},c,{ay:(c.top+.03)/2-.012,ad:Math.max(c.top+.08,.74*H/W)/2/Math.tan(9.5*Math.PI/180)}),{act:1,on:1,side:0});
 if(!s.n){ bustReadNow(); bustPut(s.ctx,s.img,true); s.n=1; cv.classList.add('vis'); } else bustAsk(0); }
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments); if(ui.panel==='equipier'&&!eqVue.on){ eqVue.on=true; eqVue.lt=performance.now(); requestAnimationFrame(eqBoucle); } return r; }; }

// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function eqInit(vieux){ if(state.eq88) return ''; state.eq88=1; return vieux?'<div class="row"><div class="emo">🧑‍🍳</div><div class="info"><div class="t">Chaque employé a son profil</div><div class="sub">Son histoire, son humeur, ses chiffres et ses compétences. Touche un employé en salle, ou ouvre Équipe puis « Profil ».</div></div></div>':''; }
