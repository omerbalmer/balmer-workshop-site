// A generic boxy off-roader, built in code (no downloaded model, no brand marks).
// Local axes: +x is the front of the car, +y is up, +z is the passenger side.
import * as T from './three.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// Collects geometry per material, so the whole car is drawn in a few calls.
export class Batch {
  constructor() { this.parts = new Map(); }
  add(mat, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Object3D().rotation.set(rx, ry, rz)).setPosition(x, y, z));
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat).push(g);
    return this;
  }
  box(mat, x, y, z, w, h, d, r = 0, rot = [0, 0, 0]) {
    const g = r ? new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d);
    return this.add(mat, g, x, y, z, ...rot);
  }
  cyl(mat, x, y, z, r, h, axis = 'y', seg = 24, r2 = r) {
    return this.add(mat, new T.CylinderGeometry(r, r2, h, seg), x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0);
  }
  build(parent, shadow = true) {
    for (const [mat, list] of this.parts) {
      const m = new T.Mesh(T.mergeGeometries(list), mat);
      m.castShadow = shadow && !mat.transparent && !mat.isMeshBasicMaterial;
      m.receiveShadow = shadow && !mat.isMeshBasicMaterial;
      parent.add(m);
    }
  }
}

// A six-sided solid from two quads (used for pillars and glass).
function hexa(a, b) {
  const p = [...a, ...b], f = [[0, 1, 2, 3], [7, 6, 5, 4], [4, 5, 1, 0], [5, 6, 2, 1], [6, 7, 3, 2], [7, 4, 0, 3]];
  const pos = [];
  for (const [i, j, k, l] of f) for (const n of [i, j, k, i, k, l]) pos.push(p[n].x, p[n].y, p[n].z);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
function quad(a, b, c, d) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, a, c, d].flatMap(p => [p.x, p.y, p.z]), 3));
  g.computeVertexNormals();
  return g;
}

export const WHEEL = { x: 0.36, y: 1.12, z: -0.42 };

// Paint whose finish is split along the car: ahead of uEdge one state, behind it another.
function makePaint() {
  const u = { uRear: { value: new T.Vector2(0, 1) }, uFront: { value: new T.Vector2(0, 1) }, uEdge: { value: 0 }, uLine: { value: 0 } };
  const m = new T.MeshPhysicalMaterial({ color: 0x7b808a, metalness: 0.72, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.25 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCar = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCar; uniform vec2 uRear, uFront; uniform float uEdge, uLine; vec2 fin;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
fin = mix(uRear, uFront, smoothstep(uEdge-.06, uEdge+.06, vCar.x + .12*sin(vCar.y*3.)+.05*sin(vCar.z*4.)));
float n = ns(vCar.xz*3.+vCar.y*4.)*.6 + ns(vCar.xy*9.+vCar.z*7.)*.4;
float dirt = fin.x*smoothstep(.15,.75,n+.35*fin.x);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.5+.045, 1.-fin.y);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.19,.14), dirt*.8);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.62,.24,fin.y), .95, dirt);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness*(1.-dirt);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = fin.y*(1.-dirt);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.,.36,.08)*uLine*.7*exp(-pow((vCar.x + .12*sin(vCar.y*3.)+.05*sin(vCar.z*4.)-uEdge)*26.,2.));`);
  };
  m.userData.u = u;
  return m;
}

export function buildCar() {
  const car = new T.Group();
  const std = (color, roughness = 0.6, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const M = {
    paint: makePaint(), black: std(0x1c1e22, 0.45, 0.1), gloss: std(0x101216, 0.1, 0.2), rubber: std(0x26272b, 0.9), rim: std(0x6b7079, 0.32, 0.8),
    metal: std(0xaeb3ba, 0.32, 0.95), lava: std(0xff4f16, 0.45, 0.1), dark: std(0x050506, 0.95), leather: std(0x9a5c30, 0.6), char: std(0x2a2b31, 0.8),
    carpet: std(0x111216, 1), wood: std(0x8b6440, 0.5), lining: std(0x9a968f, 0.95, 0, { side: T.DoubleSide }), white: std(0xe9e9ea, 0.3),
    glass: std(0x06080b, 0.04, 0, { transparent: true, opacity: 0.8, envMapIntensity: 1.5 }),
    shield: std(0x0b1016, 0.04, 0, { transparent: true, opacity: 0.45, envMapIntensity: 1.5 }),
    head: new T.MeshBasicMaterial({ color: 0xffffff }), tail: new T.MeshBasicMaterial({ color: 0xc01414 }), amber: new T.MeshBasicMaterial({ color: 0xff7a1a })
  };
  const b = new Batch();
  const WX = [1.62, -1.62], R = 0.47;

  // Side panels with wheel arches. The normals are bent a little so light rolls over them.
  const s = new T.Shape();
  s.moveTo(-2.42, 0.66); s.lineTo(-2.24, 0.5);
  s.absarc(WX[1], R, 0.58, Math.PI - 0.05, 0.05, true);
  s.lineTo(WX[0] - 0.58, 0.5);
  s.absarc(WX[0], R, 0.58, Math.PI - 0.05, 0.05, true);
  s.lineTo(2.3, 0.56); s.lineTo(2.4, 0.7); s.lineTo(2.4, 1.05); s.lineTo(2.31, 1.17); s.lineTo(0.92, 1.3); s.lineTo(-2.36, 1.3); s.lineTo(-2.44, 1.2);
  const side = new T.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 28 });
  for (const sgn of [1, -1]) {
    const g = side.clone(), P = g.attributes.position, N = g.attributes.normal, n = V();
    if (sgn < 0) { g.scale(1, 1, -1); for (let i = 0; i < P.count; i += 3) for (const at of [P, N]) { const t = [at.getX(i + 1), at.getY(i + 1), at.getZ(i + 1)]; at.setXYZ(i + 1, at.getX(i + 2), at.getY(i + 2), at.getZ(i + 2)); at.setXYZ(i + 2, ...t); } g.computeVertexNormals(); }
    for (let i = 0; i < P.count; i++) {
      n.fromBufferAttribute(N, i);
      if (Math.abs(n.z) > 0.9) { const y = P.getY(i); n.set(P.getX(i) * 0.05, y > 1.02 ? 0.25 + (y - 1.02) * 0.9 : (y - 0.95) * 0.55, Math.sign(n.z)).normalize(); N.setXYZ(i, n.x, n.y, n.z); }
    }
    b.add(M.paint, g, 0, 0, sgn * 0.94);
  }

  // Hood
  const hood = new T.PlaneGeometry(1.42, 1.86, 40, 44); hood.rotateX(-Math.PI / 2);
  const hp = hood.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i) / 1.42 + 0.5, z = Math.abs(hp.getZ(i)) / 0.93;
    const dome = 0.055 * (1 - T.MathUtils.smoothstep(z, 0.55, 0.72)) * T.MathUtils.smoothstep(x, -0.2, 0.25) * (1 - T.MathUtils.smoothstep(x, 0.8, 1.02));
    hp.setY(i, 1.312 - 0.135 * x + dome + 0.03 * (1 - z * z) - 0.05 * T.MathUtils.smoothstep(x, 0.93, 1));
  }
  hood.computeVertexNormals(); b.add(M.paint, hood, 1.62, 0, 0);
  b.box(M.dark, 0.93, 1.27, 0, 0.12, 0.06, 1.8);

  // Front
  b.box(M.dark, 1.85, 0.85, 0, 0.9, 0.55, 1.4).box(M.gloss, 2.33, 1.06, 0, 0.12, 0.17, 1.9, 0.03);
  for (let i = 0; i < 6; i++) b.box(M.head, 2.392, 1.065, -0.4 + i * 0.16, 0.012, 0.085, 0.135);
  for (const z of [-1, 1]) {
    b.box(M.head, 2.392, 1.065, z * 0.71, 0.012, 0.07, 0.34).box(M.amber, 2.36, 1.065, z * 0.932, 0.05, 0.1, 0.03);
    b.box(M.black, 2.4, 0.71, z * 0.86, 0.3, 0.3, 0.42, 0.06, [0, z * 0.18, 0]).box(M.head, 2.56, 0.74, z * 0.86, 0.012, 0.06, 0.13);
    b.box(M.lava, 2.57, 0.55, z * 0.5, 0.05, 0.09, 0.09, 0.02).box(M.metal, 2.52, 0.55, z * 0.5, 0.06, 0.15, 0.16, 0.02);
  }
  b.box(M.paint, 2.34, 0.93, 0, 0.14, 0.1, 1.86, 0.03).box(M.black, 2.42, 0.71, 0, 0.26, 0.3, 1.5, 0.05).box(M.metal, 2.46, 0.52, 0, 0.2, 0.05, 0.8, 0.02, [0, 0, -0.25]);
  for (let i = 0; i < 4; i++) b.box(M.dark, 2.553, 0.63 + i * 0.05, 0, 0.01, 0.025, 0.95);

  // Rear
  b.box(M.paint, -2.4, 0.98, 0, 0.1, 0.62, 1.88, 0.03).box(M.gloss, -2.455, 1.18, 0, 0.02, 0.14, 1.84, 0.01).box(M.black, -2.44, 0.6, 0, 0.26, 0.22, 2, 0.05);
  for (const z of [-1, 1]) b.box(M.tail, -2.468, 1.18, z * 0.72, 0.012, 0.075, 0.34);
  b.box(M.tail, -2.468, 1.18, 0, 0.012, 0.03, 1.08).box(M.dark, -1.85, 0.75, 0, 0.9, 0.5, 1.4);

  // Underbody, steps, flares, shut lines, handles, mirrors
  b.box(M.dark, 0, 0.47, 0, 4.4, 0.1, 1.5);
  const ring = new T.Shape(); ring.absarc(0, 0, 0.66, -0.02, Math.PI + 0.02, false); ring.absarc(0, 0, 0.575, Math.PI + 0.02, -0.02, true);
  const flare = new T.ExtrudeGeometry(ring, { depth: 0.07, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 28 });
  for (const z of [-1, 1]) {
    for (const x of WX) b.add(M.black, flare, x, R, z > 0 ? 1.0 : -1.07);
    b.box(M.black, 0, 0.44, z * 1.05, 2.05, 0.07, 0.2, 0.03).box(M.black, 0, 0.56, z * 1.05, 2.1, 0.12, 0.05, 0.02);
    for (const x of [0.86, -0.32, -1.02]) b.box(M.dark, x, x < -1 ? 1.17 : 0.94, z * 1.056, 0.012, x < -1 ? 0.26 : 0.68, 0.004);
    for (const x of [-0.14, -0.86]) b.box(M.gloss, x, 1.12, z * 1.065, 0.2, 0.035, 0.03, 0.012);
    b.box(M.black, 0.66, 1.38, z * 1.12, 0.1, 0.06, 0.16, 0.02).box(M.gloss, 0.67, 1.47, z * 1.2, 0.14, 0.2, 0.22, 0.05);
  }

  // Greenhouse: pillars, rails and glass
  const Yb = 1.3, Yt = 1.9, side3 = (x, top, z, inset = 0) => V(x, top ? Yt : Yb, z * ((top ? 0.8 : 0.99) - inset));
  const pil = [[0.77, 0.93, 0.1, 0.24], [-0.42, -0.28, -0.42, -0.28], [-1.4, -1.24, -1.36, -1.2], [-2.36, -2.0, -2.24, -1.92]];
  for (const z of [-1, 1]) {
    pil.forEach(([a0, a1, t0, t1], i) => {
      const q = d => [side3(a0, 0, z, d), side3(a1, 0, z, d), side3(t1, 1, z, d), side3(t0, 1, z, d)];
      let o = q(0), n = q(0.07); if (z < 0) [o, n] = [n, o];
      b.add(i === 1 ? M.gloss : M.paint, hexa(o, n));
    });
    for (const [x0, x1, t0, t1] of [[-0.28, 0.77, -0.28, 0.1], [-1.24, -0.42, -1.2, -0.42], [-2.0, -1.4, -1.92, -1.36]]) {
      const p = [side3(x0, 0, z, 0.02), side3(x1, 0, z, 0.02), side3(t1, 1, z, 0.02), side3(t0, 1, z, 0.02)];
      if (z < 0) p.reverse();
      b.add(M.glass, quad(...p));
    }
    b.box(M.paint, -1.0, 1.92, z * 0.775, 2.52, 0.09, 0.13, 0.04);
  }
  b.box(M.paint, 0.18, 1.925, 0, 0.2, 0.07, 1.6, 0.03).box(M.paint, -2.16, 1.925, 0, 0.24, 0.08, 1.6, 0.03);
  b.box(M.gloss, -0.99, 1.93, 0, 2.2, 0.04, 1.44, 0.015).box(M.lining, -1.0, 1.885, 0, 2.3, 0.02, 1.5);
  b.add(M.shield, quad(V(0.9, Yb, 0.92), V(0.9, Yb, -0.92), V(0.2, Yt, -0.74), V(0.2, Yt, 0.74)));
  b.add(M.glass, quad(V(-2.35, Yb, -0.92), V(-2.35, Yb, 0.92), V(-2.24, Yt, 0.74), V(-2.24, Yt, -0.74)));
  b.box(M.paint, -2.36, 1.3, 0, 0.1, 0.06, 1.86, 0.02);

  // Cabin
  b.box(M.carpet, -0.7, 0.56, 0, 3.2, 0.06, 1.8);
  b.box(M.char, 0.72, 1.14, 0, 0.42, 0.26, 1.82, 0.09).box(M.wood, 0.505, 1.13, 0, 0.02, 0.055, 1.7, 0.008).box(M.char, 0.7, 0.86, 0, 0.3, 0.4, 1.8, 0.08);
  b.box(M.metal, 0.5, 1.175, 0, 0.012, 0.01, 1.7);
  b.box(M.gloss, 0.47, 1.22, 0.02, 0.03, 0.24, 0.42, 0.012).box(M.gloss, 0.53, 1.27, WHEEL.z, 0.03, 0.11, 0.34, 0.012);
  b.box(M.char, -0.02, 0.72, 0, 1.0, 0.3, 0.26, 0.05).box(M.leather, -0.28, 0.89, 0, 0.42, 0.07, 0.25, 0.03).box(M.gloss, 0.2, 0.876, 0, 0.34, 0.02, 0.18, 0.008);
  for (const z of [-0.42, 0.42]) {
    b.box(M.leather, -0.34, 0.78, z, 0.54, 0.16, 0.5, 0.07).box(M.char, -0.34, 0.77, z - 0.24, 0.52, 0.2, 0.09, 0.04).box(M.char, -0.34, 0.77, z + 0.24, 0.52, 0.2, 0.09, 0.04);
    b.box(M.leather, -0.68, 1.12, z, 0.14, 0.64, 0.42, 0.06, [0, 0, 0.16]).box(M.char, -0.66, 1.1, z - 0.22, 0.17, 0.58, 0.1, 0.045, [0, 0, 0.16]).box(M.char, -0.66, 1.1, z + 0.22, 0.17, 0.58, 0.1, 0.045, [0, 0, 0.16]);
    b.box(M.leather, -0.76, 1.53, z, 0.1, 0.18, 0.27, 0.045, [0, 0, 0.1]);
    for (let i = 0; i < 4; i++) b.box(M.char, -0.17 - i * 0.12, 0.862, z, 0.006, 0.006, 0.36);
  }
  b.box(M.leather, -1.42, 0.8, 0, 0.5, 0.16, 1.5, 0.07).box(M.leather, -1.72, 1.12, 0, 0.14, 0.62, 1.5, 0.06, [0, 0, 0.14]);
  for (const z of [-1, 1]) {
    b.box(M.char, -0.55, 0.95, z * 0.915, 2.9, 0.7, 0.04).box(M.leather, -0.2, 1.08, z * 0.885, 1.3, 0.18, 0.03, 0.012).box(M.char, -0.2, 0.96, z * 0.86, 0.7, 0.06, 0.1, 0.025).box(M.metal, 0.18, 1.12, z * 0.866, 0.14, 0.02, 0.02, 0.008);
  }
  b.build(car);

  // Steering wheel, wrapped like the real cover: black grip, camel lower half, stripe on top
  const w = new T.Group(), wb = new Batch();
  const cover = std(0x0c0c0e, 0.96), camel = std(0xb8712f, 0.55), stitch = std(0x2b3f9a, 0.7), pad = std(0x17181c, 0.6);
  const RR = 0.185, r = 0.0185;
  const arc = (mat, a0, a1, t) => wb.add(mat, new T.TorusGeometry(RR, t, 16, 40, a1 - a0), 0, 0, 0, 0, 0, a0);
  arc(cover, 0.12, Math.PI - 0.12, r); arc(camel, Math.PI - 0.12, 2 * Math.PI + 0.12, r); arc(camel, Math.PI / 2 - 0.05, Math.PI / 2 + 0.05, r + 0.0008);
  for (const a of [0.12, Math.PI - 0.12]) arc(stitch, a - 0.008, a + 0.008, r + 0.0008);
  for (let i = 0; i < 92; i++) { const a = i / 92 * Math.PI * 2; wb.box(stitch, Math.cos(a) * (RR - r * 0.99), Math.sin(a) * (RR - r * 0.99), 0.003, 0.0028, 0.0075, 0.003, 0, [0.35, 0, a]); }
  wb.box(pad, 0, -0.005, 0.006, 0.155, 0.125, 0.05, 0.022).box(M.white, 0.115, 0.012, 0, 0.09, 0.045, 0.024, 0.01, [0, 0, 0.08]).box(M.white, -0.115, 0.012, 0, 0.09, 0.045, 0.024, 0.01, [0, 0, -0.08]).box(M.white, 0, -0.115, 0, 0.055, 0.11, 0.024, 0.01);
  for (const x of [-0.115, 0.115]) wb.cyl(pad, x, 0.012, 0.01, 0.011, 0.012, 'z');
  wb.cyl(M.char, 0, 0, -0.09, 0.035, 0.16, 'z');
  wb.build(w, false);
  w.position.set(WHEEL.x, WHEEL.y, WHEEL.z);
  w.rotation.set(0, -Math.PI / 2, 0); w.rotateX(-0.36);
  car.add(w);

  // Wheels
  const tyre = new T.LatheGeometry([[0.29, -0.15], [0.42, -0.155], [0.46, -0.13], [0.47, -0.08], [0.47, 0.08], [0.46, 0.13], [0.42, 0.155], [0.29, 0.15]].map(p => new T.Vector2(...p)), 40);
  const wh = new Batch();
  for (const x of WX) for (const z of [-1, 1]) {
    const cz = z * 0.9;
    wh.add(M.rubber, tyre, x, R, cz, Math.PI / 2);
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; for (const k of [-1, 1]) wh.box(M.rubber, x + Math.cos(a + k * 0.05) * 0.468, R + Math.sin(a + k * 0.05) * 0.468, cz + k * 0.085, 0.03, 0.055, 0.12, 0, [0, 0, a]); }
    wh.cyl(M.rim, x, R, cz, 0.295, 0.26, 'z', 40).cyl(M.dark, x, R, cz + z * 0.125, 0.262, 0.03, 'z', 40);
    wh.cyl(M.metal, x, R, cz + z * 0.139, 0.2, 0.004, 'z', 36);
    wh.box(M.lava, x + 0.13, R + 0.11, cz + z * 0.142, 0.1, 0.17, 0.02, 0.01, [0, 0, 0.7]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.26; wh.box(M.rim, x + Math.cos(a) * 0.155, R + Math.sin(a) * 0.155, cz + z * 0.155, 0.235, 0.062, 0.03, 0.012, [0, 0, a]); }
    wh.cyl(M.rim, x, R, cz + z * 0.16, 0.06, 0.04, 'z', 20).cyl(M.lava, x, R, cz + z * 0.182, 0.03, 0.006, 'z', 20);
    wh.add(M.rim, new T.TorusGeometry(0.278, 0.018, 10, 44), x, R, cz + z * 0.145);
  }
  wh.build(car);

  // Lit screens
  const scr = (wpx, hpx, draw) => { const c = document.createElement('canvas'); c.width = wpx; c.height = hpx; draw(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.MeshBasicMaterial({ map: t }); };
  const s1 = new T.Mesh(new T.PlaneGeometry(0.39, 0.21), scr(390, 210, c => {
    c.fillStyle = '#15141c'; c.fillRect(0, 0, 390, 210); c.strokeStyle = '#a45ee5'; c.lineWidth = 5; c.beginPath(); c.arc(105, 105, 58, 2.4, 6.6); c.stroke(); c.strokeStyle = '#ff5a1f'; c.beginPath(); c.arc(105, 105, 58, 2.4, 5.2); c.stroke();
    c.fillStyle = '#fff'; c.font = '700 38px Heebo,Arial'; c.textAlign = 'center'; c.fillText('100%', 105, 118); c.fillStyle = '#3a3846'; for (const y of [48, 98, 148]) c.fillRect(205, y, 150, 22); c.fillStyle = '#a45ee5'; c.fillRect(205, 48, 110, 22);
  }));
  s1.position.set(0.453, 1.22, 0.02); s1.rotation.y = -Math.PI / 2; car.add(s1);

  // Ribbon for the gift station
  const rb = new Batch(), ribbon = new T.Group(), silk = std(0x8f46d8, 0.35, 0.1, { side: T.DoubleSide });
  const strap = (pts, w) => { const pos = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, c] = [pts[i], pts[i + 1]]; const o = w; for (const p of [a, c, c.clone().add(o), a, c.clone().add(o), a.clone().add(o)]) pos.push(p.x, p.y, p.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  rb.add(silk, strap([V(-0.1, 0.62, 1.075), V(-0.1, 1.2, 1.075), V(-0.1, 1.31, 1.01), V(-0.1, 1.965, 0.83), V(-0.1, 1.975, 0), V(-0.1, 1.965, -0.83), V(-0.1, 1.31, -1.01), V(-0.1, 1.2, -1.075), V(-0.1, 0.62, -1.075)], V(-0.24, 0, 0)));
  rb.add(silk, strap([V(-2.5, 1.33, -0.12), V(-2.28, 1.965, -0.12), V(0.28, 1.975, -0.12), V(0.93, 1.36, -0.12), V(1.2, 1.395, -0.12), V(1.7, 1.345, -0.12), V(2.1, 1.303, -0.12), V(2.3, 1.22, -0.12), V(2.42, 1.14, -0.12), V(2.42, 0.98, -0.12)], V(0, 0, 0.24)));
  const loop = new T.TorusGeometry(0.2, 0.075, 10, 30); loop.scale(1, 0.62, 1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const g = loop.clone(); g.translate(0.21, 0, 0); g.rotateZ(0.5); g.rotateY(a); rb.add(silk, g, -0.22, 2.0, 0); }
  rb.add(silk, new T.SphereGeometry(0.1, 18, 12), -0.22, 2.12, 0);
  rb.build(ribbon, false); car.add(ribbon);

  return { car, M, ribbon, paint: M.paint.userData.u };
}
