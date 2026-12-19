from pathlib import Path
import base64,json,re,shutil,sys
src=Path(sys.argv[1])
root=Path('web')
regular,slow=root/'audio/middle',root/'audio/slow-065/middle'
for directory,bucket in ((regular,'normal'),(slow,'slow')):
 files={p.name for p in (src/bucket).glob('*.mp3')}
 assert files=={f'{i}.mp3' for i in range(1,1201)}
 for f in (src/bucket).glob('*.mp3'):
  assert f.stat().st_size>1300 and f.read_bytes()[:3]==b'ID3'
  shutil.copyfile(f,directory/f.name)
index=root/'index.html'
html=index.read_text()
m=re.search(r'const readyPronunciations=(.*);',html)
pool=json.loads(m[1])
for dest in (regular,slow):
 for n in range(1,31):
  p=dest/f'{n}.mp3';key=str(p.relative_to(root))
  assert key in pool
  pool[key]='data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
index.write_text(html[:m.start(1)]+json.dumps(pool,separators=(',',':'))+html[m.end(1):])
print('Installed 1,200 normal and 1,200 slow US headword files; refreshed the 60 embedded MP3s.')
