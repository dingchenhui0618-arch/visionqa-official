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

    /* 登录页那种「跟手卡片」：≤2.6° 倾角 + ≤6px 位移，指针离开归零，
       系统开了减少动态效果就完全不跟手（不做缩放，文字不会变形） */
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

    const PANELS = [
      {
        page: "爆款雷达",
        kicker: "RADAR · 检索 + 拆解",
        chip: "检索 2 积分 / 次",
        html:
          '<div class="rdr__search"><span class="rdr__q">白色连衣裙 · 家居布艺</span>' +
          '<span class="rdr__pf"><i class="on">抖音</i><i>小红书</i></span><span class="rdr__go">检索</span></div>' +
          '<div class="rdr__list">' +
            '<div class="rdr__row"><span class="rdr__no">01</span><span class="rdr__t">白色连衣裙 · 一镜到底的版型演示</span><span class="rdr__n"><b>3.2w</b> 播放</span><span class="rdr__n rdr__n--alt"><b>1.2k</b> 点赞</span><span class="rdr__act">拆解</span></div>' +
            '<div class="rdr__row"><span class="rdr__no">02</span><span class="rdr__t">家居布艺 · 三次对比镜头</span><span class="rdr__n"><b>2.6w</b> 播放</span><span class="rdr__n rdr__n--alt"><b>980</b> 收藏</span><span class="rdr__act">拆解</span></div>' +
            '<div class="rdr__row"><span class="rdr__no">03</span><span class="rdr__t">面料特写 · 口播带节奏</span><span class="rdr__n"><b>1.9w</b> 播放</span><span class="rdr__n rdr__n--alt"><b>760</b> 评论</span><span class="rdr__act">拆解</span></div>' +
          '</div>' +
          '<div class="rdr__deco"><span class="rdr__dk">拆解任务</span>' +
            '<span class="rdr__steps"><i>pending</i><i>parsing</i><i class="on">ready</i></span>' +
            '<span class="rdr__out">产出：钩子 · 分镜 · 拆解依据</span></div>' +
          '<p class="rdr__note">检索取平台原始互动数；拆解是把一条的口播或分镜贴进来，跑成可改的脚本模板——不加这一步，检索到的只是一条链接。</p>'
      },
      {
        page: "智能体接入",
        kicker: "ROOMS · 配对码接入",
        chip: "Beta",
        html:
          '<div class="mag">' +
            '<div class="mag__rooms">' +
              '<div class="mag__room on"><span>电商选题房</span><i>3 个智能体</i></div>' +
              '<div class="mag__room"><span>素材复刻房</span><i>1 个智能体</i></div>' +
              '<div class="mag__room"><span>合规答疑房</span><i>未接入</i></div>' +
            '</div>' +
            '<div class="mag__pair"><p class="mag__k">房间配对码</p><p class="mag__code">7419 23</p>' +
              '<p class="mag__hint">外部 Agent 用配对码换令牌、走 MCP 进房间，读得到模板就能直接复刻。人说的话与智能体说的话在同一条时间线上。</p>' +
              '<div class="mag__agents"><span>Claude Code</span><span>Cursor</span><span>CLI</span><span>MCP</span></div>' +
            '</div>' +
          '</div>'
      },
      {
        page: "快捷创作",
        kicker: "STUDIO · 对话 / 生图 / 生视频",
        chip: "已自建对话预设",
        html:
          '<div class="crt__compose"><span class="crt__input">写一句：给谁看、卖什么、几秒、什么调性…</span><span class="crt__send">生成</span></div>' +
          '<div class="crt__params">' +
            '<span class="crt__p"><i>模型</i>通用模型</span>' +
            '<span class="crt__p"><i>比例</i>9:16</span>' +
            '<span class="crt__p"><i>时长</i>12s</span>' +
            '<span class="crt__p"><i>画质</i>标准</span>' +
            '<span class="crt__p"><i>参考</i>我的资产 · 1</span>' +
          '</div>' +
          '<div class="crt__out">' +
            '<div class="crt__card on">01 主图</div>' +
            '<div class="crt__card">02 分镜</div>' +
            '<div class="crt__card">03 成片</div>' +
          '</div>'
      },
      {
        page: "无限画布",
        kicker: "BOARD · 自由摆放",
        chip: "排队位 2",
        html:
          '<div class="cvs">' +
            '<svg class="cvs__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
              '<path d="M 12 34 C 24 34, 26 52, 40 52" fill="none" stroke="rgba(10,10,11,.2)" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
              '<path d="M 12 72 C 24 72, 26 52, 40 52" fill="none" stroke="rgba(10,10,11,.2)" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
              '<path d="M 40 52 C 54 52, 58 32, 74 32" fill="none" stroke="rgba(10,10,11,.2)" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
              '<path d="M 40 52 C 54 52, 58 72, 74 72" fill="none" stroke="rgba(10,10,11,.2)" stroke-width="1.2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
            '</svg>' +
            '<div class="cvs__node" style="left:12%;top:34%">素材 01</div>' +
            '<div class="cvs__node" style="left:12%;top:72%">商品图 03</div>' +
            '<div class="cvs__node on" style="left:40%;top:52%">分镜 02</div>' +
            '<div class="cvs__node" style="left:74%;top:32%">出图 · 4 张</div>' +
            '<div class="cvs__node" style="left:74%;top:72%">出视频 · 12s</div>' +
          '</div>' +
          '<div class="cvs__status"><span>画布：电商 A</span><span>已连通</span><span>出图就地发生</span><span>专注</span></div>'
      },
      {
        page: "合规评审",
        kicker: "REVIEW · 能不能发",
        chip: "3 项命中",
        html:
          '<div class="rev">' +
            '<div class="rev__card"><span class="rev__verdict">需人工确认</span><span class="rev__count">红线词 · 违禁表述 · 站外导流 · AI 标识 · 时长与比例</span>' +
              '<div class="rev__meta"><span>抖音</span><span>9:16 · 15s</span></div>' +
              '<div class="rev__acts"><span class="on">改完再审</span><span>仍要发布</span></div>' +
            '</div>' +
            '<div class="rev__hits">' +
              '<div class="rev__hit"><i>01</i><b>绝对化用语「全网最低价」</b><em>广告法 9 条</em></div>' +
              '<div class="rev__hit"><i>02</i><b>资质缺 1 页 · 食品经营许可</b><em>行业规则</em></div>' +
              '<div class="rev__hit"><i>03</i><b>AI 生成内容未标识</b><em>平台规则 3.2</em></div>' +
            '</div>' +
          '</div>'
      },
      {
        page: "数据看板",
        kicker: "METRICS · 采公开指标",
        chip: "本周 12 条",
        html:
          '<div class="mtr__kpis">' +
            '<div class="mtr__kpi"><i>总播放</i><b>113,737</b></div>' +
            '<div class="mtr__kpi"><i>每万播放成本</i><b>¥0.42</b></div>' +
            '<div class="mtr__kpi"><i>未采集</i><b>1</b></div>' +
          '</div>' +
          '<div class="mtr__chart" aria-hidden="true">' +
            '<i style="--h:34%"></i><i style="--h:52%"></i><i style="--h:44%"></i><i style="--h:68%"></i>' +
            '<i style="--h:58%"></i><i class="on" style="--h:86%"></i><i style="--h:74%"></i><i style="--h:62%"></i>' +
            '<i style="--h:48%"></i><i style="--h:56%"></i><i style="--h:40%"></i><i style="--h:70%"></i>' +
          '</div>' +
          '<div class="mtr__rows">' +
            '<div class="mtr__row"><span>春日白色连衣裙 · 抖音</span><b>11.3w</b><i>¥0.42 / 万</i></div>' +
            '<div class="mtr__row"><span>坚果礼盒 15s · 小红书</span><b>4.8w</b><i>¥0.71 / 万</i></div>' +
            '<div class="mtr__row"><span>IP 设定板 · 视频号</span><b>未采集</b><i>—</i></div>' +
          '</div>'
      }
    ];

    const render = (i) => {
      const d = PANELS[i];
      if (!d) return;
      q("[data-wb-label]").textContent = d.page;
      q("[data-mock-kicker]").textContent = d.kicker;
      q("[data-mock-title]").textContent = d.page;
      q("[data-mock-chip]").textContent = d.chip;
      q("[data-mock-body]").innerHTML = d.html;
    };

    wbTabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        if (tab.getAttribute("aria-selected") === "true") return;
        wbTabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
        const mock = q("[data-wb-mock]");
        mock.classList.add("is-swapping");
        window.setTimeout(() => {
          render(i);
          mock.classList.remove("is-swapping");
        }, 130);
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const step = e.key === "ArrowRight" ? 1 : wbTabs.length - 1;
        const next = wbTabs[(i + step) % wbTabs.length];
        next.focus();
        next.click();
      });
    });
    render(0);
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
})();
