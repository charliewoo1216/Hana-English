from pathlib import Path
p=Path('web/index.html'); s=p.read_text()
a=s.index('function renderPlayer(c,box=clipBox){')
b=s.index('function openClips(',a)
s=s[:a]+'''let ytReady;
function youtubeAPI(){
 if(window.YT&&typeof window.YT.Player==='function')return Promise.resolve(window.YT);
 if(!ytReady)ytReady=new Promise((resolve,reject)=>{
  window.onYouTubeIframeAPIReady=()=>resolve(window.YT);
  const script=document.createElement('script');
  const fail=()=>{ytReady=null;script.remove();reject(new Error('YouTube API unavailable'));};
  const timer=setTimeout(fail,12000);
  script.onerror=()=>{clearTimeout(timer);fail();};
  const ready=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);ready();};
  script.src='https://www.youtube.com/iframe_api';
  document.head.append(script);
 });
 return ytReady;
}
function renderPlayer(c,box=clipBox){
 const stage=box.querySelector('.clip-stage');
 if(!stage||stage.querySelector('iframe'))return;
 const f=document.createElement('iframe');
 const fsrc=()=> 'https://www.youtube-nocookie.com/embed/'+c.id+'?'+new URLSearchParams({start:String(c.start),end:String(c.end),autoplay:'1',rel:'0',playsinline:'1',cc_load_policy:'1',cc_lang_pref:'en',enablejsapi:'1',origin:location.origin});
 f.title=c.source+' 공식 영상: '+c.title;
 f.src=fsrc();
 f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
 f.allowFullscreen=true;
 f.referrerPolicy='strict-origin-when-cross-origin';
 stage.replaceChildren(f);
 const bar=document.createElement('div');bar.className='clip-replay-controls';
 const repeat=document.createElement('button');repeat.type='button';repeat.className='secondary';
 repeat.textContent='구간 반복 켜짐';repeat.setAttribute('aria-pressed','true');
 const replay=document.createElement('button');replay.type='button';replay.className='secondary';replay.textContent='처음부터 다시 듣기';
 bar.append(repeat,replay);stage.after(bar);
 const clip={videoId:c.id,startSeconds:c.start,endSeconds:c.end};
 stage.dataset.loopCount='0';stage.dataset.loopStatus='loading';
 let enabled=true,player=null,ready=false,last=0,poll=0;
 const restart=(play,count=false)=>{
  if(!stage.isConnected||!f.isConnected||!ready)return;
  const now=Date.now();if(count&&now-last<990)return;
  last=now;
  if(count)stage.dataset.loopCount=String(Number(stage.dataset.loopCount)+1);
  if(play)player.loadVideoById(clip);else player.cueVideoById(clip);
 };
 repeat.onclick=()=>{enabled=!enabled;repeat.textContent=enabled?'구간 반복 켜짐':'구간 반복 꺼짐';repeat.setAttribute('aria-pressed',String(enabled));if(enabled&&ready&&[0,5].includes(player.getPlayerState()))restart(true);};
 replay.onclick=()=>{if(ready)restart(true);else f.src=fsrc();};
 youtubeAPI().then(Y=>{
  if(!stage.isConnected||!f.isConnected)return;
  player=new Y.Player(f,{
   events:{
    onReady:e=>{
     if(!stage.isConnected)return;
     player=e.target;ready=true;stage.dataset.loopStatus='ready';
     poll=setInterval(()=>{
      if(!stage.isConnected||!f.isConnected){clearInterval(poll);try{player.destroy();}catch{}return;}
      try{
       const t=player.getCurrentTime(),state=player.getPlayerState();
       stage.dataset.playbackTime=String(Math.floor(t*10)/10);stage.dataset.playbackState=String(state);
       if(state===Y.PlayerState.PLAYING&&t>=c.end-.12)restart(enabled,enabled);
      }catch{}
     },150);
    },
    onStateChange:e=>{if(ready&&stage.isConnected&&e.data===Y.PlayerState.ENDED)restart(enabled,enabled);},
    onAutoplayBlocked:()=>{if(stage.isConnected)stage.dataset.loopStatus='tap-to-play';},
    onError:()=>{stage.dataset.loopStatus='error';}
   }
  });
 }).catch(()=>{if(stage.isConnected){stage.dataset.loopStatus='manual';repeat.disabled=true;repeat.textContent='버튼으로 반복 듣기';}});
}
'''+s[b:]
s=s.replace('</style>','''.clip-replay-controls{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px 0 0}.clip-replay-controls button{font-size:clamp(.79rem,3.15vw,.95rem);padding:6px}.clip-replay-controls [aria-pressed=true]{background:#e4edff;color:#15369b}</style>''',1)
p.write_text(s)
Path('/tmp/hana-loop-inline.js').write_text(s.split('<script>',1)[1].rsplit('</script>',1)[0])
