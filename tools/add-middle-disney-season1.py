"""Add verified occurrences from the official Disney Jr. caption panel."""
from pathlib import Path
import json,re
source='UOctVeOug9k'
rows=[
 (5,'careful','조심성 있는','2:55:06',5,'미끄러운 진흙을 보고 조심하라고 말해요.'),
 (6,'brave','용감한','5:53:16',12,'높은 곳이 무섭지만 끝까지 올라간 데즈먼드의 용기를 알아줘요.'),
 (9,'rude','무례한','5:25:22',10,'상대의 행동이 무례하다고 지적해요.'),
 (11,'character','성격, 기질','8:10:28',10,'해마는 상대의 됨됨이를 잘 알아본다고 해요.'),
 (12,'serious','진지한, 진심인','5:47',6,'농담이 아니라 진심이라고 강조해요.'),
 (20,'friendly','친근한, 다정한','9:00:07',8,'친근한 얼굴과 따뜻한 환영을 노래해요.'),
 (29,'make fun of','~을 놀리다','10:10',7,'자기를 놀려도 되지만 동생은 놀리지 말라고 해요.'),
 (31,'cute','귀여운','28:37',10,'자기가 키우는 당나귀를 소개하고 귀엽지 않냐고 물어요.'),
 (32,'pretty','예쁜','1:34:24',12,'유리창을 보며 정말 예쁘다고 해요.'),
 (33,'beautiful','아름다운','7:16',7,'말을 처음 보고 아름답다고 감탄해요.'),
 (34,'ugly','못생긴','8:15:01',6,'자기를 잡은 바다 괴물에게 못생겼다고 말해요.'),
 (36,'young','어린, 젊은','1:15:42',7,'마법사가 어린 견습생에게 인사를 건네요.'),
 (41,'neat','깔끔한','3:30:43',13,'지저분하지 않고 깔끔한 미술 활동을 좋아해요.'),
 (53,'charming','매력적인, 멋진','6:41:46',12,'야외 소풍 같은 분위기가 멋지다고 말해요.'),
 (61,'enjoy','즐기다','34:36',8,'모두가 함께 즐길 만한 놀이가 있는지 물어요.'),
 (63,'glad','기쁜','1:51:26',8,'소피아가 서커스를 볼 수 있게 돼서 기쁘다고 해요.'),
 (64,'fear','두려움, 공포','4:21:49',9,'두려움을 내려놓자는 뜻을 노래해요.'),
 (65,'joy','기쁨, 즐거움','2:58:22',12,'기쁜 소식을 전하며 모두에게 큰 기쁨이라고 해요.'),
 (66,'miss','놓치다','1:17',9,'구경할 것을 하나라도 놓치기 싫어서 서둘러요.'),
 (67,'laugh','웃다','38:37',8,'자기들이 너무 크게 웃었다고 말해요.'),
 (68,'mad','화가 난','5:07:48',9,'혹시 상대가 화가 나지 않았는지 물어요.'),
 (70,'upset','속상한','5:00:08',9,'혼자서 속상해하는 마음을 노래해요.'),
 (71,'worried','걱정스러운','2:07:47',12,'점심때 달아난 친구가 걱정된다고 말해요.'),
 (74,'excited','신이 난','22:51',10,'소피아가 새 생활이 신난다고 노래해요.'),
 (131,'dress','옷, 드레스','2:48:03',12,'공주처럼 차려입을 때 입는 드레스를 말해요.'),
 (152,'bread','빵','7:35:56',10,'가게에서 빵 두 덩어리를 달라고 해요.'),
 (604,'chef','요리사, 주방장','1:20:07',9,'궁전의 요리사가 만든 음식을 맛있었다고 해요.'),
 (732,'forest','숲','5:15:48',8,'후추나무 숲을 지나 하이킹한다고 말해요.'),
 (738,'river','강','4:14:05',8,'강을 따라가면 산을 만난다고 길을 알려줘요.'),
 (763,'storm','폭풍','8:08:43',10,'배를 만 밖으로 밀어낼 만큼 큰 폭풍을 이야기해요.'),
 (1067,'library','도서관','2:39:35',9,'공부하러 도서관에 가자고 제안해요.'),
]
def secs(t):
  n=0
  for x in t.split(':'):n=n*60+int(x)
  return n
p=Path('tools/middle-youtube-clips.json')
catalog=json.loads(p.read_text())
for n,term,meaning,t,length,context in rows:
  start=secs(t)
  catalog[str(n)]={'id':source,'start':start,'end':start+length,'source':'Disney Jr. · 소피아 공주','title':'Sofia the First · Season 1','term':term,'meaning':meaning,'context':context}
catalog=dict(sorted(catalog.items(),key=lambda kv:int(kv[0])))
p.write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n')
f=Path('web/index.html');s=f.read_text()
s,k=re.subn(r'const middleYoutubeClips=\{[^\n]+\};',lambda _:'const middleYoutubeClips='+json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+';',s,count=1)
assert k==1
s=s.replace("""by('clips').textContent=v==='middle'?'1과 디즈니 영상 '+Object.keys(middleYoutubeClips).length+'개':'영상 30개';""","""by('clips').textContent=v==='middle'?'디즈니 영상 '+Object.keys(middleYoutubeClips).length+'개':'영상 30개';""",1)
old=""" chooseDeck('1');
 idx=list.findIndex(w=>Object.hasOwn(middleYoutubeClips,w.n));if(idx<0)idx=0;
 reset();draw();
});"""
new=""" const firstInDeck=list.findIndex(w=>w.middle&&Object.hasOwn(middleYoutubeClips,w.n));
 if(firstInDeck>=0){idx=firstInDeck;reset();draw();return;}
 const first=middleItems.find(w=>Object.hasOwn(middleYoutubeClips,w.n));
 if(!first)return;
 chooseDeck(first.topic);
 idx=list.indexOf(first);
 reset();draw();
});"""
assert old in s
s=s.replace("function clipTime(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}","function clipTime(t){const m=Math.floor(t/60), ss=String(t%60).padStart(2,'0');return m<60?m+':'+ss:Math.floor(m/60)+':'+String(m%60).padStart(2,'0')+':'+ss;}",1)
s=s.replace("function filter(){return deck==='review'","function filter(){return deck==='disney'?items.filter(w=>w.middle&&Object.hasOwn(middleYoutubeClips,w.n)):deck==='review'",1)
selector=" opts.push(['review','다시 볼 단어']);"
assert selector in s
s=s.replace(selector," if(v==='middle'){opts.unshift(['all','전체 · 1,200단어']);opts.push(['disney','디즈니 영상 · '+Object.keys(middleYoutubeClips).length+'개']);}"+selector,1)
new=new.replace(" const first=middleItems.find(w=>Object.hasOwn(middleYoutubeClips,w.n));\n if(!first)return;\n chooseDeck(first.topic);\n idx=list.indexOf(first);\n reset();draw();"," chooseDeck('disney');")
s=s.replace(old,new,1)
f.write_text(s)
t=Path('tools/check-middle-editorial.mjs')
e=t.read_text().replace("assert.deepEqual(Object.keys(clips),['3','4','14','15','17']);","assert.deepEqual(Object.keys(clips).map(Number),"+str(sorted(map(int,catalog)))+");")
e=e.replace("assert.match(s,/renderPlayer", "assert.equal(clips[31].id,'UOctVeOug9k');\nassert.equal(clips[31].start,1717);\nassert.match(s,/firstInDeck/);\nassert.match(s,/renderPlayer",1)
t.write_text(e)
