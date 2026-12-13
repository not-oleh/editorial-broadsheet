/* Editorial Broadsheet Edition Engine (MIT, © 2026 Oleh Hnatkovskyi)
   Zero-dependency controller for: Continuous Scroll ↔ Multi-Sheet Edition with
   real-life finger-driven paper-curl physics (diagonal fold reflection, live
   pointer/touch drag, hover corner dog-ear, cylindrical sheen & cast shadows),
   live sticky folio, keyboard nav, hash/query sync, drawers & Late Edition theme. */
(() => {
  const root = document.querySelector('[data-eb-root]') || document.documentElement;
  const stage = document.querySelector('.eb-stage');
  const sheets = Array.from(document.querySelectorAll('.eb-sheet'));
  if (!sheets.length) return;

  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const folio = document.querySelector('.eb-folio');
  const folioPage = document.querySelector('[data-eb-folio-page]');
  const folioSection = document.querySelector('[data-eb-folio-section]');
  const tabsWrap = document.querySelector('[data-eb-tabs]');
  const prevBtn = document.querySelector('[data-eb-prev]');
  const nextBtn = document.querySelector('[data-eb-next]');
  const formatBtns = Array.from(document.querySelectorAll('[data-eb-set-format]'));
  const themeBtn = document.querySelector('[data-eb-toggle-theme]');

  let current = 0;
  let animRaf = 0;
  let curlSession = null;

  /* ---------- POLYGON HALF-PLANE CLIPPER (Sutherland-Hodgman) ---------- */
  const clipHalfPlane = (poly, fx, fy, nx, ny, keepPositive) => {
    const out = [];
    const sign = keepPositive ? 1 : -1;
    const dist = (p) => ((p[0] - fx) * nx + (p[1] - fy) * ny) * sign;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const da = dist(a);
      const db = dist(b);
      if (da >= 0) out.push(a);
      if ((da >= 0 && db < 0) || (da < 0 && db >= 0)) {
        const k = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      }
    }
    return out;
  };

  const toClipCss = (poly) =>
    poly.length < 3
      ? 'polygon(0 0, 0 0, 0 0)'
      : `polygon(${poly.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(', ')})`;

  /* Natural finger-lift trajectory M(t) for automated Next/Prev turns (t in [0, 1]) */
  const fingerPointAt = (t, W, H) => {
    const u = Math.max(0, Math.min(1, t));
    /* Ease gently off the corner, sweep briskly across center, settle softly at spine */
    const mx = W - u * (W * 2.04);
    const lift = Math.sin(Math.PI * Math.pow(u, 0.78)) * Math.min(H * 0.28, 220);
    const my = H - lift;
    return [mx, my];
  };

  /* Physical bound-spine clamp for live mouse/touch pointer drag */
  const clampToSpine = (mx, my, W, H) => {
    let x = Math.max(-W * 1.04, Math.min(W - 2, mx));
    let y = Math.max(H * 0.14, Math.min(H, my));
    if (x > 0) {
      const dy = y - H;
      const d = Math.hypot(x, dy);
      if (d > W) {
        const s = W / d;
        x *= s;
        y = H + dy * s;
      }
    }
    return [x, y];
  };

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutQuart = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

  /* ---------- FOLIO & EDITION NAV STATE ---------- */
  const updateFolio = (idx) => {
    const s = sheets[idx];
    if (!s) return;
    if (folioPage) folioPage.textContent = s.dataset.page || String(idx + 1).padStart(2, '0');
    if (folioSection) folioSection.textContent = s.dataset.title || `Sheet ${idx + 1}`;
  };

  const updateCorners = () => {
    const isEdition = root.dataset.format === 'edition' && !reducedMotion();
    if (!isEdition) {
      nextCorner.hidden = true;
      prevCorner.hidden = true;
      return;
    }
    const active = sheets[current];
    if (!active) return;
    const r = active.getBoundingClientRect();
    const folioH = folio ? folio.getBoundingClientRect().bottom : 0;
    const visBottom = Math.min(r.bottom, window.innerHeight);
    const top = Math.max(folioH + 8, visBottom - 112);

    if (current < sheets.length - 1 && r.width > 200) {
      nextCorner.hidden = false;
      nextCorner.style.left = `${Math.max(0, r.right - 112)}px`;
      nextCorner.style.top = `${top}px`;
      const nextTitle = sheets[current + 1].dataset.title || `Sheet ${current + 2}`;
      nextCorner.setAttribute('aria-label', `Drag or click to turn to ${nextTitle}`);
    } else {
      nextCorner.hidden = true;
    }

    if (current > 0 && r.width > 200) {
      prevCorner.hidden = false;
      prevCorner.style.left = `${Math.max(0, r.left)}px`;
      prevCorner.style.top = `${top}px`;
      const prevTitle = sheets[current - 1].dataset.title || `Sheet ${current}`;
      prevCorner.setAttribute('aria-label', `Drag or click to turn back to ${prevTitle}`);
    } else {
      prevCorner.hidden = true;
    }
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
    updateCorners();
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

  /* ---------- REAL PAPER-CURL SESSION ---------- */
  const cloneSheet = (sheet, offsetY) => {
    const clone = sheet.cloneNode(true);
    clone.removeAttribute('id');
    clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    clone.style.transform = `translateY(${-offsetY}px)`;
    return clone;
  };

  const destroyCurl = () => {
    if (animRaf) { cancelAnimationFrame(animRaf); animRaf = 0; }
    if (curlSession) {
      curlSession.overlay.remove();
      curlSession = null;
    }
    nextCorner.classList.remove('is-curling');
    prevCorner.classList.remove('is-curling');
    updateCorners();
  };

  /*
   * Starts a live paper-curl stage between two sheets:
   * - frontIdx: the physical sheet being turned (on top, left of fold)
   * - underIdx: the stationary sheet revealed underneath (right of fold)
   * - targetIdx: which sheet becomes active if turn completes
   * - dir: 'next' (t: 0 -> 1) or 'prev' (t: 1 -> 0)
   */
  const startCurl = (frontIdx, underIdx, targetIdx, dir) => {
    destroyCurl();
    const activeSheet = sheets[current];
    const rect = activeSheet.getBoundingClientRect();
    const folioBottom = folio ? Math.round(folio.getBoundingClientRect().bottom) : 0;
    const top = Math.max(rect.top, folioBottom);
    const vpH = Math.max(window.innerHeight, document.documentElement.clientHeight);
    const fillsToBottom = rect.bottom >= vpH - 2;
    const W = Math.round(rect.width);
    const activeOffsetY = Math.max(0, top - rect.top);

    const overlay = document.createElement('div');
    overlay.className = 'eb-curl-overlay';
    overlay.style.left = `${rect.left}px`;
    overlay.style.top = `${top}px`;
    overlay.style.width = `${W}px`;
    if (fillsToBottom) overlay.style.bottom = '0px';
    else overlay.style.height = `${Math.max(240, Math.round(rect.bottom - top))}px`;
    nextCorner.classList.add('is-curling');
    prevCorner.classList.add('is-curling');

    /* Layer 1: Stationary underneath sheet + cast shadow */
    const underLayer = document.createElement('div');
    underLayer.className = 'eb-curl-layer';
    underLayer.appendChild(cloneSheet(sheets[underIdx], underIdx === current ? activeOffsetY : 0));
    const underShadow = document.createElement('div');
    underShadow.className = 'eb-curl-under-shadow';
    underLayer.appendChild(underShadow);

    /* Layer 2: Turning front sheet (clipped left of fold) + crease shadow */
    const frontLayer = document.createElement('div');
    frontLayer.className = 'eb-curl-layer';
    frontLayer.appendChild(cloneSheet(sheets[frontIdx], frontIdx === current ? activeOffsetY : 0));
    const frontCrease = document.createElement('div');
    frontCrease.className = 'eb-curl-front-crease';
    frontLayer.appendChild(frontCrease);

    /* Layer 3: Reflected back-of-paper curled flap + 3D cylindrical sheen */
    const flapWrap = document.createElement('div');
    flapWrap.className = 'eb-curl-flap-wrap';
    const flap = document.createElement('div');
    flap.className = 'eb-curl-flap';
    flap.appendChild(cloneSheet(sheets[frontIdx], frontIdx === current ? activeOffsetY : 0));
    const sheen = document.createElement('div');
    sheen.className = 'eb-curl-sheen';
    flap.appendChild(sheen);
    flapWrap.appendChild(flap);

    overlay.appendChild(underLayer);
    overlay.appendChild(frontLayer);
    overlay.appendChild(flapWrap);
    document.body.appendChild(overlay);

    const H = Math.max(240, Math.round(overlay.getBoundingClientRect().height));

    const boxPoly = [[0, 0], [W, 0], [W, H], [0, H]];
    const session = {
      overlay, underShadow, frontLayer, frontCrease, flapWrap, flap, sheen,
      W, H, boxPoly, frontIdx, underIdx, targetIdx, dir,
      t: dir === 'next' ? 0 : 1,
      mx: dir === 'next' ? W - 1 : -W,
      my: H,
      dragging: false,
      peelOnly: false,
    };
    curlSession = session;
    return session;
  };

  /* Renders exact Euclidean paper-curl geometry for finger position (mx, my) */
  const renderCurlPoint = (s, mx, my) => {
    const { W, H, boxPoly } = s;
    const [cx, cy] = clampToSpine(mx, my, W, H);
    s.mx = cx;
    s.my = cy;
    s.t = Math.max(0, Math.min(1, (W - cx) / (W * 2.02)));

    const vx = cx - W;
    const vy = cy - H;
    const len = Math.hypot(vx, vy);
    if (len < 1.5) {
      s.frontLayer.style.clipPath = 'none';
      s.flap.style.clipPath = 'polygon(0 0, 0 0, 0 0)';
      s.underShadow.style.opacity = '0';
      s.frontCrease.style.opacity = '0';
      return;
    }

    const fx = (W + cx) * 0.5;
    const fy = (H + cy) * 0.5;
    const nx = vx / len; /* points LEFT into unturned sheet */
    const ny = vy / len;
    const phiDeg = Math.atan2(-ny, -nx) * (180 / Math.PI); /* points RIGHT onto revealed sheet */

    const leftPoly = clipHalfPlane(boxPoly, fx, fy, nx, ny, true);
    const rightPoly = clipHalfPlane(boxPoly, fx, fy, nx, ny, false);

    s.frontLayer.style.clipPath = toClipCss(leftPoly);
    s.flap.style.clipPath = toClipCss(rightPoly);
    s.flap.style.transform =
      `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) rotate(${phiDeg.toFixed(2)}deg) scaleX(-1) rotate(${(-phiDeg).toFixed(2)}deg) translate(${(-fx).toFixed(1)}px, ${(-fy).toFixed(1)}px)`;

    /* Shadow & cylindrical sheen intensity peak mid-turn, taper cleanly at 0 and 1 */
    const bell = Math.sin(Math.PI * Math.min(1, Math.max(0, s.t)));
    const edgeStrength = Math.min(1, s.t * 9) * Math.min(1, (1 - s.t) * 8 + 0.15);
    const shadowW = Math.round(36 + bell * 110);
    const sheenW = Math.round(80 + bell * 230);

    s.underShadow.style.width = `${shadowW}px`;
    s.underShadow.style.opacity = String((0.18 + edgeStrength * 0.82).toFixed(3));
    s.underShadow.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) rotate(${phiDeg.toFixed(2)}deg) translate(0, -150%)`;

    s.frontCrease.style.opacity = String((edgeStrength * 0.78).toFixed(3));
    s.frontCrease.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) rotate(${phiDeg.toFixed(2)}deg) translate(-100%, -150%)`;

    s.sheen.style.width = `${sheenW}px`;
    s.sheen.style.opacity = String((0.35 + edgeStrength * 0.65).toFixed(3));
    s.sheen.style.transform = `translate(${fx.toFixed(1)}px, ${fy.toFixed(1)}px) rotate(${phiDeg.toFixed(2)}deg) translate(0, -150%)`;

    const dropBlur = Math.round(6 + bell * 14);
    const dropAlpha = (0.14 + edgeStrength * 0.28).toFixed(3);
    s.flapWrap.style.filter = `drop-shadow(${(-6 - bell * 10).toFixed(0)}px ${(4 + bell * 6).toFixed(0)}px ${dropBlur}px rgba(16,15,13,${dropAlpha}))`;
  };

  const commitSheet = (idx, noHash) => {
    current = idx;
    sheets.forEach((s, i) => { s.dataset.active = String(i === current); });
    updateNav();
    if (!noHash && sheets[current].id) history.replaceState(null, '', `#${sheets[current].id}`);
    if (stage) {
      const top = stage.getBoundingClientRect().top + window.scrollY - 56;
      if (window.scrollY > top + 20) window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    }
  };

  const animateCurlTo = (session, targetT, durationMs, onDone, easing = easeInOutQuart) => {
    if (animRaf) cancelAnimationFrame(animRaf);
    const startX = session.mx;
    const startY = session.my;
    const startT = session.t;
    const [endX, endY] = targetT <= 0.001
      ? [session.W - 0.5, session.H]
      : targetT >= 0.999
        ? [-session.W * 1.04, session.H]
        : fingerPointAt(targetT, session.W, session.H);
    const t0 = performance.now();

    const step = (now) => {
      if (curlSession !== session) return;
      const raw = Math.min(1, (now - t0) / durationMs);
      const e = easing(raw);
      /* Follow a natural arched lift path when animating across the full sheet */
      let x, y;
      if (Math.abs(targetT - startT) > 0.35) {
        const curT = startT + (targetT - startT) * e;
        const [arcX, arcY] = fingerPointAt(curT, session.W, session.H);
        const blend = Math.sin(Math.PI * raw);
        const linX = startX + (endX - startX) * e;
        const linY = startY + (endY - startY) * e;
        x = linX * (1 - blend * 0.7) + arcX * (blend * 0.7);
        y = linY * (1 - blend * 0.7) + arcY * (blend * 0.7);
      } else {
        x = startX + (endX - startX) * e;
        y = startY + (endY - startY) * e;
      }
      renderCurlPoint(session, x, y);
      if (raw < 1) {
        animRaf = requestAnimationFrame(step);
      } else {
        animRaf = 0;
        if (onDone) onDone();
      }
    };
    animRaf = requestAnimationFrame(step);
  };

  /* ---------- NAVIGATION ENTRYPOINT ---------- */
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

    if (opts.instant || reducedMotion()) {
      destroyCurl();
      commitSheet(nextIdx, opts.noHash);
      return;
    }

    const dir = nextIdx > current ? 'next' : 'prev';
    const frontIdx = dir === 'next' ? current : nextIdx;
    const underIdx = dir === 'next' ? nextIdx : current;
    const s = startCurl(frontIdx, underIdx, nextIdx, dir);

    if (dir === 'next') {
      renderCurlPoint(s, s.W - 2, s.H);
      animateCurlTo(s, 1, 860, () => {
        commitSheet(nextIdx, opts.noHash);
        destroyCurl();
      });
    } else {
      renderCurlPoint(s, -s.W * 1.02, s.H);
      animateCurlTo(s, 0, 860, () => {
        commitSheet(nextIdx, opts.noHash);
        destroyCurl();
      });
    }
  };

  /* ---------- INTERACTIVE CORNER DOG-EAR & FINGER DRAG ---------- */
  const makeCornerZone = (dir) => {
    const el = document.createElement('div');
    el.className = `eb-corner-zone eb-corner-zone--${dir}`;
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.hidden = true;
    el.innerHTML = `<span class="eb-corner-hint">${dir === 'next' ? 'Turn ↗' : '↖ Back'}</span>`;
    document.body.appendChild(el);
    return el;
  };
  const nextCorner = makeCornerZone('next');
  const prevCorner = makeCornerZone('prev');

  const bindCorner = (el, dir) => {
    /* Subtle dog-ear lift on hover */
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || root.dataset.format !== 'edition' || reducedMotion()) return;
      if (curlSession && !curlSession.peelOnly) return;
      const targetIdx = dir === 'next' ? current + 1 : current - 1;
      if (targetIdx < 0 || targetIdx >= sheets.length) return;
      const frontIdx = dir === 'next' ? current : targetIdx;
      const underIdx = dir === 'next' ? targetIdx : current;
      const s = startCurl(frontIdx, underIdx, targetIdx, dir);
      s.peelOnly = true;
      const initT = dir === 'next' ? 0 : 1;
      const peelT = dir === 'next' ? 0.085 : 0.915;
      const [ix, iy] = fingerPointAt(initT, s.W, s.H);
      renderCurlPoint(s, ix, iy);
      animateCurlTo(s, peelT, 240, null, easeOutCubic);
    });

    el.addEventListener('pointerleave', () => {
      if (!curlSession || !curlSession.peelOnly || curlSession.dragging) return;
      const s = curlSession;
      const restT = s.dir === 'next' ? 0 : 1;
      animateCurlTo(s, restT, 220, () => { if (curlSession === s) destroyCurl(); }, easeOutCubic);
    });

    /* Real-time finger/mouse drag across the broadsheet */
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (root.dataset.format !== 'edition') return;
      const targetIdx = dir === 'next' ? current + 1 : current - 1;
      if (targetIdx < 0 || targetIdx >= sheets.length) return;
      if (reducedMotion()) { goTo(targetIdx, { instant: true }); return; }

      e.preventDefault();
      el.setPointerCapture(e.pointerId);

      const frontIdx = dir === 'next' ? current : targetIdx;
      const underIdx = dir === 'next' ? targetIdx : current;
      const s = (curlSession && curlSession.dir === dir && curlSession.targetIdx === targetIdx)
        ? curlSession
        : startCurl(frontIdx, underIdx, targetIdx, dir);
      if (animRaf) { cancelAnimationFrame(animRaf); animRaf = 0; }
      s.peelOnly = false;
      s.dragging = true;
      s.overlay.dataset.dragging = 'true';

      const rect = s.overlay.getBoundingClientRect();
      const startClientX = e.clientX;
      const startTime = performance.now();
      let moved = false;

      const onMove = (ev) => {
        if (!s.dragging) return;
        if (Math.abs(ev.clientX - startClientX) > 6) moved = true;
        /* Map pointer directly to lifted paper corner */
        const localX = ev.clientX - rect.left;
        const localY = ev.clientY - rect.top;
        /* Allow full sweep past left spine by mapping [0..W] -> [-W..W] smoothly */
        const mappedX = dir === 'next'
          ? (localX < s.W * 0.55 ? (localX - s.W * 0.55) * 1.9 + s.W * 0.1 : localX)
          : (localX < s.W * 0.45 ? (localX - s.W * 0.45) * 2.1 - s.W * 0.05 : localX);
        renderCurlPoint(s, mappedX, localY);
      };

      const onUp = (ev) => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
        s.dragging = false;
        delete s.overlay.dataset.dragging;

        const dt = Math.max(1, performance.now() - startTime);
        const dx = ev.clientX - startClientX;
        const velocity = dx / dt; /* px per ms */

        /* Click (no drag) OR dragged past threshold OR quick flick => complete turn */
        const complete = !moved
          || (dir === 'next' && (s.t > 0.24 || velocity < -0.45))
          || (dir === 'prev' && (s.t < 0.76 || velocity > 0.45));

        if (complete) {
          const endT = dir === 'next' ? 1 : 0;
          const remain = Math.abs(endT - s.t);
          animateCurlTo(s, endT, Math.max(260, Math.round(remain * 760)), () => {
            commitSheet(targetIdx, false);
            destroyCurl();
          }, easeOutCubic);
        } else {
          const restT = dir === 'next' ? 0 : 1;
          animateCurlTo(s, restT, 320, () => { destroyCurl(); }, easeOutCubic);
        }
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });

    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        goTo(dir === 'next' ? current + 1 : current - 1);
      }
    });
  };
  bindCorner(nextCorner, 'next');
  bindCorner(prevCorner, 'prev');

  /* ---------- FORMAT SWITCHING (SCROLL ↔ EDITION) ---------- */
  const setFormat = (fmt, opts = {}) => {
    destroyCurl();
    const mode = fmt === 'edition' ? 'edition' : 'scroll';
    root.dataset.format = mode;
    formatBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ebSetFormat === mode)));
    if (mode === 'edition') {
      sheets.forEach((s, i) => { s.dataset.active = String(i === current); });
      updateNav();
    } else {
      sheets.forEach((s) => { delete s.dataset.active; });
      updateCorners();
      if (!opts.init && sheets[current]) {
        sheets[current].scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }
    try { localStorage.setItem('eb-format', mode); } catch {}
  };

  /* Bind buttons, jumps, keyboard, touch swipe, scroll-spy, drawers, theme */
  buildTabs();
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));
  formatBtns.forEach((btn) => btn.addEventListener('click', () => setFormat(btn.dataset.ebSetFormat)));
  let lastWinW = window.innerWidth;
  window.addEventListener('scroll', updateCorners, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastWinW) { lastWinW = window.innerWidth; destroyCurl(); }
    updateCorners();
  }, { passive: true });

  document.querySelectorAll('[data-eb-jump]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const target = el.dataset.ebJump;
      const idx = sheets.findIndex((s, i) => s.id === target || String(i) === target || s.dataset.page === target);
      if (idx !== -1) { e.preventDefault(); goTo(idx); }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (root.dataset.format !== 'edition') return;
    if (e.target.closest('input, textarea, select, dialog[open]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
  });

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

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (root.dataset.format === 'edition') return;
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) {
        const idx = sheets.indexOf(visible[0].target);
        if (idx !== -1) { current = idx; updateFolio(idx); }
      }
    }, { rootMargin: '-20% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] });
    sheets.forEach((s) => io.observe(s));
  }

  document.querySelectorAll('[data-eb-open-drawer]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const dlg = document.getElementById(btn.dataset.ebOpenDrawer);
      if (dlg && typeof dlg.showModal === 'function') { e.preventDefault(); dlg.showModal(); }
    });
  });
  document.querySelectorAll('dialog.eb-drawer').forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('[data-eb-close-drawer]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  });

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

  /* Optional static curl preview param (?curl=0.35) for visual QA */
  const curlPreview = parseFloat(params.get('curl'));
  if (root.dataset.format === 'edition' && curlPreview > 0 && curlPreview < 1 && current < sheets.length - 1) {
    const showPreview = () => {
      const s = startCurl(current, current + 1, current + 1, 'next');
      const [px, py] = fingerPointAt(curlPreview, s.W, s.H);
      renderCurlPoint(s, px, py);
    };
    window.addEventListener('load', () => setTimeout(showPreview, 250));
    window.addEventListener('resize', () => setTimeout(showPreview, 60), { passive: true });
  }
})();
