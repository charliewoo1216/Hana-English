"""Import the academy's verified Middle Basic teaching list into the picture deck."""
import json, re, sys
from pathlib import Path

def data(value):
 return json.dumps(value,ensure_ascii=False,separators=(',',':'))

src=Path(sys.argv[1]).read_text()
days=json.loads(re.search(r'=\s*(\[.*?\]);',src,re.S)[1])
assert len(days)==40 and all(len(x['words'])==20 for x in days)
out=Path('web/index.html')
s=out.read_text()
rows=[row for day in days for row in day['words']]
examples=[
 ["Seojun pointed to the name on his badge.","서준이는 가리켰어요 / 이름을 / 자기 이름표에 있는.","name","이름"],
 ["The boy held a green ball.","그 남자아이는 들고 있었어요 / 초록색 공을.","boy","남자아이"],
 ["The girl held a red book.","그 여자아이는 들고 있었어요 / 빨간 책을.","girl","여자아이"],
 ["The baby held a soft blanket.","그 아기는 쥐고 있었어요 / 부드러운 담요를.","baby","아기"],
 ["A man carried a brown bag.","한 남자가 들고 있었어요 / 갈색 가방을.","man","남자"],
 ["A woman carried a cloth bag.","한 여자가 들고 있었어요 / 천 가방을.","woman","여자"],
 ["The children are different ages.","그 아이들은 / 나이가 달라요.","ages","나이"],
 ["The old toy is dear to Jiyu.","그 오래된 장난감은 / 소중해요 / 지유에게.","dear","소중한"],
 ["A child drew a picture.","한 아이가 그렸어요 / 그림을.","child","아이"],
 ["The teenager listened to music after school.","그 십 대 학생은 음악을 들었어요 / 방과 후에.","teenager","십 대"],
 ["Ask an adult for help.","어른에게 부탁하세요 / 도움을.","adult","어른"],
 ["Someone is knocking at the door.","누군가 두드리고 있어요 / 문을.","Someone","누군가"],
 ["Everyone raised a hand.","모두가 손을 들었어요.","Everyone","모두"],
 ["The lady wore a wide hat.","그 여성은 쓰고 있었어요 / 챙이 넓은 모자를.","lady","여성"],
 ["The gentleman carried an umbrella.","그 신사는 들고 있었어요 / 우산을.","gentleman","신사"],
 ["There is only one person in the picture.","한 사람만 있어요 / 그림 속에.","person","사람"],
 ["Several people stood together.","여러 사람들이 서 있었어요 / 함께.","people","사람들"],
 ["Doyun brought his own bike.","도윤이는 가져왔어요 / 자기 자신의 자전거를.","own","자기 자신의"],
 ["Yubin and Seoa gave gifts to each other.","유빈이와 서아는 선물을 주었어요 / 서로에게.","each other","서로"],
 ["I am from this town.","저는 이 마을 출신이에요.","am from","출신이에요"]
]
assert all(a in e and b in k for e,k,a,b in examples)
def replace(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
replace('<option value="middle">워드마스터 중등실력</option>','<option value="basic">워드마스터 중등 기본</option><option value="middle">워드마스터 중등실력</option>')
replace("const numberedBook=()=>book==='complete'||book==='middle';",
 'const basicTitles='+data([x['topic'] for x in days])+';\nconst basicRows='+data(rows)+';\nconst basicExamples='+data(examples)+";\n"+"""const basicItems=basicRows.map(([w,...meaning],i)=>{
 const n=i+1, ex=basicExamples[i];
 return {id:'basic-'+n,n,w,m:meaning.join('; '),topic:String(Math.ceil(n/20)),bg:tones[i%tones.length],basic:true,example:ex?.[0],ko:ex?.[1],targets:ex?.slice(2),audio:'audio/basic/'+n+'.mp3'};
});
const numberedBook=()=>book==='complete'||book==='middle'||book==='basic';""")
replace("function art(w){", """function art(w){
 if(w.basic){
  if(w.n<=20)return '<div class="art middle-single-art basic-study-art"><img src="illustrations/basic-'+w.n+'.webp" alt="" width="480" height="480" decoding="async"></div>';
  return '<p class="local">삽화 준비 중 · 단어와 발음은 학습할 수 있어요.</p>';
 }""")
replace("const terms=(w.story ?", "const terms=(w.targets??(w.story ?")
replace("sampleStudyTargets[w.id])||[];","sampleStudyTargets[w.id]))||[];")
replace("const variants=w.middle?null:pronunciationVariants[w.n];","const variants=w.middle||w.basic?null:pronunciationVariants[w.n];")
replace("const entries=w.middle?[w.ipa]:w.n?completePronunciations", "const entries=w.basic?null:w.middle?[w.ipa]:w.n?completePronunciations")
replace("items=v==='complete'?completeItems:v==='middle'?middleItems:samples;","items=v==='complete'?completeItems:v==='middle'?middleItems:v==='basic'?basicItems:samples;")
replace("const opts=v==='middle'?","const opts=v==='basic'?[['all','전체 · 800단어'],...basicTitles.map((name,i)=>[String(i+1),(i+1)+'과 · '+name])]:v==='middle'?")
replace("d:v==='complete'?'1':'all'","d:v==='complete'||v==='basic'?'1':'all'")
replace("if(mode==='study'&&typeof window.installWordMedia==='function')","if(mode==='study'&&!w.basic&&typeof window.installWordMedia==='function')")
replace("const title=picked===null?'그림과 단어에 맞는 뜻을 골라요.'", "const title=picked===null?(w.basic?'단어에 맞는 뜻을 골라요.':'그림과 단어에 맞는 뜻을 골라요.')")
replace("if(ep.get('mode')==='video'){","""if(ep.get('book')==='basic'){
 if(ep.get('mode')==='quiz')mode='quiz';
 chooseBook('basic',requested);
 const item=basicItems.find(x=>x.n===Number(ep.get('word')));
 if(item){chooseDeck(item.topic);idx=list.indexOf(item);}
 draw();
}
else if(ep.get('mode')==='video'){""")
out.write_text(s)
