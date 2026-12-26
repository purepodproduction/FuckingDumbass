// Style v2 videos (see look2.js and PIPELINE.md "Style v2"). Each video is an array of shots
// { at: <caption index where the shot starts>, build() } with `.look = 'v2'` set on the array.
import { THREE, box, blob, cyl, mat, ease, clamp, lerp } from './engine.js';
import { world2, look, move, person2, pose2, crowd, randomPerson, rng, ground, facade, street2, tree2, cloud2, signBoard, signTex, space, earth } from './look2.js';
const { sin, cos, PI } = Math;
export const videos2 = {};

// ---------- generic shot builder ----------
// o: { w: world opts, space: true, set(Wd, c, o), chars: { key: [maker, x, z, ry, y] }, ps: { key: pose }, cam: fn(Wd, lt, d, c) | [p, q],
//      anim(c, lt, d, Wd) -> fx, crowd: n }
export function shot(o) {
  return () => {
    const Wd = o.space ? space(o.w) : world2(o.w || {});
    const c = { W: Wd, ch: {} };
    if (o.set) o.set(Wd, c, o);
    for (const k in o.chars || {}) {
      const [mk, x = 0, z = 0, ry = 0, y = 0] = o.chars[k]; const P = mk(); P.g.position.set(x, y, z); P.g.rotation.y = ry; P.g.userData.y0 = y; Wd.scene.add(P.g); c[k] = P; c.ch[k] = P;
    }
    return {
      scene: Wd.scene, camera: Wd.camera, noShake: o.noShake,
      update(lt, d) {
        if (c.crowd) c.crowd(lt);
        for (const k in c.ch) pose2(c.ch[k], (o.ps && o.ps[k]) ?? '', lt);
        let fx = o.anim ? o.anim(c, lt, d, Wd) : null;
        if (typeof o.cam === 'function') o.cam(Wd, lt, d, c); else if (o.cam) look(Wd.camera, o.cam[0], o.cam[1]);
        if (c.crowd && c.crowd.people) clearView(Wd.camera, c);
        return fx || {};
      },
    };
  };
}
// hide crowd extras that would block the shot: too close to the camera, or between it and the subject
function clearView(cam, c) {
  const f = new THREE.Vector3(); cam.getWorldDirection(f); const cp = cam.position;
  const subj = c.Y || c.D || c.A || c.B; let dS = 6;
  if (subj) { const v = new THREE.Vector3(); subj.g.getWorldPosition(v); v.y += 1.6; dS = v.sub(cp).dot(f); }
  for (const P of c.crowd.people) {
    const v = P.g.position.clone(); v.y += 1.2; const rel = v.sub(cp); const along = rel.dot(f);
    const lat = rel.clone().addScaledVector(f, -along); lat.y *= 0.5;
    P.g.visible = !(rel.length() < 1.6 || (along > 0 && along < dS - 0.4 && lat.length() < 1.0 + along * 0.12));
  }
}
const headOf = P => { const v = new THREE.Vector3(); P.head.getWorldPosition(v); v.y += 0.18; return v; };
// camera on a character's face from a given offset (in front = +z of the character), slow push
export const faceCam = (k, dist = 1.4, dy = 0.02, side = 0, push = 0.25) => (Wd, lt, d, c) => {
  const P = c[k]; P.g.updateMatrixWorld(true); const h = headOf(P); const ry = P.g.rotation.y;
  const r = (dist - push * ease(clamp(lt / Math.max(d, 0.01)))) * 1.45;
  const fx = sin(ry), fz = cos(ry);
  look(Wd.camera, [h.x + fx * r + cos(ry) * side, h.y + dy, h.z + fz * r - sin(ry) * side], [h.x, h.y - 0.1 * r, h.z]);
};

// ---------- shared props ----------
function car2(col) { const g = new THREE.Group(); g.add(box(1.7, 0.55, 3.6, col, 0, 0.55, 0)); g.add(box(1.5, 0.5, 1.9, col, 0, 1.05, -0.2)); const gl = new THREE.MeshLambertMaterial({ color: 0x6a8aa8 }); g.add(box(1.52, 0.38, 1.6, 0, 0, 1.06, -0.2, gl)); for (const [x, z] of [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.2], [0.85, -1.2]]) { const w = cyl(0.3, 0.3, 0.2, 0x1e1e1e, 10, x, 0.3, z); w.rotation.z = PI / 2; g.add(w); } return g; }
function clockTex(h = 9, m = 0) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#2a2a2a'; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; x.fillStyle = '#2a2a2a'; x.fillRect(128 + sin(a) * 95 - 5, 128 - cos(a) * 95 - 5, 10, 10); } const hand = (a, l, w) => { x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + sin(a) * l, 128 - cos(a) * l); x.stroke(); }; hand((h % 12 + m / 60) / 12 * PI * 2, 55, 12); hand(m / 60 * PI * 2, 85, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function clockTower(x, z) { const g = new THREE.Group(); g.add(box(2.6, 14, 2.6, 0xc8b8a0, 0, 7, 0)); g.add(new THREE.Mesh(new THREE.ConeGeometry(2.1, 3, 4).rotateY(PI / 4), mat(0x6a4a3a))).position.y = 15.5; const f = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.MeshLambertMaterial({ map: clockTex(9, 0) })); f.position.set(0, 11.5, 1.32); g.add(f); g.position.set(x, 0, z); return g; }
function money() { const g = new THREE.Group(); g.add(box(0.22, 0.02, 0.12, 0x5a9a5a)); g.add(box(0.2, 0.021, 0.1, 0x8ac88a, 0, 0.002, 0)); return g; }
function tomato(s = 1) { const g = new THREE.Group(); const b = blob(0.12, 0xd8321e, 0, 0.11, 0, 1); b.scale.set(1.1, 0.9, 1.1); g.add(b); g.add(box(0.1, 0.03, 0.1, 0x3a8a2a, 0, 0.21, 0)); g.add(box(0.02, 0.05, 0.02, 0x3a8a2a, 0, 0.24, 0)); g.scale.setScalar(s); return g; }
function jar() { const g = new THREE.Group(); const j = cyl(0.11, 0.11, 0.24, 0xe8a21e, 8, 0, 0.12, 0); j.material = new THREE.MeshLambertMaterial({ color: 0xe8a21e, flatShading: true, transparent: true, opacity: 0.92 }); g.add(j); g.add(cyl(0.115, 0.115, 0.05, 0xf2f2e8, 8, 0, 0.26, 0)); return g; }
function stripe(a, b, n) { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 256 / n, 0, 256 / n, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const AWN = ['#c83a32', '#2e7a4a', '#2f5a9a', '#d89a2a', '#7a4a9a', '#e07a3a'];
const PROD = [0xd8321e, 0x6aaa3a, 0xf08a1e, 0xe8d03a, 0x7a3a8a, 0xb8d870];
function stall(i, o = {}) {
  const g = new THREE.Group();
  g.add(box(2.4, 0.08, 1.1, 0x9a6a42, 0, 0.92, 0));
  g.add(box(2.3, 0.86, 0.04, 0xe8e0cc, 0, 0.46, 0.53));
  for (const sx of [-1.15, 1.15]) for (const sz of [-0.5, 0.5]) g.add(cyl(0.035, 0.035, 2.4, 0xe8e8e8, 5, sx, 1.2, sz));
  const aw = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.06, 1.6), new THREE.MeshLambertMaterial({ map: stripe(AWN[i % AWN.length], '#f4ead8', 10) }));
  aw.position.set(0, 2.45, 0.1); aw.rotation.x = 0.12; aw.castShadow = true; g.add(aw);
  if (o.honey) { for (let k = 0; k < 15; k++) { const J = jar(); J.position.set(-0.95 + (k % 5) * 0.47, 0.96 + Math.floor(k / 5) * 0.27, -0.25 + Math.floor(k / 5) * 0.12); g.add(J); } const s = signBoard('HONEY', 1.2, 0.3, '#d89a2a', '#3a2410'); s.position.set(0, 2.1, 0.62); g.add(s); }
  else if (o.one) { const T = tomato(1.3); T.position.set(0, 0.96, 0.05); g.add(T); g.userData.T = T; const s = signBoard('$11', 0.5, 0.32, '#f4efe2', '#b02a1e'); s.position.set(0.45, 1.13, 0.1); s.rotation.x = -0.2; g.add(s); const b = signBoard("DALE'S", 1.2, 0.3, '#2e5a3a', '#f4ead0'); b.position.set(0, 2.1, 0.62); g.add(b); }
  else { const r = rng(i + 3); for (let k = 0; k < 4; k++) { const cr = box(0.5, 0.22, 0.42, 0x9a7a52, -0.8 + k * 0.54, 1.07, -0.1); g.add(cr); const col = PROD[Math.floor(r() * PROD.length)]; for (let q = 0; q < 5; q++) g.add(blob(0.075, col, -0.95 + k * 0.54 + (q % 3) * 0.13, 1.23, -0.18 + Math.floor(q / 3) * 0.14, 0)); } }
  return g;
}
const DALE = () => person2({ skin: 0xe0ac7e, shirt: 0x8aa0b8, pants: 0x4a3a2a, hair: 0x9a9a9a, bald: true, stache: 0xb0b0b0, apron: 0x2e5a3a, shoe: 0x3a2a1a, brow: 0x9a9a9a });
const YOU = () => person2({ skin: 0xf0c8a0, shirt: 0xe8a32a, pants: 0x2a3550, hair: 0x6a3a1e, shoe: 0xf2f2f2 });
const YOUc = (c, k = 'Y') => c[k];

// ---------- market set ----------
// o.wreck: stalls knocked over; o.blow: things fly away over the shot; o.n: crowd size
function market(Wd, c, o) {
  const S = Wd.scene;
  ground(S, 140, '#cfc8bb', '#bdb5a6', 40);
  street2(S, { z: -12, seed: 7, road: false, names: ['BAKERY', 'FLOWERS', 'CAFE', 'BOOKS', 'DELI', 'HARDWARE', 'PIZZA', 'SHOES'] });
  S.add(clockTower(-7.5, -17));
  for (const [x, y, z, s] of [[-14, 20, -60, 3], [10, 24, -70, 3.5], [30, 18, -60, 2.5]]) S.add(cloud2(x, y, z, s));
  // bunting
  const bt = rng(5); for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 3), mat([0xc83a32, 0xe8c83a, 0x2f5a9a, 0x2e7a4a][i % 4])); f.rotation.x = PI; f.position.set(-12 + i * 0.6, 3.6 - sin(i / 39 * PI * 3) ** 2 * 0.3, -4.4); S.add(f); }
  c.stalls = []; c.blowable = [];
  const row = (z, ry, xs, start) => xs.forEach((x, i) => { const special = o.special !== false && z === -3 ? (x === 0 ? { one: true } : x === 3.2 ? { honey: true } : {}) : {}; const st = stall(start + i, special); st.position.set(x, 0, z); st.rotation.y = ry; S.add(st); c.stalls.push(st); if (special.one) c.dale = st; if (special.honey) c.honey = st; });
  row(-3, 0, [-9.6, -6.4, -3.2, 0, 3.2, 6.4, 9.6], 0);
  row(5.5, PI, [-8, -4.8, -1.6, 1.6, 4.8, 8], 2);
  if (o.wreck) { const r = rng(11); c.stalls.forEach((st, i) => { if (st === c.dale) return; st.rotation.z = (r() - 0.5) * 1.6; st.rotation.x = (r() - 0.5) * 0.5; st.position.y = -0.3; }); const r2 = rng(13); for (let i = 0; i < 70; i++) S.add(blob(0.075, PROD[i % PROD.length], (r2() - 0.5) * 20, 0.07, -3 + (r2() - 0.2) * 8, 0)); for (let i = 0; i < 12; i++) { const J = jar(); J.position.set(2.2 + (r2() - 0.5) * 3, 0, -1.5 + r2() * 2); J.rotation.z = PI / 2; S.add(J); } }
  if (o.n !== 0) c.crowd = crowd(S, o.n ?? 26, [-12, 12, o.crowdZ0 ?? -1.2, o.crowdZ1 ?? 3.6], o.seed ?? 21, { walkers: o.walkers ?? 0.55, react: o.react });
  if (o.blow) {
    const r = rng(17); const items = [...c.stalls];
    S.traverse(m => { if (m.isGroup && m.userData && m.parent === S && !c.stalls.includes(m) && m.children.length > 5 && m.position.y < 0.5 && m.position.z > -6) items.push(m); });
    c.blowData = items.map(m => ({ m, p: m.position.clone(), v: new THREE.Vector3((m.position.x - (o.blowFrom?.[0] ?? 0)) * 0.25 + (r() - 0.5) * 2, 3 + r() * 4, -2 - r() * 4), s: (r() - 0.5) * 6, delay: Math.abs(m.position.x - (o.blowFrom?.[0] ?? 0)) * 0.05 }));
    c.blowT = lt => c.blowData.forEach(b => { const t = Math.max(0, lt + (o.blowT0 ?? 0) - b.delay); b.m.position.set(b.p.x + b.v.x * t, b.p.y + b.v.y * t - 2 * t * t * 0.4 + t * t * 1.2, b.p.z + b.v.z * t); b.m.rotation.z = b.s * t * 0.3; b.m.rotation.x = b.s * t * 0.2; });
  }
}
// sneeze blast particles from a head
function blast(S, n = 90, dir = 1) { const r = rng(31); const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06 + r() * 0.12, 0), new THREE.MeshLambertMaterial({ color: 0xf4f4f0, emissive: 0x777777, transparent: true, opacity: 0.95, flatShading: true })); S.add(m); ps.push({ m, v: new THREE.Vector3((r() - 0.5) * 3.2, (r() - 0.3) * 1.6, dir * (1.2 + r() * 2.2)), }); } return (o, lt) => ps.forEach(p => { const k = lt; p.m.position.set(o.x + p.v.x * k * 2, o.y + p.v.y * k * 2, o.z + p.v.z * k * 2); p.m.scale.setScalar(1 + k * 1.2); p.m.material.opacity = Math.max(0, 0.95 - k * 1.3); }); }
function steam(S) { const ps = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x888888, transparent: true, flatShading: true })); S.add(m); ps.push({ m, side: i % 2 ? 1 : -1, ph: i / 16 }); } return (P, lt) => { const h = headOf(P); ps.forEach(p => { const k = (lt * 2.2 + p.ph) % 1; p.m.position.set(h.x + p.side * (0.22 + k * 0.5), h.y + 0.05 + k * 0.35, h.z); p.m.scale.setScalar(0.6 + k * 2.4); p.m.material.opacity = 1 - k; }); }; }

// ---------- town (from above) ----------
function town(Wd, c, o) {
  const S = Wd.scene; const r = rng(o.seed ?? 41);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshLambertMaterial({ color: 0x7aa85a })); g.rotation.x = -PI / 2; g.receiveShadow = true; S.add(g);
  const roadM = new THREE.MeshLambertMaterial({ color: 0x5a5a60 });
  for (let k = -200; k <= 200; k += 24) { const a = new THREE.Mesh(new THREE.PlaneGeometry(400, 4), roadM); a.rotation.x = -PI / 2; a.position.set(0, 0.02, k); S.add(a); const b = new THREE.Mesh(new THREE.PlaneGeometry(4, 400), roadM); b.rotation.x = -PI / 2; b.position.set(k, 0.02, 0); S.add(b); }
  const cols = [0xc86a50, 0xe0c8a0, 0xb8c8d0, 0xd89a70, 0xe8e0d0, 0x9ab0a0, 0xc8a8b8, 0xa8a8b0];
  for (let bx = -192; bx <= 192; bx += 24) for (let bz = -192; bz <= 192; bz += 24) {
    const cx = bx + 12, cz = bz + 12;
    if (Math.abs(cx) < 13 && Math.abs(cz) < 13) continue; // the parking lot block
    for (let q = 0; q < 4; q++) { const w = 6 + r() * 4, d = 6 + r() * 4, h = 3 + r() * (Math.hypot(cx, cz) < 60 ? 14 : 6); const m = box(w, h, d, cols[Math.floor(r() * cols.length)], cx + (q % 2 ? 5 : -5), h / 2, cz + (q < 2 ? -5 : 5)); m.castShadow = Math.hypot(cx, cz) < 80; S.add(m); }
    if (r() < 0.5) S.add(tree2(cx, cz, 1.6, r));
  }
  // parking lot at the centre
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), new THREE.MeshLambertMaterial({ color: 0x4a4a50 })); lot.rotation.x = -PI / 2; lot.position.set(0, 0.03, 0); S.add(lot);
  for (let i = -4; i <= 4; i++) for (const z of [-6, 6]) { S.add(box(0.1, 0.02, 4, 0xf2f2f2, i * 2.4, 0.04, z)); if (r() < 0.8) { const C = car2([0xc83a32, 0x2f5a9a, 0xe8e8e8, 0x2a2a2a, 0xd89a2a, 0x4a8a5a][Math.floor(r() * 6)]); C.position.set(i * 2.4 + 1.2, 0, z); S.add(C); } }
  for (const [x, y, z, s] of [[-30, 60, -80, 6], [40, 70, -120, 8], [-60, 55, -40, 5]]) S.add(cloud2(x, y, z, s));
}

// ---------- satellite ----------
function satellite() {
  const g = new THREE.Group();
  g.add(box(1.2, 1.4, 1.2, 0xd8b04a, 0, 0, 0));
  const pm = new THREE.MeshLambertMaterial({ color: 0x2a4a8a, flatShading: true });
  for (const s of [-1, 1]) { g.add(box(0.5, 0.08, 0.08, 0xaaaaaa, s * 0.85, 0, 0)); const p = box(2.4, 0.04, 1.1, 0, s * 2.3, 0, 0, pm); g.add(p); for (let i = 0; i < 4; i++) g.add(box(0.03, 0.05, 1.1, 0x8a9ab8, s * (1.3 + i * 0.66), 0, 0)); }
  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.3, 12, 1, true), new THREE.MeshLambertMaterial({ color: 0xeeeeee, side: THREE.DoubleSide })); dish.position.set(0, 0.95, 0); dish.rotation.x = PI; g.add(dish);
  for (const x of [-0.2, 0.2]) g.add(box(0.12, 0.18, 0.03, 0x161210, x, 0.2, 0.61));
  g.add(box(0.3, 0.05, 0.03, 0x161210, 0, -0.15, 0.61));
  const arm = new THREE.Group(); arm.position.set(0.6, -0.3, 0.3); g.add(arm); arm.add(box(0.08, 0.8, 0.08, 0xaaaaaa, 0, 0.4, 0)); arm.add(box(0.2, 0.2, 0.08, 0xaaaaaa, 0, 0.85, 0));
  g.userData.arm = arm; return g;
}

// =============================== SNEEZE / DALE (style v2 test) ===============================
const mk = (o) => shot(o);
const M = (extra = {}) => ({ set: market, ...extra });
const youFace = (dist, dy, side, push) => faceCam('Y', dist, dy, side, push);
const sn = [];
// 0 "You're at the" - high establishing push-in
sn.push([0, mk(M({ cam: move([0, 14, 22], [0, 9, 15], [0, 0, -3]) }))]);
// 1 "farmers market." - street level, you walk toward camera through the crowd
sn.push([1, mk(M({ chars: { Y: [YOU, -1, 2.2, 0] }, ps: { Y: 'walk' }, anim: (c, lt) => { c.Y.g.position.z = 2.2 + lt * 0.9; }, cam: (Wd, lt) => look(Wd.camera, [-1.3, 2.2, 8.5], [-1, 1.3, 1.5]) }))]);
// 2 "Saturday." - tracking side shot
sn.push([2, mk(M({ chars: { Y: [YOU, -4, 1.0, PI / 2] }, ps: { Y: 'walk happy' }, anim: (c, lt) => { c.Y.g.position.x = -4 + lt * 1.1; }, cam: (Wd, lt, d, c) => { const x = c.Y.g.position.x; look(Wd.camera, [x + 0.2, 1.7, 4.4], [x + 0.6, 1.2, 1]); } }))]);
// 3 "Nine a.m." - looking up at the clock tower
sn.push([3, mk(M({ n: 10, cam: move([-7.2, 7.5, -10.5], [-7.4, 8.5, -11.5], [-7.5, 11.2, -15.7]) }))]);
// 4 "A man named Dale" - Dale behind his stand
sn.push([4, mk(M({ chars: { D: [DALE, 0, -3.9, 0] }, ps: { D: 'smug' }, cam: move([0.55, 1.45, -0.6], [0.45, 1.45, -1.0], [0, 1.85, -3.9]) }))]);
// 5 "sells one tomato" - close on the single tomato
sn.push([5, mk(M({ n: 8, chars: { D: [DALE, 0, -3.9, 0] }, ps: { D: 'smug' }, cam: move([0.25, 1.35, -1.9], [0.15, 1.25, -2.25], [0, 1.0, -3]) }))]);
// 6 "for eleven dollars." - the price sign, push in
sn.push([6, mk(M({ n: 8, chars: { D: [DALE, 0, -3.9, 0] }, ps: { D: 'happy' }, cam: move([0.75, 1.4, -1.6], [0.6, 1.3, -2.2], [0.45, 1.1, -2.9]) }))]);
// 7 "Then you feel it." - your face, nose twitch
sn.push([7, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'puff' }, cam: youFace(1.5, 0.05, 0.1, 0.3) }))]);
// 8 "A sneeze." - extreme close, gasp
sn.push([8, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'gasp lookup' }, cam: youFace(1.2, 0.0, 0, 0.3) }))]);
// 9 "Normal people" - two shoppers, one sneezes into an elbow
sn.push([9, mk(M({ n: 14, chars: { A: [() => person2({ shirt: 0x8a5ac8, skin: 0xc68642, hair: 0x1a1a1a, long: true, pants: 0x2a2a3a }), -2, 0.5, 0.3], B: [() => person2({ shirt: 0x4f9a5a, skin: 0xf1c9a5, hair: 0xc8a050, pants: 0x5a4a3a }), -0.8, 0.3, -0.3] }, ps: { A: 'cover', B: 'talk' }, cam: move([-1.2, 1.8, 4.2], [-1.3, 1.7, 3.6], [-1.4, 1.5, 0.4]) }))]);
// 10 "cover their mouth." - close on a polite sneezer
sn.push([10, mk(M({ n: 12, chars: { A: [() => person2({ shirt: 0x8a5ac8, skin: 0xc68642, hair: 0x1a1a1a, long: true, pants: 0x2a2a3a }), -2, 0.5, 0.3] }, ps: { A: 'cover' }, cam: faceCam('A', 1.5, 0.0, 0.25, 0.2) }))]);
// 11 "Not you." - you, smug
sn.push([11, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'smug' }, cam: youFace(1.3, 0.0, -0.15, 0.2) }))]);
// 12-13 "So you, being a" - medium, puffing up
sn.push([12, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25], D: [DALE, 0, -3.9, 0] }, ps: { Y: 'puff', D: 'smug' }, cam: move([1.6, 1.7, 2.2], [1.4, 1.7, 1.6], [0.4, 1.5, -1.8]) }))]);
// 14 "fucking dumbass," - close, shaking
sn.push([14, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'puff shake' }, cam: youFace(1.0, 0.0, 0.1, 0.2) }))]);
// 15 "hold it in." - you pinch your face shut, cheeks puffing
sn.push([15, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'puff cover shake' }, anim: (c, lt) => c.Y.face(new THREE.Color(0xf0c8a0).lerp(new THREE.Color(0xd86a6a), clamp(lt / 1.2))), cam: youFace(1.4, -0.05, -0.2, 0.35) }))]);
// 16-17 "Your face turns purple." - colour shifts to purple
const purple = (c, lt, a = 0, b = 1) => c.Y.face(new THREE.Color(0xd86a6a).lerp(new THREE.Color(0x7a3aa8), clamp(lerp(a, b, lt / 1.0))));
sn.push([16, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'puff shake' }, anim: (c, lt) => purple(c, lt, 0, 0.6), cam: youFace(1.1, 0, 0, 0.2) }))]);
sn.push([17, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'puff shake' }, react: (P, t) => { P.mouth.scale.set(1.4, 5, 1); }, anim: (c, lt) => purple(c, lt, 0.6, 1), cam: move([0.5, 2.8, 4.5], [0.5, 2.5, 3.8], [0.4, 1.6, -1.6]) }))]);
// 18 "Your ears whistle." - steam from the ears
sn.push([18, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'puff shake' }, anim: (c, lt, d, Wd) => { c.Y.face(0x7a3aa8); (c.st ??= steam(Wd.scene))(c.Y, lt); }, cam: youFace(1.6, 0.05, 0.7, 0.2) }))]);
// 19 "Dale backs away." - Dale backs off behind his stand
sn.push([19, mk(M({ chars: { D: [DALE, 0, -3.9, 0], Y: [YOU, 0.4, -1.6, PI + 0.25] }, ps: { D: 'backup', Y: 'puff shake' }, anim: (c, lt) => { c.D.g.position.z = -3.9 - lt * 0.9; c.Y.face(0x7a3aa8); }, cam: move([1.2, 1.9, 0.2], [1.0, 1.9, -0.2], [0, 1.5, -3.8]) }))]);
// 20 "The sneeze" - head tips back
sn.push([20, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'gasp lookup' }, anim: (c) => c.Y.face(0x7a3aa8), cam: youFace(1.0, -0.1, 0, 0.3) }))]);
// 21 "finally comes out." - the blast
sn.push([21, mk(M({ chars: { Y: [YOU, 0.4, -1.6, 0.25] }, ps: { Y: 'scream' }, anim: (c, lt, d, Wd) => { c.Y.face(new THREE.Color(0x7a3aa8).lerp(new THREE.Color(0xf0c8a0), clamp(lt * 2))); c.Y.g.updateMatrixWorld(true); const h = headOf(c.Y); (c.bl ??= blast(Wd.scene, 110, 1))({ x: h.x, y: h.y - 0.05, z: h.z + 0.25 }, lt); Wd.camera.position.x += sin(lt * 60) * 0.05 * Math.max(0, 1 - lt); return { flash: Math.max(0, 0.6 - lt * 2) }; }, cam: move([1.3, 1.9, 2.6], [1.6, 2.0, 3.4], [0.3, 1.7, -1.6]) }))]);
// 22-23 honey stand goes over
sn.push([22, mk(M({ n: 10, blow: true, blowFrom: [0.4], blowT0: 0.1, chars: { B: [() => person2({ shirt: 0xe8d03a, skin: 0x8d5524, hair: 0x1a1a1a, apron: 0x6a4a2a }), 3.2, -4.0, 0] }, ps: { B: 'scream' }, anim: (c, lt) => { c.blowT(lt * 0.6); }, cam: move([4.4, 2.6, 2.6], [4.6, 2.8, 3.4], [3.2, 1.2, -3]) }))]);
sn.push([23, mk(M({ n: 10, wreck: true, chars: { B: [() => person2({ shirt: 0xe8d03a, skin: 0x8d5524, hair: 0x1a1a1a, apron: 0x6a4a2a }), 3.0, -1.4, 0.2] }, ps: { B: 'scream' }, cam: move([2.8, 2.6, 3.8], [2.6, 2.2, 3.2], [2.8, 0.6, -1.4]) }))]);
// 24-25 the whole market blows away
const flail = (P, t) => { P.lArm.rotation.z = -1.8 + sin(t * 17) * 0.8; P.rArm.rotation.z = 1.8 - sin(t * 15) * 0.8; P.mouth.scale.set(1.6, 6, 1); };
sn.push([24, mk(M({ blow: true, blowT0: 0.4, react: flail, anim: (c, lt) => c.blowT(lt), cam: move([0, 3.5, 11], [0, 4.5, 13], [0, 1.5, -2]) }))]);
sn.push([25, mk(M({ blow: true, blowT0: 1.6, react: flail, anim: (c, lt) => c.blowT(lt), cam: move([0, 16, 22], [0, 22, 28], [0, 2, -4]) }))]);
// 26 "Then you fly." - low angle, you shoot up into the sky
sn.push([26, mk(M({ wreck: true, n: 8, chars: { Y: [YOU, 0.4, -1.6, 0, 0] }, ps: { Y: 'fly happy' }, anim: (c, lt) => { c.Y.g.position.y = 0.2 + lt * lt * 6; }, cam: (Wd, lt, d, c) => look(Wd.camera, [1.8, 0.6, 1.4], [0.4, 2 + c.Y.g.position.y * 0.6, -1.6]) }))]);
// 27 "Over the parking lot." - above the parking lot, flying over the cars
sn.push([27, mk({ set: town, w: { fogNear: 60, fogFar: 260, shadowR: 30 }, chars: { Y: [YOU, -8, -2, PI / 2, 9] }, ps: { Y: 'fly happy' }, anim: (c, lt) => { c.Y.g.position.x = -8 + lt * 7; c.Y.g.rotation.z = -PI / 2; c.Y.g.rotation.order = 'YZX'; }, cam: (Wd, lt, d, c) => { const p = c.Y.g.position; c.Y.g.updateMatrixWorld(true); const h = headOf(c.Y), m = p.clone().add(h).multiplyScalar(0.5); look(Wd.camera, [m.x - 1.2, m.y + 3.2, m.z + 3.4], [m.x, m.y - 0.2, m.z]); } })]);
// 28 "Over the town." - much higher, you're tiny
sn.push([28, mk({ set: town, w: { fogNear: 120, fogFar: 520, shadowR: 30, fov: 50 }, chars: { Y: [YOU, -10, 0, PI / 2, 60] }, ps: { Y: 'fly' }, anim: (c, lt) => { c.Y.g.position.x = -10 + lt * 10; c.Y.g.position.y = 60 + lt * 8; c.Y.g.rotation.z = -PI / 2; c.Y.g.rotation.order = 'YZX'; c.Y.g.scale.setScalar(3); }, cam: (Wd, lt, d, c) => { const p = c.Y.g.position; c.Y.g.updateMatrixWorld(true); const h = headOf(c.Y), m = p.clone().add(h).multiplyScalar(0.5); look(Wd.camera, [m.x - 4, m.y + 10, m.z + 9], [m.x, m.y - 1.5, m.z]); } })]);
// 29 "Into fucking space." - Earth below, you shoot past
sn.push([29, mk({ space: true, set: (Wd, c) => { const E = earth(10); E.position.set(0, -14, -6); Wd.scene.add(E); c.E = E; }, chars: { Y: [YOU, 0, 0, 0, -2] }, ps: { Y: 'fly happy' }, anim: (c, lt) => { c.Y.g.position.y = -2.5 + lt * 2.2; c.E.rotation.y = lt * 0.05; }, cam: move([0, 2, 9], [0, 2.4, 8], [0, -1, -2]) })]);
// 30 "A satellite" - Gerald
sn.push([30, mk({ space: true, set: (Wd, c) => { const E = earth(30); E.position.set(-20, -40, -40); Wd.scene.add(E); const S = satellite(); S.position.set(0, 0, 0); Wd.scene.add(S); c.S = S; }, anim: (c, lt) => { c.S.rotation.y = 0.4 + lt * 0.1; }, cam: move([1.2, 0.6, 6], [1.0, 0.5, 4.8], [0, 0, 0]) })]);
// 31 "named Gerald waves." - waving as you fly past
sn.push([31, mk({ space: true, set: (Wd, c) => { const E = earth(30); E.position.set(-20, -40, -40); Wd.scene.add(E); const S = satellite(); Wd.scene.add(S); c.S = S; }, chars: { Y: [YOU, -1.1, 2.0, 0.3, -2] }, ps: { Y: 'fly wave happy' }, anim: (c, lt) => { c.S.rotation.y = 0.3; c.S.userData.arm.rotation.z = sin(lt * 9) * 0.6; c.Y.g.position.y = -2.2 + lt * 2; }, cam: move([0.6, 0.4, 7], [0.4, 0.5, 6.6], [-0.6, 0, 0]) })]);
// 32 "You land" - you crash back down in the wrecked market
sn.push([32, mk(M({ wreck: true, n: 10, chars: { Y: [YOU, 0.4, -1.4, 0, 3] }, ps: { Y: 'flail shock' }, anim: (c, lt) => { const y = Math.max(0, 3 - lt * lt * 14); c.Y.g.position.y = y; if (y === 0) { c.Y.lLeg.rotation.x = -0.5; c.Y.rLeg.rotation.x = 0.5; } }, cam: move([2.4, 1.4, 3.6], [2.2, 1.3, 3.2], [0.4, 2.6, -1.4], [0.4, 1.2, -1.4]) }))]);
// 33 "back at Dale's stand." - Dale's stand is the only thing still standing
sn.push([33, mk(M({ wreck: true, n: 10, chars: { Y: [YOU, 0.4, -1.6, PI + 0.2], D: [DALE, 0, -3.9, 0] }, ps: { Y: '', D: 'shock' }, anim: (c) => { c.Y.head.rotation.z = 0.2; }, cam: move([2.8, 2.4, 3.2], [2.4, 2.2, 2.4], [0.2, 1.3, -2.8]) }))]);
// 34 "You buy the tomato." - money handed over
sn.push([34, mk(M({ wreck: true, n: 8, chars: { Y: [YOU, 1.35, -3.4, -PI / 2], D: [DALE, 0, -3.9, 0.6] }, ps: { Y: 'give happy', D: 'happy' }, anim: (c) => { if (!c.cash) { c.cash = money(); c.cash.position.set(0, -0.08, 0.05); c.Y.rArm.userData.end.add(c.cash); } }, cam: move([1.3, 1.8, 0.7], [1.2, 1.8, 0.2], [0.7, 1.5, -3.6]) }))]);
// 35-36 ending on your face with the tomato
const holdTom = c => { if (!c.tm) { c.tm = tomato(1.2); c.tm.position.set(0, -0.1, 0.12); c.Y.rArm.userData.end.add(c.tm); } c.Y.rArm.rotation.x = -1.9; };
sn.push([35, mk(M({ wreck: true, n: 10, chars: { Y: [YOU, 0.4, -1.4, 0.2] }, ps: { Y: 'happy' }, anim: holdTom, cam: youFace(1.7, -0.15, 0.2, 0.3) }))]);
sn.push([36, mk(M({ wreck: true, n: 10, chars: { Y: [YOU, 0.4, -1.4, 0.2] }, ps: { Y: 'smug' }, anim: holdTom, cam: youFace(1.3, -0.1, -0.1, 0.3) }))]);
videos2.sneeze = sn.map(([at, build]) => ({ at, build }));
videos2.sneeze.look = 'v2';
