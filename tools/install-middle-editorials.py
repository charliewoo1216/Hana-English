from pathlib import Path
import json, base64, re
from PIL import Image
work=Path('/tmp/hana-middle-editorial')
s_path=Path('web/index.html')
s=s_path.read_text()
dest=Path('web/illustrations'); dest.mkdir(exist_ok=True)
assets={}; coords={}
for ix in range(5):
 source=Image.open(work/f'sheet{ix}.png').convert('RGB')
 # Fit full sheet without mixing cell aspect ratios, then crop each cell's edge in view.
 source.thumbnail((920,1380),Image.Resampling.LANCZOS)
 w,h=source.size
 name=f'middle-day1-sheet{ix+1}.webp'
 f=dest/name
 source.save(f,format='WEBP',quality=81,method=6)
 assets[name]='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode()
 for i in range(6):
  x0=round(w/2*(i%2));y0=round(h/3*(i//2))
  x1=round(w/2*(i%2+1));y1=round(h/3*(i//2+1))
  trim_x=round((x1-x0)*.024);trim_y=round((y1-y0)*.025)
  coords[str(ix*6+i+1)]=[name,x0+trim_x,y0+trim_y,x1-x0-2*trim_x,y1-y0-2*trim_y,w,h]
data=json.loads(Path('tools/middle-youtube-clips.json').read_text())
def j(o): return json.dumps(o,ensure_ascii=False,separators=(',',':'))
def replace(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
replace('const middleRows=',f'const middleEditorialArt={j(assets)};\nconst middleEditorialCrop={j(coords)};\nconst middleYoutubeClips={j(data)};\nconst middleRows=')
helper="""
function middleEditorial(w){
 const d=middleEditorialCrop[w.n];if(!d)return '';
 const [sheet,x,y,width,height,fullWidth,fullHeight]=d;
 const clip='middle-art-'+w.n;
 return '<div class="art editorial-art middle-editorial" data-editorial="'+w.n+'" aria-hidden="true"><svg viewBox="'+[x,y,width,height].join(' ')+'" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+clip+'"><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"/></clipPath></defs><image href="'+middleEditorialArt[sheet]+'" width="'+fullWidth+'" height="'+fullHeight+'" clip-path="url(#'+clip+')"/></svg></div>';
}
function officialMiddleClip(w,c){
 return '<section class="word-video-card" aria-label="이 단어의 공식 영상">'+wordTitle(w)+tedMeaning(w)
  +'<div class="clip-meta"><span>'+esc(c.source)+'</span><span>'+clipTime(c.start)+'~'+clipTime(c.end)+'</span></div>'
  +'<div class="clip-stage"><button type="button" class="clip-play" data-official-middle>▶ 이 구간 재생</button></div>'
  +'<div class="clip-lines"><p lang="en">'+(c.line?emphasis(c.line):'<mark>'+esc(c.term)+'</mark>')+'</p><p lang="ko">'+(c.koLine?emphasis(c.koLine):'<mark>'+esc(c.meaning)+'</mark>')+'</p></div>'
  +'<p class="clip-tip">'+esc(c.context)+'</p>'
  +'<div class="clip-links"><a href="'+esc(sourceLink(c))+'" target="_blank" rel="noopener noreferrer">YouTube 공식 원본 열기</a></div>'+recordControls()+'</section>';
}
"""
replace('function art(w){',helper+'\nfunction art(w){')
replace('if(w.story)return middleScene(w);','if(w.story)return middleEditorial(w)||middleScene(w);')
a=s.index(" if(w.middle){\n  if(!w.story)return;",s.index("window.installWordMedia"))
b=s.index(" const c=officialClips.find",a)
s=s[:a]+""" if(w.middle){
  if(!w.story)return;
  const original=middleYoutubeClips[w.n];
  const active=wordMedia==='official'&&!original?'art':wordMedia;
  const picker='<div class="word-media-picker'+(original?' three-media':'')+'" role="group" aria-label="이 단어 학습 방식">'
   +'<button type="button" data-word-media="art" aria-pressed="'+(!['animation','official'].includes(active))+'">삽화</button>'
   +'<button type="button" data-word-media="animation" aria-pressed="'+(active==='animation')+'">애니메이션</button>'
   +(original?'<button type="button" data-word-media="official" aria-pressed="'+(active==='official')+'">공식 영상</button>':'')+'</div>';
  if(active==='animation')card.innerHTML=picker+middleMovie(w);
  else if(active==='official'&&original){
   card.innerHTML=picker+officialMiddleClip(w,original);
   card.querySelector('[data-official-middle]').onclick=()=>{finishPronunciation();localPronunciation.player?.pause();renderPlayer(original,card);};
  }else card.insertAdjacentHTML('afterbegin',picker);
  return;
 }
"""+s[b:]
replace(" if(ep.get('view')==='animation')wordMedia='animation';"," if(ep.get('view')==='animation')wordMedia='animation';\n if(ep.get('view')==='official'&&middleYoutubeClips[list[idx]?.n])wordMedia='official';")
replace(" const stage=card.querySelector('.clip-stage'); if(stage?.querySelector('iframe')){draw();}"," const stage=card.querySelector('.clip-stage'); if(stage?.querySelector('iframe')){draw();}")
replace('</style>',".word-media-picker.three-media{grid-template-columns:repeat(3,minmax(0,1fr))}.word-media-picker.three-media button{font-size:clamp(.78rem,3.5vw,.94rem);padding:.25rem}.art.middle-editorial{aspect-ratio:auto}.middle-editorial svg{max-width:100%}\n</style>")
s_path.write_text(s)
