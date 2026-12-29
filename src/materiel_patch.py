# v0.99.77 : le matériel de cuisine évolue (src/materiel.js). Ici, ses points d'accroche dans le service, la déco, le menu Plus et les rappels.
RX("const sp=FURN[j.st.t].speed||1; j.T=j.t=o.steps","const sp=(FURN[j.st.t].speed||1)*matMul(kindOf(j.st)); j.T=j.t=o.steps")
RX("j.T=j.t=(1.6+j.n*.35)/staffMul(a);","j.T=j.t=(1.6+j.n*.35)/staffMul(a)/matMul('sink');")
RX("else if(F.speed) info='Vitesse ×'+F.speed+' · glisse pour déplacer';","else if(F.speed) info='Vitesse ×'+matVit(sel.t)+' · glisse pour déplacer';")
RX("'garden','gestion','shop'","'garden','mat','gestion','shop'")
RX(" { const h=holdInit(loaded); if(h) NEWS.push(h); }"," { const h=holdInit(loaded); if(h) NEWS.push(h); }\n { const h=matInit(loaded); if(h) NEWS.push(h); }")
RX("`Vitesse ×${f.speed}`","`Vitesse ×${matVit(k)}`")
