const voice=new Audio(), slowVoice=new Audio();
for(const [track,id] of [[voice,'voice'],[slowVoice,'voice-slow']]){
 track.preload='auto';track.id=id;track.defaultPlaybackRate=1;track.preservesPitch=true;document.body.append(track);
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const fullSpeed='🔊 미국식 발음', slowSpeed='🔊 천천히 듣기 (0.65배)';
function wordAudioURL(w,slow){
 const normal=w.audio;
 const key=slow?normal.replace('audio/','audio/slow-065/'):normal;
 return {key, src:readyPronunciations[key]||key};
}
function setWordAudio(track,w,slow){
 const {key,src}=wordAudioURL(w,slow);
 if(track.dataset.wordAudio!==key){
  track.dataset.wordAudio=key;
  track.defaultPlaybackRate=1;track.src=src;
 }
 return {key,src};
}
function warmWordAudio(w){
 if(!w)return;
 // The most-used lessons have both files embedded, so no extra request is needed.
 setWordAudio(voice,w,false);setWordAudio(slowVoice,w,true);
}
function stop(){
 playingToken++;
 for(const t of [voice,slowVoice]){t.pause();t.onended=null;}
 for(const b of card.querySelectorAll('[data-act="audio"],[data-act="slow"]'))b.textContent=b.dataset.act==='slow'?slowSpeed:fullSpeed;
}
function say(w,slow,btn){
 stop();
 const token=playingToken, label=slow?slowSpeed:fullSpeed, track=slow?slowVoice:voice;
 const {key,src}=setWordAudio(track,w,slow);
 track.defaultPlaybackRate=1;track.playbackRate=1;track.preservesPitch=true;
 try{track.currentTime=0;}catch{}
 btn.textContent='불러오는 중…';
 let retried=false;
 track.onended=()=>{if(playingToken===token){if(btn.isConnected)btn.textContent=label;status.textContent='';}};
 function attempt(){
  track.play().then(()=>{
   if(playingToken!==token)return;
   status.textContent=w.w+(slow?' 느린 발음 재생 중':' 발음 재생 중');
   if(btn.isConnected)btn.textContent='재생 중';
  }).catch(err=>{
   if(playingToken!==token)return;
   // One fresh request if a CDN response was interrupted. Never queue extra playbacks.
   if(!retried&&err.name!=='NotAllowedError'){
    retried=true;track.src=key+(src===key?'?retry=1':'');attempt();return;
   }
   track.dataset.wordAudio='';status.textContent='음원을 재생하지 못했어요. 버튼을 다시 눌러 주세요.';
   if(btn.isConnected)btn.textContent=label;
  });
 }
 attempt();
}
