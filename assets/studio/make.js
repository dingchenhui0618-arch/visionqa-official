(function(){
  'use strict'
  const {register, icon, img} = window.VQStudio
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const names = {
    wear:'珍珠项链佩戴图', base:'白底商品图', day:'自然日光', night:'夜幕橱窗',
    gift:'丝绒礼赠', macro:'吊坠细节', berry:'草莓与珍珠',
    beauty:'侧光妆容', skin:'肌理特写', blackdress:'复古黑裙', gown:'日光碎花裙',
    street:'街头叠穿', sport:'运动造型', coffee:'晨间破壁机', outdoor:'露营推车'
  }
  const picture = (id,attrs='') => `<img src="${img(id)}" alt="${names[id]}" draggable="false" ${attrs}>`
  const enlarge = `<span class="mk-expand">${icon('maximize-2',16)}</span>`

  // Keep the enlarged view in the demo window. Arrow keys are local to the viewer.
  function viewer(root){
    let previous
    const dialog = document.createElement('section')
    dialog.className = 'mk-viewer'
    dialog.hidden = true
    dialog.setAttribute('role','dialog')
    dialog.setAttribute('aria-modal','true')
    dialog.setAttribute('aria-label','查看示例成图')
    root.append(dialog)
    const content = root.querySelector('.mk')
    function close(refocus=true){
      if(dialog.hidden)return
      dialog.hidden = true
      content.inert = false
      dialog.replaceChildren()
      if(refocus)previous?.focus({preventScroll:true})
    }
    function open(ids,index,compare=false,original='wear'){
      previous = document.activeElement
      content.inert = true
      dialog.hidden = false
      dialog.innerHTML = `<div class="mk-view-bar">
        <span>${icon('images',16)}<b></b></span>
        ${compare?`<button type="button" class="mk-compare">${icon('columns-2',16)}<span></span></button>`:''}
        <button type="button" class="mk-zoom" aria-label="放大细节"></button>
        <button type="button" class="mk-close" aria-label="关闭大图">${icon('x',19)}</button>
        </div><div class="mk-full"></div>
        <div class="mk-strip"><div class="mk-thumbnails"></div>
          ${compare?'<button class="mk-origin" hidden type="button">对比原图</button>':''}</div>`
      const one = sel=>dialog.querySelector(sel)
      const full = one('.mk-full')
      const toggle = one('.mk-compare')
      const strip = one('.mk-thumbnails')
      const origin = one('.mk-origin')
      const zoom = one('.mk-zoom')
      function magnify(active){
        full.classList.toggle('mk-magnified',active)
        zoom.setAttribute('aria-label',active?'还原尺寸':'放大细节')
        zoom.innerHTML=active?icon('zoom-out',18):icon('zoom-in',18)
      }
      zoom.onclick=()=>magnify(!full.classList.contains('mk-magnified'))
      full.onpointermove=e=>{
        if(!full.classList.contains('mk-magnified')||e.pointerType!=='mouse')return
        const b=full.getBoundingClientRect()
        full.style.setProperty('--target-x',(e.clientX-b.left)*100/b.width+'%')
        full.style.setProperty('--target-y',(e.clientY-b.top)*100/b.height+'%')
      }
      const title = one('b')
      strip.innerHTML = ids.map(id=>`<button type="button" aria-label="查看${names[id]}">${picture(id)}</button>`).join('')
      function select(i){
        index = (i+ids.length)%ids.length
        full.classList.remove('mk-sliding')
        zoom.hidden=false
        full.removeAttribute('style')
        magnify(false)
        if(toggle)toggle.querySelector('span').textContent='拖动对比'
        if(origin)origin.hidden=true
        title.textContent=names[ids[index]]
        full.innerHTML=picture(ids[index])
        full.firstChild.onclick=zoom.onclick
        Array.from(strip.children).forEach((button,j)=>button.setAttribute('aria-pressed',j===index))
      }
      Array.from(strip.children).forEach((button,j)=>button.onclick=()=>select(j))
      if(toggle)toggle.onclick=()=>{
        if(full.classList.contains('mk-sliding'))return select(index)
        let pair=false
        const comparison=ids[0]==='day'?'日光与夜幕':'作品对比'
        title.textContent=comparison
        origin.hidden=ids.includes(original)
        origin.textContent='对比原图'
        toggle.querySelector('span').textContent='退出对比'
        magnify(false)
        zoom.hidden=true
        full.classList.add('mk-sliding')
        full.innerHTML=`<div class="mk-split">${picture(ids[1])}${picture(ids[0])}
          <span>${icon('chevrons-left-right',20)}</span>
          <input aria-label="${comparison}图片分界" type="range" min="0" max="100" value="50"></div>`
        const slider=one('input')
        slider.parentElement.classList.toggle('mk-raw',ids[0]!=='day')
        origin.onclick=()=>{
          pair=!pair
          const base=one('.mk-split')
          const [right,left]=base.querySelectorAll('img')
          const a=pair?original:ids[0],b=pair?ids[index]:ids[1]
          left.src=img(a);left.alt=names[a]; right.src=img(b); right.alt=names[b]
          title.textContent=pair?'原图与成图':comparison
          slider.setAttribute('aria-label',title.textContent+'图片分界')
          base.classList.toggle('mk-raw',pair||ids[0]!=='day')
          base.classList.toggle('mk-white',pair&&original==='base')
          origin.textContent=pair?'作品对比':'对比原图'
          slider.value=50; slider.oninput()
        }
        slider.oninput=()=>slider.parentElement.style.setProperty('--split',slider.value+'%')
        slider.focus({preventScroll:true})
      }
      dialog.onkeydown=e=>{
        e.stopPropagation()
        if(e.key==='Escape'){e.preventDefault();close()}
        if(e.target.matches('input')&&e.key!=='Tab')return
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault()
          select(index+(e.key==='ArrowLeft'?-1:1))
        }
        if(e.key==='Tab'){
          const first=toggle||zoom, last=origin&&!origin.hidden?origin:strip.lastElementChild
          if((e.shiftKey&&e.target===first)||(!e.shiftKey&&e.target===last)){
            e.preventDefault()
            ;(e.shiftKey?last:first).focus({preventScroll:true})
          }
        }
      }
      one('.mk-close').onclick=()=>close()
      dialog.onclick=e=>{if(e.target===dialog||e.target===full)close()}
      select(index)
      one('.mk-close').focus({preventScroll:true})
    }
    return {open,close}
  }

  register(2, root=>{
    const wall='/assets/img/works-wall-v2/'
    const portraits={
      label:'美妆', pictures:['beauty','skin'], movie:wall+'v13-skin.mp4',poster:'skin',
      prompt:'，对照两种美妆镜头。侧脸看妆容，近景看肤质。',
      reply:'侧光勾出腮红的边缘，镜头靠近，留住皮肤的自然纹理。',
      brief:'，用近景记录侧光下的肌肤纹理。',clip:'肌肤光影'
    }
    const fashion={
      label:'服饰',pictures:['blackdress','gown'],movie:wall+'v15-ecom.mp4',poster:'/assets/origin/style-0.webp',
      prompt:'，对比黑裙的剪裁和碎花裙的轻盈感。',
      reply:'暗色衬出裙身轮廓，明亮的窗光让裙摆更轻盈。',
      brief:'，演示穿搭短片的全身构图。',clip:'户外穿搭'
    }
    const jewelry={
      label:'珠宝',pictures:['day','night'],movie:'/assets/studio/necklace.mp4',poster:'wear',
      prompt:'，拍一组夏日珍珠项链。日光与夜幕各一张。',
      reply:'日光下看珠光，夜幕里突出草莓吊坠。',brief:'，拍一段夏日珍珠项链短片。',clip:'夏日珍珠项链'
    }
    const samples={
      beauty:portraits,skin:portraits, blackdress:fashion, gown:fashion,
      wear:jewelry,base:jewelry,gift:jewelry,macro:jewelry,day:jewelry,night:jewelry,berry:jewelry,
      street:{...fashion,pictures:['street','sport'],reply:'对比街头叠穿和运动造型，看看服装轮廓随姿势怎样变化。'},
      sport:{...fashion,pictures:['sport','street'],reply:'从运动造型到双人穿搭，对比两种取景距离。'},
      coffee:{label:'家电',pictures:['coffee'],reply:'先看破壁机的杯身和面板，再核对左侧的文案留白。'},
      outdoor:{label:'户外',pictures:['outdoor'],reply:'从车轮看到拉杆，对照主图核对推车的细节。'}
    }
    let ref='beauty', sample=portraits
    root.innerHTML=`<div class="mk mk-quick">
      <div class="mk-header">
        <h3>快捷创作</h3>
        <div class="mk-seg" aria-label="创作类型" role="group">
          <button type="button" aria-pressed="true">${icon('image',15)}生图</button>
          <button type="button" aria-pressed="false">${icon('video',16)}生视频</button>
        </div>
      </div>
      <div class="mk-chat">
        <div class="mk-ref" role="group" aria-label="切换创作示例">
          <span>参考图</span>
          ${['beauty','blackdress','wear'].map((id,i)=>`<button type="button" aria-pressed="${i===0}" data-example="${id}">${picture(id)}<span>${samples[id].label}</span>${icon('check',14)}</button>`).join('')}
        </div>
        <div class="mk-speech"><span><span class="mk-prefix">参考 <strong>@图1</strong></span><span class="mk-request"></span></span></div>
        <div class="mk-reply"><span>${icon('sparkles',16)}<b>平台助手</b></span><p></p></div>
        <div class="mk-params">
          <div class="mk-ratios" role="group" aria-label="画面比例">
            ${['3:4','1:1','9:16'].map((ratio,i)=>`<button type="button" aria-pressed="${i===0}" data-ratio="${ratio}"><i></i>${ratio}</button>`).join('')}
          </div>
          <button type="button" class="mk-primary mk-confirm"></button>
        </div>
        <form class="mk-compose">
          <input aria-label="补充创作要求，仅供本地演示" maxlength="60" placeholder="继续补充创作要求…" autocomplete="off">
          <button type="submit" disabled aria-label="更新创作草稿">${icon('arrow-up',17)}</button>
        </form>
      </div>
      <div class="mk-output">
        <div class="mk-pair">
          ${portraits.pictures.map(id=>`<button type="button" class="mk-shot">${picture(id)}${enlarge}<span class="mk-caption"></span></button>`).join('')}
          <div class="mk-original">${picture('beauty')}<span class="mk-caption">参考图</span></div>
        </div>
        <div class="mk-movie" hidden>
          <video controls muted playsinline preload="none"></video>
        </div>
        <div class="mk-foot"><span></span><button type="button" class="mk-comparison">${icon('columns-2',15)}拖动对比</button></div>
      </div>
    </div>`
    const one=sel=>root.querySelector(sel)
    const all=sel=>Array.from(root.querySelectorAll(sel))
    const view=viewer(root)
    const wrap=one('.mk-quick')
    const submit=one('.mk-confirm')
    const request=one('.mk-request')
    const input=one('.mk-compose input')
    const video=one('video')
    const refsUI=all('.mk-ref button')
    const ratios=all('.mk-ratios button')
    const shots=all('.mk-shot')
    const modes=all('.mk-seg button')
    const compare=one('.mk-comparison')
    let isVideo=false, custom='', manual=false, phase=-1, fromRoom=false
    function source(id,room=false){
      ref=Object.hasOwn(samples,id)?id:'beauty'
      sample=samples[ref]
      wrap.dataset.example=ref
      const options=['beauty','blackdress','wear']
      const at=sample===jewelry?2:sample.label==='服饰'?1:0
      options[at]=ref
      refsUI.forEach((btn,i)=>{
        const key=options[i]
        btn.dataset.example=key
        btn.querySelector('img').src=img(key)
        btn.querySelector('img').alt=names[key]
        btn.querySelector('span').textContent=samples[key].label
        btn.setAttribute('aria-pressed',i===at)
      })
      video.pause()
      modes[1].disabled=!sample.movie
      modes[1].title=sample.movie?'':'暂未提供这个主题的视频样片'
      if(sample.movie){
        if(video.getAttribute('src')!==sample.movie)video.src=sample.movie
        video.poster=sample.poster.startsWith('/')?sample.poster:img(sample.poster)
        video.setAttribute('aria-label',sample.clip+'样片')
      }else{
        isVideo=false
        video.removeAttribute('src')
        video.removeAttribute('poster')
      }
      fromRoom=room
      const single=sample.pictures.length===1
      one('.mk-pair').classList.toggle('mk-single',single)
      shots.forEach((shot,i)=>{
        const key=sample.pictures[i]
        shot.hidden=!key
        if(!key)return
        const pic=shot.querySelector('img')
        pic.src=img(key)
        pic.alt=names[key]
        pic.dataset.sample=key
        shot.setAttribute('aria-label','放大'+names[key]+(single?'':'，可拖动对比'))
        const caption=shot.querySelector('.mk-caption')
        caption.innerHTML=sample===jewelry?icon(i?'moon':'sun',15):`<small>0${i+1}</small>`
        caption.append(names[key])
      })
      const main=one('.mk-original img')
      main.src=img(ref)
      main.alt=names[ref]
      one('.mk-original').classList.toggle('mk-base',ref==='base')
    }
    function state(next){
      if(next===phase)return
      phase=next
      const done=phase===2
      const single=sample.pictures.length===1
      wrap.dataset.phase=phase
      wrap.classList.toggle('mk-is-video',isVideo)
      one('.mk-pair').hidden=isVideo
      one('.mk-prefix').hidden=fromRoom
      one('.mk-movie').hidden=!isVideo
      one('.mk-ratios').hidden=isVideo
      one('.mk-original img').toggleAttribute('data-hero',!done&&!isVideo)
      one('.mk-shot img').toggleAttribute('data-hero',done&&!isVideo)
      video.toggleAttribute('data-hero',isVideo)
      one('.mk-original').hidden=done&&motion.matches
      shots.forEach(shot=>shot.inert=!done)
      one('.mk-params').inert=phase===0
      modes.forEach((button,i)=>button.setAttribute('aria-pressed',!!i===isVideo))
      if(phase>0)request.textContent=custom?(fromRoom?'':'，')+custom:isVideo?sample.brief:sample.prompt
      one('.mk-reply p').textContent=isVideo?'播放「'+sample.clip+'」预制片段，观察镜头节奏。':custom&&!fromRoom?'已更新草稿，演示沿用预设样片。':sample.reply
      submit.innerHTML=isVideo?`${icon(video.paused?'play':'pause',15)}${video.paused?'播放样片':'暂停样片'}`:done?`${icon('rotate-ccw',14)}重新演示`:`确认生成 ${icon('arrow-up',15)}`
      one('.mk-foot span').textContent=isVideo?sample.clip+' · 视频示例':single&&done?'单图示例 · 暂无视频样片':done?(sample===jewelry?'示例成图 · 2 张':'作品对比 · 2 张'):'参考图 · '+names[ref]
      compare.hidden=!done||isVideo||single
    }
    function force(next){
      manual=true
      phase=-1
      state(next)
    }
    modes.forEach((button,i)=>button.onclick=()=>{
      isVideo=Boolean(i)
      video.pause()
      force(isVideo||fromRoom?1:2)
    })
    refsUI.forEach(btn=>btn.onclick=()=>{
      const id=btn.dataset.example
      if(ref!==id){
        custom=''
        source(id)
      }
      force(1)
    })
    ratios.forEach((b,i)=>b.onclick=()=>{
      ratios.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
      wrap.dataset.ratio=i
      force(1)
    })
    shots.forEach((b,i)=>b.onclick=()=>{
      force(2)
      view.open(sample.pictures,i,sample.pictures.length>1,ref)
    })
    compare.onclick=()=>{
      force(2)
      view.open(sample.pictures,0,true,ref)
      one('.mk-compare').click()
    }
    function play(){
      video.play().catch(()=>{if(isVideo)one('.mk-foot span').textContent='请使用视频控件播放样片'})
    }
    video.onplay=video.onpause=()=>{if(isVideo)force(1)}
    submit.onclick=()=>{
      if(isVideo)return video.paused?play():video.pause()
      force(phase===2?1:2)
    }
    one('.mk-compose').onsubmit=e=>{
      e.preventDefault()
      if(!input.value.trim())return input.focus()
      fromRoom=false
      custom=input.value.trim()
      input.value=''
      one('.mk-compose button').disabled=true
      force(1)
    }
    input.oninput=()=>{one('.mk-compose button').disabled=!input.value.trim()}
    input.onfocus=()=>{if(phase===0)force(1)}
    root.addEventListener('vs:time',e=>{
      if(manual||motion.matches)return
      const time=e.detail
      if(time<1800)request.textContent=sample.prompt.slice(0,Math.floor(time/72))
      state(time<1800?0:time<3150?1:2)
    })
    root.addEventListener('vs:play',e=>{
      if(!e.detail&&phase===0)state(1)
    })
    source('beauty')
    state(2)
    return {
      start({draft,video:asVideo,ref:photo}={}){
        if(draft){
          source(photo,true)
          isVideo=!!asVideo&&!!sample.movie
          custom=draft
          force(1)
        }else if(!manual){phase=-1;state(2)}
      },
      stop(){video.pause();view.close(false)}
    }
  })
  register(3, root=>{
    const modes=[
      ['商品套图','套图','白底主图、氛围场景与细节特写','制作一组商品图'],
      ['商品详情页','详情页','首屏主视觉、材质展示与佩戴场景','纵向滚动查看分屏'],
      ['图片复刻','复刻','参考构图与光线，保留首图商品特征','选择构图参考'],
      ['场景替换','换场景','保留项链，替换周围环境','选择参考场景'],
      ['产品替换','换产品','用首图商品替换场景中的商品','选择场景底图']
    ]
    const locks=[['主体','珍珠项链'],['配色','珍珠白、莓红'],['结构','草莓吊坠'],['文字','不加文字']]
    const lights=['day','night','gift']
    const notes=['窗边漫射光','深色背景与侧光','丝绒衬底的礼盒']
    const settings=modes.map(()=>({light:0,fixed:locks.map(()=>true)}))
    root.innerHTML=`<div class="mk mk-shop">
      <div class="mk-header">
        <h3>电商创作</h3>
        <div class="mk-modes" role="group" aria-label="电商创作类型">
          ${modes.map(([name,short])=>`<button type="button" aria-label="${name}"><span>${name}</span><span>${short}</span></button>`).join('')}
        </div>
      </div>
      <div class="mk-config">
        <div class="mk-product">
          <button type="button" aria-label="查看白底商品主图">${picture('base')}</button>
          <div><small>商品主图</small><b>草莓珍珠项链</b>
            <span class="mk-palette" aria-label="商品色板，珍珠白、浅金、莓红"><i></i><i></i><i></i></span>
          </div>
        </div>
        <div class="mk-locked">
          <div><b>商品保护与风格</b><small></small></div>
          <div class="mk-locks">${locks.map(([name,value])=>`<button type="button" title="${name}，${value}" aria-label="锁定${name}，${value}"><span>${icon('lock',14)}${icon('lock-open',14)}</span>${name}<small>${value}</small></button>`).join('')}</div>
        </div>
      </div>
      <div class="mk-stage">
        <div class="mk-frames"></div>
        <span class="mk-guide" hidden><img alt="参考示例"><b></b></span>
        <div class="mk-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <span class="mk-stage-note"></span>
        <div class="mk-suite" role="group" aria-label="套图成品" hidden></div>
      </div>
      <div class="mk-planner">
        <div class="mk-brief" hidden></div>
        <div class="mk-look-title"><b>珠宝首饰</b><small></small></div>
        <div class="mk-looks">${lights.map((id,i)=>`<button type="button">
          ${picture(id)}<span>${names[id]}<small>${notes[i]}</small></span>${icon('check',15)}</button>`).join('')}
        </div>
        <div class="mk-plan" hidden>
          <div><b>核对方案</b><button type="button" aria-label="返回方案选择">${icon('x',17)}</button></div>
          <strong></strong>
          <p></p><small></small>
        </div>
        <button type="button" class="mk-primary mk-preview"></button>
      </div>
    </div>`
    const one=sel=>root.querySelector(sel)
    const all=sel=>Array.from(root.querySelectorAll(sel))
    const page=one('.mk-shop')
    const view=viewer(root)
    const stage=one('.mk-frames')
    const tabs=all('.mk-modes button')
    const lockUI=all('.mk-locks button')
    const looks=all('.mk-looks button')
    const action=one('.mk-preview')
    const note=one('.mk-stage-note')
    const suite=one('.mk-suite')
    const brief=one('.mk-brief')
    let mode=0, phase=0, manual=false, tick=-1
    const current=()=>settings[mode]
    function lockState(count=locks.length){
      let total=0
      lockUI.forEach((btn,i)=>{
        const enabled=current().fixed[i]&&i<count
        if(enabled)total++
        btn.setAttribute('aria-pressed',enabled)
      })
      one('.mk-locked small').textContent=`${total} / ${locks.length}`
    }
    function setPhase(next){
      phase=next
      const preview=next===1
      if(!suite.hidden&&next!==2&&mode===0)showSuite(1)
      suite.hidden=mode!==0||next!==2
      page.dataset.phase=next
      one('.mk-looks').hidden=one('.mk-look-title').hidden=preview
      one('.mk-plan').hidden=!preview
      const {light,fixed}=current()
      const shared=fixed.flatMap((on,i)=>on?[locks[i][0]]:[]).join('、')
      one('.mk-plan strong').textContent=modes[mode][0]+' · '+names[lights[light]]
      one('.mk-plan').style.setProperty('--mk-style',`url("${img(lights[light])}")`)
      one('.mk-plan p').textContent=modes[mode][2]
      one('.mk-plan small').textContent=shared?'锁定'+shared:'未锁定商品特征'
      action.innerHTML=preview?`确认生成 ${icon('arrow-up',16)}`:next===2?`${icon('rotate-ccw',15)}调整方案`:`预览方案 ${icon('arrow-right',16)}`
      note.textContent=(next===2?'示例成图':preview?'核对方案':'样片')+' · '+(mode===1?'滚动查看详情页':names[lights[light]])
      if(!suite.hidden){
        const ids=['base',lights[light],'macro']
        suite.innerHTML=ids.map(key=>`<button type="button" aria-label="查看套图中的${names[key]}">${picture(key)}</button>`).join('')
        Array.from(suite.children).forEach((b,i)=>b.onclick=()=>{manual=true;showSuite(i)})
        showSuite(1)
      }
    }
    function showSuite(i){
      const ids=['base',lights[current().light],'macro']
      const key=ids[i]
      const hero=one('.mk-art')
      const image=hero.querySelector('img')
      hero.setAttribute('aria-label','查看'+names[key]+'大图')
      image.src=img(key)
      image.alt=names[key]
      hero.classList.toggle('mk-fit',i===0)
      note.textContent='示例成图 · '+(i+1)+' / 3'
      Array.from(suite.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    }
    function render(){
      const id=lights[current().light]
      suite.hidden=true
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
      looks.forEach((b,i)=>b.setAttribute('aria-pressed',i===current().light))
      one('.mk-look-title small').textContent=modes[mode][3]
      stage.classList.toggle('mk-vertical',mode===1)
      stage.scrollTop=0
      const ids=mode===1?[id,'macro','wear']:[id]
      page.dataset.mode=mode
      const guide=one('.mk-guide')
      guide.hidden=mode<2
      if(mode>=2){
        guide.querySelector('b').textContent=['构图参考','场景参考','原场景'][mode-2]
        guide.querySelector('img').src=img(mode===2?'wear':mode===3?'berry':'gift')
      }
      const zoom=mode===1?ids:[...lights,'base','macro']
      stage.innerHTML=ids.map((key,i)=>`<button type="button" class="mk-art" aria-label="查看${names[key]}大图">
          ${picture(key,i===0?'data-hero':'')}${i===0?enlarge:''}
        </button>`).join('')
      all('.mk-art').forEach((button,i)=>button.onclick=()=>{
        manual=true
        lockState()
        const active=zoom.findIndex(key=>button.querySelector('img').getAttribute('src')===img(key))
        view.open(zoom,active>=0?active:i)
      })
      lockState()
      setPhase(0)
      if(mode===1&&!motion.matches)all('.mk-art').forEach((el,i)=>{
        el.animate([{opacity:.35,transform:'translateY(20px) scale(.96)'},{opacity:1,transform:'none'}],{duration:540,delay:80*i,fill:'backwards',easing:'cubic-bezier(.22,.79,.22,1)'})
      })
    }
    function interact(){
      manual=true
      lockState()
      setPhase(0)
    }
    tabs.forEach((b,i)=>b.onclick=()=>{
      manual=true
      mode=i
      brief.hidden=mode!==0||!brief.textContent
      render()
    })
    one('.mk-product button').onclick=()=>{
      manual=true
      lockState()
      view.open(['base','macro','wear'],0)
    }
    lockUI.forEach((b,i)=>b.onclick=()=>{
      current().fixed[i]=b.getAttribute('aria-pressed')!=='true'
      interact()
    })
    looks.forEach((b,i)=>b.onclick=()=>{
      manual=true
      current().light=i
      render()
    })
    action.onclick=()=>{
      manual=true
      lockState()
      setPhase((phase+1)%3)
    }
    one('.mk-plan button').onclick=interact
    root.addEventListener('vs:time',e=>{
      if(manual||motion.matches)return
      const time=e.detail
      if(tick===-1&&time>9600){
        tick=10
        current().light=1
        render()
        return
      }
      if(tick===10)return
      const step=time<1900?Math.min(locks.length,Math.floor(time/360)):time<3450?6:time<4900?7:time<6400?8:9
      if(step===tick)return
      tick=step
      if(step<6)return lockState(step)
      if(step===6||step===7){
        current().light=step-5
        render()
      }
      if(step>=8)setPhase(step-7)
    })
    render()
    return {
      start(options={}){
        if(options?.brief){
          manual=true
          mode=0
          brief.textContent=options.brief
          brief.hidden=false
          render()
        }else if(!manual){
          current().light=0
          tick=-1
          render()
        }
      },
      stop(){view.close(false)}
    }
  })
})()

