// Style v2 ("look2"): slimmer, taller low-poly people with faceted heads, softer warm light,
// fuller sets with crowds. Used by videos that set `videos.<name>.look = 'v2'` (see videos2.js).
// Older videos never touch this file, so re-renders of them (ytclean/ytensure) stay identical.
import { THREE, W, H, box, blob, cyl, mat, ease, clamp, lerp } from './engine.js';
export { THREE };
const { sin, cos, PI } = Math;

export function rng(seed = 1) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

// ---------- world: soft warm daylight + haze ----------
export function world2(o = {}) {
  const scene = new THREE.Scene();
  const sky = new THREE.Color(o.sky ?? 0x9cc8e8);
  scene.background = skyTex(sky, o.skyTop);
  if (o.fog !== false) scene.fog = new THREE.Fog(o.fogColor ?? sky.clone().lerp(new THREE.Color(0xf4ead8), 0.55), o.fogNear ?? 18, o.fogFar ?? 75);
  scene.add(new THREE.HemisphereLight(o.hemiSky ?? 0xfff4e4, o.hemiGround ?? 0x8a7a68, o.hemi ?? 1.9));
  const sun = new THREE.DirectionalLight(o.sunColor ?? 0xffe6c4, o.sun ?? 2.1);
  sun.position.set(...(o.sunPos ?? [6, 11, 7])); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0015;
  const sc = sun.shadow.camera; const r = o.shadowR ?? 12; sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 0.5; sc.far = 60;
  scene.add(sun); scene.add(sun.target);
  const camera = new THREE.PerspectiveCamera(o.fov ?? 45, W / H, 0.1, 400);
  return { scene, camera, sun };
}
function skyTex(c, top) {
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#' + (top != null ? new THREE.Color(top) : c.clone().offsetHSL(0, 0.02, -0.1)).getHexString());
  g.addColorStop(0.65, '#' + c.getHexString());
  g.addColorStop(1, '#' + c.clone().lerp(new THREE.Color(0xfff6e8), 0.55).getHexString());
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function look(cam, p, q) { cam.position.set(...p); cam.lookAt(...q); }
// camera move from p0->p1 looking q0->q1 over the shot
export const move = (p0, p1, q0, q1 = q0) => (W, lt, d) => { const k = ease(clamp(lt / Math.max(d, 0.01))); look(W.camera, p0.map((v, i) => lerp(v, p1[i], k)), q0.map((v, i) => lerp(v, q1[i], k))); };

// ---------- people ----------
const SKINS = [0xf1c9a5, 0xe0ac7e, 0xc68642, 0x8d5524, 0xf6dcc0, 0xd9a066];
const SHIRTS = [0x3b6fd6, 0xd94a3b, 0x4f9a5a, 0xe8b23a, 0x8a5ac8, 0xf2f2f2, 0x5a6a7a, 0xe07a9a, 0x2a8a9a, 0xb5651d];
const PANTS = [0x232f4f, 0x3a3a3a, 0x5a4a3a, 0x2a3a5a, 0x6a6a72, 0x1e2a3a];
const HAIRS = [0x2a1a10, 0x5a3a22, 0x1a1a1a, 0x8a5a2a, 0xc8a050, 0x9a9a9a, 0xe8e8e8];

export function person2(o = {}) {
  const g = new THREE.Group();
  const skin = o.skin ?? 0xf1c9a5, shirt = o.shirt ?? 0x2f6fe0, pants = o.pants ?? 0x1f2a4a, shoe = o.shoe ?? 0xf2f2f2;
  const hair = o.hair === undefined ? 0x3a2414 : o.hair;
  const limb = (w, h, d, color, px, py, end, endH, endZ = 0) => {
    const p = new THREE.Group(); p.position.set(px, py, 0); g.add(p);
    p.add(box(w, h, d, color, 0, -h / 2, 0));
    const e = box(w * 1.08, endH, d * (endZ ? 1.9 : 1.05), end, 0, -h - endH / 2 + 0.01, endZ); p.add(e); p.userData.end = e; return p;
  };
  const lLeg = limb(0.17, 0.92, 0.19, pants, -0.11, 0.97, shoe, 0.08, 0.06);
  const rLeg = limb(0.17, 0.92, 0.19, pants, 0.11, 0.97, shoe, 0.08, 0.06);
  const torso = new THREE.Group(); torso.position.y = 0.95; g.add(torso);
  const torsoMesh = o.dress ? cyl(0.2, 0.36, 0.78, shirt, 7, 0, 0.36, 0) : box(0.46, 0.74, 0.25, shirt, 0, 0.37, 0);
  torso.add(torsoMesh);
  if (o.suit) { torso.add(box(0.12, 0.5, 0.02, 0xf2f2f2, 0, 0.46, 0.13)); torso.add(box(0.05, 0.4, 0.02, o.tie ?? 0xb02a2a, 0, 0.44, 0.145)); }
  const lArm = limb(0.12, 0.66, 0.13, o.sleeve ?? shirt, -0.3, 1.66, skin, 0.13);
  const rArm = limb(0.12, 0.66, 0.13, o.sleeve ?? shirt, 0.3, 1.66, skin, 0.13);
  g.add(box(0.1, 0.1, 0.1, skin, 0, 1.73, 0));
  const head = new THREE.Group(); head.position.y = 1.77; g.add(head);
  const hg = new THREE.CylinderGeometry(0.19, 0.155, 0.36, 7); hg.rotateY(PI / 7);
  const headMesh = new THREE.Mesh(hg, mat(skin, { unique: true })); headMesh.position.y = 0.18; headMesh.castShadow = true; head.add(headMesh);
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.11, 0.07, 7).rotateY(PI / 7), headMesh.material); jaw.position.y = -0.03; head.add(jaw);
  const fz = 0.172;
  const eyeL = box(0.035, 0.05, 0.02, 0x161210, -0.065, 0.21, fz), eyeR = box(0.035, 0.05, 0.02, 0x161210, 0.065, 0.21, fz);
  const mouth = box(0.08, 0.016, 0.02, 0x4a2418, 0, 0.08, fz - 0.01);
  const browC = o.brow ?? (hair ?? 0x6a5a4a);
  const browL = box(0.07, 0.016, 0.02, browC, -0.07, 0.27, fz), browR = box(0.07, 0.016, 0.02, browC, 0.07, 0.27, fz);
  head.add(eyeL, eyeR, mouth, browL, browR);
  if (o.smile) { mouth.scale.set(1.2, 1.4, 1); }
  if (hair != null && !o.bald) {
    const hc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 7).rotateY(PI / 7), mat(hair)); hc.position.y = 0.39; hc.castShadow = true; head.add(hc);
    head.add(box(0.36, 0.22, 0.08, hair, 0, 0.27, -0.15));
    if (o.long) head.add(box(0.38, 0.42, 0.1, hair, 0, 0.12, -0.15));
  }
  if (o.bald && hair != null) { head.add(box(0.06, 0.14, 0.26, hair, -0.18, 0.2, -0.02)); head.add(box(0.06, 0.14, 0.26, hair, 0.18, 0.2, -0.02)); }
  if (o.beard) { head.add(box(0.3, 0.14, 0.05, o.beard, 0, 0.02, 0.15)); }
  if (o.stache) head.add(box(0.14, 0.03, 0.03, o.stache, 0, 0.115, fz));
  if (o.cap != null) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 7).rotateY(PI / 7), mat(o.cap)); c.position.y = 0.4; head.add(c); head.add(box(0.26, 0.03, 0.16, o.cap, 0, 0.36, 0.22)); }
  if (o.apron != null) torso.add(box(0.4, 0.62, 0.02, o.apron, 0, 0.3, 0.135));
  g.scale.setScalar(o.scale ?? 1);
  const P = { g, head, headMesh, torso, torsoMesh, lArm, rArm, lLeg, rLeg, eyes: [eyeL, eyeR], mouth, brows: [browL, browR], skin };
  P.brow = a => { browL.rotation.z = -a; browR.rotation.z = a; browL.position.y = browR.position.y = 0.27 + Math.abs(a) * 0.04; };
  P.face = c => { headMesh.material.color.set(c); };
  P.off = Math.random() * 5;
  return P;
}
export function randomPerson(r, o = {}) {
  const pick = a => a[Math.floor(r() * a.length)];
  const female = r() < 0.45;
  return person2({ skin: pick(SKINS), shirt: pick(SHIRTS), pants: pick(PANTS), hair: pick(HAIRS), long: female && r() < 0.8, dress: female && r() < 0.25, shoe: r() < 0.5 ? 0xf2f2f2 : 0x2a2a2a, ...o });
}

// poses: space-separated words; call every frame (resets limbs first)
export function pose2(P, pose, t) {
  for (const a of [P.lArm, P.rArm, P.lLeg, P.rLeg]) a.rotation.set(0, 0, 0);
  P.head.rotation.set(0, 0, 0); P.torso.rotation.set(0, 0, 0);
  P.mouth.scale.set(1, 1, 1); P.brow(0);
  const blink = ((t + P.off) % 3.1) < 0.1; P.eyes.forEach(e => e.scale.y = blink ? 0.15 : 1);
  P.lArm.rotation.z = -0.08; P.rArm.rotation.z = 0.08;
  P.torso.scale.y = 1 + 0.015 * sin(t * 2.4 + P.off);
  for (const p of (pose || '').split(' ')) switch (p) {
    case 'walk': case 'run': {
      const f = p === 'run' ? 13 : 8, a = p === 'run' ? 0.95 : 0.55, s = sin(t * f + P.off);
      P.lLeg.rotation.x = s * a; P.rLeg.rotation.x = -s * a; P.lArm.rotation.x = -s * a * 0.9; P.rArm.rotation.x = s * a * 0.9;
      if (p === 'run') { P.torso.rotation.x = 0.15; P.lArm.rotation.x -= 0.4; P.rArm.rotation.x -= 0.4; }
      P.g.position.y = (P.g.userData.y0 || 0) + Math.abs(cos(t * f + P.off)) * (p === 'run' ? 0.07 : 0.03); break; }
    case 'happy': P.mouth.scale.set(1.5, 3, 1); P.brow(-0.15); break;
    case 'talk': P.mouth.scale.set(1.2, 1 + Math.abs(sin(t * 16)) * 3, 1); break;
    case 'shock': P.mouth.scale.set(1.6, 6, 1); P.brow(-0.35); P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5; break;
    case 'gasp': P.mouth.scale.set(1.4, 5, 1); P.brow(-0.3); break;
    case 'scream': P.mouth.scale.set(2.2, 9, 1); P.brow(-0.4); P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.lArm.rotation.x = -0.3; P.rArm.rotation.x = -0.3; break;
    case 'puff': P.mouth.scale.set(1.6, 0.8, 1); P.brow(0.3); P.head.scale.set(1 + 0.04 * sin(t * 30), 1, 1 + 0.04 * sin(t * 30)); break;
    case 'smug': P.mouth.scale.set(1.3, 1, 1); P.mouth.rotation.z = 0.2; P.brow(-0.12); break;
    case 'sad': P.mouth.scale.set(1.1, 1, 1); P.brow(0.35); P.head.rotation.x = 0.15; break;
    case 'cover': P.rArm.rotation.x = -2.7; P.rArm.rotation.z = 0.55; P.head.rotation.x = 0.2; break;
    case 'point': P.rArm.rotation.x = -1.5; break;
    case 'wave': P.rArm.rotation.z = 2.6 + sin(t * 10) * 0.35; break;
    case 'armsup': P.lArm.rotation.z = -2.8 + sin(t * 9) * 0.15; P.rArm.rotation.z = 2.8 - sin(t * 9) * 0.15; break;
    case 'fly': P.lArm.rotation.x = P.rArm.rotation.x = -3.0; P.lLeg.rotation.x = 0.25; P.rLeg.rotation.x = 0.1 + sin(t * 9) * 0.15; P.torso.rotation.x = 0; break;
    case 'flail': P.lArm.rotation.z = -1.8 + sin(t * 17) * 0.8; P.rArm.rotation.z = 1.8 - sin(t * 15) * 0.8; P.lLeg.rotation.x = sin(t * 13) * 0.7; P.rLeg.rotation.x = -sin(t * 13) * 0.7; break;
    case 'backup': { const s = sin(t * 7); P.lLeg.rotation.x = s * 0.4; P.rLeg.rotation.x = -s * 0.4; P.lArm.rotation.x = -1.0; P.rArm.rotation.x = -1.0; P.torso.rotation.x = -0.12; P.brow(-0.3); P.mouth.scale.set(1.4, 4, 1); break; }
    case 'hold': P.lArm.rotation.x = P.rArm.rotation.x = -1.1; P.lArm.rotation.z = 0.25; P.rArm.rotation.z = -0.25; break;
    case 'give': P.rArm.rotation.x = -1.4; break;
    case 'lookup': P.head.rotation.x = -0.35; break;
    case 'shake': P.g.rotation.z = sin(t * 40) * 0.03; break;
    case 'elbows': P.lArm.rotation.z = -0.75; P.rArm.rotation.z = 0.75; P.lArm.rotation.x = P.rArm.rotation.x = -0.5; break;
    case 'write': P.lArm.rotation.x = -1.1; P.rArm.rotation.x = -1.2 + sin(t * 14) * 0.15; P.rArm.rotation.z = -0.3; P.head.rotation.x = 0.3; break;
    case 'sit': P.lLeg.rotation.x = P.rLeg.rotation.x = -1.45; break;
    case 'sleep': P.eyes.forEach(e => e.scale.y = 0.12); P.head.rotation.z = 0.25; P.mouth.scale.set(0.8, 2, 1); break;
    case 'push': P.lArm.rotation.x = -1.2; P.lArm.rotation.z = 0.55 + sin(t * 9) * 0.12; P.brow(-0.4); P.mouth.scale.set(1.4, 0.8, 1); P.g.rotation.z = sin(t * 9) * 0.02; break;
    case 'pushR': P.rArm.rotation.x = -1.2; P.rArm.rotation.z = -0.55 - sin(t * 9) * 0.12; P.brow(-0.4); P.mouth.scale.set(1.4, 0.8, 1); P.g.rotation.z = -sin(t * 9) * 0.02; break;
    case 'eat': P.rArm.rotation.x = -2.3 + Math.abs(sin(t * 8)) * 0.5; P.rArm.rotation.z = 0.35; P.mouth.scale.set(1.3, 1 + Math.abs(sin(t * 16)) * 3, 1); break;
    case 'cry': P.mouth.scale.set(1.6, 3, 1); P.brow(0.4); P.lArm.rotation.x = P.rArm.rotation.x = -2.5; P.lArm.rotation.z = 0.4; P.rArm.rotation.z = -0.4; P.g.rotation.z = sin(t * 20) * 0.015; break;
    case 'cheer': P.lArm.rotation.z = -2.7 + sin(t * 12) * 0.3; P.rArm.rotation.z = 2.7 - sin(t * 12) * 0.3; P.mouth.scale.set(1.6, 5, 1); P.g.position.y = (P.g.userData.y0 || 0) + Math.abs(sin(t * 8)) * 0.12; break;
    case 'drive': P.lLeg.rotation.x = P.rLeg.rotation.x = -1.45; P.lArm.rotation.x = P.rArm.rotation.x = -1.25; P.lArm.rotation.z = 0.15 + sin(t * 3) * 0.2; P.rArm.rotation.z = -0.15 + sin(t * 3) * 0.2; break;
    case 'drink': P.rArm.rotation.x = -2.6; P.rArm.rotation.z = 0.45; P.head.rotation.x = -0.5; break;
  }
}

// a crowd of extras: returns update(t) that animates them (walkers move along x and wrap)
export function crowd(scene, n, area, seed = 3, o = {}) {
  const r = rng(seed); const ps = [];
  for (let i = 0; i < n; i++) {
    const P = randomPerson(r, o.style);
    const walk = r() < (o.walkers ?? 0.5); const dir = r() < 0.5 ? 1 : -1;
    const x = lerp(area[0], area[1], r()), z = lerp(area[2], area[3], r());
    P.g.position.set(x, 0, z); P.g.rotation.y = walk ? dir * PI / 2 : (r() - 0.5) * 2.2 + (o.faceY ?? 0);
    P.g.userData.y0 = 0; scene.add(P.g);
    ps.push({ P, walk, dir, x, sp: 0.8 + r() * 0.6, pose: walk ? 'walk' : ['talk', 'happy', '', 'point', 'hold'][Math.floor(r() * 5)] });
  }
  const upd = t => { for (const p of ps) { if (p.walk) { const w = area[1] - area[0]; p.P.g.position.x = area[0] + ((p.x - area[0] + p.dir * p.sp * t) % w + w) % w; } pose2(p.P, p.pose, t); if (o.react) o.react(p.P, t); } };
  upd.people = ps.map(p => p.P); return upd;
}

// ---------- props & sets ----------
export function signTex(text, bg, fg, w = 512, h = 128, font = 'Anton') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.font = `${Math.round(h * 0.66)}px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function signBoard(text, w, h, bg = '#2a4a3a', fg = '#f4ead0') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: signTex(text, bg, fg, 512, Math.round(512 * h / w)) })); return m;
}
function stripeTex(a, b, n = 8) { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const x = c.getContext('2d'); for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 256 / n, 0, 256 / n, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function tileTex(base, line, n = 8) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 256); x.strokeStyle = line; x.lineWidth = 3; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * 256 / n, 0); x.lineTo(i * 256 / n, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * 256 / n); x.lineTo(256, i * 256 / n); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
export function ground(scene, size = 120, base = '#c9c4ba', line = '#b4aea3', rep = 30) {
  const tx = tileTex(base, line); tx.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshLambertMaterial({ map: tx })); m.rotation.x = -PI / 2; m.receiveShadow = true; scene.add(m); return m;
}
export function facade(w, h, col, o = {}) {
  const g = new THREE.Group(); const r = o.r || rng(o.seed || 1);
  g.add(box(w, h, 2.5, col, 0, h / 2, -1.25));
  const win = new THREE.MeshLambertMaterial({ color: 0x7fa8c8 });
  const floors = Math.floor((h - 3) / 2.2);
  for (let f = 0; f < floors; f++) for (let i = 0; i < Math.max(1, Math.floor(w / 1.6)); i++) {
    const x = -w / 2 + 0.8 + i * (w - 1.6) / Math.max(1, Math.floor(w / 1.6) - 1 || 1);
    const y = 3.8 + f * 2.2; g.add(box(0.8, 1.2, 0.08, 0xf2eee6, x, y, 0.02)); const gl = box(0.66, 1.06, 0.06, 0, x, y, 0.06, win); g.add(gl);
  }
  // shopfront
  g.add(box(w * 0.86, 2.2, 0.06, 0x3a3a40, 0, 1.3, 0.02)); g.add(box(w * 0.8, 1.9, 0.05, 0, 0, 1.3, 0.06, win));
  if (o.awning) { const aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.08, 1.0), new THREE.MeshLambertMaterial({ map: stripeTex(o.awning, '#f4ead8', Math.round(w * 2)) })); aw.position.set(0, 2.65, 0.45); aw.rotation.x = 0.25; aw.castShadow = true; g.add(aw); }
  if (o.sign) { const s = signBoard(o.sign, Math.min(w * 0.7, 3.4), 0.5, o.signBg, o.signFg); s.position.set(0, 3.05, 0.08); g.add(s); }
  g.add(box(w + 0.1, 0.25, 2.6, new THREE.Color(col).offsetHSL(0, 0, -0.08).getHex(), 0, h + 0.12, -1.25));
  return g;
}
export function street2(scene, o = {}) {
  const z0 = o.z ?? -9; const r = rng(o.seed || 2);
  const cols = [0xc86a50, 0xe0c8a0, 0xb8c8d0, 0xd89a70, 0xe8e0d0, 0x9ab0a0, 0xc8a8b8];
  const aw = ['#2e6a4a', '#b03a3a', '#3a5a9a', '#c8902a', '#6a3a8a'];
  const names = o.names || ['BAKERY', 'FLOWERS', 'PIZZA', 'BOOKS', 'DELI', 'SHOES', 'CAFE', 'HARDWARE'];
  let x = -30, i = 0;
  while (x < 30) { const w = 4 + Math.floor(r() * 3), h = 6 + Math.floor(r() * 4) * 2.2; const f = facade(w, h, cols[i % cols.length], { r, awning: aw[i % aw.length], sign: names[i % names.length] }); f.position.set(x + w / 2, 0, z0); scene.add(f); x += w + 0.05; i++; }
  if (o.road === false) { for (let k = -26; k <= 26; k += 9) scene.add(tree2(k + 4, z0 + 2.4, 1.2, r)); return; }
  // sidewalk curb + road
  scene.add(box(80, 0.14, 0.3, 0xa8a49a, 0, 0.07, z0 + 6.2));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 9), new THREE.MeshLambertMaterial({ color: 0x55565c })); road.rotation.x = -PI / 2; road.position.set(0, 0.01, z0 + 10.8); road.receiveShadow = true; scene.add(road);
  for (let k = -40; k < 40; k += 4) scene.add(box(2, 0.02, 0.16, 0xe8d070, k, 0.02, z0 + 10.8));
  for (let k = -24; k <= 24; k += 8) { scene.add(cyl(0.06, 0.08, 3.6, 0x2a2a2a, 6, k, 1.8, z0 + 5.8)); scene.add(box(0.3, 0.2, 0.3, 0xf2e8c0, k, 3.6, z0 + 5.8)); }
  for (let k = -26; k <= 26; k += 9) scene.add(tree2(k + 4, z0 + 5.4, 1.2, r));
}
export function tree2(x, z, s = 1, r = Math.random) {
  const g = new THREE.Group(); g.add(cyl(0.1, 0.14, 1.6, 0x6a4a2a, 6, 0, 0.8, 0));
  const c = [0x4f8a3a, 0x5a9a42, 0x467e34][Math.floor(r() * 3)];
  g.add(blob(0.8, c, 0, 2.1, 0, 0)); g.add(blob(0.6, c, 0.35, 2.6, 0.1, 0)); g.add(blob(0.55, c, -0.3, 2.5, -0.1, 0));
  g.position.set(x, 0, z); g.scale.setScalar(s); return g;
}
export function cloud2(x, y, z, s = 1) { const g = new THREE.Group(); for (const [a, b, c, rr] of [[0, 0, 0, 1.2], [1.2, -0.2, 0.2, 0.9], [-1.2, -0.25, 0.1, 0.85], [0.5, 0.5, 0, 0.8]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x555555 })); m.position.set(a, b, c); g.add(m); } g.position.set(x, y, z); g.scale.setScalar(s); return g; }

// ---------- space ----------
export function space(o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05060c);
  const pts = []; const r = rng(9); for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(150); pts.push(v.x, v.y, v.z); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, sizeAttenuation: true })));
  scene.add(new THREE.AmbientLight(0x6a7a9a, 0.9)); const sun = new THREE.DirectionalLight(0xfff2e0, 3.0); sun.position.set(-8, 4, 6); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 500);
  return { scene, camera, sun };
}
export function earth(rad = 5) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 4), new THREE.MeshLambertMaterial({ color: 0x2f6fb8, flatShading: true })));
  const r = rng(4);
  for (let i = 0; i < 26; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * (0.12 + r() * 0.16), 1), new THREE.MeshLambertMaterial({ color: r() < 0.75 ? 0x5a9a4a : 0xc8b07a, flatShading: true })); m.position.copy(v.multiplyScalar(rad * 0.93)); m.scale.set(1, 1, 0.35); m.lookAt(0, 0, 0); g.add(m); }
  for (let i = 0; i < 22; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * (0.08 + r() * 0.1), 0), new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true })); m.position.copy(v.multiplyScalar(rad * 1.06)); m.scale.set(1.6, 1, 0.3); m.lookAt(0, 0, 0); g.add(m); }
  const atm = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.1, 32, 32), new THREE.MeshBasicMaterial({ color: 0x7ab8ff, transparent: true, opacity: 0.15, side: THREE.BackSide })); g.add(atm);
  return g;
}
