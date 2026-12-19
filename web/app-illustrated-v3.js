const sampleItems=[
['apple','사과','daily','#ffece6','I ate an apple.','사과를 먹었어요.', '<path fill="#f75b58" d="M157 111c-19-26-63-18-74 11-16 41 20 91 47 85 15-4 21-4 30 0 28 10 60-39 48-77-8-30-31-41-51-19Z"/><path fill="none" stroke="#552b3e" stroke-width="7" stroke-linecap="round" d="M152 119q-9-23 7-43"/><path fill="#3e9b67" d="M151 98q-26-2-31-24 32-9 38 18"/><path stroke="#ffb4a8" stroke-width="6" stroke-linecap="round" d="M105 137q3-9 12-13"/>'],
['umbrella','우산','daily','#e3edff','Take your umbrella.','우산을 가져가요.', '<path d="M156 87v115q0 20-18 20-16 0-16-15" fill="none" stroke="#354176" stroke-width="8" stroke-linecap="round"/><path fill="#6b68ec" d="M66 156c7-44 41-68 90-68s83 24 90 68q-24-20-45 0-24-20-45 0-24-20-45 0-22-20-45 0Z"/><path d="M111 154q8-55 45-66-9 23-8 63m7-63q39 12 46 68" fill="none" stroke="#ab9cff" stroke-width="5"/><path stroke="#5296c6" stroke-width="5" stroke-linecap="round" d="m80 65-7 12m42-25-7 12m96-14-7 12m46 10-7 12"/>'],
['backpack','배낭','daily','#fff3d8','My book is in my backpack.','책은 배낭 안에 있어요.', '<path d="M133 95V83a23 23 0 0 1 46 0v12M105 129q-25 11-25 62m127-62q25 11 25 62" fill="none" stroke="#4a527a" stroke-width="9" stroke-linecap="round"/><rect x="93" y="84" width="126" height="131" rx="32" fill="#ed9a45"/><rect x="109" y="132" width="94" height="66" rx="17" fill="#ffc875"/><path d="M112 152h88" stroke="#9d542e" stroke-width="5"/><path d="M180 155v11" stroke="#80533a" stroke-width="5" stroke-linecap="round"/>'],
['compass','나침반','daily','#e0f5ef','Use a compass to find north.','나침반으로 북쪽을 찾아요.', '<circle cx="156" cy="135" r="74" fill="#3b776f"/><circle cx="156" cy="135" r="63" fill="#fbf8dd"/><path d="M156 85v10m0 80v10m-50-50h10m80 0h10" stroke="#72a39a" stroke-width="4" stroke-linecap="round"/><path fill="#ea6360" d="m178 98-8 45-27-15Z"/><path fill="#338982" d="m134 172 8-45 28 16Z"/><circle cx="156" cy="135" r="5" fill="#203f56"/>'],
['lantern','랜턴','daily','#f3e9ff','The lantern lit the tent.','랜턴이 텐트 안을 비췄어요.', '<path d="M133 84V72a22 22 0 0 1 44 0v12" fill="none" stroke="#51416e" stroke-width="7"/><path d="M117 100h78l-9 89h-59Z" fill="#6945ad"/><rect x="132" y="112" width="47" height="66" rx="18" fill="#ffda74"/><path d="M156 168c-24-9-6-23 2-37 1 11 20 23-2 37Z" fill="#ff9b46"/><path d="M124 101q0 -21 20-24h25q19 4 19 24m-69 87h74v14h-74Z" fill="#51416e"/><path d="m84 130 19 8m107 0 19-8m-146 34 19-4m109 0 19 4" stroke="#db9bf1" stroke-width="5" stroke-linecap="round"/>'],
['kite','연','daily','#dcf2ff','Let’s fly a kite.','연을 날려요.', '<path d="M171 142q-11 23 3 41t-17 34" stroke="#5551a2" stroke-width="4" fill="none"/><path d="m173 53 54 57-56 45-61-45Z" fill="#fb6865"/><path d="m173 53-2 102-61-45Z" fill="#ffbf64"/><path d="m173 53 54 57-56 45 30-45Z" fill="#a27bec"/><path d="m165 173-13-10-4 19 17-3 18 11 4-17Z" fill="#fbaf64"/><path d="M67 104h35m-52 17h58m-28 17h30" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'],
['bridge','다리','out','#e0f3ff','We crossed the bridge.','우리는 다리를 건넜어요.', '<path d="M38 175q54 15 115 0t122 0v42H38Z" fill="#6abfe0"/><path d="M38 190q54 15 115 0t122 0" fill="none" stroke="#b9ecfa" stroke-width="4"/><path d="M61 177q94-129 188 0M63 142h184" fill="none" stroke="#c65a53" stroke-width="13" stroke-linecap="round"/><path d="M81 105v68m150-68v68" stroke="#8f4152" stroke-width="9" stroke-linecap="round"/><path d="M82 104q68 68 148 0" fill="none" stroke="#8f4152" stroke-width="4"/>'],
['lighthouse','등대','out','#dfedff','The lighthouse guides ships.','등대는 배를 안내해요.', '<path fill="#71b4d7" d="M38 185q63 16 118 0t118 0v36H38Z"/><path d="m131 85-15 101h83L184 85Z" fill="#fff7e8"/><path d="m127 112-5 30h70l-5-30Z" fill="#fa6a63"/><rect x="134" y="65" width="46" height="26" fill="#ffd360"/><path d="m128 66 29-27 29 27Z" fill="#404c7e"/><path d="m192 75 60-18v46l-60-18m-70-10L62 57v46l60-18" fill="#ffdf77" opacity=".75"/><path d="M88 185h141" stroke="#4e7fa3" stroke-width="7" stroke-linecap="round"/>'],
['snail','달팽이','out','#e8f4d9','A snail moves slowly.','달팽이는 천천히 움직여요.', '<path d="M69 190q22-29 61-19l53-4q23-34 39-28 25 5 29 38 1 15-23 15H69Z" fill="#78a857"/><circle cx="137" cy="138" r="50" fill="#d88953"/><path d="M176 138c-1-43-69-42-69 1 0 30 50 34 51 4 0-19-28-20-28-3" fill="none" stroke="#a85f42" stroke-width="8" stroke-linecap="round"/><path d="m216 142-6-22m16 21 11-21" stroke="#4e7543" stroke-width="5" stroke-linecap="round"/><circle cx="230" cy="154" r="3" fill="#273747"/>'],
['feather','깃털','out','#fae7f0','A feather fell from the bird.','새에게서 깃털 하나가 떨어졌어요.', '<path d="M82 194q11-79 72-112 51-26 88-15-1 43-40 80l-42 6 17 14q-37 24-95 27Z" fill="#d86fae"/><path d="M82 194q53 2 95-27l-17-14 42-6q35-31 40-80-36 54-160 127Z" fill="#b7539a"/><path d="M71 206q96-57 144-111" stroke="#77456f" stroke-width="6" stroke-linecap="round" fill="none"/>'],
['seedling','어린 식물, 싹','out','#e3f7e1','Water the seedling every day.','어린 식물에 매일 물을 줘요.', '<path d="M155 151q-6-53 30-74m-29 74q9-40-30-51" fill="none" stroke="#38764c" stroke-width="7" stroke-linecap="round"/><path d="M154 110q15-56 68-54-3 50-68 54Z" fill="#54a970"/><path d="M150 126q-52 8-57-40 44-7 57 40Z" fill="#87c567"/><path fill="#cb7756" d="M111 149h90l-16 64h-58Z"/><rect x="106" y="145" width="100" height="17" rx="6" fill="#f2946c"/>'],
['anchor','닻','out','#e1e9ff','The boat dropped its anchor.','배가 닻을 내렸어요.', '<path d="M155 90v102m-32-76h64m-106 31q10 52 74 58 65-6 74-58" fill="none" stroke="#405fa4" stroke-width="10" stroke-linecap="round"/><circle cx="155" cy="75" r="15" fill="none" stroke="#405fa4" stroke-width="9"/><path fill="#405fa4" d="m78 143 25 14-32 17Zm151 0-24 14 32 17Z"/><path d="M62 208q16 12 33 0m122 0q16 12 33 0" fill="none" stroke="#6aa9d2" stroke-width="5" stroke-linecap="round"/>']
];
const by=id=>document.getElementById(id), card=by('card'), status=by('status');
const tones=['#e2ebff','#f5eaff','#e3f3ee','#fff1db','#e0f1fe','#ffeae6'];
const completeItems=completeWords.map(([n,w,m,cue])=>({
 id:'complete-'+n,n,w,m,topic:String(Math.ceil(n/30)),bg:tones[(n-1)%tones.length],cue,scene:illustrations[n],example:dayOneExamples[n-1]?.[0],ko:dayOneExamples[n-1]?.[1],audio:([1,3,4,6,8,9,10,12,13,15,17,18,19,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,43,44,45,46,47,48,52,53,54,55,56,57,58,60,61,62,63,65,66,68,69,70,71,72,73,74,75,77,78,79,80,81,82,83,85,86,87,88,89,90,91,92,94,95,97,98,99,100,103,104,105,106,107,108,109,110,115,116,117,118,119,120,122,123,124,125,126,127,128,129,132,133,135,137,138,141,142,143,145,146,148,149,151,154,155,158,159,161,163,166,167,168,169,172,173,175,176,177,178,179,180,181,183,184,185,186,187,190,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,215,216,219,220,221,222,224,227,228,229,230,231,233,235,236,237,238,239,240,243,244,247,251,252,253,254,256,257,258,259,260,261,262,263,265,266,267,268,269,271,273,274,278,279,281,283,284,285,286,287,289,290,292,293,294,296,297,298,300,302,303,304,305,306,307,308,310,311,312,313,315,316,317,318,319,320,321,324,326,327,328,329,330,331,332,334,335,336,338,339,341,343,344,345,347,348,349,350,351,352,353,355,356,357,358,359,360,361,362,363,364,365,366,367,369,370,371,373,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,396,398,401,402,403,404,405,406,407,408,410,412,413,415,416,417,418,419,420,422,423,424,425,426,427,429,430,431,432,433,435,436,437,438,439,440,441,442,443,445,447,448,450,451,452,453,454,455,458,459,460,462,464,465,466,467,468,470,471,472,473,476,477,478,479,480,481,483,484,486,487,490,491,492,493,494,496,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,521,522,523,524,525,526,527,528,529,530,531,534,535,536,537,538,539,540,541,542,543,544,546,547,548,551,553,554,555,556,557,558,559,560,561,565,566,567,568,569,570,571,572,574,575,576,577,580,582,584,585,586,587,588,589,590,591,592,593,594,595,596,597,598,599,600,601,604,605,607,608,609,610,611,612,613,614,616,617,618,619,620,625,626,627,628,629,631,632,633,634,635,636,637,638,639,640,642,643,644,645,647,648,649,650,651,652,653,655,656,657,658,659,660,661,663,664,666,668,669,670,671,673,674,675,677,678,681,685,686,687,688,689,690,692,693,694,695,696,698,699,700,701,702,704,706,707,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,728,730,731,732,735,736,737,738,739,740,741,742,743,745,746,747,748,749,750,751,753,756,757,758,759,760,761,762,763,765,766,767,770,771,772,773,776,777,778,779,780,781,782,784,785,786,787,788,789,790,792,794,796,797,801,805,806,807,808,809,810,811,812,814,817,818,819,820,821,822,824,826,828,829,830,831,832,833,834,835,836,837,838,839,840,845,846,847,849,850,851,852,853,854,855,856,858,859,860,861,862,864,866,867,868,870,871,872,874,875,877,878,879,880,881,882,883,884,885,886,887,888,889,891,894,896,897,898,899,900,901,902,903,904,907,908,909,910,912,913,914,915,916,918,919,920,925,926,927,928,930,931,932,934,935,936,937,938,939,940,942,944,949,952,953,955,957,958,959,960,962,963,964,965,966,967,968,969,970,971,972,974,975,977,978,979,982,985,986,987,988,989,990,991,993,995,996,997,999,1001,1002,1003,1004,1005,1010,1015,1017,1018,1019,1020,1021,1022,1023,1024,1025,1026,1027,1028,1030,1032,1033,1034,1035,1037,1044,1045,1046,1047,1048,1049,1050,1052,1053,1054,1055,1057,1058,1059,1060,1061,1063,1066,1067,1068,1069,1071,1073,1076,1077,1078,1079,1080,1081,1082,1083,1084,1085,1086,1087,1088,1089,1090,1091,1092,1093,1094,1095,1100,1103,1105,1106,1107,1108,1109,1110,1111,1115,1116,1117,1119,1120,1121,1122,1124,1125,1126,1129,1130,1131,1132,1133,1135,1136,1137,1138,1139,1141,1142,1143,1145,1146,1147,1148,1149,1150,1152,1153,1154,1155,1157,1160,1162,1163,1165,1166,1167,1168,1170,1171,1172,1173,1174,1175,1178,1179,1180,1181,1182,1183,1184,1185,1188,1190,1191,1195,1196,1197,1198,1199,1200].includes(n)?'audio/us-v2/':'audio/complete/')+n+'.mp3'
}));
const samples=sampleItems.map(([w,m,topic,bg,example,ko,svg])=>({id:w,w,m,topic,bg,example,ko,svg,audio:'audio/'+w+'.mp3'}));
let progress={};try{const saved=JSON.parse(localStorage.getItem('hana-picture-v1')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))progress=saved}catch{}
let book='complete', deck='1',mode='study',idx=0,reveal=false,picked=null,items=completeItems,list=[],playingToken=0;
const voice=new Audio();voice.preload='none';voice.id='voice';document.body.append(voice);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function stop(){playingToken++;voice.pause(); for(const a of card.querySelectorAll('[data-act="audio"],[data-act="slow"]'))a.textContent=a.dataset.act==='slow'?'천천히 듣기':'🔊 미국식 발음'}
function say(w,slow,btn){
 stop();const token=playingToken,old=slow?'천천히 듣기':'🔊 미국식 발음';
 voice.src=w.audio;voice.playbackRate=slow?.72:1;
 voice.play().then(()=>{
  if(token!==playingToken)return;
  status.textContent=w.w+' 발음 재생 중';btn.textContent='재생 중';
  voice.onended=()=>{if(token===playingToken&&btn.isConnected)btn.textContent=old};
 }).catch(()=>{if(token!==playingToken)return; status.textContent='소리를 재생하지 못했어요. 브라우저 소리 설정을 확인해 주세요.';btn.textContent='발음 다시 누르기'});
}
function filter(){return deck==='review'?items.filter(w=>progress[w.id]==='review'):deck==='all'?items.slice():items.filter(w=>w.topic===deck)}
function art(w){
 if(w.scene){
  const [sheet,x,y,width,height,fullWidth,fullHeight]=w.scene;
  const clip='scene-clip-'+w.n;
  return '<div class="art editorial-art" aria-hidden="true" data-scene="'+w.n+'"><svg viewBox="'+[x,y,width,height].join(' ')+'" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+clip+'"><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'"/></clipPath></defs><image href="illustrations/'+sheet+'" width="'+fullWidth+'" height="'+fullHeight+'" clip-path="url(#'+clip+')"/></svg></div>';
 }
 if(w.svg)return '<div class="art" style="background:'+w.bg+'"><svg aria-hidden="true" viewBox="0 20 312 218" xmlns="http://www.w3.org/2000/svg"><circle cx="156" cy="133" r="102" fill="#fff" opacity=".52"/>'+w.svg+'</svg></div>';
 const joins=new Set(['➡️','⬅️','↔️','↕️','↩️','↗️','↖️','↙️','↘️','⬆️','⬇️','➕','➖','➗','≈','=','≠','━','🔗','🔄','↻','♾️','=']);
 return '<div class="art cue-art" aria-hidden="true" style="background:'+w.bg+'"><div class="cue-line">'+w.cue.map(c=>'<span class="cue-symbol '+(joins.has(c)?'link':w.cue.length>3?'tight':'')+'">'+esc(c)+'</span>').join('')+'</div></div>';
}
const short=w=>w.m.split(';')[0].trim();
function choices(w){
 const group=items.filter(a=>a.topic===w.topic),count=group.length,n=group.indexOf(w);
 const result=[],seen=new Set([short(w)]);
 function add(a){const label=short(a);if(a===w||!label||seen.has(label)||result.length===3)return;seen.add(label);result.push(a);}
 for(let i=1;i<count;i++)add(group[(n+i*7)%count]);
 if(result.length<3)for(const a of items)add(a);
 result.splice((n*3+2)%4,0,w);return result;
}
function draw(focus){
 by('mastered').textContent=items.filter(w=>progress[w.id]==='known').length.toLocaleString('ko-KR')+' / '+items.length.toLocaleString('ko-KR');
 by('study').setAttribute('aria-pressed',String(mode==='study'));by('quiz').setAttribute('aria-pressed',String(mode==='quiz'));
 by('position').textContent=list.length?(idx+1)+' / '+list.length:'0 / 0';
 by('prev').disabled=list.length<2&&!(book==='complete'&&Number(deck)>1);
 by('next').disabled=list.length<2&&!(book==='complete'&&Number(deck)<40);
 by('prev').textContent=book==='complete'&&idx===0&&Number(deck)>1?'이전 과':'이전';
 by('next').textContent=book==='complete'&&idx===list.length-1&&Number(deck)<40?'다음 과':'다음 카드';
 const w=list[idx];
 if(!w){card.innerHTML='<div class="empty"><p>다시 볼 단어가 없어요.</p><button class="mainbtn" data-act="all">'+(book==='complete'?'1과 보기':'전체 단어 보기')+'</button></div>';return;}
 const word='<h2 lang="en">'+esc(w.w)+'</h2>';
 const audio='<button class="secondary" data-act="audio">🔊 미국식 발음</button><button class="secondary" data-act="slow">천천히 듣기</button>';
 const markButtons='<button class="remember" data-act="known" aria-pressed="'+(progress[w.id]==='known')+'">외웠어요</button><button class="review" data-act="review" aria-pressed="'+(progress[w.id]==='review')+'">다시 볼래요</button>';
 const chapter=w.n?'<p class="card-index">'+w.topic+'과 · 교재 '+w.n+'번</p>':'';
 if(mode==='study'){
  const detail=reveal?word+'<p><strong class="complete-meaning">'+esc(w.m)+'</strong></p>'+(w.example?'<p class="usage"><span lang="en">'+esc(w.example)+'</span><br>'+esc(w.ko)+'</p>':'')+chapter:'<p class="hint">'+(w.scene||w.svg?'장면을 보고 어떤 단어인지 떠올려 보세요.':'기호를 보고 단어를 떠올려 보세요.')+'</p><p>먼저 말해 보고 정답을 확인해요.</p>';
  card.innerHTML=art(w)+'<div class="answer">'+detail+'</div><div class="controls">'+(reveal?audio+markButtons:'<button class="mainbtn" data-act="reveal">단어·뜻 보기</button>')+'</div>';
 }else{
  const title=picked===null?'그림과 단어에 맞는 뜻을 골라요.':picked===w.id?'정답이에요!':'정답은 ‘'+esc(short(w))+'’이에요.';
  card.innerHTML=art(w)+'<div class="answer">'+word+'<p class="hint">'+title+'</p></div><div class="choices">'+choices(w).map(x=>'<button data-act="pick" data-word="'+x.id+'" '+(picked===null?'':'disabled class="'+(x===w?'good':picked===x.id?'bad':'')+'"')+'>'+esc(short(x))+'</button>').join('')+'</div><div class="controls" style="margin-top:8px">'+audio+'</div>';
 }
 if(focus)card.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
}
function save(w,state){progress[w.id]=state;try{localStorage.setItem('hana-picture-v1',JSON.stringify(progress))}catch{}}
function reset(){stop();reveal=false;picked=null;}
function goto(step){
 if(!list.length)return;
 const n=Number(deck);
 if(book==='complete'&&n>=1&&n<=40&&(idx+step<0||idx+step>=list.length)&&n+step>=1&&n+step<=40){chooseDeck(String(n+step),step===-1);return;}
 idx=(idx+step+list.length)%list.length;reset();draw();
}
function chooseDeck(v,end=false){deck=v;by('deck').value=v;list=filter();idx=end?Math.max(0,list.length-1):0;reset();draw();}
function chooseBook(v,d=''){
 book=v;items=v==='complete'?completeItems:samples;
 const opts=v==='complete'?Array.from({length:40},(_,i)=>[String(i+1),(i+1)+'과'+(i===0&&Object.keys(illustrations).length===30?' · 삽화판':' · '+(i*30+1)+'~'+((i+1)*30)+'번')]):[['all','전체 · 12단어'],['daily','일상 속 물건'],['out','밖에서 만나는 것']];
 opts.push(['review','다시 볼 단어']);by('deck').replaceChildren(...opts.map(([k,label])=>new Option(label,k)));
 by('book').value=v; chooseDeck(opts.some(o=>o[0]===d)?d:v==='complete'?'1':'all');
}
by('book').onchange=e=>chooseBook(e.target.value);
by('deck').onchange=e=>chooseDeck(e.target.value);
by('prev').onclick=()=>goto(-1);by('next').onclick=()=>goto(1);
for(const id of ['study','quiz'])by(id).onclick=()=>{mode=id;reset();draw()};
card.onclick=e=>{const btn=e.target.closest('button');if(!btn)return;const w=list[idx];switch(btn.dataset.act){
 case 'all':chooseDeck(book==='complete'?'1':'all');break;
 case 'reveal':reveal=true;draw('audio');break;
 case 'audio':case 'slow':say(w,btn.dataset.act==='slow',btn);break;
 case 'known':case 'review':save(w,btn.dataset.act);status.textContent=btn.dataset.act==='known'?'외운 단어로 저장했어요.':'다시 볼 단어로 저장했어요.';if(deck==='review'&&btn.dataset.act==='known'){list=filter();idx=Math.min(idx,Math.max(0,list.length-1));reset();draw('reveal')}else draw(btn.dataset.act);break;
 case 'pick':picked=btn.dataset.word;save(w,picked===w.id?'known':'review');status.textContent=picked===w.id?'정답이에요.':'정답은 '+short(w)+'이에요.';draw('audio');break;
}};
const requested=new URLSearchParams(location.search).get('day')||'';
chooseBook('complete',requested);
