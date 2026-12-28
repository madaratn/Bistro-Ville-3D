// ---------- le coffre des récompenses et les grandes icônes des lots (v0.99.53) ----------
// Un seul dessin, en SVG : la malle d'Odette, en noyer cerclé de laiton, doublée de velours bordeaux, une toque sur la serrure.
// Deux couvercles se relaient à l'ouverture : celui de face se replie vers le haut, l'intérieur doublé se déplie depuis les charnières.
// Seuls transform et opacity bougent (src/coffre.css) : rien à redessiner pour le téléphone.
const RK_TOQUE='M-8 10V2.500A5.800 5.800 0 1 1-8.500-7.500 9 7.500 0 0 1 8.500-7.500 5.800 5.800 0 1 1 8 2.500V10zM-8 5.500H8M-3 2.500V-2M3 2.500V-2';
const rkCoin=(x,y,a,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><ellipse cy="3.500" rx="14" ry="8.500" fill="#a86508"/><ellipse rx="14" ry="8.500" fill="url(#rkP)" stroke="#a86508" stroke-width="1.200"/><ellipse rx="9.500" ry="5.400" fill="none" stroke="#d98f10" stroke-width="1.600"/></g>`;
const rkRivets=(L)=>L.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.600" fill="#fff1b0" stroke="#9a6208" stroke-width="1.200"/>`).join('');
let rkMemo='';
function rkSvg(){ if(rkMemo) return rkMemo;
 const plank=(y,h)=>`<rect x="24" y="${y}" width="172" height="${h}" fill="url(#rkW)"/><path d="M58 ${y+h*.38}q26-4 48 0t42-1M70 ${y+h*.7}q20 3 40 0t44 1" stroke="#7d4317" stroke-width="1.300" fill="none" opacity=".55"/><path d="M24 ${y+1}h172" stroke="#e29a55" stroke-width="1.600" opacity=".6"/><path d="M24 ${y+h}h172" stroke="#4a2410" stroke-width="2.200"/>`;
 // capitonnage du velours : un losange sur deux, un bouton à chaque croisement
 let quilt='',btn=''; for(let i=-3;i<8;i++) quilt+=`M${i*28} 100l90-90M${i*28+40} 10l90 90`; for(let r=0;r<4;r++) for(let c=0;c<7;c++){ const x=26+c*28+(r%2?14:0), y=30+r*18; btn+=`<circle cx="${x}" cy="${y}" r="2" fill="#f0c04a"/>`; }
 const lid='M20 108V76C20 46 58 32 110 32s90 14 90 44v32z';
 return rkMemo=`<svg class="rkS" viewBox="0 0 220 200" aria-hidden="true"><defs>
<linearGradient id="rkW" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#c47a3a"/><stop offset="1" stop-color="#97561f"/></linearGradient>
<linearGradient id="rkD" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#dd9850"/><stop offset=".45" stop-color="#b56b2d"/><stop offset="1" stop-color="#874a1a"/></linearGradient>
<linearGradient id="rkO" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe88f"/><stop offset=".5" stop-color="#f2b631"/><stop offset="1" stop-color="#c37f0f"/></linearGradient>
<linearGradient id="rkV" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7d1626"/><stop offset="1" stop-color="#c2314a"/></linearGradient>
<radialGradient id="rkP" cx=".36" cy=".28" r=".85"><stop stop-color="#fff6c0"/><stop offset=".45" stop-color="#ffd23f"/><stop offset="1" stop-color="#eda413"/></radialGradient>
<radialGradient id="rkG"><stop stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".4" stop-color="#ffdf6b" stop-opacity=".6"/><stop offset="1" stop-color="#ffc62e" stop-opacity="0"/></radialGradient>
<clipPath id="rkC"><path d="M37 98V60C37 34 68 22 110 22s73 12 73 38v38z"/></clipPath><clipPath id="rkL"><path d="${lid}"/></clipPath></defs>
<ellipse cx="110" cy="188" rx="98" ry="9" fill="#000" opacity=".35"/>
<g class="rkOpen"><path d="M24 100V60C24 24 60 9 110 9s86 15 86 51v40z" fill="url(#rkO)" stroke="#4a2410" stroke-width="4" stroke-linejoin="round"/>
 <path d="M37 100V60C37 34 68 22 110 22s73 12 73 38v40z" fill="url(#rkV)" stroke="#7a4a0c" stroke-width="2.500"/>
 <g clip-path="url(#rkC)"><path d="${quilt}" stroke="#6a0f1e" stroke-width="1.800" fill="none" opacity=".7"/>${btn}<path d="M37 60C37 34 68 22 110 22s73 12 73 38" stroke="#3d0711" stroke-width="9" fill="none" opacity=".35"/></g>
 ${rkRivets([[30.5,84],[30.5,62],[44,33],[74,18.500],[110,15.500],[146,18.500],[176,33],[189.5,62],[189.5,84]])}</g>
<g class="rkIn"><path d="M24 94h172v24H24z" fill="#35130a" stroke="#4a2410" stroke-width="4" stroke-linejoin="round"/>
 ${[[48,106,-8],[76,100,6],[110,97,0],[146,100,-6],[174,106,9],[60,94,12],[92,88,-10],[128,88,8],[160,94,-12],[110,80,4],[78,84,-4,.9],[143,83,10,.9],[96,74,-14,.85],[125,75,12,.85],[40,110,4],[182,110,-4],[66,107,-4],[96,104,8],[126,104,-8],[156,107,4]].map(c=>rkCoin(...c)).join('')}</g>
<ellipse class="rkGlow" cx="110" cy="84" rx="92" ry="50" fill="url(#rkG)"/>
<g><path d="M22 108h176v66a10 10 0 0 1-10 10H32a10 10 0 0 1-10-10z" fill="#97561f" stroke="#4a2410" stroke-width="4" stroke-linejoin="round"/>
 ${plank(110,24)}${plank(134,24)}<path d="M24 158h172v15a9 9 0 0 1-9 9H33a9 9 0 0 1-9-9z" fill="url(#rkW)"/>
 <path d="M24 112h20v70H33a9 9 0 0 1-9-9zM196 112h-20v70h11a9 9 0 0 0 9-9z" fill="url(#rkO)"/><path d="M44 112v70M176 112v70" stroke="#4a2410" stroke-width="2.500"/>
 <path d="M24 171h172v2a9 9 0 0 1-9 9H33a9 9 0 0 1-9-9z" fill="#c37f0f"/><path d="M24 171h172" stroke="#4a2410" stroke-width="2.200"/>
 <rect x="17" y="103" width="186" height="13" rx="5" fill="url(#rkO)" stroke="#4a2410" stroke-width="3.500"/><path d="M23 107h174" stroke="#fff6cf" stroke-width="2" stroke-linecap="round" opacity=".8"/>
 ${rkRivets([[34,128],[34,146],[34,163],[186,128],[186,146],[186,163]])}
 <circle cx="110" cy="138" r="23" fill="url(#rkO)" stroke="#4a2410" stroke-width="3.500"/><circle cx="110" cy="138" r="17.500" fill="#a3203a" stroke="#8a5508" stroke-width="2"/><path d="${RK_TOQUE}" transform="translate(110 141)" fill="#fff8e6" stroke="#6b0f1e" stroke-width="1.500" stroke-linejoin="round"/></g>
<g class="rkShut"><path d="${lid}" fill="url(#rkD)"/><g clip-path="url(#rkL)"><path d="M20 62q90-22 180 0M20 84q90-14 180 0" stroke="#5e3112" stroke-width="2.200" fill="none"/><path d="M52 47q56-16 112-1" stroke="#f3be83" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>
 <path d="M20 108V76c0-18 14-30 36-37-8 10-12 22-12 37v32zM200 108V76c0-18-14-30-36-37 8 10 12 22 12 37v32z" fill="url(#rkO)" stroke="#4a2410" stroke-width="2.500"/><path d="M98 30h24v80H98z" fill="url(#rkO)" stroke="#4a2410" stroke-width="2.500"/></g>
 <path d="${lid}" fill="none" stroke="#4a2410" stroke-width="4" stroke-linejoin="round"/><rect x="15" y="97" width="190" height="14" rx="5" fill="url(#rkO)" stroke="#4a2410" stroke-width="3.500"/><path d="M21 101.500h178" stroke="#fff6cf" stroke-width="2" stroke-linecap="round" opacity=".8"/>
 ${rkRivets([[32,72],[32,88],[188,72],[188,88],[110,46],[110,66],[110,84]])}<path d="M99 95h22v20a11 11 0 0 1-22 0z" fill="url(#rkO)" stroke="#4a2410" stroke-width="3"/><circle cx="110" cy="111" r="3.600" fill="#4a2410"/></g>
</svg>`; }
// le bloc complet : rayons centrés sur le coffre, coffre, pièces qui sautent à l'ouverture, étincelles
function rkHtml(){ const J=[[-86,-64],[-58,-104],[-24,-122],[18,-126],[54,-102],[88,-60],[-104,-22],[104,-24]], E=[[14,22,0],[86,12,.5],[96,50,1],[4,58,1.4]];
 return `<div class="rwChest"><div class="rwRays"></div><div class="rkB">${rkSvg()}${J.map(([x,y],i)=>`<i class="rkJ coin" style="--x:${x}px;--y:${y}px;--d:${(.12+i*.025).toFixed(3)}s"></i>`).join('')}${E.map(([x,y,d])=>`<svg class="rkE" style="left:${x}%;top:${y}%;--d:${d}s" viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10Q1.500-1.500 10 0 1.500 1.500 0 10-1.500 1.500-10 0-1.500-1.500 0-10z" fill="#fff6cf"/></svg>`).join('')}</div></div>`; }
// les lots sans vignette : même taille pour la pièce, l'XP et l'énergie
const RK_IC={
 coin:`<circle cx="32" cy="35" r="27" fill="#a86508"/><circle cx="32" cy="31" r="27" fill="#ffd23f" stroke="#c98a0c" stroke-width="2"/><circle cx="32" cy="31" r="20.500" fill="#f7b422" stroke="#d98f10" stroke-width="2"/><path d="${RK_TOQUE}" transform="translate(32 34) scale(1.1)" fill="#fff0ae" stroke="#c07a0a" stroke-width="1.700" stroke-linejoin="round"/><path d="M13 22a21 21 0 0 1 12-10.500" stroke="#fffbe0" stroke-width="4" stroke-linecap="round" fill="none"/>`,
 xp:`<path d="M32 3l25 14v30L32 61 7 47V17z" fill="#1f5fa8" stroke="#1f5fa8" stroke-width="5" stroke-linejoin="round"/><path d="M32 4l24 13.500v27L32 58 8 44.500v-27z" fill="#3f8fe0" stroke="#8cc6ff" stroke-width="2.500" stroke-linejoin="round"/><path d="M32 6L10 18.500v12Q32 20 54 30.500v-12z" fill="#fff" opacity=".22"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 23l11 17M28 23L17 40M36.500 40V23h5.500a5.300 5.300 0 0 1 0 10.600h-5.500"/></g>`,
 en:`<path d="M38 3L11 36h16l-5 25 31-36H36z" fill="#b9640a" stroke="#b9640a" stroke-width="6" stroke-linejoin="round"/><path d="M38 3L11 36h16l-5 25 31-36H36z" fill="#ffc62e" stroke="#ffc62e" stroke-width="1.500" stroke-linejoin="round"/><path d="M35.500 9L18 31.500h11" stroke="#fff3b8" stroke-width="3.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`};
const rkIcon=k=>`<svg class="rkI" viewBox="0 0 64 64" aria-hidden="true">${RK_IC[k]}</svg>`;
