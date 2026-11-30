/* =========================================================
   LA LANGUE (v0.99.17-18) : la version anglaise, étape par étape
   Réglages → Jeu → Langue. En anglais, les textes affichés sont traduits à la volée (dictionnaire
   de phrases exactes + quelques modèles pour les nombres). L'interface d'abord ; l'histoire suivra.
   ========================================================= */
// la langue choisie dans les réglages ; à défaut, dans l'appli Android, celle du téléphone (français sinon anglais)
const LANG=(()=>{ try{ const v=localStorage.getItem('bv_lang'); if(v==='en'||v==='fr') return v;
 if(typeof APP_CAP!=='undefined'&&APP_CAP){ const n=String(navigator.language||'fr').toLowerCase(); return n.startsWith('fr')?'fr':'en'; } }catch(e){} return 'fr'; })();
const lgN=s=>String(s).replace(/[  ]/g,' ').replace(/’/g,"'").replace(/\s+/g,' ').trim();
const EN_SRC={
 // barre du bas, boutons de côté, horloge
 'Fermer':'Close','Ouvrir':'Open','OUVERT':'OPEN','FERMÉ':'CLOSED','Menu':'Menu','Équipe':'Staff','Déco':'Decor','Plus':'More','Jeux':'Games','Ville':'Town','Succès':'Achievements',
 'Matin':'Morning','Midi':'Lunch','Après-midi':'Afternoon','Soirée':'Evening','Affluence':'Rush hour','Fermeture':'Closing','Nuit':'Night','OBJECTIF':'GOAL','Objectif':'Goal','Rois':'Kings','Crêpes':'Crêpes','Noël':'Christmas',
 // titres de fenêtres et menu Plus
 'Réglages':'Settings','⚙️ Réglages':'⚙️ Settings','Aujourd’hui':'Today','Bilan du jour':'Daily report','Journée terminée':'Day over','Boutique':'Shop','Jardin':'Garden','Jardin et épicerie':'Garden & pantry','Histoire':'Story','Missions':'Missions','Missions du jour':'Daily missions','Les comptes':'Accounts','Quiz du jour':'Daily quiz','Quiz':'Quiz','Mes habitués':'My regulars','Les habitués':'Regulars','Projets du quartier':'Neighbourhood projects','Les projets du quartier':'Neighbourhood projects','Place du marché':'Market square','La place du marché':'The market square','Revoir le tutoriel':'Replay the tutorial','Menu principal':'Main menu','Ingrédients d’exception':'Rare ingredients','Restaurants témoins':'Showcase restaurants','Ton avis':'Your feedback','Photo du bistrot':'Bistro photo','La terrasse':'The terrace','Calendrier de l’Avent':'Advent calendar','La galette des rois':'King cake','La Chandeleur':'Candlemas','Mon équipe':'My staff','Recruter':'Hire','Le carnet d’Odette':'Odette’s notebook','Les souvenirs d’Odette':'Odette’s keepsakes','Le vaisselier d’Odette':'Odette’s dresser','Comment jouer':'How to play','Statistiques':'Statistics','Sauvegarde':'Save','Partie':'Game','Options':'Options','Difficulté':'Difficulty','Nom du restaurant':'Restaurant name','Rappels sur le téléphone':'Phone reminders','Fêtes d’hiver':'Winter festivals','Des rappels ?':'Reminders?','Niveau supérieur !':'Level up!','Mission réussie':'Mission complete','Coup de feu terminé !':'Rush over!','Quoi de neuf ?':'What’s new?','Bon retour !':'Welcome back!','Belle journée, chef !':'Great day, chef!','Coffre du jour':'Daily chest','Le registre':'The register','Précédemment':'Previously','Épilogue':'Epilogue','Murs':'Walls','Sols':'Floors','La Ville':'The town','Le Belmont':'The Belmont','La carte':'The menu','Retour':'Back','Continuer':'Continue','Annuler':'Cancel','Refuser':'Decline','Nouvelle partie':'New game','Nouvelle partie ?':'New game?','Oui, tout recommencer':'Yes, start over','Multijoueur':'Multiplayer','Mamie Odette':'Grandma Odette','Image':'Display','Son':'Sound','Confort':'Comfort','Jeu':'Game',
 // tutoriel court (v0.99.11)
 'Bienvenue chez toi ! Je te montre l’essentiel en trente secondes. Le reste, je te le montrerai au fil de la journée.':'Welcome home! I’ll show you the essentials in thirty seconds. The rest I’ll show you as the day goes on.',
 'D’abord, ouvre la porte : touche ce bouton. Les clients ne viennent que si c’est ouvert.':'First, open the door: tap this button. Customers only come in when you’re open.',
 'Touche « Ouvrir » pour continuer':'Tap “Open” to continue',
 'Ton serveur prend les commandes, ton cuisinier prépare. Toi, touche les bulles qui apparaissent (un pourboire, un client impatient, un plat à sauver) et les déchets à nettoyer.':'Your waiter takes orders and your cook prepares them. You tap the bubbles that pop up (a tip, an impatient customer, a dish to save) and the litter to clean.',
 'Ton objectif du moment. Touche-le quand tu veux pour voir ce qu’il reste à faire aujourd’hui.':'Your current goal. Tap it anytime to see what’s left to do today.',
 'C’est parti ! Et n’oublie pas : on ne laisse jamais partir quelqu’un le ventre vide.':'Let’s go! And remember: nobody leaves here hungry.',
 'Passer le tutoriel':'Skip the tutorial','Suivant':'Next','C’est parti !':'Let’s go!','Compris':'Got it',
 // conseils d'Odette
 'Ton premier client a payé ! Tes pièces sont ici. Chaque soir, tu paies les salaires, l’électricité et un morceau de la dette.':'Your first customer paid! Your coins are here. Every evening you pay wages, electricity and a slice of the debt.',
 'La vitesse. Touche ici pour passer en ×2 ou ×3 quand tu veux que la journée avance plus vite.':'Speed. Tap here to switch to ×2 or ×3 when you want the day to go faster.',
 'Ta note. Plus elle est haute, plus les clients sont nombreux. Elle dépend du service, de la propreté et de la déco.':'Your rating. The higher it is, the more customers come. It depends on service, cleanliness and decor.',
 'L’heure du jeu : petit-déjeuner, midi, après-midi, puis soirée. À 23 h on ferme la porte, et le bilan tombe quand le dernier client est parti.':'Game time: breakfast, lunch, afternoon, then evening. At 11 pm the door closes, and the report comes once the last customer has left.',
 'Le coup de feu : deux minutes de rush. Les clients affluent et tes coups de main sont gratuits. Tu en as trois par jour, et chacun coûte 4 d’énergie.':'The rush: two minutes of frenzy. Customers pour in and your helping hands are free. You get three a day, each costs 4 energy.',
 'Ton énergie. Elle sert aux coups de feu et aux coups de main. Elle revient toute seule, chaque imprévu réglé en rend 1, et elle fait le plein chaque matin.':'Your energy. It powers rushes and helping hands. It refills on its own, each incident solved gives 1 back, and it’s full again every morning.',
 'Ton niveau. Il monte en servant des clients et débloque des plats, des meubles et des employés.':'Your level. It rises as you serve customers and unlocks dishes, furniture and staff.',
 'Le menu. Choisis les plats que tu sers. À force d’être servi, un plat gagne des étoiles de maîtrise et se vend plus cher.':'The menu. Choose the dishes you serve. The more a dish is served, the more mastery stars it earns and the more it sells for.',
 'L’équipe. Mes deux anciens ne resteront pas longtemps : c’est ici que tu recrutes. Un apprenti coûte peu, un expert travaille mieux mais son salaire tombe chaque soir.':'Your staff. My two old-timers won’t stay long: this is where you hire. An apprentice is cheap; an expert works better but gets paid every evening.',
 'La déco. Déplace les meubles, change les murs et le sol, choisis un style, même pendant le service. Une belle salle fait monter ta note.':'Decor. Move furniture, change walls and floors, pick a style, even during service. A lovely room raises your rating.',
 'Les mini-jeux. Cinq petits jeux, trois parties chacun par journée. Chaque point gagné rend de l’énergie et quelques pièces : parfait quand tu es à sec.':'Mini-games. Five little games, three rounds each per day. Every point gives back energy and a few coins: perfect when you’re running low.',
 'Ici : l’histoire, le jardin, la place du marché où tes voisins tiennent boutique, tes habitués, les projets du quartier et les comptes.':'In here: the story, the garden, the market square where your neighbours keep shop, your regulars, neighbourhood projects and the accounts.',
 'En face du bistrot, il y a la place du marché. Fais glisser la vue pour te promener dans le quartier, et touche tes voisins pour les saluer.':'Across from the bistro is the market square. Drag the view to stroll around the neighbourhood, and tap your neighbours to say hello.',
 'La caméra. Ce bouton tourne la vue. Avec deux doigts, tu peux aussi pivoter, incliner et zoomer.':'The camera. This button turns the view. With two fingers you can also rotate, tilt and zoom.',
 'La météo du jour. Le soleil fait vendre les boissons fraîches, la pluie pousse les passants chez toi. Touche-la pour voir ta terrasse.':'Today’s weather. Sunshine sells cold drinks; rain sends passers-by your way. Tap it to see your terrace.',
 // annonces fréquentes
 'Ouvert ! Les premiers clients arrivent.':'Open! The first customers are arriving.','Une averse ! Tout le monde sort son parapluie.':'A shower! Out come the umbrellas.','Appuie encore sur retour pour quitter le jeu':'Press back again to quit the game','Heure de pointe ! Les clients arrivent en masse : ouvre l’œil.':'Rush hour! Customers are flooding in: keep your eyes open.','Graphismes allégés pour que le jeu reste fluide. Tu peux les changer dans Réglages → Image.':'Graphics lightened to keep the game smooth. You can change this in Settings → Display.','Rappels activés : au plus un par jour, jamais la nuit.':'Reminders on: at most one a day, never at night.','Rappels désactivés.':'Reminders off.','Photo enregistrée.':'Photo saved.','Vive le roi !':'Long live the king!','Servi !':'Served!','Parti…':'Left…',
 // panneaux v0.99.12 à 0.99.16
 'Écrire sur GitHub':'Write on GitHub','Avis sur le Play Store':'Review on the Play Store','Copier le rapport':'Copy the report','Rapport copié !':'Report copied!','Partager':'Share','Enregistrer':'Save','Nouvelle photo':'New photo','Activer les rappels':'Turn on reminders','Rappels activés · les couper':'Reminders on · turn off','Oui, préviens-moi':'Yes, let me know','Non merci':'No thanks','Voir les fèves':'See the charms','Faire sauter une crêpe':'Flip a crêpe','Mettre la galette au menu':'Put the king cake on the menu','Mettre les crêpes au menu':'Put crêpes on the menu','Voir la galette':'See the king cake','Voir la Chandeleur':'See Candlemas','Revenir à la date du jour':'Back to today’s date','Grand soleil':'Sunny','Quelques nuages':'A few clouds','Pluie':'Rain',
 'La terrasse va faire le plein !':'The terrace will be packed!','Les boissons fraîches vont partir vite.':'Cold drinks will sell fast.','Les passants vont se réfugier chez toi.':'Passers-by will take shelter with you.','La terrasse ouvre à 10 h.':'The terrace opens at 10 am.','Un temps de saison.':'Typical weather for the season.',
 // scènes
 'Passer':'Skip','Journal':'Log','Auto':'Auto','Journal de la scène':'Scene log','Reprendre':'Resume',
 // quelques réglages
 'Le registre du bistrot':'The bistro register','Pas encore signé : Odette te le proposera':'Not signed yet: Odette will offer it to you','Recentrer la caméra':'Recenter the camera','Revenir à la vue d’ensemble du bistrot':'Back to the full view of the bistro','Recentrer':'Recenter','Tenir jusqu’au bilan du soir':'Make it to the evening report','Ouvrir le coffre du jour':'Open the daily chest',
 // nombres : # remplace un nombre
 'Jour #':'Day #','# h #':'#:#','# h':'#:00','Niveau #':'Level #','+# pièce':'+# coin','+# pièces':'+# coins','# pièces':'# coins','# clients servis':'# customers served','Chapitre #':'Chapter #','Saison #':'Season #',
 // langue
 'Langue · Language':'Language · Langue'
};
const EN=new Map(); for(const k in EN_SRC) EN.set(lgN(k),EN_SRC[k]); try{ for(const k in EN_UI) if(!EN.has(lgN(k))) EN.set(lgN(k),EN_UI[k]); }catch(e){}
const LG_NUM=/\d+(?:[ .,]\d+)*/g;
const EN_VAL=new Set(); for(const v of EN.values()) EN_VAL.add(lgN(v).replace(LG_NUM,'#'));
const LG_FOR={'mon club de bridge':'my bridge club','mes ouvriers du fournil':'my bakery workers','les gens du marché':'the market folks',"l'équipage":'my crew','la réunion de la banque':'the bank meeting','la rédaction de la Gazette':'the Gazette newsroom','un dîner que je ne peux pas rater':'a dinner I can’t miss','le goûter de ma classe':'my class’s snack time','mes vieilles copines':'my old friends','ma brigade. Ne le répétez pas':'my brigade. Don’t tell anyone'};
const lgFor=x=>LG_FOR[x]||x, lgDish=x=>lgName(x);
const LG_MOIS={janvier:'January','février':'February',mars:'March',avril:'April',mai:'May',juin:'June',juillet:'July','août':'August',septembre:'September',octobre:'October',novembre:'November','décembre':'December'};
const EN_RX=[[/^(?:Dis|Dites)-moi… Il me faudrait (\d+) « (.+?) » d'ici demain soir, pour (.+)\. (?:Tu peux|Vous pouvez) me faire ça \?$/,(m,n,d,f)=>`Tell me… I’d need ${n} “${lgDish(d)}” by tomorrow evening, for ${lgFor(f)}. Can you do that for me?`],
 [/^J'ai un service à (?:te|vous) demander : (\d+) « (.+?) », à livrer demain soir au plus tard\. C'est pour (.+)\.$/,(m,n,d,f)=>`I have a favour to ask: ${n} “${lgDish(d)}”, to deliver by tomorrow evening at the latest. It’s for ${lgFor(f)}.`],
 [/^C'est pour (.+)\. (\d+) « (.+?) », d'ici demain soir : c'est faisable \?$/,(m,f,n,d)=>`It’s for ${lgFor(f)}. ${n} “${lgDish(d)}” by tomorrow evening: can you do it?`],
 [/^Presque ! (.+)$/,(m,a)=>'Almost! '+lgAny(a)],
 [/^(.+?) (\d+) clients? servis? en terrasse(?:, dont (\d+) aujourd'hui)?\.$/,(m,w,n,t)=>`${lgAny(w)} ${n} customer${n==='1'?'':'s'} served on the terrace${t?`, ${t} of them today`:''}.`],
 [/^(.+) adore ! \+(\d+)$/,(m,a,n)=>`${lgName(a)} loves it! +${n}`],
 [/^Météo du jour : (grand soleil|quelques nuages|pluie)\. (.+)$/,(m,a,b)=>'Today\u2019s weather: '+({'grand soleil':'sunny','quelques nuages':'a few clouds','pluie':'rain'})[a]+'. '+(EN.get(lgN(b))||b)],
 [/^Le jeu fait comme si on était le (\d+)(?:er)? (janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\.$/,(m,n,mo)=>`The game pretends it’s ${LG_MOIS[mo]} ${n}.`]];
// une phrase connue, ou connue à des nombres près (# dans le dictionnaire)
// les noms (plats, ingrédients, voisins) deviennent @ : « @ a adoré : +# pièces, +# @. »
let LG_NRE=null;
function lgNames(){ if(LG_NRE!==null) return LG_NRE; const N=new Set(['le Capitaine','Capitaine Yann','M. Pinson','Mme Fourchette','Mme Pichon','Monsieur Albert','Victor Belmont','Mamie Odette']);
 try{ for(const k in DISHM) N.add(DISHM[k].n); for(const d of DRINKS) N.add(d.n); for(const k in ING) N.add(ING[k].n); for(const k in NB){ N.add(NB[k].n); if(NB[k].s) N.add(NB[k].s); } }catch(e){}
 const L=[...N].filter(Boolean).map(lgN).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
 try{ LG_NRE=new RegExp('(?<![A-Za-zÀ-ÿ])(?:'+L.join('|')+')(?![A-Za-zÀ-ÿ])','g'); }catch(e){ LG_NRE=false; } return LG_NRE; }
const lgName=x=>{ const r=EN.get(lgN(x)); return r===undefined?x:r; };
function lgLook(k){ let r=EN.get(k); if(r!==undefined) return r;
 if(/\d/.test(k)){ const nums=[]; const t=EN.get(k.replace(LG_NUM,m=>(nums.push(m),'#'))); if(t!==undefined){ let i=0; return t.replace(/#/g,()=>lgNum(nums[i++]??'')); } }
 const re=lgNames(); if(re){ const caps=[], nums=[]; const t=k.replace(re,m=>(caps.push(m),'@')); if(caps.length){ const t2=t.replace(LG_NUM,m=>(nums.push(m),'#')); const v=EN.get(t2); if(v!==undefined){ let i=0,j=0; return v.replace(/[#@]/g,c=>c==='#'?lgNum(nums[i++]??''):lgName(caps[j++]??'')); } } }
 if(k.includes('ma grande')) return lgLook(k.replace(/ma grande/g,'mon grand'));
 for(const [rx,rep] of EN_RX){ if(rx.test(k)) return k.replace(rx,rep); }
 return undefined; }
// un morceau qu'on peut laisser tel quel : sans lettres, déjà en anglais, un prénom, un sigle
const lgKeep=p=>!/[A-Za-zÀ-ÿ]/.test(p)||EN_VAL.has(p.replace(LG_NUM,'#'))||/^[A-ZÀ-Ý][a-zà-ÿ'’-]+$/.test(p)||/^[A-Z0-9]{2,4}$/.test(p);
function lgPart(p,d){ const r=lgLook(p); if(r!==undefined) return r; if(lgKeep(p)) return p; return lgComp(p,d+1); }
// les textes composés : « Adore : Curry épicé », « Le Vieux-Port · MAR », « Truffe noire ×2 », « Rayan, apprenti »…
function lgComp(k,d){ if(d>3) return undefined; let m;
 const join=(parts,sep)=>{ const out=[]; for(const p of parts){ const r=lgPart(p,d); if(r===undefined) return undefined; out.push(r); } const t=out.join(sep); return t!==parts.join(sep)?t:undefined; };
 if(k.includes(' · ')) return join(k.split(' · '),' · ');
 if((m=k.match(/^([·♥✓✗•] )(.+)$/))){ const r=lgPart(m[2],d); return r!==undefined&&r!==m[2]?m[1]+r:undefined; }
 if((m=k.match(/^(.+?) : (.+)$/))){ const a=lgPart(m[1],d), b=lgPart(m[2],d); if(a!==undefined&&b!==undefined&&(a!==m[1]||b!==m[2])) return a+': '+b; }
 if((m=k.match(/^(.+) \(([^()]+)\)$/))){ const a=lgPart(m[1],d), b=lgPart(m[2],d); if(a!==undefined&&b!==undefined&&(a!==m[1]||b!==m[2])) return a+' ('+b+')'; }
 if((m=k.match(/^(.+) (×\d+|\d+ ?\/ ?\d+)$/))){ const a=lgPart(m[1],d); if(a!==undefined&&a!==m[1]) return a+' '+m[2]; }
 if(k.length<42&&k.includes(', ')) return join(k.split(', '),', ');
 return undefined; }
function lgAny(x){ const r=lgLook(x); if(r!==undefined) return r; const c=lgComp(x,1); return c===undefined?x:c; }
const LGC=new Map();
// les nombres à l'anglaise : 2 210 → 2,210 ; 4,3 → 4.3
const lgNum=m=>/^\d+,\d{1,2}$/.test(m)?m.replace(',','.'):m.replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g,'$1,');
function lgTr(s){ if(LANG!=='en'||!s) return null;
 if(!/[A-Za-zÀ-ÿ]/.test(s)){ const t=s.trim(); if(/^[+−-]?\d{1,3}(?:[ \u00a0\u202f]\d{3})+$|^\d+,\d$/.test(t)){ const r=s.replace(t,lgNum(t)); return r!==s?r:null; } return null; }
 const k=lgN(s); if(!k) return null;
 let r=LGC.get(k); if(r===undefined){ r=lgLook(k); if(r===undefined) r=lgComp(k,0); if(r===undefined||r===k) r=null; if(LGC.size>6000) LGC.clear(); LGC.set(k,r); }
 if(r===null) return null; const lead=s.match(/^\s*/)[0], tail=s.match(/\s*$/)[0]; return lead+r+tail; }
// quelques mots changent de sens selon l'endroit : l'onglet « Partie » des réglages (sauvegarde, nouvelle partie)
const EN_TABV={partie:'Progress'};
function lgCtx(x){ const p=x.parentElement; if(p&&p.dataset&&p.dataset.a==='tab'&&EN_TABV[p.dataset.v]&&LANG==='en') return EN_TABV[p.dataset.v]; return null; }
function lgNode(n){ if(n.nodeType===3){ if(n.parentElement&&n.parentElement.closest('[translate="no"]')) return; const c=lgCtx(n); if(c){ if(n.nodeValue!==c) n.nodeValue=c; return; } const r=lgTr(n.nodeValue); if(r!==null&&r!==n.nodeValue) n.nodeValue=r; return; }
 if(n.nodeType!==1||n.closest&&n.closest('script,style,svg,[translate="no"]')) return;
 const lgAt=e=>{ for(const a of ['aria-label','placeholder','title']){ const v=e.getAttribute&&e.getAttribute(a); if(v){ const r=lgTr(v); if(r!==null) e.setAttribute(a,r); } } };
 lgAt(n); if(n.querySelectorAll) n.querySelectorAll('[placeholder],[aria-label],[title]').forEach(lgAt);
 if(n.closest&&n.closest('textarea,input')) return;
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT); let t; const L=[]; while((t=w.nextNode())) L.push(t); for(const x of L){ if(x.parentElement&&x.parentElement.closest('[translate="no"]')) continue; const c=lgCtx(x); if(c){ if(x.nodeValue!==c) x.nodeValue=c; continue; } const r=lgTr(x.nodeValue); if(r!==null&&r!==x.nodeValue) x.nodeValue=r; } }
if(LANG==='en'){ try{ document.documentElement.lang='en';
 const mo=new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') lgNode(m.target); else for(const n of m.addedNodes) lgNode(n); } });
 const go=()=>{ lgNode(document.body); mo.observe(document.body,{childList:true,subtree:true,characterData:true}); };
 if(document.body) go(); else document.addEventListener('DOMContentLoaded',go);
}catch(e){ console.warn(e); } }
// ce qui sort du jeu (notifications, partage) : traduit aussi
if(LANG==='en'){ const T=x=>{ try{ const r=lgTr(x); return r===null?x:r; }catch(e){ return x; } };
 try{ if(typeof APP_CAP!=='undefined'&&APP_CAP&&typeof APP_CAP.nativePromise==='function'){ const np=APP_CAP.nativePromise.bind(APP_CAP);
  APP_CAP.nativePromise=function(plugin,method,o){ try{ if(o&&plugin==='LocalNotifications'){ if(Array.isArray(o.notifications)) o=Object.assign({},o,{notifications:o.notifications.map(n=>Object.assign({},n,n.title?{title:T(n.title)}:{},n.body?{body:T(n.body)}:{}))}); if(o.name||o.description) o=Object.assign({},o,o.name?{name:T(o.name)}:{},o.description?{description:T(o.description)}:{}); }
   else if(o&&plugin==='Share') o=Object.assign({},o,o.title?{title:T(o.title)}:{},o.text?{text:T(o.text)}:{},o.dialogTitle?{dialogTitle:T(o.dialogTitle)}:{}); }catch(e){} return np(plugin,method,o); }; } }catch(e){}
 try{ if(navigator.share){ const ns=navigator.share.bind(navigator); navigator.share=function(d){ try{ if(d) d=Object.assign({},d,d.title?{title:T(d.title)}:{},d.text?{text:T(d.text)}:{}); }catch(e){} return ns(d); }; } }catch(e){} }
// les répliques déjà traduites s'écrivent directement en anglais (pas de bascule en fin de ligne)
if(LANG==='en'){ const f=scT; scT=function(s){
 // d'abord le texte brut ({{N}} et {{il|elle}} encore en place), puis le texte final
 try{ const raw=String(s), t=EN.get(lgN(raw)); if(t!==undefined&&t!==raw) return f.call(this,t).replace(/\bmon grand\b|\bma grande\b/g,'my dear'); }catch(e){}
 const r=f.apply(this,arguments); try{ const t=lgTr(r); return t===null?r:t; }catch(e){ return r; } }; }
function langHTML(){ return `<h3>Langue · Language</h3><div class="avB"><button class="b${LANG==='fr'?'':' alt'}" data-a="lang" data-v="fr" translate="no">Français</button><button class="b${LANG==='en'?'':' alt'}" data-a="lang" data-v="en">English</button></div><p class="sub">${LANG==='en'?'The whole game, story included, is in English. Spotted a mistake? Tell us in “Your feedback”.':'Tout le jeu, histoire comprise, existe en anglais. Une coquille ? Dis-le dans « Ton avis ».'}</p>`; }
ACT.lang=v=>{ if(v!=='fr'&&v!=='en') return; try{ localStorage.setItem('bv_lang',v); save(); }catch(e){} location.reload(); };
{ const f=optGameHTML; optGameHTML=function(){ return langHTML()+f(); }; }
