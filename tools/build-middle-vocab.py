"""Compile middle-level textbook data and render source-aligned American audio."""
from pathlib import Path
import runpy,json,re,sys
from concurrent.futures import ThreadPoolExecutor
def first(name):
 p=Path('tools/add-pronunciation-practice.py').read_text()
 ns={'__name__':'ipa_compiler'}
 exec('from pathlib import Path\nimport re, json\nroot=Path("/tmp")\n'+p[p.index('arpabet={}'):p.index('codes=[word_ipa')],ns)
 return ns[name]
source=Path(sys.argv[1])
data=source.read_text()
rows=[(int(n),w,m) for n,w,m in re.findall(r'^(\d{4}) \| (.+?) \| (.+)$',data,re.M)]
titles=re.findall(r'^Day \d\d · (.+)$',data,re.M)
assert len(rows)==1200 and [r[0] for r in rows]==list(range(1,1201)) and len(titles)==40
word_ipa=first('word_ipa')
manual={'sideburns':'ˈsaɪdˌbɝnz','highlighter':'ˈhaɪˌlaɪtɚ','parasol':'ˈpærəˌsɔl','sunblock':'ˈsʌnˌblɑk','homeroom teacher':'ˈhoʊmˌrum ˈtitʃɚ','character':'ˈkærəktɚ','honest':'ˈɑnəst','calm':'kɑm','curious':'ˈkjʊriəs','cheer up':'tʃɪr ʌp','make fun of':'meɪk fʌn əv'}
orig=sys.argv[:];sys.argv=[sys.argv[0],sys.argv[2]]
stress_audit=runpy.run_path('tools/rebuild-us-pronunciation.py')
sys.argv=orig
compare=stress_audit['compare']; build=stress_audit['build']; work=Path(sys.argv[2])
def pronunciation(w):
 if w in manual:return manual[w]
 return word_ipa(w.replace('~ing','').replace('...','').replace('~','').replace('(','').replace(')',''))[0]
deck=[(i,w,m,pronunciation(w)) for i,w,m in rows]
work.joinpath('data.json').write_text(json.dumps({'rows':deck,'titles':titles},ensure_ascii=False))
st=[(str(i),w,ipa,compare(w,ipa)) for i,w,_,ipa in deck]
work.joinpath('lexical-review.json').write_text(json.dumps([x for x in st if x[-1][0]=='review'],ensure_ascii=False))
with ThreadPoolExecutor(max_workers=7) as pool:
 results=list(pool.map(build,st))
assert len(results)==1200
work.joinpath('audio-audit.json').write_text(json.dumps(results,ensure_ascii=False))
print('Rendered and aligned',len(results),'middle-level textbook entries')
