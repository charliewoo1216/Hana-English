function middleProp(kind){
 const g={
 cloud:'<path fill="#a9bdd8" stroke="#607eaa" stroke-width="4" d="M-42 4q1-15 19-17q2-31 26-24q25 3 27 23q20 1 21 14q2 17-21 18h-56Q-43 19-42 4Z"/><path stroke="#4979bd" stroke-width="4" stroke-linecap="round" d="m-30 27-8 14m25-14-8 14m26-14-8 14m26-14-8 14m26-14-8 14"/>',
 boat:'<path fill="#e99a4d" stroke="#653b66" stroke-width="3" d="M-39 14h79L24 35h-46Z"/><path fill="#fff6d5" stroke="#653b66" stroke-width="3" d="M1-38v52h-35z"/><path fill="#ec6e7e" stroke="#653b66" stroke-width="3" d="M7-29 36 14H7Z"/>',
 kite:'<path fill="#ef765c" stroke="#663c79" stroke-width="4" d="m0-45 37 28-38 49-29-49Z"/><path stroke="#fff2c3" stroke-width="3" d="m0-43-1 72m-28-45 65-1"/><path fill="none" stroke="#663c79" stroke-width="3" d="M-1 32q-13 15 5 25t-6 16"/>',
 clock:'<circle r="36" fill="#fff4d8" stroke="#7172b2" stroke-width="7"/><path d="M0-20V1l14 8" fill="none" stroke="#34446b" stroke-width="5" stroke-linecap="round"/><circle r="3" fill="#f07e6b"/>',
 jar:'<rect x="-27" y="-34" width="54" height="68" rx="13" fill="#a3e7e7" stroke="#31809a" stroke-width="4"/><rect x="-29" y="-38" width="58" height="12" rx="4" fill="#5856a3"/><path d="M-16-16v27" stroke="#f8ffff" stroke-width="5" stroke-linecap="round"/><ellipse cy="19" rx="18" ry="7" fill="#7ad1d7"/>',
 bridge:'<path d="M-68 24q68-69 136 0M-69 5q69-58 138 0M-61 1v22m27-38v21M0-25v22m34-12v21M61 1v22" stroke="#89604a" stroke-width="6" fill="none" stroke-linecap="round"/>',
 box:'<path fill="#d58b5d" stroke="#815645" stroke-width="4" d="M-46-11h92v54h-92z"/><path fill="#edb777" stroke="#815645" stroke-width="4" d="m-46-11 17-20h67l8 20z"/><path fill="#fff0b8" d="M-9-12h18v36H-9z"/><path stroke="#fce19b" stroke-width="4" d="M0-38v-13m-15 16-10-11m40 11 10-11"/>',
 balloon:'<ellipse cy="-17" rx="23" ry="30" fill="#f16f87" stroke="#ae466b" stroke-width="4"/><path d="M-7-30q-8 7-6 14" stroke="#fff1e7" stroke-width="4" fill="none"/><path d="M0 14q-17 16 0 24t-4 23" stroke="#6c618c" stroke-width="3" fill="none"/>',
 bubble:'<path d="M-46-30h92a10 10 0 0 1 10 10V9a10 10 0 0 1-10 10H-5l-16 15 3-15h-28a10 10 0 0 1-10-10v-29a10 10 0 0 1 10-10z" fill="#fff8f1" stroke="#ba6a83" stroke-width="4"/><path d="M-28-7h56M-20 5h40" stroke="#d995a5" stroke-width="4" stroke-linecap="round"/>',
 rope:'<path d="M-42 1Q0-73 42 1q34 67-42 52Q-75 68-42 1Z" fill="none" stroke="#c35891" stroke-width="5" stroke-dasharray="5 3"/>',
 cage:'<path d="M-34 26v-40a34 34 0 0 1 68 0v40zM-20-35v60M0-48v74m20-61v60" fill="none" stroke="#a28066" stroke-width="4"/><path d="M-17 8q9-23 19-15q12 5 15 14q-17 10-34 1z" fill="#ed9e52"/><circle cx="3" cy="-4" r="2" fill="#342e4c"/>',
 picture:'<rect x="-33" y="-27" width="66" height="53" rx="6" fill="#fff1ce" stroke="#be8c63" stroke-width="5"/><circle cx="-16" cy="-11" r="5" fill="#ecaf55"/><path d="m-26 17 18-18 13 10 15-17 8 25z" fill="#75bbaa"/>',
 cookie:'<circle r="31" fill="#efbd76" stroke="#9b613e" stroke-width="5"/><g fill="#9b613e"><circle cx="-12" cy="-12" r="4"/><circle cx="10" cy="-11" r="4"/><circle cx="16" cy="8" r="4"/><circle cx="-10" cy="11" r="4"/><circle cx="-2" cy="21" r="4"/></g>',
 key:'<path d="M-8-7a16 16 0 1 0 0 14h18v10h9V7h12V-7z" fill="#ffca5e" stroke="#986732" stroke-width="4"/><circle cx="-22" r="5" fill="#fff2ad"/>',
 sun:'<circle r="28" fill="#ffd379"/><path d="M0-39V-49M0 39v10M39 0h10m-88 0h-10m22-27-8-8m62 62 8 8m-8-62 8-8m-62 62-8 8" fill="none" stroke="#e7a94a" stroke-width="4" stroke-linecap="round"/>',
 heart:'<path d="M0 36C-27 15-43-3-27-19Q-14-34 0-15q14-19 27-4C43-3 27 15 0 36Z" fill="#f18091" stroke="#b75579" stroke-width="4"/>',
 medal:'<path d="m-27-42 19 37 12-9-13-28zm54 0-19 37-12-9 13-28z" fill="#7c7ccb"/><circle cy="14" r="23" fill="#ffd26b" stroke="#d89b4c" stroke-width="4"/><path d="m0 1 4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1z" fill="#e3a945"/>',
 bell:'<path d="M-31 17h62q-15-7-16-34q-2-25-15-25t-15 25q-1 27-16 34Z" fill="#ffce70" stroke="#ab7945" stroke-width="4"/><circle cy="23" r="7" fill="#ab7945"/>',
 flag:'<path d="M-29 41v-85" stroke="#7b5d83" stroke-width="5" stroke-linecap="round"/><path fill="#71c9af" stroke="#438d83" stroke-width="4" d="M-27-42h58L10-21 31 0h-58z"/>'
 };
 return g[kind]||g.box;
}
function middleCharacter(x,kind,face){
 const dark=kind===0?'#634866':'#463762',shirt=kind===0?'#d28bc0':'#51a6ad',skin=kind===0?'#d99973':'#f1b38a';
 const mouth=face==='sad'?'M-6 4q6-8 12 0':'M-7 2q7 9 14 0';
 return '<g transform="translate('+x+' 158)"><g class="story-person person-'+kind+'"><ellipse cy="70" rx="28" ry="7" fill="#2e1749" opacity=".14"/><path d="M-11 42l-5 24m27-24 6 24" stroke="#3c3757" stroke-width="10" stroke-linecap="round"/><path d="M-16 21q-12 14-27 19m59-19q13 14 27 19" stroke="'+shirt+'" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="-23" y="10" width="46" height="40" rx="15" fill="'+shirt+'"/><circle cy="-16" r="27" fill="'+dark+'"/><circle cy="-9" r="21" fill="'+skin+'"/><path d="M-23-13q-1-30 23-30t24 26q-16-1-29-12-4 13-18 16Z" fill="'+dark+'"/><circle cx="-8" cy="-9" r="2.8" fill="#392a4c"/><circle cx="8" cy="-9" r="2.8" fill="#392a4c"/><path d="'+mouth+'" fill="none" stroke="#6d414d" stroke-width="2.4" stroke-linecap="round"/><circle cx="-13" cy="-1" r="3" fill="#f9928a" opacity=".55"/><circle cx="13" cy="-1" r="3" fill="#f9928a" opacity=".55"/></g></g>';
}
function middleScene(w,live=false){
 const c=w.story;
 if(!c)return '';
 const shades={forest:['#d1e5ec','#d7edc5','#8abdb0'],river:['#d7e9fa','#d7edcc','#7fbdd9'],room:['#f0dfeb','#eadbdb','#b98a99'],garden:['#dbebfc','#d8edcf','#a1cdb3'],night:['#4f587f','#8d83a8','#b0aacb']};
 const [sky,ground,trim]=shades[c.scene];
 const pre='<rect width="420" height="260" rx="18" fill="'+sky+'"/><circle cx="335" cy="61" r="37" fill="#ffedb2" opacity=".73"/>';
 const land=c.scene==='room'?'<path fill="#d1afc6" d="M0 160h420v100H0z"/><rect x="28" y="29" width="88" height="93" rx="8" fill="#d0e4f1" stroke="#f8eeea" stroke-width="8"/><path stroke="#f8eeea" stroke-width="5" d="M72 30v91m-44-43h88"/><path d="M290 122h111v12H290z" fill="#a47f99"/>':
 '<path d="M0 145q80-59 160-21t151-3q55-17 109 4v135H0z" fill="'+trim+'" opacity=".72"/><path d="M0 172q70-44 151-10t132 6q74-28 137-8v100H0Z" fill="'+ground+'"/>';
 const water=c.scene==='river'?'<path d="M0 209q108 12 208-6t212 5v52H0z" fill="#79beda"/><path d="M18 229q18-9 36 0m275-5q24-9 49 0" fill="none" stroke="#d6f8fc" stroke-width="4" stroke-linecap="round"/>':'';
 const branches=c.scene==='forest'||c.scene==='night'?'<path d="M28 180V84m38 96V64m300 133V81m24 107V64" stroke="'+trim+'" stroke-width="9"/><path d="M0 101q28-58 53 0m-18-25q26-56 60 0m240 25q31-58 58 0m-26-24q21-45 53 0" stroke="'+trim+'" stroke-width="11" fill="none"/>':'';
 const pos=({cloud:[212,62],bridge:[208,194],kite:[231,67],sun:[210,69],rope:[215,166],cage:[215,144],balloon:[228,89],boat:[216,207],bubble:[213,88]})[c.prop]||[211,143];
 const face=/interrupt|sleep|vibrate/.test(c.action)?'sad':'smile';
 return '<div class="art middle-scene '+(live?'scene-live':'')+'" data-story-action="'+esc(c.action)+'" aria-hidden="true"><svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">'+pre+land+water+branches+
 '<g transform="translate('+pos.join(' ')+')"><g class="scene-prop">'+middleProp(c.prop)+'</g></g>'+middleCharacter(106,0,face)+middleCharacter(319,1,face)+
 '<path d="M13 240q22-8 43 0m311 0q19-10 39-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/></svg></div>';
}
const middlePlayer={audio:null,controller:null};
function stopMiddleStory(){
 if(middlePlayer.audio){middlePlayer.audio.pause();middlePlayer.audio.removeAttribute('src');middlePlayer.audio.load();}
 middlePlayer.audio=null;
 const el=middlePlayer.controller;middlePlayer.controller=null;
 el?.classList.remove('is-playing');
}
window.addEventListener('pagehide',stopMiddleStory);
function toggleMiddleStory(w){
 const stage=card.querySelector('.middle-movie'), button=stage?.querySelector('[data-act="play-story"]');
 if(!stage||!button)return;
 if(middlePlayer.controller===stage&&middlePlayer.audio&&!middlePlayer.audio.paused){
  stopMiddleStory();button.textContent='▶ 장면 재생';return;
 }
 stop();finishPronunciation();localPronunciation.player?.pause();stopMiddleStory();
 const a=new Audio(w.storyAudio);
 middlePlayer.audio=a;middlePlayer.controller=stage;
 a.loop=stage.querySelector('[data-act="story-repeat"]').getAttribute('aria-pressed')==='true';
 a.onended=()=>{if(middlePlayer.audio===a){stopMiddleStory();button.textContent='▶ 다시 재생';}};
 a.play().then(()=>{if(middlePlayer.audio===a&&stage.isConnected){stage.classList.add('is-playing');button.textContent='⏹ 장면 정지';}}).catch(()=>{if(middlePlayer.audio===a){stopMiddleStory();button.textContent='▶ 다시 재생';status.textContent='장면 소리를 재생하지 못했어요.';}});
}
function toggleMiddleRepeat(btn){
 const repeat=btn.getAttribute('aria-pressed')!=='true';
 btn.setAttribute('aria-pressed',String(repeat));btn.textContent=repeat?'구간 반복 켜짐':'구간 반복 꺼짐';
 if(middlePlayer.audio)middlePlayer.audio.loop=repeat;
}
function middleMovie(w){
 return '<section class="middle-movie" aria-label="자체 제작 애니메이션"><div class="middle-episode"><strong>노라와 마일로</strong><span>자체 제작 애니메이션</span></div>'+
 middleScene(w,true)+
 '<div class="clip-replay-controls"><button type="button" class="secondary" data-act="play-story">▶ 장면 재생</button><button type="button" class="secondary" aria-pressed="true" data-act="story-repeat">구간 반복 켜짐</button></div>'+
 '<div class="answer">'+wordTitle(w)+'<p class="complete-meaning">'+esc(w.m)+'</p>'+studyExample(w)+'</div>'+recordControls()+'</section>';
}
