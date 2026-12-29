# Des notifications plus petites (v0.99.73, src/notif.css) : deux lignes au plus. Un texte plus long tourne ses lignes tout seul,
# deux par deux, le temps de les lire. La mesure attend 60 ms : la traduction passe après l'écriture du message.
RX("typoEl(t); t.classList.add('on'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('on'),Math.min(6500,1900+String(s).length*42)); }",
"""typoEl(t); const b=document.createElement('span'); b.className='ntT'; b.append(...t.childNodes); t.appendChild(b); t.classList.remove('sui'); t.classList.add('on'); clearTimeout(toastT);
 toastT=setTimeout(()=>{ const L=Math.max(1,Math.round(b.scrollHeight/16)), P=Math.ceil(L/2), n=b.textContent.length, d=P>1?1100+n/P*42:Math.min(6500,1900+n*42); let p=0;
  const pas=()=>{ if(p>=P) return t.classList.remove('on','sui'); b.scrollTop=p*32; t.classList.toggle('sui',++p<P); toastT=setTimeout(pas,d); }; pas(); },60); }""")
# la hauteur de l'objectif (une ou deux lignes, téléphone plié ou déplié) : les défis express se posent juste au-dessus
RX("el.id='goal'; document.body.appendChild(el);","el.id='goal'; document.body.appendChild(el); try{ const g=el; new ResizeObserver(()=>document.documentElement.style.setProperty('--gh',g.offsetHeight+'px')).observe(g); }catch(e){}")
