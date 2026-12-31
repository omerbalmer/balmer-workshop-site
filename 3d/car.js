// The car: a real 3D model of a 911 GT3 RS, made light for the browser.
// "2018 Porsche 911 GT3 RS Weissach" by GT500Kicks!, CC BY 4.0, modified (web/export.py in the film sources makes porsche.json).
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

// Paint whose finish is split along the car: ahead of uEdge one state, behind it another.
const U = () => ({ uRear: { value: new T.Vector2(0, 1) }, uFront: { value: new T.Vector2(0, 1) }, uEdge: { value: 0 }, uLine: { value: 0 } });
function makePaint(u, weave, o) {
  const m = new T.MeshPhysicalMaterial({ metalness: 0.72, clearcoat: 1, clearcoatRoughness: 0.03, ...o });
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
WEAVE
float n = ns(vCar.xz*3.+vCar.y*4.)*.6 + ns(vCar.xy*9.+vCar.z*7.)*.4;
float dirt = fin.x*smoothstep(.15,.75,n+.35*fin.x);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.5+.045, 1.-fin.y);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.19,.14), dirt*.8);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.62,' + (weave ? '.26' : '.34') + ',fin.y), .95, dirt);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metalness*(1.-dirt);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = fin.y*(1.-dirt);')
      .replace('WEAVE', weave ? 'vec2 q = vCar.xz*vec2(170.,170.); float fade = 1.-smoothstep(.25,.9,max(fwidth(q.x),fwidth(q.y))); diffuseColor.rgb *= 1.+fade*.9*(step(.5,fract((floor(q.x)+floor(q.y))*.25))-.5);' : '')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.,.36,.08)*uLine*.7*exp(-pow((vCar.x + .12*sin(vCar.y*3.)+.05*sin(vCar.z*4.)-uEdge)*26.,2.));`);
  };
  m.customProgramCacheKey = () => 'paint' + weave;
  return m;
}


// The steering wheel, wrapped like the real cover: black on top, camel below, a camel stripe at twelve o'clock and blue stitches inside.
function makeCover(w) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uC: { value: V(...w.c) }, uN: { value: V(...w.n) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar, vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCar = position; vNo = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCar, vNo; uniform vec3 uC, uN;').replace('#include <color_fragment>', `#include <color_fragment>
vec3 p = vCar-uC, up = normalize(vec3(-uN.y, uN.x, 0.)); up *= sign(up.y); float s1 = dot(p,up), s2 = p.z, a = atan(s1,s2);
vec3 inward = -normalize(up*s1+vec3(0.,0.,s2)), no = normalize(vNo);
float top = step(.12,a)*step(a,3.02), stripe = step(abs(a-1.5708),.05), seam = step(.5,dot(no,inward))*(1.-smoothstep(.1,.16,abs(dot(no,uN)))), dash = step(.45,fract(a*22.+dot(no,uN)*1.6));
diffuseColor.rgb = mix(vec3(.36,.13,.028), vec3(.012,.012,.014), top*(1.-stripe));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06,.11,.5), seam*dash);
if (abs(a-.12)<.012 || abs(a-3.02)<.012) diffuseColor.rgb = vec3(.06,.11,.5);`);
  };
  return m;
}

export async function loadCar() {
  const base = new URL('.', import.meta.url).href, r = await fetch(base + 'porsche.json');
  if (!r.ok) throw new Error('car model: ' + r.status);
  const text = atob(await r.json()), bytes = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  const buf = bytes.buffer, n = new DataView(buf).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n;
  const car = new T.Group(), paint = U(), loader = new T.TextureLoader();
  const std = (color, roughness = 0.6, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const clear = (color, opacity, o = {}) => std(color, 0.03, 0, { transparent: true, opacity, depthWrite: false, envMapIntensity: 1.5, ...o });
  const black = std(0x0c0d0f, 0.4), rim = std(0x23252a, 0.34, 0.8), metal = std(0x9a9da2, 0.35, 0.9);
  const M = {
    paint: makePaint(paint, false, { color: 0xb2b6bb, metalness: 0.74, envMapIntensity: 1.3 }), carbon: makePaint(paint, true, { color: 0x15161a, metalness: 0.35, envMapIntensity: 1.2 }),
    glass: clear(0x07090c, 0.42, { side: T.DoubleSide }), cover: clear(0xffffff, 0.1), head: new T.MeshBasicMaterial({ color: 0xffffff }), lamp: std(0xc6cad0, 0.16, 0.95),
    dark: std(0x17181b, 0.5), black, black2: black, black3: black, tail: std(0x7a0709, 0.15, 0, { emissive: 0x5a0304 }), rim, lip: std(0x9da1a6, 0.3, 0.86), rubber: std(0x17181a, 0.88), caliper: std(0xd9a514, 0.35), disc: metal, nut: metal, hub: black,
    seat: std(0x26272c, 0.55), cabin: std(0x1d1e22, 0.78), trim: std(0x7a3fc4, 0.7), trim2: std(0x1b1c20, 0.6), wheel: makeCover(info.wheel)
  };
  for (const p of info.parts) {
    const g = new T.BufferGeometry(), I = p.wide ? Uint32Array : Uint16Array;
    // Positions come as whole numbers; the scale is applied here so that the paint can use metres
    const q = new Int16Array(buf, at + p.p, p.v * 4), pos = new Float32Array(p.v * 3); for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = q[i * 4 + k] * info.scale;
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const nq = new Int8Array(buf, at + p.n, p.v * 4), nor = new Int8Array(p.v * 3); for (let i = 0; i < p.v; i++) for (let k = 0; k < 3; k++) nor[i * 3 + k] = nq[i * 4 + k];
    g.setAttribute('normal', new T.BufferAttribute(nor, 3, true));
    if ('u' in p) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(buf, at + p.u, p.v * 2), 2));
    g.setIndex(new T.BufferAttribute(new I(buf, at + p.x, p.i), 1));
    let m = M[p.name];
    if (p.img) { const t = loader.load(base + p.img); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; m = std(0xffffff, 0.4, 0.1, { map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
    const o = new T.Mesh(g, m); o.castShadow = !m.transparent && !m.isMeshBasicMaterial; o.receiveShadow = o.castShadow; car.add(o);
  }

  // Height of the bodywork at a point of the hood, for the polisher and the water beads
  const h = info.hood, H = new Float32Array(buf, at + h.h, h.nx * h.nz);
  const hoodY = (x, z) => { const a = Math.min(h.nx - 1.01, Math.max(0, (x - h.x0) / h.d)), b = Math.min(h.nz - 1.01, Math.max(0, (z - h.z0) / h.d)), i = Math.floor(a), j = Math.floor(b), f = a - i, k = b - j, at = (i, j) => H[i * h.nz + j]; return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - k) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * k; };

  // Ribbon for the gift station, pulled tight over the outline of the car
  const rb = new Batch(), ribbon = new T.Group(), silk = std(0x8f46d8, 0.35, 0.1, { side: T.DoubleSide });
  const strap = (pts, w) => { const pos = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, c] = [pts[i], pts[i + 1]]; for (const p of [a, c, c.clone().add(w), a, c.clone().add(w), a.clone().add(w)]) pos.push(p.x, p.y, p.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  const up = 0.012, A = info.along, C = info.across;
  rb.add(silk, strap([V(A[0][0] - up, 0.45, -0.11), ...A.map(([x, y]) => V(x + (x < -2.2 ? -up : x > 2.2 ? up : 0), y + up, -0.11))], V(0, 0, 0.22)));
  rb.add(silk, strap([[C[0][0], 0.3], ...C, [C[C.length - 1][0], 0.3]].map(([z, y]) => V(-0.09, y + up, z + Math.sign(z) * up)), V(-0.22, 0, 0)));
  const loop = new T.TorusGeometry(0.17, 0.062, 10, 30); loop.scale(1, 0.62, 1);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, g = loop.clone(); g.translate(0.18, 0, 0); g.rotateZ(0.5); g.rotateY(a); rb.add(silk, g, -0.2, 1.33, 0); }
  rb.add(silk, new T.SphereGeometry(0.085, 18, 12), -0.2, 1.43, 0);
  rb.build(ribbon, false); car.add(ribbon);
  return { car, M, ribbon, paint, hoodY };
}
