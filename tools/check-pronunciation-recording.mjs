import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync('web/index.html','utf8'), code=src.match(/const completePronunciations=(.*);/)[1];
assert.equal(JSON.parse(code).length,1200);
assert.deepEqual(JSON.parse(code)[0],['sɪɡˈnɪfɪkənt']);
let requested=0, cleared=0, played=0, stopped=0;
const node=()=>({dataset:{},textContent:'',disabled:false});
const record=node(), replay=node(), message=node(), panel={querySelector(sel){return sel.includes('replay')?replay:sel.includes('record')?record:message}};
const ctx=vm.createContext({Blob,window:{addEventListener(){}},document:{addEventListener(){}},card:{querySelector(sel){return sel==='.pronunciation-practice'?panel:null;}},
navigator:{mediaDevices:{async getUserMedia(){requested++;return {getTracks(){return [{stop(){stopped++}}]}}}}},
URL:{createObjectURL(){return 'blob:test'},revokeObjectURL(){cleared++}},
Audio:class {pause(){} async play(){played++}},
MediaRecorder:class {state='inactive';mimeType='audio/webm';start(){this.state='recording'}stop(){this.state='inactive';queueMicrotask(()=>{this.ondataavailable?.({data:new Blob(['simulated'])});this.onstop?.()})}},
setTimeout(){return 1},clearTimeout(){},stop(){},draw(){}});
vm.runInContext(fs.readFileSync('tools/local-pronunciation-recording.js','utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
run("syncPronunciation('complete-1')");
assert.equal(requested,0);assert.equal(replay.disabled,true);
await run("togglePronunciation('complete-1')");
assert.match(record.textContent,/녹음 끝내기/);
run("finishPronunciation()"); await Promise.resolve();
assert.equal(replay.disabled,false);assert.ok(stopped>0);
run("playPronunciation()");assert.equal(played,1);
run("syncPronunciation('complete-2')");assert.equal(cleared,1);assert.equal(replay.disabled,true);
const next=run("togglePronunciation('complete-2')");run("syncPronunciation('complete-3')");await next;
assert.equal(replay.disabled,true);assert.match(record.textContent,/내 발음 녹음/);
ctx.navigator.mediaDevices.getUserMedia=async()=>{throw Object.assign(new Error(),{name:'NotAllowedError'})};
await run("togglePronunciation('complete-3')");
assert.match(message.textContent,/마이크 권한/);
console.log('PASS: 1200 IPA, microphone starts only on click, record, stop, local replay, navigation cleanup and permission recovery');
