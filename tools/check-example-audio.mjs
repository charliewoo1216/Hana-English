import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const examples=JSON.parse(execFileSync(process.execPath,['tools/read-study-examples.mjs']));
const manifest=JSON.parse(fs.readFileSync('web/audio/examples/texts.json'));
const html=fs.readFileSync('web/index.html','utf8');
const known=JSON.parse(/const availableExampleAudio=new Set\(([^;]+)\);/.exec(html)[1]);
assert.deepEqual(known,examples.map(w=>w.id));
assert.deepEqual(Object.keys(manifest),known);
for(const item of examples){
 const canonical=item.example.replace(/[’‘]/g,"'").replace(/\s*\/\s*/g,' ').replace(/\s+/g,' ').trim();
 assert.equal(manifest[item.id],canonical);
 assert.ok(fs.statSync('web/audio/examples/'+item.id+'.mp3').size>3300,item.id);
}
assert.match(html,/data-act="example"/);
assert.match(html,/case 'example':/);
console.log('PASS: '+examples.length+' displayed English examples with matched speech text and audio assets.');
