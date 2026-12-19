const protection={'cache-control':'private, no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer','cross-origin-resource-policy':'same-origin'};
const response=(body,status=200,headers={})=>new Response(body,{status,headers:{...protection,...headers}});
function parseRange(value,size){const m=/^bytes=(\d*)-(\d*)$/.exec(value);if(!m||(!m[1]&&!m[2]))return null;const a=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));const b=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;return Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&a>=0&&a<=b&&b<size?{a,b}:null;}
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname==='/internal/r2-card-test/421.mp4')return externalSample(request,env);
 if(u.pathname.startsWith('/approved-basic-updates/'))return response('Not found',404);
 if(u.pathname.startsWith('/media-pack/'))return response('Not found',404);
 const middleExample=/^\/audio\/examples\/middle-([1-9]\d{3})\.mp3$/u.exec(u.pathname);
 if(middleExample&&+middleExample[1]>=1081&&+middleExample[1]<=1200)return externalMiddleExample(request,env,+middleExample[1]);
 if((u.pathname==='/'||u.pathname==='/index.html'||u.pathname==='/index')&&(request.method==='GET'||request.method==='HEAD')){
  if(!env?.ASSETS)return response('Asset binding unavailable',503);
  const binary=new URL('/wordlab-shell.bin',u);
  const asset=await env.ASSETS.fetch(new Request(binary,{method:request.method}));
  if(!asset.ok)return response('Word Lab page unavailable',503);
  const headers={'content-type':'text/html; charset=utf-8'};
  if(request.method==='HEAD')return response(null,200,headers);
  if(!asset.body)return response('Word Lab page unavailable',503);
  return response(asset.body.pipeThrough(new DecompressionStream('gzip')),200,headers);
 }
 if(u.pathname==='/learning/basic/availability.json'){
  if(!request.headers.get('oai-authenticated-user-id'))return response('Sign-in required',401);
  if(request.method!=='GET')return response('Method not allowed',405);
  const day=Number(u.searchParams.get('day'));
  if(!Number.isInteger(day)||day<2||day>40)return response('Not found',404);
  if(day>=25&&env?.HANA_APPROVED_BASIC_SOURCE_CREDENTIAL&&/^[a-f0-9]{64}$/.test(env.HANA_APPROVED_BASIC_RELAY_KEY??''))return response(JSON.stringify({day,ready:true}),200,{'content-type':'application/json'});
  const found=!!env?.BUCKET&&await Promise.all(Array.from({length:20},(_,i)=>env.BUCKET.head(learningMediaPrefix+String((day-1)*20+i+1).padStart(3,'0')+'.mp4')));
  return response(JSON.stringify({day,ready:!!found&&found.every(x=>x&&x.customMetadata?.sha256?.length===64)}),200,{'content-type':'application/json'});
 }
 const studentMiddle=await studentMiddleRelay(request,env,u);if(studentMiddle)return studentMiddle;
 const student=await studentBasicRelay(request,env,u);if(student)return student;
 const learning=await basicLearningMedia(request,env,u);if(learning)return learning;
 const middle=await middleCourseMedia(request,env,u);if(middle)return middle;
 const packed=await packedMedia(request,env,u);if(packed)return packed;
 return env?.ASSETS?env.ASSETS.fetch(request):response('Asset binding unavailable',503);
}};
let losslessMediaIndex;
async function packedMedia(request,env,u){
 if(!env?.ASSETS||!['GET','HEAD'].includes(request.method))return null;
 if(!/^\/audio\/(?:examples|slow-065|basic|middle|complete)\/[^?#]+\.mp3$/u.test(u.pathname))return null;
 const assetGet=path=>env.ASSETS.fetch(new Request(new URL(path,u)));
 if(!losslessMediaIndex){
  const res=await assetGet('/media-pack/addresses.bin');
  if(!res.ok||!res.body)return null;
  losslessMediaIndex=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json();
 }
 const [sets,files]=losslessMediaIndex;
 const ref=files[u.pathname];if(!ref)return null;
 const [id,offset,size]=ref;
 const range=request.headers.get('range'),chunk=range?parseRange(range,size):null;
 const type='audio/mpeg';
 const headers={'content-type':type,'accept-ranges':'bytes','content-length':String(chunk?chunk.b-chunk.a+1:size)};
 if(range&&!chunk)return response(null,416,{...headers,'content-length':'0','content-range':'bytes */'+size});
 if(chunk)headers['content-range']='bytes '+chunk.a+'-'+chunk.b+'/'+size;
 if(request.method==='HEAD')return response(null,chunk?206:200,headers);
 const res=await assetGet('/media-pack/'+id+'.bin');
 if(!res.ok||!res.body)return response('Asset unavailable',503);
 const original=sets[id]?await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():await res.arrayBuffer();
 const start=offset+(chunk?chunk.a:0),end=offset+(chunk?chunk.b+1:size);
 if(original.byteLength<end)return response('Asset unavailable',503);
 return response(original.slice(start,end),chunk?206:200,headers);
}
async function externalSample(request,env){
 if(!request.headers.get('oai-authenticated-user-id'))return response('Sign-in required',401);
 if(!['GET','HEAD'].includes(request.method))return response('Method not allowed',405);
 if(request.headers.has('origin')&&request.headers.get('origin')!==new URL(request.url).origin)return response('Not found',404);
 const range=request.headers.get('Range')||'';
 if(range&&!/^bytes=(\d+-\d*|-\d+)$/u.test(range)||range.length>64)return response(null,416,{'content-range':'bytes */370097'});
 const pathname='/sample/421.mp4';
 const secret=env?.HANA_R2_SAMPLE_SIGNING_KEY;
 if(typeof secret!=='string'||!secret)return response('Sample connection unavailable',503);
 let stage='import';
 try{
  const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(secret),x=>x.charCodeAt(0)),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  stage='sign';
  const exp=String(Math.floor(Date.now()/1000)+40);
  const sig=mediaHex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode([request.method,pathname,range,exp].join('\n'))));
  stage='fetch';
  const orig=await fetch('https://hana-wordlab-r2-reader.ubcyohan.workers.dev'+pathname,{method:request.method,redirect:'manual',
   headers:{'X-Hana-Sample':exp+'.'+sig,...(range?{Range:range}:{})}});
  if(![200,206,416].includes(orig.status)){console.warn('r2 sample upstream status',orig.status);return response('Sample unavailable',502);}
  const out={};for(const n of ['content-type','accept-ranges','content-range','content-length']){const h=orig.headers.get(n);if(h)out[n]=h;}
  if(orig.status!==416&&out['content-type']!=='video/mp4'){console.warn('r2 sample upstream type mismatch');return response('Sample unavailable',502);}
  return response(request.method==='HEAD'?null:orig.body,orig.status,out);
 }catch(e){
  const info=String(e?.message||'').replace(/https?:\/\/[^\s]+/g,'[endpoint]').replace(/[A-Za-z0-9+/=_-]{32,}/g,'[redacted]').slice(0,160);
  console.warn('r2 sample transport failure',stage,e?.name||'Error',info);
  return response('Sample unavailable',502);
 }
}
const externalMiddleLengths=[16944,19426,17728,16944,15899,19034,19165,19034,20732,16944,15508,19034,17989,14854,18250,16422,15377,20340,13548,18120,17467,16814,18120,19295,16161,18381,21385,21124,15246,18381,17467,20863,20863,20079,19687,23605,18512,21124,22822,19556,15116,19556,19295,19426,18773,20079,19818,17336,14724,18512,20863,14724,21124,19818,20601,18642,17597,19687,16552,18512,22952,19818,21385,20471,17859,17075,20732,20471,27654,17205,22952,19295,15377,18642,20210,17597,22038,21385,16944,17467,22952,19948,20993,20340,19687,19556,21124,17989,17859,16291,19034,18512,21516,16552,17075,17205,22952,16161,18773,17467,23083,20079,19687,17989,17336,16814,16291,12895,18381,20079,19034,24520,15638,20210,22561,22299,23214,19687,22430,19426];
async function externalMiddleExample(request,env,n,studentRelay=false){
 if(!studentRelay&&!request.headers.get('oai-authenticated-user-id'))return response('Sign-in required',401);
 if(!['GET','HEAD'].includes(request.method))return response('Method not allowed',405);
 if(request.headers.has('origin')&&request.headers.get('origin')!==new URL(request.url).origin)return response('Not found',404);
 const size=externalMiddleLengths[n-1081];
 const range=request.headers.get('Range')||'';
 const span=range&&range.length<=64?parseRange(range,size):null;
 if(range&&!span)return response(null,416,{'content-range':'bytes */'+size,'accept-ranges':'bytes'});
 const pathname='/middle/'+n+'.mp3';
 const secret=env?.HANA_R2_SAMPLE_SIGNING_KEY;
 if(typeof secret!=='string'||!secret)return response('Example audio connection unavailable',503);
 let stage='import';
 try{
  const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(secret),x=>x.charCodeAt(0)),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  stage='sign';
  const exp=String(Math.floor(Date.now()/1000)+40);
  const sig=mediaHex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode([request.method,pathname,range,exp].join('\n'))));
  stage='fetch';
  const orig=await fetch('https://hana-wordlab-r2-reader.ubcyohan.workers.dev'+pathname,{method:request.method,redirect:'manual',
   headers:{'X-Hana-Sample':exp+'.'+sig,...(range?{Range:range}:{})}});
  const len=span?span.b-span.a+1:size;
  const expectedRange=span?'bytes '+span.a+'-'+span.b+'/'+size:null;
  if(orig.status!==(span?206:200)||orig.headers.get('content-type')!=='audio/mpeg'||
    orig.headers.get('content-length')!==String(len)||orig.headers.get('content-range')!==expectedRange||
    request.method==='GET'&&!orig.body){
   await orig.body?.cancel();
   console.warn('r2 middle example upstream response rejected',orig.status);
   return response('Example audio unavailable',502);
  }
  const headers={'content-type':'audio/mpeg','accept-ranges':'bytes','content-length':String(len),...(expectedRange?{'content-range':expectedRange}:{})};
  return response(request.method==='HEAD'?null:orig.body,orig.status,headers);
 }catch(e){
  console.warn('r2 middle example transport failure',stage,e?.name||'Error');
  return response('Example audio unavailable',502);
 }
}
const basicWordlabOrigin='https://hana-picture-words.reassuringcourt16.chatgpt.site';
const learningMediaPrefix='wordlab/learning/basic/v1/';
const basic108Sizes={"421":203713,"422":203766,"423":209380,"424":183352,"425":200707,"426":207353,"427":389511,"428":219856,"429":205598,"430":200268,"431":210623,"432":198127,"433":200707,"434":231436,"435":206863,"436":219689,"437":215037,"438":219877,"439":204788,"440":205984,"441":198780,"442":215730,"443":188974,"444":226272,"445":207183,"446":200135,"447":192090,"448":192861,"449":229317,"450":201635,"451":205367,"452":221116,"453":219085,"454":187341,"455":210831,"456":219059,"457":200348,"458":193287,"459":206973,"460":199281,"461":155232,"462":152308,"463":168154,"464":154076,"465":156240,"466":165328,"467":165748,"468":174292,"469":168404,"470":168613,"471":197066,"472":173844,"473":159381,"474":152457,"475":151832,"476":147373,"477":178918,"478":148056,"479":162899,"480":158710,"105":296843,"126":368315};
async function approvedBasicUpdate(request,env,u,id,size){
 if(!env.ASSETS)return null;
 const range=request.headers.get('range'),span=range?parseRange(range,size):null;
 const common={'content-type':'video/mp4','accept-ranges':'bytes','content-length':String(span?span.b-span.a+1:size),'cross-origin-resource-policy':'same-origin','vary':'Origin'};
 if(request.headers.get('origin')===basicWordlabOrigin){
  common['cross-origin-resource-policy']='cross-origin';
  common['access-control-allow-origin']=basicWordlabOrigin;
  common['access-control-allow-credentials']='true';
  common['access-control-expose-headers']='Accept-Ranges, Content-Length, Content-Range';
 }
 if(range&&!span)return response(null,416,{...common,'content-range':'bytes */'+size,'content-length':'0'});
 const asset=await env.ASSETS.fetch(new Request(new URL('/approved-basic-updates/'+id+'.mp4',u)));
 if(!asset.ok||!asset.body)return null;
 const bytes=await asset.arrayBuffer();
 if(bytes.byteLength!==size)return null;
 if(span)common['content-range']='bytes '+span.a+'-'+span.b+'/'+size;
 return response(request.method==='HEAD'?null:span?bytes.slice(span.a,span.b+1):bytes,span?206:200,common);
}

function mediaHex(a){return Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('');}
async function studentBasicRelay(request,env,url){
 const m=/^[/]internal[/]student-basic[/]([0-9]{3})[.]mp4$/.exec(url.pathname);
 if(!m)return null;
 const id=m[1],n=+id,method=request.method,secret=env.HANA_STUDENT_BASIC_VIDEO_HMAC??'';
 if(n<1||n>420||!['GET','HEAD'].includes(method)||!/^[a-f0-9]{64}$/.test(secret))return response('Not found',404);
 const pass=/^(\d{10})[.]([a-f0-9]{64})$/.exec(request.headers.get('X-Hana-Student-Media')??'');
 const now=Math.floor(Date.now()/1000);
 if(!pass||+pass[1]<now||+pass[1]>now+60)return response('Not found',404);
 const bytes=hex=>Uint8Array.from(hex.match(/../g),v=>parseInt(v,16));
 const key=await crypto.subtle.importKey('raw',bytes(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 const signed=new TextEncoder().encode('student-basic:'+id+':'+pass[1]);
 if(!await crypto.subtle.verify('HMAC',key,bytes(pass[2]),signed))return response('Not found',404);
 if(n>20)return basicLearningMedia(request,env,new URL('/learning/basic/'+id+'.mp4',url),true);
 if(!env.ASSETS)return response('Storage unavailable',503);
 const file={1:'name',2:'boy',12:'012-daylight'}[n]??id;
 const asset=await env.ASSETS.fetch(new Request(new URL('/video/basic/'+file+'.mp4',url)));
 if(!asset.ok||!asset.body)return response('Not found',404);
 const data=await asset.arrayBuffer(),size=data.byteLength;
 const range=request.headers.get('range'),span=range?parseRange(range,size):null;
 if(range&&!span)return response(null,416,{'content-range':'bytes */'+size,'accept-ranges':'bytes'});
 const headers={'content-type':'video/mp4','accept-ranges':'bytes','content-length':String(span?span.b-span.a+1:size)};
 if(span)headers['content-range']='bytes '+span.a+'-'+span.b+'/'+size;
 return response(method==='HEAD'?null:span?data.slice(span.a,span.b+1):data,span?206:200,headers);
}
const approvedBasicMediaOrigin='https://hana-wordlab-media-private.reassuringcourt16.chatgpt.site';
async function approvedBasicRemote(request,env,id){
 const keyText=env.HANA_APPROVED_BASIC_RELAY_KEY??'',credential=env.HANA_APPROVED_BASIC_SOURCE_CREDENTIAL;
 if(+id<481||+id>800||!/^[a-f0-9]{64}$/.test(keyText)||!credential)return null;
 const range=request.headers.get('Range');
 if(range&&!/^bytes=(?:[0-9]{1,9}-[0-9]{0,9}|-[0-9]{1,9})$/.test(range))return response(null,416);
 let res;
 try{
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(keyText.match(/../g),b=>parseInt(b,16)),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const expires=Math.floor(Date.now()/1000)+45;
  const sig=mediaHex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode('wordlab-approved:'+id+':'+expires)));
  const headers={'OAI-Sites-Authorization':'Bearer '+credential,'X-Hana-Approved-Clip':expires+'.'+sig};
  if(range)headers.Range=range;
  res=await fetch(approvedBasicMediaOrigin+'/internal/approved-basic/'+id+'.mp4',{method:request.method,headers,redirect:'manual',signal:AbortSignal.timeout(7000)});
 }catch{return null;}
 if(![200,206,416].includes(res.status)||res.status!==416&&res.headers.get('Content-Type')?.split(';')[0]!=='video/mp4'){
  await res.body?.cancel();
  return null;
 }
 const out={'content-type':'video/mp4','accept-ranges':'bytes','vary':'Origin'};
 if(request.headers.get('origin')===basicWordlabOrigin){
  out['cross-origin-resource-policy']='cross-origin';
  out['access-control-allow-origin']=basicWordlabOrigin;
  out['access-control-allow-credentials']='true';
  out['access-control-expose-headers']='Accept-Ranges, Content-Length, Content-Range';
 }
 for(const k of ['content-length','content-range']){const v=res.headers.get(k);if(v)out[k]=v;}
 return response(request.method==='HEAD'?null:res.body,res.status,out);
}
async function basicLearningMedia(request,env,u,studentRelay=false){
 const method=request.method;
 const ingest=/^\/admin\/basic-video\/([0-9]{3})$/.exec(u.pathname);
 const view=/^\/learning\/basic\/([0-9]{3})\.mp4$/.exec(u.pathname);
 if(!ingest&&!view)return null;
 const n=(ingest||view)[1];
 if(+n<1||+n>800)return response('Not found',404);
 if(!env?.BUCKET)return response('Storage unavailable',503);
 const key=learningMediaPrefix+n+'.mp4';
 if(ingest){
  // Private Sites dispatch grants access to either an approved visitor or its scoped server credential.
  // This mutation is service-only: browsers and cross-origin submissions are rejected.
  if(request.headers.get('oai-authenticated-user-id')||request.headers.get('origin')||request.headers.get('sec-fetch-site'))return response('Service access only',403);
  if(method==='GET'||method==='HEAD'){
   const item=await env.BUCKET.head(key);
   if(!item)return response('Not found',404);
   return response(method==='HEAD'?null:JSON.stringify({size:item.size,sha256:item.customMetadata?.sha256}),200,{'content-type':'application/json'});
  }
  if(method!=='PUT')return response('Method not allowed',405);
  const expected=request.headers.get('x-content-sha256')??'';
  if(!/^[a-f0-9]{64}$/.test(expected)||request.headers.get('content-type')!=='video/mp4'||!request.body)return response('Invalid upload',400);
  const rd=request.body.getReader();
  const parts=[];let size=0;
  for(;;){const {value,done}=await rd.read();if(done)break;
   size+=value.byteLength;if(size>524288){await rd.cancel();return response('Too large',413);}parts.push(value);
  }
  if(size<1024)return response('Invalid MP4',400);
  const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
  if(String.fromCharCode(...bytes.slice(4,8))!=='ftyp')return response('Invalid MP4',400);
  const sha256=mediaHex(await crypto.subtle.digest('SHA-256',bytes));
  if(expected!==sha256)return response('Checksum mismatch',422);
  const saved=await env.BUCKET.head(key);
  if(saved&&saved.customMetadata?.sha256!==sha256)return response('An earlier version already exists',409);
  if(!saved)await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:'video/mp4'},customMetadata:{sha256}});
  const checked=await env.BUCKET.head(key);
  if(checked?.size!==size||checked?.customMetadata?.sha256!==sha256)return response('Storage verification failed',502);
  return response(JSON.stringify({sha256,size}),saved?200:201,{'content-type':'application/json'});
 }
 if(!studentRelay&&!request.headers.get('oai-authenticated-user-id'))return response('Sign-in required',401);
 if(method!=='GET'&&method!=='HEAD')return response('Method not allowed',405);
 const origin=request.headers.get('origin');
 if(origin&&origin!==basicWordlabOrigin)return response('Not found',404);
 if(basic108Sizes[Number(n)]){
  const revised=await approvedBasicUpdate(request,env,u,n,basic108Sizes[Number(n)]);
  if(revised)return revised;
 }
 const remote=await approvedBasicRemote(request,env,n);
 if(remote)return remote;
 const record=await env.BUCKET.head(key);if(!record)return response('Not found',404);
 const headers={'content-type':'video/mp4','content-length':String(record.size),'accept-ranges':'bytes',etag:record.httpEtag,'cross-origin-resource-policy':'same-origin',vary:'Origin'};
 if(origin===basicWordlabOrigin){
  headers['cross-origin-resource-policy']='cross-origin';
  headers['access-control-allow-origin']=basicWordlabOrigin;
  headers['access-control-allow-credentials']='true';
  headers['access-control-expose-headers']='Accept-Ranges, Content-Length, Content-Range';
 }
 const range=request.headers.get('range');const span=range?parseRange(range,record.size):null;
 if(range&&!span)return response(null,416,{...headers,'content-length':'0','content-range':'bytes */'+record.size});
 if(span){
  const len=span.b-span.a+1;
  const body=method==='HEAD'?null:await env.BUCKET.get(key,{range:{offset:span.a,length:len}});
  if(method==='GET'&&!body)return response('Not found',404);
  return response(body?.body??null,206,{...headers,'content-length':String(len),'content-range':'bytes '+span.a+'-'+span.b+'/'+record.size});
 }
 const body=method==='HEAD'?null:await env.BUCKET.get(key);
 return method==='GET'&&!body?response('Not found',404):response(body?.body??null,200,headers);
}

// New Middle Proficiency artwork and example clips stay in this private Site's media binding.
async function middleCourseMedia(request,env,url,studentRelay=false){
 const install=/^\/admin\/middle-media\/(art|example)\/([0-9]{3,4})$/.exec(url.pathname);
 const publicArt=/^\/learning\/middle\/art\/([0-9]{3,4})\.webp$/.exec(url.pathname);
 const publicExample=/^\/audio\/examples\/middle-([0-9]{3,4})\.mp3$/.exec(url.pathname);
 const type=install?.[1]||(publicArt?'art':publicExample?'example':null);
 const n=Number(install?.[2]||publicArt?.[1]||publicExample?.[1]);
 if(!type||n<781||n>1200)return null;
 if(!env?.BUCKET)return response('Storage unavailable',503);
 const webp=type==='art', mime=webp?'image/webp':'audio/mpeg';
 const key='wordlab/learning/middle/v1/'+type+'/'+n;
 const method=request.method;
 if(install){
  if(request.headers.get('oai-authenticated-user-id')||request.headers.has('origin')||request.headers.has('sec-fetch-site'))return response('Service access only',403);
  if(method==='HEAD'||method==='GET'){
   const object=await env.BUCKET.head(key);
   return object?response(method==='HEAD'?null:JSON.stringify({size:object.size,sha256:object.customMetadata?.sha256}),200,{'content-type':'application/json'}):response('Not found',404);
  }
  if(method!=='PUT')return response('Method not allowed',405);
  const expected=request.headers.get('x-content-sha256')||'';
  if(!/^[a-f0-9]{64}$/.test(expected)||request.headers.get('content-type')!==mime||!request.body)return response('Invalid upload',400);
  const reader=request.body.getReader(), parts=[]; let total=0;
  for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>131072){await reader.cancel();return response('Too large',413);}parts.push(value);}
  const data=new Uint8Array(total);let offset=0;for(const part of parts){data.set(part,offset);offset+=part.length;}
  const ascii=(a,b)=>String.fromCharCode(...data.slice(a,b));
  if(total<512||(webp?(ascii(0,4)!=='RIFF'||ascii(8,12)!=='WEBP'):(ascii(0,3)!=='ID3'&&(data[0]!==255||(data[1]&224)!==224))))return response('Invalid media',400);
  const sha256=mediaHex(await crypto.subtle.digest('SHA-256',data));
  if(sha256!==expected)return response('Checksum mismatch',422);
  const before=await env.BUCKET.head(key);
  if(before&&before.customMetadata?.sha256!==sha256)return response('An earlier version already exists',409);
  if(!before)await env.BUCKET.put(key,data,{httpMetadata:{contentType:mime},customMetadata:{sha256}});
  const final=await env.BUCKET.head(key);
  if(final?.size!==total||final?.customMetadata?.sha256!==sha256)return response('Storage verification failed',502);
  return response(JSON.stringify({size:total,sha256}),before?200:201,{'content-type':'application/json'});
 }
 if(!studentRelay&&!request.headers.get('oai-authenticated-user-id'))return response('Sign-in required',401);
 if(method!=='GET'&&method!=='HEAD')return response('Method not allowed',405);
 const origin=request.headers.get('origin');if(origin&&origin!==basicWordlabOrigin)return response('Not found',404);
 const object=await env.BUCKET.head(key);if(!object)return response('Not found',404);
 const headers={'content-type':mime,'content-length':String(object.size),'accept-ranges':'bytes',etag:object.httpEtag};
 const range=request.headers.get('range'),span=range?parseRange(range,object.size):null;
 if(range&&!span)return response(null,416,{...headers,'content-length':'0','content-range':'bytes */'+object.size});
 const limit=span?span.b-span.a+1:object.size;
 const body=method==='HEAD'?null:await env.BUCKET.get(key,span?{range:{offset:span.a,length:limit}}:undefined);
 if(method==='GET'&&!body)return response('Not found',404);
 return response(body?.body??null,span?206:200,span?{...headers,'content-length':String(limit),'content-range':'bytes '+span.a+'-'+span.b+'/'+object.size}:headers);
}

// WordLab's middleSingleArt plus original sprite sheets for day one.
// Empty entries are the numbered images in the native private bucket.
const studentMiddleArt="middle-day1-sheet1.webp|middle-day1-sheet1.webp|middle-day1-sheet1.webp|middle-day1-sheet1.webp|middle-day1-sheet1.webp|middle-day1-sheet1.webp|middle-day1-sheet2.webp|middle-day1-sheet2.webp|middle-day1-sheet2.webp|middle-day1-sheet2.webp|middle-day1-sheet2.webp|middle-day1-sheet2.webp|middle-day1-sheet3.webp|middle-day1-sheet3.webp|middle-day1-sheet3.webp|middle-day1-sheet3.webp|middle-day1-sheet3.webp|middle-day1-sheet3.webp|middle-day1-sheet4.webp|middle-day1-sheet4.webp|middle-day1-sheet4.webp|middle-day1-sheet4.webp|middle-day1-sheet4.webp|middle-day1-sheet4.webp|middle-day1-sheet5.webp|middle-day1-sheet5.webp|middle-day1-sheet5.webp|middle-day1-sheet5.webp|middle-day1-sheet5.webp|middle-day1-sheet5.webp|middle-031-cute.webp|middle-032-pretty.webp|middle-033-beautiful.webp|middle-034-ugly.webp|middle-035-overweight.webp|middle-036-young.webp|middle-037-handsome.webp|middle-038-slim.webp|middle-039-beard.webp|middle-040-lovely.webp|middle-041-neat.webp|middle-042-plain.webp|middle-043-good-looking.webp|middle-044-skinny.webp|middle-045-fit.webp|middle-046-muscular.webp|middle-047-thin.webp|middle-048-bald.webp|middle-049-curly.webp|middle-050-dye.webp|middle-051-appearance.webp|middle-052-attractive.webp|middle-053-charming.webp|middle-054-mustache.webp|middle-055-sideburns.webp|middle-056-middle-aged.webp|middle-057-build.webp|middle-058-image.webp|middle-059-grow-up.webp|middle-060-both-a-and-b.webp|middle-061-lovely.webp|middle-062-lovely.webp|middle-063-lovely.webp|middle-064-lovely.webp|middle-065-lovely.webp|middle-066-lovely.webp|middle-067-lovely.webp|middle-068-lovely.webp|middle-069-lovely.webp|middle-070-lovely.webp|middle-071-lovely.webp|middle-072-lovely.webp|middle-073-lovely.webp|middle-074-lovely.webp|middle-075-lovely.webp|middle-076-lovely.webp|middle-077-lovely.webp|middle-078-lovely.webp|middle-079-lovely.webp|middle-080-lovely.webp|middle-081-lovely.webp|middle-082-lovely.webp|middle-083-lovely.webp|middle-084-lovely.webp|middle-085-lovely.webp|middle-086-lovely.webp|middle-087-lovely.webp|middle-088-lovely.webp|middle-089-lovely.webp|middle-090-lovely.webp|middle-091-baker.webp|middle-092-reporter.webp|middle-093-engineer.webp|middle-094-scientist.webp|middle-095-lawyer.webp|middle-096-dentist.webp|middle-097-mechanic.webp|middle-098-architect.webp|middle-099-officer.webp|middle-100-gardener.webp|middle-101-photographer.webp|middle-102-president.webp|middle-103-salesperson.webp|middle-104-carpenter.webp|middle-105-businessman.webp|middle-106-fisherman.webp|middle-107-soldier.webp|middle-108-professor.webp|middle-109-judge.webp|middle-110-announcer.webp|middle-111-hairdresser.webp|middle-112-accountant.webp|middle-113-novelist.webp|middle-114-security-guard.webp|middle-115-astronaut.webp|middle-116-detective.webp|middle-117-secretary.webp|middle-118-illustrator.webp|middle-119-be-good-at.webp|middle-120-be-interested-in.webp|middle-121.webp|middle-122.webp|middle-123.webp|middle-124.webp|middle-125.webp|middle-126.webp|middle-127.webp|middle-128.webp|middle-129.webp|middle-130.webp|middle-131.webp|middle-132.webp|middle-133.webp|middle-134.webp|middle-135.webp|middle-136.webp|middle-137.webp|middle-138.webp|middle-139.webp|middle-140.webp|middle-141.webp|middle-142.webp|middle-143.webp|middle-144.webp|middle-145.webp|middle-146.webp|middle-147.webp|middle-148.webp|middle-149.webp|middle-150.webp|middle-151.webp|middle-152.webp|middle-153.webp|middle-154.webp|middle-155.webp|middle-156.webp|middle-157.webp|middle-158.webp|middle-159.webp|middle-160.webp|middle-161.webp|middle-162.webp|middle-163.webp|middle-164.webp|middle-165.webp|middle-166.webp|middle-167.webp|middle-168.webp|middle-169.webp|middle-170.webp|middle-171.webp|middle-172.webp|middle-173.webp|middle-174.webp|middle-175.webp|middle-176.webp|middle-177.webp|middle-178.webp|middle-179.webp|middle-180.webp|middle-181.webp|middle-182.webp|middle-183.webp|middle-184.webp|middle-185.webp|middle-186.webp|middle-187.webp|middle-188.webp|middle-189.webp|middle-190.webp|middle-191.webp|middle-192.webp|middle-193.webp|middle-194.webp|middle-195.webp|middle-196.webp|middle-197.webp|middle-198.webp|middle-199.webp|middle-200.webp|middle-201.webp|middle-202.webp|middle-203.webp|middle-204.webp|middle-205.webp|middle-206.webp|middle-207.webp|middle-208.webp|middle-209.webp|middle-210.webp|middle-day08-211.webp|middle-day08-212.webp|middle-day08-213.webp|middle-day08-214.webp|middle-day08-215.webp|middle-day08-216.webp|middle-day08-217.webp|middle-day08-218.webp|middle-day08-219.webp|middle-day08-220.webp|middle-day08-221.webp|middle-day08-222.webp|middle-day08-223.webp|middle-day08-224.webp|middle-day08-225.webp|middle-day08-226.webp|middle-day08-227.webp|middle-day08-228.webp|middle-day08-229.webp|middle-day08-230.webp|middle-day08-231.webp|middle-day08-232.webp|middle-day08-233.webp|middle-day08-234.webp|middle-day08-235.webp|middle-day08-236.webp|middle-day08-237.webp|middle-day08-238.webp|middle-day08-239.webp|middle-day08-240.webp|middle-day09-241.webp|middle-day09-242.webp|middle-day09-243.webp|middle-day09-244.webp|middle-day09-245.webp|middle-day09-246.webp|middle-day09-247.webp|middle-day09-248.webp|middle-day09-249.webp|middle-day09-250.webp|middle-day09-251.webp|middle-day09-252.webp|middle-day09-253.webp|middle-day09-254.webp|middle-day09-255.webp|middle-day09-256.webp|middle-day09-257.webp|middle-day09-258.webp|middle-day09-259.webp|middle-day09-260.webp|middle-day09-261.webp|middle-day09-262.webp|middle-day09-263.webp|middle-day09-264.webp|middle-day09-265.webp|middle-day09-266.webp|middle-day09-267.webp|middle-day09-268.webp|middle-day09-269.webp|middle-day09-270.webp|middle-day10-271.webp|middle-day10-272.webp|middle-day10-273.webp|middle-day10-274.webp|middle-day10-275.webp|middle-day10-276.webp|middle-day10-277.webp|middle-day10-278.webp|middle-day10-279.webp|middle-day10-280.webp|middle-day10-281.webp|middle-day10-282.webp|middle-day10-283.webp|middle-day10-284.webp|middle-day10-285.webp|middle-day10-286.webp|middle-day10-287.webp|middle-day10-288.webp|middle-day10-289.webp|middle-day10-290.webp|middle-day10-291.webp|middle-day10-292.webp|middle-day10-293.webp|middle-day10-294.webp|middle-day10-295.webp|middle-day10-296.webp|middle-day10-297.webp|middle-day10-298.webp|middle-day10-299.webp|middle-day10-300.webp|middle-day11-301.webp|middle-day11-302.webp|middle-day11-303.webp|middle-day11-304.webp|middle-day11-305.webp|middle-day11-306.webp|middle-day11-307.webp|middle-day11-308.webp|middle-day11-309.webp|middle-day11-310.webp|middle-day11-311.webp|middle-day11-312.webp|middle-day11-313.webp|middle-day11-314.webp|middle-day11-315.webp|middle-day11-316.webp|middle-day11-317.webp|middle-day11-318.webp|middle-day11-319.webp|middle-day11-320.webp|middle-day11-321.webp|middle-day11-322.webp|middle-day11-323.webp|middle-day11-324.webp|middle-day11-325.webp|middle-day11-326.webp|middle-day11-327.webp|middle-day11-328.webp|middle-day11-329.webp|middle-day11-330.webp|middle-day12-331.webp|middle-day12-332.webp|middle-day12-333.webp|middle-day12-334.webp|middle-day12-335.webp|middle-day12-336.webp|middle-day12-337.webp|middle-day12-338.webp|middle-day12-339.webp|middle-day12-340.webp|middle-day12-341.webp|middle-day12-342.webp|middle-day12-343.webp|middle-day12-344.webp|middle-day12-345.webp|middle-day12-346.webp|middle-day12-347.webp|middle-day12-348.webp|middle-day12-349.webp|middle-day12-350.webp|middle-day12-351.webp|middle-day12-352.webp|middle-day12-353.webp|middle-day12-354.webp|middle-day12-355.webp|middle-day12-356.webp|middle-day12-357.webp|middle-day12-358.webp|middle-day12-359.webp|middle-day12-360.webp|middle-day13-361.webp|middle-day13-362.webp|middle-day13-363.webp|middle-day13-364.webp|middle-day13-365.webp|middle-day13-366.webp|middle-day13-367.webp|middle-day13-368.webp|middle-day13-369.webp|middle-day13-370.webp|middle-day13-371.webp|middle-day13-372.webp|middle-day13-373.webp|middle-day13-374.webp|middle-day13-375.webp|middle-day13-376.webp|middle-day13-377.webp|middle-day13-378.webp|middle-day13-379.webp|middle-day13-380.webp|middle-day13-381.webp|middle-day13-382.webp|middle-day13-383.webp|middle-day13-384.webp|middle-day13-385.webp|middle-day13-386.webp|middle-day13-387.webp|middle-day13-388.webp|middle-day13-389.webp|middle-day13-390.webp|middle-day14-391.webp|middle-day14-392.webp|middle-day14-393.webp|middle-day14-394.webp|middle-day14-395.webp|middle-day14-396.webp|middle-day14-397.webp|middle-day14-398.webp|middle-day14-399.webp|middle-day14-400.webp|middle-day14-401.webp|middle-day14-402.webp|middle-day14-403.webp|middle-day14-404.webp|middle-day14-405.webp|middle-day14-406.webp|middle-day14-407.webp|middle-day14-408.webp|middle-day14-409.webp|middle-day14-410.webp|middle-day14-411.webp|middle-day14-412.webp|middle-day14-413.webp|middle-day14-414.webp|middle-day14-415.webp|middle-day14-416.webp|middle-day14-417.webp|middle-day14-418.webp|middle-day14-419.webp|middle-day14-420.webp|middle-day15-421.webp|middle-day15-422.webp|middle-day15-423.webp|middle-day15-424.webp|middle-day15-425.webp|middle-day15-426.webp|middle-day15-427.webp|middle-day15-428.webp|middle-day15-429.webp|middle-day15-430.webp|middle-day15-431.webp|middle-day15-432.webp|middle-day15-433.webp|middle-day15-434.webp|middle-day15-435.webp|middle-day15-436.webp|middle-day15-437.webp|middle-day15-438.webp|middle-day15-439.webp|middle-day15-440.webp|middle-day15-441.webp|middle-day15-442.webp|middle-day15-443.webp|middle-day15-444.webp|middle-day15-445.webp|middle-day15-446.webp|middle-day15-447.webp|middle-day15-448.webp|middle-day15-449.webp|middle-day15-450.webp|middle-day16-451.webp|middle-day16-452.webp|middle-day16-453.webp|middle-day16-454.webp|middle-day16-455.webp|middle-day16-456.webp|middle-day16-457.webp|middle-day16-458.webp|middle-day16-459.webp|middle-day16-460.webp|middle-day16-461.webp|middle-day16-462.webp|middle-day16-463.webp|middle-day16-464.webp|middle-day16-465.webp|middle-day16-466.webp|middle-day16-467.webp|middle-day16-468.webp|middle-day16-469.webp|middle-day16-470.webp|middle-day16-471.webp|middle-day16-472.webp|middle-day16-473.webp|middle-day16-474.webp|middle-day16-475.webp|middle-day16-476.webp|middle-day16-477.webp|middle-day16-478.webp|middle-day16-479.webp|middle-day16-480.webp|middle-day17-481.webp|middle-day17-482.webp|middle-day17-483.webp|middle-day17-484.webp?art=2|middle-day17-485.webp|middle-day17-486.webp|middle-day17-487.webp|middle-day17-488.webp|middle-day17-489.webp|middle-day17-490.webp|middle-day17-491.webp|middle-day17-492.webp|middle-day17-493.webp|middle-day17-494.webp|middle-day17-495.webp|middle-day17-496.webp|middle-day17-497.webp|middle-day17-498.webp|middle-day17-499.webp|middle-day17-500.webp|middle-day17-501.webp|middle-day17-502.webp|middle-day17-503.webp|middle-day17-504.webp|middle-day17-505.webp|middle-day17-506.webp|middle-day17-507.webp|middle-day17-508.webp|middle-day17-509.webp|middle-day17-510.webp|middle-day18-511.webp|middle-day18-512.webp|middle-day18-513.webp|middle-day18-514.webp|middle-day18-515.webp|middle-day18-516.webp|middle-day18-517.webp|middle-day18-518.webp|middle-day18-519.webp|middle-day18-520.webp|middle-day18-521.webp|middle-day18-522.webp|middle-day18-523.webp|middle-day18-524.webp|middle-day18-525.webp|middle-day18-526.webp|middle-day18-527.webp|middle-day18-528.webp|middle-day18-529.webp|middle-day18-530.webp|middle-day18-531.webp|middle-day18-532.webp|middle-day18-533.webp|middle-day18-534.webp|middle-day18-535.webp|middle-day18-536.webp|middle-day18-537.webp|middle-day18-538.webp|middle-day18-539.webp|middle-day18-540.webp|middle-day19-541.webp|middle-day19-542.webp|middle-day19-543.webp|middle-day19-544.webp|middle-day19-545.webp|middle-day19-546.webp|middle-day19-547.webp|middle-day19-548.webp|middle-day19-549.webp|middle-day19-550.webp|middle-day19-551.webp|middle-day19-552.webp|middle-day19-553.webp|middle-day19-554.webp|middle-day19-555.webp|middle-day19-556.webp|middle-day19-557.webp|middle-day19-558.webp|middle-day19-559.webp|middle-day19-560.webp|middle-day19-561.webp|middle-day19-562.webp|middle-day19-563.webp|middle-day19-564.webp|middle-day19-565.webp|middle-day19-566.webp|middle-day19-567.webp|middle-day19-568.webp|middle-day19-569.webp|middle-day19-570.webp|middle-day20-571.webp|middle-day20-572.webp|middle-day20-573.webp|middle-day20-574.webp|middle-day20-575.webp|middle-day20-576.webp|middle-day20-577.webp|middle-day20-578.webp|middle-day20-579.webp|middle-day20-580.webp|middle-day20-581.webp|middle-day20-582.webp|middle-day20-583.webp|middle-day20-584.webp|middle-day20-585.webp|middle-day20-586.webp|middle-day20-587.webp|middle-day20-588.webp|middle-day20-589.webp|middle-day20-590.webp|middle-day20-591.webp|middle-day20-592.webp|middle-day20-593.webp|middle-day20-594.webp|middle-day20-595.webp|middle-day20-596.webp|middle-day20-597.webp|middle-day20-598.webp|middle-day20-599.webp|middle-day20-600.webp|middle-day21-601.webp|middle-day21-602.webp|middle-day21-603.webp|middle-day21-604.webp|middle-day21-605.webp|middle-day21-606.webp|middle-day21-607.webp|middle-day21-608.webp|middle-day21-609.webp|middle-day21-610.webp|middle-day21-611.webp|middle-day21-612.webp|middle-day21-613.webp|middle-day21-614.webp|middle-day21-615.webp|middle-day21-616.webp|middle-day21-617.webp|middle-day21-618.webp|middle-day21-619.webp|middle-day21-620.webp|middle-day21-621.webp|middle-day21-622.webp|middle-day21-623.webp|middle-day21-624.webp|middle-day21-625.webp|middle-day21-626.webp|middle-day21-627.webp|middle-day21-628.webp|middle-day21-629.webp|middle-day21-630.webp|middle-day22-631.webp|middle-day22-632.webp|middle-day22-633.webp|middle-day22-634.webp|middle-day22-635.webp|middle-day22-636.webp|middle-day22-637.webp|middle-day22-638.webp|middle-day22-639.webp|middle-day22-640.webp|middle-day22-641.webp|middle-day22-642.webp|middle-day22-643.webp|middle-day22-644.webp|middle-day22-645.webp|middle-day22-646.webp|middle-day22-647.webp|middle-day22-648.webp|middle-day22-649.webp|middle-day22-650.webp|middle-day22-651.webp|middle-day22-652.webp|middle-day22-653.webp|middle-day22-654.webp|middle-day22-655.webp|middle-day22-656.webp|middle-day22-657.webp|middle-day22-658.webp|middle-day22-659.webp|middle-day22-660.webp|middle-day23-661.webp|middle-day23-662.webp|middle-day23-663.webp|middle-day23-664.webp|middle-day23-665.webp|middle-day23-666.webp|middle-day23-667.webp|middle-day23-668.webp|middle-day23-669.webp|middle-day23-670.webp|middle-day23-671.webp|middle-day23-672.webp|middle-day23-673.webp|middle-day23-674.webp|middle-day23-675.webp|middle-day23-676.webp|middle-day23-677.webp|middle-day23-678.webp|middle-day23-679.webp|middle-day23-680.webp|middle-day23-681.webp|middle-day23-682.webp|middle-day23-683.webp|middle-day23-684.webp|middle-day23-685.webp|middle-day23-686.webp|middle-day23-687.webp|middle-day23-688.webp|middle-day23-689.webp|middle-day23-690.webp|middle-day24-691.webp|middle-day24-692.webp|middle-day24-693.webp|middle-day24-694.webp|middle-day24-695.webp|middle-day24-696.webp|middle-day24-697.webp|middle-day24-698.webp|middle-day24-699.webp|middle-day24-700.webp|middle-day24-701.webp|middle-day24-702.webp|middle-day24-703.webp|middle-day24-704.webp|middle-day24-705.webp|middle-day24-706.webp|middle-day24-707.webp|middle-day24-708.webp|middle-day24-709.webp|middle-day24-710.webp|middle-day24-711.webp|middle-day24-712.webp|middle-day24-713.webp|middle-day24-714.webp|middle-day24-715.webp|middle-day24-716.webp|middle-day24-717.webp|middle-day24-718.webp|middle-day24-719.webp|middle-day24-720.webp|middle-day25-721.webp|middle-day25-722.webp|middle-day25-723.webp|middle-day25-724.webp|middle-day25-725.webp|middle-day25-726.webp|middle-day25-727.webp|middle-day25-728.webp|middle-day25-729.webp|middle-day25-730.webp|middle-day25-731.webp|middle-day25-732.webp|middle-day25-733.webp|middle-day25-734.webp|middle-day25-735.webp|middle-day25-736.webp|middle-day25-737.webp|middle-day25-738.webp|middle-day25-739.webp|middle-day25-740.webp|middle-day25-741.webp|middle-day25-742.webp|middle-day25-743.webp|middle-day25-744.webp|middle-day25-745.webp|middle-day25-746.webp|middle-day25-747.webp|middle-day25-748.webp|middle-day25-749.webp|middle-day25-750.webp|middle-day26-751.webp|middle-day26-752.webp|middle-day26-753.webp|middle-day26-754.webp|middle-day26-755.webp|middle-day26-756.webp|middle-day26-757.webp|middle-day26-758.webp|middle-day26-759.webp|middle-day26-760.webp|middle-day26-761.webp|middle-day26-762.webp|middle-day26-763.webp|middle-day26-764.webp|middle-day26-765.webp|middle-day26-766.webp|middle-day26-767.webp|middle-day26-768.webp|middle-day26-769.webp|middle-day26-770.webp|middle-day26-771.webp|middle-day26-772.webp|middle-day26-773.webp|middle-day26-774.webp|middle-day26-775.webp|middle-day26-776.webp|middle-day26-777.webp|middle-day26-778.webp|middle-day26-779.webp|middle-day26-780.webp|middle-day27-781.webp|middle-day27-782.webp|middle-day27-783.webp|middle-day27-784.webp|middle-day27-785.webp|middle-day27-786.webp|middle-day27-787.webp|middle-day27-788.webp|middle-day27-789.webp|middle-day27-790.webp|middle-day27-791.webp|middle-day27-792.webp|middle-day27-793.webp|middle-day27-794.webp|middle-day27-795.webp|middle-day27-796.webp|middle-day27-797.webp|middle-day27-798.webp|middle-day27-799.webp|middle-day27-800.webp|middle-day27-801.webp|middle-day27-802.webp|middle-day27-803.webp|middle-day27-804.webp|middle-day27-805.webp|middle-day27-806.webp|middle-day27-807.webp|middle-day27-808.webp|middle-day27-809.webp|middle-day27-810.webp|||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||||middle-day37-1081.avif|middle-day37-1082.avif|middle-day37-1083.avif|middle-day37-1084.avif|middle-day37-1085.avif|middle-day37-1086.avif|middle-day37-1087.avif|middle-day37-1088.avif|middle-day37-1089.avif|middle-day37-1090.avif|middle-day37-1091.avif|middle-day37-1092.avif|middle-day37-1093.avif|middle-day37-1094.avif|middle-day37-1095.avif|middle-day37-1096.avif|middle-day37-1097.avif|middle-day37-1098.avif|middle-day37-1099.avif|middle-day37-1100.avif|middle-day37-1101.avif|middle-day37-1102.avif|middle-day37-1103.avif|middle-day37-1104.avif|middle-day37-1105.avif|middle-day37-1106.avif|middle-day37-1107.avif|middle-day37-1108.avif|middle-day37-1109.avif|middle-day37-1110.avif|middle-day38-1111.avif|middle-day38-1112.avif|middle-day38-1113.avif|middle-day38-1114.avif|middle-day38-1115.avif|middle-day38-1116.avif|middle-day38-1117.avif|middle-day38-1118.avif|middle-day38-1119.avif|middle-day38-1120.avif|middle-day38-1121.avif|middle-day38-1122.avif|middle-day38-1123.avif|middle-day38-1124.avif|middle-day38-1125.avif|middle-day38-1126.avif|middle-day38-1127.avif|middle-day38-1128.avif|middle-day38-1129.avif|middle-day38-1130.avif|middle-day38-1131.avif|middle-day38-1132.avif|middle-day38-1133.avif|middle-day38-1134.avif|middle-day38-1135.avif|middle-day38-1136.avif|middle-day38-1137.avif|middle-day38-1138.avif|middle-day38-1139.avif|middle-day38-1140.avif|middle-day39-1141.avif|middle-day39-1142.avif|middle-day39-1143.avif|middle-day39-1144.avif|middle-day39-1145.avif|middle-day39-1146.avif|middle-day39-1147.avif|middle-day39-1148.avif|middle-day39-1149.avif|middle-day39-1150.avif|middle-day39-1151.avif|middle-day39-1152.avif|middle-day39-1153.avif|middle-day39-1154.avif|middle-day39-1155.avif|middle-day39-1156.avif|middle-day39-1157.avif|middle-day39-1158.avif|middle-day39-1159.avif|middle-day39-1160.avif|middle-day39-1161.avif|middle-day39-1162.avif|middle-day39-1163.avif|middle-day39-1164.avif|middle-day39-1165.avif|middle-day39-1166.avif|middle-day39-1167.avif|middle-day39-1168.avif|middle-day39-1169.avif|middle-day39-1170.avif|middle-day40-1171.avif|middle-day40-1172.avif|middle-day40-1173.avif|middle-day40-1174.avif|middle-day40-1175.avif|middle-day40-1176.avif|middle-day40-1177.avif|middle-day40-1178.avif|middle-day40-1179.avif|middle-day40-1180.avif|middle-day40-1181.avif|middle-day40-1182.avif|middle-day40-1183.avif|middle-day40-1184.avif|middle-day40-1185.avif|middle-day40-1186.avif|middle-day40-1187.avif|middle-day40-1188.avif|middle-day40-1189.avif|middle-day40-1190.avif|middle-day40-1191.avif|middle-day40-1192.avif|middle-day40-1193.avif|middle-day40-1194.avif|middle-day40-1195.avif|middle-day40-1196.avif|middle-day40-1197.avif|middle-day40-1198.avif|middle-day40-1199.avif|middle-day40-1200.avif".split('|');
async function studentMiddleRelay(request,env,url){
 if(url.pathname!=='/internal/student-middle'&&!url.pathname.startsWith('/internal/student-middle/'))return null;
 const m=/^\/internal\/student-middle\/(art|word|slow|example)\/([1-9]\d{0,3})$/.exec(url.pathname);
 const secret=env?.HANA_STUDENT_BASIC_VIDEO_HMAC??'';
 if(!m||+m[2]>1200||url.search||!['GET','HEAD'].includes(request.method)||request.headers.has('origin')||!/^[a-f0-9]{64}$/.test(secret))return response('Not found',404);
 const [,kind,id]=m,n=Number(id);
 const ticket=/^(\d{10})[.]([a-f0-9]{64})$/.exec(request.headers.get('X-Hana-Student-Media')??'');
 const now=Math.floor(Date.now()/1000);
 if(!ticket||+ticket[1]<now||+ticket[1]>now+60)return response('Not found',404);
 const bytes=hex=>Uint8Array.from(hex.match(/../g),v=>parseInt(v,16));
 const key=await crypto.subtle.importKey('raw',bytes(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('HMAC',key,bytes(ticket[2]),new TextEncoder().encode('student-middle:'+kind+':'+id+':'+ticket[1])))return response('Not found',404);
 if(kind==='example'&&n>=1081)return externalMiddleExample(request,env,n,true);
 if(kind==='example'&&n>=781)return middleCourseMedia(request,env,new URL('/audio/examples/middle-'+id+'.mp3',url),true);
 let path,mime='audio/mpeg';
 if(kind==='art'){
  const file=studentMiddleArt[n-1];
  if(!file)return middleCourseMedia(request,env,new URL('/learning/middle/art/'+id+'.webp',url),true);
  path='/illustrations/'+file;
  mime=/[.]avif(?:[?]|$)/.test(file)?'image/avif':'image/webp';
 }else if(kind==='word')path='/audio/middle/'+id+'.mp3';
 else if(kind==='slow')path='/audio/slow-065/middle/'+id+'.mp3';
 else path='/audio/examples/middle-'+id+'.mp3';
 // Pronunciation and example tracks may live in the lossless deployment
 // pack rather than as individual static files. Keep the signed relay check.
 if(kind==='word'||kind==='slow'||kind==='example'){
  const packed=await packedMedia(request,env,new URL(path,url));
  if(packed)return packed;
 }
 if(!env?.ASSETS)return response('Storage unavailable',503);
 const asset=await env.ASSETS.fetch(new Request(new URL(path,url),{method:request.method,redirect:'manual'}));
 if(asset.status!==200||asset.headers.get('content-type')?.split(';')[0]!==mime){
  await asset.body?.cancel();
  return response('Not found',404);
 }
 const range=request.headers.get('range');
 let size=Number(asset.headers.get('content-length'))||null;
 let bytesBody;
 if(request.method==='GET'&&(!size||range)){
  if(!asset.body)return response('Not found',404);
  bytesBody=await asset.arrayBuffer();size=bytesBody.byteLength;
 }
 if(request.method==='GET'&&!asset.body)return response('Not found',404);
 const span=range&&size&&range.length<=64?parseRange(range,size):null;
 if(range&&!span)return response(null,416,{'accept-ranges':'bytes',...(size?{'content-range':'bytes */'+size}:{})});
 const headers={'content-type':mime,'accept-ranges':'bytes'};
 if(size)headers['content-length']=String(span?span.b-span.a+1:size);
 if(span)headers['content-range']='bytes '+span.a+'-'+span.b+'/'+size;
 return response(request.method==='HEAD'?null:span?bytesBody.slice(span.a,span.b+1):bytesBody??asset.body,span?206:200,headers);
}
