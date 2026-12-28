/* =========================================================
   LE TUTORIEL DES TROIS PREMIERS CLIENTS (v0.99.40)
   Demande : que le joueur fasse lui-même, pendant ses trois premiers clients, tous les gestes du jeu, et que l'écran reste
   bloqué sur ce qu'Odette demande.
   - 1er client : le joueur fait tout à la main (accueillir, prendre la commande, prendre le plat, servir, encaisser, pourboire,
     débarrasser, ramasser un papier). Son équipe le laisse faire.
   - 2e client : l'équipe travaille, le joueur découvre la vitesse et les bulles (cuisson, client impatient).
   - 3e client : un imprévu et la caisse (qui n'arrivent pour de bon qu'aux jours 2 et 3), puis un ingrédient trouvé dans la rue.
   - ensuite, le tour du propriétaire : la caméra, l'objectif, chaque bouton autour de l'écran, les quatre menus, le coup de feu.
   Trois sortes d'étapes :
   - à lire (bouton « Suivant ») ;
   - à faire : Odette entoure ce qu'il faut toucher, et le temps du jeu s'arrête (personne ne s'impatiente, rien ne disparaît) ;
   - à regarder : le service reprend, sans voile sur la salle, et Odette commente.
   v0.99.44 (retour d'un joueur : « tu me demandes de toucher la flamme mais tu ne me laisses pas le faire ; bloque juste les
   autres menus, mais laisse l'interaction avec le resto toujours ouverte ») : LA SALLE RESTE TOUJOURS TOUCHABLE. Les clients, les
   bulles, les pièces, les flèches qui mènent à un imprévu, la vue qu'on fait glisser : rien de tout cela n'est retenu. Seuls les
   boutons de l'interface le sont (barres du haut et du bas, colonnes de côté, objectif…), sauf celui qu'Odette montre. Dans un
   menu ouvert par le tutoriel (la carte, l'équipe, la déco…), l'écran reste guidé comme avant. Aucune fenêtre ne s'ouvre en
   dehors des étapes prévues, on ne ferme pas le bistrot et on ne part pas en visite pendant le tutoriel.
   Les coups de main sont offerts pendant tout le tutoriel. Les fenêtres qui voudraient s'ouvrir (niveau gagné, récompense)
   attendent la fin. « Passer le tutoriel » reste toujours disponible. Si ce qu'Odette montre disparaît, l'étape est sautée :
   on ne reste jamais coincé. Si le joueur quitte en route, il reprend au début de la partie où il en était (state.tg3p).
   ========================================================= */
const TG={on:false,gel:false,solo:false,inc:false,i:-1,S:null,L:[],c:[],el:null,t:0,tr:0,sim:0,vide:0,essais:0,home:null,x:{},skip:0,tm:0,hud:null,hudT:0};
const TG_P=['Client 1','Client 2','Client 3','Le tour'];
// ---- ce que le tutoriel change au jeu tant qu'il dure ----
// le temps s'arrête pendant une étape à faire. Si la bulle a été retirée de force ou le tutoriel marqué fait par ailleurs (outils de test,
// bouton « Passer » d'une autre fenêtre), le tutoriel rend la main à l'instant : le jeu ne reste jamais figé.
{ const f=update; update=function(dt){ if(TG.on&&(state.tuto||!TG.el||!TG.el.isConnected)){ try{ tgFin(true); }catch(e){ TG.on=false; TG.gel=false; TG.solo=false; TG.inc=false; } } if(TG.gel) return; return f.apply(this,arguments); }; }
{ const f=spendHelp; spendHelp=function(){ if(TG.on&&!rush){ try{ dailyAdd('help',1); }catch(e){} return true; } return f.apply(this,arguments); }; }      // coups de main offerts
{ const f=waiterAI; waiterAI=function(a,dt){ if(TG.solo&&!a.job){ a.tab=0; try{ if(drinkJob(a,false,true)||drinkJob(a,false)) return; }catch(e){} return; } return f.apply(this,arguments); }; }      // 1er client : le serveur laisse faire le joueur (il apporte seulement les boissons)
{ const f=onlyDrink; onlyDrink=function(c){ if(c&&c.tg) return false; return f.apply(this,arguments); }; }      // un client du tutoriel commande toujours un plat
{ const f=pickDish; pickDish=function(c){ if(TG.on&&c&&c.tg>=2){ const id=tgPlatChaud(); if(id) return id; } return f.apply(this,arguments); }; }      // 2e et 3e clients : un plat qui passe au feu (pour la bulle de cuisson et la flamme)
{ const f=updCust; updCust=function(c,dt){ f(c,dt); if(!TG.on||!c.tg||c.dead||debOn()) return; if(c.st==='menu') c.t-=dt; else if(c.st==='eat') c.t-=dt*.7; }; }      // les trois clients choisissent et mangent vite, comme les deux premiers d'une partie
{ const f=dishSteps; dishSteps=function(id){ const L=f(id); if(TG.on&&!debOn()) for(const s of L) s.t*=.55; return L; }; }
// l'imprévu et la caisse n'existent d'habitude qu'après le tutoriel (jours 2 et 3) : ici, seulement le temps de leur étape
{ const f=incOn; incOn=function(){ if(TG.on) return !!TG.inc&&!warming&&incDiff()>0&&mode==='play'&&!cine&&!scOn&&!titleOn; return f.apply(this,arguments); }; }
// les fenêtres en attente (niveau gagné, maîtrise d'un plat, scène) et les coffres patientent jusqu'à la fin
{ const f=nextModal; nextModal=function(){ if(TG.on) return; return f.apply(this,arguments); }; }
{ const f=rewardShow; rewardShow=function(o){ if(TG.on&&o&&!o._now){ rwQ.push(o); return; } return f.apply(this,arguments); }; }
{ const f=rwFlush; rwFlush=function(){ if(TG.on) return; return f.apply(this,arguments); }; }
// v0.99.44 : la salle étant toujours touchable, rien ne doit ouvrir une fenêtre en dehors des étapes prévues (le vaisselier d'Odette,
// un bouton resté libre), ni changer de lieu ou fermer la porte
const tgPermis=()=>{ const s=TG.S; return s?(s.panel||(typeof s.ouvre==='string'?s.ouvre:null)):null; };
{ const f=openPanel; openPanel=function(p){ if(TG.on&&TG.S&&p!==tgPermis()) return; return f.apply(this,arguments); }; }
{ const f=enterEdit; enterEdit=function(){ if(TG.on&&TG.S&&!TG.S.edit&&TG.S.ouvre!=='edit') return; return f.apply(this,arguments); }; }
{ const f=enterVisit; enterVisit=function(){ if(TG.on) return; return f.apply(this,arguments); }; }
{ const f=toggleOpen; toggleOpen=function(){ if(TG.on&&isOpen()){ toast('On ne ferme pas pendant le tutoriel.'); return; } return f.apply(this,arguments); }; }
// une partie dont le tutoriel n'est pas fini repart salle vide : pas de service simulé au chargement, les clients sont ceux du tutoriel
{ const f=warmStart; warmStart=function(n){ try{ if(state&&!state.tuto) return; }catch(e){} return f.apply(this,arguments); }; }

const tgVu=c=>!!c&&custs.includes(c)&&!c.dead;
const tgAssis=c=>tgVu(c)&&!!c.sitting&&!!c.table;
// un élément de l'interface, s'il est affiché
function tgEl(q){ try{ const e=typeof q==='string'?document.querySelector(q):q; if(!e) return null; const r=e.getBoundingClientRect(); return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'?e:null; }catch(e){ return null; } }
function tgClient(n){ const n0=custs.length, sx=clamp(DX+(n%2?2:-2),0,S-1); let ok=false; try{ ok=spawnCust(false,{sx,looks:[randLook()]}); }catch(e){}
 const c=ok&&custs.length>n0?custs[custs.length-1]:null; if(c){ c.tg=n+1; c.pat=100; } TG.c[n]=c; return c; }
function tgFige(){ for(const a of crew.concat(custs)) a.moving=false; }
// le joueur va s'occuper de ce client : le serveur qui venait pour lui retourne à autre chose
function tgLibere(c){ if(!c) return; for(const a of crew){ const j=a.job; if(j&&j.svc&&((j.cs&&j.cs.includes(c))||(j.ms&&j.ms.includes(c))||j.c===c)) a.job=null; } c.hostBy=null; c.orderBy=null; c.billBy=null; }
// le cuisinier au travail sur le plat de ce client (chaud : au fourneau ou au four)
function tgChef(c,chaud){ return crew.find(a=>{ const j=a.job; return !!j&&j.s==='work'&&!!j.st&&!!j.T&&j.t>.25&&(!c||(!!j.o&&j.o.c===c))&&(!chaud||['stove','oven'].includes(kindOf(j.st))); })||null; }
function tgPlatChaud(){ try{ let m=menuNow(); if(!m.length) m=state.menu; const L=m.filter(id=>dishSteps(id).some(s=>s.k==='stove'||s.k==='oven')); return L.length?pick(L):null; }catch(e){ return null; } }
// où pointer dans la salle : [x, hauteur, z, demi-largeur, demi-hauteur du cadre à l'écran]
const tgSurClient=c=>tgVu(c)?[c.fx+.5,.72,c.fy+.5,46,58]:null;
const tgSurMeuble=(f,h)=>f&&state.furn.includes(f)?[f.x+.5,h||.6,f.y+.5,46,46]:null;

// la bulle d'un imprévu ou de la caisse ; si elle tombe sous un bouton, le jeu affiche à sa place une flèche qui y mène : on montre la flèche
const tgBulle=(bulle,fleche)=>tgEl(bulle)?bulle:(tgEl(fleche)?fleche:bulle);
// le pourboire du premier client : celui qu'il a laissé, sinon une pièce posée à sa place (une seule fois)
function tgPourboire(){ const X=TG.x; if(X.tipFait) return; X.tipFait=1; try{ const g=X.g0; X.tip=moms.find(m=>m.k==='tip')||(g?momAdd('tip',g[0]+.5,.95,g[1]+.5,24,{v:3,gx:g[0],gy:g[1]}):null); }catch(e){ X.tip=null; } }
function tgScript(){
 const C=n=>TG.c[n], X=TG.x, D0=incDiff()>0, vis=q=>()=>!!tgEl(q);
 const lire=(q,t)=>({q,t,btn:1,gel:1,si:vis(q)});      // un bouton de l'écran, montré et expliqué
 const range=(q,t)=>({...lire(q,t),si:()=>ecrMontre(q.slice(1)),debut:()=>ecrOuvre(true,true)});      // un bouton rangé dans le tiroir (src/ecran.js) : le tiroir s'ouvre pour le montrer
 const P0=[
 {t:'Bienvenue chez toi ! On va servir nos trois premiers clients ensemble. Tu fais chaque geste toi-même : c’est comme ça que le métier rentre.',btn:1,gel:1},
 {q:'#bOpen',t:'D’abord, ouvre la porte : touche ce bouton. Les clients ne viennent que si c’est ouvert.',em:'Touche « Ouvrir »',ok:()=>isOpen(),si:()=>!isOpen(),gel:1},
 {t:'Voilà notre premier client !',debut:()=>{ TG.solo=true; tgClient(0); },ok:()=>!tgVu(C(0))||C(0).st==='host'||C(0).st==='walkIn'||C(0).sitting,max:16,
  force:()=>{ const c=C(0); if(tgVu(c)&&(c.st==='enter'||c.st==='look'||c.st==='queue')){ c.st='host'; c.hostT=0; c.hostBy=null; c.path=[]; } }},
 {w:()=>tgSurClient(C(0)),t:'Il attend à l’entrée. Touche-le pour l’accueillir : il ira s’asseoir.',em:'Touche le client',ok:()=>C(0).st!=='host'&&C(0).st!=='look',si:()=>tgVu(C(0))&&(C(0).st==='host'||C(0).st==='look'),gel:1},
 {t:'Il s’installe et regarde la carte.',ok:()=>!tgVu(C(0))||C(0).st==='order',max:26,force:()=>{ const c=C(0); if(tgAssis(c)&&c.st==='menu'){ c.st='order'; c.ordT=0; c.hand=1.5; } },si:()=>tgVu(C(0))},
 {w:()=>tgSurClient(C(0)),t:'Il lève la main : il a choisi. Touche-le pour prendre sa commande.',em:'Touche le client',ok:()=>C(0).st!=='order',si:()=>tgAssis(C(0))&&C(0).st==='order',gel:1},
 {w:()=>{ const a=crew.find(a=>a.s.role==='chef'); return a?[a.fx+.5,.8,a.fy+.5,46,60]:null; },t:'La commande part en cuisine. Ton cuisinier s’y met tout de suite.',btn:1,si:()=>tgVu(C(0))&&!!C(0).order},
 {t:'Ça mijote…',ok:()=>!tgVu(C(0))||!C(0).order||C(0).order.st==='ready'||C(0).st!=='wait',max:45,si:()=>tgVu(C(0))&&!!C(0).order&&C(0).st==='wait'},
 {w:()=>{ const o=C(0).order; return o&&o.at?tgSurMeuble(o.at,.78):null; },t:'Le plat est prêt sur le passe-plat. Touche-le pour le prendre.',em:'Touche le plat',ok:()=>!!picked&&picked.o===C(0).order,si:()=>tgVu(C(0))&&!!C(0).order&&C(0).order.st==='ready',gel:1,
  apres:()=>{ X.pris=1; }},
 {w:()=>tgSurClient(C(0)),t:'Maintenant, touche le client qui l’attend.',em:'Touche le client',ok:()=>C(0).st!=='wait',si:()=>!!X.pris&&tgVu(C(0))&&C(0).st==='wait',gel:1,
  garde:()=>{ if(!picked&&C(0).order&&C(0).order.st==='ready') picked={o:C(0).order,t:simT}; else if(picked) picked.t=simT; }},
 {t:'Bon appétit ! Pendant qu’il mange, sa table est occupée.',ok:()=>!tgVu(C(0))||C(0).st!=='eat',max:22,si:()=>tgVu(C(0))&&C(0).st==='eat'},
 {w:()=>tgSurClient(C(0)),t:'Il a fini et veut payer. Touche-le pour encaisser.',em:'Touche le client',ok:()=>C(0).st!=='bill',si:()=>tgVu(C(0))&&C(0).st==='bill',gel:1,
  debut:()=>{ const c=C(0); tgLibere(c); if(c.table){ X.t0=c.table; X.g0=[c.fx,c.fy]; } },
  apres:()=>{ tgPourboire(); }},
 {q:'#pCoins',t:'Tes premières pièces ! Elles arrivent ici. Chaque soir, elles paient les salaires et les courses.',btn:1,gel:1},
 {q:()=>X.tip?'#momov .mom[data-id="'+X.tip.id+'"]':null,w:()=>X.tip?[X.tip.x,X.tip.y,X.tip.z]:null,t:'Un pourboire ! Touche la pièce avant qu’elle ne s’envole.',em:'Touche la pièce',ok:()=>!X.tip||!moms.includes(X.tip),gel:1,
  debut:()=>{ tgPourboire(); },saute:()=>!X.tip||!moms.includes(X.tip)},
 {t:'Il s’en va content.',ok:()=>!X.t0||!tableOccupied(X.t0),max:12,si:()=>!!X.t0&&state.furn.includes(X.t0)},
 {w:()=>tgSurMeuble(X.t0,.5),t:'La table est sale. Touche-la pour la débarrasser : le prochain client pourra s’y asseoir.',em:'Touche la table',ok:()=>!(dirty.get(X.t0.id)>0),si:()=>!!X.t0&&state.furn.includes(X.t0)&&!tableOccupied(X.t0),gel:1,
  debut:()=>{ if(!(dirty.get(X.t0.id)>0)) dirty.set(X.t0.id,1); cleaning.delete(X.t0.id); }},
 {w:()=>X.dechet&&trash.includes(X.dechet)?[X.dechet.x+.5,.13,X.dechet.y+.5,40,40]:null,t:'Un papier traîne par terre. Touche-le pour le ramasser : une salle propre fait monter ta note.',em:'Touche le papier',ok:()=>!X.dechet||!trash.includes(X.dechet),gel:1,
  debut:()=>{ try{ const t=X.t0, o=t?D4.map(([dx,dy])=>[t.x+dx*2,t.y+dy*2]).concat(D4.map(([dx,dy])=>[t.x+dx,t.y+dy])).filter(([x,y])=>inRest(x,y)&&!inKitchen(x,y)&&!blocked(x,y)&&!trash.some(k=>k.x===x&&k.y===y)):[]; if(o.length){ X.dechet={id:uid++,x:o[0][0],y:o[0][1],e:'🧻'}; trash.push(X.dechet); } }catch(e){} },
  saute:()=>!X.dechet},
 {q:'#sEn',t:'Ce que tu viens de faire à la place de ton équipe, ce sont des coups de main. Chacun coûte 1 d’énergie : elle est ici, et elle revient toute seule. Pendant ce tutoriel, ils sont offerts.',btn:1,gel:1}];
 // ---------- deuxième client : l'équipe travaille ----------
 const P1=[
 {t:'À présent, laisse faire ton équipe : ton serveur accueille, prend la commande, sert et encaisse. Toi, tu donnes un coup de main quand tu veux.',btn:1,gel:1,debut:()=>{ TG.solo=false; },apres:()=>{ tgClient(1); }},
 {q:'#sSpd',t:'Tu trouves ça long ? Touche ce bouton : le temps passe deux fois plus vite.',em:'Touche la vitesse',ok:()=>gameSpeed()>1,si:()=>!!tgEl('#sSpd')&&gameSpeed()===1,gel:1},
 {t:'Regarde ton équipe travailler. Le même bouton passe en ×3, puis revient à la vitesse normale.',ok:()=>!tgVu(C(1))||(C(1).st==='wait'&&!!tgChef(C(1)))||C(1).st==='eat'||C(1).st==='bill',max:70,si:()=>tgVu(C(1)),libre:'#sSpd'},
 {q:()=>X.cuit?'#momov .mom[data-id="'+X.cuit.id+'"]':null,w:()=>X.cuit?[X.cuit.x,X.cuit.y,X.cuit.z]:null,t:'Une étoile en cuisine ! Touche-la : la cuisson est parfaite et le plat sort plus vite.',em:'Touche l’étoile',ok:()=>!X.cuit||!moms.includes(X.cuit),gel:1,
  debut:()=>{ const a=tgChef(C(1)); if(a){ const j=a.job; j.t=Math.max(j.t,2.4); j.T=Math.max(j.T,j.t); X.cuit=momAdd('cook',j.st.x+.5,1.45,j.st.y+.5,7,{a,j}); } },si:()=>tgVu(C(1))&&!!tgChef(C(1)),saute:()=>!X.cuit},
 {q:()=>X.calme?'#momov .mom[data-id="'+X.calme.id+'"]':null,w:()=>X.calme?[X.calme.x,X.calme.y,X.calme.z]:null,t:'Ce client s’impatiente. Touche le cœur pour le rassurer : il attendra plus longtemps.',em:'Touche le cœur',ok:()=>!X.calme||!moms.includes(X.calme),gel:1,
  debut:()=>{ const c=C(1); c.pat=32; c.calmed=false; X.calme=momAdd('calm',c.fx+.5,1.5,c.fy+.5,14,{c}); },si:()=>tgAssis(C(1))&&C(1).st==='wait',saute:()=>!X.calme},
 {t:'Ces bulles apparaissent toutes seules pendant le service. Touches-en plusieurs à la suite : la série rapporte des pièces.',btn:1,gel:1,si:()=>!!X.cuit||!!X.calme}];
 // ---------- troisième client : un imprévu, la caisse, un ingrédient trouvé ----------
 const P2=[
 {t:'Dernier client. Avec lui, je te montre deux choses qui t’attendent dans les prochains jours : les imprévus et la caisse.',btn:1,gel:1,debut:()=>{ TG.solo=false; },apres:()=>{ tgClient(2); }},
 {t:'Ton équipe s’en occupe.',ok:()=>!tgVu(C(2))||(C(2).st==='wait'&&!!tgChef(C(2),true))||C(2).st==='eat'||C(2).st==='bill',max:70,si:()=>tgVu(C(2)),libre:'#sSpd'},
 {q:()=>X.feu?tgBulle('#incov .inc[data-id="'+X.feu.id+'"]','#incov .incA[data-go="'+X.feu.id+'"]'):null,w:()=>X.feu?incAnchor(X.feu):null,t:'Un imprévu ! Une flamme en cuisine. Touche-la vite pour l’éteindre : sinon, le plat est perdu.',em:'Touche la flamme',ok:()=>!X.feu||!!X.feu.done||!incs.includes(X.feu),gel:1,
  debut:()=>{ const a=tgChef(C(2),true); if(!a) return; const j=a.job, S2=incS(), vu=S2.seen.fire; j.t=Math.max(j.t,2.4); j.T=Math.max(j.T,j.t); TG.inc=true;
   try{ S2.seen.fire=1; X.feu=incAdd('fire',{a,j,f:j.st,T:9}); incFlame(X.feu); }catch(e){ X.feu=null; } if(!vu) delete S2.seen.fire; },      // le jour 3, le premier vrai imprévu sera présenté comme d'habitude
  apres:()=>{ TG.inc=false; },si:()=>D0&&tgVu(C(2))&&!!tgChef(C(2),true),saute:()=>{ if(!X.feu) TG.inc=false; return !X.feu; }},
 {t:'Bien joué ! Un imprévu réglé rend 1 d’énergie. Il y en a d’autres : un verre renversé, un client qui râle… Ils arrivent à partir du jour 3.',btn:1,gel:1,si:()=>!!X.feu&&!!X.feu.won},
 {t:'Il mange. Dès qu’il a fini, c’est toi qui encaisses.',ok:()=>!tgVu(C(2))||C(2).st==='bill',max:70,si:()=>D0&&tgVu(C(2))&&['wait','eat'].includes(C(2).st),libre:'#sSpd'},
 {q:()=>tgVu(C(2))?tgBulle('#incov .inc.cash[data-cash="'+C(2).id+'"]','#incov .incA.cash[data-goc="'+C(2).id+'"]'):null,w:()=>tgVu(C(2))?[C(2).fx+.5,1.42,C(2).fy+.5]:null,t:'Un cercle vert se vide au-dessus de lui. Touche-le avant la fin : tu encaisses toi-même, avec un pourboire en plus. Sinon, ton équipe s’en charge.',em:'Touche le cercle',ok:()=>C(2).st!=='bill',gel:1,
  debut:()=>{ const c=C(2); tgLibere(c); TG.inc=true; c.cashOff=0; c.cashT=c.cashT0=incCashTime(); X.caisse=1; },apres:()=>{ TG.inc=false; },si:()=>D0&&tgVu(C(2))&&C(2).st==='bill'},
 {t:'Plus tu encaisses vite, plus le pourboire est gros. La caisse arrive pour de bon demain.',btn:1,gel:1,si:()=>!!X.caisse},
 {w:()=>X.item&&items.includes(X.item)?[X.item.x+.5,.45,X.item.y+.5,44,44]:null,t:'Parfois, un ingrédient traîne dans la rue. Touche-le pour le ramasser : il servira à améliorer tes recettes.',em:'Touche l’ingrédient',ok:()=>!X.item||!items.includes(X.item),gel:1,
  debut:()=>{ try{ const ens=(DX+DXO+1)/2;      // loin de l'écriteau « Ouvert » et des portes : un toucher trop près de l'écriteau lui revient
    X.item=items.find(it=>it.t>2&&Math.abs(it.x+.5-ens)>1.6&&it.x!==DX&&it.x!==DXO)||null; if(X.item) X.item.t=Math.max(X.item.t,90); else { X.item={id:uid++,x:clamp(DX-1,0,S-1),y:S,k:pick(ingEasy()),t:90}; items.push(X.item); } }catch(e){ X.item=null; } },saute:()=>!X.item}];      // s'il y en a déjà un dans la rue, c'est celui-là qu'Odette montre
 // ---------- le tour du propriétaire ----------
 const P3=[
 {t:'Voilà pour le service. Maintenant, le tour du propriétaire : tout ce qu’il y a autour de l’écran.',btn:1,gel:1,debut:()=>{ TG.solo=false; state.speed=1; }},
 {q:'#sCam',t:'La caméra. Touche ce bouton pour tourner la vue d’un quart de tour.',em:'Touche la caméra',ok:()=>Math.abs((cam.yawT??cam.yaw)-X.yaw)>.3,debut:()=>{ X.yaw=cam.yawT??cam.yaw; X.dist=cam.dist; },si:vis('#sCam'),gel:1},
 {t:'Avec un doigt, fais glisser la vue pour te promener.',em:'Fais glisser la vue',btn:'Suivant',ou:1,ok:()=>Math.hypot(cam.tx-X.c0[0],cam.tz-X.c0[1])>.6,debut:()=>{ X.c0=[cam.tx,cam.tz]; },gel:1,libre:'*'},
 {t:'Avec deux doigts, tu zoomes, tu pivotes et tu inclines la vue. Essaie, puis touche « Suivant ».',btn:1,gel:1,libre:'*',apres:()=>{ try{ resetView(); if(X.dist) cam.dist=X.dist; clampCam(); }catch(e){} }},
 {q:'#goal',t:'Ton objectif du moment est toujours affiché ici. Touche-le.',em:'Touche l’objectif',ok:()=>ui.panel==='today',si:vis('#goal'),gel:1,ouvre:'today'},
 {t:'Ce qu’il reste à faire aujourd’hui, et ce que ça rapporte.',btn:1,gel:1,panel:'today',si:()=>ui.panel==='today'},
 {q:'#mx',t:'Pour fermer une fenêtre, touche la croix.',em:'Touche la croix',ok:()=>!ui.panel,si:()=>ui.panel==='today'&&!!tgEl('#mx'),gel:1,panel:'today'},
 lire('#pRate','Ta note. Plus elle est haute, plus les clients sont nombreux. Elle dépend du service, de la propreté et de la déco.'),
 lire('#pLvl','Ton niveau. Il monte en servant des clients et débloque des plats, des meubles et des employés.'),
 lire('#sJour','L’heure du jeu. À 23 h on ferme, et le bilan du jour tombe. Touche ici quand tu veux voir tes comptes.'),
 lire('#sMeteo','La météo du jour. Elle change le nombre de clients.'),
 {q:'#sTous',t:'Ce bouton range tout le reste : l’histoire, les missions, les mini-jeux, la Ville, tes succès et les fêtes. Un chiffre rouge ? Des récompenses t’attendent.',em:'Touche ce bouton',ok:()=>ECR.on,si:vis('#sTous'),gel:1},
 range('#sSto','L’histoire du bistrot, chapitre par chapitre. Chaque étape réussie rapporte gros.'),
 range('#sDay','Les missions du jour : de petits défis, avec des pièces à la clé.'),
 range('#sMg','Les mini-jeux. Chaque point gagné rend de l’énergie et quelques pièces : parfait quand tu es à sec.'),
 range('#sAch','Tes succès : des paliers à franchir et des récompenses à récupérer.'),
 range('#sVille','La Ville : installe ton bistrot près de ceux des autres joueurs, visite-les, rejoins une confrérie.'),
 {...lire('#pWatch','L’œil : regarde vivre ton restaurant, sans rien toucher.'),debut:()=>ecrOuvre(false)},
 lire('#pSet','Les réglages : le son, l’image, la langue, la difficulté et la sauvegarde.'),
 {q:'#bottom [data-open="menu"]',t:'Passons aux menus du bas. Touche « Menu ».',em:'Touche « Menu »',ok:()=>ui.panel==='menu',gel:1,ouvre:'menu'},
 {t:'Ta carte. Tu choisis ici les plats que tu sers. À force d’être servi, un plat gagne des étoiles de maîtrise et se vend plus cher.',btn:1,gel:1,panel:'menu',si:()=>ui.panel==='menu',apres:()=>closeModal()},
 {q:'#bottom [data-open="staff"]',t:'Touche « Équipe ».',em:'Touche « Équipe »',ok:()=>ui.panel==='staff',gel:1,ouvre:'staff'},
 {t:'Ton équipe. Mes deux anciens ne resteront pas longtemps : c’est ici que tu recrutes. Un apprenti coûte peu, un expert travaille mieux, mais son salaire tombe chaque soir.',btn:1,gel:1,panel:'staff',si:()=>ui.panel==='staff',apres:()=>closeModal()},
 {q:'#bEdit',t:'Touche « Déco ».',em:'Touche « Déco »',ok:()=>mode==='edit',gel:1,ouvre:'edit',si:vis('#bEdit')},
 {t:'La déco. Ici tu déplaces les meubles, tu en achètes, tu changes les murs et le sol. Une belle salle fait monter ta note.',btn:1,gel:1,edit:1,haut:1,si:()=>mode==='edit'},
 {q:'#editbar [data-e="done"]',t:'À toi : touche un meuble et fais-le glisser ailleurs. Quand tu as fini, touche « Terminer ».',em:'Essaie, puis touche « Terminer »',ok:()=>mode==='play',gel:1,edit:1,haut:1,libre:'*',si:()=>mode==='edit'},
 {q:'#bMore',t:'Touche « Plus ».',em:'Touche « Plus »',ok:()=>ui.panel==='more',gel:1,ouvre:'more',si:vis('#bMore')},
 {t:'Tout le reste est ici : le jardin, la place du marché, tes habitués, les projets du quartier, la boutique, le quiz du jour… Va voir quand tu veux.',btn:1,gel:1,panel:'more',si:()=>ui.panel==='more',apres:()=>closeModal()},
 {q:'#sRush',t:'Dernier outil : le coup de feu. Pendant deux minutes, les clients affluent, tes coups de main sont gratuits et font monter une série. Tu en as trois par jour. Le premier est offert : lance-le maintenant, ou garde-le pour midi.',em:'Touche le coup de feu',btn:'Plus tard',ou:1,ok:()=>!!rush,
  si:()=>!!tgEl('#sRush')&&isOpen()&&!rush&&rushN()<RUSH_MAX&&state.en.v>=RUSH_COST,gel:1,apres:()=>{ if(rush){ X.rush=1; try{ state.en.v=Math.min(EN_MAX,state.en.v+RUSH_COST); const d=dayOf(); d.rush=Math.max(0,(d.rush||1)-1); hud(); }catch(e){} } }},
 {t:'C’est parti pour deux minutes ! Accueille, prends les commandes, sers et encaisse : touche tout ce que tu peux. Je t’offre 50 pièces. Et n’oublie pas : on ne laisse jamais partir quelqu’un le ventre vide.',btn:'C’est parti !',gel:1,fin:1,si:()=>!!X.rush},
 {t:'Voilà, tu connais tous les gestes. Je t’offre 50 pièces pour bien démarrer. Et n’oublie pas : on ne laisse jamais partir quelqu’un le ventre vide.',btn:'C’est parti !',gel:1,fin:1}];
 const L=[]; [P0,P1,P2,P3].forEach((P,p)=>P.forEach((s,k)=>{ s.p=p; s.k=k+1; s.n=P.length; L.push(s); }));
 return L;
}

// ---- où est ce qu'Odette montre : un rectangle à l'écran (bouton, bulle) et, s'il est dans la salle, son point dans la scène ----
function tgRect(s){ let r=null, monde=null;
 if(s.w){ try{ monde=s.w(); }catch(e){} }
 if(s.q){ let q=null; try{ q=typeof s.q==='function'?s.q():s.q; }catch(e){} const e=q?tgEl(q):null; if(e){ const b=e.getBoundingClientRect(); r={left:b.left,top:b.top,right:b.right,bottom:b.bottom,width:b.width,height:b.height}; } }
 else if(monde){ const [sx,sy,sz]=toScreen(monde[0],monde[1],monde[2]); if(sz<=1){ const rx=monde[3]||44, ry=monde[4]||44; r={left:sx-rx,top:sy-ry,right:sx+rx,bottom:sy+ry,width:2*rx,height:2*ry}; } }
 return {r,monde}; }
// ce point doit être à l'écran, loin des barres du haut et du bas : sinon la vue glisse, juste ce qu'il faut
// v0.99.44 : la zone tient compte des colonnes de boutons. Sur un écran étroit, la cuisine se dessine près de la colonne de droite :
// le jeu y remplace la bulle d'un imprévu par une flèche, et Odette n'avait plus rien à entourer (la flamme du troisième client).
function tgCadre(p){ const [sx,sy,sz]=toScreen(p[0],p[1],p[2]); let H=null; try{ H=incHudRects(); }catch(e){}
 let L=Math.max(64,H?H.l+40:0), R=Math.min(VW-64,H?H.r-40:VW); if(R-L<90){ const m=(L+R)/2; L=m-45; R=m+45; }
 const T=Math.max(150,VH*.2), B=VH*.6;
 if(sz<=1&&sx>=L&&sx<=R&&sy>=T&&sy<=B) return false;
 let g0=null, g1=null; if(sz<=1){ try{ g0=groundAt(sx,sy); g1=groundAt(clamp(sx,L+Math.min(24,(R-L)/3),R-Math.min(24,(R-L)/3)),clamp(sy,T+24,B-24)); }catch(e){} }
 incPan=g0&&g1?[cam.tx+g0.x-g1.x,cam.tz+g0.z-g1.z]:[p[0],p[2]+1.2]; return true; }
// la couche qui retient les touchers, percée à chaque endroit permis
function tgTrous(el,T){ const c=el.querySelector('.tuCatch'); if(!c) return; let v='';
 if(T.length){ const p=8; v='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0'; for(const r of T){ const l=Math.round(r.left-p), t=Math.round(r.top-p), R=Math.round(r.right+p), b=Math.round(r.bottom+p); v+=`,${l}px ${t}px,${l}px ${b}px,${R}px ${b}px,${R}px ${t}px,${l}px ${t}px,0 0`; } v+=')'; }
 if(c._trou!==v){ c._trou=v; c.style.clipPath=v; c.style.webkitClipPath=v; } }
// v0.99.44 : hors d'un menu, la couche ne couvre plus que les boutons de l'interface (un rectangle par bouton), sauf ceux que
// l'étape permet. La salle et tout ce qui s'y touche passent au travers.
const TG_BARRES=['#top','#bottom','#side','#sideL','#rail'], TG_SEULS=['#goal','#dx','#rushbar','#evb','#khandle','#achB','#achN'];
function tgBoutons(){ const now=performance.now(); if(TG.hud&&now-TG.hudT<250) return TG.hud; TG.hudT=now; const E=new Set();
 for(const q of TG_BARRES){ const e=document.querySelector(q); if(e) for(const c of e.children) E.add(c); }
 for(const q of TG_SEULS){ const e=document.querySelector(q); if(e) E.add(e); }
 for(const e of document.body.children) if(e.tagName==='BUTTON') E.add(e);      // l'heure, la vitesse, les mini-jeux, la Ville, les succès, la météo, les fêtes…
 const L=[]; for(const e of E){ if(TG.el&&TG.el.contains(e)) continue; const k=e.getBoundingClientRect(); if(k.width<4||k.height<4||(k.width>VW*.9&&k.height>VH*.4)) continue;
  const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||e.classList.contains('hide')) continue; L.push([e,k]); }
 TG.hud=L; return L; }
function tgMenus(el,permis){ const c=el.querySelector('.tuCatch'); if(!c) return; let v='polygon(nonzero,0 0';
 for(const [e,k] of tgBoutons()){ if(permis.some(a=>a===e||a.contains(e)||e.contains(a))) continue;
  const l=Math.round(k.left), t=Math.round(k.top), R=Math.round(k.right), b=Math.round(k.bottom); v+=`,${l}px ${t}px,${R}px ${t}px,${R}px ${b}px,${l}px ${b}px,${l}px ${t}px,0 0`; }
 v+=')'; if(c._trou!==v){ c._trou=v; c.style.clipPath=v; c.style.webkitClipPath=v; } }
const tgDansMenu=s=>!!(s.panel||s.edit);      // une étape qui se passe dans une fenêtre ou dans la déco : l'écran y reste guidé, bouton par bouton
const tgAgir=s=>!!s.ok&&(!s.btn||!!s.ou)&&!!(s.q||s.w);      // une étape à faire, sur quelque chose de précis
// garde-fou : huit touchers dans le cadre sans que rien ne se passe (quelque chose d'imprévu a pris le geste). L'équipe reprend
// alors la main et Odette passe à la suite : on ne reste jamais devant un cadre qui ne répond pas.
addEventListener('pointerdown',e=>{ try{ const s=TG.S; if(!TG.on||!s||!tgAgir(s)||s.btn||s.libre==='*') return; const r=tgRect(s).r; if(!r) return;
  if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8) return;
  if(++TG.essais>=8){ TG.essais=0; TG.solo=false; setTimeout(()=>{ if(TG.on&&TG.S===s) tgSuivant(); },400); } }catch(_){} },true);
function tgPlace(){ const s=TG.S, el=TG.el; if(!s||!el) return null; const h=el.querySelector('.tuHole'), b=el.querySelector('.tuBub'), R=tgRect(s), r=R.r, agir=tgAgir(s);
 if(R.monde&&!incPan&&s.libre!=='*') tgCadre(R.monde);
 if(r){ const p=8; h.style.cssText=`display:block;left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px`; }
 else h.style.cssText='display:none';
 if(r&&!s.haut&&!s.panel){ const bas=r.top+r.height/2>VH/2; b.style.top=bas?'':Math.min(VH-250,r.bottom+22)+'px'; b.style.bottom=bas?Math.min(VH-200,VH-r.top+22)+'px':''; }
 else { const haut=s.haut, bas=s.panel||s.bas||(!haut&&!s.btn)||(!haut&&s.libre==='*'); b.style.top=haut?'84px':bas?'':'34%'; b.style.bottom=bas&&!haut?(s.panel?'18px':'132px'):''; }
 if(tgDansMenu(s)){ const T=[]; if(r&&agir) T.push(r); if(s.libre&&s.libre!=='*'){ try{ for(const e of document.querySelectorAll(s.libre)){ const q=e.getBoundingClientRect(); if(q.width>0) T.push(q); } }catch(e){} }
  tgTrous(el,T); return r; }
 // dans la salle : seuls les boutons de l'interface sont retenus, sauf celui qu'Odette montre et ceux que l'étape laisse libres
 const P=[]; try{ if(agir&&s.q){ const q=typeof s.q==='function'?s.q():s.q, e=q?tgEl(q):null; if(e) P.push(e); } if(s.libre&&s.libre!=='*') for(const e of document.querySelectorAll(s.libre)) P.push(e); }catch(e){}
 tgMenus(el,P); return r; }
function tgMontre(){ const s=TG.S, el=TG.el; if(!s||!el) return; const agir=tgAgir(s), passif=!!s.ok&&!s.btn&&!agir;
 el.classList.toggle('act',agir); el.classList.toggle('vu',passif); el.classList.toggle('libre',s.libre==='*'); el.classList.toggle('surp',!!s.panel); el.classList.toggle('salle',!tgDansMenu(s)); TG.hud=null;
 el.querySelector('.tuTxt p').textContent=typoS(s.t); el.querySelector('.tuTxt em').textContent=s.em||'';
 el.querySelector('.tuBtns span').textContent=TG_P[s.p]+' · '+s.k+'/'+s.n;
 const nx=el.querySelector('.tuNext'); nx.style.display=s.btn?'':'none'; nx.textContent=typeof s.btn==='string'?s.btn:'Suivant';
 const sk=el.querySelector('.tuSkip'); sk.style.display=s.fin?'none':''; sk.textContent='Passer le tutoriel'; TG.skip=0;
 tgPlace(); const b=el.querySelector('.tuBub'); b.classList.remove('in'); void b.offsetWidth; b.classList.add('in'); }
function tgSuivant(){ const s0=TG.S; if(s0&&s0.apres){ try{ s0.apres(); }catch(e){ console.warn(e); } }
 // L'interface est remise à jour avant de choisir l'étape suivante : après le mode déco, la colonne de gauche (le coup de feu) ne
 // revient qu'au prochain rafraîchissement, une demi-seconde plus tard (deux secondes sur un appareil très lent). Une étape qui
 // montre un de ses boutons le croyait absent et était sautée.
 try{ hud(); }catch(e){}
 for(;;){ TG.i++; const s=TG.L[TG.i]; if(!s) return tgFin(false);
  let ok=true; try{ ok=!s.si||!!s.si(); }catch(e){ ok=false; } if(!ok) continue;
  if(s.debut){ try{ s.debut(); }catch(e){ console.warn(e); } }
  let saute=false; try{ saute=!!(s.saute&&s.saute()); }catch(e){ saute=true; } if(saute){ if(s.apres){ try{ s.apres(); }catch(e){} } continue; }
  TG.S=s; TG.t=0; TG.tr=0; TG.sim=simT; TG.vide=0; TG.essais=0; TG.gel=!!s.gel; if(TG.gel) tgFige(); if(tutS) tutS.i=TG.i;
  if(s.p!==state.tg3p){ state.tg3p=s.p; try{ save(); }catch(e){} }      // on reprendra au début de cette partie
  if(!s.panel&&!s.ouvre&&ui.panel) closeModal(); if(!s.edit&&!s.ouvre&&mode==='edit'){ try{ exitEdit(); }catch(e){} }
  if(!s.w&&s.libre!=='*'&&TG.home&&Math.hypot(cam.tx-TG.home[0],cam.tz-TG.home[1])>.3) incPan=TG.home.slice();      // rien à montrer dans la salle : la vue revient à sa place
  tgMontre(); return; } }
function tgTick(){ const s=TG.S, el=TG.el; if(!TG.on||!s||!el) return;
 if(!el.isConnected||state.tuto){ tgFin(true); return; }      // la bulle a été retirée, ou le tutoriel marqué fait par ailleurs : on rend la main proprement
 const dS=Math.max(0,simT-TG.sim); TG.sim=simT;      // le temps du jeu écoulé depuis le dernier passage (rien pendant une scène, une étape à faire ou une pause)
 spawnT=Math.max(spawnT,25);      // pas d'autre client que ceux du tutoriel
 const cache=scBusy()||(typeof cine!=='undefined'&&!!cine)||(typeof titleOn!=='undefined'&&titleOn)||(!!document.getElementById('rw')&&document.getElementById('rw').classList.contains('on'));
 el.style.visibility=cache?'hidden':''; if(cache){ TG.gel=false; return; }
 TG.gel=!!s.gel;
 for(const c of TG.c) if(tgVu(c)) c.pat=Math.max(c.pat,TG.x.calme&&TG.x.calme.c===c&&moms.includes(TG.x.calme)?0:45);       // les clients du tutoriel ne partent pas fâchés
 { const c=TG.c[0]; if(tgAssis(c)){ TG.x.t0=c.table; TG.x.g0=[c.fx,c.fy]; } }      // sa table et sa place : pour le pourboire, la table à débarrasser et le papier, même si le joueur encaisse avant qu'Odette le demande
 if(ui.panel&&ui.panel!==s.panel&&!s.ouvre) closeModal();
 if(mode==='edit'&&!s.edit&&!s.ouvre){ try{ exitEdit(); }catch(e){} }
 if(s.garde){ try{ s.garde(); }catch(e){} }
 if(s.ok){ let fini=false; try{ fini=!!s.ok(); }catch(e){ fini=true; }
  if(!fini&&tgAgir(s)&&!s.ouvre&&!s.btn){ let la=true; try{ la=!s.si||!!s.si(); }catch(e){ la=false; } if(!la) fini=true; }      // ce qu'il fallait toucher a disparu : on n'attend pas pour rien
  // Le délai d'une étape « à regarder » se compte en temps du jeu, pas en secondes d'horloge : sur un appareil qui dessine moins de
  // dix images par seconde, ou pendant que l'appli est en arrière-plan, le jeu avance moins vite que l'horloge, et l'étape finissait
  // avant que le client soit servi (les étapes suivantes, qui en dépendent, étaient alors sautées). Un garde-fou d'horloge, très
  // large, reste pour ne jamais rester bloqué si le jeu n'avance plus du tout.
  if(!fini&&s.max&&!TG.gel){ TG.t+=dS; if(!document.hidden) TG.tr+=.1; const tard=TG.tr>=s.max*8+30;
   if(TG.t>=s.max||tard){ if(s.force){ try{ s.force(); }catch(e){} } let f2=false; try{ f2=!!s.ok(); }catch(e){ f2=true; } if(f2||TG.t>=s.max+6||TG.tr>=s.max*8+36) fini=true; } }
  if(fini){ tgSuivant(); return; } }
 const r=tgPlace();
 if(tgAgir(s)&&!s.btn){ TG.vide=r?0:TG.vide+.1; if(TG.vide>9){ tgSuivant(); return; } }      // rien à montrer depuis 9 secondes : on passe
}
function tgFin(passe){ if(!TG.on) return; const el=TG.el, X=TG.x; clearInterval(TG.tm); TG.on=false; TG.gel=false; TG.solo=false; TG.inc=false; TG.S=null;
 try{ if(X.feu&&incs.includes(X.feu)&&!X.feu.done) incEnd(X.feu); }catch(e){}      // rien du tutoriel ne doit rester en plan
 for(const c of TG.c) if(c) c.cashT=undefined;
 if(tutS&&tutS.tg) tutS=null; state.tuto=true; delete state.tg3p; if(ui.panel) closeModal(); if(mode==='edit'){ try{ exitEdit(); }catch(e){} }
 // ce que le tutoriel a montré ne revient pas en conseil ; le reste arrive au fil des jours
 if(!state.tips) state.tips={}; if(passe) state.tips={all:1}; else { for(const k of ['coins','spd','rate','jour','rush','en','lvl','menu','staff','deco','mg','more','cam']) state.tips[k]=1; tipT=performance.now(); try{ earn(50); floatAt(DX,S-1,'+50',null,true); sfx('coin'); }catch(e){} }
 state.tg3=passe?2:1; if(passe&&!(state.served>0)) state.debutC=0;      // tutoriel passé d'entrée : le premier client d'une nouvelle partie arrive comme avant
 try{ spawnT=Math.min(spawnT,rush?0:3); }catch(e){}      // les clients reviennent
 save(); if(el){ el.classList.add('out'); setTimeout(()=>el.remove(),350); } try{ hud(); }catch(e){}
 const suite=()=>{ if(typeof rush!=='undefined'&&rush){ setTimeout(suite,1500); return; } try{ if(modalQ.length&&!ui.panel) nextModal(); }catch(e){} }; setTimeout(suite,900); }      // les fenêtres retenues s'ouvrent maintenant (après le coup de feu s'il est lancé)
function tutTrois(){
 if(tutS||TG.on) return; closeModal(); if(mode==='edit'){ try{ exitEdit(); }catch(e){} }
 const el=tutBox(); el.classList.add('tg'); TG.on=true; TG.el=el; TG.S=null; TG.c=[]; TG.x={}; TG.solo=false; TG.inc=false; TG.gel=false; TG.L=tgScript(); state.debutC=1;
 TG.home=[cam.tx,cam.tz];
 // reprise : au début de la partie où le joueur en était
 const p0=Math.min(3,Math.max(0,state.tg3p|0)); let i0=TG.L.findIndex(s=>s.p===p0); if(i0<0) i0=0; TG.i=i0-1;
 tutS={el,i:0,tg:1};
 el.addEventListener('click',e=>{
  if(e.target.closest('.tuSkip')){ if(TG.skip){ tgFin(true); } else { TG.skip=1; e.target.closest('.tuSkip').textContent='Passer pour de bon ? Touche encore'; } return; }
  if(e.target.closest('.tuNext')&&TG.S&&TG.S.btn){ audioInit(); sfx('pop'); if(TG.S.fin) tgFin(false); else tgSuivant(); } });
 TG.tm=tutS.tm=setInterval(()=>{ try{ tgTick(); }catch(e){ console.warn(e); } },100);
 tgSuivant();
}
