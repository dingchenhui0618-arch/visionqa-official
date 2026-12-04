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
