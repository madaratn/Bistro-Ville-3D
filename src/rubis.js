/* =========================================================
   LES RUBIS, LA MONNAIE PREMIUM (v0.99.97)
   Demandes de Sally (2 janvier) : « un autre type de coin […] juste fait pour acheter des choses premium », « une boutique où on peut acheter
   ces coins-là », « on peut juste les acheter qu'avec l'argent réel », « on peut aussi acheter de l'argent du jeu avec des coins premium ».
   - Les rubis ne se gagnent pas en jouant. Ils paient tout le premium : tenues, vaisselle, packs, personnages. 100 rubis valent environ 1 €.
   - Aucun vrai paiement : RB_OUVERT reste faux tant que le compte Google de Sally n'est pas vérifié. Les prix en euros sont affichés, les boutons
     disent « Bientôt ». En mode aperçu (pubOn, src/pubs.js), un achat d'essai ajoute des rubis sans payer ; il disparaît à l'ouverture.
   - Pour ouvrir la vente : brancher Google Play dans ACT.rbach (créditer après confirmation de Google, jamais avant), passer RB_OUVERT à vrai,
     revoir privacy.html et la fiche du Store avec l'accord de Sally, et les phrases « Rien n'est à payer aujourd'hui » de src/persos.js et src/boutique.js.
   - state.rb={n:solde, es:rubis d'essai reçus}. Absent ou abîmé : zéro. Ce qui a été acheté en pièces avant la v0.99.97 reste acquis.
   ========================================================= */
const RB_OUVERT=false, RB_PERSO=300, RB_TAUX=100;      // prix d'un personnage ; pièces du jeu pour un rubis
const RB_L=[['Poignée de rubis',100,.99],['Bourse de rubis',320,2.99],['Écrin de rubis',550,4.99],['Grand écrin',1200,9.99]];      // nom, rubis, prix en euros (propositions)
const RB_ECH=[10,50,100];
const rbN=()=>{ const r=state&&state.rb; return r&&typeof r==='object'&&Number.isFinite(r.n)&&r.n>0?Math.floor(r.n):0; };
function rbMet(n){ if(!state.rb||typeof state.rb!=='object'||Array.isArray(state.rb)) state.rb={}; state.rb.n=Math.max(0,Math.floor(n)); }
// paie, ou dit non
function rbPaye(p){ if(!(p>=0)||rbN()<p) return false; rbMet(rbN()-p); return true; }
const rbI='<i class="rbI" role="img" aria-label="rubis"></i>', rbPx=n=>`${fmt(n)} ${rbI}`, rbEuro=p=>LANG==='en'?'€'+p.toFixed(2):p.toFixed(2).replace('.',',')+' €';
const rbEssai=()=>!RB_OUVERT&&pubOn;
// un achat direct demande deux touchers : le bouton devient « Confirmer », et redevient normal au bout de cinq secondes
let rbC='', rbCt=0;
const rbAtt=k=>rbC===k&&performance.now()-rbCt<5000;
function rbSur(k){ if(rbAtt(k)){ rbC=''; return true; } rbC=k; rbCt=performance.now(); sfx('pop'); setTimeout(()=>{ if(rbC===k&&!rbAtt(k)){ rbC=''; if(['rubis','prem','vais','perso'].includes(ui.panel)){ const m=$('#mc'), y=m.scrollTop; renderPanel(); m.scrollTop=y; } } },5100); return false; }

// le solde, en haut de chaque rayon de la boutique
const rbBarre=()=>`<button class="rbB" data-a="rbva"><span>${rbPx(rbN())}</span><em>Acheter des rubis</em></button>`;
const rbManque=p=>rbN()<p?`<p class="tnN">Il te manque ${fmt(p-rbN())} rubis.</p><button class="b sm alt" data-a="rbva">Acheter des rubis</button>`:'';
ACT.rbva=()=>prVers('rubis');

PICON.rubis=['prem','#ff9db0','#c8203f','#7d0f26'];
PANELS.rubis=()=>{ const es=rbEssai();
 let h=`<div class="rbH"><small>Tes rubis</small><b>${rbPx(rbN())}</b></div><p class="sub">Les rubis s’achètent seulement avec de l’argent réel. Ils servent à acheter tout ce qui est premium.</p>`;
 if(!RB_OUVERT) h+=`<p class="bpE">${es?'Mode essai : aucun paiement, les rubis sont ajoutés pour tester.':'Les achats ne sont pas encore ouverts : rien n’est à payer aujourd’hui.'}</p>`;
 h+=`<div class="rbG">${RB_L.map(([n,q,p],i)=>`<div class="rbO"><span class="rbT t${i}">${rbI.repeat(Math.min(3,i+1))}</span><b>${n}</b><strong>${rbPx(q)}</strong><small>${Math.round(q/p)} rubis pour 1 €</small><button class="b sm green" data-a="rbach" data-v="${i}" ${RB_OUVERT||es?'':'disabled'}><b>${rbEuro(p)}</b><small>${rbAtt('r'+i)?'Confirmer':es?'Achat d’essai':RB_OUVERT?'Acheter':'Bientôt'}</small></button></div>`).join('')}</div>`;
 h+=prTitre('Changer en pièces du jeu')+`<div class="rbE">${RB_ECH.map(q=>`<button data-a="rbech" data-v="${q}" ${rbN()<q?'disabled':''}><span>${rbPx(q)}</span><u>→</u><span>${fmt(q*RB_TAUX)} 🪙</span><em>${rbAtt('e'+q)?'Confirmer':'Échanger'}</em></button>`).join('')}</div><p class="sub">Un échange est définitif : les pièces ne redeviennent pas des rubis.</p>`;
 return {title:'Boutique de rubis',html:prRetour(h)}; };
ACT.rbach=i=>{ const L=RB_L[+i]; if(!L||!rbEssai()) return; if(!rbSur('r'+i)) return; rbMet(rbN()+L[1]); state.rb.es=(state.rb.es||0)+L[1]; save(); sfx('level'); vib(20); toast('Essai : +'+L[1]+' rubis, sans paiement.'); };
ACT.rbech=v=>{ const q=+v; if(!RB_ECH.includes(q)||rbN()<q||!rbSur('e'+q)||!rbPaye(q)) return; state.coins+=q*RB_TAUX; save(); hud(); sfx('coin'); vib(20); toast('+'+fmt(q*RB_TAUX)+' pièces du jeu.'); };      // (pas earn : ce n'est pas une recette du bistrot)

// ---------- garder un personnage premium pour de bon ----------
{ const f=pkGeste; pkGeste=function(k){ const h=f(k); if(!PK[k].pr||pkS().o[k]||state.level<pkNv(k)) return h; const B=`<button class="b sm alt" data-a="pkach" data-v="${k}">${rbAtt('p'+k)?'Confirmer':'Garder pour toujours'} · ${rbPx(RB_PERSO)}</button>`; return h.replace(/<\/p>$/,B+'</p>').replace('class="tnF"><button class="b sm alt" data-a="tnva"','class="tnF rbK"><button class="b sm alt" data-a="tnva"'); }; }
ACT.pkach=k=>{ const P=pkS(), p=PK[k]; if(!p||!p.pr||P.o[k]||state.level<pkNv(k)) return; if(rbN()<RB_PERSO) return ACT.rbva(); if(!rbSur('p'+k)||!rbPaye(RB_PERSO)) return;
 P.o[k]=P.vu[k]=dayNow(); if(P.inv===k) delete P.inv; const s=pkAt(k); let ici=true;
 if(s){ if(!state.staff.some(x=>x!==s&&pkDe(x)&&!x.inv)||state.staff.length-1<maxStaff()) delete s.inv; }      // l'invité du jour reste ; équipe complète : il finit sa journée, puis attend au repos
 else if(pkLibre()) pkEntre(k); else { P.r[k]=pkFiche(k); ici=false; }
 save(); hud(); pkVue.joie=1.6; sfx('level'); vib(30); toast(ici?p.nom+' est à toi pour toujours.':p.nom+' est à toi, et attend une place dans l’équipe.'); };

function rbInit(vieux){ if(state.rb!==undefined) rbMet(rbN()); if(state.rb97) return ''; state.rb97=1; return vieux?'<div class="row"><div class="emo">💎</div><div class="info"><div class="t">Les rubis, la monnaie premium</div><div class="sub">Les tenues, la vaisselle et les personnages premium se paient maintenant en rubis. Tout ce que tu as déjà acheté reste à toi. Les achats ne sont pas encore ouverts.</div></div></div>':''; }
