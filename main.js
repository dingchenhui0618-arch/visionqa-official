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

  /* workbench showcase：六块界面用胶囊按钮切换，面板是活的前端示意，不是截图 */
  const wbTabs = Array.from(doc.querySelectorAll("[data-wb-tab]"));
  if (wbTabs.length) {
    const WB = [
      { kicker: "WORKBENCH · 12 / 03", title: "评审台", page: "评审台", chip: "今日 3 条待审",
        tiles: [["待审", "12"], ["本周通过", "37"], ["需复核", "3"]],
        rows: [["RQ-0417", "春日白色连衣裙 · 抖音", "需确认", "warn", "12:40"],
               ["RQ-0416", "坚果礼盒 15s · 小红书", "通过", "", "11:02"],
               ["RQ-0415", "IP 设定板 · 视频号", "不通过", "fail", "09:18"]],
        foot: "依据不足写「无法判断」，不拿示例冒充结论。" },
      { kicker: "LEXICON · 12 / 03", title: "违禁词扫描", page: "违禁词扫描", chip: "命中 9 处",
        tiles: [["命中", "9"], ["绝对化用语", "4"], ["医疗宣称", "2"]],
        rows: [["LT-03", "「全网最低价」· 广告法 9 条", "命中", "fail", "00:03"],
               ["LT-11", "「行业第一」· 广告法 9 条", "命中", "fail", "00:11"],
               ["LT-14", "「治愈」· 平台规则 3.2", "待核", "warn", "00:14"]],
        foot: "每处命中带时间码与条款，不写「大概违规」。" },
      { kicker: "RULES · v3.2", title: "规则比对", page: "规则比对", chip: "规则版本 v3.2",
        tiles: [["法条", "12"], ["平台规则", "8"], ["本月改版", "2"]],
        rows: [["AD-09", "广告法 9 条 · 绝对化用语", "命中 4", "fail", ""],
               ["PL-32", "平台社区规则 3.2 · 站外导流", "命中 2", "warn", ""],
               ["QD-01", "行业资质 · 食品", "缺 1 页", "", ""]],
        foot: "判定必须指到条款原文与生效版本，改版后旧单自动进复核。" },
      { kicker: "EVIDENCE · bbox", title: "证据截图", page: "证据截图", chip: "区域 9 张",
        tiles: [["区域框选", "9"], ["原片对照", "3"], ["无法判断", "1"]],
        rows: [["BB-01", "bbox 0.61 / 0.38 / 0.08 / 0.30 · 字幕", "框选", "", "00:03"],
               ["BB-02", "bbox 0.24 / 0.12 / 0.31 / 0.22 · 包装面", "框选", "", "00:07"],
               ["BB-03", "分辨率不足，看不清批准文号", "转人工", "warn", "00:14"]],
        foot: "没有坐标的命中不给结论，先补原片。" },
      { kicker: "REVIEW · 12 / 03", title: "合规评审", page: "合规评审", chip: "3 份评审单",
        tiles: [["通过", "37"], ["需人工确认", "5"], ["不通过", "3"]],
        rows: [["RQ-0417", "资质缺 1 页 · 转人工复核", "需确认", "warn", "12:40"],
               ["RQ-0416", "4 条依据齐全 · 可直接发布", "通过", "", "11:02"],
               ["RQ-0415", "绝对化用语 2 处 · 已给整改", "不通过", "fail", "09:18"]],
        foot: "评审器只给判定与整改建议，不替人签字。" },
      { kicker: "METRICS · 2026-12", title: "风险看板", page: "风险看板", chip: "本周 12 条",
        tiles: [["违规率", "1.2%"], ["每万播放", "¥0.42"], ["值得复投", "6"]],
        rows: [["M-01", "本周 3 条超 2% 阈值 · 先停投流", "停投", "fail", ""],
               ["M-02", "春日连衣裙 · 同批最省", "复投", "", ""],
               ["M-03", "平台未给播放中位数", "未采集", "warn", ""]],
        foot: "采不到的指标写「未采集」，不拿估算填表。" }
    ];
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
    const render = (i) => {
      const d = WB[i]; if (!d) return;
      q("[data-wb-label]").textContent = d.page;
      q("[data-mock-kicker]").textContent = d.kicker;
      q("[data-mock-title]").textContent = d.title;
      q("[data-mock-chip]").textContent = d.chip;
      d.tiles.forEach((t, n) => {
        q("[data-mock-k" + (n + 1) + "]").textContent = t[0];
        q("[data-mock-v" + (n + 1) + "]").textContent = t[1];
      });
      const host = q("[data-mock-rows]");
      host.innerHTML = d.rows.map((r) => {
        const cls = r[3] ? " mock__tag--" + r[3] : "";
        return '<div class="mock__row"><span class="mock__no">' + r[0] + '</span><span class="mock__what">' + r[1] +
          '</span><span class="mock__tag' + cls + '">' + r[2] + '</span><span class="mock__time">' + r[4] + '</span></div>';
      }).join("");
      q("[data-mock-foot]").textContent = d.foot;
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
