(() => {
  const doc = document;
  const root = doc.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav + progress */
  const nav = doc.querySelector("[data-nav]");
  const progress = doc.querySelector("[data-progress]");
  const heroStage = doc.querySelector(".hero--stage");
  /* 浅底区块：hero 与 02 工作台；导航压在上面时要反色，否则深色条压在浅底上很脏 */
  const lightSections = [heroStage, doc.querySelector("#workbench")].filter(Boolean);
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (nav) {
      nav.dataset.scrolled = y > 8 ? "true" : "false";
      const probe = y + 72;
      const light = lightSections.some((el) => {
        if (!el.classList.contains("hero--light") && el.id !== "workbench") return false;
        return probe >= el.offsetTop && probe < el.offsetTop + el.offsetHeight;
      });
      nav.dataset.tone = light ? "light" : "dark";
      doc.body.dataset.navTone = light ? "light" : "dark";
    }
    if (progress) {
      const max = doc.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.width = (pct * 100).toFixed(2) + "%";
    }
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* mobile menu */
  const toggle = doc.querySelector("[data-menu-toggle]");
  const menu = doc.querySelector("[data-mobile-menu]");
  const closeMenu = () => {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", "false");
    menu.dataset.open = "false";
    menu.hidden = true;
    doc.body.dataset.menuOpen = "false";
  };
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      menu.dataset.open = String(open);
      menu.hidden = !open;
      doc.body.dataset.menuOpen = String(open);
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
    doc.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
    window.matchMedia("(min-width: 981px)").addEventListener("change", (e) => {
      if (e.matches) closeMenu();
    });
  }

  /* reveal */
  const reveals = Array.from(doc.querySelectorAll("[data-reveal]"));
  if (!reduce && "IntersectionObserver" in window) {
    const groups = new Map();
    reveals.forEach((el) => {
      const section = el.closest("section") || doc.body;
      const n = groups.get(section) || 0;
      el.style.setProperty("--reveal-delay", Math.min(n * 70, 350) + "ms");
      groups.set(section, n + 1);
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-revealed"));
  }

  /* active section link */
  const navLinks = Array.from(doc.querySelectorAll("[data-nav-link]"));
  const sections = navLinks
    .map((a) => doc.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const active = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((a) => a.setAttribute("aria-current", a.getAttribute("href") === id ? "true" : "false"));
        });
      },
      { rootMargin: "-38% 0px -48% 0px", threshold: 0 }
    );
    sections.forEach((s) => active.observe(s));
  }

  /* hero waves */
  const waves = doc.querySelector("[data-waves]");
  if (waves) {
    const wctx = waves.getContext("2d");
    const reduceWaves = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let waveRaf = 0;
    const resizeWaves = () => {
      waves.width = waves.clientWidth;
      waves.height = waves.clientHeight;
    };
    const drawWaves = (seconds) => {
      const w = waves.width, h = waves.height;
      wctx.clearRect(0, 0, w, h);
      const waveRGB = (getComputedStyle(waves).getPropertyValue("--wave-rgb").trim() || "255, 255, 255");
      const waveMul = parseFloat(getComputedStyle(waves).getPropertyValue("--wave-alpha")) || 1;
      for (let i = 0; i < 3; i += 1) {
        wctx.beginPath();
        wctx.lineWidth = 2;
        wctx.strokeStyle = "rgba(" + waveRGB + ", " + ((0.055 - i * 0.012) * waveMul) + ")";
        for (let x = 0; x < w; x += 5) {
          const y = h * 0.6 + Math.sin(x * 0.003 + seconds + i * 2) * 50 + Math.sin(x * 0.007 + seconds * 0.5 + i) * 30 + i * 120;
          if (x === 0) wctx.moveTo(x, y);
          else wctx.lineTo(x, y);
        }
        wctx.stroke();
      }
    };
    const loopWaves = (t) => {
      drawWaves(t / 1000);
      waveRaf = requestAnimationFrame(loopWaves);
    };
    resizeWaves();
    if (reduceWaves) drawWaves(0);
    else waveRaf = requestAnimationFrame(loopWaves);
    window.addEventListener("resize", resizeWaves);
  }

  /* hero card wall tilt */
  const wall = doc.querySelector("[data-wall]");
  if (heroStage && wall) {
    const cards = Array.from(wall.querySelectorAll("[data-tilt]"));
    const reduceTilt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cards.forEach((card, i) => {
      card.style.setProperty("--d", 260 + i * 70 + "ms");
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => card.classList.add("is-in")));
    });
    if (!reduceTilt) {
      const state = cards.map(() => ({ rx: 0, ry: 0 }));
      let pointer = { x: 0, y: 0, active: false };
      let tiltRaf = 0;
      heroStage.addEventListener("pointermove", (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      });
      heroStage.addEventListener("pointerleave", () => { pointer.active = false; });
      const tick = () => {
        const stageW = Math.max(480, heroStage.clientWidth);
        const stageH = Math.max(480, heroStage.clientHeight);
        cards.forEach((card, i) => {
          let targetRx = 0, targetRy = 0;
          if (pointer.active) {
            const r = card.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            targetRy = Math.max(-18, Math.min(18, ((pointer.x - cx) / stageW) * 25));
            targetRx = Math.max(-18, Math.min(18, (-(pointer.y - cy) / stageH) * 25));
          }
          const s = state[i];
          s.rx += (targetRx - s.rx) * 0.12;
          s.ry += (targetRy - s.ry) * 0.12;
          card.style.transform = "rotateX(" + s.rx.toFixed(2) + "deg) rotateY(" + s.ry.toFixed(2) + "deg)";
        });
        tiltRaf = window.requestAnimationFrame(tick);
      };
      tiltRaf = window.requestAnimationFrame(tick);
    }
  }

  /* workbench showcase：六个工作面各自渲染一块界面（不用截图），胶囊切换 */
  const wbTabs = Array.from(doc.querySelectorAll("[data-wb-tab]"));
  if (wbTabs.length) {
    const q = (sel) => doc.querySelector(sel);

    /* 登录页那种「跟手卡片」：≤2.6° 倾角 + ≤6px 位移，指针离开归零 */
    const tilt = q("[data-wb-tilt]");
    if (tilt && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const MAX_ROTATE = 2.6;
      const MAX_SHIFT = 6;
      tilt.addEventListener("pointermove", (e) => {
        const r = tilt.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const x = ((e.clientX - r.left) / r.width) * 2 - 1;
        const y = ((e.clientY - r.top) / r.height) * 2 - 1;
        tilt.style.transform =
          "perspective(1200px) rotateX(" + (-y * MAX_ROTATE * 0.75).toFixed(2) + "deg) rotateY(" + (x * MAX_ROTATE).toFixed(2) + "deg) " +
          "translate3d(" + (x * MAX_SHIFT).toFixed(2) + "px, " + (y * MAX_SHIFT * 0.6).toFixed(2) + "px, 0)";
      });
      tilt.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
    }

    /* 每个面板自己的动效：切走时必须停，免得在隐藏节点上跑 */
    let panelTimer = 0;
    const stopPanel = () => {
      if (panelTimer) { window.clearInterval(panelTimer); panelTimer = 0; }
    };

    /* A2：用户先发一句（右侧），五个智能体逐条回 */
    const runChat = () => {
      const msgs = Array.from(doc.querySelectorAll("[data-chat-msg]"));
      if (!msgs.length) return;
      /* 关掉动效时直接把整段对话摆出来，不逐条演 */
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        msgs.forEach((m) => m.classList.remove("is-hidden"));
        return;
      }
      const chat = doc.querySelector("[data-chat]");
      let i = 0;
      let hold = false;
      const step = () => {
        if (!chat || !chat.isConnected) { stopPanel(); return; }
        if (i >= msgs.length) {
          /* 最后一轮多停一拍再重来，清空后立刻放回用户那句，中间不留空白 */
          if (!hold) { hold = true; return; }
          hold = false;
          msgs.forEach((m) => m.classList.add("is-hidden"));
          i = 1;
          msgs[0].classList.remove("is-hidden");
          return;
        }
        msgs[i].classList.remove("is-hidden");
        i += 1;
      };
      msgs.forEach((m) => m.classList.add("is-hidden"));
      step();
      panelTimer = window.setInterval(step, 1150);
    };

    /* B3：播放数从 0 涨到目标值，之后每隔一会儿跳一下 */
    const runCounters = () => {
      const els = Array.from(doc.querySelectorAll("[data-count]"));
      if (!els.length) return;
      const paint = (el, v) => {
        const t = el.dataset.fmt;
        if (t === "wan") el.textContent = (v / 10000).toFixed(1) + " 万";
        else if (t === "num") el.textContent = Math.round(v).toLocaleString("en-US");
        else if (t === "money") el.textContent = (v / 100).toFixed(2);
        else el.textContent = String(v);
      };
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      els.forEach((el) => {
        const target = Number(el.dataset.count) || 0;
        if (still) { paint(el, target); return; }
        const t0 = performance.now();
        const dur = 900;
        const tick = (t) => {
          if (!el.isConnected) return;
          const p = Math.min(1, (t - t0) / dur);
          paint(el, Math.round(target * (1 - Math.pow(1 - p, 3))));
          if (p < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });
      const live = doc.querySelector("[data-live-plays]");
      if (live && !still) {
        const perWan = doc.querySelector("[data-live-per-wan]");
        let v = Number(live.dataset.count) || 0;
        panelTimer = window.setInterval(() => {
          if (!live.isConnected) { stopPanel(); return; }
          v += 60 + Math.round(Math.random() * 260);
          live.dataset.count = String(v);
          paint(live, v);
          if (perWan) perWan.textContent = ((Number(perWan.dataset.cost) || 0) * 10000 / v).toFixed(2);
          live.classList.add("is-tick");
          window.setTimeout(() => live.classList.remove("is-tick"), 260);
        }, 2200);
      }
    };

    const AV = {
      claude: '<span class="rms__av rms__av--img" title="Claude Code"><img src="/assets/img/agents/claude.svg?v=2" alt="Claude Code" /></span>',
      openai: '<span class="rms__av rms__av--img" title="Codex"><img src="/assets/img/agents/openai.svg?v=2" alt="Codex" /></span>',
      deepseek: '<span class="rms__av rms__av--img" title="DeepSeek"><img src="/assets/img/agents/deepseek.svg?v=2" alt="DeepSeek" /></span>',
      buddy: '<span class="rms__av rms__av--img rms__av--app" title="WorkBuddy"><img src="/assets/img/agents/workbuddy.png?v=2" alt="WorkBuddy" /></span>',
      doubao: '<span class="rms__av rms__av--img rms__av--app" title="豆包"><img src="/assets/img/agents/doubao.png?v=2" alt="豆包" /></span>',
      me: '<span class="rms__av" title="你">我</span>'
    };

    const radarRows = [
      ["01", "白色连衣裙 · 一镜到底的版型演示", "3.2w", "播放", "1.2k", "点赞"],
      ["02", "家居布艺 · 三次对比镜头", "2.6w", "播放", "980", "收藏"],
      ["03", "面料特写 · 口播带节奏", "1.9w", "播放", "760", "评论"],
      ["04", "同款不同色 · 五套穿搭", "1.4w", "播放", "620", "转发"]
    ].map((r) =>
      '<div class="rdr__row"><span class="rdr__no">' + r[0] + '</span><span class="rdr__t">' + r[1] + '</span>' +
      '<span class="rdr__n"><b>' + r[2] + '</b> ' + r[3] + '</span>' +
      '<span class="rdr__n rdr__n--alt"><b>' + r[4] + '</b> ' + r[5] + '</span>' +
      '<span class="rdr__act">拆解</span></div>'
    ).join("");

    const chat = [
      ["me", "这条白色连衣裙要发抖音，帮我从选题到成片走一遍。", "现在"],
      ["claude", "Claude Code", "11:02", "检索回来了 37 条，我按前三秒的钩子分成三类：版型演示、对比镜头、面料特写。"],
      ["openai", "Codex", "11:05", "拆解任务跑完了：钩子、分镜和依据都写进模板库，可以直接套。"],
      ["buddy", "WorkBuddy", "11:07", "我按 9:16 重排了一版分镜，素材已经拉进画布。"],
      ["doubao", "豆包", "11:09", "口播改短了两句，现在 12 秒，念下来不赶。"],
      ["deepseek", "DeepSeek", "11:12", "合规那两条命中先改，不然大概率限流，改完再发。"]
    ].map((m) => {
      const me = m[0] === "me";
      /* 自己那句只留气泡，不叠「你 / 现在」，右侧对齐更像真在用 */
      return '<div class="rms__msg' + (me ? " rms__msg--me" : "") + '" data-chat-msg>' + AV[m[0]] +
        '<div>' + (me ? "" : "<b>" + m[1] + "</b><i>" + m[2] + "</i>") + "<p>" + (me ? m[1] : m[3]) + "</p></div></div>";
    }).join("");

    const rooms = [
      ["claude", "电商选题小组", "5 个智能体 · 3 条未读", true],
      ["openai", "素材复刻小组", "2 个智能体", false],
      ["deepseek", "合规答疑小组", "1 个智能体", false]
    ].map((r) =>
      '<div class="rms__room' + (r[3] ? " on" : "") + '">' + AV[r[0]] + '<div><b>' + r[1] + '</b><i>' + r[2] + '</i></div></div>'
    ).join("");

    const clips = [
      ["/assets/img/works/work-burger-film.webp", "汉堡 · 15s 成片", "00:15", false],
      ["/assets/img/works/work-nuts-film.webp", "坚果 · 产品特写", "00:12", false],
      ["/assets/img/works/work-ip-sheet.webp", "IP 设定板 · 形象一致", "00:06", false],
      ["/assets/img/works/work-kitty.webp", "猫咪 · 角色动效", "00:08", false],
      ["/assets/img/board/scene-greenhouse.webp", "场景 · 雪地温室", "00:03", false],
      ["/assets/img/board/char-child.webp", "角色 · 三视图设定", "", true]
    ].map((c) =>
      '<figure class="crt__clip' + (c[3] ? " crt__clip--still" : "") + '"><div class="crt__film"><img src="' + c[0] + '" alt="' + c[1] + '" loading="lazy" />' +
      (c[3] ? "" : '<span class="crt__play"><i></i></span><span class="crt__dur">' + c[2] + '</span>') +
      '</div><figcaption><b>' + c[1] + '</b></figcaption></figure>'
    ).join("");

    const hits = [
      ["红线", "block", "命中平台红线词：「全网最低价」", "《广告法》第九条：禁止使用「国家级 / 最高级 / 最佳」等绝对化用语", "改：换成「本次活动价」"],
      ["红线", "block", "出现站外导流：「加微 · 私信领券」", "抖音社区规范：不得引导站外交易或私域导流", "改：删掉导流口播与字幕"],
      ["整改", "fix", "没有标注 AI 生成", "抖音 / 小红书 2025 年起要求对 AI 生成内容做显著标识", "改：发布时勾选「AI 生成」"],
      ["整改", "fix", "封面文字占比 26%（建议 ≤ 20%）", "各平台封面规范：文字面积不超过封面 1/5", "改：缩到 18% 以内"]
    ].map((h) =>
      '<div class="rev__hit rev__hit--' + h[1] + '"><i>' + h[0] + '</i><b>' + h[2] + '</b><p>' + h[3] + '</p><em>' + h[4] + '</em></div>'
    ).join("");

    const tableRows = [
      ["春日白色连衣裙 · 种草图", "抖音 · 小红书", "250", "0 秒", "可发布", "51,247", "48.78"],
      ["坚果礼盒 15s · 开箱", "小红书", "180", "15 秒", "需修改", "24,000", "75.00"]
    ].map((r) =>
      '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td class="is-num">' + r[2] + '</td><td class="is-num">' + r[3] + '</td>' +
      '<td>' + r[4] + '</td><td class="is-num">' + r[5] + '</td><td class="is-num">' + r[6] + '</td></tr>'
    ).join("");

    const PANELS = [
      {
        page: "爆款雷达",
        kicker: "RADAR · 检索 + 拆解",
        chip: "检索 2 积分 / 次",
        html:
          '<div class="rdr__search"><span class="rdr__q">白色连衣裙 · 家居布艺</span>' +
          '<span class="rdr__pf"><i class="on">抖音</i><i>小红书</i></span><span class="rdr__go">检索</span></div>' +
          '<div class="rdr__list">' + radarRows + '</div>' +
          '<div class="rdr__deco"><span class="rdr__dk">拆解任务</span>' +
            '<span class="rdr__steps"><i>pending</i><i>parsing</i><i class="on">ready</i></span>' +
            '<span class="rdr__out">产出：钩子 · 分镜 · 拆解依据</span></div>' +
          '<div class="rdr__hist"><span>白色连衣裙</span><span>家居布艺</span><span>夏季新品</span><em>历史只存条件，点一下填回表单</em></div>' +
          '<p class="mock__hint">每次检索 2 积分，检索失败原路退回；示例结果不扣积分。拆解出来的模板可以反复套，不另扣检索费。</p>'
      },
      {
        page: "智能体接入",
        kicker: "ROOMS · 多智能体同房",
        chip: "Beta · 5 个已接入",
        html:
          '<div class="rms">' +
            '<div class="rms__list">' + rooms + '</div>' +
            '<div class="rms__right">' +
              '<div class="crab-stage" aria-hidden="true">' +
                '<span class="crab-stage__label">ROOMS · 1a</span>' +
                '<div class="crab-rail"></div>' +
              '</div>' +
              '<div class="rms__thread" data-chat>' +
                '<div class="rms__head"><b>电商选题小组</b><span class="rms__pair">配对码 7419 23</span></div>' +
                '<div class="rms__msgs">' + chat + '</div>' +
                '<div class="rms__compose"><span>说点什么…</span><button>发送</button></div>' +
              '</div>' +
              /* 螃蟹挂在整列上，才能从护栏掉到输入框、再从顶上掉回护栏 */
              '<span class="crab" aria-hidden="true"><img src="/assets/img/agents/crab.webp" alt="" /></span>' +
            '</div>' +
          '</div>'
      },
      {
        page: "快捷创作",
        kicker: "STUDIO · 对话 / 生图 / 生视频",
        chip: "样片 6 条",
        html:
          '<div class="crt__compose"><span class="crt__input">写一句：给谁看、卖什么、几秒、什么调性…</span><span class="crt__send">生成</span></div>' +
          '<div class="crt__params">' +
            '<span class="crt__p"><i>模型</i>通用模型</span>' +
            '<span class="crt__p"><i>比例</i>9:16</span>' +
            '<span class="crt__p"><i>时长</i>12s</span>' +
            '<span class="crt__p"><i>画质</i>标准</span>' +
            '<span class="crt__p"><i>参考</i>我的资产 · 1</span>' +
          '</div>' +
          '<div class="crt__grid">' + clips + '</div>' +
          '<p class="crt__note">前五条是已交付成片的首帧，加了轻微运镜当预览；最后一条是三视图设定，只出图不出片。</p>'
      },
      {
        page: "无限画布",
        kicker: "BOARD · 自由摆放",
        chip: "5 节点 · 排队 2",
        html:
          '<div class="cvsx">' +
            '<div class="cvsx__bar"><span class="cvsx__logo"><i></i>VisionQA Canvas</span><span class="cvsx__ver">v2.0.9.7</span>' +
              '<span class="cvsx__crumb">默认画布</span><span class="cvsx__meta">5 节点</span>' +
              '<span class="cvsx__btns"><i>导入</i><i>写笔记</i><i>专注</i><i>新窗口</i></span></div>' +
            '<div class="cvsx__body">' +
              '<div class="cvsx__rail"><i>+</i><i>▭</i><i>◇</i><i>◯</i><i>◈</i><i>⚙</i></div>' +
              '<div class="cvsx__canvas">' +
                '<svg class="cvsx__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
                  '<path d="M 24 27 C 40 27, 56 42, 74 46" fill="none" stroke="rgba(10,10,11,.22)" stroke-width="1" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
                  '<path d="M 54 27 C 62 27, 68 38, 74 45" fill="none" stroke="rgba(10,10,11,.22)" stroke-width="1" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
                  '<path d="M 24 73 C 40 73, 56 60, 74 54" fill="none" stroke="rgba(10,10,11,.22)" stroke-width="1" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
                  '<path d="M 54 73 C 62 73, 68 62, 74 55" fill="none" stroke="rgba(10,10,11,.22)" stroke-width="1" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
                '</svg>' +
                '<div class="cvsx__card" style="left:17%;top:27%;width:118px;height:66px;transform:translate(-50%,-50%)"><img src="/assets/img/board/char-child.webp" alt="角色 儿童三视图" /><span>角色 · 儿童</span></div>' +
                '<div class="cvsx__card" style="left:47%;top:27%;width:118px;height:66px;transform:translate(-50%,-50%)"><img src="/assets/img/board/char-worker.webp" alt="角色 工人设定" /><span>角色 · 工人</span></div>' +
                '<div class="cvsx__card" style="left:17%;top:73%;width:118px;height:66px;transform:translate(-50%,-50%)"><img src="/assets/img/board/scene-grow.webp" alt="场景 室内" /><span>场景 · 室内</span></div>' +
                '<div class="cvsx__card" style="left:47%;top:73%;width:118px;height:66px;transform:translate(-50%,-50%)"><img src="/assets/img/board/scene-station.webp" alt="场景 站台" /><span>场景 · 站台</span></div>' +
                '<div class="cvsx__video" style="left:81%;top:50%;width:104px;height:150px;transform:translate(-50%,-50%)"><img src="/assets/img/board/video-cover.webp" alt="成片封面" /><span class="cvsx__play"><i></i></span><span>成片 · 12s · 已生成</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="cvsx__foot">画布：默认 · 已连通 · 出图就地发生<em><i>100%</i><i>适应</i><i>全屏</i></em></div>' +
          '</div>'
      },
      {
        page: "合规评审",
        kicker: "REVIEW · 能不能发",
        chip: "4 项命中",
        html:
          '<div class="rev">' +
            '<div class="rev__form">' +
              '<div class="rev__row"><i>平台</i><span class="on">抖音</span><span>小红书</span><span>视频号</span></div>' +
              '<div class="rev__row"><i>类型</i><span class="on">短视频</span><span>图文</span><span>纯文案</span></div>' +
              '<div class="rev__row"><i>参数</i><span>9:16</span><span>15s</span><span>标题 22 字</span></div>' +
              '<div class="rev__verdict"><b>不可发布</b><em>2 项红线 · 2 项整改</em>' +
                '<p>命中平台红线或法规禁止项，发出去大概率被拒审。</p>' +
                '<div class="rev__acts"><span class="on">改完再审</span><span>仍要发布</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="rev__hits">' + hits + '</div>' +
          '</div>' +
          '<div class="rev__hist">最近判定<span>12-08 11:02 · 不可发布</span><span>12-07 18:20 · 可发布</span><span>12-06 09:41 · 需修改</span></div>'
      },
      {
        page: "数据看板",
        kicker: "METRICS · 采公开指标",
        chip: "本周 12 条",
        html:
          '<div class="mtr__kpis">' +
            '<div class="mtr__kpi"><i>总播放</i><b class="is-live" data-count="75247" data-fmt="num" data-live-plays="75247">75,247</b><span>已采集 2 / 3 条链接，只算采到的部分</span></div>' +
            '<div class="mtr__kpi"><i>总成本</i><b data-count="430">430</b><span>积分 · 评分 · 工作流消耗</span></div>' +
            '<div class="mtr__kpi"><i>每万播放成本</i><b data-count="5714" data-fmt="money" data-live-per-wan="5714" data-cost="430">57.14</b><span>按已采集的播放实时重算</span></div>' +
          '</div>' +
          '<div class="mtr__head"><b>作品表现</b><span>2 条作品 · 2 / 3 条链接已采集</span></div>' +
          '<table class="mtr__table"><thead><tr><th>作品</th><th>平台</th><th class="is-num">成本</th><th class="is-num">时长</th><th>发布风险</th><th class="is-num">播放</th><th class="is-num">每万成本</th></tr></thead>' +
          '<tbody>' + tableRows + '</tbody></table>' +
          '<div class="mtr__cand"><b>待确认的候选：手冲咖啡入门 · 水温 92 度的理由</b><span>18.2 万播放 · 1.3 万赞</span><button>确认收录</button></div>' +
          '<div class="mtr__empty">还有 1 条链接没采到数据，采不到的写「未采集」，不估算<button>立即检索</button></div>' +
          '<p class="mock__hint">指标按天从平台公开数据回填；播放为 0 或未采集时不参与每万播放成本的计算。</p>'
      }
    ];

    const render = (i) => {
      const d = PANELS[i];
      if (!d) return;
      stopPanel();
      q("[data-wb-label]").textContent = d.page;
      q("[data-mock-kicker]").textContent = d.kicker;
      q("[data-mock-title]").textContent = d.page;
      q("[data-mock-chip]").textContent = d.chip;
      const body = q("[data-mock-body]");
      body.innerHTML = d.html;
      if (i === 1) runChat();
      if (i === 5) runCounters();
    };

    const mock = q("[data-wb-mock]");
    const stage = q("#workbench");
    const SWAP_MS = 220;
    const AUTO_MS = 5000;
    let swapTimer = 0;
    let autoTimer = 0;
    let inView = false;
    let holding = false;

    const current = () => wbTabs.findIndex((t) => t.getAttribute("aria-selected") === "true");

    /* 只在这一屏可见、且没被指针压住时轮换；每切一块重新计时 */
    const sync = () => {
      window.clearInterval(autoTimer);
      autoTimer = 0;
      if (!inView || holding || doc.hidden) return;
      autoTimer = window.setInterval(() => go((current() + 1) % wbTabs.length), AUTO_MS);
    };

    /* 切一块：淡出 → 全透明时换内容 → 淡入，中间不闪 */
    const go = (i) => {
      if (i === current()) return;
      wbTabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
      mock.classList.add("is-swapping");
      window.clearTimeout(swapTimer);
      swapTimer = window.setTimeout(() => {
        render(i);
        mock.classList.remove("is-swapping");
      }, SWAP_MS);
      sync();
    };

    /* 左右两侧的切换按钮：和胶囊同一个 go()，点完重新计时 */
    const stepPrev = q("[data-wb-prev]");
    const stepNext = q("[data-wb-next]");
    if (stepPrev) stepPrev.addEventListener("click", () => go((current() - 1 + wbTabs.length) % wbTabs.length));
    if (stepNext) stepNext.addEventListener("click", () => go((current() + 1) % wbTabs.length));

    wbTabs.forEach((tab, i) => {
      tab.addEventListener("click", () => go(i));
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const step = e.key === "ArrowRight" ? 1 : wbTabs.length - 1;
        const next = wbTabs[(step + i) % wbTabs.length];
        next.focus();
        next.click();
      });
    });

    /* 鼠标移上去（或键盘焦点落进来）就停；移开再接着轮 */
    stage.addEventListener("pointerenter", (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      holding = true;
      sync();
    });
    stage.addEventListener("pointerleave", () => { holding = false; sync(); });
    stage.addEventListener("focusin", () => { holding = true; sync(); });
    stage.addEventListener("focusout", () => { holding = false; sync(); });
    doc.addEventListener("visibilitychange", sync);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        inView = entries.some((e) => e.isIntersecting);
        sync();
      }, { threshold: 0.2 }).observe(stage);
    } else {
      inView = true;
    }

    render(0);
    sync();
  }

  /* copy buttons */
  doc.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = doc.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        doc.body.appendChild(ta);
        ta.select();
        try { doc.execCommand("copy"); } catch {}
        ta.remove();
      }
      const prev = btn.dataset.copied;
      const original = btn.innerHTML;
      btn.dataset.copied = "true";
      btn.textContent = "已复制";
      window.setTimeout(() => {
        btn.dataset.copied = prev || "false";
        btn.innerHTML = original;
      }, 1600);
    });
  });
  /* 登录态 CTA：同源 /api/me 有会话就直接进工作台，没会话就去登录页。
     静态站没有后端，这里只做“读一次会话”，失败一律按未登录处理，不阻塞渲染。 */
  const authLinks = doc.querySelectorAll("[data-auth-cta]");
  if (authLinks.length) {
    const paint = (signedIn) => {
      authLinks.forEach((link) => {
        const inHref = link.getAttribute("data-auth-href-in") || "/workbench/";
        const outHref = link.getAttribute("data-auth-href-out") || "/workbench/#/login";
        link.setAttribute("href", signedIn ? inHref : outHref);
        link.textContent = signedIn ? "进入工作台" : "登录";
        link.dataset.auth = signedIn ? "in" : "out";
      });
    };
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = window.setTimeout(() => ctrl && ctrl.abort(), 4000);
    fetch("/api/me", { credentials: "same-origin", headers: { accept: "application/json" }, signal: ctrl ? ctrl.signal : undefined })
      .then((res) => paint(res.ok))
      .catch(() => paint(false))
      .finally(() => window.clearTimeout(timer));
  }
})();
