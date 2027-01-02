/* =========================================================
   LES PERSONNAGES À COLLECTIONNER (v0.99.51)
   ---------------------------------------------------------
   Demande d'un joueur : « beaucoup de personnages pour les chefs, pour les serveurs, le staff et tout, et des personnages premium ».
   Première série : trois qui se gagnent en jouant, trois premium. Chacun a son visage, sa tenue, son histoire et UN talent, en plus
   des neuf compétences de son métier (src/evolution.js).
   Deuxième série : six de plus (apparence dans src/persos2.js), qui se montrent plus tard (`nv`, le niveau du restaurant).
   Pour en ajouter un : une fiche dans PK, son apparence dans WHO_LOOK (id à part), son visage dans PORTRAIT, sa couleur dans
   SAGA_WHO, ses répliques dans PK_DIT ; puis tools/vignettes.py pour son portrait.
   ========================================================= */
// ---------- qui ils sont ----------
Object.assign(SAGA_WHO,{ mado:['Mado','#c2447c'], amina:['Aminata','#d96a1e'], basile:['Basile','#2f4f8a'], victo:['Victoire','#a3782a'], dorian:['Dorian','#5a4a86'], nino:['Nino','#8e2740'] });
// hd : ce que la tenue du métier ne dit pas (elle a le dernier mot, voir hdSpec)
Object.assign(WHO_LOOK,{
 mado:{id:9989,role:'cleaner',outfit:{skin:'#f0bf9b',hairC:'#b5492c',hair:'curly',top:'#ea7fa6',bottom:'#8a5676',shoes:'#ffffff',hat:'cap',extras:['bib'],accent:'#fff3e2',w:1.09,h:.97},
  hd:{apC:'#fff3e2',glove:'#f7cf3a',bot:'skirt',eye:'#4f7a4a',pois:'#ffffff',smile:2}},
 amina:{id:9993,role:'chef',outfit:{skin:'#7d4c30',hairC:'#1d1612',hair:'short',top:'#fffaf0',bottom:'#2c3f63',shoes:'#e07a2e',hat:null,extras:[],accent:'#f07f2e',w:1,h:1},
  hd:{sl:'short',apron:'bib',apC:'#2f66a8',neckw:null,btn:0,hatB:'#ffd24a',eye:'#3a2616',smile:2}},
 basile:{id:9997,role:'waiter',outfit:{skin:'#f0c6a0',hairC:'#e9e6e0',hair:'short',top:'#2b4676',bottom:'#22345a',shoes:'#15161c',hat:'cap',extras:[],accent:'#243a63',w:1.04,h:1.02},
  hd:{sl:'long',col:'ring',vest:null,sleeveC:null,neckw:null,btn:-4,btnC:'#e6bd55',lis:'#e6bd55',galon:'#e6bd55',apron:'long',apC:'#f7f3ea',glove:'#ffffff',hatB:'#c8963e',eye:'#3f6f9f',smile:1}},
 victo:{id:10001,role:'chef',outfit:{skin:'#f4d2b6',hairC:'#e6e1d6',hair:'bun',top:'#26262f',bottom:'#191a20',shoes:'#15161c',hat:'toque',extras:['buttons'],accent:'#d9ab45',w:.98,h:1.05},
  hd:{neckw:null,btn:-4,btnC:'#e6bd55',lis:'#e6bd55',galon:'#e6bd55',apC:'#15161c',hatB:'#e6bd55',etoile:'#ffd76a',eye:'#5f6b78',smile:0}},
 dorian:{id:10005,role:'waiter',outfit:{skin:'#c98f66',hairC:'#1b1b22',hair:'slick',top:'#ffffff',bottom:'#565866',shoes:'#0f1014',hat:null,extras:['vest','bowtie'],accent:'#1c1d26',w:1,h:1.06},
  hd:{vest:'#1c1d26',vlow:.1,lap:true,sleeveC:'#1c1d26',tails:1,meche:1,rose:'#cf2f45',glove:'#ffffff',apron:null,neckC:'#fffdf6',eye:'#4a2f1a',smile:1}},
 nino:{id:10009,role:'barman',outfit:{skin:'#dda57d',hairC:'#3a2318',hair:'short',top:'#eaa93a',bottom:'#2f2c38',shoes:'#7a4326',hat:null,extras:[],accent:'#8e2740',w:1,h:1.01},
  hd:{sl:'short',col:'flaps',vest:null,btn:3,neckw:null,susp:'#2f7a5c',torch:'#fdfcf7',apron:'long',apC:'#2a2833',hatB:'#f3e2b8',eye:'#3a2616',smile:2}},
});
Object.assign(PORTRAIT,{
 mado:{age:2,fem:1,hair:'curly',hat:'foulard',hatc:'#1fa3a6',expr:'grin',lips:'#c2314f',ear:'#e8c46a',wr:1},
 amina:{age:0,fem:1,hair:'buzz',hat:'turban',hatc:'#f07f2e',expr:'smile',ear:'#e8c46a',lips:'#a8324a'},
 basile:{age:2,hair:'short',hat:'kepi',hatc:'#243a63',expr:'warm',mous:'bushy',wr:1},
 victo:{age:1,fem:1,hair:'bun',hat:'toque',expr:'smirk',lips:'#b3202f',ear:'#e8c46a'},
 dorian:{age:1,hair:'slick',expr:'smile',brow:1,mous:'small'},
 nino:{age:0,hair:'short',hat:'fedora',hatc:'#8e2740',expr:'grin',beard:1},
});
EV_IC.mus='M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z';

// ---------- les fiches ----------
// Ceux qui se gagnent arrivent un par un (3, 5, 7, 9, 11, 13, puis 14 pour Ondine) : au début, il y en a peu.
// nv niveau où il se montre (3 par défaut, 5 pour un premium), r métier, m titre, b histoire, ic/tn/td talent (icône, nom, effet), gl/n/v objectif (texte, combien, où on en est), pr premium
const PK={
 mado:{nom:'Mado',r:'cleaner',m:'Agente d’entretien',b:'Trente ans ouvreuse au music-hall. Elle connaît tous les refrains, et aucune tache ne lui résiste.',
  ic:'mus',tn:'Refrain',td:'Elle chante en travaillant : toute la salle patiente 15 % plus longtemps.',gl:'Éponge 30 flaques',n:30,v:()=>aI('spill')},
 amina:{nv:5,nom:'Aminata',r:'chef',m:'Cuisinière de rue',b:'Son camion bleu a nourri tous les marchés de Paris. Elle cuisine vite, fort, et avec le sourire.',
  ic:'flame',tn:'Et hop !',td:'Un plat sur quatre est prêt deux fois plus vite.',gl:'Vends 120 plats du jour',n:120,v:()=>aT('pdj')},
 basile:{nv:7,nom:'Basile',r:'waiter',m:'Serveur',b:'Vingt-cinq ans serveur au wagon-restaurant. Il n’a jamais eu une minute de retard.',
  ic:'clock',tn:'Toujours à l’heure',td:'Dès qu’un client attend un peu, il presse le pas : 40 % plus vite.',gl:'Sers 1 200 clients',n:1200,v:()=>aT('served')},
 victo:{pr:1,nom:'Victoire',r:'chef',m:'Cheffe étoilée',b:'Trois étoiles, un palais redoutable, et une veste noire que personne n’a jamais vue tachée.',
  ic:'star',tn:'Plat de maître',td:'Ses plats rapportent 20 % de plus, et les clients repartent plus contents.'},
 dorian:{pr:1,nom:'Dorian',r:'waiter',m:'Maître d’hôtel',b:'Il a servi trois présidents et une reine. Il ne dit jamais lesquels.',
  ic:'hand',tn:'Gants blancs',td:'Ses tables laissent 30 % de pourboire en plus, et il porte deux plats à la fois.'},
 nino:{pr:1,nom:'Nino',r:'barman',m:'Barman jongleur',b:'Champion de jonglage de bouteilles. Il n’en a cassé qu’une, et il en parle encore.',
  ic:'glass',tn:'Le grand numéro',td:'Plusieurs fois par service, il jongle au comptoir : toute la salle retrouve la patience.'},
 // deuxième série
 perri:{nv:9,nom:'Perrine',r:'barman',m:'Herboriste',b:'Elle cueille à l’aube et fait ses sirops elle-même. Son tilleul endormirait un accordéon.',
  ic:'leaf',tn:'Sirops maison',td:'Ses boissons rapportent moitié plus, et le client laisse 10 % de pourboire en plus.',gl:'Sers 400 boissons',n:400,v:()=>aT('drinks')},
 honor:{nv:11,nom:'Honoré',r:'chef',m:'Cuisinier de paquebot',b:'Trente ans de cuisine en haute mer. Huit cents couverts par soir, même par gros temps.',
  ic:'ancre',tn:'Tous sur le pont !',td:'Dès que quatre plats sont en commande, toute la cuisine travaille 25 % plus vite.',gl:'Lance 10 coups de feu',n:10,v:()=>aT('rushes')},
 touss:{nv:13,nom:'Toussaint',r:'waiter',m:'Serveur magicien',b:'Il faisait disparaître des colombes. Maintenant, il fait disparaître l’attente.',
  ic:'carte',tn:'Tour de cartes',td:'Il prend la commande avec un tour de cartes : le client retrouve toute sa patience et laisse 15 % de pourboire en plus.',gl:'Apaise 15 réclamations',n:15,v:()=>aI('complain')},
 // celle du niveau 20 (v0.99.77, src/paliers.js) : elle se montre dès le niveau 14, pour donner envie
 ondin:{nv:14,nom:'Ondine',r:'cleaner',m:'Gardienne de phare',b:'Vingt ans seule en haut d’un phare breton. Elle note tout dans son carnet, même la soupe du mardi.',
  ic:'phare',tn:'Carnet de bord',td:'Elle note les bonnes idées de toute l’équipe : tu gagnes 10 % d’expérience en plus.',gl:'Atteins le niveau 20',n:20,v:()=>state.level},
 celes:{nv:8,pr:1,nom:'Célestine',r:'chef',m:'Cheffe pâtissière',b:'Ses macarons ont fait pleurer un ministre. Elle garde la recette dans sa toque.',
  ic:'macaron',tn:'Double fournée',td:'Ses plats rapportent 18 % de plus, et elle en sort deux à la fois quand un autre client attend le même.'},
 palom:{nv:8,pr:1,nom:'Paloma',r:'waiter',m:'Danseuse de tango',b:'Championne de tango. Avec un plateau dans chaque main, elle n’a jamais manqué un pas.',
  ic:'danse',tn:'Pas de tango',td:'Elle marche 20 % plus vite, et chaque plat qu’elle sert redonne de la patience aux tables voisines.'},
 eloi:{nv:8,pr:1,nom:'Éloi',r:'cleaner',m:'Inventeur',b:'Il a inventé le balai à musique et la serpillière à ressort. Seule la deuxième fonctionne.',
  ic:'wrench',tn:'Machine à tout faire',td:'Il règle seul les flaques et les pannes, et ses tables brillent : 20 % de pourboire en plus.'},
};
const PK_K=Object.keys(PK), PK_NIV=3, PK_NIVP=5, PK_PAUSE=3, pkNv=k=>PK[k].nv||(PK[k].pr?PK_NIVP:PK_NIV);      // la collection s'ouvre au niveau 3, les premium au niveau 5 ; un invité tous les trois jours
const PK_T=[{n:'Personnage',sp:1.22,wage:230},{n:'Premium',sp:1.3,wage:230}];      // rythme d'un Expert ou un peu mieux, salaire d'un Confirmé
const pkDe=s=>s&&s.pk&&PK[s.pk]||null, pkTier=s=>PK_T[pkDe(s).pr?1:0], pkMet=s=>pkDe(s)?pkDe(s).m:ROLES[s.role].n;
// o : gagnés (jour), r : au repos (leur fiche d'employé les attend), vu : déjà présentés, gd : jour du dernier invité, inv : invité attendu demain
const pkS=()=>{ const P=state.pk&&typeof state.pk==='object'?state.pk:(state.pk={}); for(const k of ['o','r','vu']) if(!P[k]||typeof P[k]!=='object') P[k]={}; return P; };
const pkAt=k=>state.staff.find(s=>s.pk===k)||null, pkA=k=>crew.some(a=>a.s.pk===k);
// se montre-t-il ? son niveau est atteint, ou la partie le voyait déjà avant que les arrivées soient étalées (P.vis)
const PK_AVANT={mado:3,amina:3,basile:3,perri:6,honor:6,touss:6}, pkMontre=k=>state.level>=pkNv(k)||(Array.isArray(pkS().vis)&&pkS().vis.includes(k))||!!pkS().o[k];
const pkGagnes=()=>PK_K.filter(k=>!PK[k].pr&&pkS().o[k]).length;
// la place d'honneur : le premier personnage ne compte pas dans la limite de l'équipe, un invité d'un jour non plus
function pkPlace(){ let n=0, h=0; for(const s of state.staff) if(pkDe(s)){ if(s.inv) n++; else h=1; } return n+h; }
const pkLibre=()=>!state.staff.some(s=>pkDe(s)&&!s.inv)||state.staff.length<maxStaff();

// la fenêtre de passage de niveau dit que la collection s'ouvre
const pkNiveau=L=>[...PK_K.some(k=>!PK[k].pr&&pkNv(k)===L)?['👥 Un personnage à gagner : ouvre Équipe']:[],...PK_K.some(k=>PK[k].pr&&pkNv(k)===L)?['👥 Des personnages premium, en invités gratuits : ouvre Équipe']:[]];

// ---------- entrer dans l'équipe, en sortir ----------
function pkFiche(k){ const P=pkS(), p=PK[k], o=WHO_LOOK[k].outfit; let s=P.r[k]; delete P.r[k];
 if(!s||s.pk!==k) s={id:state.nid++,name:p.nom,role:p.r,xp:p.pr?75:50,ev:p.pr?EV_NEED[4]:EV_NEED[2],skin:o.skin,hair:o.hairC,body:o.top,hs:1,pk:k};
 s.role=p.r; s.q=2; if(state.staff.some(x=>x!==s&&x.id===s.id)) s.id=state.nid++; if(s.d0===undefined) s.d0=dayNow(); s.mo=90; delete s.quit; delete s.off; return s; }
function pkEntre(k,inv){ if(!PK[k]||pkAt(k)) return null; const s=pkFiche(k); if(inv){ s.inv=dayNow(); s.gn=0; s.gp=0; s.gb=0; evAutoOne(s); } else delete s.inv;
 state.staff.push(s); const a=mkCrew(s); crew.push(a); assignHomes();
 if(s.role==='chef'&&a.home){ a.x=a.fx=a.home[0]; a.y=a.fy=a.home[1]; } else { a.x=a.fx=DX; a.y=a.fy=S; a.idle=3; }
 sparkle(a.fx,a.fy,14,'#ffe08a'); save(); try{ hud(); badgeUpd(); }catch(e){} return s; }
// `garde` : il va au repos, avec tout ce qu'il a appris
function pkSort(s,garde){ const a=crew.find(c=>c.s===s); try{ if(a) evFree(a); }catch(e){ console.warn(e); } if(!garde) evBack(s);
 state.staff=state.staff.filter(x=>x!==s); crew=crew.filter(c=>c.s!==s); if(garde){ delete s.inv; pkS().r[s.pk]=s; } try{ assignHomes(); }catch(e){} save(); try{ hud(); badgeUpd(); }catch(e){} }

// ---------- leurs mots ----------
const PK_DIT={
 mado:{in:[['mado/grin','Bonjour, bonjour ! On m’a dit qu’ici, {{le patron éponge tout seul|la patronne éponge toute seule}}. Ça, c’est fini.'],['o/warm','Mado ! Trente ans ouvreuse au music-hall, et pas une miette entre les rangées.'],['mado','Je frotte, je chante, et les clients oublient qu’ils attendent. C’est mon truc. Où est le balai ?']]},
 amina:{in:[['amina/grin','C’est toi, {{le patron|la patronne}} ? Toute la rue parle de ton plat du jour. Aminata. Le camion bleu, au marché, c’était moi.'],['o/smile','Quarante assiettes à l’heure, avec deux feux et une glacière. Je l’ai vue faire.'],['amina','Avec une vraie cuisine, imagine. Un plat sur quatre, je te le sors deux fois plus vite. Et hop !']]},
 basile:{in:[['basile/warm','Mes respects, {{patron|patronne}}. Basile, vingt-cinq ans de wagon-restaurant. Il paraît que la maison ne désemplit pas.'],['o/warm','Il n’a renversé qu’un seul café de toute sa carrière. Dans un virage.'],['basile','Un client qui attend, c’est un train qui va partir. Et je n’ai jamais raté un train.']]},
 victo:{in:[['victo/smirk','On m’a invitée pour la journée. Bien. Montre-moi tes feux, et range-moi ce persil.'],['o/oh','Victoire en personne… Ses assiettes se vendent plus cher rien qu’à les regarder.']],
  out:'« Petite cuisine, bons produits, une équipe qui tient debout. J’ai vu bien pire avec deux étoiles. »'},
 dorian:{in:[['dorian','Bonjour. J’ai pris la liberté de repasser les nappes. Dorian, maître d’hôtel. Je suis à vous pour la journée.'],['o/smile','Des gants blancs, ici ! Les clients vont laisser des pourboires comme au palace.']],
  out:'« Une maison charmante. J’ai laissé un plan de table et trois conseils. Rappelez-moi quand vous voulez. »'},
 nino:{in:[['nino/grin','Salut la compagnie ! Nino. Donnez-moi trois bouteilles, et reculez d’un pas.'],['o/oh','D’un pas seulement ?']],
  out:'« Zéro bouteille cassée ! Bon, une. Mais elle était vide. »'},
 perri:{in:[['perri/warm','Bonjour. Perrine. On m’a dit qu’ici, les verres se vident plus vite qu’ils ne se remplissent.'],['o/smile','Ses sirops ! Le quartier traversait trois rues pour une menthe à l’eau.'],['perri','Sureau, verveine, tilleul. Je cueille à l’aube, je sers à midi. Vous permettez que je pousse les bouteilles ?']]},
 honor:{in:[['honor/grin','Permission de monter à bord ? Honoré, trente ans de cuisine en haute mer. On dit que chez toi, le coup de feu ne fait peur à personne.'],['o/warm','Huit cents couverts par soir, et le bateau penchait.'],['honor','Une cuisine, c’est un équipage. Quand les bons s’empilent, je crie, et tout le monde rame ensemble. Tous sur le pont !']]},
 touss:{in:[['touss/grin','Mesdames, messieurs… Toussaint. Pensez à un plat. Non, ne dites rien. L’omelette ?'],['o/oh','Je pensais à l’omelette !'],['touss','Un client fâché, c’est un spectateur qui s’ennuie. Une carte, un sourire, et il a oublié l’heure.']]},
 ondin:{in:[['ondin/smile','Bonsoir. Ou bonjour. Là-haut, on finit par confondre. Ondine, vingt ans de phare.'],['o/oh','Ondine ! Le phare s’est arrêté ?'],['ondin/warm','Il tourne tout seul, maintenant. Alors je cherche une autre lumière à garder. La tienne se voit de loin.'],['ondin','J’ai mon seau, ma lanterne et mon carnet. Je note tout ce qui marche, et je vous le relis le soir.']]},
 celes:{in:[['celes/smile','Coucou ! Célestine. J’ai apporté mes moules, mes poches et trois kilos de sucre. Je m’installe où ?'],['o/oh','Trois kilos ? Pour une seule journée ?']],
  out:'« Il ne reste plus un gramme de sucre. C’était une très bonne journée. »'},
 palom:{in:[['palom/smirk','Paloma. Écartez un peu les chaises : je ne marche pas, je danse.'],['o/smile','Championne de tango ! Regarde bien ses pieds. Enfin, si tu arrives à les suivre.']],
  out:'« Belle piste. La table du fond est un peu près, mais elle danse bien. »'},
 eloi:{in:[['eloi/smile','Bonjour ! Éloi, inventeur. Ne touchez pas à la valise, elle n’est pas encore stable.'],['o/oh','La dernière fois, il a fallu décrocher le balai du plafond.']],
  out:'« Rien n’a explosé ! J’ai aussi réglé votre horloge. Enfin, je crois. »'},
};

// ---------- le fil du jeu : objectifs atteints, arrivées, invités ----------
let pkT=0, pkCalmeT=0, pkAtt=0, pkAuto=!navigator.webdriver;      // pkAuto : les arrivées toutes seules (coupées pour les robots de test, sauf ceux qui les vérifient)
// un moment tranquille : pas de fenêtre, pas de coup de feu, pas d'imprévu, pas de mise en place
// (au bout de trois quarts de minute d'attente, un imprévu en cours ne compte plus : dans une salle pleine, il y en a toujours un)
function pkCalmeOk(){ return mode==='play'&&!warming&&!cine&&!titleOn&&!ui.panel&&!modalQ.length&&!scBusy()&&!rush&&!visit.on&&!(typeof mgOn!=='undefined'&&mgOn)&&!mepOn()&&state.tuto&&!(typeof ev!=='undefined'&&ev)&&(pkAtt>45||!incs.some(I=>!I.done)); }
function pkTic(){ const t=performance.now(); if(t-pkT<800||!pkAuto) return; const dt=Math.min(2,(t-pkT)/1000); pkT=t; if(!state||!state.tuto||visit.on||VZ.on||VZ.bag||warming||cine||titleOn) return; const P=pkS();
 for(const k of PK_K){ const p=PK[k]; if(!p.pr&&!P.o[k]&&pkMontre(k)&&p.v()>=p.n){ P.o[k]=dayNow(); save(); } }
 // qui attend à la porte ? l'invité prévu hier, un personnage gagné, ou la toute première visite d'un premium (une surprise d'Odette)
 const d=dayOf(), k=PK_K.find(k=>P.o[k]&&!P.vu[k]); let f=null;
 if(P.inv&&!d.night&&!d.closing&&gameHour()<15) f=()=>{ const q=P.inv; delete P.inv; pkInvite(q); };
 else if(k) f=()=>pkArrive(k);
 else if(palSurp()) f=palFete;
 else if(state.level>=PK_NIVP&&P.gd===undefined&&!P.inv&&!P.sur&&dayNow()>=6&&!pkTard()&&gameHour()<13&&!state.staff.some(s=>s.inv)) f=()=>{ P.sur=1; pkInvite('victo',[['o/smile','Une vieille connaissance passe la journée à Paris. Elle cherche une cuisine où s’occuper les mains. J’ai pensé à la tienne.']]); };
 if(!f){ pkAtt=0; pkCalmeT=0; return; } pkAtt+=dt; if(!pkCalmeOk()){ pkCalmeT=0; return; } pkCalmeT+=dt; if(pkCalmeT<6) return;
 pkCalmeT=-60; pkAtt=0; f(); }      // (une minute au moins avant l'arrivée suivante)
// un personnage gagné se présente, puis se met au travail s'il y a de la place (il y en a toujours pour le premier)
function pkArrive(k){ const P=pkS(), p=PK[k]; P.vu[k]=dayNow(); let place=!!pkAt(k); if(!place){ if(pkLibre()){ pkEntre(k); place=true; } else P.r[k]=pkFiche(k); } save(); sfx('level'); vib(30);
 say(PK_DIT[k].in,'Nouveau personnage',()=>toast(place?p.nom+' rejoint l’équipe.':p.nom+' t’attend dans Équipe, puis Personnages.'),['★ '+p.nom+' rejoint ta collection']); }
// un premium vient pour la journée : gratuit, hors limite, et son métier au mieux
function pkInvite(k,avant){ const P=pkS(), p=PK[k]; if(!p||!p.pr||P.o[k]||pkAt(k)||state.staff.some(s=>s.inv)) return; P.gd=dayNow(); if(!pkEntre(k,1)) return; sfx('level'); vib(30);
 if(!P.vu[k]){ P.vu[k]=dayNow(); say((avant||[]).concat(PK_DIT[k].in),'Invité du jour',avant?()=>toast(p.nom+' est là jusqu’à ce soir. Sa fiche : Équipe, puis Personnages.'):null,['★ '+p.nom+' est là jusqu’à ce soir']); } else toast(p.nom+' est là jusqu’à ce soir.'); save(); }
const pkInvJ=()=>{ const P=pkS(); return P.gd===undefined?0:Math.max(0,P.gd+PK_PAUSE-dayNow()); };      // jours avant la prochaine invitation
const pkTard=()=>{ const d=dayOf(); return !!(d.night||d.closing||gameHour()>=15); };      // trop tard pour aujourd'hui : il viendra demain matin
// le soir : l'invité salue, avec ce que sa journée a apporté
function pkSoir(){ for(const s of state.staff.filter(s=>s.inv)){ const p=pkDe(s), k=s.pk, n=s.gn||0, g=s.gp||0; delete s.inv; pkSort(s); if(!p) continue;
  const L=[n?p.r==='chef'?n+' plat'+(n>1?'s':'')+' en cuisine':p.r==='barman'?n+' boisson'+(n>1?'s':'')+' et numéro'+(n>1?'s':''):p.r==='cleaner'?n+' coup'+(n>1?'s':'')+' de propre':n+' service'+(n>1?'s':'')+' en salle':'',g?'+'+fmt(g)+' pièces grâce à son talent':'',s.gb?s.gb+' plat'+(s.gb>1?'s':'')+' sorti'+(s.gb>1?'s':'')+' en double':''].filter(Boolean);
  queueModal(()=>({title:'Au revoir, '+p.nom,html:`<div class="tmC"><div class="tmP" style="border-color:${SAGA_WHO[k][1]}"><img src="${foodThumbs['who:'+k]||''}" alt=""></div><div><b style="color:${SAGA_WHO[k][1]}">${p.nom}, ${p.m.toLowerCase()}</b><p>${scT(PK_DIT[k].out)}</p></div></div>`+
   (L.length?`<div class="pkBil">${L.map(x=>`<span>${x}</span>`).join('')}</div>`:'')+`<p class="center sub">Les personnages premium pourront bientôt rester pour de bon. Ce sera un achat ; rien n’est à payer aujourd’hui.</p><p class="center"><button class="b green" data-a="close">À bientôt !</button></p>`})); } }

// ---------- les talents ----------
const pkCalm=()=>pkA('mado')?.87:1;                                             // Mado : la patience baisse plus lentement (elle dure 15 % de plus), à table comme dans la file
{ const f=patRate; patRate=function(){ return f()*pkCalm(); }; }
// Basile : il presse le pas vers un client qui commence à attendre
function pkPas(a){ if(!a.s||a.s.pk!=='basile') return 1; const j=a.job; let v=false; if(j) for(const c of [j.o&&j.o.c,j.d&&j.d.c,j.c].concat(j.cs||[],j.ms||[])) if(c&&!c.dead&&c.pat!==undefined&&c.pat<70){ v=true; break; } a.pkV=v; return v?1.4:1; }
// Aminata : un plat sur quatre, toutes ses étapes en deux fois moins de temps
function pkHop(a){ if(!a.s||a.s.pk!=='amina') return 1; const o=a.job&&a.job.o; if(!o) return 1;
 if(o.pkh===undefined){ a.s.hp=((a.s.hp||0)+1)%4; o.pkh=a.s.hp===0?1:0; if(o.pkh&&!warming){ floatAt(a.fx,a.fy-.5,'Et hop !','#b8540f'); sparkle(a.fx,a.fy,8,'#ffb45a'); } } return o.pkh?.5:1; }
// ---- deuxième série ----
const pkIs=(s,k)=>!!s&&s.pk===k;
// Perrine : ses boissons rapportent moitié plus, et 10 % de pourboire
{ const f=drinkPay; drinkPay=function(c){ const v=f(c), a=v?evBar(c):null; return a&&pkIs(a.s,'perri')?Math.max(v+1,Math.round(v*1.5)):v; }; }
{ const f=evTip; evTip=function(c){ const a=evBar(c); return f(c)+(a&&pkIs(a.s,'perri')?.1:0); }; }
// Honoré : toute la cuisine presse le pas dès que quatre plats sont en commande
const pkPont=()=>pkA('honor')&&orders.filter(o=>!o.cancel&&(o.st==='wait'||o.st==='cooking')).length>=4;
{ const f=pkHop; pkHop=function(a){ const m=f(a); if(!pkPont()) return m; const h=crew.find(c=>c.s.pk==='honor'); if(!warming&&simT-(h.pkC===undefined?-99:h.pkC)>45){ h.pkC=simT; floatAt(h.fx,h.fy-.5,'Tous sur le pont !','#2f5f9a'); sparkle(h.fx,h.fy,8,'#9ecbff'); } return m/1.25; }; }
// Toussaint : le client dont il prend la commande retrouve toute sa patience
{ const f=placeOrder; placeOrder=function(c){ const r=f.apply(this,arguments); if(pkIs(c.evW,'touss')){ c.pat=100; c.hop=.45; if(!warming){ floatAt(c.fx,c.fy-.5,pick(['♠','♥','♦','♣']),'#6a3f9a'); sparkle(c.fx,c.fy,6,'#d9b3ff'); } } return r; }; }
{ const f=evTip; evTip=function(c){ return f(c)+(pkIs(c.evW,'touss')?.15:0); }; }
// Célestine : un plat posé au passe en amène un deuxième, pour un autre client qui attend le même (au plus trois plats par passe, comme pour tous)
{ const f=chefAI; chefAI=function(a,dt){ const j=a.job, o=j&&j.s==='bring'?j.o:null; f(a,dt); if(!o||a.s.pk!=='celes'||o.st!=='ready'||a.job===j) return;
  const p=orders.find(p=>p!==o&&p.st==='wait'&&!p.cancel&&!p.chef&&p.dish===o.dish); if(!p||orders.filter(x=>x.st==='ready'&&x.at===o.at).length>=3) return;
  p.chef=a; p.steps=dishSteps(p.dish); p.si=p.steps.length; p.st='ready'; p.at=o.at; p.rT=o.rT; a.s.gb=(a.s.gb||0)+1; gainStaff(a); if(!warming){ floatAt(a.fx,a.fy-.5,'Double fournée !','#d0578a'); sparkle(o.at.x,o.at.y,10,'#ffc2da'); } }; }
{ const f=evBonus; evBonus=function(c,d){ let b=f(c,d); const a=evChef(c); if(d&&a&&pkIs(a.s,'celes')){ const g=Math.max(1,Math.round(dishPrice(d)*.18)); b+=g; pkGain(a.s,g); } return b; }; }
// Paloma : les tables à moins de trois cases de l'assiette qu'elle pose retrouvent de la patience
{ const f=pkPas; pkPas=function(a){ return f(a)*(pkIs(a.s,'palom')?1.2:1); }; }
{ const f=serve; serve=function(o){ const r=f.apply(this,arguments), a=o.waiter; if(a&&pkIs(a.s,'palom')){ const c=o.c; for(const m of custs) if(m!==c&&!m.dead&&m.pat!==undefined&&m.seat&&(m.st==='wait'||m.st==='order')&&Math.hypot(m.fx-c.fx,m.fy-c.fy)<3){ m.pat=Math.min(100,m.pat+20); m.hop=.3; } if(!warming){ floatAt(a.fx,a.fy-.5,'Olé !','#c2303a'); sparkle(a.fx,a.fy,8,'#ff9a8a'); } } return r; }; }
// Ondine : 10 % d'expérience en plus (les dixièmes s'ajoutent d'une fois sur l'autre)
{ const f=addXP; let r=0; addXP=function(n){ if(n>0&&!warming&&pkA('ondin')){ r+=n*.1; const p=Math.floor(r+1e-9); r-=p; n+=p; } return f(n); }; }
// Éloi : deux fois plus vite, 20 % de pourboire aux tables qu'il a nettoyées, et les flaques comme les pannes se règlent seules
const pkPropre=a=>pkIs(a.s,'eloi')?.5:1;
{ const f=evTip; evTip=function(c){ return f(c)+(pkIs(c.evC,'eloi')?.2:0); }; }
{ const f=evAuto; evAuto=function(I,rt){ if(f(I,rt)) return true; if(I.k!=='spill'&&I.k!=='broke') return false; const a=crew.find(c=>c.s.pk==='eloi'); if(!a) return false; I.pkT=(I.pkT||0)+rt; if(I.pkT<3) return false;
  I.done=true; I.won=true; incFinish(I); const [x,y]=incCell(I); floatAt(x,y,'Réglé par '+a.s.name,'#2f9e63'); sparkle(x,y,8,'#a9f0ea'); return true; }; }
const pkGain=(s,g)=>{ if(s.inv) s.gp=(s.gp||0)+g; };
// Victoire : +20 % sur le prix de ses plats, +3 de satisfaction
{ const f=evBonus; evBonus=function(c,d){ let b=f(c,d); const a=evChef(c); if(d&&a&&a.s&&a.s.pk==='victo'){ const g=Math.max(1,Math.round(dishPrice(d)*.2)); b+=g; pkGain(a.s,g); sparkle(c.fx,c.fy,8,'#ffd76a'); } return b; }; }
{ const f=evSat; evSat=function(c){ const a=evChef(c); return f(c)+(a&&a.s&&a.s.pk==='victo'?3:0); }; }
// Dorian : +30 % de pourboire aux tables dont il a pris la commande (les deux plats à la fois : voir waiterAI dans evolution.js)
{ const f=evTip; evTip=function(c){ return f(c)+(c.evW&&c.evW.pk==='dorian'?.3:0); }; }
function pkPourb(c,tip){ const s=c.evW; if(s&&s.pk==='dorian'&&tip>0) pkGain(s,Math.max(1,Math.round(tip*.3/evTip(c)))); if(pkIs(c.evC,'eloi')&&tip>0) pkGain(c.evC,Math.max(1,Math.round(tip*.2/evTip(c)))); }
// Nino : son numéro, dès que la salle est là, une fois par minute et quart environ
const PK_NUM=75, PK_DUR=3.4;
const pkPublic=()=>custs.filter(c=>!c.dead&&c.pat!==undefined&&c.st!=='leave'&&c.st!=='pass'&&(c.y<S||c.st==='queue'));
function pkNumero(a,dt){ if(a.pkN>0){ a.pkN-=dt; a.moving=false; a.v=0; a.idle=0;
  if(!a.pkF&&a.pkN<PK_DUR*.4){ a.pkF=1; const L=pkPublic(); let n=0; for(const c of L){ c.pat=Math.min(100,c.pat+18); c.hop=.45; if(n<4&&Math.random()<.5){ n++; c.say='Bravo !'; c.sayT=1.3; } } a.s.nn=(a.s.nn||0)+1; if(a.s.inv) a.s.gn=(a.s.gn||0)+1; if(!warming){ sparkle(a.fx,a.fy,18,'#ffd76a'); sfx('level'); } }
  if(a.pkN<=0){ a.pkN=0; a.pkF=0; a.pkC=PK_NUM; } return true; }
 a.pkC=(a.pkC===undefined?20:a.pkC)-dt; if(a.pkC>0||a.job||a.detour||pkPublic().length<3) return false;
 a.pkN=PK_DUR; a.pkF=0; a.moving=false; { let x=0,y=0,n=0; for(const c of pkPublic()) if(c.y<S){ x+=c.fx; y+=c.fy; n++; } if(n) a.rotT=Math.atan2(x/n-a.fx,y/n-a.fy); } return true; }
// ce qu'on voit d'eux : la vapeur de Basile, le refrain de Mado
function pkTrace(a,dt){ const k=a.s.pk; if(warming) return;
 if(k==='basile'){ if(a.pkV&&a.moving){ a.pkP=(a.pkP||0)-dt; if(a.pkP<=0){ a.pkP=.17; const r=a.rot||0; spawnPart(GLOW,'#ffffff',a.fx+.5-Math.sin(r)*.24,.3,a.fy+.5-Math.cos(r)*.24,rnd(-.1,.1),rnd(.35,.6),rnd(-.1,.1),.6,.17,.5); } } }
 else if(k==='mado'){ a.pkM=(a.pkM===undefined?rnd(2,5):a.pkM)-dt; if(a.pkM<=0){ a.pkM=rnd(6,10); a.pkCh=2.6; a.pkQ=0; } if(a.pkCh>0){ a.pkCh-=dt; a.pkQ-=dt; if(a.pkQ<=0){ a.pkQ=.85; floatAt(a.fx+rnd(-.25,.25),a.fy-.35,pick(['♪','♫']),'#a8326a'); } } } }
{ const f=updStaff; updStaff=function(a,dt){ if(a.s.pk){ if(a.s.pk==='nino'&&pkNumero(a,dt)) return; f(a,dt); pkTrace(a,dt); } else f(a,dt); }; }
{ const f=gainStaff; gainStaff=function(a){ f(a); if(a.s.inv) a.s.gn=(a.s.gn||0)+1; }; }
{ const f=achTick; achTick=function(){ f(); pkTic(); }; }
{ const f=teamDay; teamDay=function(){ try{ pkSoir(); }catch(e){ console.warn(e); } return f.apply(this,arguments); }; }
// les trois bouteilles du numéro (faites la première fois, cachées le reste du temps)
function pkJongle(a,o,T){ const on=a.pkN>0; if(!on){ if(o.jg) o.jg.visible=false; return; }
 if(!o.jg){ const g=new THREE.Group(); for(const c of ['#3f8f5a','#c2447c','#e0a53a']){ const b=new THREE.Group(); b.add(mesh(CY(.026,.028,.1,12),M(c,{roughness:.25}),0,0,0,false),mesh(CY(.011,.022,.035,10),M(c,{roughness:.25}),0,.067,0,false),mesh(CY(.012,.012,.03,8),M('#fff6e0',{roughness:.5}),0,.098,0,false)); g.add(b); } g.position.set(0,0,.26); g.userData={mob:g.children.slice()}; o.root.add(g); o.jg=g; }      // (mob : ce qui bouge, pour soude.js)
 o.jg.visible=true; const u=PK_DUR-a.pkN, e=Math.min(1,u/.35,a.pkN/.35);
 o.jg.children.forEach((b,i)=>{ const p=((u*.95+i/3)%1), q=p/.74, h=p<.74; b.position.set(h?.21-.42*q:-.21+.42*(p-.74)/.26,.4+(h?.62*4*q*(1-q)*e:0),h?.02:.05); b.rotation.set(u*9+i*2,0,u*4+i); b.scale.setScalar(e*1.3); }); }

// ---------- partout où l'on voit l'équipe ----------
{ const f=staffImg; staffImg=function(s){ return pkDe(s)&&foodThumbs['who:'+s.pk]||f(s); }; }
{ const f=ACT.role; ACT.role=function(id){ if(pkDe(state.staff.find(s=>s.id==id))) return; return f.apply(this,arguments); }; }
{ const f=ACT.fire; ACT.fire=function(id){ if(pkDe(state.staff.find(s=>s.id==id))) return; return f.apply(this,arguments); }; }
// Équipe : le bandeau des personnages
const pkVus=()=>PK_K.filter(pkMontre);
function pkTop(){ if(state.level<PK_NIV) return ''; const P=pkS(), next=pkVus().filter(k=>!PK[k].pr&&!P.o[k]).sort((a,b)=>PK[b].v()/PK[b].n-PK[a].v()/PK[a].n)[0], prem=state.level>=PK_NIVP&&!pkInvJ()&&!P.inv&&!state.staff.some(s=>s.inv);
 const V=pkVus(), L=[...V.filter(k=>PK[k].pr).slice(-2),...V.filter(k=>!PK[k].pr).slice(-2)];
 return `<button class="pkB" data-a="pkopen"><span class="pkBf">${L.map(k=>`<img class="${PK[k].pr||P.o[k]?'':'no'}" src="${foodThumbs['who:'+k]||''}" alt="">`).join('')}</span><span class="pkBt"><b>Personnages</b><small>${prem?pkTard()?'Invite un personnage premium pour demain':'Invite un personnage premium aujourd’hui':next?PK[next].nom+' : '+pkOu(next):'Ta collection'}</small></span><i>›</i></button>`; }
const pkOu=k=>fmt(Math.min(PK[k].n,PK[k].v()))+' sur '+fmt(PK[k].n);
function pkRow(s){ const p=pkDe(s), L=evLv(s); return `<div class="row tm pk ${p.pr?'pr':''}"><button class="tmF eqP" data-a="eqva" data-v="${s.id}" aria-label="Profil" style="border-color:${SAGA_WHO[s.pk][1]}"><img src="${staffImg(s)}" alt=""></button><div class="info"><div class="t">${p.nom} · ${p.m}</div><div class="sub"><span class="tier ${p.pr?'pr':'pk'}">${p.pr?'Premium':'Personnage'}</span> niveau ${L}/10 · ${s.inv?'invité, gratuit jusqu’à ce soir':wageOf(s)+' par jour'}</div><div class="pkRt">${evIc(p.ic)}<span>${p.tn}</span></div><div class="eqR">${eqBtn(s)}${s.inv?'':evBtn(s)}</div></div></div>`; }

// ---------- la fenêtre « Personnages » ----------
PICON.perso=['team','#ffd98a','#e5a03d','#a8691a'];
// un visage de la collection : l'anneau se remplit avec l'objectif
function pkCarte(k){ const p=PK[k], P=pkS(), own=!!P.o[k], s=pkAt(k), q=own||p.pr?100:Math.min(100,Math.round(100*p.v()/p.n));
 return `<button class="pkC ${own?'ok':''} ${p.pr?'pr':''} ${s?'la':''} ${k===ui.pk?'sel':''}" data-a="pksel" data-v="${k}" aria-pressed="${k===ui.pk}" style="--c:${SAGA_WHO[k][1]};--q:${q}%"><span><img src="${foodThumbs['who:'+k]||''}" alt=""></span><b>${p.nom}</b></button>`; }
function pkGeste(k){ const p=PK[k], P=pkS(), s=pkAt(k), own=!!P.o[k];
 if(p.pr&&(!own||s&&s.inv)){ if(s) return `<p class="pkN ok">${p.nom} travaille chez toi jusqu’à ce soir.</p>`; if(P.inv===k) return `<p class="pkN ok">${p.nom} arrive demain matin.</p>`;
  const j=pkInvJ(), occ=state.staff.some(x=>x.inv)||!!P.inv; return `${occ||j?`<button class="b" disabled>${occ?'Un invité à la fois':j>1?'Prochaine invitation dans '+j+' jours':'Prochaine invitation demain'}</button>`:`<button class="b green" data-a="pkinv" data-v="${k}">${pkTard()?'Inviter demain, gratuitement':'Inviter pour la journée, gratuitement'}</button>`}`; }
 if(!own) return `<div class="pkO"><b>${p.gl}</b><span class="bar"><i style="width:${Math.min(100,Math.round(100*p.v()/p.n))}%"></i></span><em>${pkOu(k)}</em></div>`;
 if(s) return `<div class="pkA"><button class="b sm ${evOpen(s)?'green':'alt'}" data-a="evo" data-v="${s.id}">Compétences${evOpen(s)?' · '+evPlu(evPts(s),'point'):''}</button><button class="b sm alt" data-a="pkout" data-v="${k}" ${state.staff.length>1?'':'disabled'}>Mettre au repos</button></div>`;
 const ok=pkLibre(); return `<button class="b green" data-a="pkin" data-v="${k}" ${ok?'':'disabled'}>Faire entrer dans l’équipe</button><p class="pkN">${ok?'Salaire : '+tierWage(PK_T[p.pr?1:0])+' par jour.'+(state.staff.some(x=>pkDe(x)&&!x.inv)?'':' Ton premier personnage ne prend la place de personne.'):'Équipe complète : mets un autre personnage au repos, ou libère une place.'}</p>`; }
const pkEtat=k=>{ const p=PK[k], P=pkS(), s=pkAt(k); return s?[s.inv?'Jusqu’à ce soir':'Dans l’équipe','la']:P.o[k]?['Au repos','']:P.inv===k?['Demain matin','la']:null; };
PANELS.perso=function(){ const P=pkS(), K=pkVus(); if(!K.includes(ui.pk)) ui.pk=K.find(k=>pkAt(k))||K.filter(k=>!PK[k].pr&&!P.o[k]).sort((a,b)=>PK[b].v()/PK[b].n-PK[a].v()/PK[a].n)[0]||K[0]; const k=ui.pk, p=PK[k], c=SAGA_WHO[k][1], e=pkEtat(k), haut=state.level>=PK_NIVP;
 let h=`<p class="ergoR"><button class="b alt sm" data-a="evback">Toute l’équipe</button></p>
 <div class="pkG ${haut?K.filter(x=>!PK[x].pr).length>6?'g4':'':'un'}"><div><h4>À gagner en jouant</h4><div>${K.filter(x=>!PK[x].pr).map(pkCarte).join('')}</div></div>${haut?`<div class="pr"><h4>Premium</h4><div>${K.filter(x=>PK[x].pr).map(pkCarte).join('')}</div></div>`:''}</div>
 <div class="pkD ${p.pr?'pr':''}" style="--c:${c}"><div class="pkV"><img src="${foodThumbs['who:'+k]||''}" alt=""><canvas id="pkCv" aria-hidden="true"></canvas></div><div class="pkI"><b>${p.nom}</b><small>${p.m}</small><div class="pkEt">${p.pr?'<em class="pr">Premium</em>':''}${e?`<em class="${e[1]}">${e[0]}</em>`:''}</div><p>${p.b}</p></div>
 <div class="pkTal"><i>${evIc(p.ic)}</i><div><b>${p.tn}</b><span>${p.td}</span></div></div><div class="pkGe">${pkGeste(k)}</div></div>`;
 h+=haut?(p.pr&&!P.o[k]?`<p class="sub">Les personnages premium sont les meilleurs de leur métier. Ils viennent en invités, gratuitement : un tous les trois jours. Tu peux aussi en acheter un avec des rubis, pour le garder.${RB_OUVERT?'':' Les achats ne sont pas encore ouverts : rien n’est à payer aujourd’hui.'}</p>`:''):'';
 const nx=Math.min(99,...PK_K.filter(k=>!pkMontre(k)).map(pkNv)); if(nx<99) h+=`<p class="sub">Un autre personnage se montre au niveau ${nx}.</p>`;
 return {title:'Personnages',html:h}; };
ACT.pkopen=()=>{ ui.pk=null; openPanel('perso'); };
ACT.pkvoir=k=>{ ui.pk=k; openPanel('perso'); };
ACT.pksel=k=>{ ui.pk=k; pkVue.joie=1.6; sfx('pop'); };
ACT.pkin=k=>{ if(!pkS().o[k]||pkAt(k)||!pkLibre()) return; if(!pkEntre(k)) return; pkVue.joie=1.6; sfx('level'); vib(20); toast(PK[k].nom+' rejoint l’équipe.'); };
ACT.pkout=k=>{ const s=pkAt(k); if(!s||s.inv||state.staff.length<2) return; pkSort(s,1); sfx('pop'); toast(PK[k].nom+' va se reposer. Ses compétences l’attendent.'); };
ACT.pkinv=k=>{ const P=pkS(), p=PK[k]; if(!p||!p.pr||P.o[k]||state.level<pkNv(k)||pkInvJ()||P.inv||state.staff.some(s=>s.inv)||pkAt(k)) return; pkVue.joie=1.6; sfx('level');
 if(pkTard()){ P.inv=k; save(); return toast(p.nom+' arrive demain matin.'); } closeModal(); setTimeout(()=>pkInvite(k),250); };

// ---------- le personnage en 3D, vivant, dans sa fiche (le moteur des grandes scènes, voir bust.js) ----------
const pkVue={on:false,k:null,lt:0,acc:0,joie:0,tour:0};
function pkBoucle(t){ const cv=ui.panel==='perso'?document.getElementById('pkCv'):null; if(!cv||!pkVue.on){ pkVue.on=false; pkVue.k=null; if(!scBusy()) try{ BUST.slots[0].k=null; BUST.slots[0].cv=null; bustFree(); }catch(e){} return; } requestAnimationFrame(pkBoucle);
 const dt=Math.min(.2,(t-pkVue.lt)/1000||0); pkVue.lt=t; pkVue.acc+=dt; if(document.hidden||scBusy()||BUST.shots||pkVue.acc<(LITE?.07:.04)) return;
 try{ pkImage(cv,pkVue.acc); }catch(e){ console.warn('personnage',e); pkVue.on=false; cv.remove(); } pkVue.acc=0; }
function pkImage(cv,dt){ const k=ui.pk; if(!bustWant(k)){ cv.remove(); return; } BUST.T+=dt; if(!bustPoll(dt)) return;
 const dpr=Math.min(window.devicePixelRatio||1,LITE?1.4:2), W=Math.max(64,Math.round(cv.clientWidth*dpr/8)*8), H=Math.max(64,Math.round(cv.clientHeight*dpr/8)*8), s=BUST.slots[0];
 bustInit(); bustSize(W,H); if(s.cv!==cv||s.k!==k||cv.width!==W||cv.height!==H){ cv.width=W; cv.height=H; s.cv=cv; s.k=k; s.ctx=cv.getContext('2d'); s.img=s.ctx.createImageData(W,H); s.n=0; pkVue.tour=0; }
 const c=bustChar(k); if(!c.pk){ const g=c.o.mesh.geometry; g.computeBoundingBox(); const top=g.boundingBox.max.y*c.o.sc+.03; c.pk={ay:top/2-.012,ad:Math.max(top+.05,.74*H/W)/2/Math.tan(9.5*Math.PI/180)}; }
 pkVue.joie=Math.max(0,pkVue.joie-dt); pkVue.tour+=dt; bustAnim(c,dt,{act:1,on:true,side:0,ex:pkVue.joie>0?'grin':''}); c.o.root.rotation.y=.18+Math.sin(pkVue.tour*.7)*.42;
 bustRender(Object.assign({},c,c.pk),{act:1,on:1,side:0});
 if(!s.n){ bustReadNow(); bustPut(s.ctx,s.img,true); s.n=1; cv.classList.add('vis'); } else bustAsk(0); }
{ const f=renderPanel; renderPanel=function(){ const r=f.apply(this,arguments); if(ui.panel==='perso'&&!pkVue.on){ pkVue.on=true; pkVue.lt=performance.now(); requestAnimationFrame(pkBoucle); } return r; }; }

// ---------- anciennes parties ----------
// un invité ne reste jamais plus d'un jour, même si le jeu a été fermé entre-temps
function pkInit(vieux){ const P=pkS(); if(!Array.isArray(P.vis)) P.vis=vieux?Object.keys(PK_AVANT).filter(k=>state.level>=PK_AVANT[k]):[];      // les arrivées sont étalées (v0.99.77) : une partie d'avant garde ceux qu'elle voyait
 for(const s of state.staff.slice()) if(s.pk&&(!PK[s.pk]||s.inv&&s.inv<dayNow())){ state.staff=state.staff.filter(x=>x!==s); if(PK[s.pk]&&P.o[s.pk]){ delete s.inv; P.r[s.pk]=s; } }
 const n1=!state.pk51, n2=!state.pk2; state.pk51=state.pk2=1; if(vieux&&!n1&&n2&&state.level>=6) return `<div class="row"><div class="emo">🎩</div><div class="info"><div class="t">Six nouveaux personnages</div><div class="sub">Un magicien, une herboriste, un inventeur… Trois se gagnent en jouant, trois sont premium. Pour les voir : Équipe, puis Personnages.</div></div></div>`;
 return vieux&&n1&&state.level>=PK_NIV?`<div class="row"><div class="emo">🤵</div><div class="info"><div class="t">Des personnages à rencontrer</div><div class="sub">Certains se gagnent en jouant, d’autres sont premium. Chacun a son talent. Pour les voir : Équipe, puis Personnages.</div></div></div>`:''; }
