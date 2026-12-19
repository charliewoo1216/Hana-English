const officialClips=[
 {n:1,word:'significant',id:'VO6XEQIsCoM',start:562,end:568,source:'TED · Barry Schwartz',
  title:'The paradox of choice',
  transcript:'https://www.ted.com/talks/barry_schwartz_the_paradox_of_choice?embed=&view=transcript',
  en:['… that they pass up ','significant',' matching money from the employer.'],
  ko:['… 그들이 놓친다는 거예요 / ','상당한',' 금액의 매칭 지원금을 / 고용주가 보태 주는.'],
  tip:'여기서 significant는 금액의 크기를 말하므로 ‘중요한’보다 ‘상당한’이에요.'},
 {n:25,word:'come up with',id:'QKHk_UiQboA',start:951,end:958,source:'TED · Dave Isay',
  title:'Everyone around you has a story the world needs to hear',
  transcript:'https://www.ted.com/talks/dave_isay_everyone_around_you_has_a_story_the_world_needs_to_hear?view=transcript',
  en:['They asked me to ','come up with',' a very brief wish for humanity, no more than 50 words.'],
  ko:['그들은 내게 부탁했어요 / ','생각해 내라고',' / 인류를 위한 아주 짧은 소망을 / 50단어 이내로.'],
  tip:'come up with는 어떤 생각이나 해결책을 ‘떠올리다, 생각해 내다’라는 뜻이에요.'},
 {n:26,word:'at first glance',id:'kIzFz9T5rhI',start:106,end:116,source:'TED-Ed · Kate Gardoqui',
  title:'How did English evolve?',
  transcript:'https://www.ted.com/talks/kate_gardoqui_how_did_english_evolve?view=transcript',
  en:['','At first glance',', it may look unfamiliar, but update the spelling a bit, and you’ll see many common English words.'],
  ko:['','언뜻 보기에는',' / 낯설어 보일 수 있어요 / 하지만 철자를 조금 바꿔 보세요 / 그러면 흔한 영어 단어가 많이 보일 거예요.'],
  tip:'at first glance는 자세히 살펴보기 전, ‘언뜻 보기에는’을 뜻해요.'}
];
const clipSection=by('clipPanel'), clipTab=by('clips'), clipChoices=by('clipChoices'), clipBox=by('clipBox'), studyShell=by('studyShell');
let currentClip=0, videoIsOpen=false;
function clipTime(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function emphasis(parts){return esc(parts[0])+'<mark>'+esc(parts[1])+'</mark>'+esc(parts[2]);}
function sourceLink(c){return 'https://www.youtube.com/watch?v='+c.id+'&t='+c.start+'s';}
function showClip(i,focus=false){
 currentClip=i;
 const c=officialClips[i];
 clipChoices.innerHTML=officialClips.map((x,j)=>'<button type="button" class="secondary" lang="en" data-clip-index="'+j+'" aria-pressed="'+(i===j)+'">'+esc(x.word)+'</button>').join('');
 clipBox.innerHTML='<div class="clip-meta"><span>'+esc(c.source)+'</span><span>'+clipTime(c.start)+'~'+clipTime(c.end)+'</span></div>'
  +'<div class="clip-stage"><button id="loadClip" type="button" class="clip-play">▶ 이 구간 재생</button></div>'
  +'<div class="clip-lines"><p lang="en">'+emphasis(c.en)+'</p><p lang="ko">'+emphasis(c.ko)+'</p></div>'
  +'<p class="clip-tip">'+esc(c.tip)+'</p>'
  +'<div class="clip-links"><a href="'+esc(sourceLink(c))+'" target="_blank" rel="noopener noreferrer">YouTube 원본에서 열기</a><a href="'+esc(c.transcript)+'" target="_blank" rel="noopener noreferrer">공식 대본</a></div>'
  +'<button type="button" class="secondary" id="backWord">단어 카드로</button>';
 by('loadClip').onclick=()=>renderPlayer(c);
 by('backWord').onclick=()=>{closeClips();chooseBook('complete','1');idx=c.n-1;reveal=true;draw('audio');};
 if(focus)clipChoices.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
}
function renderPlayer(c){
 const stage=clipBox.querySelector('.clip-stage');
 if(!stage||stage.querySelector('iframe'))return;
 const f=document.createElement('iframe');
 f.title=c.source+' 공식 영상: '+c.title;
 f.src='https://www.youtube-nocookie.com/embed/'+c.id+'?'+new URLSearchParams({start:String(c.start),end:String(c.end),autoplay:'1',rel:'0',playsinline:'1',cc_load_policy:'1',cc_lang_pref:'en'});
 f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 f.allowFullscreen=true;
 f.referrerPolicy='strict-origin-when-cross-origin';
 stage.replaceChildren(f);
}
function openClips(i=currentClip){
 stop();videoIsOpen=true;studyShell.hidden=true;clipSection.hidden=false;clipTab.setAttribute('aria-pressed','true');
 by('study').setAttribute('aria-pressed','false');by('quiz').setAttribute('aria-pressed','false');showClip(i);
}
function closeClips(){
 if(!videoIsOpen)return;
 videoIsOpen=false;clipBox.replaceChildren();clipSection.hidden=true;studyShell.hidden=false;
 clipTab.setAttribute('aria-pressed','false');draw();
}
clipChoices.addEventListener('click',e=>{const x=e.target.closest('[data-clip-index]');if(x)showClip(Number(x.dataset.clipIndex),true);});
clipTab.addEventListener('click',()=>openClips());
for(const id of ['study','quiz','deck','book']){
 const a=by(id);a.addEventListener(a.tagName==='SELECT'?'change':'click',closeClips,true);
}
card.addEventListener('click',e=>{const v=e.target.closest('[data-clip-word]');if(v){const i=officialClips.findIndex(x=>x.n===Number(v.dataset.clipWord));if(i>=0)openClips(i);}});
const ep=new URLSearchParams(location.search);
if(ep.get('mode')==='video'){const i=officialClips.findIndex(x=>x.n===Number(ep.get('word')));openClips(i<0?0:i);}
