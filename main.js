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

  /* stage annotation toggle */
  const stage = doc.querySelector("[data-stage-canvas]");
  const stageButtons = Array.from(doc.querySelectorAll("[data-stage-mode]"));
  stageButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.stageMode;
      stageButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      const frame = btn.closest(".stage");
      if (frame) frame.dataset.mode = mode;
    });
  });

  /* compare slider */
  const compare = doc.querySelector("[data-compare]");
  const range = doc.querySelector("[data-compare-range]");
  if (compare && range) {
    const viewport = compare.querySelector(".compare__viewport");
    const setPos = (v) => {
      const n = Math.min(100, Math.max(0, Number(v)));
      if (viewport) viewport.style.setProperty("--pos", n + "%");
    };
    range.addEventListener("input", () => setPos(range.value));
    setPos(range.value);
    if (viewport) {
      let dragging = false;
      const move = (clientX) => {
        const rect = viewport.getBoundingClientRect();
        const v = ((clientX - rect.left) / rect.width) * 100;
        range.value = String(Math.round(Math.min(100, Math.max(0, v))));
        setPos(range.value);
      };
      viewport.addEventListener("pointerdown", (e) => {
        dragging = true;
        viewport.setPointerCapture?.(e.pointerId);
        move(e.clientX);
      });
      viewport.addEventListener("pointermove", (e) => {
        if (dragging) move(e.clientX);
      });
      const stop = () => { dragging = false; };
      viewport.addEventListener("pointerup", stop);
      viewport.addEventListener("pointercancel", stop);
      viewport.addEventListener("pointerleave", stop);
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
