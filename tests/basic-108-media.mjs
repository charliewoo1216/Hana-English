import {strict as a} from 'node:assert';
import {readFileSync} from 'node:fs';
import app from '../worker/index.js';
const base='https://hana-picture-words.reassuringcourt16.chatgpt.site';
const headers={'oai-authenticated-user-id':'test-user'};
let calls=0,fallback=0;
const env={BUCKET:{async head(k){fallback++;return {size:4,httpEtag:'"old"'};},async get(){return {body:Uint8Array.from([1,2,3,4])};}},ASSETS:{async fetch(r){calls++;const n=new URL(r.url).pathname;return new Response(readFileSync('web'+n));}}};
const req=(u,o)=>app.fetch(new Request(base+u,o),env);
a.equal((await req('/learning/basic/421.mp4')).status,401);
a.equal((await req('/approved-basic-updates/421.mp4',{headers})).status,404);
a.equal(calls,0);
for(let n=421;n<=480;n++){
 const u='/learning/basic/'+n+'.mp4',buf=readFileSync('web/approved-basic-updates/'+n+'.mp4');
 const r=await req(u,{headers});a.equal(r.status,200);a.deepEqual(Buffer.from(await r.arrayBuffer()),buf);
}
a.equal(fallback,0);
const range=await req('/learning/basic/421.mp4',{headers:{...headers,Range:'bytes=0-199'}});
a.equal(range.status,206);a.equal((await range.arrayBuffer()).byteLength,200);
a.equal((await req('/learning/basic/441.mp4',{method:'HEAD',headers})).headers.get('content-length'),String(readFileSync('web/approved-basic-updates/441.mp4').length));
a.equal((await req('/learning/basic/420.mp4',{headers})).headers.get('content-length'),'4');
a.equal((await req('/learning/basic/481.mp4',{headers})).headers.get('content-length'),'4');
a.match(readFileSync('web/index.html','utf8'),/"en":\["anything ","foolish",""\],"ko":\["","어리석은"," 짓"\]/);
console.log('PASS: all 60 exact, sign-in, private-path denial, range, boundaries, no R2 write and foolish emphasis');
