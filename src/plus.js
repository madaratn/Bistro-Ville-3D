/* =========================================================
   LE MENU « PLUS » RANGÉ (v0.99.82)
   Demande de Sally : « le menu Plus est beaucoup trop rempli, le réorganiser et fusionner ce qui a du sens pour être ensemble ».
   - vingt tuiles avant ; maintenant le profil, six tuiles en deux rayons, et quatre petits boutons. Tout tient sans défiler ;
   - les fenêtres qui vont ensemble partagent une barre d'onglets (PG_G). Chacune reste une vraie fenêtre (ui.panel, PANELS, openPanel
     inchangés) : tout ce qui les ouvrait ailleurs marche comme avant, et montre ses voisines en plus ;
   - ce qui est déjà dans le tiroir de gauche (Histoire, Missions, Ville, Succès, Noël : src/ecran.js) n'est plus répété ici, et la
     pastille de « Plus » ne le compte plus : elle disait deux fois la même chose.
   Une nouvelle entrée ajoutée à MORE sans être rangée ici apparaît quand même, dans une rangée à part.
   ========================================================= */
// tuile : [nom, [fenêtre, nom de l'onglet]…] ; la première fenêtre est celle que la tuile ouvre. « avant » : ces onglets passent devant les siens
const PG_G={
 mat:{n:'Cuisine et terrasse',L:[['mat','Matériel'],['terrasse','Terrasse']]},
 shop:{n:'Boutique et styles',L:[['shop'],['shows','Styles']],avant:1},
 garden:{n:'Jardin et ingrédients',L:[['garden'],['exc','Boost']]},
 market:{n:'Place et voisins',L:[['market','Marché'],['habit','Habitués'],['projets','Projets'],['chat','Le chat']]},
};
const PG_R=[['Le bistrot',['mat','shop','gestion']],['Le quartier',['garden','market','quiz']]];
const PG_P=['photo','avis','tuto','quit'], PG_TIROIR=['story','daily','ville','succes','noel'];
const pgGroupe=p=>ui.prR&&p==='hab'?undefined:Object.values(PG_G).find(g=>g.L.some(x=>x[0]===p));
// les onglets de la fenêtre ouverte, ceux de ses voisines compris : [fenêtre, onglet ou '', nom]
function pgOnglets(){ const p=ui.panel, g=pgGroupe(p), pr=q=>(TABS[q]||[]).map(t=>[q,t[0],t[1]]); if(!g) return pr(p);
 const L=g.L.flatMap(([q,n])=>TABS[q]?pr(q):[[q,'',n]]); return g.avant?[...L.filter(x=>!x[1]),...L.filter(x=>x[1])]:L; }
const pgIci=x=>x[0]===ui.panel&&(!x[1]||x[1]===ui.tab);
function pgAller(x){ if(x[0]===ui.panel) return x[1]?ACT.tab(x[1]):undefined;
 const L=pgOnglets(), sens=L.findIndex(y=>y[0]===x[0]&&y[1]===x[1])-L.findIndex(pgIci); ui.subD=null; ui.plot=null; openPanel(x[0],x[1]||undefined); try{ flGlisse(sens); }catch(e){} }
ACT.grp=v=>{ const [p,t]=v.split('/'); if(pgGroupe(p)) pgAller([p,t||'']); };
{ const f=renderPanel0; renderPanel0=function(){ f.apply(this,arguments); $('#tabs').classList.remove('pgS'); if(!pgGroupe(ui.panel)) return; const T=todo(), t=$('#tabs'), g0=t.scrollLeft;
  t.innerHTML=pgOnglets().map(x=>{ const la=x[0]===ui.panel, n=x[1]?0:T[x[0]]||0; return `<button class="${pgIci(x)?'on':''}" data-a="${la&&x[1]?'tab':'grp'}" data-v="${la&&x[1]?x[1]:x[0]+'/'+x[1]}">${x[2]}${n?` <i class="acTd">${n>9?'9+':n}</i>`:''}</button>`; }).join('');
  t.classList.remove('hide'); t.classList.toggle('pgS',t.children.length===4); t.scrollLeft=g0; }; }

// ---------- le menu ----------
const pgIco=m=>`<i class="ic" style="--g1:${m[3]};--g2:${m[4]};--g3:${m[5]}">${svg(m[2])}</i>`;
PANELS.more=()=>{ const M=k=>MORE.find(m=>m[0]===k), T=todo(), rangees=new Set([...PG_P,...PG_TIROIR,'profil']);
 const tuile=k=>{ const m=M(k); if(!m) return ''; const g=PG_G[k]; (g?g.L:[[k]]).forEach(x=>rangees.add(x[0])); const n=(g?g.L:[[k]]).reduce((s,x)=>s+(T[x[0]]||0),0);
  return `<button class="moreB" data-a="go" data-v="${k}">${pgIco(m)}<span>${g?g.n:m[1]}</span>${n?'<em>'+(n>9?'9+':n)+'</em>':''}</button>`; };
 let h=`<button class="pfR pgM" data-a="go" data-v="profil">${pfImg(pfIc())}<span><b translate="no">${mpEsc(state.name)}</b><small>Profil et réglages</small></span><u>›</u></button>`+prBandeau();
 h+=PG_R.map(([n,L])=>`<h3>${n}</h3><div class="moreG">${L.map(tuile).join('')}</div>`).join('');
 const reste=MORE.filter(m=>!rangees.has(m[0])).map(m=>tuile(m[0])).join(''); if(reste) h+=`<div class="moreG pgA">${reste}</div>`;
 h+='<div class="pgP">'+PG_P.map(M).filter(Boolean).map(m=>`<button data-a="go" data-v="${m[0]}">${pgIco(m)}<span>${m[1]}</span></button>`).join('')+'</div>';
 return {title:'Plus',html:h}; };
// chaque fenêtre porte l'icône de sa tuile (plusieurs n'avaient que l'étoile par défaut)
for(const m of MORE) if(!PICON[m[0]]||m[0]==='gestion') PICON[m[0]]=m.slice(2);
{ const f=todo; todo=function(){ const T=f.apply(this,arguments); T.more=(T.garden||0)+(T.exc||0)+(T.quiz||0); return T; }; }

// ceux qui avaient déjà une partie : une ligne dans « Quoi de neuf ? »
function pgInit(vieux){ if(state.pg82) return ''; state.pg82=1; return vieux?'<div class="row"><div class="emo">🗂️</div><div class="info"><div class="t">Le menu Plus est rangé</div><div class="sub">Ce qui va ensemble partage une fenêtre à onglets. Histoire, missions, Ville et succès sont dans le bouton aux quatre carrés, à gauche.</div></div></div>':''; }
