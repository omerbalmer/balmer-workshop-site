import { TEXT } from './content.js';

const A = 'assets/', $ = q => document.querySelector(q), root = document.documentElement;
const UI = { he: { hint: 'גללו כדי להיכנס', menu: 'תפריט', play: 'הפעלת הסרטון' }, en: { hint: 'Scroll to step inside', menu: 'Menu', play: 'Play video' }, ru: { hint: 'Листайте, чтобы войти', menu: 'Меню', play: 'Смотреть видео' } };
const HREF = ['', 'tel:+972528089176', 'tel:+97236040996', 'https://www.google.com/maps/search/?api=1&query=32.0193596,34.9642729', 'https://www.instagram.com/balmer_workshop_/', 'mailto:balmercompany@gmail.com'];
const VALUE = ['055-978-7020', '052-8089176', '03-6040996', '', '@balmer_workshop_', 'balmercompany@gmail.com'];
const CUES = [[0, 1.4, 'זו דוגמה *מצוינת*'], [1.4, 2.5, 'ללקוח שחשב'], [2.5, 4.1, 'שחייב *לצבוע* את הרכב'], [4.2, 5.2, 'הוא הגיע אלינו'], [5.2, 7.3, 'ל*דיטיילינג* פנימי וחיצוני'], [7.4, 8.8, 'וכמו שאתם יכולים לראות'], [8.8, 10, 'זו *התוצאה*'], [10.5, 12.9, 'חסכנו לו מעל *7,000 ₪*'], [12.9, 13.8, 'בצביעה'], [13.9, 15.5, 'והשארנו'], [15.5, 16.5, 'את הצבע *המקורי*'], [16.5, 18.3, 'ותראו איך זה נראה'], [18.5, 19.85, 'תגידו לי אתם'], [19.85, 21, 'מה *עדיף?*']];
const phone = () => innerWidth <= 700 || innerWidth / innerHeight < 0.8;

/* ---------- Content: the same texts as the regular site ---------- */
const j = a => a.join(''), wa = (h, t) => `<a class="btn wa" href="${h}" target="_blank" rel="noopener">${t}</a>`;
const vid = (src, poster, label, ui, sound) => `<figure class="vid"><video ${sound ? 'data-sound controls' : 'muted loop'} playsinline preload="none" src="${A + src}" poster="${A + poster}" aria-label="${label}"></video>${sound ? `<button class="play" aria-label="${ui.play}: ${label}"></button>` : ''}${sound && sound !== 'cap' ? `<figcaption>${label}</figcaption>` : ''}${sound === 'cap' ? '<div class="cap" dir="rtl"></div>' : ''}</figure>`;
const list = (items, t) => `<details ${phone() ? '' : 'open'}><summary>${t.flipMore}</summary><ul class="items">${j(items.map(i => `<li>${i}</li>`))}</ul></details>`;
const pack = (s, t, first) => `<div class="card">${first ? `<h2>${j(t.servicesTitle)}</h2><p class="note">${t.servicesSub}</p><h3 style="font-size:23px;margin-top:12px">${s.name}</h3>` : `<h2>${s.name}</h2>`}<p class="lead">${s.lead}</p><p class="price"><span>${t.from}</span><b dir="ltr">₪${s.price}</b></p>${list(s.items, t)}</div>`;

const PANELS = {
  top: t => `<div class="hero"><h1><em>${t.h1.em}</em>${t.h1.l1}<br>${t.h1.l2}<br>${t.h1.l3}</h1><p class="lead">${t.heroSub}</p><div class="row"><a class="btn" href="#book">${t.book.cta}</a><a class="btn line" href="#expertise">${t.nav.services}</a></div></div>`,
  expertise: t => `<div class="card"><h2>${j(t.expTitle)}</h2><div class="duo">${j(t.exp.map(e => `<div><h3>${e.t}</h3><p>${e.d}</p></div>`))}</div></div>`,
  simple: (t, u) => `<div class="card"><h2>${j(t.simpleTitle)}</h2><p class="lead">${t.simpleSub}</p><div class="vids">${vid('HSLB3UNW.mp4', '35K2OFYA.jpg', t.simpleLabels[0], u, 'yes')}${vid('6OULG3YG.mp4', 'C45NIERQ.jpg', t.simpleLabels[1], u, 'yes')}</div></div>`,
  services: t => pack(t.services[0], t, true),
  exterior: t => pack(t.services[1], t),
  polish: t => pack(t.services[2], t),
  nano: t => pack(t.services[3], t),
  ultimate: t => `<div class="card"><h2>${j(t.premium.name)}</h2><p class="lead">${t.premium.lead}</p><p class="price"><span>${t.from}</span><b dir="ltr">₪3,400</b></p><ul class="items">${j(t.premium.parts.map(i => `<li>${i}</li>`))}</ul><p class="tags">${t.premium.tags.join(' · ')}</p></div>`,
  featured: (t, u) => `<div class="card film">${vid('ABWBYFVF.mp4', '76UQFTIA.jpg', t.baName, u, 'cap')}<div><h2>${j(t.baTitle)}</h2><p class="lead">${t.baName}</p><p class="note" style="margin-top:10px">${t.baNote}</p></div></div>`,
  gallery: (t, u) => `<div class="card"><h2>${j(t.galleryTitle)}</h2><div class="vids" style="--n:${phone() ? 3 : 6}">${j([['JSCQ4NOG', 'KTIRT22Y'], ['KFQ67RGU', 'ZB55DRSN'], ['QKL74NIZ', 'W7KK4MWL'], ['6KYTLEIT', 'TFJKTMRY'], ['HX435FAY', 'RYQL7OAN'], ['UBBYFDSU', 'FFGWDOS6']].map(([v, p]) => vid(v + '.mp4', p + '.jpg', j(t.galleryTitle), u)))}</div><p style="margin-top:14px">${t.galleryMore}<a href="${HREF[4]}" target="_blank" rel="noopener" dir="ltr">@balmer_workshop_</a></p></div>`,
  'wheel-covers': t => `<div class="card"><h2>${j(t.wheel.title)}</h2><p class="lead" style="margin-bottom:14px">${t.wheel.sub}</p><div class="wheel"><figure><img src="${A}wheel-cover.jpg" width="820" height="1000" loading="lazy" alt="${t.wheel.note}"><figcaption>${t.wheel.note}${t.wheel.mat ? '<br>' + t.wheel.mat : ''}</figcaption></figure><div><p class="price" style="margin-top:0"><b dir="ltr">₪${t.wheel.price}</b></p><ol>${j(t.wheel.steps.map(s => `<li>${s}</li>`))}</ol>${wa(t.wheelLink, t.wheel.cta)}</div></div></div>`,
  'gift-vouchers': t => `<div class="card"><h2>${t.gift.title}</h2><p class="lead">${t.gift.body}</p><div class="gifts">${j([...t.services.map(s => s.name), j(t.premium.name)].map((n, i) => `<a href="${t.giftLinks[i]}" target="_blank" rel="noopener">${n}<span>${t.gift.cta}</span></a>`))}</div><p class="note">${t.gift.validity}</p></div>`,
  about: t => `<div class="card about"><h2>${t.aboutTitle}</h2>${j(t.intro.map(p => `<p>${p}</p>`))}</div>`,
  book: t => `<div class="card"><h2>${j(t.book.title)}</h2><p class="lead">${t.book.sub}</p><p style="margin:12px 0 18px">${t.book.cardText}</p>${wa(t.wa, t.book.wa)}</div>`,
  contact: t => `<div class="card"><h2>${j(t.contactTitle)}</h2><div class="contacts">${j(t.contacts.map((c, i) => `<a href="${i ? HREF[i] : t.wa}" ${/^(tel|mail)/.test(HREF[i]) ? '' : 'target="_blank" rel="noopener"'}><small>${c.name} · ${c.hint}</small><b><bdi>${(c.value || VALUE[i]).replace('@g', '<wbr>@g')}</bdi></b></a>`))}</div><p class="note">${t.hours[0]}<span dir="ltr">09:00-18:00</span></p><p class="note">${t.footer}<a href="https://www.balmerautogroup.co.il" target="_blank" rel="noopener" dir="ltr">balmerautogroup.co.il</a></p><p class="note credit" dir="ltr">3D car: <a href="https://sketchfab.com/3d-models/dbc39a3eb046493fbaedba80b06ba30d" target="_blank" rel="noopener">2018 Porsche 911 GT3 RS Weissach</a> by GT500Kicks!, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, modified</p></div>`
};
const stepPanel = i => t => `<div class="card">${i ? '' : `<h2>${j(t.processTitle)}</h2>`}<div class="step"><b>${i + 1}</b><h3>${t.steps[i].t}</h3></div><p class="lead">${t.steps[i].d}</p><div class="dots">${j(t.steps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`))}</div></div>`;

/* ---------- The walk: where the visitor stands at every section ----------
   cam/at: position and look-at point in metres. via: bends the way there. m: overrides on a phone.
   Finish of the paint: [dirt, gloss] behind and ahead of the line at `edge` (metres from the middle of the car). */
const CLEAN = { dirtR: 0, glossR: 1, dirtF: 0, glossF: 1, edge: 0, beads: 0, pol: 0, ribbon: 0, head: 0, cabin: 0.15, room: 1 };
const S = [
  { id: 'top', nav: 'home', cam: [22.6, 1.7, 3.2], at: [15.6, 2.25, 2.7], fov: 44, w: 620, s: { head: 1 }, m: { cam: [25.6, 1.6, 2.9], fov: 56, at: [15.6, 2.5, 2.7] } },
  { id: 'expertise', nav: 'services', cam: [14.3, 1.45, 1.35], at: [10.4, 0.85, 2.75], fov: 56, w: 540, s: { head: 0.6 }, m: { cam: [15.4, 1.75, 2.0], fov: 62 } },
  { id: 'simple', nav: 'simple', cam: [14.2, 1.55, 3.9], at: [13.0, 1.5, 0], fov: 55, w: 560, s: {}, m: { at: [13.4, 1.5, 0], fov: 62 } },
  { id: 'services', nav: 'packages', cam: [9.12, 1.05, 3.0], at: [10.2, 0.72, 2.9], via: [9.1, 1.75, -0.9], fov: 70, w: 560, s: { cabin: 1, room: 0.8 }, m: { fov: 80, cam: [9.08, 1.06, 3.0] } },
  { id: 'exterior', cam: [13.1, 0.95, 0.75], at: [10.9, 0.62, 2.3], via: [9.3, 1.75, -0.6], fov: 52, w: 500, s: { dirtR: 0.95, glossR: 0.35, dirtF: 0, glossF: 0.75, edge: 1.15 }, m: { fov: 64, cam: [13.3, 1.1, 0.7] } },
  { id: 'polish', cam: [12.6, 1.65, 1.6], at: [11.0, 0.78, 3.0], fov: 50, w: 500, s: { glossR: 0.1, glossF: 1, edge: 1.42, pol: 1 }, m: { fov: 58, cam: [12.9, 1.8, 1.6] } },
  { id: 'nano', cam: [12.3, 1.35, 3.7], at: [11.0, 0.74, 2.95], fov: 44, w: 500, s: { beads: 1 }, m: { fov: 52 } },
  { id: 'ultimate', cam: [14.0, 0.95, 4.6], at: [10.2, 0.72, 2.85], fov: 46, w: 520, s: { head: 1, room: 0.55 }, m: { fov: 60, cam: [14.7, 1.0, 4.4] } },
  { id: 'process', nav: 'process', cam: [13.6, 1.5, 0.85], at: [10.4, 0.72, 2.8], fov: 52, w: 480, s: { dirtR: 1, glossR: 0.2, dirtF: 0.1, glossF: 0.4, edge: 1.0 }, m: { fov: 62, cam: [14.6, 1.8, 1.0] } },
  { id: 'step-2', cam: [11.6, 1.75, 0.5], at: [9.7, 0.7, 2.5], fov: 62, w: 440, s: { dirtR: 0.45, glossR: 0.3, dirtF: 0, glossF: 0.45, edge: 0.2 }, m: { fov: 72 } },
  { id: 'step-3', cam: [6.0, 1.75, 0.75], at: [8.8, 0.75, 2.8], via: [8.6, 1.8, 0.2], fov: 58, w: 440, s: { glossR: 0, glossF: 1, edge: -1.15 }, m: { fov: 66, cam: [5.5, 1.8, 0.9] } },
  { id: 'step-4', cam: [4.9, 1.7, 3.9], at: [8.6, 0.8, 3.0], fov: 50, w: 440, s: { glossR: 0.8, glossF: 0.95, edge: -3 }, m: { fov: 60 } },
  { id: 'step-5', cam: [10.6, 1.75, 9.0], at: [9.7, 0.75, 3.0], via: [4.2, 2.0, 8.0], fov: 46, w: 440, s: { beads: 1, head: 0.4 }, m: { fov: 62, cam: [12.6, 1.7, 9.2] } },
  { id: 'step-6', cam: [9.14, 1.0, 2.68], at: [10.0, 0.74, 2.82], via: [10.6, 1.65, 6.2], fov: 68, w: 480, s: { cabin: 1.2, room: 0.85 }, m: { fov: 78 } },
  { id: 'featured', nav: 'ba', cam: [6.2, 1.65, 3.1], at: [0, 1.95, 2.75], via: [8.6, 2.0, 7.2], fov: 48, w: 560, s: {}, m: { fov: 58 } },
  { id: 'gallery', cam: [4.7, 1.6, 4.3], at: [4.3, 1.75, 0], fov: 58, w: 1000, low: 1, s: {}, m: { fov: 64, at: [3.6, 1.7, 0], cam: [3.9, 1.6, 4.4] } },
  { id: 'wheel-covers', nav: 'wheel', cam: [9.3, 0.99, 2.74], at: [9.83, 0.75, 2.71], via: [8.9, 1.7, -0.9], fov: 58, w: 580, s: { cabin: 1.2, room: 0.85 }, m: { fov: 66, cam: [9.24, 1.0, 2.71] } },
  { id: 'gift-vouchers', cam: [14.3, 1.95, 1.2], at: [9.9, 0.85, 2.95], via: [9.5, 1.8, -1.2], fov: 48, w: 480, s: { ribbon: 1, head: 0.5 }, m: { fov: 60, cam: [14.9, 2.1, 1.6] } },
  { id: 'about', nav: 'about', cam: [0.6, 2.55, 4.7], at: [9, 0.9, 1.9], via: [7.6, 2.6, -0.9], fov: 60, w: 520, s: { head: 0.5 }, m: { fov: 70 } },
  { id: 'book', cam: [14.9, 1.6, 4.4], at: [10.2, 0.75, 2.9], via: [8, 2.6, -0.6], fov: 50, w: 480, s: { head: 1 }, m: { fov: 62, cam: [15.4, 1.6, 4.2] } },
  { id: 'contact', nav: 'contact', cam: [23.5, 1.75, 4.6], at: [15.6, 2.4, 2.7], fov: 44, w: 520, s: { head: 1 }, m: { cam: [26, 1.7, 3.6], fov: 56, at: [15.6, 2.5, 2.7] } }
];
S.forEach((s, i) => { if (/^(process|step)/.test(s.id)) PANELS[s.id] = stepPanel(i - 8); });

let lang = 'he'; try { lang = localStorage.getItem('bw-lang') || 'he'; } catch { /* storage blocked */ }
if (!TEXT[lang]) lang = 'he';

const main = $('main');
main.innerHTML = '<div class="stage"></div>' + S.map(s => `<section id="${s.id}"><div class="panel" style="--w:${s.w}px"></div></section>`).join('');
const stage = $('.stage'), sections = S.map(s => document.getElementById(s.id)), panels = sections.map(x => x.firstChild);

function write() {
  const t = TEXT[lang], u = UI[lang];
  root.lang = lang; root.dir = lang === 'he' ? 'rtl' : 'ltr';
  S.forEach((s, i) => { panels[i].innerHTML = PANELS[s.id](t, u); });
  $('nav').innerHTML = S.filter(s => s.nav).map(s => `<a href="#${s.id}">${t.nav[s.nav]}</a>`).join(''); $('nav').setAttribute('aria-label', t.navAria);
  $('.langs').innerHTML = [['he', 'עב'], ['en', 'EN'], ['ru', 'RU']].map(([c, n]) => `<button data-l="${c}" aria-pressed="${c === lang}">${n}</button>`).join('');
  $('#cta').textContent = t.book.cta; $('.skip').textContent = t.skip; $('#hint').textContent = u.hint; $('#burger .sr').textContent = u.menu;
  fitMenu();
}
// The full menu needs room; otherwise it folds into a button
function fitMenu() { const n = $('nav'); root.classList.remove('narrow'); root.classList.toggle('narrow', innerWidth < 900 || n.scrollWidth > n.clientWidth + 1); }
addEventListener('resize', fitMenu);
write();
$('.langs').addEventListener('click', e => { const l = e.target.dataset.l; if (!l) return; lang = l; try { localStorage.setItem('bw-lang', l); } catch { /* storage blocked */ } write(); relayout(); });
const closeMenu = () => { $('nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); };
$('#burger').addEventListener('click', () => $('#burger').setAttribute('aria-expanded', $('nav').classList.toggle('open')));

/* ---------- Videos ---------- */
document.addEventListener('click', e => { const p = e.target.closest('.play'); if (p) p.previousElementSibling.play(); });
const cap = v => v.parentNode.querySelector('.cap');
document.addEventListener('play', e => { if (!e.target.matches('[data-sound]')) return; e.target.parentNode.classList.add('playing'); document.querySelectorAll('[data-sound]').forEach(v => v !== e.target && v.pause()); }, true);
setInterval(() => document.querySelectorAll('.vid.playing video').forEach(v => {
  const c = cap(v); if (!c) return; const q = CUES.find(k => v.currentTime >= k[0] && v.currentTime < k[1]), x = q && !v.ended ? q[2] : '';
  if (c.dataset.x === x) return; c.dataset.x = x; c.innerHTML = x ? `<span>${x.split('*').map((p, i) => i % 2 ? `<b>${p}</b>` : p).join('')}</span>` : '';
}), 80);

/* ---------- 3D ---------- */
const calm = matchMedia('(prefers-reduced-motion:reduce)'); let relayout = () => {};
const go = (id, smooth = true) => { const i = S.findIndex(s => s.id === id); if (i < 0) return; closeMenu(); if (!root.classList.contains('gl')) return sections[i].scrollIntoView(); fly(i, smooth); };
let fly = i => sections[i].scrollIntoView();
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.getAttribute('href').slice(1); try { history.replaceState(null, '', '#' + id); } catch { /* framed */ } go(id); });

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); }, mix = (a, b, f) => a + (b - a) * f;

async function start() {
  if (new URLSearchParams(location.search).has('flat')) return;
  let world, T;
  try { const w = await import('./world.js'); T = await import('./three.js'); world = await w.createWorld($('#view'), { phone: phone(), assets: A }); } catch (err) { console.warn('3D is not available, showing the plain page', err); return; }
  const { camera, renderer, scene } = world;
  root.classList.add('gl'); stage.append(...panels);

  const eye = new T.Vector3(), at = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const restCam = new T.PerspectiveCamera(), view = new T.Matrix4(), M = new T.Matrix4();
  let W, H, ph, rest = [], step, p = 0, ratio, busy = true, mx = 0, my = 0, px = 0, py = 0, active = -1;

  // Stand at a station, then hang its panel in the room so that it reads at natural size from there.
  relayout = () => {
    W = innerWidth; H = root.clientHeight || innerHeight; ph = phone(); step = H * (ph ? 1.05 : 1.15);
    sections.forEach((s, i) => { s.style.height = (i === S.length - 1 ? H + step * 0.2 : step) + 'px'; });
    const rtl = root.dir === 'rtl' ? 1 : -1;
    rest = S.map((s, i) => {
      const r = { ...s, ...(ph ? s.m : 0) }, el = panels[i];
      el.style.setProperty('--w', (ph ? W - 22 : Math.min(s.w, W * (s.low ? 0.86 : 0.46))) + 'px');
      const bar = ph ? 62 : 72, fit = ph ? 1 : clamp((H - bar - 22) / el.offsetHeight, 0.78, 1), h = el.offsetHeight * fit;
      const x = ph || s.low ? 0 : rtl * (W / 2 - Math.min(s.w, W * 0.46) / 2 - Math.max(62, W / 2 - 660));
      const y = ph ? H / 2 - h / 2 - (i ? 11 : 58) : s.low ? H / 2 - h / 2 - 24 : Math.max(0, h / 2 + bar + 8 - H / 2) + (i ? 8 : 0);
      const dx = ph || s.low ? 0 : -rtl * W * 0.2, dy = ph ? -Math.min(H * (i ? 0.3 : 0.34), (h - bar) / 2 + 4) : s.low ? -H * 0.24 : 0;
      restCam.position.set(...r.cam); restCam.lookAt(...r.at); restCam.updateMatrix();
      const d = /^(services|wheel|step-6)/.test(s.id) ? 0.95 : 2.4, k = 2 * d * Math.tan(r.fov * Math.PI / 360) / H;
      const m = new T.Matrix4().makeRotationY(ph || s.low ? 0 : -rtl * 0.1).scale(new T.Vector3(k * fit, k * fit, k * fit)).setPosition((x - dx) * k, -(y - dy) * k, -d).premultiply(restCam.matrix);
      return { r, m, dx, dy, st: { ...CLEAN, ...s.s } };
    });
    world.camera.aspect = W / H; setRatio(ratio || Math.min(devicePixelRatio || 1, ph ? 1.6 : 1.75)); busy = true;
  };
  const setRatio = v => { ratio = v; renderer.setPixelRatio(v); renderer.setSize(W, H, false); busy = true; };

  const where = () => { const q = clamp((scrollY || 0) / step, 0, S.length - 1), i = Math.floor(q), f = q - i; return i + (calm.matches ? Math.round(f) : smooth((f - 0.16) / 0.68)); };
  let trip = null;
  fly = (i, soft) => { const from = scrollY, to = i * step; if (!soft || calm.matches) return scrollTo(0, to); const n = Math.abs(to - from) / step; trip = { from, to, t0: performance.now(), ms: Math.min(2600, 700 + n * 260) }; };
  for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, () => { trip = null; }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; });
  // Tabbing into a panel walks to it
  stage.addEventListener('focusin', e => { const i = panels.indexOf(e.target.closest('.panel')); if (i >= 0 && Math.abs(i - p) > 0.4) fly(i, false); });
  stage.addEventListener('toggle', () => relayout(), true);

  function pose(q, time) {
    const i = Math.min(Math.floor(q), S.length - 2), f = q - i, A0 = rest[i], B0 = rest[i + 1], R = A0.r, Q = B0.r;
    a.set(...R.cam); b.set(...Q.cam);
    if (Q.via && f > 0) { c.set(...Q.via); eye.set(0, 0, 0).addScaledVector(a, (1 - f) ** 2).addScaledVector(c, 2 * f * (1 - f)).addScaledVector(b, f * f); } else eye.lerpVectors(a, b, f);
    at.set(...R.at).lerp(b.set(...Q.at), f);
    // Keep the look-at point ahead of the visitor, so a turn never flips
    const da = a.set(...R.at).sub(c.set(...R.cam)).normalize(), db = b.set(...Q.at).sub(c.set(...Q.cam)).normalize();
    let ya = Math.atan2(da.z, da.x), yb = Math.atan2(db.z, db.x); const ea = Math.asin(da.y), eb = Math.asin(db.y);
    if (yb - ya > Math.PI) yb -= 2 * Math.PI; if (ya - yb > Math.PI) yb += 2 * Math.PI;
    const y = mix(ya, yb, f) + px * 0.09, e = mix(ea, eb, f) - py * 0.05;
    camera.position.copy(eye); at.set(Math.cos(y) * Math.cos(e), Math.sin(e), Math.sin(y) * Math.cos(e)).add(eye); camera.lookAt(at);
    camera.fov = mix(R.fov, Q.fov, f);
    const dx = mix(A0.dx, B0.dx, f), dy = mix(A0.dy, B0.dy, f);
    camera.setViewOffset(W, H, -dx, -dy, W, H); camera.updateMatrixWorld();
    const st = {}; for (const k in CLEAN) st[k] = mix(A0.st[k], B0.st[k], f); world.apply(st, time);

    // Panels share the camera of the 3D scene
    const F = H / 2 / Math.tan(camera.fov * Math.PI / 360); view.copy(camera.matrixWorld).invert();
    panels.forEach((el, n) => {
      const t = Math.abs(n - q), o = clamp((0.47 - t) / 0.22), on = o > 0;
      if (on) {
        const v = M.multiplyMatrices(view, rest[n].m).elements;
        if (v[14] > -0.12) { el.style.visibility = 'hidden'; el.style.opacity = 0; return; }
        const g = [v[0], -v[1], v[2], 0, -v[4], v[5], -v[6], 0, v[8], -v[9], v[10], 0, v[12], -v[13], v[14], 1];
        // Metres to pixels: scale the depth so that one CSS pixel at the focal distance is one screen pixel
        el.style.transform = `translate(${dx}px,${dy}px) perspective(${F}px) translateZ(${F}px) scale3d(${F},${F},${F}) matrix3d(${g.map(x => +x.toFixed(7)).join()}) translate(-50%,-50%)`;
        el.style.transformOrigin = '0 0';
      }
      el.style.opacity = o; el.style.visibility = ''; el.classList.toggle('on', o > 0.6); if (!on) el.style.transform = 'translate(-50%,-50%)';
      el.style.zIndex = Math.round(o * 10);
    });
    $('#me').setAttribute('transform', `translate(${3 + Math.min(19.2, eye.x) * 10} ${3 + eye.z * 10}) rotate(${y * 180 / Math.PI})`);
  }

  function enter(i) {
    active = i; $('#hint').style.opacity = i ? 0 : 1; let k = i; while (!S[k].nav) k--;
    document.querySelectorAll('nav a').forEach(n => n.getAttribute('href') === '#' + S[k].id ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'));
    panels.forEach((el, n) => el.querySelectorAll('video').forEach(v => { if (n !== i) v.pause(); else if (!v.dataset.sound && v.loop && !calm.matches) v.play().catch(() => {}); }));
  }

  // Draw only when something moves. If the device can't keep up, lower the resolution.
  let last = 0, slow = 0, seen = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(100, now - last); last = now;
    if (trip) { const f = clamp((now - trip.t0) / trip.ms); scrollTo(0, mix(trip.from, trip.to, f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2)); if (f >= 1) trip = null; }
    const goal = where(), ease = calm.matches ? 1 : 1 - Math.exp(-dt / 90), old = p;
    p = Math.abs(goal - p) < 0.0004 ? goal : mix(p, goal, ease); px = mix(px, mx, ease * 0.4); py = mix(py, my, ease * 0.4);
    const drift = Math.abs(px - mx) + Math.abs(py - my) > 0.002, here = rest[Math.round(p)], spin = (here.st.pol > 0 || here.r.id === 'nano') && !calm.matches && !document.hidden, moving = p !== old || drift || spin;
    if (!(busy || moving || world.dirty)) return;
    busy = false; pose(p, now / 1000); renderer.render(scene, camera);
    if (Math.round(p) !== active) enter(Math.round(p));
    if (moving && dt < 100) { seen++; if (dt > 26) slow++; if (seen > 40) { if (slow > 16 && ratio > 0.8) setRatio(Math.max(0.8, ratio * 0.8)); seen = slow = 0; } }
  }
  relayout();
  if (document.fonts) document.fonts.ready.then(() => { fitMenu(); relayout(); });
  $('#view').addEventListener('webglcontextrestored', () => { renderer.shadowMap.needsUpdate = true; busy = true; });
  let ow = innerWidth; addEventListener('resize', () => { if (ph && innerWidth === ow && Math.abs(innerHeight - H) < 130) return; const k = scrollY / step; ow = innerWidth; relayout(); scrollTo(0, k * step); });
  const h = location.hash.slice(1); if (h) go(h, false); p = where();
  requestAnimationFrame(frame); root.classList.add('ready');
  window.bw3d = { world, S, jump: i => { scrollTo(0, i * step); p = i; busy = true; }, info: () => ({ ...renderer.info.render, ratio }) };
}
start();
