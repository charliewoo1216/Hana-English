import collections,json,re,sys
from pathlib import Path
repo=Path(__file__).resolve().parents[1]
day1=json.JSONDecoder().raw_decode((repo/'web/index.html').read_text().split('const completeWords = ',1)[1])[0][:30]
expected={n:(word,gloss) for n,word,gloss,*_ in day1 if n not in (1,3)}
rows=[row for name in 'abcd' for row in json.loads((Path(sys.argv[1])/f'review-{name}.json').read_text())]
assert len(rows)==len(expected)==28 and {c['n'] for c in rows}==set(expected)
all_words=collections.Counter()
for c in rows:
 n=c['n']; word,gloss=expected[n]
 assert c['word']==word,(c['word'],word)
 c['gloss']=gloss
 assert re.fullmatch('[a-z0-9_]+',c['talk']),c['talk']
 assert 0<=float(c['start'])<float(c['end'])<=3600
 count=sum(len((c.get(k) or '').split()) for k in ['en','beforeEn','afterEn'])
 assert count and c.get('ko')
 all_words[c['talk']]+=count
 if n in (13,15,16): c['excerpt']=True
 if n==28: c['highlight']="can't help but"
assert max(all_words.values())<=25,all_words
out=repo/'dist/complete-day1-ted-owner/cards.js'
out.write_text('window.TED_DAY1 = '+json.dumps(sorted(rows,key=lambda x:x['n']),ensure_ascii=False,indent=2).replace('<','\\u003c')+';\n')
print(f'{len(rows)} owner-review cards; official TED slugs and excerpt bounds verified.')
