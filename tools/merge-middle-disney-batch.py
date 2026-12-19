"""Merge an editor-reviewed TSV of official Disney video cues and original study lines."""
from pathlib import Path
import argparse,json,re
p=argparse.ArgumentParser()
p.add_argument('textbook',type=Path)
p.add_argument('batch',type=Path)
p.add_argument('--video',required=True)
p.add_argument('--source',required=True)
p.add_argument('--title',required=True)
a=p.parse_args()
assert re.fullmatch(r'[A-Za-z0-9_-]{11}',a.video) and a.source.startswith('Disney')
words={int(n):w for n,w in re.findall(r'^(\d{4}) \| (.+?) \| .+$',a.textbook.read_text(),re.M)}
assert len(words)==1200
cp=Path('tools/middle-youtube-clips.json')
catalog=json.loads(cp.read_text())
old=set(catalog)
for l in a.batch.read_text().splitlines():
 n,t,w,m,en,ko=l.split('\t');n=int(n)
 assert words[n]==w and str(n) not in catalog,n
 sec=0
 for part in t.split(':'):sec=sec*60+int(part)
 en=en.split('|');ko=ko.split('|')
 assert len(en)==len(ko)==3 and en[1].strip() and ko[1].strip()
 catalog[str(n)]={'id':a.video,'start':max(0,sec-1),'end':sec+11,'source':a.source,'title':a.title,'term':w,'meaning':m,'line':en,'koLine':ko,'context':'','study':True}
k=dict(sorted(catalog.items(),key=lambda v:int(v[0])))
assert old<set(k) and all(n in words for n in map(int,k))
dest=Path('web/index.html')
s,count=re.subn(r'const middleYoutubeClips=\{[^\n]+\};',lambda _:'const middleYoutubeClips='+json.dumps(k,ensure_ascii=False,separators=(',',':'))+';',dest.read_text(),count=1)
assert count==1
dest.write_text(s);cp.write_text(json.dumps(k,ensure_ascii=False,indent=2)+'\n')
print(f'Added {len(k)-len(old)} clips: {len(k)} total.')
