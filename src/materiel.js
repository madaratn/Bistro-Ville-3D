/* =========================================================
   LE MATÉRIEL DE CUISINE ÉVOLUE (v0.99.77)
   Demande de Sally : « une évolution du matériel qui se fait avec le temps, plus le niveau est haut plus il est performant, le temps
   devient plus long d'un niveau à un autre et on peut accélérer avec les coins du jeu » ; « l'amélioration coûte déjà l'argent du jeu
   et n'est disponible qu'après un certain niveau ».
   - Un niveau par famille (gazinières, fours, plans de travail, éviers) et non par meuble : vendre, ranger ou racheter une gazinière
     ne perd rien, et une nouvelle a tout de suite le niveau de sa famille.
   - state.mat[famille]={l:niveau, a:début, d:durée en secondes} ; a et d seulement pendant une amélioration. Une partie d'avant n'a
     rien : niveau 1, exactement la vitesse qu'elle avait. La vitesse propre du meuble (gazinière pro ×1,6) se multiplie toujours.
   - Le temps est celui de l'horloge, comme au potager : il avance jeu fermé. Le matériel continue de servir pendant ce temps.
   - Finir tout de suite coûte au plus le prix de l'amélioration, et de moins en moins à mesure que l'attente avance.
   ========================================================= */
const MATF={stove:['Gazinières','Cuisson','stove2','stove'],oven:['Fours','Cuisson','oven2','oven'],prep:['Plans de travail','Préparation','prep2','prep'],sink:['Éviers','Vaisselle','sink']};
// pour atteindre le niveau 2, 3… : [pièces, niveau du bistrot, secondes]
const MATN=[[150,2,300],[300,4,900],[600,6,2700],[1200,8,7200],[2200,10,14400],[3800,12,28800],[6000,15,43200],[9000,18,86400],[13000,22,172800]], MAT_MAX=MATN.length+1, MAT_PAS=5;
const matE=k=>(state.mat&&state.mat[k])||{l:1}, matNiv=k=>clamp(matE(k).l|0,1,MAT_MAX), matPc=l=>(l-1)*MAT_PAS;
const matMul=k=>MATF[k]?1+matPc(matNiv(k))/100:1;
const matVit=t=>{ const F=FURN[t]; return String(Math.round((F.speed||1)*matMul(F.kind)*100)/100).replace('.',','); };
// l'allure se voit : cuivre au niveau 4, crédence ou montants au 7, tout en or au 10
const matAllure=k=>{ if(!MATF[k]) return 0; const l=matNiv(k); return l>=MAT_MAX?3:l>=7?2:l>=4?1:0; };
const matReste=k=>{ const m=matE(k); return m.a?clamp(m.d-(Date.now()-m.a)/1000,0,m.d):0; };      // une horloge reculée ne rallonge pas l'attente
const matVite=k=>{ const m=matE(k), n=MATN[matNiv(k)-1]; return m.a&&n?Math.max(10,Math.ceil(n[0]*matReste(k)/m.d/5)*5):0; };
const matT=s=>{ s=Math.ceil(s); if(s<60) return s+' s'; const m=Math.ceil(s/60), h=Math.floor(m/60); return h?h+' h'+(m%60?' '+String(m%60).padStart(2,'0'):''):m+' min'; };
const matPeut=k=>{ const n=MATN[matNiv(k)-1]; return !!n&&!matE(k).a&&state.level>=n[1]&&state.coins>=n[0]; };

let matT0=0;      // un double toucher sur « Améliorer » ne doit pas payer aussi « Finir »
ACT.matup=k=>{ if(!MATF[k]||!matPeut(k)) return; const l=matNiv(k), n=MATN[l-1]; state.coins-=n[0]; (state.mat||(state.mat={}))[k]={l,a:Date.now(),d:n[2]}; matT0=performance.now(); sfx('coin'); vib(15); save(); };
ACT.matfin=k=>{ if(!MATF[k]||!matE(k).a||performance.now()-matT0<900) return; const c=matVite(k); if(state.coins<c) return; state.coins-=c; matFini(k); };
function matFini(k){ const l=Math.min(MAT_MAX,matNiv(k)+1); state.mat[k]={l}; sfx('level'); vib(20);
 for(const f of state.furn) if(kindOf(f)===k) sparkle(f.x,f.y,10,'#ffe08a');
 toast(MATF[k][0]+' : niveau '+l+', '+matPc(l)+' % plus rapide'); save(); try{ badgeUpd(); }catch(e){} }
// chaque seconde : ce qui est fini, et le temps qui reste dans la fenêtre
function matTick(){ if(!state||!state.mat||showBak||wiping||warming||cine||mode==='show'||titleOn) return; let r=false;
 for(const k in MATF) if(matE(k).a&&matReste(k)<=0){ matFini(k); r=true; }
 if(ui.panel!=='mat') return; if(r) return renderPanel();
 for(const e of document.querySelectorAll('#mc [data-mat]')){ const k=e.dataset.mat, m=matE(k); if(!m.a) continue; const b=e.querySelector('.matB i'), t=e.querySelector('.matR'), p=e.querySelector('.matP');
  b.style.width=100*(1-matReste(k)/m.d)+'%'; const s=matT(matReste(k)), c=fmt(matVite(k)); if(t.dataset.t!==s){ t.dataset.t=s; t.textContent='Prêt dans '+s; } if(p.dataset.c!==c) return renderPanel(); } }
setInterval(()=>{ try{ matTick(); }catch(e){ console.warn(e); } },1000);

function matLigne(k){ const [nom,quoi,...T]=MATF[k], l=matNiv(k), n=MATN[l-1], m=matE(k), im=T.find(t=>state.furn.some(f=>f.t===t))||T[T.length-1], c=matVite(k);
 let bas, bt='';
 if(!n) bas='<span class="matR">Au sommet : on ne fait pas mieux.</span>';
 else if(m.a){ const s=matT(matReste(k)); bas=`<span class="bar matB"><i style="width:${100*(1-matReste(k)/m.d)}%"></i></span><span class="matR" data-t="${s}">Prêt dans ${s}</span>`; bt=`<button class="b sm matP" data-a="matfin" data-v="${k}" data-c="${fmt(c)}" ${state.coins<c?'disabled':''}><small>Finir</small><b>${fmt(c)} 🪙</b></button>`; }
 else if(state.level<n[1]){ bas=`<span class="matR">Ensuite : +${matPc(l+1)} %</span>`; bt=`<span class="matK">🔒 Bistrot niveau ${n[1]}</span>`; }
 else { bas=`<span class="matR">Ensuite : +${matPc(l+1)} %</span><span class="matR">Durée : ${matT(n[2])}</span>`; bt=`<button class="b sm green matP" data-a="matup" data-v="${k}" ${state.coins<n[0]?'disabled':''}><small>Améliorer</small><b>${fmt(n[0])} 🪙</b></button>`; }
 return `<div class="matL al${matAllure(k)}" data-mat="${k}"><div class="matI"><img src="${thumbs[im]||''}" alt=""><em>${l}</em></div><div class="matX"><b>${nom}</b><span class="matS">${l>1?quoi+' : +'+matPc(l)+' %':quoi}</span>${bas}</div>${bt}</div>`; }
PANELS.mat=()=>({title:'Matériel de cuisine',html:'<p class="sub">Chaque niveau rend la cuisine plus rapide. L’amélioration continue même quand le jeu est fermé.</p>'+Object.keys(MATF).map(matLigne).join('')});
PICON.mat=['gear','#ffc08a','#e5773d','#a84b1c'];
MORE.push(['mat','Matériel de cuisine','gear','#ffc08a','#e5773d','#a84b1c']);
{ const f=todo; todo=function(){ const T=f.apply(this,arguments); try{ T.mat=Object.keys(MATF).filter(matPeut).length; }catch(e){} return T; }; }      // sur la tuile seulement : le bouton « Plus » ne réclame rien
// en salle, toucher un appareil ouvre la fenêtre (tap, src/render3d.js : après les clients, les plats et l'équipe)
function matTouche(sx,sy){ if(mode!=='play'||visit.on||showBak||rush||tutS||!state.tuto) return false; for(const f of state.furn) if(MATF[kindOf(f)]&&near(sx,sy,f.x+.5,.55,f.y+.5,24)){ sfx('pop'); openPanel('mat'); return true; } return false; }
// les anciennes parties : une ligne dans « Quoi de neuf ? »
function matInit(vieux){ if(state.mt77) return ''; state.mt77=1; return vieux?'<div class="row"><div class="emo">🍳</div><div class="info"><div class="t">Ton matériel de cuisine évolue</div><div class="sub">Gazinières, fours, plans de travail et éviers ont dix niveaux, de plus en plus rapides. Touche un appareil en cuisine, ou ouvre Plus, Cuisine et terrasse.</div></div></div>':''; }
// le rappel du téléphone (src/partage.js), s'il reste plus d'une demi-heure d'attente
function matRappel(){ let b=0; for(const k in MATF){ const m=matE(k); if(!m.a) continue; const t=m.a+m.d*1000; if(t>Date.now()+30*60e3&&(!b||t<b)) b=t; } return b?[{id:7105,at:rapHour(b),title:'Ta cuisine est prête',body:'Mamie Odette : « Le matériel est amélioré. Viens voir comme ça chauffe ! »'}]:[]; }

// ---------- l'allure des appareils ----------
{ const f=buildFurn; buildFurn=function(t,o){ const g=f.apply(this,arguments), F=FURN[t], n=o?matAllure(F.kind):0; if(n) matPare(g,F,n); return g; }; }
function matPare(g,F,n){ const k=F.kind, met=M(n>2?'#f0c23c':'#c9713a',{metalness:.7,roughness:.25}), pizza=k==='oven'&&F.speed>1, L=k==='stove'?.86:k==='oven'?(pizza?.9:.84):.9, P=k==='stove'?.86:k==='oven'?(pizza?.84:.8):k==='sink'?.82:.84, y=k==='oven'?(pizza?.44:.95):k==='stove'?.565:.55;
 for(const s of [-1,1]){ g.add(mesh(RB(L,.05,.035,.012),met,0,y,s*P/2)); g.add(mesh(RB(.035,.05,P,.012),met,s*L/2,y,0)); g.add(mesh(RB(.3,.04,.02,.008),met,s*.2,.07,P/2,false)); }
 if(n<2) return;
 if(k==='oven'){ for(const a of [-1,1]) for(const b of [-1,1]) g.add(mesh(CY(.028,.028,y,10),met,a*(L/2-.01),y/2,b*(P/2-.01))); }
 else { g.add(mesh(RB(L,.26,.03,.012),met,0,y+.14,-P/2-.005)); for(let i=0;i<3;i++){ const x=-.24+i*.24; g.add(mesh(CY(.05-.008*i,.05-.008*i,.012,16).clone().rotateX(Math.PI/2),M('#3a3d44',{metalness:.6,roughness:.35}),x,y+.15,-P/2+.02,false)); } }
 if(n>2) g.add(mesh(SP(.05,12,10),met,0,k==='oven'?(pizza?.38:.87):.4,P/2+.01,false)); }
