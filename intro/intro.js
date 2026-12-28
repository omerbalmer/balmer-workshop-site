// Opening walk into the workshop: scrolling plays a short film, frame by frame, behind the regular hero text.
// The film is plain pictures: intro/wide/000.webp… for computers, intro/tall/000.webp… for phones, and poster.webp in each.
// To use a real video of the workshop instead, run intro/from-video.sh; nothing here has to change.
(() => {
  const base = document.currentScript.src.replace(/[^/]*$/, ''), FRAMES = 72;
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), tall = matchMedia('(max-width:800px),(max-aspect-ratio:1/1)');
  const net = navigator.connection, saver = net && (net.saveData || /2g/.test(net.effectiveType || ''));
  const clamp = x => Math.min(1, Math.max(0, x));

  function build(hero) {
    const copy = hero.querySelector('.bw-hero-copy'), header = document.querySelector('.bw-header');
    const stage = document.createElement('div'); stage.className = 'intro-stage'; stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<canvas></canvas><div class="intro-shade"></div><i class="intro-arrow"></i>';
    hero.append(stage); hero.classList.add('intro');
    const [canvas, shade, arrow] = stage.children, g = canvas.getContext('2d', { alpha: false });
    let set = '', poster = null, frames = [], ready = [], p = -1, drawn = -1, running = false, run = 0;
    const still = () => !!(saver || calm.matches || root.hasAttribute('data-a11y-motion'));

    function pick() {
      const next = tall.matches ? 'tall' : 'wide';
      if (next === set) return;
      set = next; poster = null; frames = []; ready = []; drawn = -1;
      // The first picture comes in a sharper version, before everything else
      const first = new Image(), here = set; first.fetchPriority = 'high';
      first.onload = () => { if (here === set) { poster = first; drawn = -1; wake(); } }; first.src = `${base + set}/poster.webp`;
      if (!still()) load();
    }
    // Spread the first pictures over the whole walk, then fill the gaps, so an early scroll already works
    function load() {
      const mine = ++run, order = [FRAMES - 1];
      for (const s of [12, 6, 3, 1]) for (let i = 0; i < FRAMES; i += s) if (!order.includes(i)) order.push(i);
      const one = () => {
        if (mine !== run || !order.length) return;
        const i = order.shift(), im = frames[i] = new Image(); im.decoding = 'async';
        im.onload = () => { if (mine !== run) return; ready[i] = true; drawn = -1; wake(); one(); }; im.onerror = one;
        im.src = `${base + set}/${String(i).padStart(3, '0')}.webp`;
      };
      const go = () => { for (let k = 0; k < 5; k++) one(); };
      document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
    }
    function size() {
      if (header) hero.style.setProperty('--bar', header.offsetHeight + 'px');
      hero.classList.toggle('still', still());
      const r = Math.min(devicePixelRatio || 1, 2), w = Math.round(stage.clientWidth * r), h = Math.round(stage.clientHeight * r);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; drawn = -1; }
      wake();
    }
    function paint(f) {
      const want = Math.round(f); let i = -1;
      for (let d = 0; d < FRAMES && i < 0; d++) i = ready[want - d] ? want - d : ready[want + d] ? want + d : -1;
      if (poster && (i < 0 || !want)) i = 0;
      if (i < 0 || i === drawn) return;
      const im = !i && poster || frames[i], W = canvas.width, H = canvas.height, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      // What to cut when the window is lower than the picture: keep the sign at the start and the car at the end
      const cut = set === 'tall' ? Math.min(h - H, h * 0.17) : (h - H) * 0.5 * i / (FRAMES - 1);
      g.imageSmoothingQuality = 'high'; g.drawImage(im, (W - w) / 2, -cut, w, h); drawn = i;
    }
    function step() {
      const room = hero.offsetHeight - stage.offsetHeight, bar = parseFloat(getComputedStyle(stage).top) || 0;
      const goal = still() || room < 2 ? 0 : clamp((bar - hero.getBoundingClientRect().top) / room);
      p = p < 0 || Math.abs(goal - p) < 0.0008 ? goal : p + (goal - p) * 0.22;
      paint(clamp(p / 0.96) * (FRAMES - 1));
      const o = 1 - clamp((p - 0.05) / 0.2);
      copy.style.opacity = o; copy.style.visibility = o ? '' : 'hidden'; shade.style.opacity = o; arrow.style.opacity = o * 0.85;
      if (p !== goal) requestAnimationFrame(step); else running = false;
    }
    function wake() { if (!running) { running = true; requestAnimationFrame(step); } }
    const again = () => { pick(); size(); if (!still() && !frames.length) load(); };

    addEventListener('scroll', wake, { passive: true, capture: true }); // the page scrolls inside #root
    addEventListener('resize', again);
    calm.addEventListener('change', again); new MutationObserver(again).observe(root, { attributes: true, attributeFilter: ['data-a11y-motion'] });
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
