# v0.99.11 : les premières minutes
# pendant le prologue en images, l'état du jeu est une vitrine (le bistrot d'il y a vingt ans) :
# l'histoire ne doit rien y déclencher (sinon les annonces « Du nouveau au bistrot » arrivaient chez un nouveau joueur)
RX("function storyCheck(){ try{ storyNews(); }catch(e){ console.warn(e); }","function storyCheck(){ if(wiping||(typeof cine!=='undefined'&&cine)) return; try{ storyNews(); }catch(e){ console.warn(e); }")
