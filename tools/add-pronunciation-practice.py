"""Add CMU-derived US IPA and local-only recording to the bundled static app."""
from pathlib import Path
import json, re, sys, shutil
p=Path('web/index.html')
s=p.read_text()
root=Path(sys.argv[1])
words=json.JSONDecoder().raw_decode(s.split('const completeWords = ',1)[1])[0]
arpabet={}
for line in (root/'hana-cmudict.dict').read_text().splitlines():
 key, _, seq=line.partition(' ')
 if seq and '(' not in key: arpabet[key]=seq.partition(' #')[0].split()
ipa=dict(zip('AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(),'ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p r s ʃ t θ ʊ u v w j z ʒ'.split()))
vowels=set('AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW'.split())
onsets={tuple(x.split()) for x in 'P R/B R/T R/D R/K R/G R/F R/TH R/SH R/P L/B L/K L/G L/F L/S L/S P/S T/S K/S M/S N/S W/T W/K W/G W/S F/S P R/S T R/S K R/S P L/S K L/S K W'.split('/')}
def convert(seq):
 stress={}
 prev=-1
 for j,t in enumerate(seq):
  if t[-1] not in '012':continue
  if t[-1]!='0':
   k=0 if prev<0 else j
   if prev>=0 and j-prev>1 and seq[j-1]!='NG':
    k=j-1
    for width in (2,3):
     if j-prev>width and tuple(seq[j-width:j]) in onsets:k=j-width
   stress[k]='ˈ' if t[-1]=='1' else 'ˌ'
  prev=j
 hide=len([t for t in seq if t.rstrip('012') in vowels])==1
 return ''.join(('' if hide else stress.get(j,''))+({'AH0':'ə','ER0':'ɚ'}.get(t) or ipa[t.rstrip('012')]) for j,t in enumerate(seq))
manual={
'pollinator':'ˈpɑləˌneɪtɚ','externalize':'ɪkˈstɝnəˌlaɪz','presumable':'prɪˈzuməbəl','randomization':'ˌrændəməˈzeɪʃən',
'rationalist':'ˈræʃənəlɪst','altruist':'ˈæltruɪst','plasticity':'plæˈstɪsəti','aspirational':'ˌæspəˈreɪʃənəl',
'significant':'sɪɡˈnɪfɪkənt','exhibit':'ɪɡˈzɪbɪt','demonstrate':'ˈdɛmənˌstreɪt','mislead':'mɪsˈlid','patent':'ˈpætənt',
'categorize':'ˈkætəɡəˌraɪz','innovate':'ˈɪnəˌveɪt','negotiator':'nɪˈɡoʊʃiˌeɪtɚ','abstraction':'æbˈstrækʃən',
'statue':'ˈstætʃu','rust':'rʌst','execute':'ˈɛksəˌkjut','neglect':'nɪˈɡlɛkt','invoke':'ɪnˈvoʊk',
'superstition':'ˌsupɚˈstɪʃən','anchor':'ˈæŋkɚ','dangle':'ˈdæŋɡəl','expedition':'ˌɛkspəˈdɪʃən','exception':'ɪkˈsɛpʃən',
'rear':'rɪr','rare':'rɛr','discard':'dɪˈskɑrd','discord':'ˈdɪskɔrd','objective':'əbˈdʒɛktɪv',
'come up with':'kʌm ʌp wɪð','at first glance':'ət fɝst ɡlæns','wipe out':'waɪp aʊt',
'cannot help but do':'ˈkænɑt hɛlp bət du','in the presence of':'ɪn ðə ˈprɛzəns əv','cut off':'kʌt ɔf',
}
heteronyms={
 'abstract':('ˈæbstrækt','æbˈstrækt'),'attribute':('əˈtrɪbjut','ˈætrəˌbjut'),
 'conduct':('kənˈdʌkt','ˈkɑndʌkt'),'conflict':('ˈkɑnflɪkt','kənˈflɪkt'),'content':('ˈkɑntɛnt','kənˈtɛnt'),
 'contract':('ˈkɑntrækt','kənˈtrækt'),'convert':('kənˈvɝt','ˈkɑnvɝt'),'desert':('ˈdɛzɚt','dɪˈzɝt'),
 'digest':('daɪˈdʒɛst','ˈdaɪdʒɛst'),'export':('ɪkˈspɔrt','ˈɛkspɔrt'),'import':('ˈɪmpɔrt','ɪmˈpɔrt'),
 'increase':('ɪnˈkris','ˈɪnkris'),'insert':('ɪnˈsɝt','ˈɪnsɝt'),'invalid':('ɪnˈvælɪd','ˈɪnvəlɪd'),
 'lead':('lid','lɛd'),'live':('lɪv','laɪv'),'minute':('ˈmɪnɪt','maɪˈnut'),'object':('ˈɑbdʒɛkt','əbˈdʒɛkt'),
 'permit':('pɚˈmɪt','ˈpɝmɪt'),'present':('ˈprɛzənt','prɪˈzɛnt'),'produce':('prəˈdus','ˈproʊdus'),
 'progress':('ˈprɑɡrɛs','prəˈɡrɛs'),'project':('ˈprɑdʒɛkt','prəˈdʒɛkt'),'record':('ˈrɛkɚd','rɪˈkɔrd'),
 'refuse':('rɪˈfjuz','ˈrɛfjus'),'subject':('ˈsʌbdʒɪkt','səbˈdʒɛkt'),'tear':('tɪr','tɛr'),
 'use':('juz','jus'),'wind':('wɪnd','waɪnd'),'wound':('wund','waʊnd'),
}
def word_ipa(w):
 w=w.lower().replace('’',"'")
 if w in manual:return [manual[w]]
 # Grammatical placeholders are not words to be spoken.
 tokens=re.findall("[a-z]+(?:'[a-z]+)?",w.replace('-ing',' '))
 return [' '.join(convert(arpabet[t]) for t in tokens)]
codes=[word_ipa(w) for _,w,*_ in words]
samples='apple umbrella backpack compass lantern kite bridge lighthouse snail feather seedling anchor'.split()
assert len(codes)==1200 and all(x and x[0] for x in codes)
code_data=json.dumps(codes,ensure_ascii=False,separators=(',',':'))
sample_data=json.dumps({w:word_ipa(w) for w in samples},ensure_ascii=False,separators=(',',':'))
# Show the dictionary default first, and other widespread pronunciations only for those with different senses present.
meaning_cues={
 'abstract':('추상','요약'),'attribute':('돌리','속성'),'conduct':('수행','행동'),'conflict':('갈등','충돌'),
 'content':('내용','만족'),'contract':('계약','수축'),'convert':('전환','개종자'),'desert':('사막','버리'),
 'digest':('소화','요약'),'export':('수출','수출'),'import':('수입','수입'),'increase':('증가','증가'),
 'insert':('삽입','삽입물'),'invalid':('무효','환자'),'lead':('이끌','납'),'live':('살','생방송'),
 'minute':('분','미세'),'object':('물체','반대'),'permit':('허락','허가증'),'present':('현재','제시'),
 'produce':('생산','농산물'),'progress':('진보','진전'),'project':('계획','투영'),'record':('기록','녹음'),
 'refuse':('거절','쓰레기'),'subject':('주제','받게'),'tear':('눈물','찢'),'use':('사용','용도'),
 'wind':('바람','감다'),'wound':('상처','감았다'),
}
for i,w,meaning,_ in words:
 if w in heteronyms and all(k in meaning for k in meaning_cues[w]):
  default=codes[i-1][0]
  variants=heteronyms[w]
  codes[i-1]=[*(variants if default not in variants else (default,*[v for v in variants if v!=default]))]
code_data=json.dumps(codes,ensure_ascii=False,separators=(',',':'))
def replace(old,new):
 global s
 assert s.count(old)==1,(old,s.count(old))
 s=s.replace(old,new,1)
replace("const short=w=>",f"""const completePronunciations={code_data};
const samplePronunciations={sample_data};
function phonetics(w){{
 const entries=w.n?completePronunciations[w.n-1]:samplePronunciations[w.id];
 return entries?.length?'<span class="ipa" aria-label="미국식 발음기호">'+entries.map(v=>'/'+esc(v)+'/').join(' · ')+'</span>':'';
}}
function wordTitle(w){{
 return '<div class="word-title"><h2 lang="en">'+esc(w.w)+'</h2>'+phonetics(w)+'</div>';
}}
"""+Path('tools/local-pronunciation-recording.js').read_text()+"\nconst short=w=>")
replace(" const word='<h2 lang=\"en\">'+esc(w.w)+'</h2>';"," const word=wordTitle(w);")
replace("card.innerHTML=art(w)+'<div class=\"answer\">'+detail+'</div><div class=\"controls\">'+audio+markButtons+'</div>';","card.innerHTML=art(w)+'<div class=\"answer\">'+detail+'</div><div class=\"controls\">'+audio+'</div>'+recordControls()+'<div class=\"controls\">'+markButtons+'</div>';")
replace("if(!w){card.innerHTML=", "if(!w){releasePronunciation();card.innerHTML=")
replace(" if(mode==='study'&&typeof window.installWordMedia==='function')window.installWordMedia(w);"," if(mode==='study'&&typeof window.installWordMedia==='function')window.installWordMedia(w);\n syncPronunciation(mode==='study'?w.id:null);")
replace(" case 'audio':case 'slow':say(w,btn.dataset.act==='slow',btn);break;"," case 'audio':case 'slow':finishPronunciation();localPronunciation.player?.pause();say(w,btn.dataset.act==='slow',btn);break;\n case 'record':togglePronunciation(w.id);break;\n case 'replay-recording':playPronunciation();break;")
replace(" stop();videoIsOpen=true;"," stop();releasePronunciation();videoIsOpen=true;")
replace("+'<h2 lang=\"en\">'+esc(w.w)+'</h2>'+tedMeaning(w)"," +wordTitle(w)+tedMeaning(w)")
replace("공식 대본</a></div></section>';","공식 대본</a></div>'+recordControls()+'</section>';")
replace("card.querySelector('[data-word-player]').onclick=()=>renderPlayer(c,card);","card.querySelector('[data-word-player]').onclick=()=>{finishPronunciation();localPronunciation.player?.pause();renderPlayer(c,card);};")
replace("clipBox.innerHTML=(w?tedMeaning(w):'')","clipBox.innerHTML=(w?phonetics(w)+tedMeaning(w):'')")
replace("</style>", """header .ipa{color:inherit}.word-title{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;column-gap:.55rem;row-gap:.2rem}.word-title h2{margin-block:0}.word-video-card .word-title{justify-content:flex-start}.ipa{font-family:system-ui,sans-serif;font-weight:650;font-size:clamp(.9rem,4vw,1.1rem);color:#415578;overflow-wrap:anywhere}.pronunciation-practice{margin:.55rem 0}.pronunciation-practice .controls{margin:0}.pronunciation-practice button[data-recording="true"]{color:#a71923;background:#fff0ef}.pronunciation-message{min-height:1.35em;font-size:.875rem;color:#405474;margin:.2rem 0 0}.pronunciation-practice button:disabled{opacity:.55}
</style>""")
replace("</body>",'<footer style="text-align:center;font-size:.875rem;padding:.6rem"><a href="licenses/cmudict.txt">미국식 발음기호 자료: CMUdict</a></footer></body>')
p.write_text(s)
Path('dist/licenses').mkdir(exist_ok=True)
shutil.copyfile(root/'hana-cmudict.LICENSE','dist/licenses/cmudict.txt')
print('Prepared IPA:',len(codes),'entries +',len(samples),'sample words')
