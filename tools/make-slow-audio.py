from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess,sys
dest=Path(sys.argv[1])
def convert(f):
 out=dest/f.parent.name/f.name;out.parent.mkdir(parents=True,exist_ok=True)
 if out.exists() and out.stat().st_size>900:return
 subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-threads','1','-i',str(f),'-af','atempo=0.65','-codec:a','libmp3lame','-q:a','6',str(out)],check=True)
 assert out.stat().st_size>950,f
inputs=sorted(Path('web/audio/middle').glob('*.mp3'))+sorted(Path('web/audio/us-v2').glob('*.mp3'))
assert len(inputs)==2431
with ThreadPoolExecutor(max_workers=8) as pool:
 for k,_ in enumerate(pool.map(convert,inputs),1):
  if k%300==0:print(k,flush=True)
print('Prepared',len(inputs),'separately slowed MP3s')
