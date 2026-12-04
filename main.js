(() => {
  const doc = document;
  const root = doc.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav + progress */
  const nav = doc.querySelector("[data-nav]");
  const progress = doc.querySelector("[data-progress]");
  const heroStage = doc.querySelector(".hero--stage");
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (nav) {
      nav.dataset.scrolled = y > 8 ? "true" : "false";
      const heroBottom = heroStage ? heroStage.offsetTop + heroStage.offsetHeight : 0;
      const light = heroStage && heroStage.classList.contains("hero--light") && y < heroBottom - 64;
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
      el.style.setProperty("--reveal-delay", Math.min(n * 55, 275) + "ms");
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

  /* contact sheet tilt */
  const sheet = doc.querySelector("[data-sheet]");
  if (sheet) {
    sheet.addEventListener("pointermove", (e) => {
      const r = sheet.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      sheet.style.transform = "perspective(1500px) rotateX(" + (-py * 2.4).toFixed(2) + "deg) rotateY(" + (px * 2.4).toFixed(2) + "deg)";
    });
    sheet.addEventListener("pointerleave", () => { sheet.style.transform = ""; });
  }

  /* playground physics */
  const play = doc.querySelector("[data-play]");
  if (play && window.Matter) {
    const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Events, Body } = window.Matter;
    const scene = play.querySelector("[data-play-scene]");
    const resetBtn = play.querySelector("[data-play-reset]");
    const reducePlay = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = [
      { bg: "#1e2844", fg: "#ffffff", w: 150, h: 190, d: "M12 3l2.4 5.3 5.6.6-4 4 1 5.6L12 15.6 7 18.5l1-5.6-4-4 5.6-.6z" },
      { bg: "#6cc7e0", fg: "#0a3a4a", w: 165, h: 210, d: "M6 13a4 4 0 0 1 1-7.9A5 5 0 0 1 17 7a3.5 3.5 0 0 1 .6 6.9z" },
      { bg: "#f3cf3a", fg: "#4a3a00", w: 155, h: 195, d: "M6 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" },
      { bg: "#6a2a56", fg: "#f5d0e5", w: 160, h: 200, d: "M10 17s-7-4.3-7-9a3.8 3.8 0 0 1 7-2.2A3.8 3.8 0 0 1 17 8c0 4.7-7 9-7 9z" },
      { bg: "#d6642b", fg: "#ffe4d0", w: 150, h: 195, d: "M10 2c1 3-1 4 1 7 1-2 0-4 2-5 2 3 4 6 4 9a7 7 0 1 1-14 0c0-4 4-6 7-11z" },
      { bg: "#b7e04a", fg: "#2a4200", w: 170, h: 185, d: "M3 16l3-9 5 4 5-7 1 12z" },
      { bg: "#e08534", fg: "#ffe8d4", w: 160, h: 195, d: "M6 3h2v9h2V6h2v6h2V4h2v9a5 5 0 0 1-10 0z" },
      { bg: "#bcaee0", fg: "#2a1a4a", w: 160, h: 200, d: "M3 7h8l2 2h4v8H3zM7 12h6v4H7z" },
    ];

    let engine = null;
    let runner = null;
    let nodes = [];
    let started = false;
    let width = 0;
    let height = 0;
    let scale = 1;

    const scaleFor = (w) => (w < 640 ? 0.46 : w < 1024 ? 0.66 : 1);
    const HUD = 56;

    const spawn = (card, i) => {
      scale = scaleFor(width);
      const el = doc.createElement("div");
      el.className = "play__card";
      el.style.background = card.bg;
      el.style.width = card.w * scale + "px";
      el.style.height = card.h * scale + "px";
      el.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="' + card.fg + '" aria-hidden="true"><path d="' + card.d + '"/></svg>';
      scene.appendChild(el);
      const body = Bodies.rectangle(
        Math.random() * (width - card.w * scale - 40) + (card.w * scale) / 2 + 20,
        -200 - i * 90 - Math.random() * 120,
        card.w * scale,
        card.h * scale,
        { restitution: 0.15, friction: 0.4, frictionStatic: 0.8, frictionAir: 0.02, density: 0.002, angle: (Math.random() - 0.5) * 0.6 }
      );
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.08);
      return { body, el };
    };

    const start = () => {
      if (started) return;
      started = true;
      width = scene.clientWidth;
      height = scene.clientHeight;
      engine = Engine.create();
      engine.gravity.y = 1;
      engine.positionIterations = 10;
      engine.velocityIterations = 8;
      const wall = 400;
      // 地面留出底部 HUD（提示 + 重新落下）的高度，卡片不会压住按钮
      const ground = Bodies.rectangle(width / 2, height - HUD + wall / 2, width * 3, wall, { isStatic: true });
      const ceiling = Bodies.rectangle(width / 2, -wall / 2 - 900, width * 3, wall, { isStatic: true });
      const left = Bodies.rectangle(-wall / 2, height / 2, wall, height * 6, { isStatic: true });
      const right = Bodies.rectangle(width + wall / 2, height / 2, wall, height * 6, { isStatic: true });
      Composite.add(engine.world, [ground, ceiling, left, right]);
      nodes = palette.map(spawn);
      Composite.add(engine.world, nodes.map((n) => n.body));
      runner = Runner.create();
      Runner.run(runner, engine);
      const mouse = Mouse.create(scene);
      // Matter 的 Mouse 会给画布挂 wheel 监听并 preventDefault，页尾就滚不动了；这里摘掉（本场景不用滚轮）
      mouse.element.removeEventListener("wheel", mouse.mousewheel);
      Composite.add(engine.world, MouseConstraint.create(engine, {
        mouse,
        constraint: { stiffness: 0.12, damping: 0.2, render: { visible: false } },
      }));
      const m = mouse;
      const setPos = (event) => {
        const rect = scene.getBoundingClientRect();
        const touch = event.touches ? event.touches[0] : null;
        const cx = touch ? touch.clientX : event.clientX;
        const cy = touch ? touch.clientY : event.clientY;
        const sx = rect.width !== 0 ? scene.clientWidth / rect.width : 1;
        const sy = rect.height !== 0 ? scene.clientHeight / rect.height : 1;
        m.absolute.x = (cx - rect.left) * sx;
        m.absolute.y = (cy - rect.top) * sy;
        m.position.x = m.absolute.x;
        m.position.y = m.absolute.y;
        m.sourceEvents.mousemove = event;
      };
      const down = (e) => { setPos(e); m.mousedownPosition.x = m.position.x; m.mousedownPosition.y = m.position.y; m.button = "button" in e ? e.button : 0; m.sourceEvents.mousedown = e; scene.classList.add("is-dragging"); };
      const move = (e) => setPos(e);
      const up = (e) => { setPos(e); m.mouseupPosition.x = m.position.x; m.mouseupPosition.y = m.position.y; m.button = -1; m.sourceEvents.mouseup = e; scene.classList.remove("is-dragging"); };
      scene.addEventListener("mousedown", down);
      scene.addEventListener("mousemove", move);
      scene.addEventListener("mouseup", up);
      scene.addEventListener("touchstart", down, { passive: true });
      scene.addEventListener("touchmove", move, { passive: true });
      scene.addEventListener("touchend", up);
      Events.on(engine, "beforeUpdate", () => {
        const max = reducePlay ? 3 : 42;
        nodes.forEach(({ body }) => {
          const v = body.velocity;
          const s = Math.hypot(v.x, v.y);
          if (s > max) Body.setVelocity(body, { x: (v.x / s) * max, y: (v.y / s) * max });
        });
      });
      const render = () => {
        nodes.forEach(({ body, el }) => {
          el.style.transform = "translate(" + (body.position.x - el.offsetWidth / 2) + "px, " + (body.position.y - el.offsetHeight / 2) + "px) rotate(" + body.angle + "rad)";
        });
        requestAnimationFrame(render);
      };
      requestAnimationFrame(render);
      window.addEventListener("resize", () => {
        const nextW = scene.clientWidth;
        const nextH = scene.clientHeight;
        if (nextW === width && nextH === height) return;
        width = nextW;
        height = nextH;
        Body.setPosition(ground, { x: width / 2, y: height - HUD + wall / 2 });
        Body.setPosition(right, { x: width + wall / 2, y: height / 2 });
        Body.setPosition(left, { x: -wall / 2, y: height / 2 });
      });
    };

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (!engine) return;
        nodes.forEach(({ body, el }, i) => {
          Body.setPosition(body, { x: Math.random() * (width - 200) + 100, y: -160 - i * 70 });
          Body.setVelocity(body, { x: 0, y: 0 });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
          Body.setAngle(body, (Math.random() - 0.5) * 0.6);
          el.style.transform = "translate(-9999px, -9999px)";
        });
      });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            start();
            io.disconnect();
          }
        });
      }, { rootMargin: "120px" });
      io.observe(play);
    } else {
      start();
    }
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
