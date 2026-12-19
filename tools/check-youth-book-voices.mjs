import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('web/index.html','utf8');
const s=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const nodes=new Map();
const el=()=>({textContent:'',value:'',innerHTML:'',querySelector(sel){return (sel==='[data-official-middle]'||sel==='[data-ted-caption-play]')?{onclick:null}:null},querySelectorAll(){return []},append(){},addEventListener(){},setAttribute(){},replaceChildren(){},insertAdjacentHTML(pos,h){this.innerHTML=h+this.innerHTML}});
const id=k=>{if(!nodes.has(k))nodes.set(k,el());return nodes.get(k);};
const context={URLSearchParams,location:{search:'?book=basic&day=1&word=1&view=art'},window:null,document:{getElementById:id,addEventListener(){},body:el()},localStorage:{getItem(key){return key==='hana-youth-voice'?'boy':null}},Audio:class{dataset={};pause(){}},Option:class{},addEventListener(){}};
context.window=context;


const checks=vm.runInNewContext(s+`[
 wordAudioURL(basicItems[1],false).served,
 wordAudioURL(basicItems[1],true).served,
 wordAudioURL(middleItems[0],true).served,
 wordAudioURL(completeItems[0],false).served,
 wordAudioURL({...completeItems[53],audio:'audio/us-v2/54-alt.mp3'},false).served,
 wordAudioURL(completeItems[1199],true).served,
 wordAudioURL({...completeItems[0],audio:'audio/examples/complete-1.mp3'},false).served,
 wordAudioURL(samples[0],false).served,
 wordAudioURL(samples[0],true).served
]`,context);
assert.deepEqual(Array.from(checks),[
 'audio/basic/2.mp3?voice=youth63',
 'audio/slow-065/basic/2.mp3?voice=youth63',
 'audio/slow-065/middle/1.mp3?voice=youth63',
 'audio/us-v2/1.mp3?voice=complete-adult-1',
 'audio/us-v2/54-alt.mp3?voice=complete-adult-1',
 'audio/slow-065/us-v2/1200.mp3?voice=complete-adult-1',
 'audio/examples/complete-1.mp3?voice=complete-adult-1',
 'audio/us-v2/apple.mp3?voice=girl67',
 'audio/slow-065/us-v2/apple.mp3?voice=girl67'
]);
const screen=vm.runInNewContext("draw();card.innerHTML",context);
assert.match(screen,/data-act="audio"/);
assert.match(screen,/data-act="slow"/);
assert.match(screen,/data-act="record"/);
assert.doesNotMatch(html,/pick-youth-voice|toggle-youth-voice|voice-dropdown|data-youth-voice|목소리 선택|young-boy/);
for(const [book,count] of [['basic',800],['middle',1200],['us-v2',1200]]){
 for(const speed of ['', 'slow-065/'])for(let n=1;n<=count;n++)assert.ok(fs.statSync('web/audio/'+speed+book+'/'+n+'.mp3').size>1000);
}
for(const w of vm.runInNewContext("samples.map(w=>w.w)",context)){
 for(const sp of ['', 'slow-065/'])assert.ok(fs.statSync('web/audio/'+sp+'us-v2/'+w+'.mp3').size>1000);
}
for(const [audio,data] of Object.entries(vm.runInNewContext("readyPronunciations",context))){
 assert.deepEqual(Buffer.from(data.split(',')[1],'base64'),fs.readFileSync('dist/'+audio),audio);
}
console.log('PASS: Complete adult and unchanged girl voices for other books, both speeds, alternate pronunciations, and recording.');
