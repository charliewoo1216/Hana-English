(() => {
  const params=new URLSearchParams(location.search);
  if (params.has('design')) return; // Fixed links are intentionally unchanged.
  const key='hana-wordlab-appearance-v1';
  let current='charcoal-mint';
  try{const saved=localStorage.getItem(key);if(saved==='classic'||saved==='charcoal-mint') current=saved;}catch{}
  const set=(style,remember)=>{
    current=style;
    if(style==='charcoal-mint') document.documentElement.dataset.wlPalette='charcoal-mint';
    else delete document.documentElement.dataset.wlPalette;
    if(remember){try{localStorage.setItem(key,style)}catch{}}
    for(const b of document.querySelectorAll('[data-wordlab-appearance]')){
      b.setAttribute('aria-pressed',String(b.dataset.wordlabAppearance===style));
    }
  };
  set(current,false);
  const mount=()=>{
    const intro=document.querySelector('main .intro');if(!intro)return;
    const c=document.createElement('div');c.className='wl-palette-picker';c.setAttribute('role','group');c.setAttribute('aria-label','화면 색상');
    const label=document.createElement('span');label.textContent='화면 색상';label.setAttribute('aria-hidden','true');c.append(label);
    for (const [v,l] of [['charcoal-mint','차콜·민트'],['classic','밝은 화면']]){
      const b=document.createElement('button');b.type='button';b.textContent=l;b.dataset.wordlabAppearance=v;b.setAttribute('aria-pressed',String(current===v));b.addEventListener('click',()=>set(v,true));c.append(b);
    }
    intro.after(c);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
