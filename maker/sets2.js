// Style v2 sets and props (planes, stores, streets, diners, airports, farms, ocean, space). Used by videos2.js.
import { THREE, box, blob, cyl, mat, ease, clamp, lerp } from './engine.js';
import { person2, pose2, randomPerson, rng, ground, facade, street2, tree2, cloud2, signBoard, signTex } from './look2.js';
const { sin, cos, PI } = Math;

const ns = m => { m.castShadow = false; return m; };
const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...o });
function texPlane(w, h, draw, cw = 256, ch = 256) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; draw(c.getContext('2d'), cw, ch); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true })); return m; }
function repTex(draw, rx, ry, cw = 128) { const c = document.createElement('canvas'); c.width = c.height = cw; draw(c.getContext('2d'), cw); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; }
export function floorPlane(S, w, d, tex, x = 0, z = 0, y = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; }
export const checker = (a, b, n = 2) => (x, s) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? b : a; x.fillRect(i * s / n, j * s / n, s / n, s / n); } };
export const tiles = (a, line) => (x, s) => { x.fillStyle = a; x.fillRect(0, 0, s, s); x.strokeStyle = line; x.lineWidth = 3; x.strokeRect(0, 0, s, s); };
// seated extras: returns update(t)
function seatedUpd(list) { return (t, over) => list.forEach(([P, p]) => pose2(P, over ?? ('sit ' + p), t)); }

// ---------- vehicles ----------
export function car3(col, o = {}) {
  const g = new THREE.Group();
  g.add(box(1.8, 0.5, 3.9, col, 0, 0.55, 0)); // body
  g.add(box(1.82, 0.12, 3.92, new THREE.Color(col).offsetHSL(0, 0, -0.12).getHex(), 0, 0.33, 0));
  const glass = lam(0x9ab8d0, { transparent: true, opacity: 0.35 });
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.0), glass); cab.position.set(0, 1.08, -0.2); g.add(cab);
  g.add(box(1.62, 0.06, 2.02, col, 0, 1.38, -0.2)); // roof
  for (const [x, z] of [[-0.77, 0.78], [0.77, 0.78], [-0.77, -1.18], [0.77, -1.18]]) g.add(box(0.07, 0.56, 0.07, col, x, 1.08, z));
  for (const [x, z] of [[-0.9, 1.25], [0.9, 1.25], [-0.9, -1.25], [0.9, -1.25]]) { const w = cyl(0.33, 0.33, 0.22, 0x1c1c1c, 10, x, 0.33, z); w.rotation.z = PI / 2; g.add(w); }
  for (const x of [-0.6, 0.6]) { const h = box(0.36, 0.14, 0.04, 0xfff3c0, x, 0.65, 1.96); h.material = new THREE.MeshBasicMaterial({ color: 0xfff3c0 }); g.add(h); const tl = box(0.3, 0.12, 0.04, 0xc81e1e, x, 0.65, -1.96); g.add(tl); }
  if (o.sticker) { const s = signBoard(o.sticker, 0.8, 0.18, '#ffffff', '#c81e1e'); s.position.set(0.3, 0.72, -1.97); s.rotation.y = PI; g.add(s); }
  return g;
}
export function planeModel(col = 0xf2f2f2, stripe = 0x2f5a9a) {
  const g = new THREE.Group();
  const f = cyl(1.4, 1.4, 22, col, 12); f.rotation.x = PI / 2; g.add(f);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 8, 0, PI * 2, 0, PI / 2), lam(col)); nose.rotation.x = PI / 2; nose.position.z = 11; g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 12), lam(col)); tail.rotation.x = -PI / 2; tail.position.z = -13; g.add(tail);
  g.add(box(22, 0.25, 3.2, col, 0, -0.5, 1));
  g.add(box(0.25, 4, 2.6, stripe, 0, 2.6, -13.5));
  g.add(box(7, 0.2, 1.6, col, 0, 0.6, -13.8));
  for (const x of [-5.5, 5.5]) { const e = cyl(0.6, 0.6, 2.6, 0x9a9aa2, 10, x, -1.2, 2.4); e.rotation.x = PI / 2; g.add(e); }
  g.add(box(2.84, 0.3, 20, stripe, 0, -0.2, 0));
  for (let z = -9; z <= 9; z += 0.9) for (const s of [-1, 1]) g.add(box(0.05, 0.3, 0.25, 0x2a3a4a, s * 1.39, 0.4, z));
  return g;
}
export function helicopter(label = 'NEWS') {
  const g = new THREE.Group();
  const b = blob(1.1, 0x2f5a9a, 0, 0, 0, 1); b.scale.set(1, 0.9, 1.5); g.add(b);
  const gl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), lam(0x9ab8d0, { transparent: true, opacity: 0.6 })); gl.position.set(0, 0.2, 1.0); g.add(gl);
  g.add(box(0.3, 0.3, 3.4, 0x2f5a9a, 0, 0.2, -2.6)); g.add(box(0.1, 0.9, 0.5, 0x2f5a9a, 0, 0.6, -4.2));
  for (const x of [-0.6, 0.6]) g.add(box(0.08, 0.08, 2.4, 0x333333, x, -1.1, 0));
  const rotor = new THREE.Group(); rotor.position.y = 1.15; g.add(rotor); rotor.add(box(6, 0.05, 0.25, 0x222222)); rotor.add(box(0.25, 0.05, 6, 0x222222));
  const s = signBoard(label, 1.2, 0.4, '#ffffff', '#c81e1e'); s.position.set(1.12, 0, 0); s.rotation.y = PI / 2; g.add(s);
  g.userData.rotor = rotor; return g;
}

// ---------- animals & things ----------
export function cow(o = {}) {
  const g = new THREE.Group();
  g.add(box(1.6, 0.8, 0.8, 0xf4f2ee, 0, 1.0, 0));
  const r = rng(o.seed || 2); for (let i = 0; i < 5; i++) g.add(box(0.3 + r() * 0.2, 0.3, 0.82, 0x1e1e1e, -0.6 + r() * 1.2, 0.95 + r() * 0.2, 0));
  const h = new THREE.Group(); h.position.set(0.95, 1.3, 0); g.add(h); h.add(box(0.5, 0.45, 0.42, 0xf4f2ee)); h.add(box(0.2, 0.25, 0.36, 0xe8a0a0, 0.3, -0.08, 0));
  for (const z of [-0.12, 0.12]) h.add(box(0.03, 0.06, 0.05, 0x111111, 0.26, 0.1, z));
  for (const z of [-0.18, 0.18]) h.add(box(0.06, 0.16, 0.06, 0xe8e0c8, 0, 0.3, z));
  for (const [x, z] of [[-0.6, -0.28], [-0.6, 0.28], [0.6, -0.28], [0.6, 0.28]]) g.add(box(0.18, 0.62, 0.18, 0xf4f2ee, x, 0.31, z));
  if (o.sign) { const p = new THREE.Group(); p.position.set(0.2, 1.4, 0.45); g.add(p); p.add(box(0.05, 1.3, 0.05, 0x8a6a42, 0, 0.6, 0)); const s = signBoard(o.sign, 1.1, 0.6, '#f4efe2', '#c81e1e'); s.position.y = 1.35; p.add(s); g.userData.sign = p; }
  g.userData.head = h; return g;
}
export function whale(s = 1) {
  const g = new THREE.Group(); const C = 0x3a5a7a;
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), lam(C)); b.scale.set(1, 0.8, 2.2); g.add(b);
  const belly = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), lam(0xd8dde2)); belly.scale.set(0.9, 0.5, 2.0); belly.position.y = -0.55; g.add(belly);
  const t = new THREE.Group(); t.position.z = -4.2; g.add(t); t.add(box(3, 0.2, 1.2, C, 0, 0, -0.5));
  for (const x of [-0.9, 0.9]) g.add(box(0.1, 0.2, 0.25, 0x111111, x * 1.0, 0.3, 3.2));
  const mouth = box(1.6, 0.08, 0.1, 0x1a1a1a, 0, -0.3, 4.0); g.add(mouth);
  g.userData = { tail: t, mouth }; g.scale.setScalar(s); return g;
}
export function suitcase(col = 0x2f5a9a, o = {}) {
  const g = new THREE.Group(); g.add(box(0.75, 0.55, 0.3, col, 0, 0.275, 0)); g.add(box(0.3, 0.05, 0.05, 0x222222, 0, 0.58, 0)); g.add(box(0.77, 0.06, 0.32, new THREE.Color(col).offsetHSL(0, 0, -0.15).getHex(), 0, 0.3, 0));
  if (o.face) { for (const x of [-0.12, 0.12]) g.add(box(0.06, 0.09, 0.02, 0x111111, x, 0.38, 0.16)); g.add(box(0.16, 0.03, 0.02, 0x111111, 0, 0.22, 0.16)); }
  if (o.shades) { g.add(box(0.42, 0.08, 0.03, 0x111111, 0, 0.4, 0.17)); }
  if (o.tag) { const s = signBoard(o.tag, 0.3, 0.14, '#ffffff', '#222'); s.position.set(0.3, 0.12, 0.16); g.add(s); }
  return g;
}
export function astronaut() {
  const P = person2({ shirt: 0xf2f2f2, pants: 0xf2f2f2, shoe: 0xbdbdbd, skin: 0xf0c8a0, hair: 0x4a3a2a });
  const helm = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), lam(0xffffff, { transparent: true, opacity: 0.35 })); helm.position.y = 0.18; P.head.add(helm);
  P.torso.add(box(0.4, 0.5, 0.2, 0xdcdcdc, 0, 0.4, -0.22)); return P;
}
export function bottle(label = 'VOLCANO\nLARRY', s = 1) {
  const g = new THREE.Group(); g.add(cyl(0.12, 0.12, 0.42, 0xc81e1e, 10, 0, 0.21, 0)); g.add(cyl(0.05, 0.1, 0.12, 0xc81e1e, 10, 0, 0.48, 0)); g.add(cyl(0.055, 0.055, 0.08, 0xf2f2f2, 10, 0, 0.58, 0));
  const l = texPlane(0.2, 0.22, (x, w, h) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#c81e1e'; x.font = '900 44px Mont'; x.textAlign = 'center'; label.split('\n').forEach((t, i) => x.fillText(t, w / 2, 90 + i * 60)); x.fillStyle = '#6a3a1a'; x.beginPath(); x.moveTo(60, 245); x.lineTo(128, 165); x.lineTo(196, 245); x.fill(); x.fillStyle = '#ff6a1e'; x.fillRect(118, 160, 20, 30); }, 256, 256);
  l.position.set(0, 0.22, 0.122); g.add(l); g.scale.setScalar(s); return g;
}
export function cart2() { const g = new THREE.Group(); const C = 0xb8bcc4; g.add(box(0.6, 0.45, 0.9, C, 0, 0.75, 0)); g.add(box(0.56, 0.4, 0.86, 0x9aa0aa, 0, 0.78, 0)); for (const [x, z] of [[-0.25, 0.35], [0.25, 0.35], [-0.25, -0.35], [0.25, -0.35]]) { g.add(box(0.04, 0.5, 0.04, C, x, 0.3, z)); g.add(cyl(0.06, 0.06, 0.04, 0x222222, 8, x, 0.06, z)); } g.add(box(0.6, 0.04, 0.04, 0x2f5a9a, 0, 1.05, -0.5)); return g; }

// ---------- sets (each takes (Wd, c, o)) ----------
// Plane cabin: aisle along z at x = 0, front of the plane is -z, rows every 1.1 at z = k * 1.1. Seats face -z.
// Seat x: left -1.85 (window) -1.3 (middle) -0.75 (aisle); right 0.75 1.3 1.85. Seated people: y = -0.43, ry = PI.
export const SEATX = [-1.85, -1.3, -0.75, 0.75, 1.3, 1.85];
export function cabin(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0xdfe6ec); S.fog = new THREE.Fog(0xdfe6ec, 10, 26);
  floorPlane(S, 4.7, 34, repTex(checker('#4a5a7a', '#52648a', 4), 4, 30), 0, -2);
  floorPlane(S, 0.8, 34, repTex(tiles('#8a8a92', '#7a7a82'), 1, 30), 0, -2, 0.005);
  for (const s of [-1, 1]) {
    S.add(ns(box(0.2, 2.7, 34, 0xe8e6e0, s * 2.4, 1.35, -2)));
    S.add(ns(box(1.0, 0.5, 34, 0xf2f0ea, s * 1.85, 2.25, -2)));
    for (let k = -14; k <= 7; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.4), new THREE.MeshBasicMaterial({ color: o.night ? 0x10183a : 0xbfe0ff })); w.position.set(s * 2.29, 1.35, k * 1.1 - 0.3); w.rotation.y = -s * PI / 2; S.add(w); }
  }
  S.add(ns(box(4.8, 0.1, 34, 0xf4f2ee, 0, 2.6, -2)));
  const lbl = signBoard('34  A B C', 0.9, 0.22, '#2a3a5a', '#ffffff'); lbl.position.set(-1.34, 2.25, 0.0); lbl.rotation.y = PI / 2; S.add(lbl);
  if (o.night) { S.background = new THREE.Color(0x2a3048); S.fog = new THREE.Fog(0x2a3048, 8, 22); }
  for (let k = -14; k <= 7; k++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.12), new THREE.MeshBasicMaterial({ color: 0xfff8e8 })); l.rotation.x = PI / 2; l.position.set(0, 2.54, k * 1.1); S.add(l); }
  const seatC = o.seatColor ?? 0x2f4a8a; const r = rng(o.seed ?? 3); const seated = [];
  c.armrests = {};
  for (let k = -14; k <= 7; k++) for (const x of SEATX) {
    const z = k * 1.1; S.add(box(0.5, 0.12, 0.48, seatC, x, 0.46, z)); S.add(box(0.5, 0.85, 0.12, seatC, x, 0.9, z + 0.26)); S.add(box(0.5, 0.15, 0.13, 0xe8e6e0, x, 1.25, z + 0.26));
    for (const ax of [x - 0.275, x + 0.275]) { const a = box(0.06, 0.07, 0.42, 0x3a3a42, ax, 0.68, z + 0.02); S.add(a); c.armrests[`${k}:${ax.toFixed(3)}`] = a; }
    if ((o.empty || []).some(([kk, xx]) => kk === k && xx === x)) continue;
    if (k === 0 && (o.keep0 ?? true) && (x === -1.3 || x === -0.75)) continue;
    if (r() < (o.full ?? 0.85)) { const P = randomPerson(r); P.g.position.set(x, -0.43, z - 0.05); P.g.rotation.y = PI; S.add(P.g); seated.push([P, ['', 'talk', 'sleep', 'happy', ''][Math.floor(r() * 5)]]); P.off = r() * 5; }
  }
  c.seatedPeople = seated.map(s => s[0]); c.seated = seatedUpd(seated);
  c.arm0 = c.armrests[`0:${(-1.025).toFixed(3)}`];
}
export function skyPlane(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0x8ec0ea); S.fog = new THREE.Fog(0xb8d8f0, 60, 260);
  const r = rng(5); for (let i = 0; i < 40; i++) S.add(cloud2((r() - 0.5) * 200, -12 - r() * 6, (r() - 0.5) * 200 - 40, 3 + r() * 4));
  const P = planeModel(); S.add(P); c.plane = P;
}
// Grocery store: aisles along z, sample table at (0, 0, -1.2), Pam behind it at z -2.0 facing +z.
export function store(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0xf2efe8); S.fog = new THREE.Fog(0xf2efe8, 14, 40);
  floorPlane(S, 40, 60, repTex(tiles('#ecebe6', '#d6d4cc'), 30, 45), 0, -8);
  const r = rng(o.seed ?? 7); const PC = [0xd8321e, 0xe8b23a, 0x2f6fe0, 0x4f9a5a, 0xf08a1e, 0x8a5ac8, 0xf2f2f2, 0xe07a9a];
  for (const ax of [-6.5, -3.4, 3.4, 6.5]) {
    S.add(box(1.0, 2.4, 16, 0xdcdcdc, ax, 1.2, -9));
    for (let lvl = 0; lvl < 4; lvl++) for (let z = -16.5; z < -1.5; z += 0.32) for (const sx of [-1, 1]) { const h = 0.22 + r() * 0.18; S.add(box(0.26, h, 0.26, PC[Math.floor(r() * PC.length)], ax + sx * 0.4, 0.3 + lvl * 0.55 + h / 2, z)); }
  }
  S.add(ns(box(40, 0.2, 60, 0xfaf8f2, 0, 5, -8)));
  for (let z = -18; z < 6; z += 4) for (const x of [-5, 0, 5]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff })); l.rotation.x = PI / 2; l.position.set(x, 4.88, z); S.add(l); }
  const aisle = signBoard('DAIRY', 1.6, 0.5, '#2f5a9a', '#ffffff'); aisle.position.set(0, 3.6, -9); S.add(aisle);
  // sample table
  const T = new THREE.Group(); T.position.set(0, 0, -1.2); S.add(T); c.table = T;
  T.add(box(1.6, 0.06, 0.8, 0xf2f2f2, 0, 0.92, 0)); T.add(box(1.6, 0.86, 0.04, 0xc81e1e, 0, 0.46, 0.38));
  const sg = signBoard('FREE SAMPLES', 1.4, 0.3, '#c81e1e', '#ffffff'); sg.position.set(0, 0.55, 0.41); T.add(sg);
  c.tray = new THREE.Group(); c.tray.position.set(0, 0.96, 0.05); T.add(c.tray); c.tray.add(box(0.7, 0.03, 0.45, 0xb0b0b0));
  c.cubes = []; for (let i = 0; i < 24; i++) { const q = box(0.06, 0.06, 0.06, 0xf2c83a, -0.28 + (i % 6) * 0.11, 0.05, -0.15 + Math.floor(i / 6) * 0.1); c.tray.add(q); c.cubes.push(q); }
  const tent = signBoard('ONE PER CUSTOMER', 0.5, 0.16, '#ffffff', '#c81e1e'); tent.position.set(0.55, 1.05, 0.05); tent.rotation.x = -0.2; T.add(tent);
  if (o.tray2) { const t2 = c.tray.clone(); t2.position.x = 0.5; T.add(t2); }
  if (o.empty) c.cubes.forEach(q => q.visible = false);
}
// Diner: booth at (0, 0, 0) facing x; the hero sits at x -0.55 facing +x, table at x 0.
export function diner(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0xe8e0d0); S.fog = new THREE.Fog(0xe8e0d0, 12, 30);
  floorPlane(S, 30, 30, repTex(checker('#f2f2ee', '#2a2a2a', 2), 30, 30));
  S.add(box(30, 4, 0.2, 0x5ab0a8, 0, 2, -3)); S.add(box(30, 1.1, 0.22, 0xc81e1e, 0, 0.55, -2.98));
  S.add(box(0.2, 4, 30, 0xf2e6c8, 4.5, 2, 0));
  for (const z of [-2.6, 1.6]) { const b = new THREE.Group(); b.position.set(-0.55, 0, z); }
  // booth
  for (const [x, ry] of [[-0.75, 0], [0.75, PI]]) { S.add(box(0.6, 0.5, 1.6, 0xc81e1e, x, 0.25, -1.6)); S.add(box(0.2, 1.1, 1.6, 0xc81e1e, x + (x < 0 ? -0.3 : 0.3), 0.85, -1.6)); }
  S.add(box(0.9, 0.06, 1.2, 0xf2f2f2, 0, 0.78, -1.6)); S.add(cyl(0.06, 0.06, 0.75, 0x9a9aa2, 8, 0, 0.38, -1.6));
  // window with outside
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); win.position.set(0, 1.8, -2.88); S.add(win);
  // counter + stools
  S.add(box(0.8, 1.05, 8, 0xd8d0c0, 3.4, 0.52, 0)); S.add(box(0.9, 0.06, 8.1, 0xf2f2f2, 3.4, 1.07, 0));
  for (let z = -3; z <= 3; z += 1.2) { S.add(cyl(0.22, 0.22, 0.1, 0xc81e1e, 10, 2.6, 0.75, z)); S.add(cyl(0.04, 0.04, 0.7, 0x9a9aa2, 6, 2.6, 0.35, z)); }
  const menu = signBoard('DINER', 1.6, 0.5, '#c81e1e', '#ffffff'); menu.position.set(0, 3.4, -2.88); S.add(menu);
  // fire alarm
  const al = new THREE.Group(); al.position.set(1.6, 2.3, -2.88); S.add(al); al.add(box(0.25, 0.3, 0.06, 0xc81e1e)); const lt = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3a2a })); lt.position.set(0, 0.22, 0.03); al.add(lt); c.alarm = lt;
  const B = bottle(); B.position.set(0.15, 0.81, -1.4); S.add(B); c.bottle = B;
  for (const [x, z] of [[-0.2, -1.9], [0.2, -1.2]]) S.add(cyl(0.12, 0.12, 0.02, 0xffffff, 12, x, 0.82, z));
}
// Airport baggage claim: carousel loop around (0, 0, -2), flaps at x = -4.
export function baggage(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0xe6eaee); S.fog = new THREE.Fog(0xe6eaee, 14, 40);
  floorPlane(S, 40, 40, repTex(tiles('#d8dadc', '#c4c6c8'), 16, 16));
  S.add(box(40, 6, 0.2, 0xeaeaea, 0, 3, -8)); for (let x = -16; x <= 16; x += 2.4) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.6), new THREE.MeshBasicMaterial({ color: 0xbfd8ef })); w.position.set(x, 2.6, -7.88); S.add(w); }
  S.add(ns(box(40, 0.2, 40, 0xf4f4f4, 0, 6, 0)));
  const sg = signBoard('BAGGAGE CLAIM 4', 3.2, 0.5, '#1e2a4a', '#ffd21f'); sg.position.set(0, 4.4, -7.8); S.add(sg);
  const sg2 = signBoard('ARRIVALS  DENVER', 3.2, 0.45, '#1e2a4a', '#ffffff'); sg2.position.set(0, 3.8, -7.8); S.add(sg2);
  // carousel: stadium shape, straight sides 6 long along x, radius 1.4
  const L = 6, R = 1.4, cx = 0, cz = -2;
  S.add(box(L, 0.5, 2 * R - 0.9, 0x8a8e96, cx, 0.25, cz)); for (const s of [-1, 1]) S.add(cyl(R - 0.45, R - 0.45, 0.5, 0x8a8e96, 16, cx + s * L / 2, 0.25, cz));
  const per = 2 * L + 2 * PI * R; const path = d => { d = ((d % per) + per) % per; if (d < L) return [cx - L / 2 + d, cz + R, 0]; d -= L; if (d < PI * R) { const a = d / R; return [cx + L / 2 + sin(a) * R, cz + cos(a) * R, -a]; } d -= PI * R; if (d < L) return [cx + L / 2 - d, cz - R, -PI]; d -= L; const a = d / R; return [cx - L / 2 - sin(a) * R, cz - cos(a) * R, -PI - a]; };
  c.path = path; c.per = per;
  const plates = []; for (let i = 0; i < 48; i++) { const p = box(0.5, 0.08, 0.6, 0x3a3c42, 0, 0.42, 0); S.add(p); plates.push(p); }
  const r = rng(o.seed ?? 5); const bags = []; const BC = [0x2f5a9a, 0xc81e1e, 0x1e1e1e, 0x4f9a5a, 0xe8b23a, 0x8a5ac8, 0x6a4a2a];
  for (let i = 0; i < (o.bags ?? 9); i++) { const b = suitcase(BC[i % BC.length]); b.rotation.order = 'YXZ'; S.add(b); bags.push({ b, d0: i * per / (o.bags ?? 9) + r() }); }
  c.bags = bags;
  // flaps
  const fl = new THREE.Group(); fl.position.set(-L / 2 - R - 0.1, 0, cz); S.add(fl); fl.add(box(0.3, 2.2, 2.0, 0x9a9ea6, -0.4, 1.1, 0)); c.flaps = [];
  for (let i = 0; i < 7; i++) { const f = box(0.02, 0.9, 0.26, 0x2a2a2a, 0, 0.95, -0.8 + i * 0.27); fl.add(f); c.flaps.push(f); }
  c.belt = (t, sp = 0.9) => { plates.forEach((p, i) => { const [x, z, a] = path(i * per / 48 + t * sp); p.position.set(x, 0.42, z); p.rotation.y = a; }); bags.forEach(({ b, d0 }) => { const [x, z, a] = path(d0 + t * sp); b.position.set(x, 0.46, z); b.rotation.y = a; }); };
  c.ride = (obj, d0, t, sp = 0.9, y = 0.46) => { const [x, z, a] = path(d0 + t * sp); obj.position.set(x, y, z); obj.rotation.y = a + PI / 2; };
}
// Snowy place with aurora (for Iceland), mountains in the back
export function snowland(Wd, c, o) {
  const S = Wd.scene; S.background = auroraTex(); S.fog = new THREE.Fog(0x2a3a5a, 30, 120);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam(0xeef2f8)); g.rotation.x = -PI / 2; g.receiveShadow = true; S.add(g);
  const r = rng(9); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(6 + r() * 6, 8 + r() * 10, 5), lam(i % 2 ? 0xdfe8f2 : 0xc8d4e2)); m.position.set(-60 + i * 9, 4, -50 - r() * 20); S.add(m); }
  const bld = new THREE.Group(); bld.position.set(-5, 0, -10); S.add(bld); bld.add(box(8, 3, 4, 0xe8e2d8, 0, 1.5, 0)); const s = signBoard('ARRIVALS', 2.4, 0.5, '#1e2a4a', '#ffffff'); s.position.set(0, 2.5, 2.03); bld.add(s);
}
function auroraTex() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const x = cv.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#0a1430'); g.addColorStop(0.5, '#2a4a6a'); g.addColorStop(1, '#8aa0c0'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.globalAlpha = 0.5; for (let i = 0; i < 3; i++) { const a = x.createLinearGradient(0, 40 + i * 20, 0, 130 + i * 20); a.addColorStop(0, 'rgba(80,255,160,0)'); a.addColorStop(0.5, 'rgba(80,255,160,0.9)'); a.addColorStop(1, 'rgba(80,255,160,0)'); x.fillStyle = a; x.beginPath(); x.moveTo(0, 60 + i * 25); for (let k = 0; k <= 256; k += 16) x.lineTo(k, 60 + i * 25 + Math.sin(k / 30 + i) * 18); x.lineTo(256, 150 + i * 20); x.lineTo(0, 150 + i * 20); x.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// Farm field with a barn
export function farm(Wd, c, o) {
  const S = Wd.scene; const g = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam(0x7aa85a)); g.rotation.x = -PI / 2; g.receiveShadow = true; S.add(g);
  const barn = new THREE.Group(); barn.position.set(-6, 0, -12); S.add(barn); barn.add(box(7, 5, 6, 0xb03a2e, 0, 2.5, 0)); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.6, 4).rotateY(PI / 4), lam(0x5a3a2a)); roof.position.y = 6.3; roof.scale.set(1, 1, 0.85); barn.add(roof); barn.add(box(2.4, 3, 0.1, 0xf2f2f2, 0, 1.5, 3.02));
  for (let x = -20; x <= 20; x += 2) { S.add(box(0.12, 1.1, 0.12, 0x8a6a42, x, 0.55, -6)); } S.add(box(40, 0.1, 0.06, 0x8a6a42, 0, 0.9, -6)); S.add(box(40, 0.1, 0.06, 0x8a6a42, 0, 0.5, -6));
  const r = rng(3); for (let i = 0; i < 8; i++) S.add(tree2(-22 + i * 6, -20 - r() * 6, 1.6, r));
  for (const [x, y, z, s] of [[-14, 20, -60, 3], [10, 24, -70, 3.5]]) S.add(cloud2(x, y, z, s));
}
// Ocean surface with gentle waves
export function ocean(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0x9cc8e8);
  const geo = new THREE.PlaneGeometry(200, 200, 60, 60); geo.rotateX(-PI / 2); const sea = new THREE.Mesh(geo, lam(0x2f7ab8)); S.add(sea);
  const pos = geo.attributes.position; const base = Float32Array.from(pos.array);
  c.waves = t => { for (let i = 0; i < pos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; pos.array[i * 3 + 1] = sin(x * 0.3 + t * 1.5) * 0.25 + cos(z * 0.25 + t) * 0.25; } pos.needsUpdate = true; geo.computeVertexNormals(); };
  for (const [x, y, z, s] of [[-20, 18, -70, 4], [20, 22, -80, 5]]) S.add(cloud2(x, y, z, s));
}
// Living room: back wall at z = -3 (frames hang there), couch in front of it, floor boards
export function homeRoom(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0xe8dccb); S.fog = new THREE.Fog(0xe8dccb, 12, 30);
  floorPlane(S, 20, 20, repTex((x, s) => { x.fillStyle = '#b98a5e'; x.fillRect(0, 0, s, s); x.fillStyle = '#a87a50'; x.fillRect(0, s / 2 - 2, s, 4); x.fillRect(s / 2, 0, 3, s / 2); }, 10, 10));
  S.add(box(20, 5, 0.2, o.wall ?? 0x9ab8a0, 0, 2.5, -3)); S.add(box(0.2, 5, 20, 0xe8e0d0, -4.5, 2.5, 0));
  S.add(box(20, 0.25, 0.1, 0xf2f2f2, 0, 0.12, -2.88));
  const C = new THREE.Group(); C.position.set(0, 0, -2.2); S.add(C); const cc = 0x5a6a9a;
  C.add(box(2.6, 0.45, 0.9, cc, 0, 0.35, 0)); C.add(box(2.6, 0.8, 0.25, cc, 0, 0.75, -0.35)); for (const x of [-1.35, 1.35]) C.add(box(0.25, 0.6, 0.9, cc, x, 0.45, 0));
  S.add(box(1.2, 0.06, 0.6, 0x8a6a42, 0, 0.45, -0.6)); for (const [x, z] of [[-0.5, -0.8], [0.5, -0.8], [-0.5, -0.4], [0.5, -0.4]]) S.add(box(0.06, 0.42, 0.06, 0x8a6a42, x, 0.21, z));
  const lamp = new THREE.Group(); lamp.position.set(-2.2, 0, -2.3); S.add(lamp); lamp.add(cyl(0.03, 0.03, 1.6, 0x333333, 6, 0, 0.8, 0)); lamp.add(cyl(0.2, 0.35, 0.4, 0xf4e8c8, 10, 0, 1.75, 0));
  c.frame = (obj, x, y, label) => { const g = new THREE.Group(); g.position.set(x, y, -2.88); S.add(g); g.add(box(1.3, 0.9, 0.05, 0x6a4a2a, 0, 0, 0)); g.add(box(1.16, 0.76, 0.06, 0xf4efe2, 0, 0, 0.01)); if (obj) { obj.position.set(0, 0.05, 0.08); g.add(obj); } if (label) { const s = signBoard(label, 0.6, 0.12, '#6a4a2a', '#f4efe2'); s.position.set(0, -0.32, 0.05); g.add(s); } return g; };
}
export function diploma() { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshLambertMaterial({ map: signTex('DIPLOMA', '#fbf6e6', '#2a2a5a', 1024, 300, 'Anton') })); g.add(p); g.add(cyl(0.06, 0.06, 0.01, 0xc8a02a, 12, 0.3, -0.18, 0.01).rotateX(PI / 2)); return g; }
// Cockpit: pilot seat at (0, 0, 0) facing -z, windscreen ahead
export function cockpit(Wd, c, o) {
  const S = Wd.scene; S.background = new THREE.Color(0x8ec0ea);
  S.add(box(3, 0.1, 3, 0x2a2a30, 0, 0, -0.5)); S.add(box(3, 0.9, 0.8, 0x2a2a30, 0, 0.75, -1.4));
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshBasicMaterial({ color: [0x3a8aff, 0x2ecc71, 0xffaa2a][i % 3] })); s.rotation.x = -0.6; s.position.set(-0.9 + i * 0.36, 1.22, -1.15); S.add(s); }
  for (const s of [-1, 1]) S.add(box(0.1, 1.4, 0.1, 0x2a2a30, s * 1.0, 1.9, -1.8));
  S.add(ns(box(3, 0.15, 1.2, 0x2a2a30, 0, 2.6, -1.4)));
  const r = rng(6); for (let i = 0; i < 12; i++) S.add(cloud2((r() - 0.5) * 120, -6 - r() * 10, -30 - r() * 60, 3 + r() * 3));
  for (const s of [-1, 1]) { S.add(box(0.6, 0.12, 0.6, 0x3a3a42, s * 0.55, 0.5, 0.1)); S.add(box(0.6, 1.0, 0.12, 0x3a3a42, s * 0.55, 1.0, 0.4)); }
}

export function goat(o = {}) {
  const g = new THREE.Group(); const C = 0xe8e2d8;
  g.add(box(1.0, 0.55, 0.5, C, 0, 0.8, 0));
  const h = new THREE.Group(); h.position.set(0.6, 1.15, 0); g.add(h); h.add(box(0.4, 0.32, 0.3, C)); h.add(box(0.12, 0.2, 0.08, 0xbdb6aa, 0.18, -0.22, 0));
  for (const z of [-0.08, 0.08]) { h.add(box(0.03, 0.05, 0.04, 0x111111, 0.2, 0.05, z)); const hn = box(0.05, 0.25, 0.05, 0x8a7a6a, -0.05, 0.25, z); hn.rotation.z = 0.5; h.add(hn); }
  for (const [x, z] of [[-0.35, -0.18], [-0.35, 0.18], [0.35, -0.18], [0.35, 0.18]]) g.add(box(0.1, 0.55, 0.1, C, x, 0.28, z));
  if (o.sign) { const p = new THREE.Group(); p.position.set(0.1, 1.1, 0.3); g.add(p); p.add(box(0.04, 1.0, 0.04, 0x8a6a42, 0, 0.45, 0)); const s = signBoard(o.sign, 0.9, 0.45, '#f4efe2', '#c81e1e'); s.position.y = 1.0; p.add(s); }
  g.userData.head = h; return g;
}
