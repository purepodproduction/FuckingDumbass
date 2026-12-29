// Style v2 videos (see look2.js and PIPELINE.md "Style v2"). Each video is an array of shots
// { at: <caption index where the shot starts>, build() } with `.look = 'v2'` set on the array.
import { THREE, box, blob, cyl, mat, ease, clamp, lerp } from './engine.js';
import { world2, look, move, person2, pose2, crowd, randomPerson, rng, ground, facade, street2, tree2, cloud2, signBoard, signTex, space, earth } from './look2.js';
import * as K from './sets2.js';
const { sin, cos, PI } = Math;
export const videos2 = {};

// ---------- generic shot builder ----------
// o: { w: world opts, space: true, set(Wd, c, o), chars: { key: [maker, x, z, ry, y] }, ps: { key: pose }, cam: fn(Wd, lt, d, c) | [p, q],
//      anim(c, lt, d, Wd) -> fx, crowd: n }
export function shot(o) {
  return () => {
    const Wd = o.space ? space(o.w) : world2(o.w || {});
    const c = { W: Wd, ch: {}, subj: o.subj };
    if (o.set) o.set(Wd, c, o);
    for (const k in o.chars || {}) {
      const [mk, x = 0, z = 0, ry = 0, y = 0] = o.chars[k]; const P = mk(); P.g.position.set(x, y, z); P.g.rotation.y = ry; P.g.userData.y0 = y; P.sitAuto = y < -0.2; Wd.scene.add(P.g); c[k] = P; c.ch[k] = P;
    }
    return {
      scene: Wd.scene, camera: Wd.camera, noShake: o.noShake,
      update(lt, d) {
        if (c.crowd) c.crowd(lt);
        for (const k in c.ch) pose2(c.ch[k], (c.ch[k].sitAuto ? 'sit ' : '') + ((o.ps && o.ps[k]) ?? ''), lt);
        let fx = o.anim ? o.anim(c, lt, d, Wd) : null;
        if (typeof o.cam === 'function') o.cam(Wd, lt, d, c); else if (o.cam) look(Wd.camera, o.cam[0], o.cam[1]);
        if (c.seated) c.seated(lt, o.seatPose);
        if ((c.crowd && c.crowd.people) || c.seatedPeople) clearView(Wd.camera, c);
        return fx || {};
      },
    };
  };
}
// hide crowd extras that would block the shot: too close to the camera, or between it and the subject
function clearView(cam, c) {
  const f = new THREE.Vector3(); cam.getWorldDirection(f); const cp = cam.position;
  const subj = c.subj ? c[c.subj] : (c.Y || c.D || c.A || c.B || c.G); let dS = 6;
  if (subj) { const v = new THREE.Vector3(); subj.g.getWorldPosition(v); v.y += 1.6; dS = v.sub(cp).dot(f); }
  for (const P of [...((c.crowd && c.crowd.people) || []), ...(c.seatedPeople || [])]) {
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
function clockTower(x, z) { const g = new THREE.Group(); g.add(box(2.6, 14, 2.6, 0xc8b8a0, 0, 7, 0)); { const rf = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3, 4).rotateY(PI / 4), mat(0x6a4a3a)); rf.position.y = 15.5; g.add(rf); } const f = new THREE.Mesh(new THREE.CircleGeometry(0.95, 32), new THREE.MeshLambertMaterial({ map: clockTex(9, 0) })); f.position.set(0, 11.5, 1.32); g.add(f); g.position.set(x, 0, z); return g; }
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

// =============================== ARMREST / GARY ===============================
const YOU_A = () => person2({ shirt: 0x4f9a5a, pants: 0x3a3a3a, hair: 0x2a1a10, skin: 0xe0ac7e, shoe: 0xf2f2f2 });
const GARY = () => person2({ shirt: 0x6a4a2a, suit: true, tie: 0x2f5a9a, pants: 0x4a3a2a, hair: 0x5a3a22, bald: true, stache: 0x5a3a22, skin: 0xf1c9a5 });
const KEVIN = () => { const P = person2({ shirt: 0xf2c8d8, pants: 0xf2c8d8, skin: 0xf6dcc0, hair: 0xc8a050, shoe: 0xf2f2f2, scale: 0.42 }); const pad = box(0.25, 0.32, 0.03, 0xf8f8f0, 0, -0.1, 0.12); P.lArm.userData.end.add(pad); return P; };
const PILOT = () => person2({ shirt: 0xf2f2f2, pants: 0x1e2a4a, skin: 0x8d5524, hair: 0x1a1a1a, cap: 0x1e2a4a, tie: 0x1e2a4a, suit: true, shoe: 0x111111 });
const CAB = (o = {}) => ({ set: K.cabin, w: { fog: false, hemi: 2.3, sun: 1.2 }, ...o });
const ROW0 = { Y: [YOU_A, -1.3, -0.05, PI, -0.43], G: [GARY, -0.75, -0.05, PI, -0.43] };
const ar = [];
ar.push([0, mk({ set: K.skyPlane, w: { fog: false }, anim: (c, lt) => { c.plane.position.set(0, 0, lt * 30); }, cam: (Wd, lt, d, c) => { const p = c.plane.position; look(Wd.camera, [p.x + 16, p.y + 4, p.z - 10 + lt * 2], [p.x, p.y, p.z + 2]); } })]);
ar.push([1, mk(CAB({ chars: ROW0, ps: { Y: '', G: 'elbows' }, cam: move([0.25, 2.1, 0.9], [0.15, 1.75, -0.9], [-1.34, 2.2, 0], [-1.2, 1.3, 0]) }))]);
ar.push([2, mk(CAB({ chars: ROW0, ps: { Y: 'sad', G: 'elbows' }, cam: move([-1.3, 1.7, -1.9], [-1.3, 1.65, -1.6], [-1.3, 1.25, 0]) }))]);
ar.push([3, mk(CAB({ chars: ROW0, subj: 'G', ps: { Y: 'sad', G: 'elbows smug' }, cam: faceCam('G', 1.2, 0.05, 0.1, 0.2) }))]);
ar.push([4, mk(CAB({ chars: ROW0, subj: 'G', ps: { Y: 'sad', G: 'elbows smug' }, cam: move([-0.75, 2.0, -2.1], [-0.75, 1.95, -1.8], [-0.8, 0.95, 0]) }))]);
ar.push([5, mk(CAB({ empty: [[-3, 1.3]], chars: { ...ROW0, N: [() => person2({ shirt: 0xe07a9a, skin: 0xc68642, hair: 0x1a1a1a, long: true }), 1.3, -3.35, PI, -0.43] }, subj: 'N', ps: { N: 'sit happy' }, cam: faceCam('N', 1.3, 0.05, -0.1, 0.2) }))]);
ar.push([6, mk(CAB({ empty: [[-3, 1.3]], chars: { ...ROW0, N: [() => person2({ shirt: 0xe07a9a, skin: 0xc68642, hair: 0x1a1a1a, long: true }), 1.3, -3.35, PI, -0.43] }, subj: 'N', ps: { N: 'sit sleep' }, cam: move([1.6, 1.8, -5.2], [1.5, 1.75, -4.9], [1.3, 1.2, -3.3]) }))]);
ar.push([7, mk(CAB({ chars: ROW0, ps: { Y: 'sit smug', G: 'sit elbows' }, cam: faceCam('Y', 1.2, 0.05, -0.1, 0.2) }))]);
ar.push([8, mk(CAB({ chars: ROW0, ps: { Y: 'sit angry', G: 'sit elbows smug' }, cam: move([-1.05, 1.75, -1.9], [-1.05, 1.7, -1.6], [-1.05, 1.3, 0]) }))]);
ar.push([10, mk(CAB({ chars: ROW0, ps: { Y: 'sit push', G: 'sit elbows' }, cam: faceCam('Y', 1.0, 0.0, 0.15, 0.2) }))]);
ar.push([11, mk(CAB({ chars: ROW0, ps: { Y: 'sit push', G: 'sit elbows' }, cam: move([-1.0, 2.05, -1.5], [-1.0, 2.0, -1.3], [-1.03, 0.8, 0]) }))]);
ar.push([12, mk(CAB({ chars: ROW0, subj: 'G', ps: { Y: 'sit push', G: 'sit pushR angry' }, cam: faceCam('G', 1.1, 0.0, -0.1, 0.2) }))]);
ar.push([13, mk(CAB({ chars: ROW0, ps: { Y: 'sit push shake', G: 'sit pushR angry shake' }, cam: move([-1.05, 1.8, -2.4], [-1.05, 1.75, -2.0], [-1.05, 1.2, 0]) }))]);
ar.push([14, mk(CAB({ night: true, chars: ROW0, ps: { Y: 'sit push', G: 'sit pushR angry' }, seatPose: 'sit sleep', anim: () => ({ tint: 'rgba(20,30,90,0.28)' }), cam: move([0.2, 1.9, -6], [0.1, 1.8, -5.2], [-0.9, 1.2, 0]) }))]);
ar.push([15, mk(CAB({ night: true, chars: ROW0, ps: { Y: 'sit push', G: 'sit pushR angry' }, seatPose: 'sit gasp', anim: () => ({ tint: 'rgba(20,30,90,0.25)' }), cam: move([0.0, 1.8, -9], [0.0, 1.8, -8], [0, 1.2, -2]) }))]);
const KEV = { K: [KEVIN, -0.75, -1.05, 0, 0.52] };
ar.push([16, mk(CAB({ empty: [[-1, -0.75]], chars: { ...ROW0, ...KEV }, subj: 'K', ps: { K: 'happy' }, cam: (Wd, lt) => look(Wd.camera, [-0.55, 1.55, -0.35 + lt * 0.05], [-0.75, 1.3, -1.05]) }))]);
ar.push([17, mk(CAB({ empty: [[-1, -0.75]], chars: { ...ROW0, ...KEV }, subj: 'K', ps: { K: 'write', Y: 'sit push', G: 'sit pushR' }, cam: move([-0.3, 1.7, 0.2], [-0.35, 1.6, 0.0], [-0.75, 1.0, -1.0]) }))]);
ar.push([18, mk({ set: K.cockpit, w: { fog: false }, chars: { P: [PILOT, 0.55, 0.1, PI, -0.4] }, subj: 'P', ps: { P: 'sit smug' }, cam: faceCam('P', 1.1, 0.05, 0.1, 0.2) })]);
ar.push([19, mk({ set: K.cockpit, w: { fog: false }, chars: { P: [PILOT, 0.55, 0.1, PI, -0.4] }, subj: 'P', ps: { P: 'sit point angry' }, anim: (c) => { c.P.rArm.rotation.z = 0.6; }, cam: move([0.9, 1.6, -0.9], [0.8, 1.6, -0.7], [0.5, 1.4, 0.1]) })]);
ar.push([20, mk(CAB({ chars: ROW0, ps: { Y: 'sit push', G: 'sit pushR' }, seatPose: 'sit cheer', cam: move([0, 2.2, -10], [0, 2.0, -8.5], [0, 1.0, -2]) }))]);
ar.push([21, mk(CAB({ chars: ROW0, ps: { Y: 'sit push', G: 'sit pushR' }, seatPose: 'sit cheer', cam: move([1.0, 1.4, -5], [0.8, 1.5, -4.2], [-0.6, 1.4, -1]) }))]);
ar.push([22, mk(CAB({ chars: ROW0, ps: { Y: 'sit push shake', G: 'sit pushR shake' }, seatPose: 'sit point angry', cam: move([-0.2, 2.3, -3.5], [-0.3, 2.2, -3.0], [-1.0, 1.0, 0]) }))]);
const runway = (Wd, c) => { const S = Wd.scene; S.background = new THREE.Color(0x9cc8e8); const g = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: 0x7aa85a })); g.rotation.x = -PI / 2; g.receiveShadow = true; S.add(g); const rw = new THREE.Mesh(new THREE.PlaneGeometry(14, 400), new THREE.MeshLambertMaterial({ color: 0x4a4a50 })); rw.rotation.x = -PI / 2; rw.position.y = 0.02; S.add(rw); for (let z = -200; z < 200; z += 12) S.add(box(0.5, 0.03, 5, 0xf2f2f2, 0, 0.04, z)); const P = K.planeModel(); S.add(P); c.plane = P; for (const [x, y, z, s] of [[-30, 25, -120, 5], [40, 30, -160, 6]]) S.add(cloud2(x, y, z, s)); };
ar.push([23, mk({ set: runway, w: { fogNear: 60, fogFar: 300, shadowR: 30 }, anim: (c, lt) => { const k = clamp(lt / 1.2); c.plane.position.set(0, lerp(9, 2.6, ease(k)), -40 + lt * 26); c.plane.rotation.x = lerp(-0.12, 0, k); }, cam: (Wd, lt, d, c) => look(Wd.camera, [18, 3, -6], [c.plane.position.x, c.plane.position.y, c.plane.position.z]) })]);
const walkers = (n, z0) => (Wd, c) => { c.wk = []; const r = rng(4); for (let i = 0; i < n; i++) { const P = randomPerson(r); P.g.position.set((r() - 0.5) * 0.3, 0, z0 + i * 0.9); P.g.rotation.y = PI; P.g.userData.y0 = 0; Wd.scene.add(P.g); c.wk.push(P); } };
ar.push([24, mk(CAB({ full: 0, chars: ROW0, ps: { Y: 'sit push', G: 'sit pushR' }, set: (Wd, c, o) => { K.cabin(Wd, c, o); walkers(7, -6)(Wd, c); }, anim: (c, lt) => c.wk.forEach((P, i) => { P.g.position.z = -6 + i * 0.9 - lt * 1.2; pose2(P, 'walk', lt); }), cam: move([0, 1.7, -9.5], [0, 1.7, -9.0], [0, 1.2, -3]) }))]);
ar.push([25, mk(CAB({ full: 0, chars: ROW0, ps: { Y: 'sit push shake', G: 'sit pushR angry shake' }, cam: move([0.6, 2.0, -4.5], [0.4, 1.9, -3.6], [-1.0, 1.1, 0]) }))]);
ar.push([26, mk(CAB({ full: 0, chars: { Y: [YOU_A, -1.3, -0.05, PI, -0.43], G: [GARY, 0, -0.8, PI, 0] }, ps: { Y: 'sit push', G: 'walk' }, anim: (c, lt) => { c.G.g.position.z = -0.8 - lt * 1.3; }, cam: move([0.4, 1.9, 1.6], [0.35, 1.9, 1.4], [-0.4, 1.3, -2.0]) }))]);
const ripY = (c, lt) => { c.Y.lArm.rotation.x = -1.6 - Math.abs(sin(lt * 12)) * 0.3; c.Y.rArm.rotation.x = -1.6 - Math.abs(sin(lt * 12)) * 0.3; c.arm0.rotation.x = -Math.abs(sin(lt * 12)) * 0.25 - lt * 0.2; };
ar.push([27, mk(CAB({ full: 0, chars: { Y: [YOU_A, -1.3, -0.05, PI, -0.43] }, ps: { Y: 'sit angry shake' }, anim: ripY, cam: move([-1.7, 1.75, -1.6], [-1.65, 1.7, -1.4], [-1.1, 0.85, 0]) }))]);
const holdArm = c => { if (!c.ah) { c.ah = box(0.06, 0.07, 0.42, 0x3a3a42); c.ah.position.set(0, -0.05, 0.1); c.Y.rArm.userData.end.add(c.ah); } if (c.arm0) c.arm0.visible = false; };
ar.push([28, mk(CAB({ full: 0, chars: { Y: [YOU_A, -1.3, -0.05, PI, -0.43] }, ps: { Y: 'sit cheer' }, anim: holdArm, cam: faceCam('Y', 1.5, 0.1, 0, 0.3) }))]);
const HOME = (o = {}) => ({ set: (Wd, c) => { K.homeRoom(Wd, c, {}); const a = box(0.06, 0.07, 0.42, 0x3a3a42); a.rotation.y = PI / 2; a.scale.setScalar(2.2); c.frame(a, 1.0, 2.1); c.frame(K.diploma(), -0.8, 2.1); }, w: { fog: false }, ...o });
ar.push([29, mk(HOME({ chars: { Y: [YOU_A, 1.6, 2.5, -2.4, 0] }, ps: { Y: 'walk happy' }, anim: (c, lt) => { holdArm(c); c.Y.g.position.x = 1.6 - lt * 0.6; c.Y.g.position.z = 2.5 - lt * 0.5; c.Y.rArm.rotation.x = -0.6; }, cam: move([2.6, 1.8, 5.5], [2.4, 1.7, 5.0], [0.8, 1.3, 1.0]) }))]);
ar.push([30, mk(HOME({ cam: move([1.0, 2.1, 0.2], [1.0, 2.1, -0.6], [1.0, 2.1, -2.9]) }))]);
ar.push([31, mk(HOME({ cam: move([1.0, 2.1, -0.8], [-0.8, 2.1, -0.8], [1.0, 2.1, -2.9], [-0.8, 2.1, -2.9]) }))]);
ar.push([32, mk(HOME({ cam: move([-0.8, 2.1, -0.9], [-0.8, 2.1, -1.6], [-0.8, 2.1, -2.9]) }))]);
ar.push([33, mk(HOME({ chars: { Y: [YOU_A, 0.1, -1.2, 0, 0] }, ps: { Y: 'happy' }, cam: faceCam('Y', 1.9, 0.05, 0.2, 0.3) }))]);
ar.push([34, mk(HOME({ chars: { Y: [YOU_A, 0.1, -1.2, 0, 0] }, ps: { Y: 'smug' }, cam: faceCam('Y', 1.4, 0.0, -0.1, 0.3) }))]);
videos2.armrest = ar.map(([at, build]) => ({ at, build })); videos2.armrest.look = 'v2';

// =============================== FREE SAMPLE / PAM ===============================
const YOU_F = () => person2({ shirt: 0xd04a3a, pants: 0x2a3550, hair: 0xc8a050, skin: 0xf1c9a5, shoe: 0x2a2a2a });
const PAM = () => { const P = person2({ shirt: 0xb8c8e0, pants: 0x3a3a4a, hair: 0xb8b8b8, long: true, skin: 0xe8b890, apron: 0xc81e1e, shoe: 0x2a2a2a }); P.head.add(box(0.42, 0.06, 0.42, 0xf2f2f2, 0, 0.45, 0)); return P; };
const MGR = () => person2({ shirt: 0xf2f2f2, suit: true, tie: 0xc81e1e, pants: 0x2a2a3a, hair: 0x1a1a1a, skin: 0xc68642, stache: 0x1a1a1a, shoe: 0x111111 });
const SHOP1 = () => person2({ shirt: 0x8a5ac8, pants: 0x2a3a5a, hair: 0x2a1a10, long: true, skin: 0x8d5524 });
const ST = (o = {}) => ({ set: (Wd, c, oo) => { K.store(Wd, c, oo); if (oo.n !== 0) c.crowd = crowd(Wd.scene, oo.n ?? 12, [-2.5, 2.5, oo.cz0 ?? 1.5, oo.cz1 ?? 6], oo.seed ?? 3, { walkers: 0.6 }); }, w: { fog: false, hemi: 2.2, sun: 1.3 }, ...o });
const PAMAT = { P: [PAM, 0, -2.0, 0, 0] };
const eatCubes = (k0, rate) => (c, lt) => { c.cubes.forEach((q, i) => q.visible = i >= k0 + Math.floor(lt * rate)); };
const fsv = [];
fsv.push([0, mk(ST({ chars: { ...PAMAT, N: [SHOP1, -0.35, -0.3, PI, 0] }, subj: 'N', ps: { P: 'happy', N: 'give' }, anim: eatCubes(0, 1.5), cam: move([2.3, 1.8, 1.6], [2.1, 1.75, 1.2], [-0.1, 1.1, -1.0]) }))]);
fsv.push([1, mk(ST({ chars: { ...PAMAT, N: [SHOP1, -0.6, 0.2, 0.5, 0] }, subj: 'N', ps: { P: 'happy', N: 'eat happy' }, anim: eatCubes(1, 0), cam: faceCam('N', 1.3, 0.05, 0.1, 0.2) }))]);
fsv.push([2, mk(ST({ chars: { Y: [YOU_F, 0.7, 0.6, 0.2, 0] }, ps: { Y: 'smug' }, cam: faceCam('Y', 1.3, 0.05, -0.1, 0.2) }))]);
fsv.push([3, mk(ST({ n: 20, cz0: -0.5, cz1: 7, chars: PAMAT, cam: move([0.5, 4.2, 11], [0.3, 3.8, 9.5], [0, 1.0, -3]) }))]);
fsv.push([4, mk(ST({ n: 0, set: (Wd, c, oo) => { K.store(Wd, c, oo); c.crowd = crowd(Wd.scene, 6, [-5.6, -4.3, -15, -3], 8, { walkers: 0 }); }, cam: move([-4.95, 1.8, 1.0], [-4.95, 1.75, -1.0], [-4.95, 1.2, -14]) }))]);
fsv.push([5, mk(ST({ chars: PAMAT, subj: 'P', ps: { P: 'happy' }, cam: faceCam('P', 1.4, 0.05, 0.15, 0.25) }))]);
fsv.push([6, mk(ST({ chars: PAMAT, subj: 'P', ps: { P: 'give happy' }, cam: move([0.35, 1.5, 0.3], [0.3, 1.45, 0.0], [0, 1.0, -1.2]) }))]);
fsv.push([7, mk(ST({ chars: PAMAT, subj: 'P', ps: { P: 'happy' }, cam: move([0.0, 1.0, 1.6], [0.0, 0.9, 1.1], [0, 0.6, -0.8]) }))]);
fsv.push([8, mk(ST({ chars: PAMAT, subj: 'P', cam: move([1.0, 1.5, 0.4], [0.9, 1.4, 0.1], [0.55, 1.05, -1.15]) }))]);
fsv.push([9, mk(ST({ chars: PAMAT, subj: 'P', cam: move([0.85, 1.35, 0.0], [0.8, 1.3, -0.15], [0.55, 1.05, -1.15]) }))]);
fsv.push([10, mk(ST({ chars: { ...PAMAT, Y: [YOU_F, 0.55, -0.25, PI - 0.3, 0] }, ps: { P: 'happy', Y: 'smug' }, cam: move([2.2, 1.8, 0.9], [2.0, 1.75, 0.6], [0.3, 1.3, -0.9]) }))]);
fsv.push([12, mk(ST({ chars: { Y: [YOU_F, 0.7, 0.6, 0.2, 0] }, ps: { Y: 'angry' }, cam: faceCam('Y', 1.0, 0.0, 0.1, 0.2) }))]);
fsv.push([13, mk(ST({ chars: { ...PAMAT, Y: [YOU_F, 0.3, -0.35, PI, 0] }, ps: { P: 'happy', Y: 'give' }, anim: eatCubes(1, 0.8), cam: move([-0.9, 1.6, 0.0], [-0.8, 1.55, -0.2], [0.1, 1.0, -1.15]) }))]);
fsv.push([14, mk(ST({ chars: { ...PAMAT, Y: [YOU_F, 0.3, -0.35, PI, 0] }, ps: { P: 'gasp', Y: 'eat' }, anim: eatCubes(2, 2), cam: move([-1.4, 1.7, 0.5], [-1.2, 1.65, 0.3], [0.1, 1.2, -1.15]) }))]);
fsv.push([15, mk(ST({ chars: { ...PAMAT, Y: [YOU_F, 0.3, -0.35, PI, 0] }, ps: { P: 'shock', Y: 'eat shake' }, anim: eatCubes(4, 22), cam: move([1.8, 2.4, 2.4], [2.2, 2.8, 3.2], [0.1, 1.1, -1.2]) }))]);
const phone = c => { if (!c.ph) { c.ph = box(0.06, 0.16, 0.03, 0x1a1a1a); c.ph.position.set(0, -0.08, 0.06); c.P.rArm.userData.end.add(c.ph); } c.P.rArm.rotation.x = -2.7; c.P.rArm.rotation.z = 0.5; };
fsv.push([16, mk(ST({ empty: true, chars: PAMAT, subj: 'P', ps: { P: 'talk' }, anim: c => { phone(c); c.P.brow(0.3); }, cam: faceCam('P', 1.3, 0.05, -0.15, 0.2) }))]);
fsv.push([17, mk(ST({ empty: true, chars: { ...PAMAT, Y: [YOU_F, 0.3, -0.35, PI, 0] }, ps: { P: 'talk', Y: 'eat' }, anim: c => phone(c), cam: move([-1.8, 2.0, 1.4], [-1.6, 1.9, 1.0], [0, 1.2, -1.4]) }))]);
const trayIn = (c, k = 'M') => { if (!c.tr2) { c.tr2 = box(0.7, 0.04, 0.45, 0xb0b0b0); c.tr2.position.set(0.3, -0.05, 0.3); c[k].rArm.userData.end.add(c.tr2); for (let i = 0; i < 12; i++) { const q = box(0.06, 0.06, 0.06, 0xf2c83a, -0.25 + (i % 6) * 0.1, 0.05, -0.08 + Math.floor(i / 6) * 0.12); c.tr2.add(q); } } };
fsv.push([18, mk(ST({ empty: true, chars: { M: [MGR, -1.5, 1.6, 2.4, 0] }, subj: 'M', ps: { M: 'hold' }, anim: c => trayIn(c), cam: faceCam('M', 1.5, 0.05, 0.1, 0.25) }))]);
fsv.push([19, mk(ST({ empty: true, chars: { ...PAMAT, M: [MGR, -2.4, 1.2, 2.2, 0] }, subj: 'M', ps: { M: 'walk hold', P: 'happy' }, anim: (c, lt) => { trayIn(c); c.M.g.position.x = -2.4 + lt * 1.4; c.M.g.position.z = 1.2 - lt * 0.9; }, cam: move([1.6, 1.9, 3.4], [1.3, 1.9, 3.0], [-0.8, 1.2, 0]) }))]);
const trayEat = c => { if (!c.tr3) { c.tr3 = box(0.7, 0.04, 0.45, 0xb0b0b0); c.tr3.position.set(0, -0.1, 0.25); c.tr3.rotation.x = -1.2; c.Y.rArm.userData.end.add(c.tr3); } c.Y.rArm.rotation.x = -2.1; c.Y.lArm.rotation.x = -2.1; };
fsv.push([20, mk(ST({ empty: true, chars: { Y: [YOU_F, 0.4, 0.4, 0.15, 0] }, ps: { Y: 'eat' }, anim: trayEat, cam: faceCam('Y', 1.5, 0.0, 0.2, 0.3) }))]);
const picks = c => { if (!c.tp) { c.tp = []; for (let i = 0; i < 6; i++) { const t = box(0.008, 0.008, 0.14, 0xe8d0a0, -0.04 + i * 0.016, 0.08, 0.2); t.rotation.y = (i - 3) * 0.15; c.Y.head.add(t); c.tp.push(t); } } };
fsv.push([21, mk(ST({ empty: true, chars: { Y: [YOU_F, 0.4, 0.4, 0.15, 0] }, ps: { Y: 'talk' }, anim: picks, cam: faceCam('Y', 0.9, 0.0, -0.1, 0.15) }))]);
fsv.push([22, mk(ST({ empty: true, chars: PAMAT, subj: 'P', ps: { P: 'cry' }, cam: faceCam('P', 1.3, 0.0, 0.1, 0.2) }))]);
fsv.push([23, mk(ST({ empty: true, chars: { ...PAMAT, M: [MGR, 0.9, -1.8, -0.3, 0] }, subj: 'M', ps: { M: 'cry', P: 'cry' }, cam: move([1.1, 1.9, 0.6], [1.0, 1.85, 0.3], [0.5, 1.6, -1.9]) }))]);
const soldOut = (Wd, c) => { const s = signBoard('SOLD OUT', 1.6, 0.6, '#c81e1e', '#ffffff'); s.position.set(-4.95, 2.4, -8); Wd.scene.add(s); };
fsv.push([24, mk(ST({ empty: true, n: 0, set: (Wd, c, oo) => { K.store(Wd, c, oo); soldOut(Wd, c); }, cam: move([-4.95, 1.8, -1.0], [-4.95, 2.0, -3.0], [-4.95, 2.1, -8]) }))]);
const cheeseTown = (Wd, c, o) => { ground(Wd.scene, 140, '#cfc8bb', '#bdb5a6', 40); street2(Wd.scene, { z: -10, seed: 4, names: ['CHEESE SHOP', 'DELI', 'PIZZA', 'CAFE', 'BAKERY', 'MARKET'] }); c.crowd = crowd(Wd.scene, 26, [-12, 12, -9.5, -3.5], 6, { walkers: 0.3, react: (P, t) => pose2(P, 'sad', t) }); const s = signBoard('NO CHEESE', 1.6, 0.6, '#c81e1e', '#ffffff'); s.position.set(-1, 3.4, -9.9); Wd.scene.add(s); };
fsv.push([26, mk({ set: cheeseTown, cam: move([0, 8, 10], [0, 9.5, 12], [0, 1, -6]) })]);
fsv.push([27, mk({ set: cheeseTown, cam: move([2.6, 1.9, -1.0], [2.2, 1.9, -1.6], [-0.5, 1.4, -7]) })]);
fsv.push([28, mk({ set: town, w: { fogNear: 120, fogFar: 520, shadowR: 30 }, cam: move([0, 120, 90], [0, 100, 70], [0, 0, -10]) })]);
const strike = (Wd, c) => { K.farm(Wd, c, {}); c.cows = []; for (let i = 0; i < 6; i++) { const C = K.cow({ seed: i + 1, sign: ['ON STRIKE', 'NO MORE', 'MOO WAGES', 'ON STRIKE', 'UNFAIR', 'NO MORE'][i] }); C.position.set(-8 + i * 2.4, 0, -2 + (i % 2) * 1.4); Wd.scene.add(C); c.cows.push(C); } c.goat = K.goat({ sign: 'BRENDA SAYS NO' }); c.goat.position.set(4.6, 0, 0.5); Wd.scene.add(c.goat); };
const march = (c, lt) => { c.cows.forEach((C, i) => { C.position.x = -8 + i * 2.4 + lt * 1.2; C.position.y = Math.abs(sin(lt * 6 + i)) * 0.05; C.userData.sign.rotation.z = sin(lt * 5 + i) * 0.15; }); c.goat.position.x = 4.6 + lt * 1.2; c.goat.userData.head.rotation.z = sin(lt * 8) * 0.2; };
fsv.push([29, mk({ set: strike, anim: march, cam: move([0, 4.5, 17], [1.5, 4.2, 15], [0, 1.8, -1]) })]);
fsv.push([30, mk({ set: strike, anim: march, cam: move([-3, 2.2, 8.5], [-1.5, 2.2, 8], [-1.5, 1.6, -1]) })]);
fsv.push([31, mk({ set: strike, anim: march, cam: (Wd, lt, d, c) => { const p = c.goat.position; look(Wd.camera, [p.x + 2.8, 1.4, p.z + 3.8], [p.x + 0.4, 1.2, p.z]); } })]);
fsv.push([32, mk({ set: strike, anim: march, cam: (Wd, lt, d, c) => { const p = c.goat.position; look(Wd.camera, [p.x + 5, 2.6, p.z + 5], [p.x - 2.5, 1.2, p.z - 0.5]); } })]);
fsv.push([33, mk(ST({ empty: true, n: 6, chars: { Y: [YOU_F, 0.5, 0, 0, 0] }, ps: { Y: 'walk happy' }, anim: (c, lt) => { c.Y.g.position.z = 0 + lt * 1.0; }, cam: move([0.7, 1.7, 6], [0.7, 1.7, 5.4], [0.5, 1.3, 0]) }))]);
fsv.push([34, mk(ST({ empty: true, n: 6, chars: { Y: [YOU_F, 0.5, 1.4, 0, 0] }, ps: { Y: 'walk' }, set: (Wd, c, oo) => { K.store(Wd, c, oo); c.crt = K.cart2(); Wd.scene.add(c.crt); }, anim: (c, lt) => { c.Y.g.position.z = 1.4 + lt * 1.0; c.crt.position.set(0.5, 0, c.Y.g.position.z + 0.75); c.Y.lArm.rotation.x = c.Y.rArm.rotation.x = -1.2; }, cam: move([2.0, 2.4, 5.2], [1.8, 2.3, 5.6], [0.5, 0.8, 2.2]) }))]);
fsv.push([35, mk(ST({ empty: true, chars: { Y: [YOU_F, 0.4, 0.4, 0.15, 0] }, ps: { Y: 'happy' }, anim: picks, cam: faceCam('Y', 1.7, 0.05, 0.15, 0.3) }))]);
fsv.push([36, mk(ST({ empty: true, chars: { Y: [YOU_F, 0.4, 0.4, 0.15, 0] }, ps: { Y: 'smug' }, anim: picks, cam: faceCam('Y', 1.3, 0.0, -0.1, 0.3) }))]);
videos2.freesample = fsv.map(([at, build]) => ({ at, build })); videos2.freesample.look = 'v2';

// =============================== PARALLEL PARKING / LINDA ===============================
const YOU_P = (s = 1) => person2({ shirt: 0x2a8a9a, pants: 0x3a3a3a, hair: 0x1a1a1a, skin: 0xc68642, shoe: 0xf2f2f2, scale: s });
const GRANNY = () => person2({ shirt: 0x8a5ac8, dress: true, pants: 0x8a5ac8, hair: 0xe8e8e8, long: false, skin: 0xf1c9a5, shoe: 0x2a2a2a });
const PK = { lane: -2.2, spot: -4.6 };
// street with parked cars and a gap at x = 0; o.night, o.crowd, o.vendor, o.heli; c.car = the yellow car with you inside (c.drv)
function parkSet(Wd, c, o) {
  const S = Wd.scene; ground(S, 160, '#c9c4ba', '#b4aea3', 50);
  street2(S, { z: -12, seed: 11, names: ['MAPLE ST DELI', 'BOOKS', 'FLOWERS', 'BANK', 'CAFE', 'HARDWARE', 'SHOES'] });
  const st = signBoard('MAPLE ST', 1.0, 0.28, '#2e6a4a', '#ffffff'); st.position.set(-6.5, 3.2, -5.6); S.add(st); S.add(cyl(0.05, 0.05, 3.2, 0x555555, 6, -6.5, 1.6, -5.7));
  const cols = [0xc83a32, 0x2f5a9a, 0xe8e8e8, 0x2a2a2a, 0x4a8a5a, 0x8a8a92];
  for (const [i, x] of [-18, -13.5, -9, -4.5, 4.5, 9, 13.5, 18].entries()) { if (o.freeX === x) continue; const C = K.car3(cols[i % cols.length]); C.rotation.y = PI / 2; C.position.set(x, 0, PK.spot); S.add(C); }
  if (o.car !== false) { const C = K.car3(0xe8c23a, { sticker: o.sticker }); C.rotation.y = PI / 2; S.add(C); c.car = C; if (o.driver !== false) { const P = YOU_P(0.62); P.g.position.set(-0.4, -0.15, -0.15); C.add(P.g); c.drv = P; } }
  if (o.crowd) c.crowd = crowd(S, o.crowd, [-9, 9, -11, -6.6], 13, { walkers: 0, faceY: 0, react: o.react });
  if (o.vendor) { const v = new THREE.Group(); v.position.set(3.5, 0, -7.2); S.add(v); v.add(box(1.4, 0.8, 0.7, 0xf2f2f2, 0, 0.7, 0)); for (const x of [-0.6, 0.6]) v.add(cyl(0.2, 0.2, 0.1, 0x222222, 10, x, 0.2, 0.36).rotateX(PI / 2)); v.add(cyl(0.03, 0.03, 1.6, 0x888888, 6, 0, 1.6, 0)); const um = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.4, 8), new THREE.MeshLambertMaterial({ color: 0xc81e1e })); um.position.set(0, 2.45, 0); v.add(um); const s = signBoard('HOT DOGS', 1.2, 0.3, '#ffd21f', '#c81e1e'); s.position.set(0, 0.75, 0.36); v.add(s); const P = person2({ shirt: 0xf2f2f2, apron: 0xc81e1e, cap: 0xc81e1e, skin: 0xe0ac7e, hair: 0x2a1a10 }); P.g.position.set(0, 0, -0.7); P.g.userData.y0 = 0; v.add(P.g); c.vend = P; }
  if (o.heli) { const H = K.helicopter('LINDA'); H.position.set(-1, 9, -3); S.add(H); c.heli = H; }
}
const parkW = { fogNear: 30, fogFar: 110 };
const nightW = { sky: 0x2a3a6a, skyTop: 0x0e1430, fogColor: 0x2a3050, fogNear: 25, fogFar: 90, sunColor: 0xff8a4a, sun: 1.2, sunPos: [-12, 3, 6], hemi: 0.9, hemiSky: 0x8a9ac8 };
const carAt = (x, z, ry = 0) => (c) => { c.car.position.set(x, 0, z); c.car.rotation.y = PI / 2 + ry; };
// back-and-forth wiggle near the spot
const wiggle = (c, lt, amp = 1.2, sp = 2.2) => { const s = sin(lt * sp); c.car.position.set(1.6 + s * amp, 0, PK.lane - 1.0 - s * 0.6); c.car.rotation.y = PI / 2 + s * 0.35; };
const drvHead = c => { c.car.updateMatrixWorld(true); const v = new THREE.Vector3(); c.drv.head.getWorldPosition(v); v.y += 0.12; return v; };
const drvCam = (dx, dy, dz, push = 0.2) => (Wd, lt, d, c) => { const h = drvHead(c); const k = 1 - push * ease(clamp(lt / d)); look(Wd.camera, [h.x + dx * k, h.y + dy, h.z + dz * k], [h.x, h.y - 0.05, h.z]); };
const PS = (o = {}) => ({ set: parkSet, w: o.night ? nightW : parkW, ...o });
const pv = [];
pv.push([0, mk(PS({ crowd: 0, anim: (c, lt) => carAt(-12 + lt * 6, PK.lane)(c), cam: move([0, 7, 12], [0, 6, 10], [0, 0.5, -3.5]) }))]);
pv.push([1, mk(PS({ anim: (c, lt) => carAt(-3 + lt * 2, PK.lane)(c), cam: move([-1.5, 1.2, 4.5], [-1.0, 1.2, 4.0], [0, 0.4, PK.spot]) }))]);
pv.push([2, mk(PS({ anim: c => carAt(1, PK.lane)(c), cam: move([-6.2, 2.4, -3.8], [-6.3, 2.8, -4.4], [-6.5, 3.2, -5.6]) }))]);
const nPark = (c, lt) => { const k = ease(clamp(lt / 1.0)); c.np.position.set(lerp(-6, -9, k), 0, lerp(PK.lane, PK.spot, k)); c.np.rotation.y = PI / 2 + sin(k * PI) * 0.4; };
const withN = (Wd, c, o) => { parkSet(Wd, c, { ...o, freeX: -9, car: false }); c.np = K.car3(0x2f5a9a); Wd.scene.add(c.np); };
pv.push([3, mk(PS({ set: withN, anim: nPark, cam: move([-6, 3.5, 6], [-7, 3.2, 5], [-8.5, 0.6, -3.6]) }))]);
pv.push([4, mk(PS({ set: withN, anim: (c, lt) => nPark(c, lt + 0.8), cam: move([-9.5, 1.3, 1.2], [-9.2, 1.3, 0.8], [-9, 0.7, -4.6]) }))]);
pv.push([5, mk(PS({ anim: c => { carAt(1.5, PK.lane)(c); }, cam: drvCam(1.0, 0.05, 1.4) }))]);
pv.push([6, mk(PS({ anim: c => carAt(1.5, PK.lane)(c), cam: move([4, 1.6, 4], [3.6, 1.6, 3.4], [1.5, 0.8, PK.lane]) }))]);
pv.push([8, mk(PS({ anim: c => carAt(1.5, PK.lane)(c), cam: drvCam(0.8, 0.02, 1.1) }))]);
pv.push([9, mk(PS({ anim: (c, lt) => wiggle(c, lt, 1.0), cam: move([1, 5.5, 5], [1, 5, 4.5], [1, 0.4, -3.5]) }))]);
pv.push([10, mk(PS({ anim: (c, lt) => { c.car.position.set(1.6 + lt * 1.4, 0, PK.lane - 1); c.car.rotation.y = PI / 2 + 0.3; }, cam: move([5, 1.0, 1.5], [5.2, 1.0, 1.4], [2, 0.6, -3.3]) }))]);
pv.push([11, mk(PS({ anim: (c, lt) => { c.car.position.set(2.6 - lt * 1.4, 0, PK.lane - 1); c.car.rotation.y = PI / 2 - 0.3; }, cam: move([-2.5, 1.0, 1.5], [-2.7, 1.0, 1.4], [1, 0.6, -3.3]) }))]);
pv.push([12, mk(PS({ anim: (c, lt) => { c.car.position.set(1.6 + lt * 1.4, 0, PK.lane - 1); c.car.rotation.y = PI / 2 + 0.3; }, cam: drvCam(0.9, 0.05, 1.2) }))]);
pv.push([13, mk(PS({ anim: (c, lt) => wiggle(c, lt * 2, 0.8), cam: move([1, 9, 3], [1, 9.5, 2.5], [1, 0, -3.5]) }))]);
pv.push([14, mk(PS({ crowd: 6, anim: (c, lt) => wiggle(c, lt, 1.0), cam: move([-3, 2.4, 6], [-2.5, 2.2, 5.4], [1, 0.8, -4]) }))]);
const watch = (P, t) => pose2(P, ['gasp', 'point', 'talk', 'happy'][(P.off * 10 | 0) % 4], t);
pv.push([15, mk(PS({ crowd: 26, react: watch, anim: (c, lt) => wiggle(c, lt, 1.0), cam: move([2, 3.2, 7], [1, 3.6, 8], [0, 1, -7]) }))]);
pv.push([16, mk(PS({ crowd: 26, react: watch, vendor: true, anim: (c, lt) => { wiggle(c, lt, 1.0); pose2(c.vend, 'talk happy', lt); }, cam: move([5.2, 1.7, -3.6], [4.9, 1.7, -3.9], [3.5, 1.3, -7.6]) }))]);
pv.push([17, mk(PS({ crowd: 40, react: watch, vendor: true, anim: (c, lt) => wiggle(c, lt * 1.5, 1.0), cam: move([0, 12, 10], [0, 13, 11], [0, 0, -5]) }))]);
const heliA = (c, lt) => { c.heli.userData.rotor.rotation.y = lt * 40; c.heli.position.y = 9 + sin(lt * 2) * 0.3; c.heli.rotation.z = sin(lt * 1.5) * 0.05; };
pv.push([18, mk(PS({ crowd: 30, react: watch, heli: true, anim: (c, lt) => { wiggle(c, lt, 1.0); heliA(c, lt); }, cam: move([3, 1.5, 6], [3, 1.4, 6.3], [-1, 8.5, -3]) }))]);
pv.push([19, mk(PS({ crowd: 30, react: watch, heli: true, anim: (c, lt) => { wiggle(c, lt, 1.0); heliA(c, lt); }, cam: (Wd, lt, d, c) => { const p = c.heli.position; look(Wd.camera, [p.x + 4.5, p.y + 0.8, p.z + 5.5], [p.x, p.y, p.z]); } }))]);
pv.push([20, mk(PS({ crowd: 30, react: watch, heli: true, anim: (c, lt) => { wiggle(c, lt, 1.0); heliA(c, lt); }, cam: move([-4, 14, 14], [-3, 14.5, 15], [0, 3, -4]) }))]);
pv.push([21, mk(PS({ night: true, crowd: 34, react: watch, heli: true, anim: (c, lt) => { wiggle(c, lt, 1.0); heliA(c, lt); return { tint: 'rgba(10,20,60,0.25)' }; }, cam: move([0, 4, 10], [0, 3.6, 9], [0, 1, -4]) }))]);
pv.push([22, mk(PS({ night: true, crowd: 34, react: watch, anim: (c, lt) => { wiggle(c, lt, 1.0); return { tint: 'rgba(10,20,60,0.2)' }; }, cam: move([-8, 1.2, 4], [-8, 1.6, 4], [10, 2.5, -12]) }))]);
const spaceSet = (Wd, c) => { const E = earth(12); E.position.set(0, -15, -12); Wd.scene.add(E); c.E = E; const st = new THREE.Group(); Wd.scene.add(st); st.add(box(4, 0.6, 0.6, 0xd8d8d8, 0, 0, -1)); for (const s of [-1, 1]) st.add(box(3, 0.05, 1.4, 0x2a4a8a, s * 3.6, 0, -1)); c.A1 = K.astronaut(); c.A1.g.position.set(-0.6, -0.9, 0.2); c.A1.g.rotation.y = PI; c.A2 = K.astronaut(); c.A2.g.position.set(0.7, -0.9, 0.0); c.A2.g.rotation.y = PI - 0.2; st.add(c.A1.g, c.A2.g); c.st = st; };
pv.push([23, mk({ space: true, set: spaceSet, anim: (c, lt) => { pose2(c.A1, 'point gasp', lt); pose2(c.A2, 'hold', lt); c.E.rotation.y = lt * 0.03; }, cam: move([0.4, 0.2, -4.5], [0.3, 0.1, -4.0], [0, 0.3, 0]) })]);
const binoc = c => { if (!c.bn) { c.bn = new THREE.Group(); for (const x of [-0.06, 0.06]) c.bn.add(cyl(0.04, 0.04, 0.14, 0x222222, 8, x, 0, 0).rotateX(PI / 2)); c.bn.position.set(0, 0.22, 0.24); c.A2.head.add(c.bn); } };
pv.push([24, mk({ space: true, set: spaceSet, anim: (c, lt) => { pose2(c.A1, 'point', lt); pose2(c.A2, 'hold', lt); binoc(c); c.A2.lArm.rotation.x = c.A2.rArm.rotation.x = -2.0; }, cam: (Wd, lt) => look(Wd.camera, [1.2, 0.8, -2.4 + lt * 0.2], [0.6, 0.7, 0.0]) })]);
pv.push([25, mk(PS({ night: true, crowd: 30, react: (P, t) => pose2(P, 'gasp lookup', t), heli: true, anim: (c, lt) => { wiggle(c, lt, 1.0); c.heli.userData.rotor.rotation.y = lt * (40 - lt * 25); c.heli.position.set(-1 + lt * 2, 9 - lt * lt * 3, -3); c.heli.rotation.z = lt * 0.6; return { tint: 'rgba(10,20,60,0.2)' }; }, cam: move([4, 2.5, 8], [4, 2.8, 8.5], [0, 7, -3]) }))]);
const nail = (c, lt) => { const k = ease(clamp(lt / 0.9)); c.car.position.set(lerp(1.8, 0, k), 0, lerp(PK.lane - 1, PK.spot, k)); c.car.rotation.y = PI / 2 + sin(k * PI) * 0.45; };
pv.push([26, mk(PS({ night: true, crowd: 34, react: watch, anim: (c, lt) => { nail(c, lt); return { tint: 'rgba(10,20,60,0.2)' }; }, cam: move([0, 6, 6], [0, 5.5, 5.5], [0, 0.4, -4.4]) }))]);
const tape = (Wd, c) => { const t = box(0.12, 0.03, 0.3, 0xffd21f, -1.55, 0.05, -5.72); const s = signBoard('10 IN', 0.4, 0.16, '#ffd21f', '#111111'); s.rotation.x = -PI / 2 + 0.6; s.position.set(-1.55, 0.25, -6.0); Wd.scene.add(t, s); };
pv.push([27, mk(PS({ night: true, crowd: 30, react: watch, anim: (c, lt) => { carAt(0, PK.spot)(c); return { tint: 'rgba(10,20,60,0.2)' }; }, cam: move([4.8, 2.0, 0.8], [4.2, 1.8, 0.2], [0, 0.5, -4.6]) }))]);
pv.push([28, mk(PS({ night: true, crowd: 20, react: watch, set: (Wd, c, o) => { parkSet(Wd, c, o); tape(Wd, c); }, anim: (c) => { carAt(0, PK.spot)(c); return { tint: 'rgba(10,20,60,0.15)' }; }, cam: move([-0.9, 1.1, -7.6], [-1.1, 0.95, -7.2], [-1.55, 0.2, -5.6]) }))]);
pv.push([29, mk(PS({ night: true, crowd: 40, react: (P, t) => pose2(P, 'cheer', t), anim: (c) => { carAt(0, PK.spot)(c); return { tint: 'rgba(10,20,60,0.15)' }; }, cam: move([0, 3.2, 7], [0, 3.6, 8], [0, 1.2, -7]) }))]);
const outY = { Y: [() => YOU_P(), 0.8, -3.2, 0.3, 0] };
pv.push([30, mk(PS({ night: true, crowd: 30, react: (P, t) => pose2(P, 'cheer', t), driver: false, chars: outY, ps: { Y: 'happy armsup' }, anim: (c) => { carAt(0, PK.spot)(c); return { tint: 'rgba(10,20,60,0.15)' }; }, cam: move([2.2, 1.8, 1.8], [2.0, 1.8, 1.4], [0.6, 1.4, -3.6]) }))]);
const granny = { Y: outY.Y, G: [GRANNY, -2.4, -7.5, 0.6, 0] };
pv.push([31, mk(PS({ night: true, crowd: 24, react: (P, t) => pose2(P, 'gasp', t), driver: false, sticker: 'GRANNY', chars: granny, subj: 'G', ps: { Y: 'shock', G: 'walk angry point' }, anim: (c, lt) => { carAt(0, PK.spot)(c); c.G.g.position.x = -2.4 + lt * 1.2; c.G.g.position.z = -7.5 + lt * 1.4; return { tint: 'rgba(10,20,60,0.15)' }; }, cam: move([-0.5, 1.6, 0.5], [-0.6, 1.6, 0.1], [-1.4, 1.4, -6]) }))]);
pv.push([32, mk(PS({ night: true, crowd: 24, react: (P, t) => pose2(P, 'gasp', t), driver: false, sticker: 'GRANNY', chars: granny, ps: { Y: 'shock', G: 'angry point' }, anim: (c) => { carAt(0, PK.spot)(c); c.G.g.position.set(-1.0, 0, -5.9); return { tint: 'rgba(10,20,60,0.15)' }; }, cam: move([-2.2, 1.6, -1.6], [-2.0, 1.5, -1.9], [0.4, 1.0, -5.0]) }))]);
pv.push([33, mk(PS({ night: true, crowd: 20, driver: false, chars: outY, ps: { Y: 'sad' }, anim: (c) => { carAt(0, PK.spot)(c); return { tint: 'rgba(10,20,60,0.12)' }; }, cam: faceCam('Y', 1.8, 0.05, 0.2, 0.3) }))]);
pv.push([34, mk(PS({ night: true, crowd: 20, driver: false, chars: outY, ps: { Y: 'smug' }, anim: (c) => { carAt(0, PK.spot)(c); return { tint: 'rgba(10,20,60,0.12)' }; }, cam: faceCam('Y', 1.3, 0.0, -0.1, 0.3) }))]);
videos2.parallelpark = pv.map(([at, build]) => ({ at, build })); videos2.parallelpark.look = 'v2';

// =============================== HOT SAUCE / VOLCANO LARRY ===============================
const YOU_H = () => person2({ shirt: 0x8a5ac8, pants: 0x2a3550, hair: 0x8a5a2a, skin: 0xf1c9a5, shoe: 0xf2f2f2 });
const WAIT = () => person2({ shirt: 0xf2a0b8, dress: true, pants: 0xf2a0b8, hair: 0xc8501e, long: true, skin: 0xe0ac7e, apron: 0xffffff, shoe: 0xf2f2f2 });
const DN = (o = {}) => ({ set: (Wd, c, oo) => { K.diner(Wd, c, oo); if (oo.cust !== false) { c.cust = []; for (const [z, sh] of [[-1.8, 0x4f9a5a], [0.6, 0xe8b23a]]) { const P = person2({ shirt: sh, skin: 0xc68642, hair: 0x1a1a1a }); P.g.position.set(2.6, -0.2, z); P.g.rotation.y = -PI / 2 + 0.6; Wd.scene.add(P.g); c.cust.push(P); } } }, w: { fog: false, hemi: 2.2, sun: 1.4 }, ...o });
const BOOTH = { Y: [YOU_H, -0.75, -1.6, PI / 2, -0.45] };
const WAITER = { W: [WAIT, 0.35, -0.35, -2.4, 0] };
const custPose = p => (c, lt) => c.cust && c.cust.forEach(P => pose2(P, 'sit ' + p, lt));
const holdBottle = (c, tilt = 0) => { if (!c.hb) { c.bottle.visible = false; c.hb = K.bottle(); c.hb.scale.setScalar(0.9); c.hb.position.set(0, -0.12, 0.1); c.Y.rArm.userData.end.add(c.hb); } c.hb.rotation.x = tilt; };
const faceCol = (c, a, b, k) => c.Y.face(new THREE.Color(a).lerp(new THREE.Color(b), clamp(k)));
const smokeNose = S => { const ps = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshLambertMaterial({ color: 0x8a8a8a, transparent: true, flatShading: true })); S.add(m); ps.push({ m, ph: i / 14, s: i % 2 ? 1 : -1 }); } return (P, lt) => { const v = new THREE.Vector3(); P.head.getWorldPosition(v); const f = new THREE.Vector3(sin(P.g.rotation.y), 0, cos(P.g.rotation.y)); ps.forEach(p => { const k = (lt * 1.8 + p.ph) % 1; p.m.position.set(v.x + f.x * (0.22 + k * 0.7) + p.s * 0.03, v.y + 0.12 + k * 0.25, v.z + f.z * (0.22 + k * 0.7)); p.m.scale.setScalar(0.6 + k * 3); p.m.material.opacity = 1 - k; }); }; };
const hs = [];
hs.push([0, mk(DN({ chars: { ...BOOTH, ...WAITER }, ps: { W: 'walk' }, anim: (c, lt) => { custPose('talk')(c, lt); c.W.g.position.set(2.0 - lt * 1.0, 0, 0.6); c.W.g.rotation.y = -PI / 2; }, cam: move([-2.5, 2.6, 4.2], [-2.2, 2.4, 3.6], [0.6, 1.0, -1.2]) }))]);
hs.push([1, mk(DN({ chars: BOOTH, ps: { Y: 'happy' }, anim: custPose('talk'), cam: move([1.6, 1.8, 1.6], [1.3, 1.75, 1.0], [-0.6, 1.3, -1.6]) }))]);
const six = (Wd) => { const s = signBoard('6', 0.3, 0.3, '#c81e1e', '#ffffff'); s.position.set(-1.0, 1.55, -0.79); Wd.scene.add(s); };
hs.push([2, mk(DN({ chars: BOOTH, set: (Wd, c, oo) => { DN().set(Wd, c, oo); six(Wd); }, ps: { Y: 'smug' }, cam: move([-0.4, 1.7, 0.7], [-0.5, 1.65, 0.3], [-1.0, 1.5, -0.8]) }))]);
hs.push([3, mk(DN({ chars: BOOTH, ps: { Y: 'gasp' }, cam: move([0.55, 1.15, -0.6], [0.45, 1.05, -0.9], [0.15, 1.0, -1.4]) }))]);
hs.push([4, mk(DN({ chars: BOOTH, anim: () => ({ tint: 'rgba(200,40,10,0.15)' }), cam: move([0.35, 1.05, -0.9], [0.28, 1.02, -1.1], [0.15, 1.04, -1.4]) }))]);
const drop = (Wd, c, lt) => { if (!c.dp) { c.dp = blob(0.03, 0xc81e1e, 0.2, 1.3, -1.25, 1); Wd.scene.add(c.dp); } c.dp.position.y = Math.max(0.84, 1.3 - lt * lt * 1.6); };
hs.push([5, mk(DN({ chars: BOOTH, anim: (c, lt, d, Wd) => drop(Wd, c, lt), cam: move([0.55, 1.05, -0.6], [0.5, 1.0, -0.75], [0.2, 0.95, -1.3]) }))]);
hs.push([6, mk(DN({ chars: { ...BOOTH, ...WAITER }, subj: 'W', ps: { W: 'talk' }, cam: faceCam('W', 1.3, 0.05, 0.1, 0.2) }))]);
hs.push([7, mk(DN({ chars: { ...BOOTH, ...WAITER }, subj: 'W', ps: { W: 'point angry' }, cam: faceCam('W', 1.0, 0.0, -0.1, 0.2) }))]);
hs.push([8, mk(DN({ chars: BOOTH, ps: { Y: 'smug' }, anim: c => { holdBottle(c, 0); c.Y.rArm.rotation.x = -1.2; }, cam: move([1.0, 1.7, -0.2], [0.8, 1.65, -0.5], [-0.6, 1.3, -1.5]) }))]);
hs.push([10, mk(DN({ chars: BOOTH, ps: { Y: 'angry' }, anim: c => { holdBottle(c, 0); c.Y.rArm.rotation.x = -1.4; }, cam: faceCam('Y', 1.0, 0.0, 0.1, 0.2) }))]);
hs.push([11, mk(DN({ chars: { ...BOOTH, ...WAITER }, ps: { Y: 'drink', W: 'shock' }, anim: (c, lt) => { holdBottle(c, -0.6); c.Y.rArm.rotation.x = -2.7 - lt * 0.1; }, cam: move([0.9, 1.7, -0.4], [0.8, 1.7, -0.7], [-0.7, 1.6, -1.6]) }))]);
hs.push([12, mk(DN({ chars: BOOTH, ps: { Y: 'gasp shake' }, anim: (c, lt) => faceCol(c, 0xf1c9a5, 0xd83a2a, lt * 0.6), cam: faceCam('Y', 1.2, 0.0, 0, 0.2) }))]);
hs.push([13, mk(DN({ chars: BOOTH, ps: { Y: 'puff shake' }, anim: (c, lt) => faceCol(c, 0xe07050, 0xe01e1e, lt), cam: faceCam('Y', 1.0, 0.0, 0.15, 0.2) }))]);
hs.push([14, mk(DN({ chars: BOOTH, ps: { Y: 'shock' }, anim: (c, lt) => { c.Y.headMesh.material.emissive = new THREE.Color(0x44ff66); c.Y.face(0x66ff88); return { tint: 'rgba(5,10,40,0.55)' }; }, cam: faceCam('Y', 1.3, 0.0, -0.1, 0.25) }))]);
hs.push([15, mk(DN({ chars: BOOTH, ps: { Y: 'puff shake' }, anim: (c, lt, d, Wd) => { c.Y.face(0xe01e1e); (c.st ??= steam(Wd.scene))(c.Y, lt); }, cam: faceCam('Y', 1.5, 0.05, 0.5, 0.2) }))]);
hs.push([17, mk(DN({ chars: BOOTH, ps: { Y: 'puff' }, anim: (c, lt, d, Wd) => { c.Y.face(0xe01e1e); c.Y.g.updateMatrixWorld(true); (c.sm ??= smokeNose(Wd.scene))(c.Y, lt); }, cam: faceCam('Y', 1.4, 0.05, -0.5, 0.2) }))]);
hs.push([19, mk(DN({ chars: { ...BOOTH, ...WAITER }, ps: { Y: 'puff shake', W: 'scream' }, anim: (c, lt, d, Wd) => { c.Y.face(0xe01e1e); custPose('scream')(c, lt); const on = (lt * 4 | 0) % 2; c.alarm.material.color.set(on ? 0xff3a2a : 0x551010); (c.sm ??= smokeNose(Wd.scene))(c.Y, lt); return { tint: on ? 'rgba(255,40,20,0.18)' : null }; }, cam: move([-2.2, 2.4, 2.2], [-2.0, 2.3, 1.8], [0.8, 1.6, -2.0]) }))]);
hs.push([20, mk(DN({ chars: BOOTH, ps: { Y: 'puff shake' }, anim: (c, lt) => { c.Y.face(0xe01e1e); c.Y.g.position.y = -0.45 + Math.abs(sin(lt * 30)) * 0.04; }, cam: faceCam('Y', 1.2, -0.1, 0, 0.1) }))]);
const flame = S => { const ps = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08, 0), new THREE.MeshBasicMaterial({ color: i % 3 ? 0xff8a1e : 0xffd21f, transparent: true })); S.add(m); ps.push({ m, ph: i / 30, x: (sin(i * 7.3)) * 0.2, z: cos(i * 3.1) * 0.2 }); } return (pos, lt) => ps.forEach(p => { const k = (lt * 3 + p.ph) % 1; p.m.position.set(pos.x + p.x * (1 + k), pos.y - k * 1.5, pos.z + p.z * (1 + k)); p.m.scale.setScalar(1 + k * 2); p.m.material.opacity = 1 - k; }); };
hs.push([21, mk(DN({ chars: BOOTH, ps: { Y: 'fly scream' }, anim: (c, lt, d, Wd) => { c.Y.face(0xe01e1e); c.Y.g.rotation.y = 0; c.Y.g.position.y = -0.2 + lt * lt * 5; (c.fl ??= flame(Wd.scene))({ x: -0.75, y: c.Y.g.position.y + 0.1, z: -1.6 }, lt); return { flash: Math.max(0, 0.5 - lt * 2) }; }, cam: move([0.8, 1.0, 1.4], [0.9, 1.1, 1.6], [-0.75, 2.2, -1.6]) }))]);
const dinerOut = (Wd, c, o) => { const S = Wd.scene; ground(S, 160, '#9aa0a6', '#8a9096', 30); const b = new THREE.Group(); S.add(b); b.add(box(9, 4, 6, 0xd8e8e0, 0, 2, 0)); b.add(box(9.2, 0.4, 6.2, 0xc81e1e, 0, 4.1, 0)); for (let x = -3.5; x <= 3.5; x += 1.4) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); w.position.set(x, 1.9, 3.01); b.add(w); c.win = c.win || w; } const s = signBoard('DINER', 3, 0.9, '#c81e1e', '#ffffff'); s.position.set(0, 4.9, 2.5); b.add(s); b.add(box(0.12, 1, 0.12, 0x555555, -1, 4.5, 2.5)); b.add(box(0.12, 1, 0.12, 0x555555, 1, 4.5, 2.5)); for (const [x, col] of [[-6, 0x2f5a9a], [7, 0xc83a32], [10, 0xe8e8e8]]) { const C = K.car3(col); C.position.set(x, 0, 6); S.add(C); } for (let i = 0; i < 6; i++) S.add(tree2(-14 + i * 6, -8, 1.5, rng(i + 2))); for (const [x, y, z, sc] of [[-14, 20, -60, 3], [10, 24, -70, 3.5]]) S.add(cloud2(x, y, z, sc)); };
const debris = S => { const ps = []; const r = rng(3); for (let i = 0; i < 26; i++) { const m = box(0.4, 0.1, 0.4, i % 3 ? 0xc81e1e : 0xd8e8e0); S.add(m); ps.push({ m, v: new THREE.Vector3((r() - 0.5) * 6, 4 + r() * 6, (r() - 0.5) * 6), s: (r() - 0.5) * 8 }); } return (o, lt) => ps.forEach(p => { p.m.position.set(o.x + p.v.x * lt, o.y + p.v.y * lt - 5 * lt * lt, o.z + p.v.z * lt); p.m.rotation.set(p.s * lt, p.s * lt * 0.7, 0); }); };
hs.push([22, mk({ set: dinerOut, chars: { Y: [YOU_H, -1, 0, 0, 4] }, ps: { Y: 'fly scream' }, anim: (c, lt, d, Wd) => { c.Y.g.position.y = 4 + lt * 9; c.Y.face(0xe01e1e); (c.db ??= debris(Wd.scene))({ x: -1, y: 4.2, z: 0 }, lt); (c.fl ??= flame(Wd.scene))({ x: -1, y: c.Y.g.position.y + 0.1, z: 0 }, lt); }, cam: move([6, 2.5, 14], [5, 3.5, 15], [-1, 6, 0]) })]);
const sky = (Wd, c) => { const S = Wd.scene; S.background = new THREE.Color(0x7ab0e0); c.cl = []; const r = rng(8); for (let i = 0; i < 18; i++) { const cl = cloud2((r() - 0.5) * 16, (r() - 0.5) * 30, -4 - r() * 10, 1.5 + r() * 2); S.add(cl); c.cl.push([cl, cl.position.y]); } };
hs.push([23, mk({ set: sky, w: { fog: false }, chars: { Y: [YOU_H, 0, 0, 0, -1] }, ps: { Y: 'fly scream' }, anim: (c, lt, d, Wd) => { c.Y.face(0xe01e1e); c.cl.forEach(([cl, y0]) => cl.position.y = y0 - lt * 14); (c.fl ??= flame(Wd.scene))({ x: 0, y: -0.9, z: 0 }, lt); }, cam: move([0, 1.2, 6], [0, 1.0, 5.4], [0, 1.0, 0]) })]);
const splash = S => { const ps = []; const r = rng(5); for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), new THREE.MeshLambertMaterial({ color: 0xe8f4ff, transparent: true })); S.add(m); ps.push({ m, v: new THREE.Vector3((r() - 0.5) * 4, 3 + r() * 4, (r() - 0.5) * 4) }); } return (o, t) => ps.forEach(p => { const k = Math.max(0, t); p.m.visible = t > 0; p.m.position.set(o.x + p.v.x * k, o.y + p.v.y * k - 6 * k * k, o.z + p.v.z * k); p.m.material.opacity = Math.max(0, 1 - k); }); };
hs.push([24, mk({ set: K.ocean, w: { fogNear: 40, fogFar: 200 }, chars: { Y: [YOU_H, 0, 0, 0, 8] }, ps: { Y: 'flail scream' }, anim: (c, lt, d, Wd) => { c.waves(lt); const y = 8 - lt * lt * 14; c.Y.g.position.y = Math.max(-1.6, y); (c.sp ??= splash(Wd.scene))({ x: 0, y: 0, z: 0 }, lt - 0.72); }, cam: move([3, 2.5, 9], [3, 2.2, 8.5], [0, 2, 0], [0, 0.5, 0]) })]);
const whaleSet = (Wd, c, o) => { K.ocean(Wd, c, o); const Wh = K.whale(1.1); Wh.position.set(0, -0.6, -2); Wd.scene.add(Wh); c.wh = Wh; const nm = signBoard('DOUG', 1.6, 0.5, '#ffffff', '#1a3a5a'); nm.position.set(0, 1.75, 2.4); nm.rotation.x = -0.3; Wh.add(nm); };
hs.push([25, mk({ set: whaleSet, w: { fogNear: 40, fogFar: 200 }, chars: { Y: [YOU_H, 0.2, -1.0, 0, 1.0] }, ps: { Y: 'shock' }, anim: (c, lt) => { c.waves(lt); c.wh.position.y = -1.6 + Math.min(1, lt * 3) * 1.0; c.Y.g.position.y = c.wh.position.y + 1.6; c.wh.userData.tail.rotation.x = sin(lt * 3) * 0.3; }, cam: move([6, 2.4, 8], [5, 2.2, 7], [0, 0.6, -2]) })]);
hs.push([26, mk({ set: whaleSet, w: { fogNear: 40, fogFar: 200 }, anim: (c, lt) => { c.waves(lt); c.wh.position.y = -0.6; c.wh.rotation.y = 0.2; }, cam: move([2.2, 1.6, 8.0], [1.8, 1.4, 7.0], [0, 0.9, 1.5]) })]);
hs.push([27, mk({ set: whaleSet, w: { fogNear: 40, fogFar: 200 }, chars: { Y: [YOU_H, 0, 2.2, 0, 0] }, ps: { Y: 'flail scream' }, anim: (c, lt) => { c.waves(lt); c.wh.position.y = -0.6; c.wh.userData.mouth.scale.y = 1 + Math.max(0, 1 - lt * 2) * 8; c.Y.g.position.set(0, -0.2 + lt * 7 - lt * lt * 2, 2.2 + lt * 6); c.Y.g.rotation.x = lt * 4; }, cam: move([5, 2, 9], [6, 3, 11], [0, 1.5, 3]) })]);
hs.push([28, mk({ set: dinerOut, chars: { Y: [YOU_H, -2.0, 12, 0, 2] }, ps: { Y: 'flail scream' }, anim: (c, lt) => { c.Y.g.position.set(-2.1 + lt * 0.1, 2.2 - lt * 0.4, 12 - lt * 11); c.Y.g.rotation.x = -0.8; c.Y.g.rotation.y = PI; return { flash: lt > 0.75 ? 0.5 : 0 }; }, cam: move([3.5, 2.4, 10], [3.0, 2.2, 8.5], [-2.1, 1.9, 3]) })]);
const wet = c => { c.Y.face(0xe8b890); if (!c.drips) { c.drips = []; for (let i = 0; i < 8; i++) { const d = blob(0.02, 0x7ac8ff, 0, 0, 0, 0); c.Y.head.add(d); c.drips.push(d); } } };
hs.push([29, mk(DN({ chars: BOOTH, ps: { Y: 'sad' }, anim: (c, lt) => { wet(c); c.drips.forEach((d, i) => { const k = (lt * 1.5 + i / 8) % 1; d.position.set(-0.15 + (i % 4) * 0.1, 0.35 - k * 0.6, 0.12); }); c.Y.headMesh.material.color.offsetHSL(0, 0, 0); return { tint: 'rgba(40,120,200,0.1)' }; }, cam: faceCam('Y', 1.6, 0.05, 0.15, 0.3) }))]);
hs.push([30, mk(DN({ chars: BOOTH, ps: { Y: 'wave happy' }, cam: move([1.0, 1.7, -0.2], [0.8, 1.65, -0.5], [-0.6, 1.4, -1.5]) }))]);
const newBottle = c => { if (!c.nb) { c.nb = K.bottle(); c.nb.position.set(0, -0.1, 0.1); c.W.rArm.userData.end.add(c.nb); } c.W.rArm.rotation.x = -1.3; };
hs.push([31, mk(DN({ chars: { ...BOOTH, ...WAITER }, subj: 'W', ps: { W: 'shock' }, anim: newBottle, cam: faceCam('W', 1.4, 0.05, 0.2, 0.25) }))]);
hs.push([32, mk(DN({ chars: BOOTH, ps: { Y: 'happy' }, anim: c => { holdBottle(c, 0); c.Y.rArm.rotation.x = -1.3; }, cam: faceCam('Y', 1.6, 0.05, 0.2, 0.3) }))]);
hs.push([33, mk(DN({ chars: BOOTH, ps: { Y: 'smug' }, anim: c => { holdBottle(c, 0); c.Y.rArm.rotation.x = -1.3; }, cam: faceCam('Y', 1.2, 0.0, -0.1, 0.3) }))]);
videos2.hotsauce = hs.map(([at, build]) => ({ at, build })); videos2.hotsauce.look = 'v2';

// =============================== LUGGAGE / CARL ===============================
const YOU_L = () => person2({ shirt: 0xe07a3a, pants: 0x2a3550, hair: 0x2a1a10, skin: 0xe0ac7e, shoe: 0xf2f2f2 });
const BAGW = { tint: 'rgba(10,20,60,0.22)' };
const lugSet = (Wd, c, o) => { K.baggage(Wd, c, o); const S = Wd.scene;
  const ck = signBoard('2:00 AM', 1.3, 0.45, '#111111', '#ff4a3a'); ck.position.set(3.6, 3.7, -7.78); S.add(ck);
  const db = signBoard('BOSTON  6:15  DEPARTED', 3.4, 0.45, '#111111', '#ffd21f'); db.position.set(-5.2, 3.6, -7.78); S.add(db); c.db = db;
  const ct = new THREE.Group(); ct.position.set(6.2, 0, -4.6); S.add(ct); ct.add(box(2.2, 1.05, 0.7, 0x5a6a7a, 0, 0.52, 0)); ct.add(box(2.3, 0.06, 0.8, 0xe8e8e8, 0, 1.08, 0)); const ls = signBoard('LOST BAGGAGE', 2.0, 0.4, '#c81e1e', '#ffffff'); ls.position.set(0, 2.5, -0.2); ct.add(ls); ct.add(box(0.05, 1.4, 0.05, 0x666666, -0.8, 1.8, -0.2), box(0.05, 1.4, 0.05, 0x666666, 0.8, 1.8, -0.2));
  if (o.carl) { c.carl = K.suitcase(0x7a5a3a, { face: true, tag: 'CARL' }); S.add(c.carl); }
};
const LS = (o = {}) => ({ set: lugSet, w: { fog: false, hemi: 2.0 }, ...o });
const SIT = (x = 0, z = 0) => ({ Y: [YOU_L, x, z, 0, -0.4] });
const rideP = (c, P, d0, lt, sp = 0.9) => { const [x, z, a] = c.path(d0 + lt * sp); P.g.position.set(x, -0.4, z); P.g.rotation.y = a; };
const rideO = (c, O, d0, lt, sp = 0.9) => { const [x, z, a] = c.path(d0 + lt * sp); O.position.set(x, 0.46, z); O.rotation.y = a; };
const ride = (d0 = 2, sp = 0.9, extra) => (c, lt, d, Wd) => { c.belt(lt, sp); rideP(c, c.Y, d0, lt, sp); if (c.carl) rideO(c, c.carl, d0 + 0.75, lt, sp); if (extra) return extra(c, lt, d, Wd); return BAGW; };
const followY = (dx, dy, dz, ty = 0.9) => (Wd, lt, d, c) => { const p = c.Y.g.position; look(Wd.camera, [p.x + dx, dy, p.z + dz], [p.x + 0.3, ty, p.z]); };
const lg = [];
lg.push([0, mk(LS({ bags: 0, chars: { Y: [YOU_L, -0.4, 3.2, PI, 0] }, ps: { Y: 'walk' }, anim: (c, lt) => { c.belt(lt); c.Y.g.position.z = 3.2 - lt * 1.0; return BAGW; }, cam: move([0.4, 2.0, 7], [0.4, 1.9, 6.2], [0, 2.4, -7.8], [0, 2.0, -7.8]) }))]);
lg.push([1, mk(LS({ bags: 0, chars: { Y: [YOU_L, 2.5, 1.6, PI, 0] }, ps: { Y: 'sad' }, anim: c => { c.belt(0); return BAGW; }, cam: move([2.0, 1.9, 3.2], [2.1, 2.0, 2.8], [3.5, 3.0, -7.8]) }))]);
lg.push([2, mk(LS({ bags: 7, chars: { Y: [YOU_L, 0.5, 1.2, PI, 0] }, subj: 'Y', ps: { Y: 'lookup' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: move([-1.2, 1.2, 2.8], [-1.0, 1.1, 2.4], [0.5, 0.6, -0.6]) }))]);
lg.push([3, mk(LS({ bags: 0, chars: { Y: [YOU_L, 0.5, 1.2, 0, 0] }, ps: { Y: 'shock' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: move([-1.6, 1.6, 3.6], [-1.4, 1.5, 3.9], [0.3, 1.0, 0.6]) }))]);
const NP = { N: [() => person2({ shirt: 0x4f9a5a, pants: 0x3a3a3a, skin: 0xf1c9a5, hair: 0xb07a3a, long: true }), 6.0, -3.85, PI, 0], A: [() => person2({ shirt: 0x2a3a6a, cap: 0x2a3a6a, skin: 0x8d5524, hair: 0x111111 }), 6.3, -5.3, 0, 0] };
lg.push([4, mk(LS({ bags: 3, chars: NP, subj: 'N', ps: { N: 'talk', A: 'talk' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: move([3.8, 1.8, -1.2], [4.2, 1.7, -1.6], [6.1, 1.3, -4.4]) }))]);
lg.push([5, mk(LS({ bags: 3, chars: NP, subj: 'N', ps: { N: 'write', A: 'happy' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: move([9.0, 1.9, -2.2], [8.8, 1.85, -2.5], [6.0, 1.1, -4.2]) }))]);
const STAND = { Y: [YOU_L, 0.5, 1.0, 0, 0] };
lg.push([6, mk(LS({ chars: STAND, ps: { Y: 'smug' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: faceCam('Y', 1.5, 0.05, 0.2, 0.3) }))]);
lg.push([7, mk(LS({ chars: STAND, ps: { Y: 'point' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: move([2.2, 1.8, 3.8], [1.9, 1.7, 3.4], [0.3, 1.0, 0.6]) }))]);
lg.push([9, mk(LS({ chars: STAND, ps: { Y: 'smug' }, anim: (c, lt) => { c.belt(lt); return BAGW; }, cam: faceCam('Y', 1.0, 0.0, -0.1, 0.25) }))]);
lg.push([10, mk(LS({ bags: 5, chars: { Y: [YOU_L, 0.5, 0.2, PI, 0] }, ps: { Y: 'armsup' }, anim: (c, lt) => { c.belt(lt); c.Y.g.position.y = Math.min(0.46, lt * 0.8); c.Y.g.position.z = 0.2 - Math.min(0.6, lt * 0.8); c.Y.g.rotation.x = -0.4 * (1 - Math.min(1, lt)); return BAGW; }, cam: move([-1.8, 1.6, 3.2], [-1.6, 1.5, 2.8], [0.5, 0.9, -0.5]) }))]);
lg.push([11, mk(LS({ bags: 6, chars: SIT(), ps: { Y: 'happy wave' }, anim: ride(1.5), cam: followY(0.8, 1.6, 2.8, 0.8) }))]);
lg.push([12, mk(LS({ bags: 6, chars: SIT(), ps: { Y: 'happy' }, anim: ride(4.5, 2.2), cam: followY(0.2, 4.6, 2.2, 0.3) }))]);
lg.push([13, mk(LS({ bags: 6, chars: SIT(), ps: { Y: 'cheer' }, anim: ride(1.0, 1.6), cam: followY(-1.8, 1.4, 1.8) }))]);
lg.push([14, mk(LS({ bags: 6, chars: SIT(), ps: { Y: 'smug' }, anim: ride(1.8), cam: followY(-1.0, 1.3, 2.2) }))]);
lg.push([15, mk(LS({ bags: 6, chars: SIT(), ps: { Y: 'shock' }, anim: ride(0.8, 0.5), cam: move([-0.6, 1.5, 1.8], [-0.7, 1.55, 1.6], [-4.2, 2.6, -7.8]) }))]);
lg.push([16, mk(LS({ bags: 0, carl: true, chars: SIT(), ps: { Y: 'gasp' }, anim: ride(1.6), cam: followY(1.4, 1.2, 2.4, 0.7) }))]);
lg.push([17, mk(LS({ bags: 0, carl: true, chars: SIT(), ps: { Y: 'talk' }, anim: ride(1.6), cam: (Wd, lt, d, c) => { const p = c.carl.position; look(Wd.camera, [p.x + 0.2, 1.0, p.z + 1.7], [p.x + 0.05, 0.75, p.z]); } }))]);
const hug = (c) => { c.Y.lArm.rotation.z = -1.6; c.Y.lArm.rotation.x = -0.4; };
lg.push([18, mk(LS({ bags: 4, carl: true, chars: SIT(), ps: { Y: 'happy' }, anim: ride(1.6, 0.9, (c) => { hug(c); return BAGW; }), cam: followY(0.5, 1.5, 3.0, 0.8) }))]);
const bar = c => { if (!c.bar) { c.bar = box(0.16, 0.05, 0.07, 0xd8a85a, 0, -0.1, 0.06); c.Y.rArm.userData.end.add(c.bar); } };
lg.push([19, mk(LS({ bags: 4, carl: true, chars: SIT(), ps: { Y: 'give happy' }, anim: ride(1.6, 0.5, c => { bar(c); return BAGW; }), cam: followY(0.6, 1.3, 2.4, 0.8) }))]);
const beard = c => { if (!c.bd) { c.bd = box(0.3, 0.07, 0.08, 0x6a4422, 0, -0.17, 0.15); c.Y.head.add(c.bd); } };
const trash = (Wd, c, o) => { lugSet(Wd, c, o); for (let i = 0; i < 12; i++) Wd.scene.add(box(0.16, 0.02, 0.07, i % 2 ? 0xd8a85a : 0xc8c8c8, -2.5 + (i * 0.47) % 5, 0.02, 0.4 + (i * 0.31) % 0.8)); };
lg.push([20, mk(LS({ set: trash, bags: 2, carl: true, chars: SIT(), ps: { Y: 'sad' }, anim: ride(1.6, 0.6, c => { beard(c); return { tint: 'rgba(10,20,60,0.35)' }; }), cam: followY(0.6, 1.4, 2.6, 0.85) }))]);
lg.push([21, mk(LS({ bags: 2, carl: true, chars: SIT(), ps: { Y: 'gasp' }, anim: ride(-2.6, 0.9, c => { beard(c); return BAGW; }), cam: move([-2.2, 1.6, 2.8], [-2.6, 1.5, 2.4], [-4.0, 0.8, -1.4]) }))]);
const flapA = (c, lt) => c.flaps.forEach((f, i) => { f.rotation.z = Math.max(0, sin(lt * 6 + i)) * 0.7; });
lg.push([22, mk(LS({ bags: 2, carl: true, chars: SIT(), ps: { Y: 'scream flail' }, anim: ride(-1.6, 0.9, (c, lt) => { beard(c); flapA(c, lt); return BAGW; }), cam: move([-2.6, 1.4, 1.6], [-2.8, 1.3, 1.4], [-4.4, 0.8, -2]) }))]);
const tarmac = (Wd, c, o) => { const S = Wd.scene; S.background = new THREE.Color(0x0e1430); S.fog = new THREE.Fog(0x1a2040, 20, 90); ground(S, 200, '#3a3e46', '#34383f', 40); for (let x = -30; x <= 30; x += 4) S.add(box(2, 0.02, 0.2, 0xffd21f, x, 0.02, 4)); const P = K.planeModel(); P.rotation.y = PI / 2; P.position.set(4, 2.2, -6); S.add(P); S.add(box(0.1, 1.2, 1.0, 0x1a1a1a, 0, 1.6, -4.62));
  const rm = new THREE.Group(); rm.position.set(0, 0.45, -0.2); S.add(rm); const len = 4.6; const ang = Math.atan2(1.2, 4.4); const belt = box(1.1, 0.12, len, 0x2a2a2a, 0, 0, -len / 2); rm.add(belt); rm.rotation.x = ang; S.add(box(1.4, 0.6, 2.2, 0xffd21f, 0, 0.3, 0.4)); for (const z of [-0.4, 1.2]) for (const x of [-0.7, 0.7]) S.add(cyl(0.25, 0.25, 0.2, 0x111111, 10, x, 0.25, z).rotateZ(PI / 2));
  for (const [x, z] of [[-6, -1], [10, 2], [-9, 3]]) { const l = new THREE.PointLight(0xffc880, 8, 14); l.position.set(x, 4, z); S.add(l); S.add(cyl(0.08, 0.08, 4, 0x666666, 6, x, 2, z)); }
  c.carl = K.suitcase(0x7a5a3a, { face: true, tag: 'CARL' }); S.add(c.carl); c.rampY = z => 0.45 + (-z - 0.2) * Math.tan(ang) + 0.06; };
lg.push([23, mk({ set: tarmac, w: { hemi: 1.4, sun: 0.6 }, chars: { Y: [YOU_L, 0, 0.4, PI, -0.2] }, ps: { Y: 'flail' }, anim: (c, lt) => { const z = 0.2 - lt * 1.6; c.Y.g.position.set(0, c.rampY(z) - 0.86, z); c.carl.position.set(0, c.rampY(z - 0.7), z - 0.7); c.beardDone || (c.Y.head.add(box(0.3, 0.07, 0.08, 0x6a4422, 0, -0.17, 0.15)), c.beardDone = 1); }, cam: move([-4.0, 2.0, 2.5], [-3.6, 2.0, 2.2], [0, 1.2, -1.6]) })]);
lg.push([24, mk({ set: K.skyPlane, w: { fog: false }, anim: (c, lt) => { c.plane.position.set(0, sin(lt) * 0.3, lt * 3); c.plane.rotation.z = sin(lt * 0.8) * 0.06; }, cam: move([18, 3, 8], [17, 3.5, 4], [0, 0, 1]) })]);
const chair = () => { const g = new THREE.Group(); g.add(box(0.7, 0.06, 1.0, 0xc81e1e, 0, 0.35, 0)); const b = box(0.7, 0.06, 0.8, 0xffffff, 0, 0.7, -0.62); b.rotation.x = -0.6; g.add(b); for (const [x, z] of [[-0.3, 0.4], [0.3, 0.4], [-0.3, -0.4], [0.3, -0.4]]) g.add(box(0.04, 0.35, 0.04, 0xd8d8d8, x, 0.17, z)); const um = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.45, 8), new THREE.MeshLambertMaterial({ color: 0xffd21f })); um.position.set(0.6, 2.1, -0.2); g.add(um); g.add(cyl(0.03, 0.03, 2.1, 0xeeeeee, 6, 0.6, 1.05, -0.2)); return g; };
const ice = (Wd, c, o) => { K.snowland(Wd, c, o); const S = Wd.scene; const ch = chair(); ch.position.set(1.6, 0, -2.2); ch.rotation.y = -0.4; S.add(ch); c.chr = ch; c.bag = K.suitcase(0xb5763a, { shades: true, face: true }); c.bag.position.set(0, 0.38, 0.1); c.bag.rotation.x = -0.2; ch.add(c.bag); c.carl = K.suitcase(0x7a5a3a, { face: true, tag: 'CARL' }); c.carl.position.set(-1.0, 0, 0.6); S.add(c.carl);
  const sg = signBoard('ICELAND', 1.6, 0.4, '#1e2a4a', '#ffffff'); sg.position.set(-5, 3.6, -7.96); S.add(sg); };
const IW = { fogNear: 30, fogFar: 120, hemi: 1.6, sun: 0.9 };
const IY = { Y: [YOU_L, -1.4, 0.8, 0.6, 0] };
lg.push([25, mk({ set: ice, w: IW, chars: { Y: [YOU_L, -2.5, -4, 0.3, 0] }, ps: { Y: 'walk' }, anim: (c, lt) => { c.Y.g.position.z = -4 + lt * 1.4; c.Y.g.position.x = -2.5 + lt * 0.5; beardOn(c); c.carl.position.set(c.Y.g.position.x - 0.6, 0, c.Y.g.position.z + 0.1); }, cam: move([3, 2.4, 7], [2.6, 2.2, 6.4], [-2, 1.6, -5]) })]);
const beardOn = c => { if (!c.bd) { c.bd = box(0.3, 0.07, 0.08, 0x6a4422, 0, -0.17, 0.15); c.Y.head.add(c.bd); } };
lg.push([26, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'shock' }, anim: c => beardOn(c), cam: move([-0.8, 1.8, 3.4], [-0.6, 1.7, 3.0], [1.3, 0.9, -2.0]) })]);
lg.push([27, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'shock point' }, anim: c => beardOn(c), cam: move([-2.4, 2.2, 4.4], [-2.2, 2.0, 4.0], [0.6, 0.9, -1.4]) })]);
lg.push([28, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'gasp' }, anim: c => beardOn(c), cam: move([2.9, 1.6, 0.2], [2.7, 1.5, -0.2], [1.6, 0.6, -2.2]) })]);
const bagCam = (dist) => (Wd, lt, d, c) => { c.chr.updateMatrixWorld(true); const v = new THREE.Vector3(); c.bag.getWorldPosition(v); const k = dist * (1 - 0.15 * ease(clamp(lt / d))); look(Wd.camera, [v.x - 0.39 * k, v.y + 0.35, v.z + 0.92 * k], [v.x, v.y + 0.28, v.z]); };
lg.push([29, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'gasp' }, anim: c => beardOn(c), cam: bagCam(1.4) })]);
lg.push([30, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'shock' }, anim: (c, lt) => { beardOn(c); c.bag.rotation.z = sin(lt * 3) * 0.05; return { flash: Math.max(0, 0.25 - lt) }; }, cam: bagCam(0.95) })]);
lg.push([31, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'sad' }, anim: c => beardOn(c), cam: faceCam('Y', 1.6, 0.05, 0.2, 0.3) })]);
lg.push([32, mk({ set: ice, w: IW, chars: IY, ps: { Y: 'smug' }, anim: c => beardOn(c), cam: faceCam('Y', 1.2, 0.0, -0.1, 0.3) })]);
videos2.luggage = lg.map(([at, build]) => ({ at, build })); videos2.luggage.look = 'v2';
