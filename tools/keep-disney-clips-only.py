from pathlib import Path
import json,re
p=Path('tools/middle-youtube-clips.json')
all_clips=json.loads(p.read_text())
assert len(all_clips)==30
Path('tools/middle-youtube-clips-mixed-backup.json').write_text(p.read_text())
kept={k:v for k,v in all_clips.items() if v['source'].startswith('DisneyMusicVEVO')}
kept['3']={"id":"sLkDCF_EbqI","start":61,"end":69,"source":"DisneyMusicVEVO · 코코","title":"Proud Corazón (From Coco/Sing-Along)","term":"proud","meaning":"자랑스러운","context":"미겔이 가족을 향한 사랑과 자부심을 노래해요. corazón은 스페인어로 ‘마음’이에요."}
assert sorted(map(int,kept))==[3,14,15,17]
kept=dict(sorted(kept.items(),key=lambda kv:int(kv[0])))
p.write_text(json.dumps(kept,ensure_ascii=False,indent=2)+'\n')
f=Path('web/index.html');s=f.read_text()
s,n=re.subn(r'const middleYoutubeClips=\{[^\n]+\};',lambda _: 'const middleYoutubeClips='+json.dumps(kept,ensure_ascii=False,separators=(',',':'))+';',s,count=1)
assert n==1
a="v==='middle'?'1과 공식 영상 30개':'영상 30개'"
assert s.count(a)==1
s=s.replace(a,"v==='middle'?'1과 디즈니 영상 '+Object.keys(middleYoutubeClips).length+'개':'영상 30개'",1)
f.write_text(s)
