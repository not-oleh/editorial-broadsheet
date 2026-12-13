/* Editorial Broadsheet Edition Engine (MIT, © 2026 Oleh Hnatkovskyi)
   Zero-dependency controller for: Continuous Scroll ↔ Multi-Sheet Edition transitions,
   live sticky running folio, keyboard/swipe turning, URL hash sync, theme toggle,
   and <dialog> continuation drawers. */
(() => {
  const root = document.querySelector('[data-eb-root]') || document.documentElement;
  const stage = document.querySelector('.eb-stage');
  const sheets = Array.from(document.querySelectorAll('.eb-sheet'));
  if (!sheets.length) return;

  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const folioPage = document.querySelector('[data-eb-folio-page]');
  const folioSection = document.querySelector('[data-eb-folio-section]');
  const tabsWrap = document.querySelector('[data-eb-tabs]');
  const prevBtn = document.querySelector('[data-eb-prev]');
  const nextBtn = document.querySelector('[data-eb-next]');
  const formatBtns = Array.from(document.querySelectorAll('[data-eb-set-format]'));
  const themeBtn = document.querySelector('[data-eb-toggle-theme]');

  let current = 0;
  let turning = false;

  const updateFolio = (idx) => {
    const s = sheets[idx];
    if (!s) return;
    if (folioPage) folioPage.textContent = s.dataset.page || String(idx + 1).padStart(2, '0');
    if (folioSection) folioSection.textContent = s.dataset.title || `Sheet ${idx + 1}`;
  };

  const updateNav = () => {
    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) nextBtn.disabled = current === sheets.length - 1;
    if (tabsWrap) {
      tabsWrap.querySelectorAll('.eb-edition-tab').forEach((btn, i) => {
        if (i === current) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      });
    }
    updateFolio(current);
  };

  const buildTabs = () => {
    if (!tabsWrap || tabsWrap.children.length) return;
    sheets.forEach((s, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'eb-edition-tab';
      const num = s.dataset.page || String(i + 1).padStart(2, '0');
      const title = s.dataset.title || `Sheet ${i + 1}`;
      btn.textContent = `${num} ${title}`;
      btn.addEventListener('click', () => goTo(i));
      tabsWrap.appendChild(btn);
    });
  };

  const goTo = (nextIdx, opts = {}) => {
    if (nextIdx < 0 || nextIdx >= sheets.length) return;
    const isEdition = root.dataset.format === 'edition';
    if (!isEdition) {
      current = nextIdx;
      updateNav();
      sheets[nextIdx].scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    if (nextIdx === current && !opts.force) return;
    if (turning) return;

    const prevIdx = current;
    const dir = nextIdx > prevIdx ? 'next' : 'prev';
    const outEl = sheets[prevIdx];
    const inEl = sheets[nextIdx];
    current = nextIdx;
    updateNav();

    if (opts.instant || reducedMotion() || prevIdx === nextIdx) {
      sheets.forEach((s, i) => {
        s.dataset.active = String(i === current);
        delete s.dataset.turn;
      });
      if (!opts.noHash && inEl.id) history.replaceState(null, '', `#${inEl.id}`);
      return;
    }

    turning = true;
    outEl.dataset.active = 'false';
    outEl.dataset.turn = `out-${dir}`;
    inEl.dataset.active = 'true';
    inEl.dataset.turn = `in-${dir}`;

    if (stage) {
      const top = stage.getBoundingClientRect().top + window.scrollY - 56;
      if (window.scrollY > top + 40) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }

    window.setTimeout(() => {
      delete outEl.dataset.turn;
      delete inEl.dataset.turn;
      turning = false;
    }, 560);

    if (!opts.noHash && inEl.id) history.replaceState(null, '', `#${inEl.id}`);
  };

  const setFormat = (fmt, opts = {}) => {
    const mode = fmt === 'edition' ? 'edition' : 'scroll';
    root.dataset.format = mode;
    formatBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ebSetFormat === mode)));
    if (mode === 'edition') {
      sheets.forEach((s, i) => {
        s.dataset.active = String(i === current);
        delete s.dataset.turn;
      });
      updateNav();
    } else {
      sheets.forEach((s) => {
        delete s.dataset.active;
        delete s.dataset.turn;
      });
      if (!opts.init && sheets[current]) {
        sheets[current].scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }
    try { localStorage.setItem('eb-format', mode); } catch {}
  };

  /* Bind controls */
  buildTabs();
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  formatBtns.forEach((btn) => btn.addEventListener('click', () => setFormat(btn.dataset.ebSetFormat)));

  /* Jump links targeting a sheet (e.g. "Sheet 02 →", skybox refers) */
  document.querySelectorAll('[data-eb-jump]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const target = el.dataset.ebJump;
      const idx = sheets.findIndex((s, i) => s.id === target || String(i) === target || s.dataset.page === target);
      if (idx !== -1) {
        e.preventDefault();
        goTo(idx);
      }
    });
  });

  /* Keyboard turning in Edition mode */
  document.addEventListener('keydown', (e) => {
    if (root.dataset.format !== 'edition') return;
    if (e.target.closest('input, textarea, select, dialog[open]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
  });

  /* Subtle horizontal touch swipe in Edition mode */
  if (stage) {
    let sx = 0, sy = 0;
    stage.addEventListener('touchstart', (e) => {
      if (root.dataset.format !== 'edition' || e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (root.dataset.format !== 'edition' || !sx) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      sx = 0;
      if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        goTo(dx < 0 ? current + 1 : current - 1);
      }
    }, { passive: true });
  }

  /* Scroll-spy running folio in Continuous Scroll mode */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (root.dataset.format === 'edition') return;
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) {
        const idx = sheets.indexOf(visible[0].target);
        if (idx !== -1) {
          current = idx;
          updateFolio(idx);
        }
      }
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] });
    sheets.forEach((s) => io.observe(s));
  }

  /* Continuation drawers (<dialog class="eb-drawer">) */
  document.querySelectorAll('[data-eb-open-drawer]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const dlg = document.getElementById(btn.dataset.ebOpenDrawer);
      if (dlg && typeof dlg.showModal === 'function') {
        e.preventDefault();
        dlg.showModal();
      }
    });
  });
  document.querySelectorAll('dialog.eb-drawer').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('[data-eb-close-drawer]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  });

  /* Late Edition (Dark Mode) toggle */
  const syncThemeBtn = () => {
    if (!themeBtn) return;
    const dark = root.dataset.theme === 'dark';
    themeBtn.setAttribute('aria-pressed', String(dark));
    themeBtn.textContent = dark ? 'Morning' : 'Late Ed.';
  };
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('eb-theme', next); } catch {}
      syncThemeBtn();
    });
  }

  /* Initialize from URL params, hash, or saved preference */
  const params = new URLSearchParams(location.search);
  const urlTheme = params.get('theme');
  if (urlTheme === 'dark' || urlTheme === 'light') {
    root.dataset.theme = urlTheme;
    syncThemeBtn();
  }

  const hashId = location.hash.replace('#', '');
  const hashIdx = hashId ? sheets.findIndex((s) => s.id === hashId) : -1;
  if (hashIdx !== -1) current = hashIdx;

  let savedFmt = root.dataset.format || 'scroll';
  try { savedFmt = localStorage.getItem('eb-format') || savedFmt; } catch {}
  const urlFmt = params.get('format');
  if (urlFmt === 'edition' || urlFmt === 'scroll') savedFmt = urlFmt;

  setFormat(savedFmt, { init: true });
  updateNav();
})();
