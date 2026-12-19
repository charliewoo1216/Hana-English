from pathlib import Path
import json, shutil
p=Path('web/index.html')
s=p.read_text()
work=Path('/tmp/hana-middle')
d=json.loads((work/'data.json').read_text())
stories=json.loads((work/'stories.json').read_text())
assert len(d['rows'])==1200 and len(stories)==30
for (n,w,*_),story in zip(d['rows'],stories):assert n==story['n'] and w==story['word']
def change(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
dump=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
change('const sampleItems=[','const middleRows='+dump(d['rows'])+';\nconst middleTitles='+dump(d['titles'])+';\nconst middleStories='+dump(stories)+';\nconst sampleItems=[')
change('<option value="sample">','<option value="middle">워드마스터 중등실력</option><option value="sample">')
change('const samples=sampleItems.map','''const middleItems=middleRows.map(([n,w,m,ipa])=>{
 const story=middleStories[n-1],topic=String(Math.ceil(n/30));
 return {id:'middle-'+n,n,w,m,ipa,topic,story,bg:tones[(n-1)%tones.length],
  cue:[],example:story?.en,ko:story?.ko,audio:'audio/middle/'+n+'.mp3',storyAudio:story?'audio/middle-story/'+n+'.mp3':null,middle:true};
});
const numberedBook=()=>book==='complete'||book==='middle';
const samples=sampleItems.map''')
change('const entries=w.n?completePronunciations[w.n-1]:samplePronunciations[w.id];','const entries=w.middle?[w.ipa]:w.n?completePronunciations[w.n-1]:samplePronunciations[w.id];')
change(' const variants=pronunciationVariants[w.n];',' const variants=w.middle?null:pronunciationVariants[w.n];')
change('const terms=(w.n ? dayOneStudyTargets[w.n-1] : sampleStudyTargets[w.id])||[];','const terms=(w.story ? [w.story.enTarget,w.story.koTarget] : w.n ? dayOneStudyTargets[w.n-1] : sampleStudyTargets[w.id])||[];')
change('const short=w=>','\n'+Path('tools/middle-scenes.js').read_text()+'\nconst short=w=>')
change('function art(w){','''function art(w){
 if(w.middle){
  if(w.story)return middleScene(w);
  return '<div class="middle-unit-art" aria-hidden="true"><span>DAY '+String(w.topic).padStart(2,'0')+'</span><strong>'+esc(middleTitles[Number(w.topic)-1])+'</strong></div>';
 }''')
s=s.replace("book==='complete'&&Number(deck)", "numberedBook()&&Number(deck)")
s=s.replace("book==='complete'&&idx", "numberedBook()&&idx")
s=s.replace("book==='complete'&&n>=1", "numberedBook()&&n>=1")
s=s.replace("book==='complete'?'1과 보기':'전체 단어 보기'", "numberedBook()?'1과 보기':'전체 단어 보기'")
s=s.replace("book==='complete'?'1':'all'", "numberedBook()?'1':'all'")
change("function draw(focus){","function draw(focus){\n stopMiddleStory();")
change("book=v;items=v==='complete'?completeItems:samples;","""book=v;items=v==='complete'?completeItems:v==='middle'?middleItems:samples;
 by('clips').hidden=v==='sample';
 by('clips').textContent=v==='middle'?'1과 애니메이션':'영상 30개';""")
change("const opts=v==='complete'?Array.from","const opts=v==='middle'?middleTitles.map((name,i)=>[String(i+1),(i+1)+'과 · '+name]):v==='complete'?Array.from")
change("by('book').onchange=e=>chooseBook(e.target.value);","by('book').onchange=e=>{wordMedia='art';chooseBook(e.target.value);};")
change(" case 'record':togglePronunciation(w.id);break;",""" case 'record':{
  if(middlePlayer.audio){stopMiddleStory();const p=card.querySelector('[data-act="play-story"]');if(p)p.textContent='▶ 장면 재생';}
  togglePronunciation(w.id);break;
 }
 case 'play-story':if(w.story)toggleMiddleStory(w);break;
 case 'story-repeat':toggleMiddleRepeat(btn);break;""")
change("clipTab.addEventListener('click',()=>openClips());","""clipTab.addEventListener('click',()=>{
 if(book!=='middle'){openClips();return;}
 mode='study';wordMedia='animation';
 if(!list[idx]?.story)chooseDeck('1');else draw();
});""")
change("window.installWordMedia=function(w){","""window.installWordMedia=function(w){
 if(w.middle){
  if(!w.story)return;
  const picker='<div class="word-media-picker" role="group" aria-label="이 단어 학습 방식">'
   +'<button type="button" data-word-media="art" aria-pressed="'+(wordMedia!=='animation')+'">삽화</button>'
   +'<button type="button" data-word-media="animation" aria-pressed="'+(wordMedia==='animation')+'">애니메이션</button></div>';
  if(wordMedia==='animation')card.innerHTML=picker+middleMovie(w);
  else card.insertAdjacentHTML('afterbegin',picker);
  return;
 }""")
change(" if(wordMedia==='art'){\n  card.insertAdjacentHTML"," if(wordMedia!=='ted'){\n  card.insertAdjacentHTML")
change("else {\n const item=completeItems.find","""else if(ep.get('book')==='middle'){
 chooseBook('middle',requested);
 const item=middleItems.find(x=>x.n===Number(ep.get('word')));
 if(item){chooseDeck(item.topic);idx=list.indexOf(item);}
 if(ep.get('view')==='animation')wordMedia='animation';
 draw();
}
else {
 const item=completeItems.find""")
change("</style>",Path('tools/middle-scenes.css').read_text()+".middle-unit-art{min-height:7rem;display:grid;place-content:center;text-align:center;border-radius:1rem;background:#e6effa;color:#34567f;padding:.9rem;gap:.2rem}.middle-unit-art span{font-size:.77rem;font-weight:800;letter-spacing:.15em}.middle-unit-art strong{font-size:1.28rem}\n</style>")
p.write_text(s)
for folder,name,count in [(work/'out','middle',1200),(work/'story','middle-story',30)]:
 dst=Path('dist/audio')/name;dst.mkdir(exist_ok=True)
 aud=sorted(folder.glob('*.mp3'));assert len(aud)==count and all(x.stat().st_size>1300 for x in aud)
 for f in aud:shutil.copyfile(f,dst/f.name)
