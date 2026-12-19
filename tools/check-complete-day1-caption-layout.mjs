import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('web/index.html','utf8');
const listCode=html.slice(html.indexOf('const officialClips='),html.indexOf('const clipSection'));
const linesCode=html.slice(html.indexOf('function tedStudyLines('),html.indexOf('function showClip('));
const {officialClips,tedStudyLines,completeVideoBody}=vm.runInNewContext(listCode+linesCode+';({officialClips,tedStudyLines,completeVideoBody})',{
 esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
 emphasis:parts=>parts[0]+'<mark>'+parts[1]+'</mark>'+parts[2],sourceLink:c=>'https://www.youtube.com/watch?v='+c.id
});
assert.equal(officialClips.length,30);
for(let i=0;i<officialClips.length;i++){
 const c=officialClips[i], view=completeVideoBody(c), lines=tedStudyLines(c);
 assert.equal(c.n,i+1);assert.match(c.id,/^[a-zA-Z0-9_-]{11}$/);
 assert.equal(c.en.length,3);assert.equal(c.ko.length,3);
 assert.ok(c.en[1]&&c.ko[1]);assert.ok(c.en.join('').length>8&&c.ko.join('').length>8);
 assert.match(c.en.join(''),/[.!?]["”]?$/u);
 if(!c.fullVideo){assert.ok(c.start>=0);assert.ok((c.end??c.pauseAt)>c.start);}
 assert.doesNotMatch(lines,/<details|<summary|\shidden\b/u);
 assert.ok(view.indexOf('clip-stage')<view.indexOf('clip-lines'));
 assert.match(lines,/<p lang="ko">.*<mark>.*<\/mark>.*<\/p>/su);
 if(c.studyRewrite){
  assert.match(lines,/영어 대사 · 영상의 CC에서 확인.*한글 장면 풀이/su);
  assert.doesNotMatch(lines,/<p lang="en">/u);
 } else {
  assert.match(lines,/영어 대사.*한글 직독직해/su);
  assert.match(lines,/<p lang="en">.*<mark>.*<\/mark>.*<\/p>/su);
 }
}
const demonstrate=officialClips[2];
assert.equal(demonstrate.word,'demonstrate');
assert.ok(!demonstrate.studyRewrite);
assert.equal(demonstrate.en.join(''),'Microsoft and Apple announced new machines that demonstrate where computer technology is headed.');
for(const card of officialClips.filter(c=>c.localMedia)){
 const caption=fs.readFileSync('dist'+card.localMedia+'.vtt','utf8');
 assert.equal(caption.trim().split('\n').at(-1),card.en.join(''),card.word+' exact CC');
 assert.ok(fs.statSync('dist'+card.localMedia+'.mp4').size>10000,card.word+' video');
}
assert.match(officialClips[7].en.join(''),/chief U\.S\. negotiator during the 1994 North Korean nuclear crisis\.$/);
console.log('PASS: all 30 Complete Day 1 cards use source speech or an explicit CC label; rewritten English never displays as dialogue.');
