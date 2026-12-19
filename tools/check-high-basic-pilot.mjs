import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('web/index.html','utf8');
const js=fs.readFileSync('dist/complete-unit-quiz.js','utf8')+'\n'+fs.readFileSync('dist/high-basic/words.js','utf8')+'\n'+[...html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const c={URLSearchParams,location:{search:'?book=high-basic&day=1&word=10'},localStorage:{getItem(){return null}},Option:class{constructor(n,v){this.value=v;this.text=n}},Audio:class{dataset={};pause(){}},window:null};
const nodes=new Map();
const el=()=>({focus(){},textContent:'',value:'',innerHTML:'',dataset:{},querySelector(){return el()},querySelectorAll(){return []},append(){},addEventListener(){},setAttribute(){},replaceChildren(){},insertAdjacentHTML(_,x){this.innerHTML=x+this.innerHTML;}});
const id=k=>{if(!nodes.has(k))nodes.set(k,el());return nodes.get(k);};c.document={getElementById:id,addEventListener(){},body:el()};c.window=c;c.addEventListener=()=>{};vm.createContext(c);
const run=x=>vm.runInContext(x,c);run(js);
assert.equal(run('book'),'high-basic');assert.equal(run('items.length'),40);assert.equal(run('list[idx].w'),'share');
assert.match(run('card.innerHTML'),/data-word-media="open-voa"/);
assert.match(run('card.innerHTML'),/basic-card-accent[\s\S]*외웠어요[\s\S]*다시 볼래요/);
assert.match(run("wordMedia='open-voa';draw();card.innerHTML"),/영한 대사 확인[\s\S]*VOA Learning English/);
assert.equal(run("wordMedia='art';chooseDeck('1',true);goto(1);deck"),'1');
assert.equal(run("mode='quiz';draw();(card.innerHTML.match(/data-choice-number=/g)||[]).length"),4);
assert.equal(run("phonetics(basicItems[590]).includes('ɪnˈdʒɔɪ')&&phonetics(middleItems[60]).includes('ɪ')"),true);
for(let i=1;i<=40;i++){
 for(const file of [`web/audio/high-basic/${i}.mp3`,`web/audio/slow-065/high-basic/${i}.mp3`,`web/audio/examples/high-basic-${i}.mp3`])assert.ok(fs.statSync(file).size>1000,file);
}
for(const [book,n] of [['basic',591],['middle',61]]) {
 assert.match(run(`wordAudioURL({w:'enjoy',${book}:true,n:${n},audio:'audio/${book}/${n}.mp3'},false).src`),/rev=enjoy-ih-1/);
 assert.match(run(`wordAudioURL({w:'enjoy',${book}:true,n:${n},audio:'audio/${book}/${n}.mp3'},true).src`),/slow-065.*rev=enjoy-ih-1/);
}
console.log('PASS: integrated day 1, quiz & shared controls, two source cards, 120 audio assets, both enjoy routes');

assert.equal(run("mode='study';wordMedia='art';chooseBook('complete','1');completeItems.every((w,i)=>{items=completeItems;list=completeItems;idx=i;draw();const a=card.innerHTML;return a.includes('complete-study-head') && a.indexOf('class=\"complete-meaning\"') > a.indexOf('class=\"word-title\"') && (!a.includes('class=\"usage\"') || a.indexOf('class=\"complete-meaning\"') < a.indexOf('class=\"usage\"'))&&a.includes('complete-verb-forms')===Boolean(completeVerbForms[w.n]);})"),true);
for(const id of ['middle','basic','high-basic']) assert.equal(run(`chooseBook('${id}','1');card.innerHTML.includes('complete-study-head')`),false);
assert.match(html,/\.complete-study-head strong\.complete-meaning\{display:block;color:#354d70[^}]+word-break:keep-all;overflow-wrap:normal/);
for(const [n,vals] of [[3,['demonstrate','demonstrated','demonstrated']],[4,['mislead','misled','misled']],[1,null],[16,['anchor','anchored','anchored']],[169,['withstand','withstood','withstood']],[1034,null],[989,['break','broke','broken']]]) {
 const main=run(`chooseBook('complete','1');completeStudyHead(completeItems[${n-1}])`);
 const tokens=[...main.matchAll(/<span lang="en">([^<]+)<\/span>/g)].map(x=>x[1]);
 assert.deepEqual(tokens,vals??[]);
}
assert.equal(run("chooseBook('complete','1');mode='quiz';draw();card.innerHTML.includes('complete-study-head')"),false);
console.log('PASS: all 1,200 card glosses above examples; verb forms for verb entries only; examples, quiz, and other books unchanged');

assert.match(html,/<header>[^]*?HANA ENGLISH[^]*?id="mastered"[^]*?외운 단어[^]*?<\/header>/);
assert.doesNotMatch(html,/<span class="tag">그림 어휘<\/span>/);
assert.equal(run("by('mastered').textContent===by('mastered-bottom').textContent"),true);
assert.doesNotMatch(html,/그림을 보고 떠올려요\. 듣고 나서 따라 말해요\./);
assert.doesNotMatch(html,/영상 30개/);
assert.equal(run("chooseBook('complete','1');by('clips').hidden"),true);

assert.equal(run("mode='study';chooseBook('complete','1');by('unitFinish').hidden"),true);
assert.equal(run("chooseDeck('1',true);by('unitFinish').hidden"),false);
assert.equal(run("startUnitTest();currentUnitTest.questions.length"),30);
assert.equal(run("currentUnitTest.questions.every(q=>new Set(q.options).size===5&&q.options.filter(v=>v===q.answer).length===1)"),true);
assert.equal(run("currentUnitTest.questions.filter(q=>q.word==='significant').length"),1);
assert.equal(run("currentUnitTest.answers=currentUnitTest.questions.map((q,i)=>i===0?q.options.find(x=>x!==q.answer):q.answer);currentUnitTest.done=true;drawUnitTest();unitPanel.innerHTML.includes('29 / 30개 정답')"),true);
assert.equal(run("unitPanel.innerHTML.includes('틀린 단어')&&unitPanel.innerHTML.includes('97점')"),true);
assert.equal(run("exitUnitTest();unitPanel.hidden&&idx===29&&!by('studyShell').hidden"),true);
assert.equal(run("chooseBook('basic','1');chooseDeck('1',true);by('unitFinish').hidden"),true);
console.log('PASS: COMPLETE Day 1 unit test, all 30 words, five unique choices, one answer, results, and return to the last card.');

assert.equal(run("chooseBook('complete','1');mode='quiz';completeItems.slice(0,30).every(w=>{let a=choices(w);return a.length===(w.n===1?6:5)&&new Set(a.map(x=>x.m)).size===a.length&&a.filter(x=>x.id===w.id).length===1&&a.find(x=>x.id===w.id).m===quizAnswer(w)})"),true);
assert.equal(run("chooseBook('complete','1');mode='quiz';idx=0;picked=completeItems[0].id;draw();(card.innerHTML.match(/class=\"good\"/g)||[]).length"),1);
assert.equal(run("picked=null;draw();card.innerHTML.includes('data-choice-number=\"6\"')&&choices(completeItems[0]).at(-1).m==='극적인'"),true);
console.log('PASS: only significant has an additional sixth card-quiz choice.');

for (const lesson of [2,3]) {
 assert.equal(run(`mode='study';chooseBook('complete','${lesson}');chooseDeck('${lesson}',true);by('unitFinish').hidden`),false);
 assert.equal(run("startUnitTest();currentUnitTest.questions.length===30&&currentUnitTest.questions.every(q=>q.options.length===5&&new Set(q.options).size===5)"),true);
 assert.equal(run("exitUnitTest();mode='quiz';list.every(w=>choices(w).length===5&&choices(w).filter(x=>x.id===w.id).length===1)"),true);
}
assert.equal(run("mode='study';chooseBook('complete','4');chooseDeck('4',true);by('unitFinish').hidden"),true);
console.log('PASS: COMPLETE Units 2 and 3, 30 questions in each format; no unfinished unit test exposed.');
