from pathlib import Path
import json,re
f=Path('tools/middle-youtube-clips.json')
cfg=json.loads(f.read_text())
assert {int(k) for k in cfg}=={6,14,15,17}
w_id='KK7fUiniP88'
w_source='Woodward English · 그림 예문'
w_title='101 Adjectives to Describe Personality and Character Traits'
i_id='3SmC3b6yaWE'
i_source='English by Iman · 그림 예문'
i_title='1000 Adjectives | English Vocabulary with Pictures'
l_id='APUx2YN7sH4'
l_source='English with Lucy · 성격 표현'
l_title='How to describe personality and character in English'
def add(n,vid,start,end,source,title,term,meaning,context,phrase=None,ko=None):
 d={'id':vid,'start':start,'end':end,'source':source,'title':title,'term':term,'meaning':meaning,'context':context}
 if phrase:d['line']=phrase;d['koLine']=ko
 assert str(n) not in cfg and 0<=start<end and 3<=end-start<=13
 cfg[str(n)]=d

add(1,'-s3O3j0-OdE',0,10,'Wise Owl English Learning · 짧은 애니메이션','What does “wise” mean? Otto explains!', 'wise','지혜로운','부엉이 오토가 자신을 소개하는 장면이에요.',['I am calm and I am ','wise','.'],['저는 차분하고 / ','지혜로워요','.'])
for n,start,end,term,meaning,context in [
 (4,877,883,'honest','정직한','정직한 사람이라 믿을 수 있다는 예문이에요.'),
 (5,204,212,'careful','조심하는','집을 사려고 저축하며 돈을 낭비하지 않도록 조심한 상황이에요.'),
 (8,189,196,'calm','침착한','압박을 받아도 늘 침착한 사람을 묘사해요.'),
 (18,437,447,'curious','호기심 많은','어릴 때 호기심이 많아서 어른들에게 질문을 많이 했다는 얘기예요.'),
 (19,261,268,'cheerful','명랑한','동네 가게의 명랑한 점원과 이야기한 경험이에요.'),
 (20,752,760,'friendly','친절한','상대방의 할머니가 아주 친절하시다고 말해요.'),
 (21,1046,1053,'modest','겸손한','자신의 성공을 자랑하지 않는 겸손한 사람을 묘사해요.'),
 (22,786,795,'generous','인심이 후한','매달 월급 일부를 기부하는 모습을 예로 들어요.'),
 (24,310,318,'confident','자신감 있는','시작하는 일마다 성공하리라고 확신하는 사람이에요.'),
 (25,1259,1267,'positive','긍정적인','어려운 때에도 긍정적인 태도를 유지한 상황이에요.'),
 (27,1131,1138,'optimistic','낙관적인','어떤 상황에서든 좋은 면을 보려는 사람을 묘사해요.'),
 (28,217,225,'cautious','조심스러운','자전거를 탈 때 조심스럽게 행동하는 모습을 설명해요.'),
]:
 add(n,w_id,start,end,w_source,w_title,term,meaning,context)
for n,start,end,term,meaning,ko,context in [
 (2,573,579,'foolish','어리석은','어리석어요','자신의 행동이 어리석다고 말할 때 쓰는 표현이에요.'),
 (3,182,187,'proud','자랑스러운','자랑스러워요','뿌듯하거나 자랑스러운 기분을 나타내요.'),
 (7,857,863,'lazy','게으른','게을러요','일하거나 노력하기 싫어하는 태도를 나타내요.'),
 (9,751,756,'rude','무례한','무례해요','예의에 어긋나는 말이나 행동을 나타내요.'),
 (12,517,524,'serious','진지한','진지해요','장난치는 게 아니라 진지하다고 할 때 쓰는 표현이에요.'),
 (16,694,700,'selfish','이기적인','이기적이에요','자기 이익만 생각하는 태도를 나타내요.'),
 (23,1260,1266,'sensitive','예민한','예민해요','말이나 자극에 민감하게 반응하는 것을 나타내요.'),
]:
 add(n,i_id,start,end,i_source,i_title,term,meaning,context,['I am ',term,'.'],['저는 ',ko,'.'])
for n,start,end,term,meaning,context in [
 (10,649,657,'active','활동적인','게으른 사람은 일하거나 활동하려 하지 않는다고 대비해서 설명해요.'),
 (11,233,241,'character','성격','다정한 사람은 친절한 성격을 보인다고 말해요.'),
 (26,94,103,'negative','부정적인','성격을 묘사할 때 좋은 인상을 주는 표현과 부정적인 표현을 나눠요.'),
]:
 add(n,l_id,start,end,l_source,l_title,term,meaning,context)
add(13,'9atqWREkP1E',8,14,'Live On Purpose TV · 부모의 훈육 이야기','How Strict Should Parents Be?','strict','엄격한','부모는 어느 정도 엄격해야 하는지 이야기하는 도입부예요.',['How ','strict',' should parents be?'],['얼마나 ','엄격해야 할까요',' / 부모는?'])
add(29,'1Q68fxp_v-Y',307,312,'Papa Teach Me · 영어 표현','THIS sounds BAD in English!','make fun of','~을 놀리다','누군가 또는 어떤 일을 농담거리로 삼는 표현이라고 설명해요.')
add(30,'ParbVf29nWc',6,17,'공식 영어 학습 영상 · 구동사','Everyday English phrasal verbs: Cheer up','cheer up','기운을 내다','낙담한 사람에게 “기운 내!”라고 격려하는 상황이에요.')
assert {int(k) for k in cfg}==set(range(1,31))
ordered=dict(sorted(cfg.items(),key=lambda x:int(x[0])))
f.write_text(json.dumps(ordered,ensure_ascii=False,indent=2)+'\n')
p=Path('web/index.html')
s=p.read_text()
s,n=re.subn(r'const middleYoutubeClips=\{[^\n]+\};',lambda _: 'const middleYoutubeClips='+json.dumps(ordered,ensure_ascii=False,separators=(',',':'))+';',s,count=1)
assert n==1
s=s.replace("v==='middle'?'1과 공식 영상':'영상 30개'","v==='middle'?'1과 공식 영상 30개':'영상 30개'",1)
p.write_text(s)
