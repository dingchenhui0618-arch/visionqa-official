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

  /* workbench demo */
  const wb = doc.querySelector("[data-wb]");
  if (wb) {
    const tabs = Array.from(wb.querySelectorAll("[data-wb-tab]"));
    const panels = Array.from(wb.querySelectorAll("[data-wb-panel]"));
    const status = wb.querySelector("[data-wb-status]");
    const sideTitle = wb.querySelector("[data-wb-side-title]");
    const sideMeta = wb.querySelector("[data-wb-side-meta]");
    const boardsWrap = wb.querySelector("[data-wb-boards]");
    const zoomLabel = wb.querySelector("[data-wb-zoom-label]");
    const boards = Array.from(wb.querySelectorAll("[data-wb-board]"));
    const steps = Array.from(wb.querySelectorAll("[data-wb-steps] li"));
    const runBtn = wb.querySelector("[data-wb-run]");
    let zoom = 100;
    let running = false;
    const setStatus = (text) => { if (status) status.textContent = text; };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", String(on));
        });
        panels.forEach((panel) => {
          const on = panel.dataset.wbPanel === tab.dataset.wbTab;
          panel.classList.toggle("is-active", on);
          panel.hidden = !on;
        });
        setStatus("视图 · " + tab.textContent.trim());
      });
    });

    boards.forEach((board) => {
      board.addEventListener("click", () => {
        boards.forEach((b) => b.classList.toggle("is-selected", b === board));
        if (sideTitle) sideTitle.textContent = board.dataset.title || "";
        if (sideMeta) sideMeta.textContent = board.dataset.meta || "";
        setStatus("已选 · " + (board.dataset.title || ""));
      });
    });

    wb.querySelectorAll("[data-wb-zoom]").forEach((btn) => {
      btn.addEventListener("click", () => {
        zoom = Math.min(140, Math.max(60, zoom + Number(btn.dataset.wbZoom) * 10));
        if (zoomLabel) zoomLabel.textContent = zoom + "%";
        if (boardsWrap) boardsWrap.style.transform = "scale(" + zoom / 100 + ")";
        setStatus("缩放 · " + zoom + "%");
      });
    });

    const play = wb.querySelector("[data-wb-play]");
    if (play) {
      play.addEventListener("click", () => {
        const player = play.closest("[data-wb-player]");
        if (!player) return;
        const on = player.classList.toggle("is-playing");
        play.setAttribute("aria-pressed", String(on));
        play.setAttribute("aria-label", on ? "暂停主片" : "播放主片");
        setStatus(on ? "播放 · 主片 9:16 · 00:12" : "已暂停 · 主片 9:16");
      });
    }

    const refreshRun = () => {
      if (!runBtn) return;
      const done = steps.filter((s) => s.dataset.state === "done").length;
      runBtn.disabled = running;
      runBtn.firstChild.textContent = done >= steps.length ? "重新运行" : running ? "运行中…" : "继续运行";
    };
    refreshRun();

    if (runBtn) {
      runBtn.addEventListener("click", () => {
        if (running) return;
        if (steps.every((s) => s.dataset.state === "done")) {
          steps.forEach((s, i) => { s.dataset.state = i === 0 ? "running" : "todo"; });
          setStatus("重新运行 · 1 / " + steps.length + " 节点");
          return;
        }
        const current = steps.find((s) => s.dataset.state === "running") || steps.find((s) => s.dataset.state === "todo");
        if (!current) return;
        running = true;
        refreshRun();
        window.setTimeout(() => {
          current.dataset.state = "done";
          const next = steps.find((s) => s.dataset.state === "todo");
          if (next) next.dataset.state = "running";
          const done = steps.filter((s) => s.dataset.state === "done").length;
          setStatus(done >= steps.length ? "评审就绪 · 需人工确认" : "运行中 · " + done + " / " + steps.length + " 节点完成");
          running = false;
          refreshRun();
        }, 760);
      });
    }
  }

  /* review notes ↔ canvas markers */
  const reviewNotes = Array.from(doc.querySelectorAll(".review-notes .note"));
  const canvasMarkers = Array.from(doc.querySelectorAll("[data-marker]"));
  reviewNotes.forEach((note, i) => {
    const marker = canvasMarkers[i];
    if (!marker) return;
    const set = (on) => marker.classList.toggle("is-hot", on);
    note.setAttribute("tabindex", "0");
    note.addEventListener("mouseenter", () => set(true));
    note.addEventListener("mouseleave", () => set(false));
    note.addEventListener("focusin", () => set(true));
    note.addEventListener("focusout", () => set(false));
  });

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
