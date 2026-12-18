/* A small, editable graph of the campaign's reference images and sample cut. */
(() => {
  const {register, icon, img} = window.VQStudio;
  register(4, root => {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const labels = ['商品参考', '光影参考', '佩戴效果', '镜头描述', '样片剪辑'];
    const names = ['base', 'day', 'wear'];
    const positions = {
      wide: [[.205,.274], [.205,.732], [.5,.386], [.5,.842], [.808,.511]],
      tall: [[.226,.162], [.226,.465], [.76,.312], [.226,.79], [.76,.79]]
    };
    const tool = (action, title, glyph, word = '') =>
      `<button type="button" data-cv="${action}" title="${title}" aria-label="${title}">${icon(glyph,16)}${word}</button>`;
    const port = (i, side) =>
      `<button type="button" class="cv-port cv-${side}" data-port="${side}" aria-label="${labels[i]}的${side === 'in' ? '输入' : '输出'}端口" title="拖拽或点选两个端口来连接或断开"></button>`;
    const clip = '/assets/studio/necklace.mp4';
    const title = '夏日珍珠';
    root.innerHTML = `
      <div class="cv-kit">
        <header class="cv-top">
          <h3>无限画布</h3><span>${icon('chevron-right',14)}${title}</span>
          ${tool('reset','还原画布','rotate-ccw','<span>还原画布</span>')}
          ${tool('preview','预览成片','play','预览成片')}
        </header>
        <div class="cv-board">
          <div class="cv-space">
            <div class="cv-plane">
              <svg class="cv-wires" width="100%" height="100%" aria-hidden="true">
                <g></g><path class="cv-draft" fill="none" stroke-dasharray="4 5"></path>
              </svg>
              <i class="cv-rule cv-rule-x" hidden></i><i class="cv-rule cv-rule-y" hidden></i>
              ${labels.map((label, i) => `
                <div class="cv-node cv-n${i}" data-node="${i}">
                  <div class="cv-label">${icon(i===3?'type':i===4?'video':'image',14)}${label}</div>
                  <div class="cv-media" role="group" tabindex="0"
                    aria-label="${label}，拖动或用方向键移动${i===4?'，按回车预览成片':''}">
                    ${i<3?`<img ${i===2?'data-hero':''} alt="${label}" draggable="false" src="${img(names[i])}">`
                      :i===3?`<p>从珍珠的光泽切到草莓吊坠，最后回到佩戴全景。</p>`
                      :`<video muted playsinline loop preload="none" poster="${img('night')}" src="${clip}" aria-label="夏日珍珠样片剪辑"></video>
                          <div class="cv-transport">${tool('video','播放样片','play')}<span>00:00</span><i></i>${tool('preview','放大样片','expand')}</div>`}
                  </div>
                  ${i>1&&i!==3?port(i,'in'):''}${i!==4?port(i,'out'):''}
                </div>`).join('')}
            </div>
          </div>
          <div class="cv-rail">
            ${tool('select','选择并移动节点','mouse-pointer-2')}
            ${tool('pan','平移画布','hand')}
            ${tool('link','连接节点','link-2')}
          </div>
          <div class="cv-footer">
            <span class="cv-hint" role="status"></span>
            <div class="cv-scale">${tool('minus','缩小','minus')}<span>100%</span>${tool('plus','放大','plus')}${tool('fit','适应画布','scan')}</div>
          </div>
        </div>
        <div class="cv-focus" hidden role="dialog" aria-modal="true" aria-label="预览夏日珍珠样片">
          <video muted playsinline loop controls preload="none" src="${clip}" poster="${img('night')}" aria-label="夏日珍珠样片剪辑"></video>
          ${tool('close','返回画布','x')}
        </div>
      </div>`;

    const $ = sel => root.querySelector(sel);
    const board = $('.cv-board'), space = $('.cv-space'), plane = $('.cv-plane');
    const nodes = [...root.querySelectorAll('.cv-node')];
    const group = $('.cv-wires g'), draft = $('.cv-draft');
    const guideX = $('.cv-rule-x'), guideY = $('.cv-rule-y'), hint = $('.cv-hint');
    const small = $('.cv-n4 video'), viewer = $('.cv-focus'), large = $('.cv-focus video');
    const transport = $('.cv-transport'), playButton = $('[data-cv="video"]');
    const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
    const state = {wide:null, tall:null};
    let layout, model, mode = 'select', active = false, auto = false, timeline = 0;
    let drag, source = null, touched = false, restoreFocus, z = 2;
    let links = [], width = 0, height = 0;
    function status(text) {
      hint.textContent = text || (mode==='link'?'选中来源，再点击目标节点':mode==='pan'?'拖动画布平移':'拖动节点或连接端口');
    }
    function changeMode(next) {
      mode = board.dataset.mode = next;
      source = null;
      for(const n of nodes) n.classList.remove('cv-from','cv-to');
      for(const b of root.querySelectorAll('.cv-rail button')) b.setAttribute('aria-pressed', b.dataset.cv===mode);
      draft.setAttribute('d','');
      status();
    }
    function position(i) {
      const n=nodes[i], p=model.pos[i];
      n.style.left = p[0]*100+'%';
      n.style.top = p[1]*100+'%';
    }
    function camera() {
      const {x,y,zoom}=model;
      plane.style.transform = `translate(${x}px,${y}px) scale(${zoom})`;
      board.style.backgroundSize = 18*zoom+'px '+18*zoom+'px';
      board.style.backgroundPosition = `${x}px ${y}px`;
      $('.cv-scale span').textContent = Math.round(100*zoom)+'%';
      $('[data-cv="minus"]').disabled = zoom<=.6;
      $('[data-cv="plus"]').disabled = zoom>=1.6;
    }
    function measure() {
      if(!space.clientWidth || !space.clientHeight) return;
      width = space.clientWidth;
      height = space.clientHeight;
      const next = width<635?'tall':'wide';
      if(layout!==next) {
        layout = next;
        board.dataset.layout = layout;
        model = state[layout] ||= {pos: positions[layout].map(p=>p.slice()), x:0, y:0, zoom:1};
        nodes.forEach((_,i)=>position(i));
      }
      camera();
      draw();
    }
    function endpoint(i, out) {
      const p=model.pos[i], n=nodes[i];
      const down=layout==='tall' && i===2 && out;
      return [p[0]*width + (down ? -.25 : (out ? .5 : -.5))*n.offsetWidth,
        p[1]*height + (down?n.offsetHeight*.5:0), down];
    }
    function curve(start,end) {
      const [x,y,down]=start, [a,b]=end;
      const dx=clamp(Math.abs(a-x)*.56,26,200);
      return down ? `M${x} ${y} C${x} ${y+24}, ${a-32} ${y+6}, ${a-32} ${y+42} S${a-36} ${b}, ${a} ${b}`
        : `M${x} ${y} C${x+dx} ${y}, ${a-dx} ${b}, ${a} ${b}`;
    }
    function draw() {
      if(!model) return;
      for(const edge of links) {
        const d=curve(endpoint(edge.a,true), endpoint(edge.b,false));
        edge.line.setAttribute('d',d);
        edge.shine.setAttribute('d',d);
      }
    }
    function add(a,b) {
      const path = name => {
        const p=document.createElementNS('http://www.w3.org/2000/svg','path');
        p.setAttribute('pathLength','1');
        p.setAttribute('class',name);
        group.append(p);
        return p;
      };
      links.push({a,b,line:path('cv-curve'),shine:path('cv-shine')});
    }
    function resetLinks() {
      group.replaceChildren();
      links = [];
      add(0,2); add(1,2); add(2,4); add(3,4);
      draw();
    }
    function canJoin(i,j) {
      return i!==j && i!==4 && (j===2 || j===4);
    }
    function join(i,j) {
      changeMode('select');
      if(!canJoin(i,j)) {status('请连接到佩戴效果或成片预览');return;}
      const old = links.find(l=>l.a===i&&l.b===j);
      if(old) {
        old.line.remove(); old.shine.remove();
        links=links.filter(l=>l!==old);
        status('已断开，再连一次可恢复');
      } else {
        add(i,j); draw();
        status('已连接到'+labels[j]);
        if(!still.matches) {
          links.at(-1).line.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:350});
          nodes[j].animate([{scale:'1'},{scale:'1.035'},{scale:'1'}],{duration:310});
        }
      }
    }
    function selectPort(i,side) {
      if(source) {
        if(source.i===i) return changeMode('select');
        return source.side==='in'?join(i,source.i):join(source.i,i);
      }
      changeMode('link');
      source = {i,side};
      nodes[i].classList.add('cv-from');
      status(side==='out'?'点击目标节点，重复连线可断开':'点击来源节点，重复连线可断开');
    }

    function automatic(t) {
      const done = touched || still.matches;
      if (t<=1100 || timeline<=1100) {
        for(const [i,node] of nodes.entries()) {
          const at=[30,130,0,270,490][i];
          const settle=done?1:1-Math.pow(1-clamp((t-at)/500,0,1),3);
          node.style.opacity=.24+.76*settle;
          node.style.translate=settle===1?'none':`0 ${14*(1-settle)}px`;
        }
      }
      for(const [i,edge] of links.entries()) {
        const v=done?1:clamp((t-40-i*325)/740,0,1);
        edge.line.style.strokeDashoffset=1-v;
        edge.shine.style.opacity=v>0 && v<1 ? 1 : 0;
        edge.shine.style.strokeDashoffset=.1-v*1.1;
      }
      board.classList.toggle('cv-develop',!done && t<1200);
      if(!done&&active&&auto&&t>=1800&&timeline<1800&&viewer.hidden) small.play().catch(()=>{});
      timeline=t;
    }
    function takeOver() {
      if(!touched) {touched=true; automatic(8000);}
    }
    function pointer(e) {
      const box=plane.getBoundingClientRect();
      return [(e.clientX-box.left)*width/box.width,(e.clientY-box.top)*height/box.height];
    }
    function targetUnder(e) {
      const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cv-node');
      return el&&root.contains(el)?Number(el.dataset.node):-1;
    }
    function updateDrag(e) {
      if(!drag||drag.id!==e.pointerId) return;
      const dx=(e.clientX-drag.x)*drag.scale,dy=(e.clientY-drag.y)*drag.scale;
      if(!drag.moved&&Math.hypot(dx,dy)<4) return;
      drag.moved = true;
      if(drag.pan) {
        model.x=clamp(drag.ox+dx,-width*.65,width*.65);
        model.y=clamp(drag.oy+dy,-height*.65,height*.65);
        camera();
        return;
      }
      const {i,side} = drag;
      if(side) {
        if(source) changeMode('select');
        nodes[i].classList.add('cv-from');
        const id=targetUnder(e), out=side==='out';
        const valid=id>=0 && (out?canJoin(i,id):canJoin(id,i));
        nodes.forEach((el,k)=>el.classList.toggle('cv-to',valid&&k===id));
        const start=endpoint(i,out), end=valid?endpoint(id,!out):pointer(e);
        draft.setAttribute('d',out?curve(start,end):curve(end,start));
        return;
      }
      const n=nodes[i];
      const p=[drag.ox + dx/(width*model.zoom), drag.oy + dy/(height*model.zoom)];
      for(const [k,guide] of [guideX,guideY].entries()) {
        const dim=k===0?width:height, margin=((k===0?n.offsetWidth:n.offsetHeight)*.5+12)/dim;
        p[k]=clamp(p[k],margin,k===1?1-margin+.02:1-margin);
        const snap=model.pos.find((v,j)=>j!==i && Math.abs(v[k]-p[k])*dim<6/model.zoom);
        guide.hidden = !snap;
        if(snap) {p[k]=snap[k];guide.style[k===0?'left':'top']=p[k]*100+'%';}
      }
      model.pos[i]=p; position(i); draw();
    }
    function finish(e) {
      if(!drag || (e&&e.pointerId!==drag.id)) return;
      const {i,moved,side,pan,id}=drag;
      drag=null;
      if(board.hasPointerCapture(id)) board.releasePointerCapture(id);
      guideX.hidden=guideY.hidden=true;
      draft.setAttribute('d','');
      board.classList.remove('cv-dragging');
      if(!e||e.type!=='pointerup') {changeMode('select');return;}
      if(pan) return;
      if(side&&moved) {
        const j=targetUnder(e);
        if(j===-1) changeMode('select');
        else side==='out'?join(i,j):join(j,i);
      } else if(side || mode==='link') selectPort(i,side||(i===4?'in':'out'));
      else if(moved&&!still.matches) nodes[i].animate([{scale:'1.018'},{scale:'1'}],{duration:220});
    }
    board.addEventListener('pointerdown',e=>{
      if(!model||drag||e.button!==0||!e.isPrimary||e.target.closest('[data-cv]')) return;
      takeOver();
      const n=e.target.closest('.cv-node');
      if(!n&&mode!=='pan') {changeMode('select');return;}
      const i=n?Number(n.dataset.node):null, side=e.target.closest('[data-port]')?.dataset.port;
      const pan=mode==='pan', [ox,oy]=pan?[model.x,model.y]:model.pos[i];
      drag={id:e.pointerId,i,side,pan,x:e.clientX,y:e.clientY,ox,oy,scale:space.clientWidth/space.getBoundingClientRect().width};
      if(n) n.style.zIndex=++z;
      board.classList.add('cv-dragging');
      // Preserve a real click/double-click target until the pointer actually moves.
      n?.classList.add('cv-selected');
      for(const other of nodes) if(other!==n) other.classList.remove('cv-selected');
    });
    board.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId) return;
      updateDrag(e);
      if(drag.moved&&!board.hasPointerCapture(e.pointerId)) board.setPointerCapture(e.pointerId);
    });
    for(const type of ['pointerup','pointercancel']) board.addEventListener(type,finish);
    // A touch implicitly captures its child first. Handing that capture to
    // the board emits a bubbling loss on the child, not the end of the drag.
    board.addEventListener('lostpointercapture',e=>{if(e.target===board) finish(e);});
    board.addEventListener('pointerleave',e=>{if(drag&&!drag.moved) finish(e);});
    board.addEventListener('dblclick',e=>{
      if(e.target.closest('.cv-n4 .cv-media')&&!e.target.closest('button')) preview();
    });
    root.addEventListener('keydown',e=>{
      if(!viewer.hidden&&e.key==='Escape') {e.preventDefault();e.stopPropagation();close();return;}
      if(!viewer.hidden) return;
      if(e.key==='Escape'&&source) {e.stopPropagation();changeMode('select');return;}
      if(!e.target.matches('.cv-media')) return;
      const i=Number(e.target.closest('.cv-node').dataset.node);
      if(i===4&&e.key==='Enter') {preview();return;}
      const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!offset) return;
      e.stopPropagation();e.preventDefault();takeOver();
      model.pos[i]=model.pos[i].map((p,k)=>clamp(p+offset[k]*8/(k?height:width),.14,.86));
      position(i);draw();
    });

    const focusTransform=()=>{
      const a=small.getBoundingClientRect(), b=large.getBoundingClientRect();
      return `translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width})`;
    };
    let closing;
    function preview() {
      if(!viewer.hidden) return;
      takeOver();
      restoreFocus=document.activeElement;
      small.pause();
      viewer.hidden=false;
      viewer.querySelector('button').focus({preventScroll:true});
      $('.cv-top').inert=board.inert=true;
      const seek=()=>{large.currentTime=small.currentTime||0;};
      if(large.readyState) seek(); else large.addEventListener('loadedmetadata',seek,{once:true});
      large.play().catch(()=>{});
      if(!still.matches) {
        viewer.animate([{opacity:0},{opacity:1}],{duration:180});
        large.animate([{transform:focusTransform()},{transform:'none'}],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)'});
      }
    }
    function close(focus=true) {
      if(viewer.hidden) return;
      if(closing && focus) return;
      large.pause();small.currentTime=large.currentTime||0;
      const hide=()=>{
        closing=null;viewer.hidden=true;$('.cv-top').inert=board.inert=false;
        if(focus&&root.contains(restoreFocus)) restoreFocus.focus({preventScroll:true});
      };
      if(!focus||still.matches) {
        closing?.cancel();
        hide();
      } else {
        large.animate([{transform:'none'},{transform:focusTransform()}],{duration:260,easing:'cubic-bezier(.3,.7,.25,1)'});
        closing=viewer.animate([{opacity:1},{opacity:0}],{duration:260});
        closing.onfinish=hide;
      }
    }
    function videoIcon() {
      const label=small.paused?'播放样片':'暂停样片';
      playButton.innerHTML=icon(small.paused?'play':'pause',14);
      playButton.setAttribute('aria-label',label);
      playButton.title=label;
    }
    small.addEventListener('pause',videoIcon);small.addEventListener('play',videoIcon);
    small.addEventListener('timeupdate',()=>{
      transport.querySelector('span').textContent='00:'+String(Math.floor(small.currentTime)).padStart(2,'0');
      transport.style.setProperty('--cv-pct',(small.currentTime/(small.duration||6))*100+'%');
    });
    root.addEventListener('click',e=>{
      const b=e.target.closest('[data-cv]');
      if(e.target===viewer) return close();
      const port=e.target.closest('[data-port]');
      if(port&&e.detail===0) {takeOver();selectPort(+port.parentElement.dataset.node,port.dataset.port);}
      if(!b||!model) return;
      takeOver();
      const cmd=b.dataset.cv;
      if(cmd==='preview') return preview();
      if(cmd==='close') return close();
      if(cmd==='video') {
        if(small.paused) small.play().catch(()=>{});else small.pause();
        return;
      }
      if(['pan','select','link'].includes(cmd)) return changeMode(mode===cmd?'select':cmd);
      if(cmd==='reset') {
        model.pos=positions[layout].map(p=>p.slice());
        nodes.forEach((n,i)=>{position(i);n.classList.remove('cv-selected');n.style.zIndex='';});
        resetLinks();changeMode('select');small.pause();small.currentTime=0;
      }
      if(cmd==='plus'||cmd==='minus') model.zoom=clamp(Math.round(model.zoom*10+(cmd==='plus'?1:-1))/10,.6,1.6);
      if(cmd==='fit'||cmd==='reset') Object.assign(model,{x:0,y:0,zoom:1});
      camera();
    });
    root.addEventListener('vs:time',e=>{if(active&&!touched) automatic(e.detail);});
    root.addEventListener('vs:play',e=>{
      auto=!!e.detail;
      if(!active) return;
      if(!auto) {small.pause();large.pause();}
      else if(!still.matches&&timeline>=1800&&!touched&&viewer.hidden) small.play().catch(()=>{});
    });
    const resize=new ResizeObserver(measure);
    const pauseOffscreen=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) {small.pause();large.pause();}
    });
    const pauseBackground=()=>{if(document.hidden) {small.pause();large.pause();}};
    resetLinks();changeMode('select');
    return {
      start(){
        active=true;touched=false;
        resize.observe(space);pauseOffscreen.observe(board);
        document.addEventListener('visibilitychange',pauseBackground);
        measure();automatic(0);
      },
      stop(){
        active=false;auto=false;small.pause();close(false);finish();
        resize.disconnect();pauseOffscreen.disconnect();
        document.removeEventListener('visibilitychange',pauseBackground);
      }
    };
  });
})();
