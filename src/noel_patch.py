# v0.99.9 : Noël chez Odette. Le code vit dans src/noel.js ; ici, les branchements.
# le sapin est un cadeau : il ne se vend pas, et sa fiche le dit
RX("let info=F.own?'Un souvenir par chapitre · glisse-le pour le déplacer':'Glisse-le pour le déplacer';","let info=F.own?(F.m==='noelTree'?'Un cadeau de Noël · glisse-le pour le déplacer':'Un souvenir par chapitre · glisse-le pour le déplacer'):'Glisse-le pour le déplacer';")
RX("toast('Le vaisselier d’Odette ne se vend pas. Tu peux le ranger dans ta réserve.');","toast(FURN[sel.t].m==='noelTree'?'Le sapin de Noël ne se vend pas. Tu peux le ranger dans ta réserve.':'Le vaisselier d’Odette ne se vend pas. Tu peux le ranger dans ta réserve.');")
# les décos murales de Noël n'apparaissent dans l'atelier qu'une fois gagnées
RX("if(!!(W.win||W.uniq)!==(wsN==='f')||!stOK(W)) return ''; const lk=achLocked(W);","if(!!(W.win||W.uniq)!==(wsN==='f')||!stOK(W)||(W.noel&&!noelHas(k))) return ''; const lk=achLocked(W);")
RX("${lk?' lock':''}${W.ach?' excl':''}\" data-wo=","${lk?' lock':''}${W.ach||W.noel?' excl':''}\" data-wo=")
RX("${lk?achLockTx(W):W.ach?'Exclusif':","${lk?achLockTx(W):W.noel?'Noël':W.ach?'Exclusif':")
# le chocolat chaud : les enfants y ont droit, et il part beaucoup en décembre
RX("!(c.kidF&&!['eau','soda','jus','theglace'].includes(d.id))","!(c.kidF&&!['eau','soda','jus','theglace','choco'].includes(d.id))")
RX("const w=av.map(d=>(d.src==='bar'?1.4:1)*","const w=av.map(d=>(d.id==='choco'?2.6:1)*(d.src==='bar'?1.4:1)*")
# Réglages : fêter Noël en avance (aperçu en novembre), ou revenir à la vraie date
RX("html+=optGameHTML(); html+=incDiffHTML();","html+=optGameHTML(); html+=incDiffHTML(); try{ html+=noelOptHTML(); }catch(e){}")
