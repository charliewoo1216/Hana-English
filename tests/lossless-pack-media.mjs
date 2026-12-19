import {strict as a} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import app from '../dist/server/index.js';
const base='https://hana-picture-words.reassuringcourt16.chatgpt.site';
const env={BUCKET:{},ASSETS:{async fetch(r){
 const u=new URL(r.url);const f='dist/client'+u.pathname;
 return existsSync(f)?new Response(readFileSync(f)):new Response(null,{status:404});
}}};
const request=(p,o)=>app.fetch(new Request(base+p,o),env);
for(const path of ['/audio/examples/basic-423.mp3','/audio/slow-065/basic/423.mp3','/audio/examples/complete-76.mp3','/audio/basic/105.mp3','/audio/middle/57.mp3','/audio/complete/101.mp3']){
 const data=readFileSync('web'+path);
 const r=await request(path+'?voice=test');
 a.equal(r.status,200,path);
 a.equal(r.headers.get('content-type'),'audio/mpeg');
 a.deepEqual(Buffer.from(await r.arrayBuffer()),data,path);
 const h=await request(path,{method:'HEAD'});
 a.equal(+h.headers.get('content-length'),data.length,path);
 const range=await request(path,{headers:{Range:'bytes=15-99'}});
 a.equal(range.status,206,path);
 a.deepEqual(Buffer.from(await range.arrayBuffer()),data.subarray(15,100),path);
}
a.equal((await request('/media-pack/addresses.bin')).status,404);
a.equal((await request('/audio/basic/invalid.mp3')).status,404);
a.equal((await request('/illustrations/basic-423.webp')).status,200);
console.log('PASS: packed audio is byte-identical with query strings and range; original illustrations unchanged.');

env.HANA_STUDENT_BASIC_VIDEO_HMAC='28'.repeat(32);
const secret=Buffer.from(env.HANA_STUDENT_BASIC_VIDEO_HMAC,'hex');
const sign=await crypto.subtle.importKey('raw',secret,{name:'HMAC',hash:'SHA-256'},false,['sign']);
for(const [kind,n,source] of [['word',1,'/audio/middle/1.mp3'],['word',1171,'/audio/middle/1171.mp3'],['slow',18,'/audio/slow-065/middle/18.mp3'],['slow',63,'/audio/slow-065/middle/63.mp3'],['example',63,'/audio/examples/middle-63.mp3']]){
 const url='/internal/student-middle/'+kind+'/'+n;
 const expiry=Math.floor(Date.now()/1000)+40;
 const signature=Buffer.from(await crypto.subtle.sign('HMAC',sign,new TextEncoder().encode('student-middle:'+kind+':'+n+':'+expiry))).toString('hex');
 a.equal((await request(url)).status,404);
 const headers={'X-Hana-Student-Media':expiry+'.'+signature};
 const r=await request(url,{headers});
 a.equal(r.status,200);
 a.equal(r.headers.get('Content-Type'),'audio/mpeg');
 const data=readFileSync('web'+source);
 a.deepEqual(Buffer.from(await r.arrayBuffer()),data);
 const part=await request(url,{headers:{...headers,Range:'bytes=100-199'}});
 a.equal(part.status,206);
 a.deepEqual(Buffer.from(await part.arrayBuffer()),data.subarray(100,200));
}
console.log('PASS: signed student relay loads exact slow and example audio from packed storage; unsigned and raw pack requests denied.');
