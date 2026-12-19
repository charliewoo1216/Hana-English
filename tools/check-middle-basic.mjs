import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('web/index.html','utf8');
const s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const nodes=new Map();
const el=()=>({textContent:'',value:'',innerHTML:'',querySelector(sel){return (sel==='[data-official-middle]'||sel==='[data-ted-caption-play]')?{onclick:null}:null},querySelectorAll(){return []},append(){},addEventListener(){},setAttribute(){},replaceChildren(){},insertAdjacentHTML(pos,h){this.innerHTML=h+this.innerHTML}});
const id=k=>{if(!nodes.has(k))nodes.set(k,el());return nodes.get(k);};
const context={URLSearchParams,location:{search:'?book=basic&day=1&word=1&view=art'},window:null,document:{getElementById:id,addEventListener(){},body:el()},localStorage:{getItem(){return null}},Audio:class{dataset={};pause(){}},Option:class{},addEventListener(){}};
context.window=context;

const result=vm.runInNewContext(s+';({entries:basicItems.length,topicCount:basicTitles.length,book,screen:card.innerHTML,wordCount:list.length,word:list[idx].w,url:wordAudioURL(list[idx],true).key})',context);
assert.equal(result.entries,800);assert.equal(result.topicCount,40);
assert.equal(result.book,'basic');assert.equal(result.wordCount,20);assert.equal(result.word,'name');
assert.equal(result.url,'audio/slow-065/basic/1.mp3?voice=youth63');
assert.match(result.screen,/illustrations\/basic-1.webp/);
assert.match(result.screen,/Seojun pointed to the/);
assert.match(result.screen,/study-target.*name/);
assert.doesNotMatch(result.screen,/iframe|공식 영상|data-word-media|TED/);
const tail=vm.runInNewContext("chooseDeck('40',true);({id:list[idx].id,w:list[idx].w,html:card.innerHTML,clip:by('clips').hidden})",context);
assert.equal(tail.id,'basic-800');assert.equal(tail.w,'around the world');assert.equal(tail.clip,true);
assert.doesNotMatch(tail.html,/iframe|youtube|data-word-media/);
const quiz=vm.runInNewContext("mode='quiz';chooseDeck('1');card.innerHTML",context);
assert.equal((quiz.match(/data-choice-number=/g)||[]).length,4);
for(let n=1;n<=800;n++) for(const folder of ['audio/basic','audio/slow-065/basic'])assert.ok(fs.statSync('dist/'+folder+'/'+n+'.mp3').size>1000);
const testedArtCount=Number(/if\(w\.n<=(\d+)\)return '<div class="art middle-single-art basic-study-art"/.exec(html)?.[1]);
assert.ok(testedArtCount>=20&&testedArtCount%20===0);
const art=vm.runInNewContext("basicItems.map(x=>({id:x.id,html:art(x),example:studyExample(x)}))",context);
for(let n=1;n<=testedArtCount;n++){
 const b=fs.readFileSync('web/illustrations/basic-'+n+'.webp');
 assert.ok(b.length>1000);assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.match(art[n-1].html,new RegExp('/basic-'+n+'\\.webp'));
 assert.match(art[n-1].example,/lang="en".*data-act="example".*lang="ko"/);
}
if(testedArtCount<800){
 assert.match(art[testedArtCount].html,/삽화 준비 중/);
 assert.doesNotMatch(art[testedArtCount].html,/img/);
}

console.log('PASS: 40 days, 800 entries, 1600 audio files, '+testedArtCount+' matched artworks and example players, four quiz options, no embedded video.');
