// The workshop itself: 15.6 x 5.4 m, 4 m high, laid out like Omer's floor plan.
// x runs from the back wall (0) to the entrance (L). z runs from the long wall (0) to the glass front (D).
import * as T from './three.js';
import { Batch, loadCar } from './car.js';

const L = 15.6, D = 5.4, H = 4;
export const CAR = { x: 9.6, z: 3.05 };

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const texture = (c, o = {}) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return Object.assign(t, o); };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);

function floorTexture(aniso) {
  // One tile is 120 x 60 cm with a light grout line and a chevron of narrow planks.
  const c = canvas(1024, 512, (g, w, h) => {
    g.fillStyle = '#a38665'; g.fillRect(0, 0, w, h);
    const tones = ['#a88a69','#9c7e5e','#ae9271','#967858','#a48665','#b09676'];
    const step = 64;
    for (let half = 0; half < 2; half++) {
      g.save(); g.beginPath(); g.rect(half * w / 2, 0, w / 2, h); g.clip();
      for (let y = -w / 4; y < h + w / 4; y += step) {
        const x0 = half * w / 2, x1 = x0 + w / 2, up = half ? 1 : -1, d = w / 5;
        const ya = half ? y : y + d, yb = half ? y + d : y;
        g.fillStyle = tones[Math.floor(rnd() * tones.length)];
        g.beginPath(); g.moveTo(x0, ya); g.lineTo(x1, yb); g.lineTo(x1, yb + step); g.lineTo(x0, ya + step); g.fill();
        g.strokeStyle = 'rgba(70,45,25,.33)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, ya); g.lineTo(x1, yb); g.stroke();
        g.strokeStyle = 'rgba(80,50,28,.10)'; g.lineWidth = 1.5;
        for (let k = 0; k < 7; k++) { const o = rnd() * step; g.beginPath(); g.moveTo(x0, ya + o); g.bezierCurveTo(x0 + w / 6, ya + (yb - ya) / 3 + o + rnd() * 10 - 5, x0 + w / 3, ya + (yb - ya) * 0.66 + o + rnd() * 10 - 5, x1, yb + o); g.stroke(); }
      }
      g.restore();
    }
    g.strokeStyle = '#e3d5bf'; g.lineWidth = 7; g.strokeRect(0, 0, w, h);
  });
  return texture(c, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: aniso });
}

const concrete = () => texture(canvas(512, 256, (g, w, h) => {
  g.fillStyle = '#77756f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const v = 95 + rnd() * 45; g.fillStyle = `rgba(${v},${v - 2},${v - 8},.10)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 40, 3 + rnd() * 12, rnd() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(50,48,44,.5)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 2, h);
}), { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });

// Dusk outside, with a few lit office buildings.
const dusk = () => texture(canvas(2048, 512, (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h);
  s.addColorStop(0, '#0d0f1e'); s.addColorStop(0.32, '#262448'); s.addColorStop(0.5, '#5b3a68'); s.addColorStop(0.6, '#c4644a'); s.addColorStop(0.66, '#f0a062'); s.addColorStop(0.661, '#17171d'); s.addColorStop(1, '#131318');
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w;) {
    const bw = 60 + rnd() * 130, bh = 26 + rnd() * 105, top = h * 0.668 - bh;
    g.fillStyle = rnd() > 0.5 ? '#1a1a26' : '#211f2e'; g.fillRect(x, top, bw, bh + 6);
    for (let wy = top + 8; wy < h * 0.655; wy += 11) for (let wx = x + 7; wx < x + bw - 9; wx += 12) if (rnd() > 0.52) { g.fillStyle = rnd() > 0.35 ? 'rgba(255,196,120,.75)' : 'rgba(190,205,255,.45)'; g.fillRect(wx, wy, 7, 5); }
    x += bw + (rnd() > 0.6 ? rnd() * 90 : 0);
  }
}), { wrapS: T.RepeatWrapping });

const glow = (inner, size = 128) => texture(canvas(size, size, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, inner); r.addColorStop(1, inner.replace(/[\d.]+\)$/, '0)')); g.fillStyle = r; g.fillRect(0, 0, w, w); }));

// What the paint reflects: a dim room with bright strip lights, a window side and a warm floor.
function reflections(renderer) {
  const s = new T.Scene(), b = (c, x, y, z, w, h, d, k = 1) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(0x454447, 0, 2.6, 0, 16, 5.2, 9); b(0x7d5f42, 0, 0.02, 0, 15.9, 0.04, 8.9); b(0x85827c, 0, 2.2, -4.4, 15.8, 3.6, 0.1); b(0x565f86, 0, 2, 4.4, 15.8, 3.6, 0.1); b(0xd88a55, 0, 1.0, 4.3, 15.8, 0.35, 0.1, 1.1);
  for (let i = -5; i <= 5; i++) b(0x0a0a0c, i * 1.4, 2, 4.25, 0.12, 3.8, 0.1);
  for (const z of [-1.7, 1.7]) for (const x of [-5, -1.7, 1.7, 5]) b(0xfff4e4, x, 4.6, z, 2.3, 0.05, 0.22, 13);
  b(0xcfcbc3, -7.92, 2.2, 0, 0.1, 3.2, 8, 0.9); b(0xffffff, 7.8, 2.4, 0, 0.1, 2.2, 3.4, 1.6); b(0xa45ee5, -7.8, 2.6, 1.2, 0.1, 0.5, 2.6, 3); b(0xff6a2a, -7.8, 1.2, -2, 0.1, 0.3, 2, 3);
  const p = new T.PMREMGenerator(renderer), e = p.fromScene(s, 0.012).texture; p.dispose(); return e;
}

export async function createWorld(cv, { phone, assets }) {
  const loaded = loadCar(); loaded.catch(() => {});
  const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, 0.06, 140);
  scene.background = new T.Color('#131318'); scene.environment = reflections(renderer); scene.environmentIntensity = 0.75;
  const loader = new T.TextureLoader(); let changed = true;
  const load = (f, o = {}) => { const t = loader.load(assets + f, () => { changed = true; }); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return Object.assign(t, o); };
  const std = (color, roughness = 0.8, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const basic = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });
  const plane = (mat, w, h, x, y, z, rx = 0, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m); return m; };

  // Light
  scene.add(new T.HemisphereLight(0xfff6ea, 0x94785c, 1.9));
  const sun = new T.DirectionalLight(0xfff0dc, 1.7); sun.position.set(CAR.x + 1.2, 9, 3.6); sun.target.position.set(CAR.x - 1, 0, 2.6); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(phone ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -9.5, right: 7, top: 4.5, bottom: -4.5, near: 1, far: 12 });
  const cabin = new T.PointLight(0xffd9ae, 0, 3.2, 1.6); cabin.position.set(CAR.x - 0.1, 1.12, CAR.z); scene.add(cabin);

  // Shell
  const ft = floorTexture(Math.min(8, renderer.capabilities.getMaxAnisotropy())); ft.repeat.set(13, 9);
  plane(std(0xffffff, 0.42, 0, { map: ft }), L, D, L / 2, 0, D / 2, -Math.PI / 2).receiveShadow = true;
  const ct = concrete(); ct.repeat.set(5, 2);
  plane(std(0xffffff, 1, 0, { map: ct }), L, D, L / 2, H, D / 2, Math.PI / 2);
  const wall = std(0xeeebe4, 0.92), band = std(0x8d8a96, 0.92);
  plane(wall, L, H, L / 2, H / 2, 0).receiveShadow = true;
  plane(wall, D, H, 0, H / 2, D / 2, 0, Math.PI / 2);
  plane(band, D, 1.25, 0.006, 0.625, D / 2, 0, Math.PI / 2);
  plane(band, L, 1.25, L / 2, 0.625, 0.006).receiveShadow = true;
  const b = new Batch(), out = new Batch(), lit = new Batch();
  const frame = std(0x363b45, 0.5, 0.15), red = std(0xa3122a, 0.5), steel = std(0xc3c7cc, 0.28, 0.95), white = std(0xf2f1ee, 0.5), dark = std(0x24262c, 0.55), wood = std(0x9b6a3c, 0.6), woodD = std(0x6b4526, 0.65), ledge = std(0x5e5c58, 1), blue = std(0x2a3a8c, 0.6), green = std(0x3f8f4a, 0.4), lava = std(0xff5a1f, 0.4), violet = std(0x8f46d8, 0.4), hose = std(0x1f5fae, 0.6), leather = std(0xa8622f, 0.6);
  const lamp = basic(0xfff3df), warm = basic(0xffc98a);
  const pane = new T.MeshStandardMaterial({ color: 0x1b2233, roughness: 0.05, transparent: true, opacity: 0.16, envMapIntensity: 0.6, side: T.DoubleSide, depthWrite: false });

  // Glass front along the street
  for (let x = 0; x <= L + 0.01; x += 1.3) b.box(frame, x, H / 2, D, 0.09, H, 0.16);
  for (const y of [0.05, 1.32, 2.72, H - 0.08]) b.box(frame, L / 2, y, D, L, y > 3 ? 0.18 : 0.08, 0.13);
  plane(pane, L, H, L / 2, H / 2, D);
  // Ceiling: beams, red sprinkler pipes, strip lights and the eight pendants from the plan
  for (const x of [3.9, 7.8, 11.7]) b.box(ledge, x, H - 0.14, D / 2, 0.45, 0.3, D);
  b.box(ledge, 0.1, H - 0.3, D / 2, 0.2, 0.6, D);
  b.cyl(red, L / 2, 3.62, 0.62, 0.05, L, 'x', 12).cyl(red, L / 2, 3.62, 4.7, 0.05, L, 'x', 12);
  for (const x of [3.2, 7.2, 11, 14.4]) b.cyl(red, x, 3.62, D / 2, 0.035, D, 'z', 10);
  for (const [x, z] of [[2, 1.8], [5.8, 1.8], [2, 3.6], [5.8, 3.6], [9.7, 1.5], [13.2, 1.5], [9.7, 4], [13.2, 4]]) {
    b.cyl(dark, x, 3.42, z, 0.12, 0.17, 'y', 28, 0.27).cyl(dark, x, 3.75, z, 0.008, 0.5, 'y', 6);
    lit.cyl(lamp, x, 3.328, z, 0.245, 0.012, 'y', 28);
  }
  for (const [x, z] of [[7.8, 2.7], [11.6, 2.7], [14.6, 2.7]]) { b.box(white, x, 3.5, z, 0.09, 0.05, 1.9); lit.box(lamp, x, 3.468, z, 0.06, 0.014, 1.86); b.cyl(dark, x, 3.75, z - 0.8, 0.004, 0.5, 'y', 5).cyl(dark, x, 3.75, z + 0.8, 0.004, 0.5, 'y', 5); }
  const halo = new T.MeshBasicMaterial({ map: glow('rgba(255,236,205,.55)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  for (const x of [2, 5.8]) for (const z of [1.8, 3.6]) plane(halo, 1.5, 1.5, x, 3.3, z, Math.PI / 2);

  // Long wall, from the entrance inwards: steel sink table, hose reel, machine cabinet, shelf, electric panel, coffee corner, bar, office
  b.box(steel, 14.1, 0.88, 0.36, 2, 0.05, 0.66, 0.012).box(steel, 14.1, 1.02, 0.045, 2, 0.26, 0.02).box(steel, 14.1, 0.3, 0.36, 1.9, 0.03, 0.58);
  for (const x of [13.16, 15.04]) for (const z of [0.09, 0.63]) b.cyl(steel, x, 0.44, z, 0.02, 0.86);
  b.box(dark, 14.55, 0.9, 0.36, 0.56, 0.02, 0.42).cyl(steel, 14.55, 1.12, 0.12, 0.016, 0.42).cyl(steel, 14.55, 1.32, 0.23, 0.014, 0.24, 'z').cyl(steel, 14.55, 1.28, 0.35, 0.014, 0.08);
  [green, white, violet, lava, white].forEach((m, i) => b.cyl(m, 13.35 + i * 0.13, 1.0, 0.22, 0.042, 0.2, 'y', 16).cyl(dark, 13.35 + i * 0.13, 1.125, 0.22, 0.02, 0.06, 'y', 10));
  b.box(dark, 12.4, 1.95, 0.05, 0.3, 0.4, 0.08); for (const z of [0.1, 0.36]) b.cyl(dark, 12.4, 1.95, z, 0.29, 0.02, 'z', 28);
  for (let i = 0; i < 4; i++) b.add(hose, new T.TorusGeometry(0.2, 0.024, 8, 36), 12.4, 1.95, 0.15 + i * 0.05);
  b.cyl(hose, 12.62, 1.35, 0.3, 0.017, 0.9, 'y', 8).cyl(lava, 12.62, 0.86, 0.3, 0.028, 0.16, 'y', 10);
  b.box(woodD, 8.4, 0.72, 0.33, 2, 1.36, 0.6).box(wood, 8.4, 1.42, 0.335, 2.06, 0.04, 0.68, 0.01);
  for (let i = 0; i < 34; i++) b.box(wood, 7.43 + i * 0.0588, 0.72, 0.645, 0.034, 1.3, 0.03);
  for (const x of [7.75, 8.0, 8.25]) b.box(x === 8 ? violet : lava, x, 1.55, 0.3, 0.2, 0.05, 0.2, 0.02).cyl(dark, x, 1.6, 0.3, 0.06, 0.05);
  b.box(white, 10.7, 1.62, 0.13, 1.6, 0.04, 0.24); [green, violet, white, lava, green, white, violet, lava, white].forEach((m, i) => b.cyl(m, 10.02 + i * 0.165, 1.74, 0.12, 0.045, 0.19, 'y', 14).cyl(dark, 10.02 + i * 0.165, 1.86, 0.12, 0.018, 0.06, 'y', 8));
  b.box(steel, 6.98, 1.6, 0.06, 0.5, 0.8, 0.12, 0.015);
  b.box(white, 5.8, 0.45, 0.3, 1.5, 0.88, 0.58, 0.01).box(dark, 5.8, 0.905, 0.3, 1.54, 0.035, 0.62).box(white, 5.8, 1.95, 0.18, 1.5, 0.6, 0.34, 0.01).box(dark, 6.2, 1.1, 0.3, 0.32, 0.34, 0.34, 0.03).box(steel, 6.2, 1.02, 0.46, 0.2, 0.02, 0.1);
  for (let i = 0; i < 3; i++) b.cyl(i === 1 ? lava : white, 5.35 + i * 0.13, 0.965, 0.32, 0.036, 0.08, 'y', 16);
  // Bar with stools and sign
  b.box(woodD, 3.42, 0.5, 0.36, 1.75, 1, 0.5).box(wood, 3.42, 1.03, 0.38, 1.9, 0.055, 0.66, 0.012);
  for (let i = 0; i < 16; i++) b.box(wood, 2.6 + i * 0.109, 0.5, 0.63, 0.07, 0.94, 0.03);
  lit.box(warm, 3.42, 0.985, 0.655, 1.74, 0.012, 0.012);
  for (const x of [2.85, 3.42, 3.99]) b.cyl(leather, x, 0.76, 1.02, 0.17, 0.07, 'y', 26).cyl(dark, x, 0.38, 1.02, 0.024, 0.7).cyl(dark, x, 0.02, 1.02, 0.17, 0.025, 'y', 26).add(dark, new T.TorusGeometry(0.12, 0.01, 6, 24), x, 0.28, 1.02, Math.PI / 2);
  b.box(dark, 3.42, 2.3, 0.05, 2.35, 0.78, 0.08, 0.01);
  // Office
  b.box(wood, 1.55, 0.74, 0.7, 1.4, 0.04, 0.66, 0.01).box(woodD, 0.9, 0.36, 0.7, 0.05, 0.72, 0.6).box(woodD, 2.2, 0.36, 0.7, 0.05, 0.72, 0.6).box(dark, 1.55, 1.1, 0.5, 0.62, 0.38, 0.03, 0.01).cyl(dark, 1.55, 0.84, 0.5, 0.02, 0.18);
  b.box(leather, 1.55, 0.48, 1.42, 0.48, 0.09, 0.46, 0.04).box(leather, 1.55, 0.82, 1.64, 0.44, 0.55, 0.07, 0.03, [0.12, 0, 0]).cyl(dark, 1.55, 0.24, 1.42, 0.025, 0.42).cyl(dark, 1.55, 0.04, 1.42, 0.24, 0.03, 'y', 5);
  lit.add(warm, new T.TorusGeometry(0.46, 0.026, 10, 60), 1.55, 2.6, 1.0, Math.PI / 2);
  for (const a of [0, 2.1, 4.2]) b.cyl(dark, 1.55 + Math.cos(a) * 0.46, 3.3, 1 + Math.sin(a) * 0.46, 0.004, 1.4, 'y', 4);
  // Detailing stools and cart
  for (const [x, z] of [[12.9, 1.15], [6.6, 1.5]]) { b.cyl(blue, x, 0.36, z, 0.18, 0.07, 'y', 24).cyl(steel, x, 0.2, z, 0.02, 0.3); for (let i = 0; i < 5; i++) b.box(dark, x + Math.cos(i * 1.257) * 0.11, 0.05, z + Math.sin(i * 1.257) * 0.11, 0.22, 0.025, 0.03, 0, [0, -i * 1.257, 0]); }
  for (const y of [0.18, 0.5, 0.82]) b.box(dark, 5.2, y, 4.75, 0.72, 0.05, 0.44, 0.015); for (const x of [4.88, 5.52]) for (const z of [4.57, 4.93]) b.cyl(steel, x, 0.45, z, 0.013, 0.85);
  [lava, violet, green, white].forEach((m, i) => b.cyl(m, 5 + i * 0.14, 0.94, 4.75, 0.04, 0.19, 'y', 14)); b.box(lava, 5.1, 0.55, 4.75, 0.24, 0.05, 0.22, 0.02).box(violet, 5.35, 0.56, 4.75, 0.2, 0.07, 0.22, 0.02);
  // Drain channel
  b.box(dark, 12.9, 0.006, 3.05, 0.09, 0.012, 2.2);

  // Logos and framed photos
  const logo = load('Q74CHVDQ.png'), logoMat = basic(0xffffff, { map: logo, transparent: true, toneMapped: false, depthWrite: false });
  plane(logoMat, 2.15, 0.595, 3.42, 2.3, 0.095);
  // On the white back wall the white letters turn black, as on the real one
  const wallLogo = basic(0xffffff, { map: logo, transparent: true });
  wallLogo.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat sat = max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b)-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b);\ndiffuseColor.rgb = mix(vec3(.012,.012,.016), diffuseColor.rgb*.75, smoothstep(.1,.35,sat));'); };
  plane(wallLogo, 3.7, 1.023, 0.02, 2.45, D / 2, 0, Math.PI / 2);
  for (const [f, x, w, h] of [['27KW56C4.jpg', 11.35, 1.2, 0.86], ['4L3FTX2K.jpg', 9.35, 1.5, 0.75]]) { b.box(dark, x, 2.5, 0.03, w + 0.08, h + 0.08, 0.05); plane(std(0xffffff, 0.7, 0, { map: load(f) }), w, h, x, 2.5, 0.06); }

  // Outside: street, facade, sign
  const sky = new T.Mesh(new T.CylinderGeometry(60, 60, 60, 40, 1, true), basic(0xffffff, { map: dusk(), side: T.BackSide, toneMapped: false })); sky.position.set(L / 2, 10.8, D / 2); sky.material.map.repeat.set(3, 1); scene.add(sky);
  const street = plane(std(0x26262c, 0.55), 120, 120, L / 2, -0.03, D / 2, -Math.PI / 2); street.material.envMapIntensity = 0.35;
  out.box(std(0x3c3b40, 0.8), L + 2.2, -0.02, D / 2, 4.2, 0.03, 26);
  const X = L + 0.06, night = new T.MeshStandardMaterial({ color: 0x141a2a, roughness: 0.08, metalness: 0.3, envMapIntensity: 0.9 });
  for (const [z0, z1] of [[-14, -0.12], [D + 0.12, 19]]) { out.box(night, X - 0.05, 2.6, (z0 + z1) / 2, 0.05, 5.4, z1 - z0); for (let z = z0; z <= z1 + 0.1; z += (z1 - z0) / 7) out.box(frame, X, 2.6, z, 0.12, 5.4, 0.1); for (const y of [0.05, 2.95, 5.3]) out.box(frame, X, y, (z0 + z1) / 2, 0.13, 0.12, z1 - z0); }
  out.box(night, X - 0.03, 4.15, D / 2, 0.06, 2.3, D).box(frame, X, 3.02, D / 2, 0.16, 0.13, D).box(frame, X, 5.32, D / 2, 0.16, 0.12, D).box(frame, X, 1.5, 0, 0.16, 3, 0.14).box(frame, X, 1.5, D, 0.16, 3, 0.14);
  // Folding door, opened to the side
  for (const z of [4.62, 5.3]) out.box(frame, X, 1.5, z, 0.1, 2.95, 0.07); out.box(frame, X, 0.06, 4.96, 0.08, 0.1, 0.7);
  for (let i = 0; i < 4; i++) { const z = 0.12 + i * 0.1; out.box(frame, X + 0.38, 1.48, z, 0.72, 0.07, 0.05).box(frame, X + 0.38, 0.06, z, 0.72, 0.1, 0.05).box(frame, X + 0.38, 2.92, z, 0.72, 0.07, 0.05).box(frame, X + 0.05, 1.48, z, 0.06, 2.9, 0.05).box(frame, X + 0.72, 1.48, z, 0.06, 2.9, 0.05); }
  out.box(std(0x232530, 0.8), X - 0.05, 8, D / 2, 0.3, 5.2, 34);
  plane(logoMat, 4.7, 1.3, X + 0.2, 4.12, D / 2, 0, Math.PI / 2);
  plane(new T.MeshBasicMaterial({ map: glow('rgba(150,90,235,.5)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 8.5, 3.6, X + 0.12, 4.0, D / 2, 0, Math.PI / 2);
  plane(new T.MeshBasicMaterial({ map: glow('rgba(255,190,120,.6)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 9, 6.5, L + 1.6, 0.005, D / 2, -Math.PI / 2);

  b.build(scene); out.build(scene, false); lit.build(scene, false);

  // Car
  const { car, M, ribbon, paint, hoodY } = await loaded; car.position.set(CAR.x, 0, CAR.z); scene.add(car);
  plane(new T.MeshBasicMaterial({ map: texture(canvas(256, 128, (g, w, h) => { g.filter = 'blur(9px)'; g.fillStyle = 'rgba(10,6,3,.85)'; g.fillRect(24, 22, w - 48, h - 44); })), transparent: true, depthWrite: false }), 5.5, 2.75, CAR.x, 0.012, CAR.z, -Math.PI / 2);

  // Polisher on the hood
  const pol = new T.Group(), pb = new Batch(), spin = new T.Group(), sb = new Batch();
  sb.cyl(lava, 0, 0.02, 0, 0.088, 0.04, 'y', 36, 0.08).cyl(dark, 0, 0.055, 0, 0.055, 0.03, 'y', 30, 0.08); for (let i = 0; i < 6; i++) sb.box(dark, Math.cos(i * 1.047) * 0.06, 0.042, Math.sin(i * 1.047) * 0.06, 0.012, 0.006, 0.012); sb.build(spin);
  pb.cyl(dark, 0, 0.12, 0, 0.045, 0.12, 'y', 24, 0.052).box(dark, -0.13, 0.17, 0, 0.36, 0.075, 0.08, 0.034).cyl(violet, -0.05, 0.17, 0, 0.0415, 0.03, 'x', 24).cyl(dark, 0.02, 0.17, 0.1, 0.018, 0.16, 'z', 14).cyl(dark, -0.36, 0.17, 0, 0.007, 0.14, 'x', 8); pb.build(pol);
  pol.add(spin); scene.add(pol);

  // Water on the coated hood: beads that stand still, and drops that run down the slope and pick up the beads in their way
  const N = phone ? 340 : 680, RUN = phone ? 16 : 26, water = new T.Group(); water.position.copy(car.position); scene.add(water);
  const wet = new T.MeshStandardMaterial({ color: 0x3c4652, roughness: 0.02, metalness: 0, transparent: true, envMapIntensity: 2.6 });
  wet.onBeforeCompile = s => {
    // Clear in the middle, bright at the rim, with light gathered on the side away from the lamps
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float nv = saturate(dot(normal, normalize(vViewPosition))), rim = pow(1.-nv, 2.2);
vec3 sunV = normalize((viewMatrix*vec4(.35,1.,-.45,0.)).xyz); float caustic = smoothstep(.35,-.35,dot(normal,sunV)) * .8 + smoothstep(.55,.15,dot(normal,sunV)) * .22;
outgoingLight += vec3(.72,.82,.95)*(rim*.38+caustic*.5) + vec3(1.)*smoothstep(.985,.996,dot(reflect(-normalize(vViewPosition),normal),sunV))*2.;
diffuseColor.a = clamp(.1+rim*.75+caustic*.5+dot(outgoingLight,vec3(.2)), 0., .96);
#include <opaque_fragment>`);
  };
  const cap = new T.SphereGeometry(1, phone ? 12 : 16, phone ? 7 : 9, 0, 7, 0, Math.PI * 0.6), tear = new T.SphereGeometry(1, 24, 12, 0, 7, 0, Math.PI * 0.6), tp = tear.attributes.position;
  // A running drop is round in front (+x) and drawn out behind
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i); if (x < 0) { tp.setX(i, x * 1.7); tp.setZ(i, tp.getZ(i) * (1 + x * 0.36)); tp.setY(i, tp.getY(i) * (1 + x * 0.42)); } }
  tear.computeVertexNormals();
  const beads = new T.InstancedMesh(cap, wet, N), drops = new T.InstancedMesh(tear, wet, RUN); beads.frustumCulled = drops.frustumCulled = false; water.add(beads, drops);
  const o = new T.Object3D(), tilt = new T.Quaternion(), turn = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), nrm = new T.Vector3(), E = 0.02;
  const slope = (x, z) => [(hoodY(x + E, z) - hoodY(x - E, z)) / (2 * E), (hoodY(x, z + E) - hoodY(x, z - E)) / (2 * E)];
  // Only where the metal is smooth: not over the vents, the lamps or the edges
  const bend = (x, z, u, v) => Math.abs(hoodY(x + u, z + v) + hoodY(x - u, z - v) - 2 * hoodY(x, z));
  const flat = (x, z) => { const [a, b] = slope(x, z); if (!(x > 0.86 && x < 1.98 && Math.abs(z) < 0.74 && hoodY(x, z) > 0.55 && Math.abs(a) < 0.75 && Math.abs(b) < 0.7)) return false; for (const k of [0.02, 0.036, 0.054]) if (Math.max(bend(x, z, k, 0), bend(x, z, 0, k), bend(x, z, k * 0.7, k * 0.7), bend(x, z, k * 0.7, -k * 0.7)) > 0.0035 + k * 0.07) return false; return true; };
  const place = (mesh, i, x, z, r, long, dir) => {
    const [a, b] = slope(x, z); tilt.setFromUnitVectors(UP, nrm.set(-a, 1, -b).normalize()); turn.setFromAxisAngle(UP, dir);
    o.quaternion.multiplyQuaternions(tilt, turn); o.position.set(x, hoodY(x, z) + r * 0.2, z); o.scale.set(r * long, r * 0.72, r); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  };
  const spots = []; for (let t = 0; t < 40000 && spots.length < N; t++) { const x = 0.88 + rnd() * 1.1, z = (rnd() - 0.5) * 1.46, r = 0.0045 + Math.pow(rnd(), 2.6) * 0.0165; if (flat(x, z) && !spots.some(s => Math.hypot(s.x - x, s.z - z) < (s.r + r) * 1.08)) spots.push({ x, z, r, grow: 1, wait: 0 }); }
  const runs = Array.from({ length: RUN }, () => ({ wait: 0, on: false }));
  const begin = d => { for (let t = 0; t < 30; t++) { const x = 0.88 + rnd() * 0.45, z = (rnd() - 0.5) * 1.3; if (flat(x, z)) return Object.assign(d, { x, z, r: 0.011 + rnd() * 0.007, v: 0, dir: 0, size: 0, on: true, ph: rnd() * 9, end: false }); } };
  runs.forEach((d, i) => { begin(d); if (d.on) { const go = rnd() * 0.75; for (let k = 0; k < go; k += 0.02) if (flat(d.x + 0.02, d.z)) d.x += 0.02; d.size = 1; } });
  let wetAt = -1, clock = 0;
  const setBeads = (v, time) => {
    water.visible = v > 0.01; if (!water.visible) { wetAt = v; return; }
    const near = camera.position.distanceTo(car.position) < 4.5, dt = near ? Math.min(0.05, Math.max(0, time - clock)) : 0; clock = time;
    if (!dt && Math.abs(v - wetAt) < 0.004) return; wetAt = v;
    runs.forEach((d, i) => {
      if (!d.on) { d.wait -= dt; if (d.wait <= 0) begin(d); if (!d.on) { o.scale.setScalar(0); o.position.set(0, 0, 0); o.updateMatrix(); drops.setMatrixAt(i, o.matrix); return; } }
      // Drops hesitate, then slip: the speed follows the slope and a slow rhythm of its own
      const [a, b] = slope(d.x, d.z), beat = Math.max(0, Math.sin(time * 0.9 + d.ph) + 0.55), pull = (0.05 - a * 0.55) * beat * (d.r / 0.014);
      d.v += (pull - d.v) * Math.min(1, dt * 3.5);
      const side = T.MathUtils.clamp(-b * 0.6, -0.5, 0.5) + Math.sin(d.x * 21 + d.ph) * 0.16; d.dir += (side - d.dir) * Math.min(1, dt * 4);
      const nx = d.x + Math.cos(d.dir) * d.v * dt, nz = d.z + Math.sin(d.dir) * d.v * dt;
      if (!d.end && flat(nx, nz)) { d.x = nx; d.z = nz; } else d.end = true;
      d.size = d.end ? d.size - dt * 2.5 : Math.min(1, d.size + dt * 1.6);
      if (d.size <= 0) { d.on = false; d.size = 0; d.wait = rnd() * 1.6; }
      for (const s of spots) if (s.grow > 0.3 && Math.abs(s.x - d.x) < 0.04 && Math.hypot(s.x - d.x, s.z - d.z) < (d.r + s.r) * 0.9) { s.grow = 0; s.wait = 1.2 + rnd() * 3.5; d.r = Math.min(0.026, Math.cbrt(d.r ** 3 + s.r ** 3 * 0.5)); d.v += 0.03; }
      place(drops, i, d.x, d.z, d.r * d.size * v, 1 + Math.min(0.7, d.v * 3), -d.dir);
    });
    spots.forEach((s, i) => { if (s.grow < 1) { if (s.wait > 0) s.wait -= dt; else s.grow = Math.min(1, s.grow + dt * 0.45); } const size = s.r * s.grow * T.MathUtils.clamp(v * 1.6 - (i / N) * 0.6, 0, 1); if (size !== s.shown) { s.shown = size; place(beads, i, s.x, s.z, size, 1, 0); } });
    for (let i = spots.length; i < N; i++) { o.scale.setScalar(0); o.updateMatrix(); beads.setMatrixAt(i, o.matrix); }
    beads.instanceMatrix.needsUpdate = drops.instanceMatrix.needsUpdate = true;
  };

  // Every frame gets the blended state of the two nearest stations.
  const headOn = new T.Color(0xffffff).multiplyScalar(1.6), headOff = new T.Color(0x9aa0a8), ambient = scene.children.find(c => c.isHemisphereLight);
  const flare = new T.MeshBasicMaterial({ map: glow('rgba(255,246,230,.9)'), transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false });
  const flares = [-0.7, 0.7].map(z => plane(flare, 0.55, 0.5, CAR.x + 1.72, 0.68, CAR.z + z, 0, Math.PI / 2));
  function apply(s, time) {
    paint.uRear.value.set(s.dirtR, s.glossR); paint.uFront.value.set(s.dirtF, s.glossF); paint.uEdge.value = s.edge;
    paint.uLine.value = Math.min(1, Math.abs(s.glossF - s.glossR) * 2 + Math.abs(s.dirtF - s.dirtR) * 2);
    setBeads(s.beads, time);
    pol.visible = s.pol > 0.01; if (pol.visible) { const lx = 1.42 + Math.sin(time * 0.8) * 0.1, lz = -0.05 + Math.sin(time * 1.3) * 0.26; pol.position.set(CAR.x + lx, hoodY(lx, lz) + 0.004 + (1 - s.pol) * 1.4, CAR.z + lz); pol.rotation.set(0, 0.35 + Math.sin(time * 0.9) * 0.15, -0.33); spin.rotation.y = time * 22; }
    ribbon.visible = s.ribbon > 0.01; ribbon.position.y = (1 - s.ribbon) * 1.2; ribbon.scale.setScalar(1);
    M.head.color.copy(headOff).lerp(headOn, s.head); flares.forEach(f => { f.visible = s.head > 0.02 && camera.position.x > CAR.x + 2.5; f.lookAt(camera.position); }); flare.opacity = s.head * 0.55;
    cabin.intensity = s.cabin * 1.5; ambient.intensity = 1.9 * s.room; sun.intensity = 1.7 * s.room; scene.environmentIntensity = 0.55 + 0.5 * s.room;
  }
  renderer.compile(scene, camera); renderer.shadowMap.needsUpdate = true;
  return { renderer, scene, camera, apply, get dirty() { const c = changed; changed = false; return c; } };
}
