(() => {
 'use strict';
 const form=by('wordSearch'), input=by('wordSearchInput'), menu=by('wordSearchResults'), live=by('wordSearchStatus');
 const normalize=value=>String(value||'').normalize('NFKD').replace(/\p{M}/gu,'').normalize('NFC').toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const compact=value=>normalize(value).replace(/ /g,'');
 const MAX=8;
 let suggestions=[], active=-1;
 function close(){suggestions=[];active=-1;menu.hidden=true;menu.replaceChildren();input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');}
 function label(w){return numberedBook()?w.topic+'과 · '+w.n+'번':'기존 샘플';}
 function rank(w,q){
  const term=normalize(w.w), joined=compact(q);
  if(term===q||(/^\d+$/.test(q)&&Number(q)===w.n)||compact(term)===joined)return 0;
  if(term.startsWith(q)||compact(term).startsWith(joined))return 1;
  if(term.includes(q)||compact(term).includes(joined))return 2;
  return compact(w.m).includes(joined)?3:Infinity;
 }
 function render(){
  close();
  const q=normalize(input.value);
  if(!q){live.textContent='';return;}
  suggestions=items.map(w=>({w,rank:rank(w,q)})).filter(r=>Number.isFinite(r.rank)).sort((a,b)=>a.rank-b.rank).slice(0,MAX);
  input.setAttribute('aria-expanded','true');menu.hidden=false;
  if(!suggestions.length){
   const note=document.createElement('div');note.className='word-search-empty';note.textContent='선택한 교재에 검색 결과가 없습니다.';menu.append(note);live.textContent=note.textContent;return;
  }
  live.textContent='검색 결과 '+suggestions.length+'개';
  for(const [{w},i] of suggestions.map((r,i)=>[r,i])){
   const result=document.createElement('div');result.id='word-search-result-'+i;result.setAttribute('role','option');result.setAttribute('aria-selected','false');result.dataset.index=String(i);
   const term=document.createElement('strong');term.textContent=w.w;result.append(term);
   const meta=document.createElement('span');meta.textContent=label(w)+' · '+w.m;result.append(meta);
   menu.append(result);
  }
 }
 function highlight(i){
  active=(i+suggestions.length)%suggestions.length;
  for(const [n,el] of Array.from(menu.children).entries())el.setAttribute('aria-selected',String(n===active));
  const option=menu.children[active];input.setAttribute('aria-activedescendant',option.id);option.scrollIntoView({block:'nearest'});
 }
 function go(w){
  if(!w||currentUnitTest)return;
  const url=new URL(location.href), q=url.searchParams;
  q.set('book',book);q.set('day',w.topic);q.delete('review');q.delete('script');q.delete('mode');q.delete('view');
  if(w.n)q.set('word',String(w.n));else {q.delete('word');q.set('term',w.w);}
  if(w.n)q.delete('term');
  if(book==='complete'){
   const hasClip=(window['TED_DAY'+w.topic]||[]).some(row=>row.n===w.n);
   if(hasClip)q.set('review','day'+w.topic);
   if(wordMedia==='ted'||wordMedia==='ted-review'){
    wordMedia=hasClip||officialClips.some(x=>x.n===w.n)?'ted':'art';
    if(wordMedia==='ted')q.set('view','ted');
   }
  }else if(book==='middle'&&wordMedia==='official'&&middleYoutubeClips[w.n])q.set('view','official');
  else if(book==='high-basic'&&wordMedia==='open-voa'&&highBasicClips[w.n])q.set('view','official');
  else wordMedia='art';
  history.replaceState(null,'',url);
  mode='study';
  deck=w.topic;by('deck').value=deck;list=filter();idx=list.indexOf(w);reset();draw();
  input.value=w.w;close();live.textContent=w.w+' 카드로 이동했습니다.';
  const heading=card.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  by('studyShell').scrollIntoView({block:'start',behavior:'instant'});
 }
 input.addEventListener('input',e=>{if(!e.isComposing)render();});
 input.addEventListener('compositionend',render);
 input.addEventListener('focus',()=>{if(input.value)render();});
 input.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){close();e.preventDefault();return;}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   if(menu.hidden)render();
   if(suggestions.length){e.preventDefault();highlight(active<0?(e.key==='ArrowDown'?0:suggestions.length-1):active+(e.key==='ArrowDown'?1:-1));}
  }
 });
 menu.addEventListener('click',e=>{const result=e.target.closest('[data-index]');if(result)go(suggestions[Number(result.dataset.index)]?.w);});
 form.addEventListener('submit',e=>{
  e.preventDefault();if(currentUnitTest)return;
  if(menu.hidden)render();
  if(active>=0){go(suggestions[active]?.w);return;}
  if(suggestions.length===1||(suggestions[0]?.rank===0&&suggestions[1]?.rank!==0))go(suggestions[0].w);
  else if(suggestions.length)highlight(0);
 });
 document.addEventListener('click',e=>{if(!form.contains(e.target))close();});
 form.addEventListener('focusout',()=>setTimeout(()=>{if(!form.contains(document.activeElement)&&!form.matches(':hover'))close();},0));
 by('book').addEventListener('change',()=>{input.value='';close();live.textContent='';});
 by('unitStart').addEventListener('click',()=>{
  if(!currentUnitTest)return;close();input.disabled=true;by('wordSearchSubmit').disabled=true;
 });
 unitPanel.addEventListener('click',()=>{
  if(!currentUnitTest){input.disabled=false;by('wordSearchSubmit').disabled=false;}
 });
 const url=new URLSearchParams(location.search);
 if(url.get('book')==='sample'){
  const entry=samples.find(w=>w.w===url.get('term'));
  chooseBook('sample',entry?.topic||url.get('day')||'all');if(entry){idx=list.indexOf(entry);draw();}
 }
})();
