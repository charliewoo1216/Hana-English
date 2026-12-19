from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json,re,sys,subprocess
import numpy as np
import onnxruntime as ort
from piper_tts.voice import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig
from piper_tts.phonemize_espeak import ESPEAK_DATA_DIR

work=Path(sys.argv[1])
s=Path('web/index.html').read_text()
rows=[(i+1,x[0]) for i,x in enumerate(json.loads(s.split("const basicRows=",1)[1].splitlines()[0].rstrip(";")))]
assert len(rows)==800
conf=PiperConfig.from_dict(json.loads((work/'voice.onnx.json').read_text()))
conf.espeak_voice='en-us'
op=ort.SessionOptions();op.intra_op_num_threads=1;op.inter_op_num_threads=1;op.log_severity_level=3
sess=ort.InferenceSession(str(work/'voice.onnx'),sess_options=op,providers=['CPUExecutionProvider'])
voice=PiperVoice(session=sess,config=conf,espeak_data_dir=ESPEAK_DATA_DIR,download_dir=work)
syn=SynthesisConfig(length_scale=1.03,noise_scale=.45,noise_w_scale=.45)
rate=conf.sample_rate
for d in ('normal','slow'):(work/d).mkdir(exist_ok=True)
def spoken(w):
 if w=='be[come] from':return 'be from'
 return re.sub(r'\s+',' ',re.sub(r"[\[\]~…]",' ',w.replace('’',"'").replace('...',' '))).strip()
def enc(args):
 n,text,pack=args
 normal=work/'normal'/f'{n}.mp3'
 slow=work/'slow'/f'{n}.mp3'
 subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-filter_complex_threads','1','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-filter_complex','[0:a]asetrate=26800,aresample=22050,atempo=0.822761194,alimiter=limit=0.85,asplit=2[std][slow];[slow]atempo=0.65[slowout]','-map','[std]','-codec:a','libmp3lame','-q:a','5',str(normal),'-map','[slowout]','-codec:a','libmp3lame','-q:a','5',str(slow)],input=pack,check=True)
 assert normal.stat().st_size>1300 and slow.stat().st_size>1300,(n,text)
 return n
def inputs():
 for n,w,*_ in rows:
  t=spoken(w)
  coins=list(voice.synthesize(t+".",syn))
  pcm=np.concatenate([np.frombuffer(x.audio_int16_bytes,dtype='<i2') for x in coins])
  assert len(pcm)>rate*.15 and np.max(np.abs(pcm.astype(np.int32)))>100,n
  norm=24500/max(1,np.max(np.abs(pcm.astype(np.int32))))
  yield n,t,np.pad(np.clip(pcm*norm,-32768,32767).astype('<i2'),(rate//24,rate//12)).tobytes()
with ThreadPoolExecutor(max_workers=8) as pool:
 for i,n in enumerate(pool.map(enc,inputs()),1):
  if i%200==0:print(i,flush=True)
print('Rendered 800 en-us headwords at normal and slow speeds.',flush=True)
