import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import worker from '../worker/index.js';
const origin='https://wordlab.test';
const reader='https://hana-wordlab-r2-reader.ubcyohan.workers.dev';
const root=process.argv[2]||'../middle-audio-1215';
const manifest=JSON.parse(readFileSync(root+'/middle-day37-40-manifest.json'));
const bytes=readFileSync(root+'/middle-examples-1081-1200-v1.bin');
const u8=new TextEncoder();
const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
const env={HANA_R2_SAMPLE_SIGNING_KEY:Buffer.from(await crypto.subtle.exportKey('pkcs8',keys.privateKey)).toString('base64')};
const media=new Map();
let offset=0;
for(const [i,x] of manifest.entries()){
 assert.equal(x.n,1081+i);
 const data=bytes.subarray(offset,offset+x.bytes);
 assert.equal(createHash('sha256').update(data).digest('hex'),x.sha256);
 offset+=x.bytes;media.set('/middle/'+x.n+'.mp3',data);
}
assert.equal(media.size,120);assert.equal(offset,bytes.length);
let scenario='normal',count=0;
globalThis.fetch=async(url,init)=>{
 count++;
 assert.equal(new URL(url).origin,reader);assert.equal(init.redirect,'manual');
 const h=new Headers(init.headers);
 assert.deepEqual(Array.from(h.keys()).sort(),h.has('range')?['range','x-hana-sample']:['x-hana-sample']);
 const p=new URL(url).pathname;
 const m=/^(\d{10})\.([a-f0-9]{128})$/u.exec(h.get('x-hana-sample'));
 const now=Math.floor(Date.now()/1000);
 assert.ok(+m[1]>now&&+m[1]<=now+40);
 const signed=[init.method,p,h.get('range')||'',m[1]].join('\n');
 assert.ok(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},keys.publicKey,Buffer.from(m[2],'hex'),u8.encode(signed)));
 if(scenario==='redirect')return new Response(null,{status:302,headers:{location:'https://invalid.test'}});
 if(p==='/sample/421.mp4')return new Response('v',{headers:{'content-type':'video/mp4'}});
 const body=media.get(p);
 assert.ok(body);
 const r=h.get('range');
 const start=r?.startsWith('bytes=-')?Math.max(0,body.length-Number(r.slice(7))):r?Number(r.slice(6).split('-')[0]):0;
 const end=r&&!r.startsWith('bytes=-')&&r.slice(6).split('-')[1]?Math.min(body.length-1,Number(r.slice(6).split('-')[1])):body.length-1;
 return new Response(init.method==='HEAD'?null:body.subarray(start,end+1),{status:r?206:200,headers:{
  'content-type':scenario==='badType'?'text/html':'audio/mpeg',
  'content-length':scenario==='badLength'?'999999':String(end-start+1),
  ...(r?{'content-range':scenario==='badRange'?'bytes 0-1/123':'bytes '+start+'-'+end+'/'+body.length}:{}),
  'set-cookie':'should=be-stripped','access-control-allow-origin':'*'
 }});
};
const req=(p,method='GET',headers={'oai-authenticated-user-id':'fake-qa-user'})=>worker.fetch(new Request(origin+p,{method,headers}),env);
const path=n=>'/audio/examples/middle-'+n+'.mp3';
assert.equal((await req(path(1081),'GET',{})).status,401);
assert.equal((await req(path(1081),'GET',{'oai-authenticated-user-id':'fake','origin':'https://another.test'})).status,404);
assert.equal((await req(path(1081),'POST')).status,405);
assert.equal((await req(path(1080))).status,503); // unchanged previous native handler (mock has no bucket)
assert.equal((await req(path(1201))).status,503); // unchanged missing static binding (mock)
for(const Range of ['bytes=0-1,3-4','bytes=-0','bytes=999999-','garbage']){
 assert.equal((await req(path(1081),'GET',{'oai-authenticated-user-id':'fake',Range})).status,416);
}
assert.equal(count,0);
for(const n of [1081,1110,1111,1140,1141,1170,1171,1200]){
 const h=await req(path(n),'HEAD');
 const data=media.get('/middle/'+n+'.mp3');
 assert.equal(h.status,200);assert.equal(h.headers.get('content-length'),String(data.length));
 assert.equal(h.headers.get('cache-control'),'private, no-store');
 assert.equal(h.headers.get('set-cookie'),null);assert.equal(h.headers.get('access-control-allow-origin'),null);
 assert.equal(h.body,null);
 const full=await req(path(n));assert.equal(full.status,200);assert.deepEqual(Buffer.from(await full.arrayBuffer()),data);
 for (const [Range,expected] of [['bytes=0-63',data.subarray(0,64)],['bytes=-64',data.subarray(-64)],['bytes=64-',data.subarray(64)]]){
  const r=await req(path(n),'GET',{'oai-authenticated-user-id':'fake',Range});
  assert.equal(r.status,206);assert.deepEqual(Buffer.from(await r.arrayBuffer()),expected);
 }
}
for(const s of ['redirect','badType','badLength','badRange']){
 scenario=s;
 const r=await req(path(1081),'GET',{'oai-authenticated-user-id':'fake',Range:'bytes=0-5'});
 assert.equal(r.status,502);
}
scenario='normal';
assert.equal((await req('/internal/r2-card-test/421.mp4')).status,200);
const html=readFileSync('web/index.html','utf8');
const control=html.match(/^for\(let n=1081;n<=1200;n\+\+\)availableExampleAudio\.add\('middle-'\+n\);$/mu);
assert.ok(control);
const local=new Set(['middle-1080','middle-1']);
new Function('availableExampleAudio',control[0])(local);
assert.equal(local.size,122);assert.ok(!local.has('middle-1201'));
console.log('Verified 120 object slices, 8 boundary examples with full/subrange reads and signed HEAD, auth+origin+methods, fail-closed and preserved sample.');
