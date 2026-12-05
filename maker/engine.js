import * as THREE from 'three';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };

const _q = new URLSearchParams(location.search);
export const W = +(_q.get("w") || 720), H = +(_q.get("h") || 1280);
const mats = new Map();
export function mat(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!extra.unique && mats.has(key)) return mats.get(key);
  const { unique, ...rest } = extra;
  const m = new THREE.MeshLambertMaterial({ color, flatShading: true, ...rest });
  if (!extra.unique) mats.set(key, m);
  return m;
}
export function box(w, h, d, color, x = 0, y = 0, z = 0, extra) {
  const r = Math.min(0.07, Math.min(w, h, d) * 0.16);
  const geo = r > 0.004 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, extra && extra.isMaterial ? extra : mat(color, extra || {}));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function blob(r, color, x = 0, y = 0, z = 0, detail = 0) {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
export function cyl(rt, rb, h, color, seg = 8, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
export const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

// ---------- characters ----------
export function person(o = {}) {
  const g = new THREE.Group();
  const skin = o.skin ?? 0xf1c27d, shirt = o.shirt ?? 0x2f7de1, pants = o.pants ?? 0x26355e;
  const shoe = o.shoe ?? 0xf2f2f2, hair = o.hair ?? 0x5a3a22;
  const limb = (w, h, d, color, px, py, endColor, endH) => {
    const p = new THREE.Group(); p.position.set(px, py, 0);
    const m = box(w, h, d, color, 0, -h / 2, 0); p.add(m);
    if (endColor != null) { const e = box(w * 1.05, endH, d * 1.15, endColor, 0, -h - endH / 2 + 0.02, endColor === shoe ? 0.05 : 0); p.add(e); p.userData.end = e; }
    g.add(p); return p;
  };
  const lLeg = limb(0.27, 0.85, 0.3, pants, -0.16, 0.95, shoe, 0.12);
  const rLeg = limb(0.27, 0.85, 0.3, pants, 0.16, 0.95, shoe, 0.12);
  const torso = new THREE.Group(); torso.position.y = 0.95; g.add(torso);
  const torsoMesh = box(0.72, 0.85, 0.42, shirt, 0, 0.425, 0); torso.add(torsoMesh);
  torso.add(box(0.4, 0.07, 0.44, new THREE.Color(shirt).offsetHSL(0, 0, -0.1).getHex(), 0, 0.83, 0));
  if (!o.dress) { torso.add(box(0.75, 0.08, 0.45, 0x3a2a1a, 0, 0.05, 0)); torso.add(box(0.12, 0.08, 0.02, 0xd9b84a, 0, 0.05, 0.23)); }
  if (o.dress) { const sk = cyl(0.3, 0.55, 0.7, shirt, 6, 0, -0.25, 0); torso.add(sk); }
  const lArm = limb(0.2, 0.72, 0.22, shirt, -0.47, 1.76, skin, 0.18);
  const rArm = limb(0.2, 0.72, 0.22, shirt, 0.47, 1.76, skin, 0.18);
  const head = new THREE.Group(); head.position.y = 1.8; g.add(head);
  const headMesh = box(0.58, 0.58, 0.58, skin, 0, 0.3, 0); head.add(headMesh);
  const eyeL = box(0.08, 0.12, 0.03, 0x111111, -0.12, 0.36, 0.295);
  const eyeR = box(0.08, 0.12, 0.03, 0x111111, 0.12, 0.36, 0.295);
  const mouth = box(0.16, 0.05, 0.03, 0x3a1a12, 0, 0.17, 0.295);
  head.add(eyeL, eyeR, mouth);
  const skinDark = new THREE.Color(skin).offsetHSL(0, 0, -0.08).getHex();
  const nose = box(0.1, 0.09, 0.1, skinDark, 0, 0.255, 0.31); head.add(nose);
  head.add(box(0.07, 0.16, 0.12, skin, -0.315, 0.3, 0)); head.add(box(0.07, 0.16, 0.12, skin, 0.315, 0.3, 0));
  const browC = o.brow ?? (hair ?? 0x3a2414);
  const browL = box(0.14, 0.04, 0.03, browC, -0.12, 0.47, 0.296), browR = box(0.14, 0.04, 0.03, browC, 0.12, 0.47, 0.296);
  head.add(browL, browR);
  g.add(box(0.24, 0.12, 0.24, skin, 0, 1.78, 0));
  let hairMesh = null;
  if (hair != null) {
    hairMesh = box(0.62, 0.16, 0.62, hair, 0, 0.62, 0); head.add(hairMesh);
    if (o.bun) head.add(box(0.26, 0.22, 0.26, hair, 0, 0.76, -0.12));
    if (o.longHair) head.add(box(0.62, 0.45, 0.16, hair, 0, 0.38, -0.25));
  }
  if (o.cap != null) { head.add(box(0.64, 0.16, 0.64, o.cap, 0, 0.66, 0)); head.add(box(0.5, 0.05, 0.3, o.cap, 0, 0.6, 0.4)); }
  const s = o.scale ?? 1; g.scale.setScalar(s);
  const P = { g, head, headMesh, torso, torsoMesh, lArm, rArm, lLeg, rLeg, eyes: [eyeL, eyeR], mouth, hairMesh, nose, brows: [browL, browR] };
  const off = Math.random() * 3;
  g.userData.preIdle = () => { if (P._blinked) { eyeL.scale.y = eyeR.scale.y = P._restY; P._blinked = false; } };
  g.userData.idle = (t) => {
    torsoMesh.scale.y = 1 + 0.025 * Math.sin(t * 2.6 + off);
    if (((t + off) % 3.3) < 0.11 && !P.noBlink) { P._restY = eyeL.scale.y; eyeL.scale.y = eyeR.scale.y = 0.12 * P._restY; P._blinked = true; }
  };
  P.blink = (t, o2 = 0) => { const k = ((t + o2) % 2.7) < 0.12 ? 0.12 : 1; eyeL.scale.y = eyeR.scale.y = k; P.noBlink = true; };
  P.sit = () => { lLeg.rotation.x = rLeg.rotation.x = -Math.PI / 2; };
  P.recolor = (c) => g.traverse(m => { if (m.isMesh && m !== eyeL && m !== eyeR && m !== mouth) m.material = mat(c); });
  P.brow = (a) => { browL.rotation.z = -a; browR.rotation.z = a; browL.position.y = browR.position.y = 0.47 + Math.abs(a) * 0.05; };
  return P;
}

// ---------- props ----------
export function couch(color = 0x3d8b4f) {
  const g = new THREE.Group();
  g.add(box(2.4, 0.45, 1.0, color, 0, 0.35, 0));
  g.add(box(2.4, 0.9, 0.3, color, 0, 0.75, -0.42));
  g.add(box(0.3, 0.7, 1.0, color, -1.3, 0.45, 0));
  g.add(box(0.3, 0.7, 1.0, color, 1.3, 0.45, 0));
  g.add(box(1.1, 0.14, 0.85, new THREE.Color(color).offsetHSL(0, 0, 0.06).getHex(), -0.57, 0.64, 0.06));
  g.add(box(1.1, 0.14, 0.85, new THREE.Color(color).offsetHSL(0, 0, 0.06).getHex(), 0.57, 0.64, 0.06));
  return g;
}
export function keys() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 4, 8), mat(0xd9d9d9)); g.add(ring);
  const k1 = box(0.05, 0.22, 0.02, 0xf2c230, 0.02, -0.17, 0); k1.rotation.z = 0.3; g.add(k1);
  const k2 = box(0.05, 0.2, 0.02, 0xc0c0c0, -0.04, -0.16, 0.01); k2.rotation.z = -0.35; g.add(k2);
  g.add(box(0.14, 0.09, 0.04, 0x222222, 0.1, -0.12, 0.02));
  return g;
}
export function textTexture(drawFn, w = 512, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  tex.redraw = (...a) => { ctx.clearRect(0, 0, w, h); drawFn(ctx, w, h, ...a); tex.needsUpdate = true; };
  tex.redraw();
  return tex;
}
export function plane(w, h, tex, x = 0, y = 0, z = 0, transparent = true) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent, side: THREE.DoubleSide }));
  m.position.set(x, y, z); return m;
}
export function bubble(text, color = '#111') {
  // thought bubble sprite with big glyph
  const tex = textTexture((ctx, w, h) => {
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 10;
    const r = 60; ctx.beginPath(); ctx.roundRect(20, 20, w - 40, h - 140, r); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(w * 0.38, h - 85, 26, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(w * 0.3, h - 35, 14, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = color; ctx.font = '230px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, (h - 120) / 2 + 20);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex })); sp.scale.set(1, 1, 1); return sp;
}
export function cloud(color = 0xffffff, n = 7, seed = 1) {
  const g = new THREE.Group(); let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) g.add(blob(0.6 + rnd() * 0.6, color, (i - n / 2) * 0.7 + rnd() * 0.3, rnd() * 0.5, rnd() * 0.6 - 0.3));
  g.traverse(m => m.castShadow = false);
  return g;
}
export function tree(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.12, 0.16, 1, 0x7a4f2a, 6, 0, 0.5, 0));
  g.add(blob(0.75, 0x3f9e3f, 0, 1.45, 0));
  g.position.set(x, 0, z); g.scale.setScalar(s); return g;
}
export function bird(color = 0x3b6fd6) {
  const g = new THREE.Group();
  g.add(box(0.26, 0.22, 0.34, color, 0, 0.13, 0));
  g.add(box(0.2, 0.2, 0.2, color, 0, 0.3, 0.1));
  g.add(box(0.06, 0.05, 0.1, 0xf2a62c, 0, 0.3, 0.24));
  g.add(box(0.03, 0.04, 0.02, 0x111111, -0.07, 0.34, 0.2));
  g.add(box(0.03, 0.04, 0.02, 0x111111, 0.07, 0.34, 0.2));
  const wl = box(0.04, 0.15, 0.26, new THREE.Color(color).offsetHSL(0, 0, -0.1).getHex(), -0.15, 0.14, -0.02);
  const wr = wl.clone(); wr.position.x = 0.15; g.add(wl, wr);
  g.userData.wings = [wl, wr];
  return g;
}
export function lightning() {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xfff35c });
  const pts = [[0, 0], [0.5, -1.4], [-0.2, -2.6], [0.6, -4], [0, -5.2], [0.4, -6.6]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.22, len, 0.22), m);
    seg.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); seg.rotation.z = Math.atan2(x2 - x1, y1 - y2) * -1;
    g.add(seg);
  }
  return g;
}

// ---------- world ----------
export function newWorld(opts = {}) {
  const scene = new THREE.Scene();
  const skyC = new THREE.Color(opts.sky ?? 0xbfe3ff);
  scene.background = gradientTex(skyC);
  if (opts.fog !== false) scene.fog = new THREE.Fog(skyC.clone().lerp(new THREE.Color(0xffffff), 0.35), opts.fogNear ?? 30, opts.fogFar ?? 90);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a8a, opts.hemi ?? 2.2); scene.add(hemi);
  const sun = new THREE.DirectionalLight(opts.sunColor ?? 0xfff2dd, opts.sun ?? 2.4);
  sun.position.set(4, 9, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
  const sc = sun.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8; sc.near = 0.5; sc.far = 40;
  sun.shadow.bias = -0.002;
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(opts.fov ?? 45, W / H, 0.1, 200);
  return { scene, camera, hemi, sun };
}
export function room(scene, wall = 0xe8dcc6, floor = 0xb98a5e, w = 14, decor = true) {
  scene.add(box(w, 0.2, w, floor, 0, -0.1, 0));
  for (let x = -6; x <= 6; x += 0.7) scene.add(box(0.02, 0.01, w, new THREE.Color(floor).offsetHSL(0, 0, -0.05).getHex(), x, 0.003, 0));
  scene.add(box(w, 0.3, 0.06, 0xffffff, 0, 0.15, -2.88));
  if (decor) wallDecor(scene);
  scene.add(box(w, 8, 0.2, wall, 0, 4, -3));
  scene.add(box(0.2, 8, w, new THREE.Color(wall).offsetHSL(0, 0, -0.05).getHex(), -5, 4, 0));
}
export function outside(scene, grass = 0x5cc85c, junk = true) {
  scene.add(box(60, 0.2, 60, grass, 0, -0.1, 0));
  if (junk) { scene.add(fence()); scene.add(gnome(-2.8, -3.6, 0.4)); scene.add(mailbox(3.4, -3.0)); scene.add(sunSprite()); scene.add(balloon()); if (grass === 0x5cc85c) scene.add(flowers()); }
}
export function look(camera, p, t) { camera.position.set(...p); camera.lookAt(...t); }

function gradientTex(c) {
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.05, -0.12).getHexString());
  g.addColorStop(0.6, '#' + c.getHexString());
  g.addColorStop(1, '#' + c.clone().lerp(new THREE.Color(0xffffff), 0.45).getHexString());
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// ---------- random background junk ----------
function idleObj(o, fn) { o.userData.idle = fn; return o; }
export function sunSprite(x = -9, y = 15, z = -32, s = 9) {
  const tex = textTexture((ctx, w, h) => {
    ctx.translate(w / 2, h / 2); ctx.fillStyle = '#ffe14d';
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(-18, 120); ctx.lineTo(18, 120); ctx.lineTo(0, 235); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0, 105, 0, 7); ctx.fill(); ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(-20, -20, 60, 0, 7); ctx.fill();
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, fog: false })); sp.scale.set(s, s, 1); sp.position.set(x, y, z);
  return idleObj(sp, t => sp.material.rotation = t * 0.15);
}
export function gnome(x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry;
  g.add(cyl(0.18, 0.24, 0.4, 0x3b6fd6, 7, 0, 0.2, 0)); g.add(blob(0.15, 0xf1c27d, 0, 0.5, 0.02));
  g.add(cyl(0.16, 0.08, 0.22, 0xffffff, 6, 0, 0.38, 0.1));
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.45, 7), mat(0xd9342b)); hat.position.y = 0.78; hat.castShadow = true; g.add(hat);
  g.add(blob(0.05, 0xff8f8f, 0, 0.5, 0.15));
  return g;
}
export function fence(z = -9, from = -16, to = 16) {
  const g = new THREE.Group();
  for (let x = from; x <= to; x += 0.7) g.add(box(0.28, 1.4, 0.1, 0xd8b07a, x, 0.7, z));
  g.add(box(to - from, 0.12, 0.06, 0xc49a62, (from + to) / 2, 1.0, z - 0.08)); g.add(box(to - from, 0.12, 0.06, 0xc49a62, (from + to) / 2, 0.4, z - 0.08));
  return g;
}
export function mailbox(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z);
  g.add(box(0.1, 1.1, 0.1, 0x7a4f2a, 0, 0.55, 0)); g.add(box(0.36, 0.32, 0.6, 0x3b6fd6, 0, 1.2, 0));
  const flag = box(0.04, 0.3, 0.1, 0xd9342b, 0.2, 1.35, -0.1); g.add(flag);
  return idleObj(g, t => flag.rotation.z = Math.sin(t * 1.3) * 0.15);
}
export function flowers(n = 16, spread = 7, zc = -4, seed = 5) {
  const g = new THREE.Group(); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cs = [0xff6f91, 0xffd21f, 0xffffff, 0xb05be0];
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * spread * 2, z = zc + (r() - 0.5) * 4; g.add(box(0.04, 0.25, 0.04, 0x2e8b3e, x, 0.12, z)); g.add(box(0.14, 0.1, 0.14, cs[i % 4], x, 0.27, z)); }
  return g;
}
export function balloon(x = 7, y = 8, z = -18) {
  const g = new THREE.Group(); g.add(blob(0.6, 0xd9342b, 0, 0, 0, 1)); g.add(box(0.02, 1.4, 0.02, 0xffffff, 0, -1.2, 0));
  g.position.set(x, y, z); return idleObj(g, t => { g.position.y = y + t * 0.35; g.position.x = x + Math.sin(t * 0.8) * 0.4; });
}
export function fly(cx = 0.8, cy = 2.8, cz = 0.8, r = 0.5) {
  const g = new THREE.Group(); g.add(box(0.06, 0.05, 0.08, 0x111111));
  const w1 = box(0.08, 0.01, 0.05, 0xdde8ff, -0.05, 0.03, 0), w2 = box(0.08, 0.01, 0.05, 0xdde8ff, 0.05, 0.03, 0); g.add(w1, w2);
  return idleObj(g, t => { g.position.set(cx + Math.sin(t * 3.1) * r, cy + Math.sin(t * 5.3) * 0.2, cz + Math.cos(t * 2.3) * r); w1.rotation.z = Math.sin(t * 90) * 0.8; w2.rotation.z = -w1.rotation.z; });
}
function wallDecor(scene) {
  // clock
  const clock = new THREE.Group(); clock.position.set(1.3, 4.7, -2.86); scene.add(clock);
  const face = cyl(0.42, 0.42, 0.08, 0xffffff, 16); face.rotation.x = Math.PI / 2; clock.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 4, 16), mat(0x222222)); clock.add(rim);
  const hm = new THREE.Group(); hm.position.z = 0.06; clock.add(hm); hm.add(box(0.04, 0.32, 0.02, 0x111111, 0, 0.14, 0));
  const hh = new THREE.Group(); hh.position.z = 0.07; clock.add(hh); hh.add(box(0.05, 0.2, 0.02, 0x111111, 0, 0.09, 0));
  idleObj(clock, t => { hm.rotation.z = -t * 1.2; hh.rotation.z = -t * 0.1 - 1; });
  // fish painting on side wall
  const fishTex = textTexture((c, w, h) => {
    c.fillStyle = '#7fc8ff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f28c28';
    c.beginPath(); c.ellipse(w * 0.45, h / 2, 140, 80, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.7, h / 2); c.lineTo(w * 0.9, h * 0.3); c.lineTo(w * 0.9, h * 0.7); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.arc(w * 0.3, h * 0.45, 14, 0, 7); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(w * 0.18 - i * 6, h * 0.3 - i * 40, 10 + i * 3, 0, 7); c.fill(); }
  }, 512, 384);
  const frame = box(0.08, 1.2, 1.6, 0x6e4a2a, -4.88, 3.4, -0.6); scene.add(frame);
  const pic = plane(1.4, 1.0, fishTex, -4.83, 3.4, -0.6, false); pic.rotation.y = Math.PI / 2; scene.add(pic);
  // window
  scene.add(box(1.5, 1.3, 0.08, 0xffffff, -2.6, 4.4, -2.88));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ color: 0x9fd8ff })); win.position.set(-2.6, 4.4, -2.83); scene.add(win);
  scene.add(box(0.06, 1.1, 0.04, 0xffffff, -2.6, 4.4, -2.81)); scene.add(box(1.3, 0.06, 0.04, 0xffffff, -2.6, 4.4, -2.81));
  // plant
  scene.add(cyl(0.3, 0.22, 0.5, 0xc0603a, 8, -4.2, 0.25, -2.2));
  for (const [x, y, z] of [[-4.2, 0.8, -2.2], [-4.35, 1.1, -2.1], [-4.05, 1.0, -2.3]]) scene.add(blob(0.28, 0x3f9e3f, x, y, z));
  // rug + fly
  scene.add(box(4.2, 0.03, 3.0, 0x9c4a5a, 0.2, 0.015, 0.9)); scene.add(box(3.6, 0.035, 2.4, 0xc77b86, 0.2, 0.02, 0.9));
  scene.add(fly());
}
