// Opening walk into the workshop: scrolling plays a short film, frame by frame, behind the regular hero text.
// The film is plain pictures: intro/wide/000.webp… for computers, intro/tall/000.webp… for phones, and poster.webp in each.
// To use a real video of the workshop instead, run intro/from-video.sh; nothing here has to change.
(() => {
  const base = document.currentScript.src.replace(/[^/]*$/, ''), FRAMES = 72, KEEP = 12, FRONT = 12, BACK = 4;
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), tall = matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
  const net = navigator.connection, saver = net && (net.saveData || /2g/.test(net.effectiveType || ''));
  const clamp = x => Math.min(1, Math.max(0, x));

  function build(hero) {
    const copy = hero.querySelector('.bw-hero-copy'), header = document.querySelector('.bw-header');
    const stage = document.createElement('div'); stage.className = 'intro-stage'; stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<canvas></canvas><div class="intro-shade"></div><i class="intro-arrow"></i>';
    hero.append(stage); hero.classList.add('intro');
    const [canvas, shade, arrow] = stage.children, g = canvas.getContext('2d', { alpha: false });
    const still = () => !!(saver || calm.matches || root.hasAttribute('data-a11y-motion'));
    let set = '', files = [], open = [], busy = 0, run = 0, first = null;   // files: downloaded pictures, open: pictures decoded and ready to draw
    let W = 0, H = 0, room = 1, bar = 0, cut = [0, 0], pos = 0, last = 0, on = false, shown = '', dir = 1;

    function pick() {
      const next = tall.matches ? 'tall' : 'wide';
      if (next === set) return;
      open.forEach(b => b && b.close()); set = next; files = []; open = []; first = null; shown = ''; busy = 0;
      const mine = ++run, im = new Image(); im.fetchPriority = 'high';
      im.onload = () => { if (mine === run) { first = im; canvas.width = im.naturalWidth; canvas.height = im.naturalHeight; shown = ''; size(); } };
      im.src = `${base + set}/poster.webp`;
      if (!still()) load();
    }
    // Download spread over the whole walk first, then fill the gaps, so an early scroll already works
    function load() {
      const mine = run, order = [FRAMES - 1]; files.length = FRAMES;
      for (const s of [KEEP, 4, 2, 1]) for (let i = 0; i < FRAMES; i += s) if (!order.includes(i)) order.push(i);
      const one = async () => {
        while (mine === run && order.length) {
          const i = order.shift();
          try { const r = await fetch(`${base + set}/${String(i).padStart(3, '0')}.webp`); if (r.ok) { const b = await r.blob(); if (mine === run) { files[i] = b; ahead(); } } } catch { /* a missing picture is skipped */ }
        }
      };
      const go = () => { for (let k = 0; k < 6; k++) one(); };
      document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
    }
    // Pictures are decoded in the background just ahead of the scroll, never while drawing. A few stay open for quick jumps.
    function ahead() {
      const f = Math.round(pos), near = i => { const d = (i - f) * dir; return d >= -BACK && d <= FRONT; }, mine = run;
      for (let i = 0; i < FRAMES; i++) if (open[i] && !near(i) && i % KEEP && i !== FRAMES - 1) { open[i].close(); open[i] = null; }
      const next = i => { if (busy >= 4 || i < 0 || i >= FRAMES || !files[i] || open[i] || files[i].busy) return; const b = files[i]; b.busy = true; busy++; createImageBitmap(b).then(m => { b.busy = false; if (mine !== run) return m.close(); busy--; open[i] = m; wake(); ahead(); }, () => { if (mine === run) { busy--; files[i] = null; } }); };
      for (let d = 0; d <= FRONT; d++) { next(f + d * dir); if (d <= BACK) next(f - d * dir); }
      for (let i = 0; i < FRAMES; i += KEEP) next(i); next(FRAMES - 1);
    }
    // Measured once per resize: drawing itself never asks the browser for the layout
    function size() {
      bar = header ? header.offsetHeight : 0; hero.style.setProperty('--bar', bar + 'px'); hero.classList.toggle('still', still());
      const w = stage.clientWidth, h = stage.clientHeight; room = Math.max(1, hero.offsetHeight - h);
      const k = Math.max(w / canvas.width, h / canvas.height); W = canvas.width * k; H = canvas.height * k;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; canvas.style.left = (w - W) / 2 + 'px';
      // What to cut when the window is lower than the picture: keep the sign at the start and the car at the end
      cut = set === 'tall' ? [Math.min(H - h, H * 0.17), Math.min(H - h, H * 0.17)] : [0, (H - h) / 2];
      wake();
    }
    function paint() {
      const a = Math.floor(pos), mix = pos - a, A = !a && first && mix < 0.02 ? first : open[a], B = open[a + 1];
      if (A) {
        const two = mix > 0.02 && B, key = a + (two ? '+' + mix.toFixed(2) : A === first ? 'p' : '');
        if (key === shown) return; shown = key;
        g.globalAlpha = 1; g.drawImage(A, 0, 0, canvas.width, canvas.height);
        if (two) { g.globalAlpha = mix; g.drawImage(B, 0, 0, canvas.width, canvas.height); }
        return;
      }
      let i = -1; for (let d = 0; d < FRAMES && i < 0; d++) i = open[a - d] ? a - d : open[a + d] ? a + d : -1;
      const im = i < 0 ? first : open[i]; if (!im || shown === 'n' + i) return; shown = 'n' + i;
      g.globalAlpha = 1; g.drawImage(im, 0, 0, canvas.width, canvas.height);
    }
    function step(now) {
      const dt = Math.min(50, now - last || 16); last = now;
      // Rest only on whole pictures; between them two neighbours are blended
      const p = still() ? 0 : clamp((bar - hero.getBoundingClientRect().top) / room), goal = Math.round(clamp(p / 0.96) * (FRAMES - 1)), old = Math.round(pos);
      if (goal !== pos) dir = goal > pos ? 1 : -1;
      pos = Math.abs(goal - pos) < 0.03 ? goal : pos + (goal - pos) * (1 - Math.exp(-dt / 95));
      if (Math.round(pos) !== old) ahead();
      paint(); canvas.style.transform = `translate3d(0,${-(cut[0] + (cut[1] - cut[0]) * pos / (FRAMES - 1))}px,0)`;
      const o = 1 - clamp((p - 0.05) / 0.2);
      if (copy.style.opacity !== String(o)) { copy.style.opacity = o; copy.style.visibility = o ? '' : 'hidden'; shade.style.opacity = o; arrow.style.opacity = o * 0.85; }
      if (pos !== goal) requestAnimationFrame(step); else on = false;
    }
    function wake() { if (!on) { on = true; last = performance.now(); requestAnimationFrame(step); } }
    const again = () => { pick(); size(); if (!still() && !files.length) load(); };

    addEventListener('scroll', wake, { passive: true, capture: true }); // the page scrolls inside #root
    addEventListener('resize', again); calm.addEventListener('change', again);
    new MutationObserver(again).observe(root, { attributes: true, attributeFilter: ['data-a11y-motion'] });
    if (header && window.ResizeObserver) new ResizeObserver(size).observe(header);
    pick(); size();
  }
  // The car model's licence asks for a credit. Remove this line together with the model, once a real video replaces it.
  const credit = () => { const f = document.querySelector('.bw-footer'); if (!f || f.querySelector('.intro-credit')) return; const d = document.createElement('p'); d.className = 'intro-credit'; d.dir = 'ltr'; d.innerHTML = '3D car: <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept">Car Concept</a> by Eric Chadwick, © Darmstadt Graphics Group GmbH, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, modified'; f.append(d); };
  // On an iPhone the menu puts the chosen section first and returns to the top, but main.js scrolls the window while the page scrolls inside #root
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) document.addEventListener('click', e => {
    const box = document.getElementById('root');
    if (box && e.target.closest && e.target.closest('.bw-root a[href*="scroll="], .bw-hero-more')) setTimeout(() => { box.scrollTop = 0; }, 60);
  }, true);
  // The regular site draws itself with React; add the walk whenever its hero appears
  const look = () => { const h = document.querySelector('.bw-hero'); if (h && !h.classList.contains('intro')) build(h); credit(); };
  new MutationObserver(look).observe(document.body, { childList: true, subtree: true }); look();
})();
