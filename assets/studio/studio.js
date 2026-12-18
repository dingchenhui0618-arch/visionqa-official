/* One clock per window. Pages keep their DOM state while inactive. */
(() => {
  const catalog = new Map(), scenes = [], deck = document.querySelector('.vs-deck');
  if (!deck) return;
  const q = s => deck.querySelector(s);
  const viewport = q('.vs-scenes'), frame = q('.wb__frame'), head = q('[data-wb-label]');
  const tabs = [...deck.querySelectorAll('[data-wb-tab]')], nav = q('.wb__tabs');
  const indicator = q('.vs-selection'), play = q('.vs-play'), expand = q('.vs-zoom');
  const dialog = document.querySelector('.vs-theater'), anchor = deck.parentNode;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const durations = [7000,9000,8000,10000,8000,7000,8000];
  const photos = {wear:'p01-necklace',gown:'p09-gown',street:'p08-street',toast:'p02-toast',apple:'p04-apple',beauty:'p05-beauty',blackdress:'p07-blackdress',sport:'p11-sport',coffee:'p06-3',outdoor:'p06-4'};
  const img = name => name==='skin' ? '/assets/origin/skin.webp' : photos[name] ? '/assets/img/works-wall-v2/'+photos[name]+'.webp' : '/assets/studio/'+name+'.webp';
  function icon(name,size=16) {
    const node=window.VQIcons[name];
    if (!node) console.warn('Missing studio icon',name);
    return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(node||'')+'</svg>';
  }
  window.VQStudio = {img,icon,go,register:(id,init)=>catalog.set(id,init)};
  let current = -1, paused = media.matches, taken = false, visible = false, elapsed = 0;
  let raf = 0, last = 0, intro = false, playing = false, previewTimer = 0, swap = 0, leaving;
  const emit = (type,detail) => scenes[current]?.root.dispatchEvent(new CustomEvent('vs:'+type,{detail}));
  function paint() {
    indicator.firstElementChild.style.transform='scaleX('+elapsed/durations[current]+')';
    emit('time',elapsed);
  }
  function tick(now) {
    if (!playing) return;
    elapsed += last ? Math.max(0, now-last) : 0;
    last = now;
    if(elapsed>=durations[current]) { go((current+1)%tabs.length); return; }
    paint();
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    const running = (visible||dialog.open) && !document.hidden && !paused && !taken;
    if (running !== playing) { playing=running; emit('play',running); }
    deck.classList.toggle('vs-paused',!running);
    deck.classList.toggle('vs-hidden',document.hidden||(!visible&&!dialog.open));
    const label = paused||taken ? '播放演示' : '暂停演示';
    play.title=label; play.setAttribute('aria-label',label);
    play.innerHTML=icon(paused||taken?'play':'pause',15);
    last=0;
    if (running) raf=requestAnimationFrame(tick);
  }
  function placeTab() {
    const active=tabs[current]; if (!active) return;
    indicator.style.width=active.offsetWidth+'px';
    indicator.style.height=active.offsetHeight+'px';
    indicator.style.transform='translate('+active.offsetLeft+'px,'+active.offsetTop+'px)';
  }
  const animEase = 'cubic-bezier(.22,.79,.22,1)';
  const mark = (root,selector) => {
    const node = (selector && root?.querySelector(selector)) || root?.querySelector('[data-hero]');
    if (!node) return;
    const b=node.getBoundingClientRect(), pic = node.matches('img') ? node : node.querySelector('img');
    if(!b.width || !b.height) return;
    const screen=viewport.getBoundingClientRect();
    if(b.right<=screen.left||b.top>=screen.bottom||b.bottom<=screen.top||b.left>=screen.right)return;
    return {b,src:pic?.currentSrc||pic?.src||node.poster||img('wear')};
  };
  function carry(a,b) {
    if(!a||!b||media.matches) return;
    const ref=viewport.getBoundingClientRect();
    const scale=viewport.clientWidth/ref.width;
    const toLocal = box => ({left:(box.left-ref.left)*scale+'px',top:(box.top-ref.top)*scale+'px',width:box.width*scale+'px',height:box.height*scale+'px'});
    const tile=document.createElement('div');
    tile.className='vs-transfer'; tile.setAttribute('aria-hidden','true');
    for (const m of [a,b]) {const pic=new Image();pic.src=m.src;tile.append(pic);}
    viewport.append(tile);
    const duration=560;
    tile.lastChild.animate([{opacity:0},{opacity:0,offset:.32},{opacity:1}],{duration,fill:'both'});
    const flight=tile.animate([{...toLocal(a.b),opacity:.96,transform:'scale(1)'},{opacity:1,transform:'scale(1.06)',offset:.38},{...toLocal(b.b),opacity:.8,transform:'scale(1)'}],{duration,easing:animEase});
    flight.onfinish=()=>tile.remove();
  }
  function go(id, data={}) {
    if (!catalog.has(id) || id===current) return;
    frame.style.transform='';
    // Keep the outgoing interface behind the shared artwork until the new page is visible.
    leaving?.();
    const old = scenes[current], prev=current;
    hidePreview();
    viewport.querySelectorAll('.vs-transfer,.vs-sheet').forEach(node=>node.remove());
    const source=mark(old?.root,prev===4&&id===5?'.cv-n4 video':null);
    const extra=[];
    if(prev===3&&id===4) {
      extra.push([mark(old.root,'.mk-product img'),'.cv-n0 img'],[mark(old.root,'.mk-looks img'),'.cv-n1 img']);
    }
    const docStart=prev===1&&id===2?old.root.querySelector('.vr-draft')?.getBoundingClientRect():null;
    if(old){
      if(old.root.contains(document.activeElement)) tabs[id].focus({preventScroll:true});
      emit('play',false); playing=false;
      old.api.stop?.();
      if (media.matches) old.root.hidden=true;
      else {
        const node=old.root;
        node.classList.add('vs-leaving');node.inert=true;node.setAttribute('aria-hidden','true');
        node.getAnimations().filter(a=>a.id==='vs-arrive').forEach(a=>a.cancel());
        const exit=node.animate([{opacity:1},{opacity:0}],{duration:335,easing:'ease-in-out',fill:'forwards'});
        leaving=()=>{
          exit.onfinish=null;exit.cancel();node.hidden=true;node.classList.remove('vs-leaving');
          node.inert=false;node.removeAttribute('aria-hidden');leaving=null;
        };
        exit.onfinish=leaving;
      }
    }
    current=id;
    tabs.forEach((tab,i)=>{tab.tabIndex=id===i?0:-1;tab.setAttribute('aria-selected',String(id===i));});
    if(!scenes[id]) {
      const root=q('#vs-page-'+id);root.hidden=false;
      scenes[id]={root,api:catalog.get(id)(root)||{}};
    }
    const {root,api}=scenes[id];
    root.hidden=false;
    head.textContent=tabs[id].lastChild.textContent;
    elapsed=media.matches||paused||taken ? durations[id]-1 : 0;
    api.start?.(data); paint(); placeTab();
    const token=++swap;
    if(prev>=0&&!media.matches){
      const linked = id===prev+1 || (id===3 && prev===6);
      if(linked) {
        carry(source,mark(root,prev===6?'.mk-product img':null));
        extra.forEach(([start,selector])=>carry(start,mark(root,selector)));
        const end=root.querySelector('.mk-speech')?.getBoundingClientRect();
        if (docStart?.width && end?.width){
          const sheet=document.createElement('span'), area=viewport.getBoundingClientRect();
          sheet.className='vs-sheet'; sheet.innerHTML=icon('file-text',22);viewport.append(sheet);
          const scale=viewport.clientWidth/area.width;
          const pos=(b,dy)=>'translate('+((b.left-area.left+b.width/2)*scale-20)+'px,'+((b.top-area.top)*scale+dy)+'px)';
          sheet.animate([{transform:pos(docStart,0),opacity:1},{transform:pos(end,0),opacity:0}],{duration:600,easing:animEase}).onfinish=()=>sheet.remove();
        }
      }
      head.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300,easing:animEase});
      root.getAnimations().forEach(a=>{if(a.id==='vs-arrive')a.cancel()});
      const arrival=root.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:linked?460:300,easing:animEase,id:'vs-arrive'});
      arrival.onfinish=()=>{ if(token===swap)emit('settled',true); };
    }
    sync();
  }
  function manual(id) { taken=true; go(id); sync(); }
  function takeover() { if(!taken) {taken=true;sync();} }
  viewport.addEventListener('pointerdown',takeover,true);
  viewport.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))takeover()});
  deck.addEventListener('pointerleave',e=>{
    if(e.pointerType==='mouse' && taken && !paused && !dialog.open && !deck.querySelector(':focus-visible,input:focus,select:focus') && !viewport.querySelector('[aria-modal=true]:not([hidden])')) {
      taken=false; if(elapsed>durations[current]-1600) elapsed=durations[current]-1800;sync();
    }
  });
  viewport.addEventListener('keydown',takeover,true);
  play.onclick=()=>{
    if(taken||paused){paused=false;taken=false;if(elapsed>=durations[current]-1800){elapsed=0;scenes[current].api.start?.({});paint();}}
    else paused=true;
    sync();
  };
  const tip=q('.vs-preview');
  function hidePreview(){clearTimeout(previewTimer);tip.hidden=true;}
  function preview(i) {
    hidePreview();if(i===current||!matchMedia('(hover: hover)').matches)return;
    previewTimer=setTimeout(()=>{
      tip.firstElementChild.src='/assets/studio/preview-'+i+'.webp?v=origin-1';
      tip.hidden=false;
      const x=tabs[i].offsetLeft+tabs[i].offsetWidth/2;
      tip.style.left=Math.max(102,Math.min(x,nav.offsetWidth-102))+'px';
    },460);
  }
  tabs.forEach((tab,i)=>{
    tab.id='vs-tab-'+i; tab.setAttribute('aria-controls','vs-page-'+i);
    tab.onclick=()=>{hidePreview();manual(i)};
    tab.onpointerenter=()=>preview(i);tab.onpointerleave=hidePreview;
    tab.onkeydown=e=>{
      const next={ArrowRight:(i+1)%7,ArrowLeft:(i+6)%7,Home:0,End:6}[e.key];
      if(next!=null){e.preventDefault();tabs[next].focus({preventScroll:true});manual(next);}
    };
  });
  for(const [dir,delta] of [['prev',6],['next',1]]){
    const btn=q('[data-wb-'+dir+']');btn.innerHTML=icon(delta===1?'chevron-right':'chevron-left',19);
    btn.onclick=()=>manual((current+delta)%7);
  }
  function theater(){
    const opened=dialog.open;
    frame.style.transform='';
    const before=deck.getBoundingClientRect();
    if(opened) {anchor.append(deck);dialog.close();anchor.style.height='';}
    else {anchor.style.height=before.height+'px';dialog.append(deck);dialog.showModal();}
    const after=deck.getBoundingClientRect();
    if(!media.matches)deck.animate([{transform:'translate('+(before.left-after.left)+'px,'+(before.top-after.top)+'px) scale('+before.width/after.width+')'},{transform:'none'}],{duration:430,easing:animEase});
    expand.innerHTML=icon(opened?'maximize-2':'minimize-2',16);
    expand.title=opened?'放大窗口':'还原窗口'; expand.setAttribute('aria-label',expand.title);
    expand.focus({preventScroll:true});placeTab();sync();
  }
  dialog.oncancel=e=>{e.preventDefault();theater()};
  dialog.onclick=e=>{if(e.target===dialog)theater()};
  expand.innerHTML=icon('maximize-2');expand.title='放大窗口';expand.onclick=theater;
  q('.wb__bar').ondblclick=e=>{if(!e.target.closest('button'))theater()};
  frame.onpointermove=e=>{
    if(e.pointerType!=='mouse'||media.matches||dialog.open||e.target.closest('button,input,select,a,video,[role=slider],canvas,svg,[draggable],.vs-page:hover [data-hero]')||current===4){frame.style.transform='';return;}
    const b=frame.parentNode.getBoundingClientRect();
    const x=(e.clientX-b.left)/b.width*2-1,y=(e.clientY-b.top)/b.height*2-1;
    frame.style.transform='perspective(1400px) rotateX('+(-y*1.2)+'deg) rotateY('+(x*1.5)+'deg)';
  };
  frame.onpointerleave=()=>frame.style.transform='';
  // A video explicitly played by a visitor also has to stop off screen.
  const stopVideos = ()=>viewport.querySelectorAll('video').forEach(v=>v.pause());
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)stopVideos();sync() });
  media.addEventListener('change',()=>{paused=media.matches;if(paused){elapsed=durations[current]-1;paint();}sync()});
  new ResizeObserver(placeTab).observe(nav);
  document.addEventListener('DOMContentLoaded',()=>{
    tabs.forEach(tab=>{
      const page=document.createElement('div');
      page.id=tab.getAttribute('aria-controls');page.className='vs-page';page.setAttribute('role','tabpanel');
      page.setAttribute('aria-labelledby',tab.id);page.hidden=true;viewport.append(page);
    });
    go(0);
    new IntersectionObserver(([e])=>{
      visible=e.isIntersecting && e.intersectionRatio>=.15;
      if(!visible&&!dialog.open)stopVideos();
      if(visible&&!intro){intro=true;deck.classList.add('vs-ready');scenes[current]?.api.enter?.()}
      sync();
    },{threshold:[0,.15]}).observe(frame);
  });
})();
