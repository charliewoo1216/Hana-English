import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('web/index.html','utf8');
const clips=JSON.parse(html.match(/^const middleYoutubeClips=(\{.*\});?$/m)[1]);
const src=html.slice(html.indexOf('function middleDialogueRange('),html.indexOf('const middleSingleArt='));
const sourceLink=html.match(/^function sourceLink\(c\).*$/m)[0];
const render=vm.runInNewContext(src+sourceLink+'; officialMiddleClip',{wordTitle:()=>'',tedMeaning:()=>'',clipTime:String,esc:String,emphasis:String,recordControls:()=>'',tedContextSenses:()=>''});
const sofia=Object.entries(clips).find(([,c])=>c.start===29699);
assert.ok(sofia,'pictured Sofia clip');
for(const [n,c] of Object.entries(clips)){
 const out=render({n:Number(n)},c);
 const links=[...out.matchAll(/<a href="([^"]+)"[^>]*>(.*?)<\/a>/g)];
 assert.equal(links.length,1);
 assert.equal(links[0][2],'유튜브에서 원본 보기');
 const u=new URL(links[0][1]);assert.equal(u.hostname,'www.youtube.com');
 assert.equal(u.searchParams.get('v'),c.id);
 assert.equal(u.searchParams.get('t'),(c.scriptCue??c.start)+'s');
 assert.ok(out.includes(c.source));assert.match(out,/data-official-middle/);
}
console.log('Verified all '+Object.keys(clips).length+' video cards, including the pictured Sofia clip #'+sofia[0]+'.');
let studyExpressions=0;
for(const [n,c] of Object.entries(clips)){
 const out=render({n:Number(n)},c);
 for(const field of ['line','koLine','before','following','officialEn','verifiedKo','sceneSentence'])assert.ok(!Object.hasOwn(c,field),n+': no script in served data');
 assert.doesNotMatch(out,/공식 영상 대본 발췌|clip-transcript/);
 assert.equal([...out.matchAll(/class="clip-lines"/g)].length,1);
 if(c.expression)studyExpressions++;
}
assert.equal(clips[40].expression.en.join(''),'You are lovely!');
assert.equal(clips[40].expression.ko.join(''),'정말 사랑스럽구나!');
assert.equal(clips[34].expression.en.join(''),'ugly sea monster');
assert.equal(clips[34].expression.ko.join(''),'못생긴 바다 괴물');
assert.equal(clips[3].title,'Proud Corazón · 코코');
assert.equal(clips[3].songTitle.en.join(''),'Proud Corazón');
assert.match(render({n:3},clips[3]),/aria-label="곡 제목"/);
for(const n of [3,14,15,17,20])assert.ok(!clips[n].expression,'No lyric excerpt shown for '+n);
for(const [n,c] of Object.entries(clips).filter(([n])=>Number(n)<=30)){
 const out=render({n:Number(n)},c);
 assert.match(out,/word-video-card--day1/);
 assert.doesNotMatch(out,/word-video-card--wide|data-middle-dialogue|앞뒤 대화 듣기/);
 assert.ok(out.indexOf('clip-stage')<out.indexOf('clip-lines'));
 assert.match(out,/<strong>어떤 상황\?<\/strong>/);
 assert.ok(c.context.trim());
}
assert.equal(Object.keys(clips).filter(n=>Number(n)<=30).length,17);
assert.equal(clips[9].start,19521);
assert.match(html,/renderPlayer\(original,card,dialogue,longer,w.n<=30\)/);
console.log('Verified ' + studyExpressions + ' short bilingual expressions; remaining cards use a single headword and Korean gloss.');
