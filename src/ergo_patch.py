# v0.99.45 : l'action d'abord (voir src/ergo.js). Ce qui se trie à la source, dans le code des fenêtres.
# Retour d'un joueur : « sur la partie du jardin, on a des ingrédients qui sont débloqués mais qui sont juste visibles quand on scroll
# down, alors qu'il y en a au milieu d'autres qui ne sont pas encore ouverts pour le niveau 2 ou 3 ».
def RX(a,b,n=1):
    global js
    c=js.count(a); assert c==n,('ergo_patch',a[:70],c); js=js.replace(a,b)
# Le choix d'une graine : celles qu'on peut planter d'abord (dans leur ordre habituel), puis les verrouillées, de la plus proche à la
# plus lointaine. Au niveau 2, le basilic et le citron (niveau 1) étaient tout en bas de la liste, sous cinq graines verrouillées.
RX("    html+=Object.entries(ING).filter(([,i])=>i.g).map(([k,i])=>{ const lock=state.level<i.g.u;",
   "    html+=Object.entries(ING).filter(([,i])=>i.g).map((e,n)=>[e,n,state.level<e[1].g.u]).sort((a,b)=>a[2]!==b[2]?(a[2]?1:-1):(a[2]?a[0][1].g.u-b[0][1].g.u:0)||a[1]-b[1]).map(([[k,i]])=>{ const lock=state.level<i.g.u;")
# … et le bouton « Retour » en haut de cette liste aussi (il n'était qu'en bas)
RX("    html+=`<p><b>Choisis une graine</b> pour la parcelle ${ui.plot+1} :</p>`;",
   "    html+=`<p class=\"ergoR\"><button class=\"b alt sm\" data-a=\"unplot\">Retour</button></p><p><b>Choisis une graine</b> pour la parcelle ${ui.plot+1} :</p>`;")
