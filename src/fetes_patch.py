# v0.99.14 : les fêtes d'hiver. Le code vit dans src/fetes.js ; ici, les branchements.
# les décos des fêtes portent le nom de leur fête dans l'atelier (et pas « Noël »)
RX("${lk?achLockTx(W):W.noel?'Noël':W.ach?'Exclusif':","${lk?achLockTx(W):W.noel?(W.fete||'Noël'):W.ach?'Exclusif':")
# Réglages : l'aperçu des fêtes, sous celui de Noël
RX("try{ html+=noelOptHTML(); }catch(e){}","try{ html+=noelOptHTML(); }catch(e){} try{ html+=feteOptHTML(); }catch(e){}")
