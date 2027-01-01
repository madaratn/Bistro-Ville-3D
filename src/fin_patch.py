# v0.99.91 : la fin de chapitre se joue toute seule (src/fin.js)
RX("  st.out=ch; sceneQ({lines:C.outro,title:C.t,story:1,mus:C.musO,after:()=>{ if(state.story) delete state.story.out; save(); }});\n","  st.out=ch; finSuite(ch,rw);\n")
_a=js.index("  const last=ch+1>=SAGA.length, sEnd=last||SAGA[ch+1].s!==C.s;\n  queueModal("); _b=js.index("  try{ souvGain(ch); }catch(e){}\n",_a); js=js[:_a]+js[_b+len("  try{ souvGain(ch); }catch(e){}\n"):]
RX("  say(SY,TT); }\n","  sceneQ({lines:SY,title:TT,auto:1}); }\n")
RX("else sceneQ({lines:C9.outro,title:C9.t,story:1,mus:C9.musO,after:()=>{ if(state.story) delete state.story.out; save(); }}); } }","else finSuite(s9.out); } }\n try{ finAuto(); }catch(e){ console.warn(e); }")
RX("n:'Chapitre '+(st.ch+1),t:C.t,sub:C.sub},after:()=>{ if(state.story&&state.story.ch===ch0)","n:'Chapitre '+(st.ch+1),t:C.t,sub:C.sub},...(storyIntro.suite?{card:null}:{}),after:()=>{ if(state.story&&state.story.ch===ch0)")
RX(" { const h=incInit90(loaded); if(h) NEWS.push(h); }\n"," { const h=finInit(loaded); if(h) NEWS.push(h); }\n { const h=incInit90(loaded); if(h) NEWS.push(h); }\n")
