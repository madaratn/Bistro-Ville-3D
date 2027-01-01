# v0.99.89 : le coup du patron (src/patron.js).
RX("*evCook(a,o.steps[o.si].k); } return; }","*evCook(a,o.steps[o.si].k)*cpFeu(); } return; }")
RX(" { const h=eqInit(loaded); if(h) NEWS.push(h); }\n"," { const h=cpInit(loaded); if(h) NEWS.push(h); }\n { const h=eqInit(loaded); if(h) NEWS.push(h); }\n")
# v0.99.90 : médailles plus justes et mode Détente (src/imprevus.js)
RX(" { const h=cpInit(loaded); if(h) NEWS.push(h); }\n"," { const h=incInit90(loaded); if(h) NEWS.push(h); }\n { const h=cpInit(loaded); if(h) NEWS.push(h); }\n")
