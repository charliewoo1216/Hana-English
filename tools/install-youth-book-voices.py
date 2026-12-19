"""Install the verified two-voice pronunciation banks. No browser synthesis."""
import base64,json,re,shutil,sys
from pathlib import Path
src=Path(sys.argv[1]);root=Path('web')
sizes={}
for voice in ('girl','boy'):
 for speed in ('normal','slow'):
  for book,size in [('basic',800),('middle',1200),('complete',1219)]:
   top=src/voice/speed/book
   files=list(top.glob('*.mp3'))
   assert len(files)==size,(voice,speed,book,len(files),size)
   assert all(f.stat().st_size>1000 for f in files)
   dest=root/'audio'
   if speed=='slow':dest/='slow-065'
   if voice=='boy':dest/='young-boy'
   dest/='us-v2' if book=='complete' else book
   dest.mkdir(parents=True,exist_ok=True)
   for f in files:shutil.copyfile(f,dest/f.name)
   sizes[(voice,speed,book)]=len(files)
index=root/'index.html'
html=index.read_text()
m=re.search(r'const readyPronunciations=(.*);',html)
pool=json.loads(m[1])
for key in pool:
 if not re.match(r'audio/(?:slow-065/)?(?:basic|middle|us-v2)/\d+(?:-alt)?\.mp3$',key):continue
 blob=(root/key).read_bytes()
 pool[key]='data:audio/mpeg;base64,'+base64.b64encode(blob).decode()
index.write_text(html[:m.start(1)]+json.dumps(pool,separators=(',',':'))+html[m.end(1):])
print(sizes)
