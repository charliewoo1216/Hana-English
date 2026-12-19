"use strict";
(() => {
  const cards = window.TED_DAY1;
  const $ = id => document.getElementById(id);
  const storageKey = 'ted-day1-owner-check-v1';
  let ratings = {};
  try { ratings = JSON.parse(localStorage.getItem(storageKey)||'{}') || {}; } catch {}
  const optionFor = (c) => new Option(`${c.n}. ${c.word}${ratings[c.n] ? ' · '+ratings[c.n] : ''}`,c.n);
  const params = new URL(location.href).searchParams;
  let index = Math.max(0,cards.findIndex(c=>c.n===Number(params.get('word'))));
  for(const c of cards) $('word').add(optionFor(c));
  function el(tag,text,cls) {
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(cls)node.className=cls;
    return node;
  }
  function pair(host, english, korean, key) {
    if(!english || !korean)return;
    const row=el('div',null,'line'), en=el('p'), ko=el('p',korean);
    en.lang='en'; ko.lang='ko';
    const escaped=key.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&');
    const parts=key ? new RegExp('('+escaped+')','i').exec(english) : null;
    if(parts) en.append(english.slice(0,parts.index),el('mark',parts[0]),english.slice(parts.index+parts[0].length)); else en.textContent=english;
    row.append(en,ko); host.append(row);
  }
  function playerURL(base,c,clip){
    const u=new URL(base+c.talk);
    if(clip)u.search=new URLSearchParams({t:c.start,end:c.end,language:'en',muted:'false'});
    else u.search=new URLSearchParams({t:c.start,view:'transcript'});
    return u.href;
  }
  function setIndex(i) {
    index=Math.min(cards.length-1,Math.max(0,i));const c=cards[index];
    $('word').value=c.n; $('prev').disabled=index===0; $('next').disabled=index===cards.length-1;
    const u=new URL(location.href);u.searchParams.set('word',c.n);history.replaceState(null,'',u);
    $('progress').textContent=`${index+1}/${cards.length} · 확인 표시 ${cards.filter(x=>ratings[x.n]).length}개`;
    $('result').textContent='';
    const host=$('card');host.replaceChildren(el('h2',`${c.n}. ${c.word}`),el('p',c.gloss,'sub'));
    if(c.talk){
      const orig=el('a','TED 공식 영상·전체 자막','tiny');orig.href=playerURL('https://www.ted.com/talks/',c,false);orig.target='_blank';orig.rel='noopener noreferrer';
      const video=el('div',null,'video'), iframe=el('iframe');
      iframe.src=playerURL('https://embed.ted.com/talks/',c,true); iframe.title=`TED 원본 검수 · ${c.word}`;
      iframe.allow='fullscreen; encrypted-media; picture-in-picture'; iframe.allowFullscreen=true;
      video.append(iframe);host.append(orig,video);
      const meta=el('p',c.en?`${c.excerpt?'영어 자막 발췌':'영어 자막'} · 한글 직독직해`:'영어 자막은 위 공식 TED 페이지에서 확인해 주세요.','note');
      host.append(meta);
      pair(host,c.leadEn,c.leadKo,'');pair(host,c.beforeEn,c.beforeKo,'');pair(host,c.en,c.ko,c.highlight||c.word);pair(host,c.afterEn,c.afterKo,'');
      if(c.story){const detail=el('details',null,'context');detail.append(el('summary','전체 이야기 요약'),el('p',c.story));host.append(detail);}
    }else{host.append(el('p','공식 TED 자체 플레이어 후보를 아직 찾지 못했습니다.','sub'));}
    host.append(el('p',c.notes,'note'));
    const marks=el('div',null,'marks');
    for(const verdict of ['원음 일치','수정 필요','표시 지우기']){
      const btn=el('button',verdict);btn.type='button';
      if(verdict!=='표시 지우기')btn.setAttribute('aria-pressed',String(verdict===ratings[c.n]));
      btn.onclick=()=>{if(verdict==='표시 지우기')delete ratings[c.n];else ratings[c.n]=verdict;
        try{localStorage.setItem(storageKey,JSON.stringify(ratings))}catch{}
        const current=$('word').options[index];current.textContent=optionFor(c).textContent;
        $('progress').textContent=`${index+1}/${cards.length} · 확인 표시 ${cards.filter(x=>ratings[x.n]).length}개`;
        for(const b of marks.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed',String(b.textContent===ratings[c.n]));
      };
      marks.append(btn);
    }
    host.append(marks);
  }
  $('prev').onclick=()=>setIndex(index-1); $('next').onclick=()=>setIndex(index+1);
  $('word').onchange=()=>setIndex($('word').selectedIndex);
  $('copy').onclick=async()=>{
    const lines=cards.filter(c=>ratings[c.n]).map(c=>`${c.n}. ${c.word}: ${ratings[c.n]}`);
    if(!lines.length){$('result').textContent='표시된 항목이 없습니다.';return;}
    try{await navigator.clipboard.writeText(['고등 COMPLETE 1과 · TED 검수',...lines].join('\n'));$('result').textContent='복사했습니다.'}
    catch{window.prompt('아래 내용을 복사해 주세요.',lines.join('\n'))}
  };
  setIndex(index);
})();
