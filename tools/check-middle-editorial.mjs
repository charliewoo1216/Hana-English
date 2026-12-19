import fs from 'node:fs';
import assert from 'node:assert/strict';
const s=fs.readFileSync('web/index.html','utf8');
const obj=key=>JSON.parse(s.match(new RegExp('const '+key+'=(.*);'))[1]);
const art=obj('middleEditorialArt'), crop=obj('middleEditorialCrop'), clips=obj('middleYoutubeClips');
assert.equal(Object.keys(art).length,5);
assert.equal(Object.keys(crop).length,30);
for(let n=1;n<=30;n++){
  const [sheet,x,y,w,h,sw,sh]=crop[n];
  assert(art[sheet]?.startsWith('data:image/webp;base64,'));
  assert(x>=0 && y>=0 && x+w<=sw && y+h<=sh);
  assert(w>300&&h>300);
}
for(const [k,v] of Object.entries(clips)){
  assert(k>0 && k<=1200 && /^[A-Za-z0-9_-]{11}$/.test(v.id) && v.start>=0 && v.end>v.start && v.end-v.start<=22);
}
assert.equal(clips[15].term,'mean');
assert.equal(clips[15].id,'zi5Z6rNU9Hw');
assert.equal(clips[14].term,'cruel');
const source=JSON.parse(fs.readFileSync('tools/middle-youtube-clips.json','utf8'));
assert.deepEqual(clips,source);
assert(Object.keys(clips).length>=91);
const day1=Object.entries(clips).filter(([n])=>Number(n)<=30);
assert.equal(day1.length,17);
assert(day1.every(([,c])=>!c.study));
assert.equal(clips[20].lyric,true);
for(const c of Object.values(clips)){assert.equal(c.line.length,3);assert.equal(c.koLine.length,3);assert(c.line[1]&&c.koLine[1]);}
assert.deepEqual(clips[5].line,['Be ','careful','. / This mud is slippery.']);
assert(!clips[5].study);
assert.deepEqual([clips[9].start,clips[9].end,clips[9].study],[19526,19533,false]);
assert.deepEqual(clips[9].line,["How ","rude","!"]);
assert.equal(clips[130].id,'o_YV7lSEbO0');
assert(clips[130].study);
assert.deepEqual(clips[17].line,['But despite my ','evil',' look']);
assert.equal(clips[17].study,false);
assert.deepEqual([clips[17].start,clips[17].end],[14,19]);
assert(Object.values(clips).filter(c=>c.id==='zi5Z6rNU9Hw'&&!c.study).flatMap(c=>c.line.join('').trim().split(/\s+/)).length<=10);
assert.doesNotMatch(s,/<div class="clip-lines clip-practice">/);
assert.doesNotMatch(s,/<details class="clip-practice">/);
assert.deepEqual([clips[18].start,clips[18].end,clips[18].study],[9812,9820,false]);
assert.deepEqual(clips[18].line,['… got ','curious',' about this here hole.']);
assert.match(s,/clip-lines mark\{color:#a71923/);
assert.equal(clips[3].id,'sLkDCF_EbqI');
assert.deepEqual([clips[4].id,clips[4].start,clips[4].end,clips[4].line[1],clips[4].koLine[1]],['OEp8_8vl7eI',1097,1106,'honest','솔직해야 해요']);
assert(Object.values(clips).every(c=>/^(DisneyMusicVEVO|Disney Jr\.|Peppa Pig 공식 영어판$|RSA 공식 영어 애니메이션$|Pixar 공식 영어판$|Miraculous 공식 영어판$)/.test(c.source)));
assert.equal(clips[31].id,'WEurGXf0grY');
assert.deepEqual([clips[31].start,clips[31].end],[1438,1445]);
assert.doesNotMatch(s,/공식 영상 대사 일부 해석/);
for(const id of [32,33,34,36,41,53]){
 assert.equal(clips[id].study,true);
 assert.equal(clips[id].verifiedKo.length,3);
 assert(clips[id].verifiedKo[1].length>=2);
 assert(clips[id].end-clips[id].start<=22);
}
assert(Object.values(clips).filter(c=>c.id==='UOctVeOug9k'&&!c.study).flatMap(c=>c.line.join('').match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)??[]).length<=25);
assert.match(s,/firstInDeck/);
assert.match(s,/공식 전체 영상·자막 열기/);
assert.deepEqual(clips[10].contextRange,[32099, 32120]);
assert.equal(clips[10].following.length,2);
assert(Object.values(clips).filter(c=>c.id==='YBf9Enamu1E'&&!c.study).flatMap(c=>[c.line.join(''),...(c.following??[]).map(line=>line.en)].flatMap(t=>t.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)??[])).length<=25);
assert.match(s,/renderPlayer\(original,card,dialogue,longer,w\.n===1&&original\.term===.wise.\)/);
const auditRows=fs.readFileSync('tools/middle-dialogue-boundary-audit.tsv','utf8').trimEnd().split('\n').slice(1).map(row=>row.split('\t'));
assert.equal(auditRows.length,157);
assert.equal(new Set(auditRows.map(row=>row[0])).size,157);
assert.equal(auditRows.filter(row=>row[4]&&row[5]).length,153);
for(const [id,source,oldStart,oldEnd,first,next,start,end,evidence] of auditRows){
 const c=clips[id];
 if(id==='31')continue; // Replaced with a verified, different official episode.
 assert.equal(c.id,source);
 if(id==='32'||id==='74')continue; // New official transcript anchors in middle-day3-audit.tsv.
 assert.deepEqual([c.start,c.end],[+start,+end]);
 assert(+start<+oldStart && +end>=+oldEnd);
 if(evidence==='transcript-block'){
  assert(+start<+first && +end>=+next);
 }
}
console.log('PASS: 30 original editorial crops and '+Object.keys(clips).length+' official bounded clips');
const auditedDay3=[61,63,64,65,66,67,68,70,71,74];
assert.equal(Object.keys(clips).filter(n=>n>60&&n<=90).length,auditedDay3.length+8+[62,80,85].filter(n=>clips[n]?.lessonGlossary).length);
for(const i of auditedDay3){
 const c=clips[i];
 assert.equal(c.verifiedKo.length,3);
 assert.ok(c.verifiedKo[1]);
 assert.ok(c.study,'unrelated English examples must remain distinctly labeled');
}
assert.deepEqual([clips[32].start,clips[32].end],[10732,10740]);
assert.deepEqual([clips[74].start,clips[74].end],[33402,33407]);

const recentRows=fs.readFileSync('tools/middle-day3-audit.tsv','utf8').trimEnd().split('\n').slice(1);
assert.equal(recentRows.length,11);
for(const row of recentRows){
 const [id,term,source,cue,start,end]=row.split('\t');
 const c=clips[id];
 assert.deepEqual([c.term,c.id,c.start,c.end],[term,source,+start,+end]);
 assert(+start<+cue && +cue<+end);
}

const added=fs.readFileSync('tools/middle-early-official-extra.tsv','utf8').trimEnd().split('\n').slice(1);
assert.equal(added.length,11);
assert.equal(Object.keys(clips).length,176);
assert.equal(Object.keys(clips).filter(n=>n>30&&n<=60).length,11);
assert.match(s,/공식 영어 영상 · /);
for(const row of added){
 const [id,word,video,tc,next,start,end]=row.split('\t');
 const item=clips[id];
 assert.deepEqual([item.term,item.id,item.start,item.end,item.study],[word,video,+start,+end,true]);
 assert.equal(item.verifiedKo.length,3);
 assert.ok(item.verifiedKo[1]&&+start<+end&&+tc<+next);
 if (+id===40) assert.ok(+start<+tc&&+tc<+end&&item.before.length===1&&item.following.length===1);
 else assert.ok(+tc<=+start&&+end-+start<=7);
 assert.ok(item.contextRange[0]<+start&&item.contextRange[1]>+end);
}
assert.equal(Object.values(clips).filter(c=>c.id==='Rlx1yXhMhYo').length,2);

for(const [idx,term,cue] of [[40,'lovely',431],[45,'fit',7058]]){
 const c=clips[idx];
 assert.equal(c.officialEn[1],term);
 assert.equal(c.scriptCue,cue);
 assert.ok(c.start<=cue&&cue<=c.end);
 assert.equal(c.officialEn.length,3);assert.equal(c.verifiedKo.length,3);
}
assert(Object.values(clips).filter(c=>c.id==='Rlx1yXhMhYo').flatMap(c=>c.officialEn.join('').match(/[A-Za-z]+(?:[’'][A-Za-z]+)?/g)??[]).length<=25);
assert.match(s,/공식 영상 대본 발췌/);
assert.doesNotMatch(s,/별도 연습 예문 \(영상 대사 아님\)/);

assert.match(s,/middle-040-lovely\.webp/);
assert.equal(fs.readFileSync('web/illustrations/middle-040-lovely.webp').toString('ascii',8,12),'WEBP');
assert.match(s,/가사 뜻을 풀어 쓴 문장/);
assert.equal(clips[3].sceneSentence.en[1],'proud');
assert.match(clips[3].sceneSentence.en.join(''),/heart\.$/);

assert.deepEqual([clips[59].start,clips[59].scriptCue,clips[59].end],[29,30,37]);
assert.equal(clips[59].before[0].en,'Okay.');
assert.equal(clips[59].following[0].en,'I see.');
assert.deepEqual(clips[59].contextRange,[25,44]);

assert.equal(clips[22].id,'WVzBWGhIPxg');
assert.equal(clips[22].line[1],'generous');
assert.equal(clips[22].before.length,1);assert.equal(clips[22].following.length,1);

const individual=JSON.parse(s.match(/const middleSingleArt=Object.freeze\((.*)\);/)[1]);
assert.equal(Object.keys(individual).length,90);
for(let n=31;n<=120;n++){
 const [src,alt,w,h]=individual[n];assert(alt);assert.equal(fs.readFileSync('dist'+src).toString('ascii',8,12),'WEBP');
 if(n!==40)assert(w>=215&&h>=215);
}

assert.equal(clips[96].id,'QwbjPAoTcts');
assert.equal(clips[96].line[1],'dentist');
assert.equal(clips[96].before.length,1);assert.equal(clips[96].following.length,1);

for(const [i,vid] of [[1,'OoGHrIBLA6Q'],[31,'WEurGXf0grY'],[115,'LtHLUjVjRv4']]){const c=clips[i];assert.equal(c.id,vid);assert(c.before.length&&c.following.length);const terms=[c.line.join(''),...c.before.map(x=>x.en),...c.following.map(x=>x.en)].join(' ').match(/[A-Za-z]+(?:[’'][A-Za-z]+)?/g);assert(terms.length<=25);}
