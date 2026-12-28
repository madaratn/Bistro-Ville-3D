/* =========================================================
   LES VIGNETTES TOUTES PRÊTES (v0.99.49)
   À chaque lancement, le jeu photographiait lui-même ses meubles, ses plats, ses ingrédients, ses portraits, ses sols, ses murs et ses tapis
   (près de 500 images) : plus de dix secondes d'attente sur un téléphone lent, puis de petites saccades pendant les premières minutes.
   Elles sont maintenant dans le jeu (src/vignettes.json, fait par tools/vignettes.py) : la page pèse un peu plus, le téléphone n'a plus rien à faire.
   Une image qui manque (un meuble ajouté sans relancer l'outil) est photographiée comme avant ; les enseignes, qui portent le nom du
   restaurant, sont redessinées à la première ouverture de l'atelier.
   ========================================================= */
const VIG={ok:false,qui:null,noms:[],nom:'Chez Odette'};
// au lancement (la langue est connue) : les images communes, puis celles qui portent des mots dans cette langue
function vigPose(){ const v=PRETS; if(VIG.ok||!v||!v.t) return; const P='data:image/webp;base64,', met=(o,s)=>{ for(const k in s||{}) o[k]=P+s[k]; }, L=(v.l||{})[LANG]||{};
 met(thumbs,v.t); met(thumbs,L.t); met(foodThumbs,v.f); met(foodThumbs,L.f); met(SWC,v.s); met(SWC,L.s); VIG.noms=v.n||[]; VIG.qui={}; met(VIG.qui,v.w); VIG.ok=true; for(const k of ['t','f','s','w','l']) v[k]=null; }
{ const f=makeThumbs; makeThumbs=function(){ vigPose(); return f(); }; }
// une image à photographier : celle qui manque
const vigA=(o,k)=>o[k]===undefined;
// reste-t-il quelque chose à photographier avant que le jeu se montre ?
function vigReste(){ if(!VIG.ok) return true; for(const k in FURN) if(vigA(thumbs,k)) return true; for(const k in WOBJ) if(vigA(thumbs,'wo:'+k)) return true;
 for(const d of DISH) if(FOOD_BUILD[d.id]&&vigA(foodThumbs,d.e)) return true; for(const d of DRINKS) if(FOOD_BUILD[d.id]&&vigA(foodThumbs,d.e)) return true;
 for(const k in ING_BUILD) if(ING[k]&&vigA(foodThumbs,ING[k].e)) return true; for(let i=0;i<BEL_BUILD.length;i++) if(vigA(foodThumbs,'bel:'+i)) return true; return false; }
// les portraits des personnages : ceux des grandes scènes, déjà photographiés eux aussi (l'image simple reste pour qui a coupé les personnages détaillés)
{ const f=portraitsInit; portraitsInit=function(){ f(); if(VIG.qui&&HD.on&&BUST.on) for(const k in VIG.qui) foodThumbs['who:'+k]=VIG.qui[k]; }; }
{ const f=bustShots; bustShots=function(){ if(VIG.qui&&Object.keys(WHO_LOOK).every(k=>!PORTRAIT[k]||VIG.qui[k])) return; return f(); }; }
// l'atelier : les enseignes au nom du restaurant. Une enseigne est une planche peinte : on dessine la planche, vue un peu de côté comme sur les autres photos.
function vigNoms(){ if(!VIG.ok||!state||state.name===VIG.nom||!VIG.noms.length) return; VIG.nom=state.name; const L=VIG.noms.slice(), c=document.createElement('canvas'), x=c.getContext('2d'); c.width=c.height=192;
 const pas=()=>{ const k=L.shift(); if(!k){ if(mode==='edit') editUI(); return; } try{ const t=signTex(k.slice(7)); x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,192,192); x.setTransform(86.5*1.9/512,5.05*1.9/512,0,89.4*.48/128,96,96); x.drawImage(t.image,-256,-64); t.dispose(); thumbs[k]=c.toDataURL('image/webp',.92); }catch(e){ console.warn('enseigne',k,e); } setTimeout(pas,30); }; setTimeout(pas,250); }
{ const f=editUI; editUI=function(){ const r=f.apply(this,arguments); try{ vigNoms(); }catch(e){} return r; }; }
