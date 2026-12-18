(function discovery(){
  // A reference keeps its own subject when it moves from the radar into a room.
  const subjects={
    jewelry:['珍珠项链','首饰创意组','怎么拍出草莓吊坠的夏日感？','用草莓的红色做呼应。日光拍珍珠的光泽，夜幕拍吊坠的轮廓。','参考 @图1，拍一组夏日珍珠项链。日光与夜幕各一张。','把一颗草莓，戴进夏天。'],
    skin:['肌肤光影','美妆创意组','近距离拍肤质，光线怎么走？','从眼角开始，让柔光顺着颧骨移到脸颊，保留自然纹理。','参考 @图1，拍一段侧脸特写。镜头轻推，保留肌肤质感。','光落在脸颊，留住真实肌理。'],
    beauty:['春日妆容','美妆创意组','怎么突出侧脸的妆容？','用白色发饰衬出腮红，留一点侧影，眼妆和唇色就更清楚了。','参考 @图1，拍一张侧脸妆容照，保留白色发饰与清淡唇色。','一抹春色落在脸颊。'],
    fashion:['穿搭造型','穿搭创意组','这身造型怎么拍更有层次？','先交代全身轮廓，再靠近衣领和面料，让细节说话。','参考 @图1，保留服装配色与剪裁，拍全身造型和面料特写。','从衣角的褶皱，看见剪裁。'],
    coffee:['晨间破壁机','家电创意组','怎么让人一眼看懂这台破壁机？','把机器放在晨光里，镜头从杯身移到面板，留出左侧文案位。','参考 @图1，拍晨光中的破壁机，保留杯身刻度与面板布局。','把清晨的阳光，装进一杯热饮。'],
    outdoor:['露营推车','户外创意组','满载的推车，怎么拍出户外感？','用低机位带出轮胎和草地，向上看到车里的折叠椅，最后留出远山。','参考 @图1，在草地拍满载的露营推车，保留车架、轮胎和拉杆。','把一个周末，装进一辆车。']
  };
  const groupFor=key=>['skin','beauty'].includes(key)?1:family(key)==='fashion'?2:0;
  const family=key=>['gown','blackdress','sport','street'].includes(key)?'fashion':Object.hasOwn(subjects,key)?key:'jewelry';
  const project=key=>subjects[family(key)];
  const shots={
    skin:[['从眼神入画','先看到睫毛和眉形。'],['侧光交代轮廓','顺着颧骨，观察明暗交界。'],['保留肌理','镜头移到脸颊，避免过度磨皮。'],['回到侧脸','留出呼吸感，结束在自然光里。']],
    beauty:[['从发饰入画','先用白色建立亮点。'],['转向眼妆','沿着眉骨交代侧脸轮廓。'],['突出腮红','用柔光保留脸颊的色彩层次。'],['回到人物','让发饰与浅色衣领形成呼应。']],
    fashion:[['交代轮廓','从人物和环境的关系开始。'],['突出上装','靠近肩线，观察领口的剪裁。'],['看面料细节','从衣褶与明暗里读出材质。'],['完整造型','拉开距离，交代整套搭配。']],
    coffee:[['晨光入画','浅色背景先交代早餐场景。'],['杯身与手柄','顺着弧线读出破壁机的外形。'],['推近面板','靠近底座，交代按键布局。'],['回到商品全景','左侧留白，给文案留位置。']],
    outdoor:[['先看远山','蓝天和草地交代目的地。'],['揭晓推车','把视线引到车里的露营装备。'],['低机位看车轮','让轮胎与地面的接触清晰可见。'],['拉远看装载','用整车构图交代容量与尺寸。']],
    jewelry:[['一抹红引出吊坠','先让观众猜主角。'],['中景交代项链比例','展示珍珠在自然光下的光泽。'],['切到草莓的金色小籽','沿着珠链靠近，停在吊坠表面。'],['打开丝绒礼盒','拉远至整套礼盒，呼应开场的红色。']]
  };
  const positions={
    skin:['35% 32%','30% 41%','0% 47%','50% 50%'],
    beauty:['74% 33%','32% 37%','40% 51%','50% 50%'],
    coffee:['55% 30%','68% 40%','66% 75%','50% 50%'],
    outdoor:['46% 15%','58% 51%','43% 84%','50% 50%'],
    fashion:['50% 42%','50% 32%','50% 58%','50% 50%']
  };
  function radar(){
  const {register,img,icon,go}=window.VQStudio;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  register(0,root=>{
    const q=s=>root.querySelector(s);
    const data=[
      ['wear','夏日里的第一颗草莓',3280,1206,15],
      ['skin','光落在脸颊的瞬间',3180,1890,12],
      ['gown','日光下的碎花裙',2960,1395,13],
      ['gift','礼盒开箱的三个镜头',1960,1862,20],
      ['coffee','清晨，一杯热饮',2760,1280,18],
      ['outdoor','把周末装进露营车',2650,1620,14],
      ['street','城市漫游，双人穿搭',2610,1487,18],
      ['beauty','春日妆容的侧影',1564,1377,16],
      ['blackdress','黑裙与复古光影',2230,942,16],
      ['sport','运动穿搭的轻盈感',1880,1160,14],
      ['night','一束光拍出夜幕橱窗',2320,1450,18],
      ['day','阳光下的珍珠光泽',2836,925,12],
      ['berry','用水果搭出夏日影棚',1820,1278,14]
    ];
    const topics=['精选作品','珍珠项链','时尚穿搭','美妆人像','家电与户外'];
    const groups=[[0,1,2,4,5],[0,3,10,11,12],[2,6,8,9],[1,7],[4,5]];
    // Keep each topic accessible with either platform filter.
    const site=id=>id===7?1:id===8?2:1+id%2;
    let topic=0,platform=0,metric=2,selected=0,autoplay=true,phase=0,showShot;
    const platforms=['全部平台','抖音','小红书'];
    const dial=`<svg viewBox="0 0 440 440" aria-hidden="true" class="vd-dial">
      <defs><radialGradient id="vd-pulse"><stop stop-color="white" stop-opacity=".26"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs>
      <g fill="none" stroke="white" stroke-width=".75">
        ${[38,76,114,152,190,217].map((r,i)=>`<circle cx="220" cy="220" r="${r}" opacity="${.33-i*.032}"/>`).join('')}
        <circle cx="220" cy="220" r="184" stroke-width="6" stroke-dasharray="1 7.028" opacity=".38"/>
        ${Array.from({length:8},(_,i)=>`<path d="M 0 220H440" transform="rotate(${i*22.5} 220 220)" stroke-dasharray="3 5" opacity=".21"/>`).join('')}
      </g>
      ${[[183,167],[306,128],[158,277],[84,188],[339,254],[223,78],[344,183]].map(([x,y],i)=>`<g class="vd-ping" style="animation-delay:${i*.52}s"><circle cx="${x}" cy="${y}" r="28" fill="url(#vd-pulse)"/><circle cx="${x}" cy="${y}" r="8" stroke="white" stroke-opacity=".52" fill="none"/><circle cx="${x}" cy="${y}" r="3.6" fill="white"/></g>`).join('')}
      <path d="M216 220h8m-4-4v8" stroke="white"/></svg>`;
    root.innerHTML=`<section class="vd">
      <div class="vd-head">
        <div class="vd-scope">${dial}<div></div></div>
        <div class="vd-query">
          <div class="vd-intro"><h3>今天想看什么？</h3><span>爆款雷达</span></div>
          <div class="vd-search">
            <div class="vd-sites">${platforms.map((l,i)=>`<button data-site="${i}">${l}</button>`).join('')}</div>
            <div class="vd-words">${icon('search',17)}<select aria-label="选择示例选题">${topics.map(l=>`<option>${l}</option>`).join('')}</select>${icon('chevron-down',14)}</div>
            <button class="vd-run">搜索</button>
          </div>
        </div>
      </div>
      <div class="vd-sub"><h4>热门参考</h4><span>示例数据</span><div>${['按点赞','按收藏'].map((l,i)=>`<button data-sort="${i+2}">${l}</button>`).join('')}</div></div>
      <div class="vd-grid"></div>
      <div class="vd-break" hidden></div>
    </section>`;
    const grid=q('.vd-grid'), detail=q('.vd-break');
    function mark(id){
      root.querySelector('[data-hero]')?.removeAttribute('data-hero');
      root.querySelector(`[data-card="${id}"] img`)?.setAttribute('data-hero','');
    }
    function refresh(action=''){
      const old=new Map([...grid.children].map(node=>[node,node.getBoundingClientRect()]));
      root.querySelectorAll('[data-site]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.site)===platform));
      root.querySelectorAll('[data-sort]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.sort)===metric));
      const ids=groups[topic].slice().sort((a,b)=>data[b][metric]-data[a][metric]);
      const picks=ids.filter((id)=>!platform||platform===site(id));
      for(const btn of grid.querySelectorAll('button'))if(!picks.includes(+btn.dataset.card))btn.remove();
      picks.forEach((id,i)=>{
        const [photo,title,likes,saves,seconds]=data[id];
        let btn=grid.querySelector(`[data-card="${id}"]`);
        if(!btn) {
          btn=document.createElement('button');
          btn.dataset.card=id;
          btn.dataset.ref=photo;
          btn.innerHTML=`<span class="vd-photo"><img src="${img(photo)}" draggable="false" alt="${title}"><small>00:${seconds}</small><i>${icon('clapperboard',14)}拆解</i></span>
            <strong>${title}</strong><span class="vd-meta">${platforms[site(id)]}<b></b></span><span class="vd-idea">${project(photo)[5]}</span>`;
        }
        btn.querySelector('b').innerHTML=icon(metric===2?'heart':'bookmark',14)+(metric===2?likes:saves).toLocaleString('en-US');
        btn.setAttribute('aria-label','拆解 · '+title);grid.append(btn);
      });
      selected=picks[0];mark(selected);
      grid.dataset.size=picks.length;
      if(action)grid.scrollLeft=0;
      if(reduce.matches)return;
      if(action==='scan') {
        q('.vd-scope>div').animate([{transform:'rotate(-160deg)'},{transform:'rotate(200deg)'}],{duration:1100,easing:'ease-out'});
      }
      [...grid.children].forEach((btn,i)=>{
        const a=old.get(btn),b=btn.getBoundingClientRect();
        if(action==='sort'&&a)btn.animate([{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],{duration:470,easing:'cubic-bezier(.2,.8,.25,1)'});
        else if(action)btn.animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:410,delay:i*86,fill:'backwards',easing:'ease-out'});
      });
    }
    function openCard(id){
      selected=id;
      const [cover,title,,,seconds]=data[id],kind=family(cover),script=shots[kind];
      const frames=kind==='jewelry'?[cover,'wear','macro','gift']:Array(4).fill(cover);
      const names=['开场钩子','主体展示','细节特写','结尾收束'];
      const crop=i=>kind==='jewelry'?'':`style="--zoom:${(kind==='skin'?[1.25,1.45,2.35,1]:[1.18,1.52,2.12,1])[i]};--focus:${positions[kind][i]}"`;
      const cuts=[0,3,Math.floor(seconds*.53),seconds-3,seconds];
      root.querySelector('[data-hero]')?.removeAttribute('data-hero');
      detail.innerHTML=`<div class="vd-detail-title"><button class="vd-back">${icon('arrow-left')}返回</button>拆解作品<span>示例分镜</span></div>
        <div class="vd-detail-body">
          <div class="vd-cover"><img data-hero src="${img(cover)}" alt="${title}"><strong>${title}</strong></div>
          <div class="vd-script"><h4>从画面到分镜</h4><p>选择一个镜头，看看画面为什么这样安排。</p>
            <div class="vd-shots">${names.map((name,i)=>`<button data-shot="${i}"><span><img ${crop(i)} alt="" src="${img(frames[i])}"></span><b>${name}</b><small>${cuts[i]} – ${cuts[i+1]}s</small></button>`).join('')}</div>
            <div class="vd-why"></div><button class="vd-room">进入创意小组 ${icon('arrow-right')}</button>
          </div>
        </div>`;
      detail.hidden=false;
      for(const el of [...q('.vd').children])if(el!==detail)el.inert=true;
      const shot=i=>{
        detail.querySelectorAll('[data-shot]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
        q('.vd-why').innerHTML=`<b>${script[i][0]}</b><span>${script[i][1]}</span>`;
        const image=q('.vd-cover img');
        image.src=img(frames[i]);
        image.alt=title+' · '+names[i];
        image.style.cssText=q(`[data-shot="${i}"] img`).style.cssText;
        if(!reduce.matches)image.animate([{opacity:.71},{opacity:1}],{duration:360,easing:'ease-out'});
      };
      detail.querySelectorAll('[data-shot]').forEach((btn,i)=>btn.onclick=()=>shot(i));
      showShot=shot;shot(0);
      q('.vd-back').onclick=()=>{closeCard();grid.querySelector(`[data-card="${id}"]`)?.focus({preventScroll:true})};
      q('.vd-room').onclick=()=>go(1,{reference:cover});
      if(!autoplay)q('.vd-back').focus({preventScroll:true});
      if(!reduce.matches)detail.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:300});
    }
    function closeCard(){
      detail.hidden=true;detail.replaceChildren();
      for(const el of [...q('.vd').children])el.inert=false;
      mark(selected);
    }
    root.addEventListener('click',e=>{
      autoplay=false;
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-site')) {platform=+b.dataset.site;refresh('scan');}
      if(b.hasAttribute('data-sort')) {metric=+b.dataset.sort;refresh('sort');}
      if(b.matches('.vd-run'))refresh('scan');
      if(b.hasAttribute('data-card'))openCard(+b.dataset.card);
    },true);
    q('select').onchange=e=>{autoplay=false;topic=e.target.selectedIndex;refresh('scan')};
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!detail.hidden){e.preventDefault();q('.vd-back').click()}});
    root.addEventListener('vs:time',e=>{
      if(!autoplay||reduce.matches)return;
      if(e.detail===0){phase=0;if(!detail.hidden)closeCard();}
      const maxScroll=grid.scrollWidth-grid.clientWidth;
      if(!phase&&maxScroll>1&&e.detail<=4100){
        const progress=Math.min(1,Math.max(0,(e.detail-1050)/2600));
        grid.scrollLeft=maxScroll*(1-Math.cos(progress*Math.PI))/2;
      }
      if(!phase&&e.detail>4100&&e.detail<6600){phase=1;openCard(selected);}
      if(phase>0&&phase<4&&e.detail>4300+phase*490){showShot(phase++);}
    });
    grid.addEventListener('pointerdown',()=>{autoplay=false});
    refresh();
    return {enter(){if(autoplay)refresh('scan')},start(){if(autoplay){phase=0;closeCard();refresh('scan')}},stop(){}};
  });
  }
  radar();
  function room(){
  const {register,icon,img,go}=window.VQStudio;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  register(1,root=>{
    const q=s=>root.querySelector(s);
    let active=0, manual=false, clicks=0, reset, relax, run, handoff, tick=-1;
    const people=[
      ['Claude Code','claude.svg','策划选题','提出两种拍摄思路'],
      ['Codex','openai.svg','整理草稿','提交了创作草稿'],
      ['DeepSeek','deepseek.svg','文案编辑','精简了商品描述']
    ];
    const rooms=[
      [...project('wear').slice(1,5),'wear'],
      ['美妆分镜组',...project('skin').slice(2,5),'skin'],
      ['穿搭文案组','如何把「最美的裙子」写得更具体？','写出碎花、裙摆和日光，让人能想象上身后的样子。','参考 @图1，拍碎花裙在窗边的造型，画面保留自然光。','gown']
    ];
    const face=i=>`<img class="vr-face" src="/assets/img/agents/${people[i][1]}" alt="">`;
    const who=i=>`<button class="vr-who" data-who="${i}">${face(i)}${people[i][0]}</button>`;
    root.innerHTML=`<div class="vr">
      <aside><h3>智能体接入</h3><div class="vr-rooms">${rooms.map(([name,,,,cover],i)=>`<button data-room="${i}"><img src="${img(cover)}" alt=""><span>${name}<small>${i===0?'3 个智能体':'2 个智能体'}</small></span></button>`).join('')}</div>
        <div class="vr-foot">${icon('shield-check',17)}仅讨论和草稿</div>
      </aside>
      <section>
        <div class="vr-top"><b></b><div class="vr-roster"></div><button class="vr-pair">${icon('plus',15)}接入智能体</button></div>
        <div class="vr-rail"><button class="vr-crab" aria-label="小螃蟹"><span>我也在工作。</span><img src="/assets/img/agents/crab.webp" draggable="false" alt="">${icon('file-text',16)}</button></div>
        <div class="vr-thread" aria-live="polite"></div>
        <div class="vr-note" hidden></div>
        <div class="vr-pop" hidden></div>
        <div class="vr-compose"><button class="vr-at" aria-label="提及智能体">${icon('at-sign',17)}</button><span>选择智能体，试试协作起草</span><button class="vr-replay" aria-label="重播房间对话" title="重播房间对话">${icon('rotate-ccw',16)}</button></div>
      </section>
    </div>`;
    const section=q('.vr section'),crab=q('.vr-crab'),thread=q('.vr-thread'),pop=q('.vr-pop'),note=q('.vr-note');
    const members=()=>active===0?[0,1,2]:active===1?[0,1]:[1,2];
    function showRoom(){
      const [name,question,answer,copy,photo]=rooms[active];
      root.querySelectorAll('[data-room]').forEach((btn,i)=>{
        btn.querySelector('img').src=img(rooms[i][4]);
        btn.querySelector('span').firstChild.nodeValue=rooms[i][0];
        btn.setAttribute('aria-pressed',i===active);
      });
      q('.vr-roster').innerHTML=members().map(i=>`<button data-who="${i}" aria-label="${people[i][0]}">${face(i)}</button>`).join('');
      q('.vr-top b').textContent=name;
      thread.innerHTML=`<div class="vr-ask"><span>${question}</span><img src="${img(photo)}" data-hero alt="${project(photo)[0]}参考图"></div>
        <div class="vr-reply">${who(active===2?2:0)}<div class="vr-msg"><span>${answer}</span><i></i></div></div>
        <div class="vr-drafter">${who(1)}<div class="vr-draft"><div>${icon('file-text',17)}<b>创作草稿</b><small>${photo==='skin'?'生视频':'生图'}</small></div><p>${copy}</p><button class="vr-send">送到快捷创作 ${icon('arrow-right',14)}</button></div></div>`;
      q('.vr-compose span').textContent='选择智能体，试试协作起草';
      thread.scrollTop=0;pop.hidden=true;
    }
    function state(n){
      if(tick===n)return;tick=n;
      section.dataset.step=n;
      q('.vr-reply').hidden=n<1;
      q('.vr-drafter').hidden=n<3;
      q('.vr-msg span').hidden=n===1;q('.vr-msg i').hidden=n!==1;
      note.textContent='Codex 已加入房间';note.hidden=n!==0;
      crab.classList.toggle('vr-pick',n===4);
      if(!reduced.matches&&n===3)q('.vr-draft').animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:340});
    }
    function story(ms){state(ms<1050?0:ms<2180?1:ms<3620?2:ms<5690?3:4)}
    function complete(){clearInterval(run);manual=true;state(4);crab.classList.remove('vr-carry')}
    function resetIdle(){
      clearTimeout(relax);crab.classList.remove('vr-idle');
      relax=setTimeout(()=>crab.classList.add('vr-idle'),6100);
    }
    function info(i,mode){
      clearTimeout(hoverTimer);delete pop.dataset.hover;
      pop.innerHTML= mode==='pair'?`<h4>接入我的智能体</h4><p>在工作台生成房间专属配对码，把接入指令交给你信任的智能体。</p><p>配对后，外部客户端保持监听，就能收到你的消息。</p><a href="/workbench/#/rooms">进入工作台接入 ${icon('arrow-up-right',15)}</a>`:
        mode==='list'?`<h4>提及智能体</h4>${members().map(j=>`<button class="vr-mention" data-mention="${j}">${face(j)}${people[j][0]}<small>${people[j][2]}</small></button>`).join('')}`:
        `<h4>${face(i)}${people[i][0]}</h4><p>${people[i][2]} · 正在监听</p><span>最近动作</span><p>${people[i][3]}</p>`;
      pop.innerHTML+=`<button class="vr-close" aria-label="关闭">${icon('x')}</button>`;
      pop.hidden=false;
    }
    function replay(){
      clearInterval(run);
      if(reduced.matches){state(4);return;}
      const begin=performance.now();state(0);
      run=setInterval(()=>{const delta=performance.now()-begin;story(delta);if(delta>5700)clearInterval(run)},100);
    }
    root.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b){pop.hidden=true;return;}
      clearTimeout(handoff);complete();resetIdle();
      if(b.matches('[data-room]')) {active=+b.dataset.room;showRoom();tick=-1;state(4);q('.vr-compose span').textContent='选择智能体，试试协作起草'}
      if(b.matches('[data-who]'))info(+b.dataset.who);
      if(b.matches('.vr-pair'))info(null,'pair');
      if(b.matches('.vr-at'))info(null,'list');
      if(b.matches('[data-mention]')){
        pop.hidden=true;
        const i=+b.dataset.mention;
        q('.vr-compose span').textContent='@'+people[i][0]+'　'+['给我两个场景方向','整理成一份创作草稿','把文案再精简一点'][i];
        q('.vr-reply').innerHTML=who(i)+'<div class="vr-msg"><span>'+[rooms[active][2],'我已把场景和主体要求放进下方草稿。',project(rooms[active][4])[5]][i]+'</span><i hidden></i></div>';
      }
      if(b.matches('.vr-close'))pop.hidden=true;
      if(b.matches('.vr-replay')){showRoom();tick=-1;replay()}
      if(b===crab){
        clearTimeout(reset);
        clicks++;
        crab.classList.toggle('vr-sign',clicks>=3);
        if(!reduced.matches)crab.animate([{transform:'translateY(0)'},{transform:'translateY(-9px) rotate(-6deg)'},{transform:'translateY(0)'}],{duration:320});
        reset=setTimeout(()=>{clicks=0;crab.classList.remove('vr-sign')},2100);
      }
      if(b.matches('.vr-send')){
        crab.classList.remove('vr-sign');crab.classList.add('vr-carry');
        const [,,,draft,ref]=rooms[active];
        handoff=setTimeout(()=>{crab.classList.remove('vr-carry');go(2,{draft,video:ref==='skin',ref})},reduced.matches?0:520);
      }
    });
    root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){pop.hidden=true;e.preventDefault()}});
    root.addEventListener('pointermove',resetIdle);
    let hoverTimer=0;
    root.addEventListener('pointerover',e=>{
      const b=e.target.closest('[data-who]');if(!b||e.pointerType!=='mouse')return;
      clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(b.matches(':hover')&&pop.hidden){info(+b.dataset.who);pop.dataset.hover='true'}},310);
    });
    root.addEventListener('pointerout',e=>{
      const b=e.target.closest('[data-who]');
      if(!b||b.contains(e.relatedTarget))return;
      clearTimeout(hoverTimer);
      if(pop.dataset.hover){pop.hidden=true;delete pop.dataset.hover;}
    });
    root.addEventListener('vs:time',e=>{
      if(manual||reduced.matches)return;
      story(e.detail);
      crab.classList.toggle('vr-carry',e.detail>8380 && e.detail<8980);
    });
    showRoom();
    return {
      start(data={}){
        if(data.reference){
          const ref=data.reference;
          active=groupFor(ref);
          rooms[active]=[...project(ref).slice(1,5),ref];
          showRoom();
        }
        tick=-1;state(4);resetIdle();
        if(!reduced.matches)q('.vr-roster').querySelectorAll('button').forEach((item,i)=>
          item.animate([{opacity:0,transform:'translateX(9px) scale(.75)'},{opacity:1,transform:'none'}],{duration:350,delay:200+i*130,fill:'backwards',easing:'ease-out'}));
      },
      stop(){clearTimeout(hoverTimer);clearTimeout(handoff);clearTimeout(relax);clearTimeout(reset);clicks=0;clearInterval(run);pop.hidden=true;crab.classList.remove('vr-carry','vr-sign');state(4)}
    };
  });
  }
  room();
})();
