'use strict';
for(const panel of document.querySelectorAll('details[data-player]')){
 const screen=panel.querySelector('.screen');
 panel.addEventListener('toggle',()=>{
  if(!panel.open){screen.replaceChildren();return;}
  for(const other of document.querySelectorAll('details[data-player][open]'))if(other!==panel)other.open=false;
  if(screen.firstChild)return;
  const url=new URL(panel.dataset.player);
  if(url.origin!=='https://www.youtube-nocookie.com'||!/^\/embed\/[A-Za-z0-9_-]{11}$/.test(url.pathname))return;
  const frame=document.createElement('iframe');
  frame.src=url.href;
  frame.title=screen.getAttribute('aria-label')||'공식 동영상';
  frame.allow='encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen=true;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  screen.append(frame);
 });
}
