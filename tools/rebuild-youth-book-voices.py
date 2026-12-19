"""Generate the selected youthful US voices for the three vocabulary books.
Run with a Piper v1.9 runtime; model source and conversion documented separately."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json, re, subprocess, sys
import numpy as np
import onnxruntime as ort
from piper_tts.voice import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig
from piper_tts.phonemize_espeak import ESPEAK_DATA_DIR
work=Path(sys.argv[1]); models=Path(sys.argv[2]); which=sys.argv[3]
s=Path('web/index.html').read_text()
read=lambda key:json.JSONDecoder().raw_decode(s.split('const '+key,1)[1].split('=',1)[1].lstrip())[0]
vowels=re.compile(r'aɪ|aʊ|eɪ|oʊ|ɔɪ|[æɑɒʌəɐɛɜɝɚɪiɔʊu]')
us={'i':'iː','u':'uː','ɝ':'ɜːɹ','ɚ':'əɹ'}
def units(ipa):
 out=[];offset=0
 for m in vowels.finditer(ipa):
  onset=ipa[offset:m.start()].replace('r','ɹ')
  out.extend(onset.replace('ˈ','').replace('ˌ',''))
  if 'ˈ' in onset:out.append('ˈ')
  elif 'ˌ' in onset:out.append('ˌ')
  out.extend(us.get(m.group(),m.group()));offset=m.end()
 out.extend(ipa[offset:].replace('r','ɹ'))
 return out
basic=[('basic',str(i+1),e[0],None) for i,e in enumerate(read('basicRows'))]
middle=[('middle',str(n),w,None) for n,w,*_ in read('middleRows')]
high=read('completeWords ');pron=read('completePronunciations')
complete=[('complete',str(n),w,pron[n-1][0]) for n,w,*_ in high]
complete += [('complete',str(i)+'-alt',high[int(i)-1][1],a[1][1]) for i,a in read('pronunciationVariants').items()]
tasks=basic+middle+complete
assert (len(basic),len(middle),len(complete))==(800,1200,1219)
speaker,pitch=('amy',26800) if which=='girl' else ('ryan',28100)
conf=PiperConfig.from_dict(json.loads((models/f'{speaker}.onnx.json').read_text()));conf.espeak_voice='en-us'
op=ort.SessionOptions();op.intra_op_num_threads=1;op.inter_op_num_threads=1;op.log_severity_level=3
voice=PiperVoice(session=ort.InferenceSession(str(models/f'{speaker}.onnx'),sess_options=op,providers=['CPUExecutionProvider']),config=conf,espeak_data_dir=ESPEAK_DATA_DIR,download_dir=models)
rate=conf.sample_rate
def destination(item,slow=False):
 book,i,_,_=item
 return work/which/('slow' if slow else 'normal')/book/(i+'.mp3')
for book in ('basic','middle','complete'):
 for variant in ('normal','slow'):(work/which/variant/book).mkdir(parents=True,exist_ok=True)
def phon(item):
 book,n,w,ipa=item
 if w=='be[come] from':w='be from'
 elif w=='be good[poor] at':w='be good at'
 clean=re.sub(r'\s+',' ',re.sub(r'[\[\]~…]',' ',w.replace('’',"'").replace('...',' '))).strip()
 for tempo in ([1.03,1.26,1.64] if which=='girl' else [1.65,1.95,2.25]):
  setting=SynthesisConfig(length_scale=tempo,noise_scale=.45,noise_w_scale=.45)
  if ipa:
   iph=units(ipa)+['.']
   assert all(x in conf.phoneme_id_map for x in iph),(n,w,ipa,iph)
   wav=voice.phoneme_ids_to_audio(voice.phonemes_to_ids(iph),setting)
   maxamp=float(np.max(np.abs(wav))) if len(wav) else 0
   if maxamp>.012 and np.isfinite(wav).all() and len(wav)>rate*.1:
    return np.pad(np.clip(wav*(24500/maxamp),-32768,32767).astype('<i2'),(rate//24,rate//12))
  else:
   chunks=list(voice.synthesize(clean+'.',setting))
   pcm=np.concatenate([np.frombuffer(x.audio_int16_bytes,dtype='<i2') for x in chunks]) if chunks else np.array([],dtype='<i2')
   amp=np.max(np.abs(pcm.astype(np.int32))) if len(pcm) else 0
   if len(pcm)>rate*.1 and amp>100:
    return np.pad(np.clip(pcm*(24500/amp),-32768,32767).astype('<i2'),(rate//24,rate//12))
 raise ValueError(('speech generation failed',item))
def render(data):
 item,pcm=data
 normal=destination(item); slow=destination(item,True)
 filter=f'[0:a]asetrate={pitch},aresample={rate},atempo={rate/pitch:.10f},alimiter=limit=0.85,asplit=2[std][slow];[slow]atempo=0.65[slowout]'
 subprocess.run(['ffmpeg','-v','error','-nostdin','-y','-filter_complex_threads','1','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-filter_complex',filter,'-map','[std]','-codec:a','libmp3lame','-b:a','40k',str(normal),'-map','[slowout]','-codec:a','libmp3lame','-b:a','40k',str(slow)],input=pcm.tobytes(),check=True)
 assert all(f.stat().st_size>1000 for f in (normal,slow)),item
def input_rows():
 for it in tasks:
  if all(destination(it,x).exists() and destination(it,x).stat().st_size>1000 for x in (False,True)):continue
  yield it,phon(it)
with ThreadPoolExecutor(max_workers=8) as pool:
 for i,_ in enumerate(pool.map(render,input_rows()),1):
  if i%250==0:print(which,i,flush=True)
print(which,len(tasks),'normal+slow',flush=True)
