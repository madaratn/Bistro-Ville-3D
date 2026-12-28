# v0.99.59 : s'asseoir et se lever pour de vrai (demande du 28 décembre : « la façon dont ils font pour ramener la chaise en arrière, et
# après la ramener devant »). Le client se place derrière la chaise, la tire à deux mains, passe devant, s'assoit, puis se rapproche de
# la table en deux petits coups. Pour partir : deux petits coups en arrière, il se lève, fait le tour et remet la chaise.
# Le banc d'attente (sans chaise à tirer) garde son geste d'avant.
import re as _re
def _corps(nom, neuf):
    global js
    i = js.index('function ' + nom + '('); j = js.index('\n}\n', i) + 3
    js = js[:i] + neuf + js[j:]

_corps('chairGeo', """function chairGeo(c,ch){
 const t=seatTable(ch), d=[t.x-ch.x,t.y-ch.y], duo=!!duoMate(ch); let l=null,bs=1e9;
 for(const q of [[d[1],-d[0]],[-d[1],d[0]]]){ const lx=ch.x+q[0], ly=ch.y+q[1]; let sc=Math.hypot(c.fx-lx,c.fy-ly); if(!inRest(lx,ly)||blocked(lx,ly)) sc+=3; if(sc<bs){ bs=sc; l=q; } }
 const pt=(u,v)=>[ch.x+d[0]*u+l[0]*v,ch.y+d[1]*u+l[1]*v], f=duo?.75:.28;      // u : vers la table ; v : vers le côté libre. Dos à dos, il se tient à côté de la chaise : la voisine est juste derrière
 return {P:pt(.43,0),P0:pt(.18,0),A:duo?pt(.17,.29):pt(.05,.13),A0:duo?pt(-.06,.29):pt(-.2,.13),V:[pt(duo?-.06:-.2,duo?.29:.13),pt(.02,.36),pt(.42,.32),pt(.5,.02)],
  face:Math.atan2(d[0],d[1]),fg:Math.atan2(d[0]*Math.cos(f)-l[0]*Math.sin(f),d[1]*Math.cos(f)-l[1]*Math.sin(f)),sens:Math.sign(angDiff(Math.atan2(d[0],d[1]),Math.atan2(l[0],l[1])))||1,d,l,ch};
}
// le tour de la chaise : une courbe douce par les quatre points de V (0 : derrière la chaise, 1 : devant le siège)
function chairTour(V,k){ const x=clamp(k,0,1)*3, i=Math.min(2,Math.floor(x)), t=x-i, p=j=>V[clamp(j,0,3)], a=p(i-1), b=p(i), c=p(i+1), e=p(i+2), f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-e[n])*t*t+(3*b[n]-a[n]-3*c[n]+e[n])*t*t*t); return [f(0),f(1)]; }
// deux petits coups, avec un temps entre les deux ; coup : où en est la poussée (0 à 1)
const chairPas=t=>t<.5?.55*ease(Math.min(1,t/.4)):.55+.45*ease(Math.min(1,(t-.5)/.42)), chairCoup=t=>Math.sin(Math.min(1,(t<.5?t/.4:(t-.5)/.42))*Math.PI);
""")

_corps('updSeat', """function updSeat(c,dt){
 const q=c.seq, G=c.seatGeo, ch=G.ch, mix=(a,b,e)=>{ c.fx=a[0]+(b[0]-a[0])*e; c.fy=a[1]+(b[1]-a[1])*e; };
 if(q.ph==='walk'){
  const dx=G.A[0]-c.fx, dy=G.A[1]-c.fy, d=Math.hypot(dx,dy);
  if(d<.02){ q.ph='turn'; c.moving=false; c.v=0; c.rotT=ch?G.fg:G.face; return false; }
  const want=Math.atan2(dx,dy); if(c.rot===undefined) c.rot=want; c.rot=lerpAng(c.rot,want,dt*7); c.rotT=c.rot;
  const al=Math.max(0,Math.cos(angDiff(c.rot,want)));
  c.v=Math.min(c.speed*Math.max(.35,Math.min(1,d/.45))*al*al,(c.v||0)+dt*c.speed*2); c.moving=c.v>.04; c.ph+=dt*c.v*6.2;
  const st=Math.min(d,c.v*dt); c.fx+=dx/d*st; c.fy+=dy/d*st; return false;
 }
 c.moving=false;
 if(q.ph==='turn'){ const f=ch?G.fg:G.face; c.rot=lerpAng(c.rot,f,dt*7); c.rotT=f; if(Math.abs(angDiff(c.rot,f))<.12){ q.ph=ch?'pull':'sit'; q.t=0; } return false; }
 if(q.ph==='pull'){ // les mains sur le dossier, puis un pas en arrière avec la chaise
  q.t=Math.min(1,q.t+dt/.8); const e=ease(clamp((q.t-.3)/.6,0,1)); c.reachW=Math.min(1,q.t*4)*Math.min(1,(1-q.t)*12); c.tire=Math.sin(clamp((q.t-.25)/.7,0,1)*Math.PI); ch.pull=e; mix(G.A,G.A0,e);
  if(q.t>=1){ q.ph='tour'; q.t=0; c.reachW=0; c.tire=0; } return false; }
 if(q.ph==='tour'){ // il passe devant le siège, en regardant la table
  q.t=Math.min(1,q.t+dt/.9); const p=chairTour(G.V,q.t<.5?2*q.t*q.t*.9+q.t*.1:1-(2*(1-q.t)*(1-q.t)*.9+(1-q.t)*.1)); c.fx=p[0]; c.fy=p[1]; c.moving=q.t<.92; c.rot=lerpAng(c.rot,G.face,dt*6); c.rotT=G.face;
  if(q.t>=1){ q.ph='sit'; q.t=0; } return false; }
 if(q.ph==='sit'){ // un coup d'œil au siège, il se penche, et se pose
  q.t=Math.min(1,q.t+dt/.9); const e=ease(ch?clamp((q.t-.08)/.86,0,1):q.t); mix(ch?G.V[3]:G.A,ch?G.P0:G.P,e); c.sitK=e; c.lean=Math.sin(q.t*Math.PI)*.42;
  if(q.t>=1){ c.lean=0; if(ch){ q.ph='scoot'; q.t=0; return false; } c.seq=null; c.sitK=1; return true; }
  return false; }
 q.t=Math.min(1,q.t+dt/.8); const e=chairPas(q.t);      // les mains de chaque côté du siège, deux petits coups vers la table
 mix(G.P0,G.P,e); ch.pull=1-e; c.scoot=chairCoup(q.t);
 if(q.t>=1){ c.seq=null; c.sitK=1; c.scoot=0; ch.pull=0; mix(G.P,G.P,0); return true; }
 return false;
}
""")

_corps('updStand', """function updStand(c,dt){
 const q=c.seq, G=c.seatGeo, ch=G.ch&&state.furn.includes(G.ch)?G.ch:null, mix=(a,b,e)=>{ c.fx=a[0]+(b[0]-a[0])*e; c.fy=a[1]+(b[1]-a[1])*e; };
 if(!q.sub) q.sub=ch?'back':'up';
 c.moving=false;
 const fin=()=>{ c.seq=null; c.sitK=0; c.lean=0; c.reachW=0; c.scoot=0; c.tire=0; if(ch) ch.pull=0; c.seatGeo=null; return true; };
 if(q.sub==='back'){ q.t=Math.min(1,q.t+dt/.75); const e=chairPas(q.t); mix(G.P,G.P0,e); ch.pull=e; c.scoot=chairCoup(q.t); if(q.t>=1){ q.sub='up'; q.t=0; c.scoot=0; } return false; }
 if(q.sub==='up'){ q.t=Math.min(1,q.t+dt/.85); const e=ease(clamp((q.t-.12)/.85,0,1)); mix(ch?G.P0:G.P,ch?G.V[3]:G.A,e); c.sitK=1-e; c.lean=Math.sin(Math.min(1,q.t*1.1)*Math.PI)*.46; if(q.t>=1){ c.lean=0; if(ch){ q.sub='tour'; q.t=0; return false; } return fin(); } return false; }
 if(!ch) return fin();
 if(q.sub==='tour'){ // il sort de sa place, passe derrière la chaise et se retourne vers elle : toujours dans le même sens
  q.t=Math.min(1,q.t+dt/1.05); const u=q.t<.5?2*q.t*q.t*.85+q.t*.15:1-(2*(1-q.t)*(1-q.t)*.85+(1-q.t)*.15), p=chairTour(G.V,1-u); c.fx=p[0]; c.fy=p[1]; c.moving=q.t<.92;
  const tot=6.2832+G.sens*angDiff(G.face,G.fg); c.rot=G.face+G.sens*tot*ease(clamp(q.t/.97,0,1)); c.rotT=c.rot; if(q.t>=1){ q.sub='push'; q.t=0; c.rot=c.rotT=G.fg; } return false; }
 q.t=Math.min(1,q.t+dt/.75); const e=ease(clamp((q.t-.25)/.55,0,1)); mix(G.A0,G.A,e); ch.pull=1-e; c.reachW=Math.min(1,q.t*4.5)*Math.min(1,(1-q.t)*7); c.tire=-Math.sin(clamp((q.t-.2)/.65,0,1)*Math.PI);
 if(q.t>=1) return fin();
 return false;
}
""")
# un client interrompu en plein geste (retour à la partie, table déplacée) repart sans rien garder du geste
js = js.replace("c.lean=0; c.reachW=0; c.scoot=0; }", "c.lean=0; c.reachW=0; c.scoot=0; c.tire=0; }")
_a = "Object.assign(c.seatGeo,{P0:g.P0,ch:g.ch}); break; }"
assert js.count(_a) == 1
js = js.replace(_a, "Object.assign(c.seatGeo,g); break; }")
# un client parti en plein geste (patience à bout, fermeture) : sa chaise revient d'elle-même contre la table
_a = "function chairTour("
js = js.replace(_a, "function chairRange(dt){ for(const f of state.furn) if(f.pull>0&&!custs.some(c=>c.seq&&!c.dead&&c.seatGeo&&c.seatGeo.ch===f)) f.pull=Math.max(0,f.pull-dt*2.5); }\n" + _a, 1)
_a = " for(const c of custs) updCust(c,dt);"
assert js.count(_a) >= 1
js = js.replace(_a, _a + " chairRange(dt);")
