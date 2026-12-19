(() => {
  const query = new URLSearchParams(location.search);
  const design=query.get('design');
  if(design==='m'){
    document.documentElement.dataset.wlPalette='charcoal-mint';
    return;
  }

  if (!['a','b','c','d','e','f'].includes(design)) return;
  const designNames={a:'매거진',b:'아케이드',c:'스티커 팝',d:'집중 모드',e:'스터디 노트',f:'미션 맵'};
  document.documentElement.dataset.wlDesign=design;
  const css=document.createElement('link');css.rel='stylesheet';css.href='design-review-theme.css?v=1';document.head.append(css);
  const add=()=>{
    const banner=document.createElement('aside');banner.className='wl-des-banner';banner.setAttribute('aria-label','디자인 비교 시안');
    const label=document.createElement('strong');label.textContent=design.toUpperCase()+' · '+designNames[design]+' 미리보기';banner.append(label);
    const embedded=query.get('embed')==='1';
    const a=document.createElement('a');
    a.href=embedded ? location.pathname+'?'+new URLSearchParams([...query].filter(([k])=>k!=='embed')).toString() : 'design-review.html?design='+design;
    a.textContent=embedded?'전체 화면에서 열기 ↗':'← A~F 비교';if(embedded){a.target='_blank';a.rel='noopener';}
    banner.append(a);document.body.prepend(banner);
    if(design==='f'){
      const route=document.createElement('div');route.className='wl-des-route';route.setAttribute('aria-label','한 과의 학습 순서');
      for(const name of ['출발','10번','20번','완료']){const step=document.createElement('span');step.textContent=name;route.append(step);}
      document.querySelector('#studyShell .bar')?.after(route);
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add,{once:true});else add();
})();
