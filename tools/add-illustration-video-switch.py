from pathlib import Path
p=Path('web/index.html')
s=p.read_text()

def sub_once(before,after):
    global s
    assert s.count(before)==1, before[:150]
    s=s.replace(before,after,1)

sub_once('</style>','''
.word-media-picker{display:grid;grid-template-columns:1fr 1fr;gap:5px;background:#e9efff;padding:4px;border-radius:12px;margin:0 0 11px}
.word-media-picker button{background:transparent;color:#3c5385;border:0;min-height:42px}
.word-media-picker button[aria-pressed="true"]{background:#fff;color:#2445c9;box-shadow:0 1px 4px #223f7624}
.word-video-card h2{font-size:clamp(1.5rem,5vw,2rem);letter-spacing:-.035em;margin:10px 0 0;color:#17295c;overflow-wrap:anywhere}
</style>''')
sub_once(" const shortcut=[1,25,26].includes(w.n)?'<button class=\"clip-card-shortcut\" type=\"button\" data-clip-word=\"'+w.n+'\">이 단어의 영상 보기</button>':'';\n","")
sub_once('audio+markButtons+shortcut','audio+markButtons')
sub_once(""" if(focus)card.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}""",""" if(mode==='study'&&typeof window.installWordMedia==='function')window.installWordMedia(w);
 if(focus)card.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}""")
sub_once("function renderPlayer(c){\n const stage=clipBox.querySelector('.clip-stage');","function renderPlayer(c,box=clipBox){\n const stage=box.querySelector('.clip-stage');")
sub_once("card.addEventListener('click',e=>{const v=e.target.closest('[data-clip-word]');if(v){const i=officialClips.findIndex(x=>x.n===Number(v.dataset.clipWord));if(i>=0)openClips(i);}});",
"""let wordMedia='art';
window.installWordMedia=function(w){
 const c=officialClips.find(x=>x.n===w.n);
 if(!c)return;
 const picker='<div class="word-media-picker" role="group" aria-label="이 단어 학습 방식">'
   +'<button type="button" data-word-media="art" aria-pressed="'+(wordMedia==='art')+'">삽화</button>'
   +'<button type="button" data-word-media="ted" aria-pressed="'+(wordMedia==='ted')+'">TED 영상</button></div>';
 if(wordMedia==='art'){
  card.insertAdjacentHTML('afterbegin',picker);return;
 }
 card.innerHTML=picker+'<section class="word-video-card" aria-label="이 단어의 TED 영상">'
  +'<h2 lang="en">'+esc(w.w)+'</h2>'
  +'<div class="clip-meta"><span>'+esc(c.source)+'</span><span>'+clipTime(c.start)+'~'+clipTime(c.end)+'</span></div>'
  +'<div class="clip-stage"><button type="button" class="clip-play" data-word-player>▶ 이 구간 재생</button></div>'
  +'<div class="clip-lines"><p lang="en">'+emphasis(c.en)+'</p><p lang="ko">'+emphasis(c.ko)+'</p></div>'
  +'<p class="clip-tip">'+esc(c.tip)+'</p>'
  +'<div class="clip-links"><a href="'+esc(sourceLink(c))+'" target="_blank" rel="noopener noreferrer">YouTube 원본에서 열기</a><a href="'+esc(c.transcript)+'" target="_blank" rel="noopener noreferrer">공식 대본</a></div></section>';
 card.querySelector('[data-word-player]').onclick=()=>renderPlayer(c,card);
};
card.addEventListener('click',e=>{
 const next=e.target.closest('[data-word-media]');
 if(!next||next.dataset.wordMedia===wordMedia)return;
 stop();wordMedia=next.dataset.wordMedia;draw();
 card.querySelector('[aria-pressed="true"][data-word-media]')?.focus({preventScroll:true});
});
""")
sub_once("by('backWord').onclick=()=>{closeClips();chooseBook('complete','1');","by('backWord').onclick=()=>{wordMedia='art';closeClips();chooseBook('complete','1');")
sub_once("if(ep.get('mode')==='video'){const i=officialClips.findIndex(x=>x.n===Number(ep.get('word')));openClips(i<0?0:i);}",
"""if(ep.get('mode')==='video'){const i=officialClips.findIndex(x=>x.n===Number(ep.get('word')));openClips(i<0?0:i);}
else {
 const item=completeItems.find(x=>x.n===Number(ep.get('word')));
 if(item){chooseBook('complete',item.topic);idx=list.indexOf(item);}
 if(ep.get('view')==='ted')wordMedia='ted';
 draw();
}""")
p.write_text(s)
Path('/tmp/hana-toggle-inline.js').write_text(s.split('<script>',1)[1].rsplit('</script>',1)[0])
