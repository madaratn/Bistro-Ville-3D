/* =========================================================
   LA LANGUE (v0.99.17) : première étape de la version anglaise
   Réglages → Jeu → Langue. En anglais, les textes affichés sont traduits à la volée (dictionnaire
   de phrases exactes + quelques modèles pour les nombres). L'interface d'abord ; l'histoire suivra.
   ========================================================= */
const LANG=(()=>{ try{ return localStorage.getItem('bv_lang')==='en'?'en':'fr'; }catch(e){ return 'fr'; } })();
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
const EN=new Map(); for(const k in EN_SRC) EN.set(lgN(k),EN_SRC[k]);
const EN_RX=[[/^Météo du jour : (grand soleil|quelques nuages|pluie)\. (.+)$/,(m,a,b)=>'Today\u2019s weather: '+({'grand soleil':'sunny','quelques nuages':'a few clouds','pluie':'rain'})[a]+'. '+(EN.get(lgN(b))||b)]];
function lgTr(s){ if(LANG!=='en'||!s||!/[A-Za-zÀ-ÿ]/.test(s)) return null; const k=lgN(s); if(!k) return null; let r=EN.get(k);
 if(r===undefined&&/\d/.test(k)){ const nums=[]; const t=EN.get(k.replace(/\d+(?:[ .,]\d+)*/g,m=>(nums.push(m),'#'))); if(t!==undefined){ let i=0; r=t.replace(/#/g,()=>nums[i++]??''); } }
 if(r===undefined) for(const [rx,rep] of EN_RX){ if(rx.test(k)){ r=k.replace(rx,rep); break; } }
 if(r===undefined||r===k) return null; const lead=s.match(/^\s*/)[0], tail=s.match(/\s*$/)[0]; return lead+r+tail; }
function lgNode(n){ if(n.nodeType===3){ const r=lgTr(n.nodeValue); if(r!==null&&r!==n.nodeValue) n.nodeValue=r; return; }
 if(n.nodeType!==1||n.closest&&n.closest('script,style,svg,textarea,input')) return;
 for(const a of ['aria-label','placeholder','title']){ const v=n.getAttribute&&n.getAttribute(a); if(v){ const r=lgTr(v); if(r!==null) n.setAttribute(a,r); } }
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT); let t; const L=[]; while((t=w.nextNode())) L.push(t); for(const x of L){ const r=lgTr(x.nodeValue); if(r!==null&&r!==x.nodeValue) x.nodeValue=r; } }
if(LANG==='en'){ try{ document.documentElement.lang='en';
 const mo=new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') lgNode(m.target); else for(const n of m.addedNodes) lgNode(n); } });
 const go=()=>{ lgNode(document.body); mo.observe(document.body,{childList:true,subtree:true,characterData:true}); };
 if(document.body) go(); else document.addEventListener('DOMContentLoaded',go);
}catch(e){ console.warn(e); } }
// l'histoire reste en français pour l'instant : on le dit une fois
if(LANG==='en'){ const f=scenePlay; scenePlay=function(o){ const r=f.apply(this,arguments); try{ const q=document.querySelector('#sc .scQ'); if(q&&!q.querySelector('.scEn')) q.insertAdjacentHTML('beforeend','<span class="scEn">Dialogue in French for now</span>'); }catch(e){} return r; }; }
function langHTML(){ return `<h3>Langue · Language</h3><div class="avB"><button class="b${LANG==='fr'?'':' alt'}" data-a="lang" data-v="fr">Français</button><button class="b${LANG==='en'?'':' alt'}" data-a="lang" data-v="en">English (beta)</button></div><p class="sub">${LANG==='en'?'The English version is in progress: menus and tips first, the story next.':'La version anglaise est en cours : les menus et les conseils d’abord, l’histoire ensuite.'}</p>`; }
ACT.lang=v=>{ if(v!=='fr'&&v!=='en') return; try{ localStorage.setItem('bv_lang',v); save(); }catch(e){} location.reload(); };
{ const f=optGameHTML; optGameHTML=function(){ return langHTML()+f(); }; }
