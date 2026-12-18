/* VisionQA · Three short studies of the creation process. Guest demo only. */
(() => {
  'use strict';
  const root = document.querySelector('#pipeline.vqo');
  if (!root) return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const q=(el,s)=>el.querySelector(s), all=(el,s)=>Array.from(el.querySelectorAll(s));
  const icon=(id,size=17)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+window.VQIcons[id]+'</svg>';
  all(document,'.vqo [data-glyph]').forEach(n=>n.innerHTML=icon(n.dataset.glyph));
  const ease='cubic-bezier(.18,.84,.26,1)';
  function motion(node,steps,ms,delay=0){
    if(!node||reduced.matches) return;
    return node.animate(steps,{duration:ms,delay,easing:ease,fill:'backwards'});
  }
  function show(node,delay=0){
    return motion(node,[{opacity:.12,translate:'0 18px'},{opacity:1,translate:'0 0'}],700,delay);
  }
  function monitor(section,change,init){
    let visible=false,first=true;
    function update(){
      const run=visible&&!document.hidden;
      if(run&&first){first=false;init?.()}
      change(run);
    }
    const ob=new IntersectionObserver(([e])=>{
      const next=e.isIntersecting && e.intersectionRatio>.13;
      if(visible!==next){visible=next;update()}
    },{threshold:[0,.14,.32]});
    ob.observe(section);
    document.addEventListener('visibilitychange',update);
    reduced.addEventListener('change',update);
  }
  function playback(video,button,subject,extra){
    const render=()=>{
      button.innerHTML=icon(video.paused?'play':'pause');
      [button,extra].filter(Boolean).forEach(el=>el.setAttribute('aria-label',(video.paused?'播放':'暂停')+subject));
    };
    video.addEventListener('play',render);
    video.addEventListener('pause',render);
    video.addEventListener('ended',render);
    render();
  }
  function options(group,choose) {
    const bs=all(group,'button');
    const select=(id)=>{
      bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===id)); choose(id);
    };
    bs.forEach((b,i)=>b.onclick=()=>select(i));
    return select;
  }
  function wireDialog(dialog,btn,onOpen,onClose){
    btn.onclick=()=>{dialog.showModal();onOpen?.()};
    q(dialog,'button').onclick=()=>dialog.close();
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect();
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
    };
    dialog.onclose=()=>{onClose?.();btn.focus({preventScroll:true})}
  }

  function cut(){
    const $=s=>q(root,s);
    // First presentation frame of each cut in necklace.mp4 (24 fps).
    const shots=[
      ['night',0,'黑绒开场','深色背景先勾出整条珠链的轮廓。'],
      ['macro',32/24,'吊坠特写','切到草莓表面，带出金色的细节。'],
      ['day',57/24,'日光静物','让窗影带出珍珠表面的光泽。'],
      ['berry',79/24,'色彩呼应','把鲜果放在吊坠旁，让两抹红色相遇。'],
      ['wear',106/24,'佩戴收尾','最后回到颈间，交代项链的实际比例。']
    ];
    const movie=$('.cut-main video'), bar=$('.cut-bars'), seek=$('.cut-seek input');
    const layer=$('.cut-frames'), toggle=$('.cut-toggle'), overlay=$('.cut-overlay');
    const path=$('.cut-thread path'), pearls=$('.cut-thread g'), pathLen=path.getTotalLength();
    const dialog=$('.cut-dialog'), big=q(dialog,'video');
    let selected=-1,auto=true,visible=false,first=true,raf=0,delay=0,initTime=2.94;
    const src=k=>k==='wear'?'/assets/img/works-wall-v2/p01-necklace.webp':'/assets/studio/'+k+'.webp';
    const ends=shots.map((_,i)=>shots[i+1]?.[1]||6);
    const cards=shots.map(([key,start,name],i)=>{
      const b=document.createElement('button');
      b.className='cut-frame';b.type='button';b.setAttribute('aria-label','查看第 '+(i+1)+' 镜 · '+name);
      b.innerHTML='<img loading="lazy" alt="" src="'+src(key)+'"><span>0'+(i+1)+'</span>';
      b.onclick=()=>scrub((ends[i]+start)/2);layer.append(b);
      const span=document.createElement('span');span.style.flexGrow=ends[i]-start;bar.append(span);
      return b;
    });
    const track=Array.from(bar.children);
    for(let i=0;i<=78;i++){
      const p=path.getPointAtLength(pathLen*i/78),circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
      circle.setAttribute('cx',p.x);circle.setAttribute('cy',p.y);
      circle.setAttribute('r',3.2+2.7*Math.pow(Math.cos(i*.095),2));pearls.append(circle);
    }
    // Keep beads circular when the curve stretches to a narrow viewport.
    const beads=Array.from(pearls.children);
    new ResizeObserver(([{contentRect:{width,height}}])=>{
      if(!width||!height)return;
      const factor=(width/1260)/(height/450);
      pearls.style.setProperty('--bead-x',1/Math.sqrt(factor));
      pearls.style.setProperty('--bead-y',Math.sqrt(factor));
    }).observe($('.cut-thread'));
    let gleam=-1;
    function paint(t){
      t=Math.max(0,Math.min(t,5.999));
      const id=ends.findIndex(end=>end>t);
      const bead=Math.round(t/6*(beads.length-1));
      if(bead!==gleam){
        beads[gleam]?.classList.remove('lit');
        beads[bead].classList.add('lit');gleam=bead;
      }
      if(selected!==id){
        selected=id;
        cards.forEach((card,i)=>{
          const slot=(i-id+7)%5-2;
          card.style.setProperty('--side',Math.sign(slot));card.dataset.slot=slot;
          card.tabIndex=slot===0?-1:0;
          track[i].classList.toggle('on',id===i);
        });
        $('.cut-slate span').textContent='0'+(id+1)+' / 05';
        $('.cut-slate b').textContent=$('.cut-footer b').textContent=shots[id][2];
        $('.cut-footer p span').textContent=shots[id][3];
        motion($('.cut-footer p'),[{opacity:.32,translate:'0 4px'},{opacity:1,translate:'0 0'}],330);
      }
      seek.value=Math.min(599,Math.round(t*100));
      seek.setAttribute('aria-valuetext',t.toFixed(1)+' 秒，'+shots[id][2]);
      seek.parentElement.style.setProperty('--pos',t/6*100+'%');
      track.forEach((span,i)=>span.style.setProperty('--played',Math.max(0,Math.min(1,(t-shots[i][1])/(ends[i]-shots[i][1])))));
      $('.cut-time b').textContent='00:0'+t.toFixed(1);
    }
    function run(){paint(movie.currentTime);if(!movie.paused&&visible)raf=requestAnimationFrame(run)}
    function prepare(t,play=false){
      initTime=t;
      if(!movie.readyState){
        movie.poster=src(shots[ends.findIndex(end=>end>t)][0]);
        if(movie.networkState!==2){movie.preload='auto';movie.load()}
      }else movie.currentTime=t;
      paint(t);
      if(play)movie.play().catch(()=>{});
    }
    function scrub(t){
      auto=false;clearTimeout(delay);movie.pause();prepare(t);
    }
    movie.onloadedmetadata=()=>{movie.currentTime=initTime};
    movie.onplay=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(run)};
    movie.onpause=()=>cancelAnimationFrame(raf);
    movie.onended=()=>{auto=false;paint(5.999)};
    playback(movie,toggle,'六秒预览片',overlay);
    seek.oninput=()=>scrub(+seek.value/100);
    seek.onpointerdown=()=>{clearTimeout(delay);auto=false;movie.pause()};
    let swiped=false;
    toggle.onclick=overlay.onclick=e=>{
      if(e.currentTarget===overlay&&swiped&&e.detail){swiped=false;return}
      auto=false;clearTimeout(delay);
      if(!movie.paused){movie.pause();return}
      if(movie.ended||movie.currentTime>=5.98||!movie.readyState)prepare(0,true);
      else movie.play().catch(()=>{});
    };
    let pointer;
    overlay.onpointerdown=e=>{swiped=false;pointer=e.clientX;overlay.setPointerCapture(e.pointerId)};
    overlay.onpointerup=e=>{
      if(Math.abs(e.clientX-pointer)<24)return;
      const i=(selected+(pointer>e.clientX?1:4))%5;
      scrub((shots[i][1]+ends[i])/2);
      swiped=true;
    };
    wireDialog(dialog,$('.cut-focus'),()=>{
      auto=false;clearTimeout(delay);movie.pause();
      big.currentTime=movie.currentTime>=5.98?0:(movie.readyState?movie.currentTime:initTime);
      big.play().catch(()=>{});
    },()=>{big.pause();scrub(Math.min(5.99,big.currentTime))});
    paint(initTime);
    monitor($('.cut-bay'),active=>{
      visible=active;clearTimeout(delay);
      if(!active){movie.pause();big.pause();return}
      if(auto&&!reduced.matches&&!dialog.open){
        delay=setTimeout(()=>{if(first){prepare(0,true);first=false}else movie.play().catch(()=>{})},first?1400:120);
      }
    },()=>{
      show($('.o-head'));
      cards.forEach((b,i)=>{
        const angle=+b.dataset.slot;
        if(angle)motion(b,[{transform:'translate3d(0,0,0) rotate(0) scale(.76)',opacity:.1},{transform:getComputedStyle(b).transform,opacity:getComputedStyle(b).opacity}],1100,120+Math.abs(angle)*85)
      });
      motion($('.cut-main'),[{scale:.84,opacity:.5},{scale:1,opacity:1}],930);
      Array.from(pearls.children).forEach((p,i)=>motion(p,[{opacity:0,translate:'0 -11px'},{opacity:1,translate:'0 0'}],500,i*13));
      show($('.cut-console'),350);
    })
  }

  function plan(){
    const section=document.querySelector('#replicate'),$=s=>q(section,s);
    const box=$('.plan-view'),video=$('.plan-camera video'),play=$('.plan-play');
    const ratios=['9:16','1:1','16:9'],formats=['竖版','方形','横版'],times=[5,10,15];
    const words=['先停在眉眼，让视线成为开场。','光从鼻梁扫到颧骨，交代面部轮廓。','在脸颊处收尾，保留皮肤的细节。'];
    const segments=all(section,'.plan-strip button'),dialog=$('.o-modal'),data=$('[data-copy]');
    const spec=JSON.parse(data.dataset.copy);
    let ratio=0,length=2,part=0,visible=false,autoplay=true,timer,cycle=0,cycleTimer,free=true;
    function size(){
      const w=box.clientWidth,h=box.clientHeight,s=ratios[ratio].split(':'),ar=s[0]/s[1];
      const final=Math.min(w*.84,h*(w<460 ? .79 : .86)*ar);
      box.style.setProperty('--cw',final+'px');
      box.style.setProperty('--ch',final/ar+'px');
    }
    function coefficients(){
      const n=times[length];
      return [[1,2,2],[3,4,3],[4,6,5]][length].map((a,i)=>({sec:a,at:i===0?0:i===1?[1,3,4][length]:n-a}));
    }
    function update(){
      const n=times[length],periods=coefficients();
      $('.plan-scale').textContent=ratios[ratio];$('[data-format]').textContent=formats[ratio];
      $('[data-length]').textContent=n+' 秒';
      $('.plan-counter').textContent='00 — '+String(n).padStart(2,'0')+' s';
      segments.forEach((b,i)=>{b.style.flexGrow=periods[i].sec+.8;q(b,'small').textContent=periods[i].sec+' s'});
      spec.intent.targetDurationSec=n;
      spec.intent.ratios=[ratios[ratio]];
      data.dataset.copy=JSON.stringify(spec);
      $('.o-spec code').textContent=JSON.stringify(spec,null,2);
      $('.plan-summary').textContent=ratios[ratio]+'  ·  '+n+' 秒  ·  三个镜头';
      $('.plan-steps').innerHTML=periods.map(({at,sec},i)=>'<li><b>'+at+' – '+(at+sec)+' 秒 · '+q(segments[i],'b').textContent+'</b><p>'+words[i]+'</p></li>').join('');
      size();
    }
    function stop(){free=false;clearTimeout(cycleTimer)}
    function flash(n){
      box.classList.add('sizing');clearTimeout(timer);
      timer=setTimeout(()=>box.classList.remove('sizing'),700);
      motion(n,[{color:'#e8bb87'},{color:'#f4f3f1'}],750);
    }
    const format=options($('[data-ratios]'),i=>{ratio=i;update();flash($('[data-format]'))});
    options($('[data-seconds]'),i=>{length=i;update();flash($('[data-length]'))});
    const setPose=()=>{video.currentTime=[2.43,1.3,.58][part]};
    const focus=options($('.plan-strip'),i=>{
      part=i;video.style.setProperty('--focus',['29%','49%','62%'][i]);
      if(video.readyState)setPose();
      else{video.onloadedmetadata=setPose;video.preload='auto';if(video.networkState!==2)video.load()}
      flash($('.plan-text span'));
    });
    section.addEventListener('pointerdown',stop,true);
    section.addEventListener('focusin',stop);
    new ResizeObserver(size).observe(box);
    update();
    playback(video,play,'美妆素材');
    play.onclick=()=>{autoplay=video.paused;if(autoplay)video.play().catch(()=>{});else video.pause()};
    wireDialog(dialog,$('.plan-open'),()=>video.pause(),()=>{if(autoplay&&visible&&!reduced.matches)video.play().catch(()=>{})});
    function tour(){
      if(!free||!visible||reduced.matches||cycle>2)return;
      cycleTimer=setTimeout(()=>{
        if(!free||!visible||reduced.matches)return;
        format([1,2,0][cycle]);focus([1,2,0][cycle]);cycle++;tour()
      },cycle===0?2800:2450);
    }
    monitor($('.plan-light'),v=>{
      visible=v;clearTimeout(cycleTimer);
      if(!v||reduced.matches||dialog.open){video.pause();return}
      if(autoplay)video.play().catch(()=>{});
      tour();
    },()=>{
      show($('.plan-words h2'));show($('.plan-text'),130);
      motion($('.plan-camera'),[{clipPath:'inset(49% 0)'},{clipPath:'inset(0 0)'}],880,60);
      segments.forEach((b,i)=>show(b,310+i*100));
    });
  }
  function review(){
    const section=document.querySelector('#compliance'), $=s=>q(section,s);
    const field=$('.check-field input'),out=$('.check-campaign b'),list=$('.check-hits'),header=$('.check-summary');
    const initial=field.value,alt='黑色长裙，细肩带设计',platforms=['douyin','xiaohongshu','shipinhao'];
    const film=$('.check-film video'),play=$('.check-play'),frames=$('.sample-frames');
    let site=0,active=0,mode=0,hits=[],sample=0,request=null,underReview=false;
    const tips=['先核对开场的服装与环境。','观察帽子和上衣的细节。','查看人物动作，留意手里的服装。','近景里能看到哪些文字与标识？','回到最后一帧，核对商品呈现。'];
    function connect(){
      const svg=$('.check-connect'),mark=q(out,'.focus'),target=list.children[active];
      svg.style.visibility='hidden';
      if(!mark||!target||mode||innerWidth<=700)return;
      const r=svg.getBoundingClientRect(),m=mark.getBoundingClientRect(),a=target.getBoundingClientRect();
      if(!r.width||!m.width)return;
      const x=m.right-r.left+6,y=m.top+m.height*.5-r.top;
      const x2=a.left-r.left-13,y2=a.top+27-r.top;
      const mid=x+(x2-x)*.68;
      const path=q(svg,'path');
      path.setAttribute('d','M'+x+' '+y+' C'+mid+' '+y+' '+mid+' '+y2+' '+x2+' '+y2);
      all(svg,'circle').forEach((el,i)=>{el.setAttribute('cx',i?x2:x);el.setAttribute('cy',i?y2:y)});
      svg.style.visibility='visible';
    }
    function text(){
      const value=field.value;
      out.replaceChildren();
      out.classList.toggle('long',value.length>10);
      if(!hits.length){out.textContent=value||'写一句你的文案'}
      else{
        const term=hits[active].term,at=value.indexOf(term);
        const em=document.createElement('em');em.textContent=term;em.className='focus';
        out.append(value.slice(0,at),em,value.slice(at+term.length));
      }
      all(list,'button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===active));
      connect();
    }
    function pick(i){active=i;text()}
    function scan(){
      motion($('.check-scan'),[{top:'0%',opacity:0},{top:'14%',opacity:1,offset:.16},{top:'86%',opacity:1,offset:.8},{top:'100%',opacity:0}],1070)
    }
    function check(animate=false){
      const value=field.value;
      hits=window.VQCopyCheck(value,platforms[site]);active=0;
      $('.check-field small').textContent=value.length+' / 24';
      const empty=!value.trim();
      header.classList.toggle('clear',!hits.length&&!empty);
      header.innerHTML=icon(empty?'square-pen':hits.length?'circle-alert':'circle-check',22)+(empty?'试写一句文案':hits.length?'命中 '+hits.length+' 项示例规则':'未命中示例规则');
      list.replaceChildren();
      if(hits.length){
        hits.forEach(({term,title,basis,fix},i)=>{
          const b=document.createElement('button');b.type='button';
          b.innerHTML='<b>'+title+'<em>'+term+'</em></b><span>'+basis+fix+'</span>';
          b.onclick=b.onmouseenter=b.onfocus=()=>pick(i);
          list.append(b);
          if(animate)show(b,i*95)?.addEventListener('finish',connect);
        });
      } else{
        const p=document.createElement('p');
        p.innerHTML=empty?'<b>可以试试「同款」或「唯一」。</b>键入文字，看看不同平台的示例规则会怎样提示。':value===alt?'<b>从价格比较，回到裙子的设计。</b>本次示例未再匹配到风险词。发布前，请核实款式、材质和宣传依据。':'<b>请继续核对实际商品信息。</b>本次仅匹配少量示例词，结果不代表平台审核通过。';
        list.append(p);
      }
      $('.check-fix').innerHTML=(value===alt?'对照原文':'换成设计细节')+icon('arrow-right');
      text();
    }
    field.addEventListener('compositionstart',()=>underReview=true);
    field.addEventListener('compositionend',()=>{underReview=false;check()});
    field.oninput=()=>{if(!underReview)check()};
    $('.check-fix').onclick=()=>{
      field.value=field.value===alt?initial:alt;check(true);scan();show(out)
    };
    $('.check-reset').onclick=()=>{field.value=initial;check(true);scan()};
    options($('.check-platform'),i=>{site=i;check(true);scan()});
    new ResizeObserver(connect).observe($('.check-body'));
    $('.check-body').addEventListener('animationend',connect);
    document.fonts.ready.then(connect);
    window.addEventListener('resize',connect,{passive:true});
    const marks=[.125,.775,1.425,2.075,2.725];
    marks.forEach((t,i)=>{
      const b=document.createElement('button');b.type='button';
      b.innerHTML='<img loading="lazy" src="/assets/origin/style-'+i+'.webp" alt=""><span>'+t.toFixed(2)+' s</span>';
      b.setAttribute('aria-label','查看 '+t.toFixed(2)+' 秒采样帧');
      frames.append(b);
    });
    function updateFrame(i,t){
      sample=i;
      Array.from(frames.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      $('.sample-tip').textContent='0'+(i+1)+' / 05　'+tips[i];
      $('.sample-track i').style.left=(t/3*100)+'%';
      $('.check-time').textContent=t.toFixed(2)+' s';
    }
    const select=options(frames,i=>{
      film.pause();request=marks[i];
      if(film.readyState)film.currentTime=request;
      else{film.poster='/assets/origin/style-'+i+'.webp';film.preload='auto';if(film.networkState!==2)film.load()}
      updateFrame(i,request);
    });
    film.onloadedmetadata=()=>{if(request!=null)film.currentTime=request};
    playback(film,play,'服饰短片');
    play.onclick=()=>{if(film.paused){request=null;if(film.ended)film.currentTime=0;film.play().catch(()=>{})}else film.pause()};
    film.ontimeupdate=()=>{
      if(!film.paused||film.ended)updateFrame(Math.min(4,Math.max(0,Math.round((film.currentTime-.125)/.65))),film.currentTime)
    };
    options($('.check-tabs'),i=>{
      mode=i;
      $('.check-poster').hidden=$('.check-text').hidden=!!i;
      $('.check-film').hidden=$('.check-samples').hidden=!i;
      if(i){select(sample);Array.from(frames.children).forEach((b,id)=>show(b,id*58))}
      else {film.pause();scan();requestAnimationFrame(connect)}
      connect()
    });
    check();
    monitor($('.check-body'),visible=>{if(!visible)film.pause()},()=>{
      show($('.o-head'));scan();connect();
      const path=$('.check-connect path');
      if(path.hasAttribute('d')){
        const len=path.getTotalLength();
        motion(path,[{strokeDasharray:String(len),strokeDashoffset:len},{strokeDasharray:String(len),strokeDashoffset:0}],780,500)
      }
      all(list,'button').forEach((node,i)=>show(node,520+120*i));
    });
  }
  cut();
  plan();
  review();
})();

