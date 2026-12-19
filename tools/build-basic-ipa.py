"""Derive Middle Basic IPA from CMUdict. Optional argv is official cmudict.dict.
eSpeak en-us falls back for missing entries (Piper local phonemizer)."""
import re,json,sys
from pathlib import Path
from piper_tts.phonemize_espeak import EspeakPhonemizer
if len(sys.argv)>1:
 D={}
 for line in Path(sys.argv[1]).read_text().splitlines():
  if not line or line.startswith(';;;'):continue
  w,*phones=line.split('#',1)[0].split()
  if '(' not in w:D[w]=[phones]
  else:D.setdefault(w.split('(',1)[0],[]).append(phones)
else:
 import cmudict
 D=cmudict.dict()
m=dict(zip("AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH".split(),"ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p ɹ s ʃ t θ ʊ u v w j z ʒ".split()))
onset=set('bl br dr dw fl fr gl gr kl kr kw pl pr sk sl sm sn sp st sw tr tw vr ʃr θr skw skr spl spr str skj kj pj mj nj fj vj bj gj hj'.replace('r','ɹ').split())
ph=EspeakPhonemizer()
def g2p(text):
 t=''.join(''.join(a) for a in ph.phonemize('en-us',text)).strip(' .')
 return t
def key(t):
 return t.translate(str.maketrans({'ˈ':'','ˌ':'','ː':'','ʲ':'','r':'ɹ','ɐ':'ə','ᵻ':'ɪ','ɾ':'t'})).replace('ɜ','ɝ')
def edit(a,b):
 row=list(range(len(b)+1))
 for i,c in enumerate(a,1):
  nxt=[i]
  for j,d in enumerate(b,1):nxt.append(min(nxt[-1]+1,row[j]+1,row[j-1]+(c!=d)))
  row=nxt
 return row[-1]
def cmu(phones):
 sounds=[('ə' if a=='AH0' else 'ɚ' if a=='ER0' else m[a.rstrip('012')]) for a in phones]
 vs=[i for i,a in enumerate(phones) if a[-1:].isdigit()]
 if len(vs)<2:return ''.join(sounds)
 marks={}
 for v,x in enumerate(vs):
  t=phones[x][-1]
  if t=='0':continue
  lo=vs[v-1]+1 if v else 0
  if v and x>lo:
   for i in range(lo,x):
    cl=''.join(sounds[i:x])
    if len(sounds[i:x])==1 and cl!='ŋ' or cl in onset:lo=i;break
   else:lo=x
  marks[lo]='ˈ' if t=='1' else 'ˌ'
 return ''.join(marks.get(i,'')+x for i,x in enumerate(sounds))
def spoken(word):
 if word=='be[come] from':return 'be from'
 if word=='have[take] a seat':return 'have a seat'
 return re.sub(r'[()]','',word.replace('to-v','to').replace(' -ing','')).strip()
used_fallback=set()
def build(word):
 tokens=spoken(word).replace('’',"'").split()
 out=[]
 for t in tokens:
  core=t.lower()
  if core=='homeroom':
   out.append('ˈhoʊmˌrum');continue
  ref=g2p(core)
  candidates=D.get(core)
  if candidates:
   vals=[cmu(x) for x in candidates]
   out.append(min(vals,key=lambda x:edit(key(ref),key(x))))
  else:
   used_fallback.add(core)
   out.append(key(ref).replace('-',' '))
 return ' '.join(out)
p=Path('web/index.html'); s=p.read_text()
m0=re.search(r'const basicRows=',s)
rows=json.JSONDecoder().raw_decode(s,m0.end())[0]
ipa=[build(r[0]) for r in rows]
assert len(ipa)==800 and all(ipa)
line='const basicUSIPA='+json.dumps(ipa,ensure_ascii=False,separators=(',',':'))+';\n'
s=re.sub(r'^const basicUSIPA=.*;\n','',s,count=1,flags=re.M)
s=s.replace('const basicItems=basicRows.map',line+'const basicItems=basicRows.map',1)
p.write_text(s)
print('800 IPA entries; fallback:',', '.join(sorted(used_fallback)))
print(ipa[:8])
