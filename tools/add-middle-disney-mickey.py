"""Merge exact, sense-reviewed matches from Disney Jr. Mickey Mouse Clubhouse."""
from pathlib import Path
import json,re,sys
source_file=Path(sys.argv[1])
valid={int(n):(w,m) for n,w,m in re.findall(r'^(\d{4}) \| (.+?) \| (.+)$',source_file.read_text(),re.M)}
assert len(valid)==1200
data=Path('tools/middle-youtube-clips.json')
all_c=json.loads(data.read_text())
def parts(s):
 a=s.split('|');assert len(a)==3 and a[1];return a
def secs(x):
 n=0
 for a in x.split(':'):n=n*60+int(a)
 return n
p=Path('tools/middle-disney-mickey.tsv')
for l in p.read_text().splitlines():
 n,time,head,gloss,english,korean=l.split('\t');n=int(n)
 assert head==valid[n][0] and str(n) not in all_c
 t=secs(time)
 all_c[str(n)]={'id':'o_YV7lSEbO0','start':max(0,t-1),'end':t+11,'source':'Disney Jr. · 미키 마우스 클럽하우스','title':'Mickey Mouse Clubhouse · Season 1','term':head,'meaning':gloss,'line':parts(english),'koLine':parts(korean),'context':'','study':True}
for l in Path('tools/middle-disney-study-lines.tsv').read_text().splitlines():
 n,english,korean,kind=l.split('\t')
 c=all_c[n]
 assert c['term']==valid[int(n)][0]
 c.update(line=parts(english),koLine=parts(korean),study=(kind=='study'))
all_c=dict(sorted(all_c.items(),key=lambda p:int(p[0])))
assert all(c.get('line') and c.get('koLine') for c in all_c.values())
data.write_text(json.dumps(all_c,ensure_ascii=False,indent=2)+'\n')
dest=Path('web/index.html')
s,k=re.subn(r'const middleYoutubeClips=\{[^\n]+\};',lambda _:'const middleYoutubeClips='+json.dumps(all_c,ensure_ascii=False,separators=(',',':'))+';',dest.read_text(),count=1)
assert k==1
css='.word-video-card .clip-lines mark{color:#a71923;background:none;font-weight:800;padding:0}.word-video-card .clip-lines .line-label{font-size:.82rem;color:#415578;font-weight:700;margin-bottom:5px}'
assert '</style>' in s
s=s.replace('</style>',css+'\n</style>',1)
old="""  +'<div class="clip-lines"><p lang="en">'+(c.line?emphasis(c.line):'<mark>'+esc(c.term)+'</mark>')+'</p><p lang="ko">'+(c.koLine?emphasis(c.koLine):'<mark>'+esc(c.meaning)+'</mark>')+'</p></div>'
  +'<p class="clip-tip">'+esc(c.context)+'</p>'"""
new="""  +'<div class="clip-lines"><p class="line-label">'+(c.study?'연습 예문':'영상 대사')+'</p><p lang="en">'+emphasis(c.line)+'</p><p lang="ko">'+emphasis(c.koLine)+'</p></div>'
  +(c.context?'<p class="clip-tip">'+esc(c.context)+'</p>':'')"""
assert old in s
s=s.replace(old,new,1)
dest.write_text(s)
print(len(all_c))
