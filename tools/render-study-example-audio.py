"""Generate audio for all currently visible English illustration examples.
Usage: run in Site checkout with Piper installed; pass paths to Amy's .onnx/.onnx.json.
"""
import json, math, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import onnxruntime as ort
from piper_tts.voice import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig
from piper_tts.phonemize_espeak import ESPEAK_DATA_DIR
m=Path(sys.argv[1])
cfg=PiperConfig.from_dict(json.loads(Path(str(m)+'.json').read_text()));cfg.espeak_voice='en-us'
o=ort.SessionOptions();o.intra_op_num_threads=1
s=ort.InferenceSession(str(m),sess_options=o,providers=['CPUExecutionProvider'])
voice=PiperVoice(session=s, config=cfg, espeak_data_dir=ESPEAK_DATA_DIR, download_dir=m.parent)
items=json.loads(subprocess.check_output(['node','tools/read-study-examples.mjs']))
dir=Path('web/audio/examples');dir.mkdir(parents=True,exist_ok=True)
old=json.loads((dir/'texts.json').read_text()) if (dir/'texts.json').exists() else {}
manifest={}
for row in items:
 ident=row['id']
 assert re.fullmatch(r'[a-z0-9-]+',ident),ident
 text=re.sub(r'\s+',' ',re.sub(r'\s*/\s*',' ',row['example'].replace('’',"'").replace('‘',"'").strip()))
 assert text and text.isascii() and re.search(r'[A-Za-z]',text),(ident,text)
 manifest[ident]=text
rate=cfg.sample_rate
def encode(result):
 ident,pcm=result
 f='alimiter=limit=0.85' if ident.startswith('complete-') else f'asetrate=26800,aresample={rate},atempo={rate/26800:.10f},alimiter=limit=0.85'
 out=dir/(ident+'.mp3')
 subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-af',f,'-b:a','40k',str(out)],input=pcm.tobytes(),check=True)
 assert out.stat().st_size>3300,ident
def pending():
 for ident,text in manifest.items():
  out=dir/(ident+'.mp3')
  if old.get(ident)==text and out.is_file() and out.stat().st_size>3300:continue
  chunks=list(voice.synthesize(text,SynthesisConfig(length_scale=1.06,noise_scale=.45,noise_w_scale=.45)))
  a=np.concatenate([np.frombuffer(c.audio_int16_bytes,dtype='<i2') for c in chunks]);assert len(a)>rate*.5,ident
  amp=np.max(np.abs(a.astype('int32')));assert amp>100,ident
  yield ident,np.pad(np.clip(a*(24500/amp),-32768,32767).astype('<i2'),(rate//24,rate//10))
with ThreadPoolExecutor(max_workers=5) as pool:
 for _ in pool.map(encode,pending()):pass
(dir/'texts.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
h=Path('web/index.html'); data=h.read_text()
line='const availableExampleAudio=new Set('+json.dumps(list(manifest),separators=(',',':'))+');'
if 'const availableExampleAudio=' in data:
 data=re.sub(r'^const availableExampleAudio=.*?;$',lambda _:line,data,count=1,flags=re.M)
else:
 data=data.replace('function studyExample(w){',line+'\nfunction studyExample(w){',1)
h.write_text(data)
print('EXAMPLE AUDIO READY',len(items))
