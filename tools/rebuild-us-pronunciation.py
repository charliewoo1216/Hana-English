"""Build pronunciation clips from the displayed IPA with a local Piper model.
Usage: PYTHONPATH=<piper site-packages> python tools/rebuild-us-pronunciation.py <model directory>
Model voice.onnx must have the Piper alignment output. CMUdict is only used for comparison.
"""
import json, re, subprocess, sys, unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import onnxruntime as ort
from piper_tts.voice import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig
from piper_tts.phonemize_espeak import EspeakPhonemizer, ESPEAK_DATA_DIR

work=Path(sys.argv[1])
s=Path('web/index.html').read_text()
read=lambda key: json.JSONDecoder().raw_decode(s.split('const '+key,1)[1].split('=',1)[1].lstrip())[0]
words=read('completeWords ')
pron=read('completePronunciations')
sample=read('samplePronunciations')
assert len(words)==len(pron)==1200
cfg=PiperConfig.from_dict(json.loads((work/'voice.onnx.json').read_text()))
options=ort.SessionOptions();options.intra_op_num_threads=1;options.inter_op_num_threads=1
session=ort.InferenceSession(str(work/'voice.onnx'),sess_options=options,providers=['CPUExecutionProvider'])
voice=PiperVoice(session=session,config=cfg,espeak_data_dir=ESPEAK_DATA_DIR,download_dir=work)
engine=EspeakPhonemizer()
params=SynthesisConfig(length_scale=1.10,noise_scale=.22,noise_w_scale=0)
rate=cfg.sample_rate
ipa_vowel=re.compile(r'aɪ|aʊ|eɪ|oʊ|ɔɪ|[æɑɒʌəɐɛɜɝɚɪiɔʊu]')
# Piper eSpeak marks the vowel, while teaching IPA marks the syllable onset.
model_vowels={'i':'iː','u':'uː','ɝ':'ɜːɹ','ɚ':'əɹ','oʊ':'oʊ'}
def marked_units(ipa):
 cursor=0; stress=0; out=[]
 for m in ipa_vowel.finditer(ipa):
  onset=ipa[cursor:m.start()]
  if 'ˈ' in onset:stress=1
  elif 'ˌ' in onset:stress=2
  out+=list(onset.replace('ˈ','').replace('ˌ','').replace('r','ɹ'))
  if stress:out+=['ˈ' if stress==1 else 'ˌ']
  vowel=m.group()
  out+=list(model_vowels.get(vowel,vowel))
  cursor=m.end();stress=0
 out+=list(ipa[cursor:].replace('r','ɹ'))
 return out
def vowel_stress(s):
 # Ignore length marks and syllable onset differences between phonetic notations.
 s=unicodedata.normalize('NFC',s).replace('͡','').replace('ᵻ','ɪ')
 values=[]; pos=0
 for m in ipa_vowel.finditer(s):
  between=s[pos:m.start()]
  values.append(1 if 'ˈ' in between else 2 if 'ˌ' in between else 0)
  pos=m.end()
 return values
arp={}
dictpath=work.parent/'hana-cmudict.dict'
for line in dictpath.read_text().splitlines():
 w,_,ph=line.partition(' '); w=re.sub(r'\(\d+\)$','',w)
 if ph: arp.setdefault(w,[]).append(tuple(int(t[-1]) for t in ph.partition(' #')[0].split() if t[-1].isdigit()))
def compare(word,ipa):
 normalized=word.replace('’',"'").lower().strip()
 speak=re.sub(r'(?:[~…]|\.\.\.|-ing)',' ',normalized)
 alt=''.join(''.join(x) for x in engine.phonemize('en-us',speak))
 target=vowel_stress(ipa)
 american=vowel_stress(alt)
 def main(series):return [i+1 for i,t in enumerate(series) if t==1]
 cmu=arp.get(normalized,[])
 if len(target)==1:state='monosyllable'
 elif ' ' in normalized or '-' in normalized:state='phrase'
 elif main(target) and any(len(v)==len(target) and main(v)==main(target) for v in cmu): state='cmu-match'
 elif main(target) and len(target)==len(american) and main(target)==main(american): state='us-rule-match'
 else:state='review'
 return [state, target, alt, american,cmu]
def prepare(items):
 return [(i,word,ipa,compare(word,ipa)) for i,word,ipa in items]
def build(args):
 name,word,ipa,audit=args
 units=marked_units(ipa)
 assert all(k in cfg.phoneme_id_map for k in units),(word,units)
 # Insert pad after each symbol exactly as the voice's encoder expects.
 ids=voice.phonemes_to_ids(units)
 wav,alignment=voice.phoneme_ids_to_audio(ids,params,include_alignments=True)
 assert len(alignment)==len(ids) and abs(sum(alignment)-len(wav))<1024,word
 # Map symbol starts to the audio durations supplied by the acoustic model.
 cursor=len(cfg.phoneme_id_map['^'])+len(cfg.phoneme_id_map['_'])
 spans=[]
 for i,u in enumerate(units):
  count=len(cfg.phoneme_id_map[u])
  if u in 'æɑɒʌəɐɛɜɝɚɪiɔʊu' or u in 'aeo' and i+1<len(units) and units[i+1] in 'ɪʊ':
   stressed=i>0 and units[i-1]=='ˈ'
   num=count+len(cfg.phoneme_id_map['_'])
   if u in 'aeoɔ' and i+1<len(units) and units[i+1] in 'ɪʊ':
    num+=len(cfg.phoneme_id_map[units[i+1]])+len(cfg.phoneme_id_map['_'])
   elif i+1<len(units) and units[i+1]=='ː':
    num+=len(cfg.phoneme_id_map['ː'])+len(cfg.phoneme_id_map['_'])
   lo=int(sum(alignment[:cursor]));hi=int(sum(alignment[:cursor+num]))
   if hi>lo and (not spans or lo>=spans[-1][1]):spans.append([lo,hi,stressed,u])
  cursor+=count+len(cfg.phoneme_id_map['_'])
 def rms(lo,hi):
  return float(np.sqrt(np.mean(wav[lo:hi]**2))+1e-8)
 corrected=[]
 # Keep isolated lexical stress audible even when the synthesizer gives a long
 # isolated-word ending an intonational accent.
 if ' ' not in ipa:
  mains=[(lo,hi) for lo,hi,stressed,u in spans if stressed]
  if len(mains)==1:
   plo,phi=mains[0]
   left=max(0,plo-rate//83);right=min(len(wav),phi+rate//83)
   gain=1.32 if name=='1' else 1.16
   wav[left:plo]*=np.linspace(1,gain,plo-left,dtype=np.float32)
   wav[plo:phi]*=gain;wav[phi:right]*=np.linspace(gain,1,right-phi,dtype=np.float32)
   primary=rms(*mains[0])
   for lo,hi,is_stressed,u in spans:
    if is_stressed: continue
    v=rms(lo,hi); cap=0.85 if name=='1' else .96
    if v>primary*cap and primary>.009:
     gain=max(.55,primary*cap/v);a=max(0,lo-rate//100);b=min(len(wav),hi+rate//100)
     wav[a:lo]*=np.linspace(1,gain,lo-a,dtype=np.float32)
     wav[lo:hi]*=gain;wav[hi:b]*=np.linspace(gain,1,b-hi,dtype=np.float32)
     corrected.append(round(gain,2))
 levels=[{'symbol':u,'primary':stressed,'ms':round((hi-lo)*1000/rate),'rms':round(rms(lo,hi),4)} for lo,hi,stressed,u in spans]
 assert np.isfinite(wav).all() and .17<len(wav)/rate<9 and float(np.max(np.abs(wav)))>.012,word
 # Common target peak, pad to avoid clipping onset on phones.
 wav=wav*(.87/max(abs(wav)))
 pcm=np.pad((wav*32767).astype('<i2'),(rate//23,rate//12))
 dest=work/'out'/f'{name}.mp3'
 subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','pipe:0','-codec:a','libmp3lame','-q:a','5',str(dest)],input=pcm.tobytes(),check=True)
 return {'id':name,'word':word,'ipa':ipa,'dictionary_check':audit,'audio_phones':''.join(units),'duration_ms':round(len(pcm)*1000/rate),'levels':levels,'adjustments':corrected}
if __name__=='__main__':
 items=[(str(n),w,pron[n-1][0]) for n,w,*_ in words]+[(w,w,p[0]) for w,p in sample.items()]+[(str(i)+'-alt',words[int(i)-1][1],p[1][1]) for i,p in read('pronunciationVariants').items()]
 targets=prepare(items)
 (work/'lexical-review.json').write_text(json.dumps([row for row in targets if row[-1][0]=='review'],ensure_ascii=False,indent=1))
 (work/'out').mkdir(exist_ok=True)
 limit=int(sys.argv[2]) if len(sys.argv)>2 else len(targets)
 with ThreadPoolExecutor(max_workers=7) as pool:
  result=list(pool.map(build,targets[:limit]))
 (work/'audio-audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
 from collections import Counter
 print('rendered',len(result),'lexical results',Counter(r['dictionary_check'][0] for r in result))
