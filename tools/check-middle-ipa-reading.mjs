import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync('web/index.html','utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
const nodes=new Map();
const frames=[];
const el=()=>({textContent:'',value:'',innerHTML:'',dataset:{},className:'',querySelector(sel){if(sel==='.clip-stage')return this.innerHTML.includes('clip-stage')?(this.stage??=el()):null;return null},querySelectorAll(){return []},append(){},addEventListener(){},setAttribute(){},replaceChildren(...children){if(children[0]?.tag==='iframe')frames.push(children[0]);},after(){},insertAdjacentHTML(pos,h){this.innerHTML=h+this.innerHTML}});
const id=k=>{if(!nodes.has(k))nodes.set(k,el());return nodes.get(k)};
const context={URLSearchParams,location:{search:'?book=basic&day=1&word=2&view=art',origin:'https://test.invalid'},window:null,document:{getElementById:id,addEventListener(){},body:el(),head:el(),createElement(tag){return {...el(),tag}}},localStorage:{getItem(){return null}},Audio:class{dataset={};pause(){}},Option:class{},addEventListener(){},setTimeout(){return 1;},clearTimeout(){}};
context.window=context;
const test=vm.runInNewContext(js+`;({
 sizes:[basicUSIPA.length,middleItems.length],
 missing:[...basicUSIPA,...middleItems.map(w=>w.ipa)].flatMap(x=>ipaReadingUnits(x).filter(y=>!ipaReading[y])),
 boy:phonetics(basicItems[1]),
 girl:phonetics(basicItems[2]),
 wise:phonetics(middleItems[0]),
 high:phonetics(completeItems[0]),
 book, word:list[idx].w
})`,context);
assert.deepEqual(Array.from(test.sizes),[800,1200]);
assert.equal(test.missing.length,0,Array.from(new Set(test.missing)).join(','));
assert.equal(test.book,'basic');
assert.equal(test.word,'boy');
assert.match(test.boy,/<details class="ipa-help"><summary/);
assert.match(test.boy,/보기 \/bɔɪ\//);
assert.match(test.boy,/<b>b<\/b>.*ㅂ/);
assert.match(test.girl,/보기 \/ɡɝl\//);
assert.match(test.wise,/data-act="ipa-help"/);
assert.match(test.wise,/ipa-match-token/);
assert.match(test.boy,/basic-ipa-caption">발음기호 보기/);
assert.match(test.boy,/basic-ipa-arrow" aria-hidden="true">▼/);
assert.doesNotMatch(test.wise,/basic-ipa-caption|basic-ipa-arrow/);
assert.doesNotMatch(html,/basic-age-card \.word-title\{/);
assert.match(html,/container:basic-word-card \/ inline-size/);
assert.match(html,/grid-template-columns:minmax\(0,1fr\) auto minmax\(0,1fr\)/);
assert.doesNotMatch(test.high,/data-act="ipa-help"|<details/);
const age=vm.runInNewContext("chooseDeck('1');idx=6;draw();card.innerHTML",context);
assert.match(age,/class="answer basic-card-accent basic-layout-short basic-age-card"/);
assert.doesNotMatch(vm.runInNewContext("idx=7;draw();card.innerHTML",context),/basic-age-card/);
assert.match(age,/<details class="ipa-help"><summary/);
assert.match(age,/에이/);
assert.doesNotMatch(age,/basic-tone-|basic-ipa-button|match-word-/);
const basicStyled=vm.runInNewContext("Array.from({length:40},(_,d)=>{chooseDeck(String(d+1));return Array.from({length:20},(_,i)=>{idx=i;draw();return /basic-card-accent basic-layout-(short|medium|long)/.test(card.innerHTML)})}).flat()",context);
assert.equal(basicStyled.filter(Boolean).length,800);
assert.doesNotMatch(vm.runInNewContext("mode='quiz';draw();card.innerHTML",context),/basic-card-accent/);
vm.runInNewContext("mode='study'",context);
assert.doesNotMatch(vm.runInNewContext("chooseBook('middle','1');draw();card.innerHTML",context),/basic-card-accent/);
console.log('PASS: All 800 Basic study cards centered; pronunciation controls and other books unchanged.');
