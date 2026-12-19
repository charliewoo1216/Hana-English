from pathlib import Path
import base64,json
p=Path('web/index.html');s=p.read_text()
pool={}
for bank,count in [('middle',30),('us-v2',30)]:
 for n in range(1,count+1):
  for key,f in [(f'audio/{bank}/{n}.mp3',Path(f'web/audio/{bank}/{n}.mp3')),
                (f'audio/slow-065/{bank}/{n}.mp3',Path(f'/tmp/hana-slow/{bank}/{n}.mp3'))]:
   pool[key]='data:audio/mpeg;base64,'+base64.b64encode(f.read_bytes()).decode()
assert len(pool)==120
def rep(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
a=s.index("const voice=new Audio();")
b=s.index("function filter()",a)
s=s[:a]+"const readyPronunciations="+json.dumps(pool,separators=(',',':'))+";\n"+Path('tools/steady-pronunciation.js').read_text()+"\n"+s[b:]
rep(" stopMiddleStory();\n by('mastered')"," by('mastered')")
rep(" const word=wordTitle(w);"," warmWordAudio(w);\n const word=wordTitle(w);")
rep("<button class=\"secondary\" data-act=\"slow\">🔊 천천히 듣기</button>","<button class=\"secondary\" data-act=\"slow\">'+slowSpeed+'</button>")
rep("by('clips').textContent=v==='middle'?'1과 애니메이션':'영상 30개';","by('clips').textContent=v==='middle'?'1과 공식 영상':'영상 30개';")
rep("  if(middlePlayer.audio){stopMiddleStory();const p=card.querySelector('[data-act=\"play-story\"]');if(p)p.textContent='▶ 장면 재생';}\n","")
rep(" case 'play-story':if(w.story)toggleMiddleStory(w);break;\n case 'story-repeat':toggleMiddleRepeat(btn);break;\n","")
rep("  stop();voice.src=uri;voice.playbackRate=1;voice.play()","  stop();voice.dataset.wordAudio='';voice.defaultPlaybackRate=1;voice.src=uri;voice.playbackRate=1;voice.play()")
# Original story data and source assets are preserved; hide its player and all entry points.
a=s.index("const middlePlayer={")
b=s.index("const short=w=>",a)
s=s[:a]+s[b:]
a=s.index("clipTab.addEventListener('click',()=>{")
b=s.index("for(const id of ['study','quiz','deck','book'])",a)
s=s[:a]+"""clipTab.addEventListener('click',()=>{
 if(book!=='middle'){openClips();return;}
 mode='study';wordMedia='official';
 const current=list[idx];
 if(current?.middle&&middleYoutubeClips[current.n]){reset();draw();return;}
 chooseDeck('1');
 idx=list.findIndex(w=>Object.hasOwn(middleYoutubeClips,w.n));if(idx<0)idx=0;
 reset();draw();
});
"""+s[b:]
a=s.index(" if(w.middle){\n  if(!w.story)return;",s.index("window.installWordMedia"))
b=s.index(" const c=officialClips.find",a)
s=s[:a]+""" if(w.middle){
  const original=middleYoutubeClips[w.n];
  if(!original)return;
  const official=wordMedia==='official';
  const picker='<div class="word-media-picker" role="group" aria-label="이 단어 학습 방식">'
   +'<button type="button" data-word-media="art" aria-pressed="'+(!official)+'">삽화</button>'
   +'<button type="button" data-word-media="official" aria-pressed="'+official+'">공식 영상</button></div>';
  if(official){
   card.innerHTML=picker+officialMiddleClip(w,original);
   card.querySelector('[data-official-middle]').onclick=()=>{stop();finishPronunciation();localPronunciation.player?.pause();renderPlayer(original,card);};
  }else card.insertAdjacentHTML('afterbegin',picker);
  return;
 }
"""+s[b:]
rep(" if(ep.get('view')==='animation')wordMedia='animation';\n","")
p.write_text(s)
