const localPronunciation={id:null,run:null,player:null,url:null,message:''};
function recordControls(){
 return '<div class="pronunciation-practice" role="group" aria-label="내 발음 연습"><div class="controls">'+
 '<button class="secondary" type="button" data-act="record">🎙️ 내 발음 녹음</button>'+
 '<button class="secondary" type="button" data-act="replay-recording" disabled>🔊 내 발음 듣기</button></div>'+
 '<p class="pronunciation-message" role="status" aria-live="polite"></p></div>';
}
function syncPronunciation(id){
 const s=localPronunciation;
 if(s.id!==id){releasePronunciation();s.id=id;}
 const panel=card.querySelector('.pronunciation-practice');
 if(!panel)return;
 const rec=panel.querySelector('[data-act="record"]'), replay=panel.querySelector('[data-act="replay-recording"]');
 const phase=s.run?.phase;
 rec.textContent=phase==='recording'?'⏹️ 녹음 끝내기':phase==='request'?'🎙️ 마이크 확인 중…':phase==='finish'?'녹음 준비 중…':s.url?'🎙️ 다시 녹음':'🎙️ 내 발음 녹음';
 rec.disabled=phase==='request'||phase==='finish';
 rec.dataset.recording=String(phase==='recording');
 replay.disabled=!s.url||Boolean(phase);
 panel.querySelector('.pronunciation-message').textContent=s.message;
}
function clearPronunciationAudio(){
 const s=localPronunciation;
 s.player?.pause();if(s.url)URL.revokeObjectURL(s.url);
 s.player=null;s.url=null;
}
function stopMicrophone(stream){stream?.getTracks().forEach(t=>t.stop());}
function releasePronunciation(){
 const s=localPronunciation,r=s.run;
 s.run=null;s.id=null;s.message='';
 if(r){clearTimeout(r.timer);if(r.recorder?.state==='recording')r.recorder.stop();stopMicrophone(r.stream);}
 clearPronunciationAudio();
}
function finishPronunciation(){
 const s=localPronunciation,r=s.run;
 if(r?.phase!=='recording')return;
 r.phase='finish';clearTimeout(r.timer);
 if(r.recorder.state==='recording')r.recorder.stop();
 stopMicrophone(r.stream);
 syncPronunciation(s.id);
}
async function togglePronunciation(id){
 const s=localPronunciation;
 if(s.id!==id)return;
 if(s.run){finishPronunciation();return;}
 if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder!=='function'){
  s.message='이 화면에서는 마이크를 사용할 수 없어요. 링크를 Chrome이나 Safari에서 직접 열어 주세요.';
  syncPronunciation(id);return;
 }
 stop();s.player?.pause();
 // Avoid recording TED playback through the microphone.
 const stage=card.querySelector('.clip-stage'); if(stage?.querySelector('iframe')){draw();}
 const r={phase:'request',stream:null,recorder:null,timer:null};s.run=r;
 s.message='처음에는 마이크 사용을 허용해 주세요.';syncPronunciation(id);
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(s.run!==r){stopMicrophone(stream);return;}
  r.stream=stream;
  const chunks=[];r.recorder=new MediaRecorder(stream);
  r.recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
  r.recorder.onerror=()=>{
   if(s.run!==r)return;
   clearTimeout(r.timer);stopMicrophone(stream);s.run=null;s.message='녹음을 저장하지 못했어요. 다시 시도해 주세요.';syncPronunciation(id);
  };
  r.recorder.onstop=()=>{
   clearTimeout(r.timer);stopMicrophone(stream);
   if(s.run!==r)return;
   s.run=null;
   if(chunks.length){
    clearPronunciationAudio();
    s.url=URL.createObjectURL(new Blob(chunks,{type:r.recorder.mimeType||chunks[0].type}));
    s.player=new Audio(s.url);
    s.message='녹음했어요. 내 발음 듣기를 눌러보세요.';
   }else s.message='녹음된 소리가 없어요. 다시 말해 보세요.';
   syncPronunciation(id);
  };
  r.recorder.start();r.phase='recording';
  r.timer=setTimeout(finishPronunciation,15000);
  s.message='녹음 중 · 최대 15초';syncPronunciation(id);
 }catch(e){
  stopMicrophone(r.stream);if(s.run!==r)return;s.run=null;
  s.message=e.name==='NotAllowedError'||e.name==='SecurityError'?'마이크 권한이 필요해요. Chrome 또는 Safari에서 사이트의 마이크를 허용해 주세요.':e.name==='NotFoundError'?'사용할 마이크를 찾지 못했어요. 기기에서 마이크를 확인해 주세요.':'녹음을 시작하지 못했어요. 마이크를 확인해 주세요.';
  syncPronunciation(id);
 }
}
function playPronunciation(){
 const s=localPronunciation;
 if(!s.player||s.run)return;
 stop();
 const player=s.player;
 player.currentTime=0;player.play().catch(()=>{
  if(s.player===player){s.message='녹음 재생이 되지 않았어요. 소리 설정을 확인해 주세요.';syncPronunciation(s.id);}
 });
}
window.addEventListener('pagehide',releasePronunciation);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(localPronunciation.run?.phase==='request'){localPronunciation.run=null;localPronunciation.message='마이크를 다시 눌러 주세요.';syncPronunciation(localPronunciation.id);}else finishPronunciation();localPronunciation.player?.pause();}});
