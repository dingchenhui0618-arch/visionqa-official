(() => {
  const doc = document;
  const root = doc.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav + progress */
  const nav = doc.querySelector("[data-nav]");
  const progress = doc.querySelector("[data-progress]");
  const onScroll = () => {
    const y = window.scrollY || 0;
    if (nav) nav.dataset.scrolled = y > 8 ? "true" : "false";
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

  /* hero reel */
  const reel = doc.querySelector("[data-reel]");
  if (reel) {
    const cards = Array.from(reel.querySelectorAll("[data-reel-card]"));
    const stage = reel.querySelector("[data-reel-stage]");
    const titleEl = reel.querySelector("[data-reel-title]");
    const subEl = reel.querySelector("[data-reel-sub]");
    const countEl = reel.querySelector("[data-reel-count]");
    const rulerEl = reel.querySelector("[data-reel-ruler]");
    const playBtn = reel.querySelector("[data-reel-play]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let active = 0;
    let playing = false;
    let timer = 0;

    const layout = () => {
      cards.forEach((card, i) => {
        const d = i - active;
        const abs = Math.abs(d);
        const x = d * 96;
        const z = -abs * 86;
        const ry = d * -13;
        const scale = Math.max(0.6, 1 - abs * 0.09);
        card.style.transform = "translate3d(" + x + "px, 0, " + z + "px) rotateY(" + ry + "deg) scale(" + scale + ")";
        card.style.zIndex = String(30 - abs);
        card.style.opacity = abs > 2 ? "0" : abs === 2 ? "0.5" : "1";
        card.style.pointerEvents = abs > 2 ? "none" : "auto";
        card.classList.toggle("is-active", i === active);
      });
      const card = cards[active];
      if (card) {
        if (titleEl) titleEl.textContent = card.dataset.title || "";
        if (subEl) subEl.textContent = card.dataset.sub || "";
      }
      if (countEl) countEl.textContent = String(active + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
      if (rulerEl) {
        rulerEl.style.width = 100 / cards.length + "%";
        rulerEl.style.left = (active * (100 / cards.length)) + "%";
      }
    };

    const go = (next) => {
      const len = cards.length;
      active = ((next % len) + len) % len;
      layout();
    };

    const stop = () => {
      playing = false;
      if (timer) window.clearInterval(timer);
      timer = 0;
      if (playBtn) playBtn.setAttribute("aria-pressed", "false");
    };

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        if (playing) return stop();
        playing = true;
        playBtn.setAttribute("aria-pressed", "true");
        timer = window.setInterval(() => go(active + 1), 4200);
      });
    }
    const prev = reel.querySelector("[data-reel-prev]");
    const next = reel.querySelector("[data-reel-next]");
    if (prev) prev.addEventListener("click", () => { stop(); go(active - 1); });
    if (next) next.addEventListener("click", () => { stop(); go(active + 1); });

    cards.forEach((card, i) => card.addEventListener("click", () => { stop(); go(i); }));

    if (stage) {
      let downX = 0, downY = 0, dragging = false, moved = false;
      stage.addEventListener("pointerdown", (e) => {
        downX = e.clientX; downY = e.clientY; dragging = true; moved = false;
        stage.classList.add("is-dragging");
        stage.setPointerCapture?.(e.pointerId);
      });
      stage.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        if (Math.abs(e.clientX - downX) > 8 || Math.abs(e.clientY - downY) > 8) moved = true;
      });
      const finish = (e) => {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove("is-dragging");
        const dx = e.clientX - downX;
        if (moved && Math.abs(dx) > 40) { stop(); go(active + (dx < 0 ? 1 : -1)); }
      };
      stage.addEventListener("pointerup", finish);
      stage.addEventListener("pointercancel", finish);
      stage.addEventListener("pointerleave", finish);
      stage.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); stop(); go(active + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); stop(); go(active - 1); }
      });
      stage.setAttribute("tabindex", "0");
    }

    layout();
    if (reduce) stop();
  }

  /* contact sheet tilt */
  const sheet = doc.querySelector("[data-sheet]");
  if (sheet && window.matchMedia("(pointer: fine)").matches) {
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
