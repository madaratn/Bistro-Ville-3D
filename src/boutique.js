/* =========================================================
   LA BOUTIQUE PREMIUM (v0.99.95)
   Demandes de Sally (2 janvier) : « fais-moi une boutique premium bien organisée », « des packs promotionnels qui sont dispo que dans une
   période limitée dans le temps ».
   - Tout le premium au même endroit : Plus, bandeau doré « Boutique premium ». Quatre rayons : À la une, Personnages, Tenues, La vaisselle
     (cette fenêtre-là, src/vaisselle.js, a quitté « Boutique et styles »).
   - Rien n'est vendu deux fois : on essaie et on achète une tenue dans la garde-robe, avec un bouton pour revenir ici (ui.prR).
   - Les packs (PR_PK) : plusieurs pièces ensemble, 30 % moins cher, entre deux vraies dates, les mêmes chaque année. On ne paie que ce
     qu'on n'a pas. Après, les pièces restent en vente à leur prix normal : la fenêtre le dit. Tout se paie en rubis (src/rubis.js).
   - Les achats vont dans state.tn et state.vs, comme avant. state.pr={vu:dernier pack vu} ; absent : rien n'a été vu.
   Ajouter un pack : une ligne dans PR_PK, sans chevaucher les autres et sans commencer un 1er (« 1er » n'est pas écrit par prJour).
   Une pièce : 'zone:clé' (TN_P) ou 'a/clé', 'c/clé' (vaisselle).
   ========================================================= */
const PR_NIV=4, PR_RED=30;
const PR_PK=[      // k clé, n nom, d et f premier et dernier jour [mois, jour], L les pièces
 {k:'hiver',n:'Soirée d’hiver',d:[1,2],f:[1,17],L:['a:montre','c:borsa','n:soie','c/cuivre']},
 {k:'coeur',n:'Saint-Valentin',d:[2,6],f:[2,16],L:['a/rosier','a:rose','c:fleurs']},
 {k:'printemps',n:'Premiers beaux jours',d:[3,20],f:[4,5],L:['a/bleuet','c/olivier','c:fleurs']},
 {k:'marche',n:'Jour de marché',d:[5,3],f:[5,18],L:['a/gres','c/olivier','t:cuir']},
 {k:'musique',n:'Bal de juin',d:[6,14],f:[6,29],L:['h:brode','c:borsa','a:etoile']},
 {k:'juillet',n:'Grand défilé',d:[7,5],f:[7,20],L:['h:officier','a:etoile','a/bleuet']},
 {k:'ete',n:'Déjeuner au soleil',d:[8,3],f:[8,18],L:['a/bleuet','c:borsa','n:soie']},
 {k:'rentree',n:'Belle rentrée',d:[9,2],f:[9,17],L:['t:satin','c:grande','n:laval']},
 {k:'automne',n:'Bal d’automne',d:[10,20],f:[11,3],L:['a/nuit','c:hdf','a:cape']},
 {k:'novembre',n:'Coin du feu',d:[11,12],f:[11,26],L:['a/gres','c/cuivre','t:cuir']},
 {k:'reveillon',n:'Grand réveillon',d:[12,12],f:[12,31],L:['h:soiree','h:paillettes','c/nacre']},
];
const PR_MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'], prJour=d=>d[1]+' '+PR_MOIS[d[0]-1];
let prNow=()=>new Date();      // le vrai jour du téléphone, pas l'aperçu des fêtes (les tests changent cette fonction)
const prS=()=>state.pr&&typeof state.pr==='object'&&!Array.isArray(state.pr)?state.pr:(state.pr={});

// ---------- les pièces ----------
// q 'tn' tenue, 'vs' vaisselle ; z la zone ou le rayon, k la clé, pk le personnage d'un habit exclusif
function prTenue(z,k,pk){ const p=tnPiece(z,k,pk); return {q:'tn',c:(pk||'')+':'+z+':'+k,z,k,pk,n:p.n,p:p.pr||0,nv:p.nv,own:tnA1(z,k,pk)}; }
function prVais(z,k){ const p=(z==='a'?VS_A:VS_C)[k]; return {q:'vs',c:z+'/'+k,z,k,n:p.n,p:p.p,nv:p.nv,own:vsAcquis(k)}; }
const prDe=c=>{ const a=c.split('/'); if(a[1]) return prVais(a[0],a[1]); const b=c.split(':'); return prTenue(b[0],b[1]); };
const prEquipe=z=>Object.keys(TN_P[z]).filter(k=>TN_P[z][k].pr).map(k=>prTenue(z,k));
const prExcl=pk=>Object.keys(TN_X[pk]).map(k=>prTenue('h',k,pk));
const prTout=()=>[...['h','t','c','n','a'].flatMap(prEquipe),...Object.keys(TN_X).flatMap(prExcl).filter(x=>x.p),...Object.keys(VS_A).filter(k=>VS_A[k].p).map(k=>prVais('a',k)),...Object.keys(VS_C).filter(k=>VS_C[k].p).map(k=>prVais('c',k))];
const prHaut=x=>state.level>=x.nv, prRang=x=>x.own?1:prHaut(x)?0:2, prTri=L=>L.sort((a,b)=>prRang(a)-prRang(b)||a.nv-b.nv||a.p-b.p);      // à acheter, puis à toi, puis plus tard

// ---------- les packs ----------
const prNum=d=>d[0]*100+d[1];
function prPack(){ const d=prNow(), n=(d.getMonth()+1)*100+d.getDate(); return PR_PK.find(P=>n>=prNum(P.d)&&n<=prNum(P.f))||null; }
function prSuivant(){ const d=prNow(), n=(d.getMonth()+1)*100+d.getDate(); return PR_PK.find(P=>prNum(P.d)>n)||PR_PK[0]; }
function prCompte(P){ const L=P.L.map(prDe), M=L.filter(x=>!x.own), plein=M.reduce((s,x)=>s+x.p,0); return {L,M,plein,p:Math.round(plein*(100-PR_RED)/500)*5,nv:Math.max(...L.map(x=>x.nv))}; }
const prReste=P=>{ const d=prNow(); return Math.round((new Date(d.getFullYear(),P.f[0]-1,P.f[1])-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5); };
const prVuCle=P=>P.k+prNow().getFullYear();
ACT.prpack=k=>{ const P=prPack(); if(!P||P.k!==k) return; const C=prCompte(P); if(!C.M.length||state.level<C.nv||rbN()<C.p||!rbSur('k'+k)||!rbPaye(C.p)) return;
 for(const x of C.M) if(x.q==='tn') tnEt().a[tnCle(x.z,x.k)]=1; else { if(!state.vs) state.vs={}; if(!Array.isArray(state.vs.o)) state.vs.o=[]; state.vs.o.push(x.k); }
 save(); sfx('level'); vib(20); hud(); toast('Le pack est à toi : touche une pièce pour l’utiliser.'); };

// ---------- les cartes ----------
const prMan=x=>x.pk?{pk:x.pk,role:PK[x.pk].r,name:PK[x.pk].nom}:state.staff.find(s=>!s.pk)||{pk:'victo',role:'chef',name:PK.victo.nom};      // qui porte la pièce sur la photo
function prImage(x){ if(x.q==='vs') return `<img src="${vsImage(x.z,x.k)}" alt="">`; const u=tnImg(prMan(x),x.z,x.k); return svg('cintre')+`<img ${u?`src="${u}"`:''} data-pr="${x.c}" alt="">`; }
function prCarte(x,sans){ const lk=!x.own&&!prHaut(x), cher=!x.own&&!lk&&rbN()<x.p;
 return `<button class="${x.own?'on':''} ${lk?'lk':''}" data-a="prvoir" data-v="${x.c}"><span class="tnT ${x.q}">${prImage(x)}</span><b>${x.n}</b>${x.own?`<small class="ok">${x.p?'À toi':'Offert'}</small>`:sans?'':lk?`<small>🔒 Niveau ${x.nv}</small>`:`<small class="${cher?'ch':''}">${rbPx(x.p)}</small>`}</button>`; }
const prGrille=(L,sans)=>`<div class="tnG bpG">${L.map(x=>prCarte(x,sans)).join('')}</div>`;
const prTitre=(n,L)=>`<div class="dHead"><i></i><b>${n}</b>${L?`<u>${L.filter(x=>x.own).length} sur ${L.length}</u>`:''}<i></i></div>`;
// toucher une pièce : la tenue s'essaie dans la garde-robe, la vaisselle se choisit dans son rayon
function prVers(p,f){ const R={p:ui.panel,t:ui.tab,y:$('#mc').scrollTop,av:ui.prR}; openPanel(p); ui.prR=R; if(f) f(); renderPanel(); }
ACT.prvoir=c=>{ const a=c.split('/'); if(a[1]){ openPanel('vais'); const b=document.querySelector(`#mc [data-vs="${c}"]`); if(b){ b.scrollIntoView({block:'center'}); b.classList.add('bpIci'); } return; }
 const [pk,z,k]=c.split(':'), x=tnPiece(z,k,pk); if(!x) return; const T=tnTous(), q=pk?T.find(y=>y.s.pk===pk):T.find(y=>!y.s.pk)||T[0]; if(!q) return toast('Bistrot niveau '+x.nv+' pour l’essayer.');
 prVers('hab',()=>{ ui.tnQ=q.c; ui.tnE=tnA1(z,k,pk)?null:[z,k]; ui.tnZ=pk?'x':z; }); setTimeout(tnVoir,80); };
ACT.prfiche=k=>prVers('perso',()=>{ ui.pk=k; });
ACT.prret=()=>{ const R=ui.prR||{}; openPanel(R.p||'prem',R.t||undefined); if(R.av){ ui.prR=R.av; renderPanel(); } $('#mc').scrollTop=R.y||0; };
{ const f=openPanel; openPanel=function(p){ ui.prR=null; const r=f.apply(this,arguments); if(p==='prem'){ const P=prPack(); if(P&&prS().vu!==prVuCle(P)){ prS().vu=prVuCle(P); save(); } } return r; }; }
const prRetour=h=>ui.prR?'<p class="ergoR"><button class="b alt sm" data-a="prret"><span aria-hidden="true">‹&nbsp;</span><span>Boutique premium</span></button></p>'+h.replace(/<p class="ergoR">.*?<\/p>/,''):h;
for(const k of ['hab','perso']){ const f=PANELS[k]; PANELS[k]=function(){ const r=f.apply(this,arguments); r.html=prRetour(r.html); return r; }; }

// ---------- les rayons ----------
function prUne(){ const A=prTout(), P=prPack(), N=prSuivant(), n=A.filter(x=>x.own).length; let h=`<div class="bpC"><button data-a="rbva"><small>Tes rubis</small><b>${rbPx(rbN())}</b><em>Acheter des rubis</em></button><div><small>Ta collection</small><b>${n} sur ${A.length}</b><span class="bar"><i style="width:${Math.round(100*n/A.length)}%"></i></span></div></div>`;
 if(P){ const C=prCompte(P), j=prReste(P), ok=state.level>=C.nv; h+=`<div class="bpK"><div class="bpKh"><b>${P.n}</b><em>Jusqu’au ${prJour(P.f)}</em></div><p class="bpKs">${j>1?'Encore '+j+' jours':j?'Dernier jour demain':'Dernier jour aujourd’hui'}</p>${prGrille(C.L,1)}`;
  h+=C.M.length?`<div class="bpKp"><s>${rbPx(C.plein)}</s><b>${rbPx(C.p)}</b><em>-${PR_RED} %</em></div>${ok?`<button class="b green" data-a="prpack" data-v="${P.k}" ${rbN()<C.p?'disabled':''}>${rbAtt('k'+P.k)?'Confirmer':'Acheter le pack'}</button>${rbManque(C.p)}`:`<p class="tnN">🔒 Bistrot niveau ${C.nv}</p>`}<p class="tnN">${C.M.length<C.L.length?'Tu ne paies que les pièces qui te manquent. ':''}Après cette date, chaque pièce reste en vente à son prix normal.</p>`:'<p class="pkN ok">Ce pack est à toi. Touche une pièce pour l’utiliser.</p>'; h+='</div>'; }
 h+=`<p class="bpN"><b>Prochain pack : ${N.n}</b><span>Du ${prJour(N.d)} au ${prJour(N.f)}</span></p>`;
 const k=prLibre(); if(k) h+=`<button class="pfR bpI" data-a="tab" data-v="persos"><img src="${foodThumbs['who:'+k]||''}" alt=""><span><b>Un invité premium t’attend</b><small>Gratuit, pour la journée</small></span><u>›</u></button>`;
 const H=A.filter(x=>!x.own&&prHaut(x)), B=H.filter(x=>x.p<=rbN()).sort((a,b)=>b.p-a.p), V=[...B.filter(x=>x.q==='tn').slice(0,2),...B.filter(x=>x.q==='vs').slice(0,1)], W=V.length>2?V:[...V,...B.filter(x=>!V.includes(x))].slice(0,3);
 if(W.length) h+=prTitre('À ta portée')+prGrille(W); else if(H.length) h+=prTitre('À découvrir')+prGrille(H.sort((a,b)=>a.p-b.p).slice(0,3));
 const nx=Math.min(99,...A.filter(x=>!x.own&&!prHaut(x)).map(x=>x.nv)); if(nx<99) h+=prTitre('Au niveau '+nx)+prGrille(A.filter(x=>!x.own&&x.nv===nx).slice(0,3));
 return h+'<p class="sub">Ici, tout se paie en rubis. 100 rubis valent environ 1 €. Ce que tu achètes est à toi pour toujours.</p>'; }
// qui peut venir aujourd'hui, à tour de rôle (personne si un invité est déjà là, prévu, ou passé il y a peu)
const PR_PERS=PK_K.filter(k=>PK[k].pr);
function prLibre(){ if(pkInvJ()||pkS().inv||state.staff.some(s=>s.inv)) return null; const L=PR_PERS.filter(k=>state.level>=pkNv(k)&&!pkAt(k)&&!pkS().o[k]); return L.length?L[dayNow()%L.length]:null; }
function prPersos(){ const P=pkS(), libre=!!prLibre(), j=pkInvJ(), ici=state.staff.find(s=>s.inv);
 let h=`<p class="bpE ${libre?'ok':''}">${ici?PK[ici.pk]?PK[ici.pk].nom+' travaille chez toi jusqu’à ce soir.':'Un invité à la fois':P.inv&&PK[P.inv]?PK[P.inv].nom+' arrive demain matin.':libre?'Choisis ton invité : il vient pour la journée, gratuitement.':state.level<PK_NIVP?'Les invités arrivent au niveau '+PK_NIVP+'.':j>1?'Prochaine invitation dans '+j+' jours':'Prochaine invitation demain'}</p><div class="bpL">`;
 h+=PR_PERS.slice().sort((a,b)=>pkNv(a)-pkNv(b)).map(k=>{ const p=PK[k], lk=state.level<pkNv(k), s=pkAt(k); return `<div class="bpP ${lk?'lk':''}" style="--c:${SAGA_WHO[k][1]}"><img src="${foodThumbs['who:'+k]||''}" alt=""><div><b>${p.nom}</b><small>${p.m}</small><p><strong>${p.tn}</strong><span>${p.td}</span></p><div class="bpB">${lk?`<small>🔒 Niveau ${pkNv(k)}</small>`:`${P.o[k]?'<em class="bpT">À toi</em>':''}${s||!libre||P.o[k]?'':`<button class="b sm green" data-a="pkinv" data-v="${k}">${pkTard()?'Inviter demain':'Inviter'}</button>`}<button class="b sm alt" data-a="prfiche" data-v="${k}">Sa fiche</button>`}</div></div></div>`; }).join('');
 return h+'</div><p class="sub">Pour garder un personnage pour toujours, ouvre sa fiche : il coûte 300 rubis.</p>'; }
const PR_Z={h:'Hauts',t:'Tabliers',c:'Coiffes',n:'Autour du cou',a:'Détails'};
function prTenues(){ const x=ui.prX==='x'; let h=`<div class="tnZ bpZ" role="group" aria-label="Pièces"><button class="${x?'':'on'}" data-a="prx" data-v="t" aria-pressed="${!x}">Toute l’équipe</button><button class="${x?'on':''}" data-a="prx" data-v="x" aria-pressed="${x}">Habits exclusifs</button></div>`;
 if(x) h+='<p class="sub">Un habit exclusif ne va qu’à son personnage. Le premier est offert.</p>'+Object.keys(TN_X).map(k=>{ const L=prExcl(k); for(const y of L) if(!prHaut(y)) y.own=false; return `<div class="bpX"><img src="${foodThumbs['who:'+k]||''}" alt=""><b>${PK[k].nom}</b></div>`+prGrille(L); }).join('');
 else h+='<p class="sub">Touche une pièce pour l’essayer. Une fois achetée, toute l’équipe peut la porter.</p>'+Object.keys(PR_Z).map(z=>{ const L=prEquipe(z); return prTitre(PR_Z[z],L)+prGrille(prTri(L)); }).join('');
 return h; }
ACT.prx=v=>{ ui.prX=v; sfx('pop'); };
TABS.prem=[['une','À la une'],['persos','Personnages'],['tenues','Tenues']];
PG_G.prem={n:'Boutique premium',L:[['prem'],['vais','La vaisselle']]};
ICONS.prem='<path d="M6.500 4h11L21 9.500 12 20 3 9.500z"/><path d="M3 9.500h18M9 9.500L12 20l3-10.500L12 4z"/>';
PICON.prem=['prem','#ffe9a3','#e0a52c','#8a5a10'];
PANELS.prem=()=>({title:'Boutique premium',html:ui.tab==='persos'?rbBarre()+prPersos():ui.tab==='tenues'?rbBarre()+prTenues():prUne()});
// le bandeau du menu Plus (src/plus.js)
function prBandeau(){ if(state.level<PR_NIV) return ''; const P=prPack(), neuf=P&&(RB_OUVERT||rbEssai())&&prS().vu!==prVuCle(P), ach=P&&(RB_OUVERT||rbEssai())&&prCompte(P).M.length; return `<button class="pfR bpM" data-a="go" data-v="prem">${pgIco(['','',...PICON.prem])}<span><b>Boutique premium</b><small>${ach?'Promo jusqu’au '+prJour(P.f):'Personnages, tenues et vaisselle'}</small></span>${neuf?'<em>Nouveau</em>':''}<u>›</u></button>`; }

// ---------- les photos des tenues, une par une, dès que la fenêtre est là ----------
let prOn=false;
function prPhotos(){ const i=ui.panel==='prem'&&tnPret()?document.querySelector('#mc img[data-pr]:not([src])'):null; if(!i){ prOn=false; return; } setTimeout(prPhotos,50); if(document.hidden||scBusy()||BUST.shots||(BUST.wait&&!bustPoll(.35))) return;
 const [pk,z,k]=i.dataset.pr.split(':'), s=prMan({pk}); try{ bustInit(); bustSize(224,224); const u=tnVignette(s,z,k,224,224); tnVue.vig[tnBaseK(s)+z+k]=u; i.src=u; }catch(e){ console.warn('boutique',e); i.removeAttribute('data-pr'); } }
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments); if(ui.panel==='prem'&&!prOn){ prOn=true; setTimeout(prPhotos,60); } return r; }; }

// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function prInit(vieux){ if(state.pr!==undefined&&(!state.pr||typeof state.pr!=='object'||Array.isArray(state.pr))) delete state.pr; if(state.pr95) return ''; state.pr95=1; return vieux?'<div class="row"><div class="emo">💎</div><div class="info"><div class="t">La Boutique premium ouvre</div><div class="sub">Personnages, tenues et vaisselle au même endroit, avec des packs à prix réduit à certaines dates. C’est dans Plus, à partir du niveau 4.</div></div></div>':''; }
