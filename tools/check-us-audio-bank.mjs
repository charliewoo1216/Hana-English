import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('web/index.html','utf8');
const get=name=>JSON.parse(html.match(new RegExp('const '+name+'\\s*=\\s*(.+);'))[1]);
const ipa=get('completePronunciations'),variants=get('pronunciationVariants'),samples=get('samplePronunciations');
assert.equal(ipa.length,1200);
assert.equal(ipa[0][0],'sɪɡˈnɪfɪkənt');
assert.equal(variants[144][0][1],'maɪˈnut'); assert.equal(variants[144][1][1],'ˈmɪnɪt');
assert.equal(ipa[438][0],'kənˈsoʊl'); assert.equal(ipa[1124][0],'kəmˈprɛs');
const keys=[...ipa.keys()].map(n=>String(n+1)).concat(Object.keys(samples),Object.keys(variants).map(n=>n+'-alt'));
const dir='web/audio/us-v2';
assert.deepEqual(fs.readdirSync(dir).sort(),keys.map(k=>k+'.mp3').sort());
for(const key of keys){
 const bytes=fs.readFileSync(dir+'/'+key+'.mp3');
 assert(bytes.length>1300 && bytes.subarray(0,3).toString()==='ID3',key);
 let pos=10;
 for(let i=6;i<10;i++)pos+=bytes[i]<<(7*(9-i));
 assert(bytes[pos]===255 && (bytes[pos+1]&224)===224,key+' lacks MPEG frames');
}
console.log('PASS: '+keys.length+' synced American playback assets, default IPA, labeled heteronyms, and MPEG frames');
