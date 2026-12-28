# v0.56 : prologue animé — l'âge d'or du bistrot d'Odette, la maladie, le déclin, la saisie, l'héritage et la dette
def RX(a,b,n=1):
    global js
    c=js.count(a); assert c==n,('intro_patch',a[:70],c); js=js.replace(a,b)
RX("function prologue(done){",r"""function prologue(done){ try{ if(typeof cinePrologue==='function'&&camOK()&&!LITE) return cinePrologue(done); }catch(e){ console.warn(e); } return prologue2D(done); }
function prologue2D(done){
 const P=k=>foodThumbs['who:'+k]||'', dishes=DISH.map(d=>foodThumbs[d.e]).filter(Boolean), tb=[thumbs.table2,thumbs.table3,thumbs.table,thumbs.tableP2].filter(Boolean), heads=['c','j','l','r','y','a','z'];
 const room=()=>{ let h='<div class="inRoom"><div class="inWall"><i class="inWin"></i><span class="inSign">Chez Odette</span><i class="inWin"></i></div><div class="inFloor"></div>'; let n=0;
  for(let r=0;r<3;r++){ const cols=r?4:3; for(let c=0;c<cols;c++){ const sc=.8+r*.22, x=(c+.5)/cols*100+(r===1?-4:r===2?3:0), y=36+r*22; h+=`<div class="inTb" style="left:${x}%;top:${y}%;--s:${sc};--d:${(n*37%100)/100*2.4}s;--g:${.4+((n*53)%100)/100*5.5}s;z-index:${r+1}"><img class="inH" src="${P(heads[n%7])}" alt=""><img class="inT" src="${tb[n%tb.length]||''}" alt=""><img class="inH" src="${P(heads[(n+3)%7])}" alt=""><img class="inD" src="${dishes[n%dishes.length]||''}" alt=""><b class="inC">+${8+n%5*3}</b></div>`; n++; } }
  return h+'<div class="inStar"><i>★</i><span>5,0</span></div><div class="inQ">'+[0,1,2,3,4].map(i=>`<img style="animation-delay:${i*.15}s" src="${P(heads[(i+2)%7])}" alt="">`).join('')+'<em>Complet ce soir</em></div></div>'; };
 const who=(k,name,img)=>`<div class="inWho"><span style="border-color:${SAGA_WHO[k][1]}"><img src="${img||P(k)}" alt=""></span><b style="color:${SAGA_WHO[k][1]}">${name||SAGA_WHO[k][0]}</b></div>`;
 const SC=[
  {y:'Ce matin',v:()=>`<div class="inSolo">${who('p')}${imAvis()}</div>`,t:IM_PRO[0],d:8,act:'Déchirer l’avis',tear:1},
  {y:'Mais…',v:()=>`<div class="inSolo">${imActe()}</div>`,t:IM_PRO[1],d:8,act:'Je reprends le bistrot'},
  {y:'Il y a vingt ans',v:()=>room(),c:'gold',t:IM_PRO[2],d:9,last:1}];
 let i=-1, tm=null, cnt=null; const el=document.createElement('div'); el.id='prolog'; el.className='intro'; document.body.appendChild(el);
 el.innerHTML='<div class="inBars"></div><div class="inStage"></div><div class="inCap"><small></small><p></p><div class="inBtns"><button class="prS" id="prSkip">Passer</button><button class="b" id="prNext">Suite ›</button></div></div>';
 const end=()=>{ clearTimeout(tm); clearInterval(cnt); state.prolog=1; save(); el.classList.add('out'); setTimeout(()=>el.remove(),500); done&&done(); };
 const go=()=>{ clearTimeout(tm); clearInterval(cnt); i++; if(i>=SC.length) return end(); const s=SC[i], stg=el.querySelector('.inStage');
  stg.className='inStage '+(s.c||''); stg.innerHTML=s.v(); void stg.offsetWidth; stg.classList.add('in');
  el.querySelector('.inBars').innerHTML=SC.map((_,k)=>`<i class="${k<i?'done':k===i?'on':''}" style="--t:${s.d}s"></i>`).join('');
  el.querySelector('.inCap small').textContent=s.y; const p=el.querySelector('.inCap p'); p.textContent=s.t; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in');
  el.querySelector('#prNext').textContent=s.last?'J’accepte le défi':s.act; el.querySelector('#prSkip').style.display=s.last?'none':'';
  const t0=performance.now(), nums=[...stg.querySelectorAll('[data-cnt]')], star=stg.querySelector('.inStar span');
  cnt=setInterval(()=>{ const k=Math.min(1,(performance.now()-t0)/(s.d*650)); for(const n of nums) n.textContent=Math.round(+n.dataset.cnt*k).toLocaleString('fr-FR')+' pièces'; if(s.star&&star) star.textContent=(s.star[0]+(s.star[1]-s.star[0])*k).toFixed(1).replace('.',','); if(k>=1) clearInterval(cnt); },60); };
 el.addEventListener('click',e=>{ if(e.target.closest('#prSkip')) return end(); if(e.target.closest('#prNext')||e.target.closest('.imAvis')) imGeste(el,SC[i],go); });
 go();
}
function prologueOld(done){""")
