from pathlib import Path
import json,re,sys,collections
research=Path(sys.argv[1])
p=Path('web/index.html'); s=p.read_text()
a=s.index('const officialClips=[')+len('const officialClips=[')
b=s.index('\n];',a)
base=s[a:b].rstrip()
assert [int(x) for x in re.findall(r'\{n:(\d+),',base)]==[1,2,25,26]
words=json.loads(Path('dist/complete.js').read_text().split(' = ',1)[1].rstrip().rstrip(';'))
mirror=json.loads((research/'mirrors.json').read_text())
official=json.loads((research/'fetched.json').read_text())
out=[]; counts=collections.Counter()
def norm(v):
    return re.findall(r"[a-z0-9]+",v.lower().replace('’',"'"))
for row in Path('tools/complete-day1-ted.tsv').read_text().splitlines():
 if row.startswith('#') or not row.strip():continue
 n,start,end,en,ko,tip=row.split('\t')
 i,lo,hi=map(int,(n,start,end));w=words[i-1][1];e=en.split('|');k=ko.split('|')
 assert len(e)==len(k)==3 and e[1] and k[1] and 3<=hi-lo<=15,(n,e,k)
 m=mirror.get(n,{})
 if not m.get('lines'):raise ValueError((n,m.get('error')))
 video=m['id']; assert re.fullmatch('[A-Za-z0-9_-]{11}',video)
 matching=[t for ms,d,t in m['lines'] if lo*1000-500<=ms<=hi*1000+100]
 full=' '.join(norm(' '.join(matching))); excerpt=' '.join(norm(''.join(e)))
 assert excerpt in full,(n,excerpt,full)
 md=official[n]
 if i==15:
  source='TED-Ed · Stuart Vyse'; title='Where do superstitions come from?'; transcript='https://ed.ted.com/lessons/where-do-superstitions-come-from-stuart-vyse'
 else:
  assert md['ext']['code']==video,(n,md.get('ext'))
  channel='TED-Ed' if i==4 else 'TED'
  source=channel+' · '+md['name'];title=md['title'];transcript='https://www.ted.com/talks/'+md['slug']+'?view=transcript'
 counts[video]+=len(''.join(e).split()); assert counts[video]<=25,(n,counts[video])
 out.append(dict(n=i,word=w,id=video,start=lo,end=hi,source=source,title=title,transcript=transcript,en=e,ko=k,tip=tip))
assert sorted([x['n'] for x in out]+[1,2,25,26])==list(range(1,31))
Path('tools/complete-day1-ted-checked.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
s=s[:b]+',\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in out)+s[b:]
s=s.replace('\n];\nconst clipSection=', '\n].sort((a,b)=>a.n-b.n);\nconst clipSection=',1)
s=s.replace('>영상 4개</button>','>영상 30개</button>',1)
a=s.index(' clipChoices.innerHTML=officialClips.map')
b=s.index('\n clipBox.innerHTML=',a)
s=s[:a]+''' clipChoices.innerHTML='<label class="clip-select-label">단어 <select id="clipSelect" aria-label="영상 단어">'+officialClips.map((x,j)=>'<option value="'+j+'"'+(i===j?' selected':'')+'>'+x.n+'. '+esc(x.word)+'</option>').join('')+'</select></label>';'''+s[b:]
s=s.replace(" if(focus)clipChoices.querySelector('[aria-pressed=\"true\"]')?.focus({preventScroll:true});"," if(focus)by('clipSelect')?.focus({preventScroll:true});",1)
s=s.replace("clipChoices.addEventListener('click',e=>{const x=e.target.closest('[data-clip-index]');if(x)showClip(Number(x.dataset.clipIndex),true);});","clipChoices.addEventListener('change',e=>{if(e.target.id==='clipSelect')showClip(Number(e.target.value),true);});",1)
s=s.replace('</style>','''.clip-choices{display:block}.clip-select-label{display:flex;align-items:center;gap:12px;font-size:.9rem;color:#344d7c;font-weight:700}.clip-select-label select{flex:1;max-width:none;font-size:1rem}</style>''',1)
p.write_text(s)
Path('/tmp/hana-full-loop-inline.js').write_text(s.split('<script>',1)[1].rsplit('</script>',1)[0])
