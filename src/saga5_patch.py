# v0.99.10 : la saison 5. Le texte vit dans src/saga5.js ; ici, l'épilogue par saison, la fin de l'histoire, les nouvelles.
RX("if(last) try{ sceneQ({title:'Épilogue',lines:storyEpilogue(),mus:{mn:0,en:.5,bpm:86}}); }catch(e){ console.warn(e); }",
   "if(C.epi) try{ sceneQ({title:C.epiT||'Épilogue',lines:C.epi(),mus:{mn:0,en:.5,bpm:86}}); }catch(e){ console.warn(e); }")
RX("<p class=\"center\"><b>Tu as terminé « L’héritage de Mamie Odette ».</b><br>Le carnet est complet, la dette est payée, et Victor fait la plonge le lundi.</p><p class=\"center\"><button class=\"b sm\" data-a=\"epi\">Revoir l’épilogue</button></p><p class=\"sub center\">Une lettre est arrivée de Lyon… La saison 5 est en préparation.</p>",
   "<p class=\"center\"><b>Tu as terminé « La lettre de Lyon ».</b><br>La toque de 1971 est rentrée à la maison, Jeanne a repris son train, et Mathis arrive demain à six heures.</p><p class=\"center\"><button class=\"b sm\" data-a=\"epi\">L’épilogue de Mamie Odette</button> <button class=\"b sm\" data-a=\"epi5\">L’épilogue de Lyon</button></p><p class=\"sub center\">Un télégramme est arrivé de Marseille… La saison 6 est en préparation.</p>")
RX(" epi:()=>{ closeModal(); sceneQ({title:'Épilogue',lines:storyEpilogue(),mus:{mn:0,en:.5,bpm:86}}); },",
   " epi:()=>{ closeModal(); sceneQ({title:'Épilogue',lines:storyEpilogue(),mus:{mn:0,en:.5,bpm:86}}); },\n epi5:()=>{ closeModal(); sceneQ({title:'Épilogue · La lettre de Lyon',lines:storyEpilogue5(),mus:{mn:0,en:.5,bpm:86}}); },")
RX("4 saisons, 28 chapitres","5 saisons, 34 chapitres")
RX(" if(!state.saga1){"," if(!state.saga5){ state.saga5=1; if(loaded&&state.story&&state.story.ch>=1) NEWS.push(`<div class=\"row\"><div class=\"emo\">📖</div><div class=\"info\"><div class=\"t\">Saison 5 : La lettre de Lyon</div><div class=\"sub\">Six nouveaux chapitres après « Le grand dimanche » : une vieille amie d’Odette débarque de Lyon avec son petit-fils, ses quenelles et un secret de 1971.</div></div></div>`); }\n if(!state.saga1){")
# une saison se termine quand la suivante commence (la saison 5 n'a que six chapitres)
RX("if((ch+1)%7===0) xqAdd('season');","if(ch+1>=SAGA.length||SAGA[ch+1].s!==C.s) xqAdd('season');")
