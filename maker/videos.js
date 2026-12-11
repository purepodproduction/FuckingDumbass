import {
  THREE, mat, box, blob, cyl, ease, clamp, lerp, person, couch, keys, textTexture, plane, bubble,
  cloud, tree, bird, lightning, newWorld, room, outside, look, fence, mailbox, gnome, sunSprite, flowers, fly as flyBug
} from './engine.js';

const SHIRT = 0x2f7de1, PANTS = 0x26355e, SKIN = 0xf1c27d;
const guy = (o = {}) => person({ shirt: SHIRT, pants: PANTS, skin: SKIN, hair: 0x5a3a22, cap: 0xe8483b, ...o });
const sin = Math.sin, PI = Math.PI;

function starTex(color = '#fff36b') {
  return textTexture((ctx, w, h) => {
    ctx.fillStyle = color; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? 60 : 220, a = i * PI / 4 - PI / 2; ctx.lineTo(w / 2 + r * Math.cos(a), h / 2 + r * Math.sin(a)); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }, 512, 512);
}
function sprite(tex, s = 1) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); sp.scale.set(s, s, s); return sp; }

/* =========================== COUCH =========================== */
function couchGuy(gray = 0) {
  const g = new THREE.Group();
  const c = couch(SHIRT); g.add(c);
  const P = guy();
  P.g.remove(P.head); P.head.position.set(0, 1.05, -0.42); P.head.scale.setScalar(1.25); g.add(P.head);
  // legs sticking out the front
  for (const x of [-0.85, 0.85]) {
    const leg = box(0.27, 0.27, 0.8, PANTS, x, 0.3, 0.75); g.add(leg);
    g.add(box(0.29, 0.3, 0.14, 0xf2f2f2, x, 0.3, 1.2));
  }
  g.add(box(1.05, 0.5, 0.06, 0x111111, 0, 0.36, 0.51));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.4), new THREE.MeshBasicMaterial({ map: barsTex() })); scr.position.set(0, 0.36, 0.545); g.add(scr);
  return { g, P, scr };
}
function livingRoomWithWife(withCobwebs) {
  const W = newWorld({ sky: 0x222222 });
  room(W.scene, 0xe8dcc6, 0xa8774d);
  const { g, P } = couchGuy(); W.scene.add(g);
  const wife = person({ shirt: 0xc93b4a, pants: 0xc93b4a, dress: true, hair: 0x3a2414, longHair: true, skin: 0xe0ac69, shoe: 0x222222 });
  wife.sit(); wife.g.position.set(0.72, -0.12, 0.1); W.scene.add(wife.g);
  wife.lArm.rotation.x = wife.rArm.rotation.x = -0.9;
  const bowl = cyl(0.25, 0.15, 0.15, 0xf4f4f4, 8, 0.72, 1.33, 0.75); W.scene.add(bowl);
  for (let i = 0; i < 6; i++) W.scene.add(box(0.08, 0.08, 0.08, 0xfff3c4, 0.62 + (i % 3) * 0.1, 1.43, 0.7 + (i > 2 ? 0.08 : 0)));
  // TV
  const tv = new THREE.Group(); tv.position.set(0, 0, 4.2); tv.rotation.y = PI; W.scene.add(tv);
  tv.add(box(1.8, 0.7, 0.6, 0x6b4a2e, 0, 0.35, 0));
  tv.add(box(2.2, 1.3, 0.12, 0x111111, 0, 1.4, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.1), new THREE.MeshBasicMaterial({ color: 0x66ccff })); scr.position.set(0, 1.4, 0.07); tv.add(scr);
  const tvLight = new THREE.PointLight(0x88ccff, 6, 8); tvLight.position.set(0, 1.5, 3.4); W.scene.add(tvLight);
  const lamp = box(0.12, 2.0, 0.12, 0x333333, 2.2, 1, -2.2); W.scene.add(lamp); W.scene.add(cyl(0.2, 0.4, 0.4, 0xf7e7b4, 8, 2.2, 2.1, -2.2));
  // calendar
  const cal = textTexture((ctx, w, h, n = 1) => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#d9342b'; ctx.fillRect(0, 0, w, 110);
    ctx.fillStyle = '#fff'; ctx.font = '80px Anton'; ctx.textAlign = 'center'; ctx.fillText('YEAR', w / 2, 88);
    ctx.fillStyle = '#111'; ctx.font = '300px Anton'; ctx.fillText(String(n), w / 2, 430);
  }, 512, 512);
  const calP = plane(1.0, 1.0, cal, -1.6, 2.7, -2.88, false); W.scene.add(calP);
  const webs = [];
  if (withCobwebs) {
    const webTex = textTexture((ctx, w, h) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5;
      for (let i = 0; i < 7; i++) { const a = i / 6 * PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * w, Math.sin(a) * h); ctx.stroke(); }
      for (let r = 80; r < w; r += 90) { ctx.beginPath(); ctx.arc(0, 0, r, 0, PI / 2); ctx.stroke(); }
    });
    for (const [x, y, z, ry, s] of [[-1.45, 1.35, 0.4, 0.4, 1.0], [1.45, 1.35, 0.2, -2.2, 1.0], [-0.35, 2.1, -0.4, 0, 0.8], [-4.9, 7.9, -2.9, 0, 3], [2.4, 2.1, -2.2, 0, 1]]) {
      const p = plane(s, s, webTex, x, y, z); p.rotation.set(PI, ry, 0); p.material.opacity = 0; W.scene.add(p); webs.push(p);
    }
  }
  return { W, g, P, wife, scr, tvLight, cal, webs };
}

const couchShots = [
  { at: 0, build() {
    const W = newWorld(); room(W.scene);
    const c = couch(0x3d8b4f); c.position.set(-0.3, 0, -2.2); W.scene.add(c);
    const P = guy(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g);
    const k = keys(); k.position.set(0, -0.12, 0.13); P.rArm.userData.end.add(k);
    P.rArm.rotation.x = -0.5;
    const q = bubble('?'); q.position.set(0.95, 3.15, 0.6); q.scale.setScalar(0.9); W.scene.add(q);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.blink(t); P.head.rotation.y = sin(t * 6) * 0.5;
      P.lArm.rotation.x = sin(t * 12) * 0.5; P.lArm.rotation.z = -0.25;
      P.rArm.rotation.x = -0.5 + sin(t * 12 + 1) * 0.15;
      P.lLeg.rotation.x = sin(t * 12) * 0.25; P.rLeg.rotation.x = -sin(t * 12) * 0.25;
      P.g.position.x = sin(t * 3) * 0.3;
      q.position.y = 3.15 + sin(t * 5) * 0.05;
      look(W.camera, [0, 2.0, lerp(7.0, 6.0, t / d)], [0, 1.9, 0]);
    } };
  } },
  { at: 2, build() {
    const W = newWorld(); room(W.scene);
    const P = guy(); P.g.position.set(-0.9, 0, 0.3); P.g.rotation.y = PI / 2; W.scene.add(P.g);
    const c = couch(0x3d8b4f); c.rotation.y = -PI / 2; W.scene.add(c);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp((t - 0.25) / (d - 0.4)));
      c.position.set(lerp(1.5, -0.55, k), lerp(0, 2.05, k), 0.3);
      c.scale.setScalar(lerp(1, 0.04, k)); c.rotation.z = k * 3;
      P.head.rotation.x = -0.35; P.mouth.scale.set(1.6, 7, 1); P.mouth.position.y = 0.14;
      P.lArm.rotation.x = P.rArm.rotation.x = -1.3 + sin(t * 20) * 0.1;
      P.blink(t);
      P.g.position.y = Math.abs(sin(t * 10)) * 0.05;
      look(W.camera, [0.4, 2.3, 8.2], [0.3, 1.7, 0]);
    } };
  } },
  { at: 5, build() {
    const W = newWorld(); room(W.scene);
    const P = guy(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g);
    P.torso.scale.set(2.2, 1.1, 2.4);
    P.torsoMesh.material = mat(SHIRT, { transparent: true, opacity: 0.35, unique: true }); P.torsoMesh.castShadow = false;
    P.lArm.position.x = -0.92; P.rArm.position.x = 0.92;
    const inner = couch(0x3d8b4f); inner.scale.setScalar(0.32); inner.position.set(0, 1.2, 0.5); W.scene.add(inner);
    const k = keys(); k.position.set(0, -0.12, 0.13); P.rArm.userData.end.add(k);
    const q = bubble('?'); q.position.set(1.0, 3.0, 0.5); q.scale.setScalar(0.85); W.scene.add(q);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.head.rotation.x = 0.5; P.blink(t);
      P.lArm.rotation.z = -0.4 + sin(t * 8) * 0.1; P.rArm.rotation.x = -0.4;
      P.g.rotation.y = sin(t * 2) * 0.2; inner.rotation.y = P.g.rotation.y;
      look(W.camera, [0, 2.3, lerp(6.6, 5.6, t / d)], [0, 1.8, 0]);
    } };
  } },
  { at: 7, build() {
    const W = newWorld(); room(W.scene);
    const { g, P } = couchGuy(); W.scene.add(g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.blink(t, 1); P.head.rotation.y = sin(t * 1.3) * 0.15;
      look(W.camera, [lerp(2.5, 0.8, t / d), 2.2, lerp(6, 4.5, t / d)], [0, 0.9, 0]);
    } };
  } },
  { at: 10, build() {
    const L = livingRoomWithWife(false);
    return { scene: L.W.scene, camera: L.W.camera, update(t, d) {
      const k = ease(clamp(t / 0.45));
      L.wife.g.position.y = lerp(0.9, -0.12, k); L.wife.g.position.z = lerp(1.2, 0.1, k);
      L.P.mouth.scale.set(1, lerp(1, 3, k), 1); L.P.blink(t); L.wife.blink(t, 0.7);
      L.P.head.rotation.y = 0.35;
      L.scr.material.color.setHSL((t * 0.7) % 1, 0.6, 0.6); L.tvLight.color.copy(L.scr.material.color);
      look(L.W.camera, [lerp(-2.6, -2.0, t / d), 2.4, 5.6], [0.3, 1.3, 0.3]);
    } };
  } },
  { at: 13, build() {
    const L = livingRoomWithWife(true);
    const hairMats = []; L.wife.head.traverse(m => { if (m.isMesh && m !== L.wife.headMesh && !L.wife.eyes.includes(m) && m !== L.wife.mouth) { m.material = mat(0x3a2414, { unique: true }); hairMats.push(m.material); } });
    return { scene: L.W.scene, camera: L.W.camera, update(t, d) {
      const k = clamp(t / (d - 0.2));
      const n = 1 + Math.floor(k * 10.99); L.cal.redraw(n);
      hairMats.forEach(m => m.color.lerpColors(new THREE.Color(0x3a2414), new THREE.Color(0xdddddd), k));
      L.webs.forEach(w => w.material.opacity = k);
      L.P.mouth.scale.set(1, 3, 1); L.P.blink(t);
      L.wife.g.rotation.x = -0.05 * k; L.wife.head.rotation.x = 0.25 * k;
      L.scr.material.color.setHSL((t * 3) % 1, 0.6, 0.6); L.tvLight.color.copy(L.scr.material.color);
      L.W.hemi.intensity = lerp(2.2, 1.0, k);
      look(L.W.camera, [lerp(-2.2, -1.2, t / d), 2.5, 5.2], [-0.4, 1.4, -0.5]);
    } };
  } },
  { at: 15, build() {
    const L = livingRoomWithWife(true);
    L.webs.forEach(w => w.material.opacity = 1);
    L.wife.head.traverse(m => { if (m.isMesh && m !== L.wife.headMesh && !L.wife.eyes.includes(m) && m !== L.wife.mouth) m.material = mat(0xdddddd); });
    const arm = new THREE.Group(); arm.position.set(1.45, 0.75, 0.25); L.W.scene.add(arm);
    arm.add(box(0.5, 0.2, 0.22, SHIRT, 0.25, 0, 0)); arm.add(box(0.2, 0.2, 0.2, SKIN, 0.55, 0, 0));
    const k = keys(); k.position.set(0.6, -0.08, 0.12); k.scale.setScalar(1.3); arm.add(k);
    const st = sprite(starTex(), 0.25); st.position.set(1.95, 0.95, 0.6); L.W.scene.add(st);
    const st2 = sprite(starTex(), 0.15); st2.position.set(2.25, 0.6, 0.5); L.W.scene.add(st2);
    return { scene: L.W.scene, camera: L.W.camera, update(t, d) {
      k.rotation.z = sin(t * 9) * 0.25;
      st.material.rotation = t * 2; st.scale.setScalar(0.18 + 0.08 * Math.abs(sin(t * 6)));
      st2.material.rotation = -t * 3; st2.scale.setScalar(0.1 + 0.06 * Math.abs(sin(t * 7 + 1)));
      L.W.hemi.intensity = 1.2;
      look(L.W.camera, [lerp(3.2, 2.7, t / d), 1.3, lerp(2.4, 2.0, t / d)], [1.8, 0.8, 0.3]);
    } };
  } },
  { at: 18, build() {
    const L = livingRoomWithWife(true);
    L.webs.forEach(w => w.material.opacity = 1);
    L.wife.head.traverse(m => { if (m.isMesh && m !== L.wife.headMesh && !L.wife.eyes.includes(m) && m !== L.wife.mouth) m.material = mat(0xdddddd); });
    return { scene: L.W.scene, camera: L.W.camera, update(t, d) {
      L.P.blink(t + 2.0); L.P.mouth.scale.set(1.2, 1, 1); L.W.hemi.intensity = 1.3;
      L.P.head.rotation.y = 0;
      L.scr.material.color.setHSL((t * 0.5) % 1, 0.6, 0.6);
      look(L.W.camera, [-0.9, 1.7, lerp(3.2, 2.7, t / d)], [-0.1, 1.5, -0.4]);
    } };
  } },
];

/* =========================== WIFI =========================== */
function wifiTex(color = '#2f7de1') {
  return textTexture((ctx, w, h) => {
    ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineWidth = 34;
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(w / 2, h * 0.78, i * 95, -PI * 0.78, -PI * 0.22); ctx.stroke(); }
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(w / 2, h * 0.78, 30, 0, 7); ctx.fill();
  });
}
function deskScene(withGuy) {
  const W = newWorld(); room(W.scene, 0xc9d8e8, 0x8c6a4a);
  W.scene.add(box(3, 0.12, 1.4, 0x9b6b3f, 0, 1.3, 0));
  for (const [x, z] of [[-1.35, -0.6], [1.35, -0.6], [-1.35, 0.6], [1.35, 0.6]]) W.scene.add(box(0.12, 1.3, 0.12, 0x6e4a2a, x, 0.65, z));
  const lap = new THREE.Group(); lap.position.set(0, 1.36, 0.1); W.scene.add(lap);
  lap.add(box(1.0, 0.05, 0.7, 0x9aa0a6, 0, 0, 0));
  const lid = box(1.0, 0.7, 0.05, 0x9aa0a6, 0, 0.37, -0.36); lid.rotation.x = 0.15; lap.add(lid);
  // router on desk
  const r = box(0.6, 0.12, 0.4, 0x222222, 1.0, 1.42, -0.3); W.scene.add(r);
  W.scene.add(box(0.04, 0.5, 0.04, 0x222222, 0.8, 1.7, -0.45)); W.scene.add(box(0.04, 0.5, 0.04, 0x222222, 1.2, 1.7, -0.45));
  // chair
  const chair = new THREE.Group(); chair.position.set(0, 0, -1.3); W.scene.add(chair);
  chair.add(box(0.9, 0.12, 0.9, 0x333333, 0, 0.8, 0)); chair.add(box(0.9, 1.0, 0.12, 0x333333, 0, 1.35, -0.42));
  chair.add(cyl(0.06, 0.06, 0.75, 0x666666, 6, 0, 0.4, 0)); chair.add(box(0.8, 0.06, 0.12, 0x666666, 0, 0.05, 0)); chair.add(box(0.12, 0.06, 0.8, 0x666666, 0, 0.05, 0));
  let P = null;
  if (withGuy) { P = guy(); P.sit(); P.g.position.set(0, -0.06, -1.25); W.scene.add(P.g); }
  return { W, P, chair, lap };
}
function charredGuy() {
  const P = guy({ cap: null });
  P.recolor(0x2a2a2a);
  P.eyes.forEach(e => e.material = mat(0xffffff)); P.mouth.material = mat(0xffffff);
  for (let i = 0; i < 7; i++) {
    const s = box(0.07, 0.5, 0.07, 0x2a2a2a, -0.24 + i * 0.08, 0.9, (i % 2) * 0.1 - 0.05); s.rotation.z = (i - 3) * 0.12; P.head.add(s);
  }
  return P;
}
function hill(scene) {
  const h = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 6), mat(0x5cc85c)); h.position.y = -5.3; h.receiveShadow = true; scene.add(h);
  scene.add(box(80, 0.2, 80, 0x4fb44f, 0, -0.6, 0));
  scene.add(tree(-6, -8, 1.4)); scene.add(tree(7, -10, 1.8)); scene.add(tree(-9, -14, 2));
  const c1 = cloud(0xffffff, 6, 3); c1.position.set(-4, 9, -12); scene.add(c1);
  const c2 = cloud(0xffffff, 5, 7); c2.position.set(6, 11, -14); scene.add(c2);
}
function wifiArcs(P) {
  const arcs = [];
  for (let i = 1; i <= 3; i++) {
    const m = new THREE.MeshBasicMaterial({ color: 0x4fc3ff, transparent: true });
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.35 * i, 0.07, 4, 16, PI / 2), m);
    a.rotation.z = PI / 4; a.position.y = 1.15; P.head.add(a); arcs.push(a);
  }
  return t => arcs.forEach((a, i) => a.material.opacity = 0.25 + 0.75 * (Math.floor(t * 5) % 4 > i ? 1 : 0));
}

const wifiShots = [
  { at: 0, build() {
    const S = deskScene(true);
    const spin = textTexture((ctx, w, h, a = 0) => {
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 50); ctx.fill();
      for (let i = 0; i < 12; i++) { const ang = a + i * PI / 6; ctx.fillStyle = `rgba(40,40,40,${(i + 1) / 12})`; ctx.beginPath(); ctx.arc(w / 2 + Math.cos(ang) * 150, h / 2 + Math.sin(ang) * 150, 26, 0, 7); ctx.fill(); }
    });
    const sp = sprite(spin, 0.75); sp.position.set(0.55, 3.2, 0.2); S.W.scene.add(sp);
    return { scene: S.W.scene, camera: S.W.camera, update(t, d) {
      spin.redraw(Math.floor(t * 12) * PI / 6);
      S.P.blink(t); S.P.head.rotation.x = -0.15; S.P.head.rotation.z = sin(t * 2) * 0.12;
      S.P.lArm.rotation.x = -1.2 + Math.abs(sin(t * 18)) * 0.25; S.P.rArm.rotation.x = -1.2 + Math.abs(sin(t * 18 + 1.5)) * 0.25;
      S.P.mouth.scale.set(0.8, 1, 1);
      look(S.W.camera, [lerp(0.8, 0.4, t / d), 3.3, 3.8], [0, 2.1, -0.6]);
    } };
  } },
  { at: 2, build() {
    const W = newWorld(); outside(W.scene); W.scene.add(tree(-5, -6), tree(5, -8, 1.4));
    const R = new THREE.Group(); W.scene.add(R);
    R.add(box(4, 0.8, 2.2, 0x1f1f1f, 0, 0.4, -0.6));
    for (let i = 0; i < 5; i++) R.add(box(0.15, 0.1, 0.05, i % 2 ? 0x39ff6a : 0x39c0ff, -1.2 + i * 0.6, 0.55, 0.52));
    for (const x of [-1.4, 1.4]) R.add(cyl(0.18, 0.22, 26, 0x2a2a2a, 8, x, 13.8, -0.8));
    const P = guy(); P.g.position.set(1.4, 0.9, -0.35); W.scene.add(P.g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const y = lerp(0.9, 9, ease(t / d)); P.g.position.y = y;
      P.lArm.rotation.x = PI + sin(t * 10) * 0.35; P.rArm.rotation.x = PI - sin(t * 10) * 0.35;
      P.lArm.rotation.z = -0.15; P.rArm.rotation.z = 0.15;
      P.lLeg.rotation.x = sin(t * 10) * 0.5; P.rLeg.rotation.x = -sin(t * 10) * 0.5;
      P.blink(t); P.head.rotation.x = -0.4;
      look(W.camera, [3.5, y + 2.2, 7], [0.6, y + 0.9, -0.5]);
    } };
  } },
  { at: 5, build() {
    const W = newWorld({ sky: 0x7fc8ff });
    for (let i = 0; i < 14; i++) { const c = cloud(0xffffff, 6, i + 2); c.position.set((i % 5 - 2) * 3.4 + (i % 2), -0.4 + (i % 3) * 0.2, -Math.floor(i / 5) * 3 + 1); W.scene.add(c); }
    W.scene.add(cyl(0.18, 0.18, 6, 0x2a2a2a, 8, 0, -2, 0));
    const P = guy(); P.g.position.set(0, 0.9, 0.2); W.scene.add(P.g);
    const wf = sprite(wifiTex('#ffffff'), 2.2); wf.position.set(1.6, 7, -2); W.scene.add(wf);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.rArm.rotation.x = PI + sin(t * 8) * 0.1; P.rArm.rotation.z = 0.35 + sin(t * 4) * 0.1;
      P.lArm.rotation.x = PI; P.lArm.rotation.z = -0.15;
      P.lLeg.rotation.x = -0.3; P.head.rotation.x = -0.5; P.head.rotation.y = 0.3; P.blink(t);
      P.rArm.userData.end.scale.setScalar(1 + 0.1 * sin(t * 15));
      wf.position.y = 7 + sin(t * 2) * 0.2;
      look(W.camera, [lerp(-3.5, -2.6, t / d), 1.0, 6.4], [0.3, 3.2, 0]);
    } };
  } },
  { at: 7, build() {
    const W = newWorld({ sky: 0x7fc8ff });
    const c = cloud(0xffffff, 8, 11); c.scale.set(1.6, 1.2, 1.8); W.scene.add(c);
    for (let i = 0; i < 6; i++) { const cc = cloud(0xffffff, 5, i + 30); cc.position.set((i - 3) * 5, -3 - (i % 2) * 2, -8 - i); W.scene.add(cc); }
    const P = guy(); P.g.position.set(0, 0.6, 0.4); W.scene.add(P.g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const b = Math.abs(sin(t * 7)) * 0.25; P.g.position.y = 0.6 + b;
      P.lArm.rotation.x = P.rArm.rotation.x = PI; P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5;
      P.mouth.scale.set(2, 4, 1); P.blink(t);
      look(W.camera, [0, 2.4, lerp(7, 6, t / d)], [0, 1.9, 0]);
    } };
  } },
  { at: 9, build() {
    const W = newWorld({ sky: 0x2e3442, hemi: 1.0, sun: 1.0 });
    const c = cloud(0x9aa0aa, 8, 11); c.scale.set(1.6, 1.2, 1.8); W.scene.add(c);
    const top = cloud(0x4a4f5a, 9, 4); top.scale.set(2.2, 1.3, 1.5); top.position.set(0, 9.5, -1); W.scene.add(top);
    const P = guy(); P.g.position.set(0, 0.6, 0.4); W.scene.add(P.g);
    const C = charredGuy(); C.g.position.copy(P.g.position); C.g.visible = false; W.scene.add(C.g);
    const L = lightning(); L.position.set(0.1, 9.2, 0.4); L.scale.set(1, 1.05, 1); L.visible = false; W.scene.add(L);
    const T = 0.35;
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.lArm.rotation.x = P.rArm.rotation.x = PI; P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5; P.blink(t);
      C.lArm.rotation.x = C.rArm.rotation.x = PI; C.lArm.rotation.z = -0.5; C.rArm.rotation.z = 0.5;
      const hit = t > T; P.g.visible = !hit; C.g.visible = hit;
      L.visible = t > T && t < T + 0.35 && (Math.floor(t * 30) % 2 === 0);
      C.mouth.scale.set(1.5, 3, 1); C.blink(t, 1.5);
      const shake = hit && t < T + 0.6 ? 0.12 : 0;
      look(W.camera, [sin(t * 80) * shake, 3, 7.5], [0, 2.5, 0]);
      return { flash: hit ? Math.max(0, 1 - (t - T) / 0.35) : 0 };
    } };
  } },
  { at: 11, build() {
    const W = newWorld(); hill(W.scene);
    const C = charredGuy(); C.g.position.set(0, 0.62, 0); W.scene.add(C.g);
    const arcs = wifiArcs(C);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      C.lArm.rotation.x = C.rArm.rotation.x = PI; C.lArm.rotation.z = -0.45; C.rArm.rotation.z = 0.45;
      arcs(t); C.blink(t, 0.3);
      look(W.camera, [lerp(-1.5, -0.6, t / d), 2.0, lerp(8, 6.4, t / d)], [0, 2.6, 0]);
    } };
  } },
  { at: 13, build() {
    const W = newWorld(); hill(W.scene);
    const C = charredGuy(); C.g.position.set(0, 0.62, 0); W.scene.add(C.g);
    C.lArm.rotation.x = C.rArm.rotation.x = PI; C.lArm.rotation.z = -0.45; C.rArm.rotation.z = 0.45;
    const arcs = wifiArcs(C);
    const spots = [[-0.82, 2.7, 0], [0.82, 2.7, 0], [-0.62, 2.35, 0], [0.62, 2.35, 0], [0, 3.62, 0.15]];
    const cols = [0x3b6fd6, 0xe8483b, 0xf2c230, 0x6ad36a, 0xb05be0];
    const birds = spots.map((p, i) => {
      const b = bird(cols[i]); b.rotation.y = i === 4 ? PI / 2 : (i % 2 ? -PI / 2 : PI / 2); b.userData.ry = b.rotation.y; b.userData.to = p; b.userData.from = [p[0] * 6 + (i - 2) * 2, p[1] + 4, 3]; W.scene.add(b);
      const ph = box(0.16, 0.26, 0.02, 0x111111, 0, 0.3, 0.42); b.add(ph);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.22), new THREE.MeshBasicMaterial({ color: 0x9fe8ff })); scr.position.set(0, 0.3, 0.405); scr.rotation.y = PI; b.add(scr); b.userData.scr = scr;
      return b;
    });
    return { scene: W.scene, camera: W.camera, update(t, d) {
      arcs(t); C.blink(t, 0.9);
      birds.forEach((b, i) => {
        const k = ease(clamp((t - i * 0.12) / 0.6));
        const [fx, fy, fz] = b.userData.from, [tx, ty, tz] = b.userData.to;
        b.position.set(lerp(fx, tx, k), lerp(fy, ty, k), lerp(fz, tz, k));
        b.userData.wings.forEach((w, j) => w.rotation.z = k < 1 ? sin(t * 40) * 0.9 * (j ? 1 : -1) : 0);
        b.userData.scr.material.color.setHSL((t * 0.8 + i * 0.2) % 1, 0.7, 0.65);
        b.rotation.set(0, b.userData.ry + (k >= 1 ? sin(t * 3 + i) * 0.1 : 0), 0);
      });
      const a = lerp(-0.5, 0.5, t / d);
      look(W.camera, [sin(a) * 4.6, 3.0, Math.cos(a) * 4.6], [0, 2.7, 0]);
    } };
  } },
  { at: 16, build() {
    const S = deskScene(false);
    const ok = textTexture((ctx, w, h) => {
      ctx.fillStyle = '#2ecc71'; ctx.beginPath(); ctx.roundRect(10, 10, w - 20, h - 20, 50); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 50; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(130, 270); ctx.lineTo(220, 360); ctx.lineTo(390, 160); ctx.stroke();
    });
    const sp = sprite(ok, 0.75); sp.position.set(0.55, 3.2, 0.2); S.W.scene.add(sp);
    return { scene: S.W.scene, camera: S.W.camera, update(t, d) {
      S.chair.rotation.y = t * 1.2;
      sp.scale.setScalar(0.75 * (1 + 0.15 * Math.max(0, 1 - t / 0.2)));
      look(S.W.camera, [lerp(0.8, 0.4, t / d), 3.3, 3.8], [0, 2.1, -0.6]);
    } };
  } },
  { at: 18, build() {
    const W = newWorld(); hill(W.scene);
    const C = charredGuy(); C.g.position.set(0, 0.62, 0); W.scene.add(C.g);
    C.lArm.rotation.x = C.rArm.rotation.x = PI; C.lArm.rotation.z = -0.45; C.rArm.rotation.z = 0.45;
    const arcs = wifiArcs(C);
    const b = bird(0xb05be0); b.position.set(0.05, 3.62, 0.15); b.rotation.y = 0.6; W.scene.add(b);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      arcs(t); C.blink(t + 2.4);
      look(W.camera, [0, 3.3, lerp(3.8, 3.2, t / d)], [0, 3.15, 0]);
    } };
  } },
];

/* =========================== FRIDGE =========================== */
function snow(scene, n = 180) {
  const flakes = []; const m = mat(0xffffff);
  for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), m); f.userData.s = [((i * 7919) % 100) / 100, ((i * 104729) % 100) / 100, ((i * 1299709) % 100) / 100]; scene.add(f); flakes.push(f); }
  return t => flakes.forEach(f => { const [a, b, c] = f.userData.s; f.position.set((a - 0.5) * 10 + sin(t * 2 + a * 9) * 0.2, 6 - ((t * (0.8 + b) + c * 6) % 6.5), (b - 0.5) * 6); });
}
function fridge() {
  const g = new THREE.Group(); const C = 0xf3f5f7;
  g.add(box(1.7, 3.2, 0.1, C, 0, 1.6, -0.6)); g.add(box(0.1, 3.2, 1.3, C, -0.8, 1.6, 0)); g.add(box(0.1, 3.2, 1.3, C, 0.8, 1.6, 0));
  g.add(box(1.7, 0.1, 1.3, C, 0, 3.15, 0)); g.add(box(1.7, 0.1, 1.3, C, 0, 0.05, 0));
  const inner = box(1.5, 3.0, 0.05, 0xdff3ff, 0, 1.6, -0.54); inner.material = new THREE.MeshBasicMaterial({ color: 0xdff3ff }); g.add(inner);
  for (const y of [1.0, 2.0, 2.6]) g.add(box(1.5, 0.04, 1.0, 0xcfe9f7, 0, y, -0.05));
  g.add(box(0.3, 0.4, 0.3, 0xf2c230, -0.45, 2.25, -0.2)); g.add(cyl(0.12, 0.12, 0.45, 0x6ad36a, 8, 0.45, 2.85, -0.2));
  const door = new THREE.Group(); door.position.set(-0.85, 0, 0.66); g.add(door);
  door.add(box(1.7, 3.2, 0.12, C, 0.85, 1.6, 0)); door.add(box(0.08, 1.2, 0.1, 0x9aa0a6, 1.5, 1.9, 0.1));
  const light = new THREE.PointLight(0xdff3ff, 5, 4); light.position.set(0, 2.6, 0.3); g.add(light);
  return { g, door, light };
}
function kitchen(W) {
  room(W.scene, 0xf3e3b8, 0x9fb7c9);
  W.scene.add(box(4, 1.5, 1.2, 0xb5784a, 3.2, 0.75, -2.3)); W.scene.add(box(4, 0.1, 1.3, 0xeeeeee, 3.2, 1.55, -2.3));
}
function popsicle(P) {
  const g = new THREE.Group(); g.add(P.g); P.g.position.y = 0.4;
  P.lArm.rotation.z = 0.6; P.rArm.rotation.z = -0.6; P.lArm.rotation.x = P.rArm.rotation.x = -0.9;
  const ice = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.1, 1.0), new THREE.MeshLambertMaterial({ color: 0x9ee6ff, transparent: true, opacity: 0.55, flatShading: true }));
  ice.position.y = 1.85; g.add(ice);
  g.add(box(0.3, 1.5, 0.12, 0xd8b07a, 0, -0.35, 0));
  return g;
}

const fridgeShots = [
  { at: 0, build() {
    const W = newWorld({ sky: 0xb4c6d8, sun: 1.4 }); outside(W.scene, 0xeef4fa);
    for (const [x, z, s] of [[-3, -4, 1.3], [3.5, -6, 1.6], [-6, -9, 2]]) { const tr = tree(x, z, s); tr.children[1].material = mat(0xffffff); W.scene.add(tr); }
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0); P.g.position.z = 0.5; W.scene.add(P.g);
    P.lArm.userData.end.material = P.rArm.userData.end.material = mat(0xaed4f0);
    const fall = snow(W.scene);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      fall(t);
      P.g.position.x = sin(t * 70) * 0.04;
      P.lArm.rotation.x = P.rArm.rotation.x = -1.1; P.lArm.rotation.z = 0.9; P.rArm.rotation.z = -0.9;
      P.mouth.scale.set(1.5, 1 + Math.abs(sin(t * 40)) * 2, 1); P.blink(t);
      P.lLeg.rotation.z = 0.08; P.rLeg.rotation.z = -0.08;
      look(W.camera, [0, 2.0, lerp(6.4, 5.2, t / d)], [0, 1.6, 0]);
    } };
  } },
  { at: 2, build() {
    const W = newWorld(); kitchen(W);
    const F = fridge(); F.g.position.set(0, 0, -2.0); W.scene.add(F.g); F.door.rotation.y = -1.9;
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0); W.scene.add(P.g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp(t / (d * 0.85)));
      P.g.position.set(0, lerp(0, 0.12, k), lerp(1.2, -2.05, k));
      P.g.scale.set(lerp(1, 0.85, k), lerp(1, 0.97, k), lerp(1, 0.75, k));
      P.lLeg.rotation.x = sin(t * 12) * 0.4 * (1 - k); P.rLeg.rotation.x = -sin(t * 12) * 0.4 * (1 - k);
      P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3; P.blink(t);
      P.mouth.scale.set(1.3, 1.5, 1);
      look(W.camera, [3.4, 2.4, 4.4], [0, 1.6, -1]);
    } };
  } },
  { at: 5, build() {
    const W = newWorld(); kitchen(W);
    const F = fridge(); F.g.position.set(0, 0, -2.0); W.scene.add(F.g);
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0); P.g.position.set(0, 0.12, -2.05); P.g.scale.set(0.85, 0.97, 0.75); W.scene.add(P.g);
    P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3;
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp(t / 0.9));
      F.door.rotation.y = lerp(-1.9, 0, k);
      F.light.intensity = k > 0.97 ? 0 : 5;
      const sh = k >= 1 && t < 1.6 ? sin(t * 60) * 0.03 : 0; F.g.rotation.z = sh;
      P.rArm.rotation.x = -lerp(0.2, 1.2, k); P.blink(t);
      look(W.camera, [lerp(1.6, 0.8, t / d), 2.2, lerp(4.8, 3.8, t / d)], [0, 1.7, -1.8]);
    } };
  } },
  { at: 8, build() {
    const W = newWorld({ sky: 0xff9ec7 });
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0);
    const pop = popsicle(P); W.scene.add(pop);
    const st = sprite(starTex('#ffffff'), 0.5); st.position.set(1.0, 3.3, 0.6); W.scene.add(st);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      pop.rotation.y = sin(t * 1.5) * 0.6; pop.position.y = sin(t * 2) * 0.1;
      st.material.rotation = t * 2;
      look(W.camera, [0, 1.6, lerp(7.2, 6.2, t / d)], [0, 1.3, 0]);
    } };
  } },
  { at: 10, build() {
    const W = newWorld(); outside(W.scene); W.scene.add(tree(-4, -5), tree(4, -7, 1.4));
    const K = person({ shirt: 0xf28c28, pants: 0x3b6fd6, hair: 0x2b1a10, skin: 0xd9a066, scale: 0.75 }); K.g.position.set(0, 0, 0); W.scene.add(K.g);
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0);
    const pop = popsicle(P); pop.scale.setScalar(0.24); pop.position.set(0.08, 1.05, 0.78); W.scene.add(pop);
    const tongue = box(0.16, 0.05, 0.4, 0xff6f91, 0, 0.13, 0.4); K.head.add(tongue);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      K.rArm.rotation.x = -1.5; K.rArm.rotation.z = -0.15;
      const lk = Math.abs(sin(t * 7));
      tongue.scale.z = 0.4 + lk * 1.3; tongue.position.z = 0.3 + tongue.scale.z * 0.2;
      tongue.rotation.x = -0.4 * lk;
      K.mouth.scale.set(1.3, 2.5, 1); K.blink(t);
      K.head.rotation.y = 0.15;
      look(W.camera, [lerp(2.6, 2.1, t / d), 1.75, 2.4], [0.1, 1.55, 0.3]);
    } };
  } },
  { at: 12, build() {
    const W = newWorld(); outside(W.scene); W.scene.add(tree(-4, -5), tree(4, -7, 1.4));
    const K = person({ shirt: 0xf28c28, pants: 0x3b6fd6, hair: 0x2b1a10, skin: 0xd9a066, scale: 0.75 }); W.scene.add(K.g);
    K.headMesh.material = mat(0xd9a066, { unique: true });
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0);
    const pop = popsicle(P); pop.scale.setScalar(0.24); pop.rotation.z = PI / 2; pop.position.set(0.8, 0.12, 0.6); W.scene.add(pop);
    const shards = [];
    for (let i = 0; i < 9; i++) { const s = box(0.06, 0.3, 0.06, 0xbff0ff, -0.25 + (i % 5) * 0.12, 0.7, -0.1 + Math.floor(i / 5) * 0.2); s.rotation.z = (i - 4) * 0.15; s.scale.y = 0; K.head.add(s); shards.push(s); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = clamp(t / 0.8);
      K.lArm.rotation.x = K.rArm.rotation.x = -2.9; K.lArm.rotation.z = 0.55; K.rArm.rotation.z = -0.55;
      K.headMesh.material.color.lerpColors(new THREE.Color(0xd9a066), new THREE.Color(0x7ec8f0), k);
      shards.forEach(s => s.scale.y = k);
      K.mouth.scale.set(1.8, 3, 1); K.mouth.position.y = 0.12; K.eyes.forEach(e => e.scale.set(1.4, 1.4, 1));
      K.g.position.x = sin(t * 60) * 0.03; K.g.position.y = Math.abs(sin(t * 9)) * 0.12;
      look(W.camera, [lerp(0.5, 0.2, t / d), 1.6, lerp(3.6, 3.0, t / d)], [0.2, 1.3, 0]);
    } };
  } },
  { at: 15, build() {
    const W = newWorld({ sky: 0x8fd3ff, sun: 3.2 }); outside(W.scene);
    W.scene.add(box(30, 0.05, 3, 0xb0b0b0, 0, 0.03, 0.5)); W.scene.add(box(30, 0.2, 0.3, 0x8a8a8a, 0, 0.1, 2.1));
    W.scene.add(box(30, 0.04, 6, 0x3a3a3a, 0, 0.02, 5.2));
    const sunB = blob(1.5, 0xffd92e, 3, 9, -10); sunB.material = new THREE.MeshBasicMaterial({ color: 0xffd92e }); W.scene.add(sunB);
    const puddle = cyl(1.5, 1.5, 0.03, 0x6ec6ff, 10, 0, 0.07, 0.5); W.scene.add(puddle);
    const P = guy({ cap: null }); P.sit(); P.g.position.set(0, -0.82, 0.3); W.scene.add(P.g);
    P.head.add(box(0.62, 0.14, 0.04, 0x111111, 0, 0.36, 0.31));
    const stick = box(0.12, 0.6, 0.04, 0xd8b07a, 1.0, 0.08, 1.1); stick.rotation.x = PI / 2; W.scene.add(stick);
    const steam = []; for (let i = 0; i < 14; i++) { const s = box(0.12, 0.12, 0.12, 0xffffff); s.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }); s.userData.p = i / 14; W.scene.add(s); steam.push(s); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      steam.forEach((s, i) => { const p = (t * 0.6 + s.userData.p) % 1; s.position.set(sin(i * 2.3) * 0.7 + sin(t * 3 + i) * 0.1, 0.3 + p * 3.0, 0.5 + Math.cos(i * 1.7) * 0.4); s.material.opacity = 1 - p; });
      P.lArm.rotation.x = P.rArm.rotation.x = -0.4; P.lArm.rotation.z = -0.9; P.rArm.rotation.z = 0.9;
      P.mouth.scale.set(2.2, 1.5, 1); P.head.rotation.x = -0.2;
      look(W.camera, [lerp(1.8, 1.2, t / d), 1.9, lerp(5.6, 4.8, t / d)], [0, 0.9, 0.3]);
    } };
  } },
  { at: 17, build() {
    const W = newWorld({ sky: 0x8fd3ff, sun: 3.2 }); outside(W.scene);
    W.scene.add(box(30, 0.05, 3, 0xb0b0b0, 0, 0.03, 0.5));
    const puddle = cyl(1.5, 1.5, 0.03, 0x6ec6ff, 10, 0, 0.07, 0.5); W.scene.add(puddle);
    const P = guy({ cap: null }); P.sit(); P.g.position.set(0, -0.82, 0.3); W.scene.add(P.g);
    P.head.add(box(0.62, 0.14, 0.04, 0x111111, 0, 0.36, 0.31));
    P.lArm.rotation.x = P.rArm.rotation.x = -0.4; P.lArm.rotation.z = -0.9; P.rArm.rotation.z = 0.9;
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.mouth.scale.set(2.2, 1.5, 1);
      look(W.camera, [0, 1.6, lerp(3.6, 3.1, t / d)], [0, 1.3, 0.3]);
    } };
  } },
];



/* =========================== EXTENSIONS (long cuts) =========================== */
let _bars = null;
function barsTex() {
  if (_bars) return _bars;
  _bars = textTexture((ctx, w, h) => {
    const cs = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
    cs.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * w / 7, 0, w / 7 + 1, h * 0.75); });
    ctx.fillStyle = '#111'; ctx.fillRect(0, h * 0.75, w, h * 0.25);
  }, 512, 256);
  return _bars;
}
function wordSprite(text, { bg = '#fff', fg = '#111', size = 1, w = 768, h = 320, font = 170, round = 60 } = {}) {
  const tex = textTexture((ctx, W, H) => {
    if (bg) { ctx.fillStyle = bg; ctx.strokeStyle = '#111'; ctx.lineWidth = 12; ctx.beginPath(); ctx.roundRect(12, 12, W - 24, H - 24, round); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = fg; ctx.font = `${font}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2, H / 2 + 8);
  }, w, h);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  sp.scale.set(size * w / h, size, 1); sp.userData.tex = tex; return sp;
}
function dog(color = 0xa86b32) {
  const g = new THREE.Group();
  g.add(box(0.5, 0.42, 0.95, color, 0, 0.58, 0));
  const head = new THREE.Group(); head.position.set(0, 0.88, 0.5); g.add(head);
  head.add(box(0.42, 0.4, 0.4, color, 0, 0.05, 0));
  head.add(box(0.24, 0.18, 0.24, 0xd9a066, 0, -0.04, 0.27));
  head.add(box(0.1, 0.08, 0.06, 0x111111, 0, 0.02, 0.4));
  head.add(box(0.06, 0.08, 0.03, 0x111111, -0.11, 0.12, 0.205)); head.add(box(0.06, 0.08, 0.03, 0x111111, 0.11, 0.12, 0.205));
  head.add(box(0.1, 0.24, 0.16, 0x5a3a1c, -0.25, 0.08, -0.02)); head.add(box(0.1, 0.24, 0.16, 0x5a3a1c, 0.25, 0.08, -0.02));
  for (const [x, z] of [[-0.17, 0.33], [0.17, 0.33], [-0.17, -0.33], [0.17, -0.33]]) g.add(box(0.13, 0.4, 0.13, color, x, 0.2, z));
  const tail = new THREE.Group(); tail.position.set(0, 0.72, -0.47); g.add(tail);
  const tm = box(0.08, 0.08, 0.38, color, 0, 0.1, -0.15); tm.rotation.x = 0.6; tail.add(tm);
  g.add(box(0.46, 0.08, 0.1, 0xd9342b, 0, 0.72, 0.46)); g.add(cyl(0.05, 0.05, 0.02, 0xffd21f, 8, 0, 0.64, 0.52)).children.at(-1).rotation.x = PI / 2;
  g.userData = { head, tail }; return g;
}
function money(s = 1) { const g = new THREE.Group(); g.add(box(0.5 * s, 0.03, 0.24 * s, 0x5fbf5f)); g.add(box(0.12 * s, 0.035, 0.12 * s, 0x2e8b3e)); return g; }
function eatShot(makeObj, fat) {
  return () => {
    const W = newWorld(); room(W.scene);
    const P = guy(); P.g.position.set(-0.9, 0, 0.3); P.g.rotation.y = PI / 2; W.scene.add(P.g);
    if (fat) P.torso.scale.set(1.8, 1.05, 1.9);
    const o = makeObj(); W.scene.add(o);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp((t - 0.25) / (d - 0.4)));
      o.position.set(lerp(1.5, -0.55, k), lerp(0, 2.05, k), 0.3);
      o.scale.setScalar(lerp(1, 0.04, k)); o.rotation.z = k * 3;
      P.head.rotation.x = -0.35; P.mouth.scale.set(1.6, 7, 1); P.mouth.position.y = 0.14;
      P.lArm.rotation.x = P.rArm.rotation.x = -1.3 + sin(t * 20) * 0.1;
      P.blink(t); P.g.position.y = Math.abs(sin(t * 10)) * 0.05;
      look(W.camera, [0.4, 2.3, 8.2], [0.3, 1.7, 0]);
    } };
  };
}
function tvObj() {
  const g = new THREE.Group();
  g.add(box(1.8, 0.7, 0.6, 0x6b4a2e, 0, 0.35, 0)); g.add(box(2.0, 1.2, 0.14, 0x111111, 0, 1.3, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), new THREE.MeshBasicMaterial({ map: barsTex() })); scr.position.set(0, 1.3, 0.08); g.add(scr);
  g.rotation.y = -PI / 2.4; return g;
}
function dramaticPush(setup) {
  // slow ominous zoom to the guy's face, everything else dims
  return () => {
    const W = newWorld({ hemi: 1.4, sun: 1.6 });
    const P = setup(W);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(t / d);
      P.blink(t + 1.3); P.mouth.scale.set(0.9, 1, 1); P.mouth.position.x = 0.04; P.mouth.rotation.z = 0.12;
      const bk = ease(clamp((t - d * 0.35) / 0.4)); P.brows[0].position.y = 0.47 + 0.07 * bk; P.brows[0].rotation.z = 0.25 * bk; P.brows[1].rotation.z = -0.12 * bk; P.eyes[1].scale.y = 1 - 0.4 * bk; P.noBlink = true;
      const hy = P.g.position.y + 2.1 * P.g.scale.y;
      look(W.camera, [P.g.position.x + lerp(0.8, 0.15, k), hy + 0.1, P.g.position.z + lerp(4.5, 1.6, k)], [P.g.position.x, hy, P.g.position.z]);
      return { tint: `rgba(0,0,0,${0.25 * k})` };
    } };
  };
}
function house(color = 0xe9d8b4) {
  const g = new THREE.Group();
  g.add(box(4, 3, 3, color, 0, 1.5, 0));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.2, 1.8, 4), mat(0xb0413e)); roof.position.y = 3.9; roof.rotation.y = PI / 4; roof.scale.set(1, 1, 0.8); roof.castShadow = true; g.add(roof);
  g.add(box(0.8, 1.5, 0.06, 0x7a4f2a, 0, 0.75, 1.52));
  const wins = [];
  for (const x of [-1.3, 1.3]) { const w = box(0.8, 0.7, 0.06, 0xfff3a0, x, 1.8, 1.52); w.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); g.add(w); wins.push(w); }
  g.userData.wins = wins; return g;
}
function fatGuy(layers = 1) {
  const P = guy({ cap: null, shirt: 0xd9342b });
  const cols = [0xd9342b, 0x3b6fd6, 0xf2c230, 0x6ad36a, 0xb05be0, 0xf28c28, 0xff6f91, 0x2ec4b6];
  const L = [];
  for (let i = 0; i < 12; i++) { const b = box(0.8, 0.9, 0.5, cols[i % cols.length], 0, 0.45, 0); b.visible = false; P.torso.add(b); L.push(b); }
  P.setLayers = n => L.forEach((b, i) => { b.visible = i < n; const s = 1 + (i + 1) * 0.22; b.scale.set(s, 1 - (i + 1) * 0.06, s); b.position.y = 0.45; });
  P.setLayers(layers);
  return P;
}
function snowShot(o = {}) {
  return () => {
    const W = newWorld({ sky: 0xb4c6d8, sun: 1.4 }); outside(W.scene, 0xeef4fa);
    for (const [x, z, s] of [[-3, -4, 1.3], [3.5, -6, 1.6], [-6, -9, 2]]) { const tr = tree(x, z, s); tr.children[1].material = mat(0xffffff); W.scene.add(tr); }
    const P = o.layers ? fatGuy(o.layers) : guy({ cap: null, shirt: o.shirt ?? SHIRT });
    P.headMesh.material = mat(0xaed4f0); P.g.position.z = 0.5; W.scene.add(P.g);
    P.lArm.userData.end.material = P.rArm.userData.end.material = mat(0xaed4f0);
    if (o.shirt && !o.layers) P.torso.scale.set(1.12, 1.02, 1.15);
    if (o.bahamas) addBahamas(P);
    const fall = snow(W.scene);
    const q = o.q ? bubble(o.q) : null; if (q) { q.position.set(1.0, 3.2, 0.5); q.scale.setScalar(0.85); W.scene.add(q); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      fall(t);
      P.g.position.x = sin(t * 70) * (o.layers ? 0.02 : 0.04);
      if (o.layers) {
        const n = Math.min(12, 1 + Math.floor(t / d * 14)); P.setLayers(n);
        const sp = 0.47 + n * 0.11; P.lArm.position.x = -sp; P.rArm.position.x = sp;
        P.lArm.rotation.z = -1.2; P.rArm.rotation.z = 1.2; P.lArm.rotation.x = P.rArm.rotation.x = 0;
        P.head.position.y = 1.8 + Math.min(n, 12) * 0.04;
      } else { P.lArm.rotation.x = P.rArm.rotation.x = -1.1; P.lArm.rotation.z = 0.9; P.rArm.rotation.z = -0.9; }
      P.mouth.scale.set(1.5, 1 + Math.abs(sin(t * 40)) * 2, 1); P.blink(t);
      P.lLeg.rotation.z = 0.08; P.rLeg.rotation.z = -0.08;
      if (q) q.position.y = 3.2 + sin(t * 5) * 0.05;
      look(W.camera, [0, 2.0, lerp(o.layers ? 7.6 : 6.6, o.layers ? 6.8 : 5.6, t / d)], [0, 1.7, 0]);
    } };
  };
}
function warmShot(thought) {
  return () => {
    const W = newWorld({ sky: 0x8fd3ff, sun: 3.2 }); outside(W.scene);
    W.scene.add(box(30, 0.05, 3, 0xb0b0b0, 0, 0.03, 0.5)); W.scene.add(box(30, 0.2, 0.3, 0x8a8a8a, 0, 0.1, 2.1));
    W.scene.add(box(30, 0.04, 6, 0x3a3a3a, 0, 0.02, 5.2));
    const sunB = blob(1.5, 0xffd92e, 3, 9, -10); sunB.material = new THREE.MeshBasicMaterial({ color: 0xffd92e }); W.scene.add(sunB);
    W.scene.add(cyl(1.5, 1.5, 0.03, 0x6ec6ff, 10, 0, 0.07, 0.5));
    const P = guy({ cap: null }); P.sit(); P.g.position.set(0, -0.82, 0.3); W.scene.add(P.g);
    P.head.add(box(0.62, 0.14, 0.04, 0x111111, 0, 0.36, 0.31));
    const stick = box(0.12, 0.6, 0.04, 0xd8b07a, 1.0, 0.08, 1.1); stick.rotation.x = PI / 2; W.scene.add(stick);
    let q = null;
    if (thought != null) { q = bubble(thought); q.position.set(0.55, 2.3, 0.4); q.scale.setScalar(0.9); W.scene.add(q); }
    const steam = []; for (let i = 0; i < 14; i++) { const s = box(0.12, 0.12, 0.12, 0xffffff); s.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }); s.userData.p = i / 14; W.scene.add(s); steam.push(s); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      steam.forEach((s, i) => { const p = (t * 0.6 + s.userData.p) % 1; s.position.set(sin(i * 2.3) * 0.7 + sin(t * 3 + i) * 0.1, 0.3 + p * 3.0, 0.5 + Math.cos(i * 1.7) * 0.4); s.material.opacity = 1 - p; });
      P.lArm.rotation.x = P.rArm.rotation.x = -0.4; P.lArm.rotation.z = -0.9; P.rArm.rotation.z = 0.9;
      if (thought != null) { P.mouth.scale.set(1, 1, 1); P.head.rotation.x = 0; P.head.rotation.z = 0.15; P.rArm.rotation.x = -2.4; P.rArm.rotation.z = 0.4; }
      else { P.mouth.scale.set(2.2, 1.5, 1); P.head.rotation.x = -0.2; }
      if (q) q.position.y = 2.35 + sin(t * 4) * 0.04;
      look(W.camera, [lerp(1.8, 1.2, t / d), 1.9, lerp(5.6, 4.8, t / d)], [0.2, 1.0, 0.3]);
    } };
  };
}
function lawn(W) { outside(W.scene); W.scene.add(tree(-4, -5), tree(4.5, -7, 1.4)); const h = house(); h.position.set(0, 0, -6); W.scene.add(h); }

const C = couchShots, Wf = wifiShots, F = fridgeShots;
const b = s => s.build;

const couchLong = [
  { at: 0, build: b(C[0]) },
  { at: 2, build() { // checks the fridge
    const W = newWorld(); kitchen(W);
    const Fr = fridge(); Fr.g.position.set(0, 0, -2.0); Fr.door.rotation.y = -1.9; W.scene.add(Fr.g);
    const P = guy(); P.g.position.set(0, 0, -0.9); P.g.rotation.y = PI; W.scene.add(P.g);
    const k = keys(); k.position.set(0, -0.12, 0.13); P.rArm.userData.end.add(k);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.g.rotation.x = -0.35; P.g.position.y = 0.25;
      P.lArm.rotation.x = -2.6 + sin(t * 14) * 0.3; P.rArm.rotation.x = -0.3; P.rArm.rotation.z = 0.5;
      P.lLeg.rotation.x = 0.2 + sin(t * 6) * 0.1; P.rLeg.rotation.x = -0.4;
      look(W.camera, [lerp(3.4, 2.8, t / d), 2.4, 3.6], [0, 1.4, -1.2]);
    } };
  } },
  { at: 4, build() { // shakes the dog
    const W = newWorld(); room(W.scene);
    const c = couch(0x3d8b4f); c.position.set(-0.3, 0, -2.2); W.scene.add(c);
    const P = guy(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g);
    const k = keys(); k.position.set(0, -0.12, 0.13); P.rArm.userData.end.add(k);
    const D = dog(); D.rotation.z = PI; W.scene.add(D);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.lArm.rotation.x = P.rArm.rotation.x = PI; P.lArm.rotation.z = -0.2; P.rArm.rotation.z = 0.2;
      const sh = sin(t * 28) * 0.18;
      D.position.set(sh, 3.7 + Math.abs(sin(t * 28)) * 0.1, 0.5); D.rotation.y = sin(t * 9) * 0.3;
      D.userData.tail.rotation.y = sin(t * 30);
      P.blink(t); P.mouth.scale.set(1.4, 3, 1); P.head.rotation.x = -0.3;
      look(W.camera, [0, 2.4, 7.4], [0, 2.4, 0]);
    } };
  } },
  { at: 6, build() { // nothing - shrug
    const W = newWorld(); room(W.scene);
    const c = couch(0x3d8b4f); c.position.set(-0.3, 0, -2.2); W.scene.add(c);
    const D = dog(); D.position.set(1.6, 0, 0.2); D.rotation.y = -0.6; W.scene.add(D);
    const P = guy(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g);
    const k = keys(); k.position.set(0, -0.12, 0.13); P.rArm.userData.end.add(k);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const s = ease(clamp(t / 0.3));
      P.lArm.rotation.z = -1.0 * s; P.rArm.rotation.z = 1.0 * s; P.lArm.rotation.x = P.rArm.rotation.x = -0.5 * s;
      P.head.rotation.z = 0.2 * s; P.blink(t); P.mouth.scale.set(1.2, 0.8, 1);
      D.userData.head.rotation.z = sin(t * 3) * 0.3;
      look(W.camera, [0, 2.0, lerp(6.6, 5.8, t / d)], [0.2, 1.8, 0]);
    } };
  } },
  { at: 7, build: dramaticPush(W => {
    room(W.scene);
    const c = couch(0x3d8b4f); c.position.set(0, 0, -2.0); W.scene.add(c);
    const P = guy(); P.g.position.set(0, 0, 0.8); W.scene.add(P.g); P.g.rotation.y = 0.3;
    return P;
  }) },
  { at: 10, build: b(C[1]) },
  { at: 13, build: b(C[2]) },
  { at: 14, build: eatShot(tvObj, true) },
  { at: 16, build() {
    const W = newWorld(); room(W.scene);
    const { g, P } = couchGuy(); W.scene.add(g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.blink(t, 1); P.head.rotation.y = sin(t * 1.3) * 0.15;
      look(W.camera, [lerp(2.5, 0.6, t / d), 2.2, lerp(6, 4.3, t / d)], [0, 0.9, 0]);
    } };
  } },
  { at: 21, build: b(C[4]) },
  { at: 24, build: b(C[5]) },
  { at: 26, build() { // sneeze
    const L = livingRoomWithWife(true); L.webs.forEach(w => w.material.opacity = 1);
    L.wife.head.traverse(m => { if (m.isMesh && m !== L.wife.headMesh && !L.wife.eyes.includes(m) && m !== L.wife.mouth) m.material = mat(0xdddddd); });
    const ah = wordSprite('ACHOO!', { size: 0.55 }); ah.position.set(0.9, 3.0, 0.5); ah.visible = false; L.W.scene.add(ah);
    return { scene: L.W.scene, camera: L.W.camera, update(t, d) {
      const T = 0.55;
      L.wife.head.rotation.x = t < T ? -0.45 * ease(t / T) : 0.4 * Math.max(0, 1 - (t - T) * 3);
      L.wife.mouth.scale.set(t < T ? 1.5 : 2, t < T ? 3 : 1, 1);
      ah.visible = t > T; ah.scale.set(0.55 * 768 / 320 * (1 + 0.3 * Math.max(0, 1 - (t - T) / 0.15)), 0.55, 1);
      L.P.blink(t); L.P.mouth.scale.set(1, 3, 1); L.W.hemi.intensity = 1.3;
      const sh = t > T && t < T + 0.3 ? sin(t * 90) * 0.06 : 0;
      look(L.W.camera, [-2.2 + sh, 2.4, 5.2], [0.3, 1.4, 0.2]);
    } };
  } },
  { at: 28, build() { // massage chair
    const L = livingRoomWithWife(true); L.webs.forEach(w => w.material.opacity = 1);
    L.wife.head.traverse(m => { if (m.isMesh && m !== L.wife.headMesh && !L.wife.eyes.includes(m) && m !== L.wife.mouth) m.material = mat(0xdddddd); });
    const bz = wordSprite('BZZZZZ', { bg: null, fg: '#ffd21f', size: 0.6 }); bz.position.set(-1.6, 1.4, 0.8); L.W.scene.add(bz);
    const bz2 = wordSprite('BZZZZZ', { bg: null, fg: '#ffd21f', size: 0.45 }); bz2.position.set(1.7, 0.6, 1.0); L.W.scene.add(bz2);
    const wy = L.wife.g.position.y;
    return { scene: L.W.scene, camera: L.W.camera, update(t, d) {
      const j = (s) => sin(t * 75 + s) * 0.035;
      L.g.position.set(j(0), Math.abs(j(1)), j(2)); L.wife.g.position.x = 0.72 + j(3); L.wife.g.position.y = wy + Math.abs(j(4)) * 1.5;
      L.wife.mouth.scale.set(2.2, 1.2, 1); L.wife.eyes.forEach(e => e.scale.y = 0.2); L.wife.head.rotation.x = -0.2;
      L.P.mouth.scale.set(1.6, 4, 1); L.P.blink(t);
      bz.material.rotation = sin(t * 40) * 0.05; bz2.material.rotation = -sin(t * 40) * 0.05;
      L.W.hemi.intensity = 1.6;
      look(L.W.camera, [lerp(-2.4, -1.8, t / d), 2.3, 5.0], [0.3, 1.2, 0.2]);
    } };
  } },
  { at: 31, build() { // yard sale
    const W = newWorld(); lawn(W);
    const { g, P } = couchGuy(); g.position.set(0, 0, 0); W.scene.add(g);
    const wife = person({ shirt: 0xc93b4a, pants: 0xc93b4a, dress: true, hair: 0xdddddd, longHair: true, skin: 0xe0ac69, shoe: 0x222222 });
    wife.g.position.set(1.5, 0, 1.4); wife.g.rotation.y = -0.5; W.scene.add(wife.g);
    const sign = wordSprite('$40', { bg: '#fff', size: 0.75, w: 512, h: 320 }); sign.position.set(-1.45, 1.7, 1.6); W.scene.add(sign);
    W.scene.add(box(0.08, 1.3, 0.08, 0x7a4f2a, -1.45, 0.65, 1.6));
    return { scene: W.scene, camera: W.camera, update(t, d) {
      wife.rArm.rotation.x = -1.4; wife.rArm.rotation.z = 0.5 + sin(t * 5) * 0.1; wife.blink(t); wife.mouth.scale.set(1.8, 1.2, 1);
      P.blink(t, 0.5); P.mouth.scale.set(1, 3, 1);
      look(W.camera, [lerp(0.4, 0.1, t / d), 2.6, lerp(10.5, 9.6, t / d)], [0.0, 1.5, 0]);
    } };
  } },
  { at: 34, build() { // dog buys you
    const W = newWorld(); lawn(W);
    const { g, P } = couchGuy(); W.scene.add(g);
    const sign = wordSprite('SOLD', { bg: '#d9342b', fg: '#fff', size: 0.75, w: 600, h: 320 }); sign.position.set(-1.45, 1.7, 1.6); W.scene.add(sign);
    W.scene.add(box(0.08, 1.3, 0.08, 0x7a4f2a, -1.45, 0.65, 1.6));
    const D = dog(); W.scene.add(D);
    const m = money(1); m.position.set(0, -0.12, 0.42); m.rotation.x = 0.2; D.userData.head.add(m);
    const sg = box(0.44, 0.09, 0.04, 0x111111, 0, 0.12, 0.215); D.userData.head.add(sg);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp(t / (d * 0.55)));
      if (k < 1) { D.position.set(lerp(3.5, 0.4, k), Math.abs(sin(t * 14)) * 0.1, lerp(2.5, 0.3, k)); D.rotation.y = -1.9; }
      else { const k2 = ease(clamp((t - d * 0.55) / 0.35)); D.position.set(0.4, lerp(0, 0.45, k2), 0.3); D.rotation.y = lerp(-1.9, 0, k2); m.visible = false; }
      D.userData.tail.rotation.y = sin(t * 25) * 0.8;
      P.blink(t); P.mouth.scale.set(1, 3.5, 1); P.head.rotation.y = 0.3;
      look(W.camera, [0.8, 2.6, 9.4], [0.2, 1.4, 0]);
    } };
  } },
  { at: 36, build: b(C[6]) },
  { at: 40, build: b(C[7]) },
];

const wifiLong = [
  { at: 0, build: b(Wf[0]) },
  { at: 2, build() { // restart router
    const S = deskScene(true);
    const off = wordSprite('OFF', { bg: '#111', fg: '#ff4b4b', size: 0.35, w: 480, h: 320 }); off.position.set(1.0, 2.35, -0.3); S.W.scene.add(off);
    return { scene: S.W.scene, camera: S.W.camera, update(t, d) {
      const on = Math.floor(t * 2.5) % 2 === 1; off.userData.tex.redraw();
      off.material.map.image.getContext('2d'); off.visible = true;
      off.material.opacity = 1;
      off.userData.tex.redraw = off.userData.tex.redraw;
      S.P.rArm.rotation.x = -1.5 + Math.abs(sin(t * 10)) * 0.25; S.P.rArm.rotation.z = 0.5;
      S.P.lArm.rotation.x = -1.2; S.P.head.rotation.y = -0.5; S.P.blink(t); S.P.mouth.scale.set(1, 1, 1);
      off.visible = !on;
      look(S.W.camera, [2.2, 2.9, 2.6], [0.6, 1.8, -0.5]);
    } };
  } },
  { at: 4, build: b(Wf[0]) },
  { at: 5, build() { // restart house
    const W = newWorld(); outside(W.scene); W.scene.add(tree(-5, -4), tree(5, -6, 1.4));
    const h = house(); const pivot = new THREE.Group(); pivot.position.set(0, 2, -2); h.position.set(0, -2, 0); pivot.add(h); W.scene.add(pivot);
    const P = guy(); P.g.position.set(2.6, 0, 1.8); P.g.rotation.y = -0.6; W.scene.add(P.g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp((t - 0.2) / (d - 0.5)));
      pivot.rotation.z = k * PI * 2; pivot.position.y = 2 + sin(k * PI) * 2.5;
      h.userData.wins.forEach(w => w.material.color.set(k > 0.05 && k < 0.95 ? 0x333333 : 0xfff3a0));
      P.rArm.rotation.x = -1.6; P.blink(t); P.mouth.scale.set(1, 1, 1);
      look(W.camera, [0.8, 3.2, 10.5], [0.3, 2.8, 0]);
    } };
  } },
  { at: 7, build: b(Wf[0]) },
  { at: 8, build: dramaticPush(W => {
    outside(W.scene); W.scene.add(tree(-5, -6), tree(5, -8, 1.4));
    W.scene.add(box(4, 0.8, 2.2, 0x1f1f1f, 0, 0.4, -3));
    for (const x of [-1.4, 1.4]) W.scene.add(cyl(0.18, 0.22, 26, 0x2a2a2a, 8, x, 13.8, -3.2));
    const P = guy(); P.g.position.set(0, 0, 0.5); P.g.rotation.y = 0.25; W.scene.add(P.g); P.head.rotation.x = -0.25;
    return P;
  }) },
  { at: 11, build: b(Wf[1]) },
  { at: 13, build: b(Wf[2]) },
  { at: 15, build: b(Wf[3]) },
  { at: 17, build() { // ask the cloud
    const W = newWorld({ sky: 0x7fc8ff });
    const base = cloud(0xffffff, 8, 11); base.scale.set(1.6, 1.2, 1.8); W.scene.add(base);
    const big = cloud(0xf4f7fb, 7, 21); big.scale.set(1.5, 1.6, 1.2); big.position.set(1.2, 3.4, -2.5); W.scene.add(big);
    const face = new THREE.Group(); face.position.set(1.2, 3.6, -1.3); W.scene.add(face);
    face.add(box(0.18, 0.3, 0.05, 0x111111, -0.4, 0.2, 0)); face.add(box(0.18, 0.3, 0.05, 0x111111, 0.4, 0.2, 0));
    const mouth = box(0.6, 0.1, 0.05, 0x111111, 0, -0.3, 0); face.add(mouth);
    const brL = box(0.35, 0.07, 0.05, 0x111111, -0.42, 0.48, 0); brL.rotation.z = -0.35; face.add(brL);
    const brR = box(0.35, 0.07, 0.05, 0x111111, 0.42, 0.48, 0); brR.rotation.z = 0.35; face.add(brR);
    const P = guy(); P.g.position.set(-1.0, 0.6, 0.8); P.g.rotation.y = 0.5; W.scene.add(P.g);
    const q = wordSprite('PASSWORD?', { size: 0.45, w: 900, h: 300, font: 150 }); q.position.set(-0.35, 3.45, 0.8); W.scene.add(q);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.rArm.rotation.x = -1.7 + sin(t * 6) * 0.15; P.rArm.rotation.z = 0.2; P.blink(t); P.mouth.scale.set(1.2, 2 + Math.abs(sin(t * 12)) * 1.5, 1);
      face.position.y = 3.6 + sin(t * 1.5) * 0.08; big.position.y = 3.4 + sin(t * 1.5) * 0.08;
      mouth.scale.y = t > d * 0.5 ? 1 : 1;
      look(W.camera, [lerp(-0.6, -0.2, t / d), 2.6, lerp(7.2, 6.4, t / d)], [0, 2.4, 0]);
    } };
  } },
  { at: 20, build: b(Wf[4]) },
  { at: 22, build: b(Wf[5]) },
  { at: 24, build: b(Wf[6]) },
  { at: 27, build: podcastShot(false) },
  { at: 31, build: podcastShot(true) },
  { at: 34, build() { // pigeon yacht
    const W = newWorld({ sky: 0x8fd3ff, sun: 3 });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 30, 30), mat(0x2f8fd6)); sea.rotation.x = -PI / 2; sea.receiveShadow = true; W.scene.add(sea);
    const pos = sea.geometry.attributes.position; const base = pos.array.slice();
    const yacht = new THREE.Group(); W.scene.add(yacht);
    yacht.add(box(4.2, 0.8, 1.6, 0xffffff, 0, 0.3, 0)); yacht.add(box(1.0, 0.8, 1.6, 0xffffff, 2.4, 0.4, 0)).children;
    const bow = box(1.1, 0.8, 1.1, 0xffffff, 2.3, 0.3, 0); bow.rotation.y = PI / 4; yacht.add(bow);
    yacht.add(box(4.2, 0.15, 1.65, 0x1d3f72, 0, -0.05, 0));
    yacht.add(box(2.0, 0.8, 1.2, 0xf2f2f2, -0.6, 1.1, 0)); yacht.add(box(2.02, 0.3, 1.22, 0x223344, -0.6, 1.2, 0));
    yacht.add(box(1.4, 0.5, 1.0, 0xf2f2f2, -0.8, 1.75, 0));
    const pg = bird(0x8a8f99); pg.scale.setScalar(1.6); pg.position.set(1.0, 0.7, 0.2); pg.rotation.y = -0.4; yacht.add(pg);
    pg.add(box(0.3, 0.06, 0.03, 0x111111, 0, 0.34, 0.205));
    const drink = cyl(0.04, 0.03, 0.14, 0xff6f91, 6, 0.22, 0.3, 0.25); pg.add(drink);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; pos.array[i * 3 + 2] = sin(x * 0.6 + t * 2) * 0.12 + Math.cos(y * 0.5 + t * 1.6) * 0.1; }
      pos.needsUpdate = true; sea.geometry.computeVertexNormals();
      yacht.position.y = 0.2 + sin(t * 2) * 0.08; yacht.rotation.z = sin(t * 1.6) * 0.04; yacht.position.x = -t * 0.3;
      look(W.camera, [yacht.position.x + 3.2, 2.8, 8.0], [yacht.position.x + 0.5, 1.1, 0]);
    } };
  } },
  { at: 36, build: b(Wf[7]) },
  { at: 38, build() { // you're not there: wide lonely shot
    const W = newWorld(); hill(W.scene);
    const Cg = charredGuy(); Cg.g.position.set(0, 0.62, 0); W.scene.add(Cg.g);
    Cg.lArm.rotation.x = Cg.rArm.rotation.x = PI; Cg.lArm.rotation.z = -0.45; Cg.rArm.rotation.z = 0.45;
    const arcs = wifiArcs(Cg);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      arcs(t); Cg.blink(t);
      look(W.camera, [0, lerp(3, 6, t / d), lerp(9, 18, ease(t / d))], [0, 1.8, 0]);
    } };
  } },
  { at: 40, build: b(Wf[8]) },
];
function podcastShot(counter) {
  return () => {
    const W = newWorld(); hill(W.scene);
    const Cg = charredGuy(); Cg.g.position.set(0, 0.62, 0); W.scene.add(Cg.g);
    Cg.lArm.rotation.x = Cg.rArm.rotation.x = PI; Cg.lArm.rotation.z = -0.45; Cg.rArm.rotation.z = 0.45;
    const arcs = wifiArcs(Cg);
    const pg = bird(0x8a8f99); pg.position.set(0.82, 2.7, 0); pg.rotation.y = -0.3; W.scene.add(pg);
    const mic = new THREE.Group(); mic.position.set(0.8, 2.7, 0.42); W.scene.add(mic);
    mic.add(box(0.03, 0.3, 0.03, 0x444444, 0, 0.15, 0)); mic.add(cyl(0.06, 0.05, 0.14, 0x222222, 8, 0, 0.36, 0));
    const onair = wordSprite('ON AIR', { bg: '#d9342b', fg: '#fff', size: 0.28, w: 640, h: 300, font: 160 }); onair.position.set(0.85, 3.45, 0); W.scene.add(onair);
    const cnt = counter ? wordSprite('0', { bg: '#fff', size: 0.32, w: 1000, h: 300, font: 160 }) : null;
    if (cnt) { cnt.position.set(-0.4, 3.55, 0.3); W.scene.add(cnt); }
    const crowd = [];
    if (counter) for (let i = 0; i < 10; i++) { const bb = bird([0x3b6fd6, 0xe8483b, 0xf2c230, 0x6ad36a, 0xb05be0][i % 5]); bb.position.set(-1.6 + (i % 5) * 0.8, 0.4 + Math.floor(i / 5) * 0.1, 1.6 + Math.floor(i / 5) * 0.4); bb.rotation.y = PI * 0.85; W.scene.add(bb); crowd.push(bb); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      arcs(t); Cg.blink(t);
      pg.rotation.x = Math.abs(sin(t * 9)) * 0.25; pg.userData.wings.forEach((w, j) => w.rotation.z = sin(t * 6) * 0.4 * (j ? 1 : -1));
      if (cnt) {
        const n = Math.floor(10000000 * Math.pow(clamp(t / (d * 0.8)), 2));
        cnt.userData.tex.redraw.call(null); // ensure fn
        const tex = cnt.userData.tex; const c = tex.image.getContext('2d');
        c.clearRect(0, 0, 1000, 300); c.fillStyle = '#fff'; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.roundRect(12, 12, 976, 276, 60); c.fill(); c.stroke();
        c.fillStyle = '#111'; c.font = '150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n.toLocaleString('en-US'), 500, 158); tex.needsUpdate = true;
        crowd.forEach((bb, i) => bb.position.y = 0.4 + Math.abs(sin(t * 8 + i)) * 0.15);
      }
      look(W.camera, counter ? [-0.2, 2.9, 4.4] : [lerp(2.1, 1.8, t / d), 3.05, lerp(2.8, 2.4, t / d)], counter ? [0.1, 2.7, 0] : [0.85, 2.9, 0]);
    } };
  };
}

const kidOpts = { shirt: 0xf28c28, pants: 0x3b6fd6, hair: 0x2b1a10, skin: 0xd9a066, scale: 0.75 };
const fridgeLong = [
  { at: 0, build: b(F[0]) },
  { at: 2, build: snowShot({ shirt: 0xd9342b }) },
  { at: 4, build: snowShot({ shirt: 0xd9342b, q: '?' }) },
  { at: 5, build: snowShot({ layers: 1 }) },
  { at: 8, build() { // can't fit through door
    const W = newWorld({ sky: 0xb4c6d8, sun: 1.4 }); outside(W.scene, 0xeef4fa);
    const wallC = 0xe9d8b4;
    W.scene.add(box(3.5, 4, 0.3, wallC, -2.6, 2, -1)); W.scene.add(box(3.5, 4, 0.3, wallC, 2.6, 2, -1)); W.scene.add(box(1.7, 1.4, 0.3, wallC, 0, 3.3, -1));
    W.scene.add(box(1.8, 0.1, 0.4, 0x7a4f2a, 0, 2.6, -0.95));
    const P = fatGuy(12); P.headMesh.material = mat(0xaed4f0); W.scene.add(P.g);
    P.lArm.position.x = -1.8; P.rArm.position.x = 1.8; P.lArm.rotation.z = -1.2; P.rArm.rotation.z = 1.2; P.head.position.y = 2.28;
    P.g.rotation.y = PI;
    const fall = snow(W.scene);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      fall(t);
      const c = (t * 1.6) % 1; const z = c < 0.6 ? lerp(2.2, 0.5, ease(c / 0.6)) : lerp(0.5, 2.2, ease((c - 0.6) / 0.4));
      P.g.position.z = z;
      P.lLeg.rotation.x = sin(t * 14) * 0.4; P.rLeg.rotation.x = -sin(t * 14) * 0.4;
      look(W.camera, [lerp(3.2, 2.6, t / d), 2.6, 7.5], [0, 1.8, 0]);
    } };
  } },
  { at: 11, build: dramaticPush(W => {
    kitchen(W);
    const Fr = fridge(); Fr.g.position.set(0, 0, -2.0); W.scene.add(Fr.g);
    const P = guy({ cap: null, shirt: 0xd9342b }); P.headMesh.material = mat(0xaed4f0); P.g.position.set(0, 0, 1.0); P.g.rotation.y = 0.35; W.scene.add(P.g);
    return P;
  }) },
  { at: 14, build: b(F[1]) },
  { at: 16, build: b(F[2]) },
  { at: 19, build: b(F[3]) },
  { at: 21, build() { // kid buys you
    const W = newWorld(); outside(W.scene); W.scene.add(tree(-4, -5), tree(4, -7, 1.4));
    const cart = new THREE.Group(); cart.position.set(0.6, 0, -0.6); W.scene.add(cart);
    cart.add(box(2.0, 1.2, 1.1, 0xf4f4f4, 0, 0.8, 0)); cart.add(box(2.02, 0.25, 1.12, 0xff6f91, 0, 0.9, 0));
    for (const x of [-0.7, 0.7]) { const wh = cyl(0.25, 0.25, 0.1, 0x222222, 10, x, 0.25, 0.58); wh.rotation.x = PI / 2; cart.add(wh); }
    cart.add(cyl(0.03, 0.03, 2.2, 0x999999, 6, 0, 2.2, 0));
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 8), mat(0xffd21f)); umb.position.y = 3.3; cart.add(umb);
    const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0);
    const pop = popsicle(P); pop.scale.setScalar(0.32); pop.position.set(0.6, 1.75, -0.4); W.scene.add(pop);
    const tag = wordSprite('$1', { size: 0.4, w: 400, h: 300 }); tag.position.set(1.3, 2.3, -0.3); W.scene.add(tag);
    const K = person(kidOpts); W.scene.add(K.g);
    const m = money(0.8); m.position.set(0, -0.1, 0.12); m.rotation.x = PI / 2; K.rArm.userData.end.add(m);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp(t / (d * 0.6)));
      K.g.position.set(lerp(-3, -0.5, k), 0, lerp(1.8, 0.6, k)); K.g.rotation.y = lerp(1.2, 2.6, k);
      K.lLeg.rotation.x = sin(t * 12) * 0.5 * (1 - k); K.rLeg.rotation.x = -sin(t * 12) * 0.5 * (1 - k);
      K.rArm.rotation.x = -1.4 * k; K.blink(t); K.mouth.scale.set(1.6, 1.2, 1);
      pop.rotation.y = sin(t * 2) * 0.3;
      look(W.camera, [0.0, 2.0, 5.0], [0.1, 1.5, 0]);
    } };
  } },
  { at: 24, build: b(F[4]) },
  { at: 26, build: b(F[5]) },
  { at: 28, build() { // kid is the popsicle
    const W = newWorld({ sky: 0xff9ec7 });
    const K = person(kidOpts); K.headMesh.material = mat(0x7ec8f0); K.g.scale.setScalar(1);
    const pop = popsicle(K); W.scene.add(pop);
    const st = sprite(starTex('#ffffff'), 0.5); st.position.set(1.0, 3.3, 0.6); W.scene.add(st);
    K.mouth.scale.set(1.8, 3, 1);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      pop.rotation.y = sin(t * 1.5) * 0.6; pop.position.y = sin(t * 2) * 0.1; st.material.rotation = t * 2;
      look(W.camera, [0, 1.6, lerp(7.2, 6.2, t / d)], [0, 1.3, 0]);
    } };
  } },
  { at: 30, build() { // mom puts him in the freezer
    const W = newWorld(); kitchen(W);
    const Fr = fridge(); Fr.g.position.set(0, 0, -2.0); W.scene.add(Fr.g);
    const K = person(kidOpts); K.headMesh.material = mat(0x7ec8f0);
    const pop = popsicle(K); pop.scale.setScalar(0.42); pop.position.set(0, 1.25, -2.1); W.scene.add(pop);
    const mom = person({ shirt: 0x2ec4b6, pants: 0x2ec4b6, dress: true, hair: 0x2b1a10, bun: true, skin: 0xd9a066, shoe: 0x222222 });
    mom.g.position.set(1.7, 0, -0.6); mom.g.rotation.y = -0.9; W.scene.add(mom.g);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(clamp((t - 0.5) / 0.8));
      Fr.door.rotation.y = lerp(-1.9, 0, k); Fr.light.intensity = k > 0.97 ? 0 : 5;
      mom.rArm.rotation.x = -1.5 + k * 0.6; mom.blink(t); mom.mouth.scale.set(1.5, 1, 1);
      look(W.camera, [lerp(2.8, 2.2, t / d), 2.5, 4.6], [0.4, 1.7, -1.4]);
    } };
  } },
  { at: 32, build: b(F[6]) },
  { at: 34, build: warmShot('...') },
  { at: 37, build: warmShot('') },
  { at: 39, build: b(F[7]) },
];



/* =========================== V3: random details =========================== */
function nameTag(text, w = 0.34, h = 0.22) {
  const tex = textTexture((c, W, H) => {
    c.fillStyle = '#d9342b'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(10, H * 0.42, W - 20, H * 0.5);
    c.font = '60px Anton'; c.textAlign = 'center'; c.fillText('HELLO MY NAME IS', W / 2, H * 0.32);
    c.fillStyle = '#111'; c.font = '150px Anton'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H * 0.68);
  }, 640, 420);
  return plane(w, h, tex, 0, 0, 0, false);
}
function boatTex() {
  return textTexture((c, W, H, t = 0) => {
    c.fillStyle = '#7fc8ff'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(W * 0.8, H * 0.25, 40, 0, 7); c.fill();
    c.fillStyle = '#2f6fd6'; c.fillRect(0, H * 0.62, W, H);
    const bx = W * 0.4 + Math.sin(t) * 30, by = H * 0.6 + Math.sin(t * 2.3) * 8;
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx - 120, by); c.lineTo(bx + 120, by); c.lineTo(bx + 80, by + 50); c.lineTo(bx - 80, by + 50); c.fill();
    c.fillStyle = '#7a4f2a'; c.fillRect(bx - 4, by - 120, 8, 120);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(bx + 6, by - 115); c.lineTo(bx + 90, by - 15); c.lineTo(bx + 6, by - 15); c.fill();
    c.fillStyle = '#fff'; c.font = '44px Anton'; c.fillText('BOAT TV', 18, 52);
  }, 512, 256);
}
function bahamasTex() {
  return textTexture((c, W, H) => {
    c.fillStyle = '#ff8fb1'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#7a4f2a'; c.fillRect(W * 0.47, H * 0.28, 22, H * 0.4);
    c.fillStyle = '#2e8b3e'; for (let i = 0; i < 5; i++) { c.save(); c.translate(W * 0.49, H * 0.3); c.rotate(-1.2 + i * 0.6); c.beginPath(); c.ellipse(55, 0, 60, 16, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = '#fff'; c.font = '110px Anton'; c.textAlign = 'center'; c.fillText('BAHAMAS', W / 2, H * 0.92);
    c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(W * 0.8, H * 0.2, 36, 0, 7); c.fill();
  }, 512, 420);
}
function addBahamas(P) { const p = plane(0.62, 0.5, bahamasTex(), 0, 0.46, 0.226, false); P.torso.add(p); return p; }
function yogurt() {
  const g = new THREE.Group();
  g.add(cyl(0.17, 0.13, 0.3, 0xffffff, 12, 0, 0.15, 0));
  g.add(cyl(0.165, 0.145, 0.1, 0xff6f91, 12, 0, 0.16, 0));
  g.add(cyl(0.18, 0.18, 0.02, 0xd9d9d9, 12, 0, 0.31, 0));
  const eyes = [];
  for (const x of [-0.06, 0.06]) { const w = box(0.07, 0.07, 0.02, 0xffffff, x, 0.24, 0.165); g.add(w); const p = box(0.03, 0.04, 0.02, 0x111111, x, 0.24, 0.176); g.add(p); eyes.push(p); }
  g.userData.eyes = eyes; return g;
}
function grandma() {
  const P = person({ shirt: 0x8e6bbf, pants: 0x8e6bbf, dress: true, hair: 0xdddddd, bun: true, skin: 0xf0c8a0, shoe: 0x5a3a22 });
  for (const x of [-0.12, 0.12]) P.head.add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 4, 8), mat(0x333333))).children.at(-1).position.set(x, 0.36, 0.3);
  return P;
}
function cat(color = 0x8a8f99) {
  const g = new THREE.Group();
  g.add(box(0.3, 0.25, 0.5, color, 0, 0.2, 0)); g.add(box(0.26, 0.24, 0.24, color, 0, 0.38, 0.28));
  g.add(box(0.06, 0.1, 0.05, color, -0.08, 0.53, 0.28)); g.add(box(0.06, 0.1, 0.05, color, 0.08, 0.53, 0.28));
  g.add(box(0.04, 0.03, 0.02, 0x111111, -0.06, 0.4, 0.405)); g.add(box(0.04, 0.03, 0.02, 0x111111, 0.06, 0.4, 0.405));
  const tail = new THREE.Group(); tail.position.set(0, 0.25, -0.25); g.add(tail); const tm = box(0.05, 0.05, 0.4, color, 0, 0.1, -0.15); tm.rotation.x = -0.7; tail.add(tm);
  g.userData.idle = t => tail.rotation.y = Math.sin(t * 2) * 0.6;
  return g;
}
function bread() {
  const g = new THREE.Group(); g.add(box(0.34, 0.16, 0.2, 0xd9a35a, 0, 0.08, 0)); g.add(box(0.32, 0.08, 0.18, 0xb87a35, 0, 0.18, 0));
  for (const x of [-0.08, 0, 0.08]) g.add(box(0.02, 0.02, 0.19, 0xf2d3a0, x, 0.225, 0)); return g;
}
function soupBowl() { const g = new THREE.Group(); g.add(cyl(0.2, 0.12, 0.12, 0xffffff, 10, 0, 0.06, 0)); g.add(cyl(0.18, 0.18, 0.02, 0xe0913a, 10, 0, 0.11, 0)); return g; }

// ---- couch extras
function grapeShot(suspicious) {
  return () => {
    const W = newWorld({ hemi: 1.6 }); kitchen(W);
    const Fr = fridge(); Fr.g.position.set(0, 0, -2.0); Fr.door.rotation.y = -1.9; W.scene.add(Fr.g);
    const grape = blob(0.09, 0x6b2d7a, 0.1, 2.1, -1.9, 1); W.scene.add(grape);
    W.scene.add(box(0.02, 0.06, 0.02, 0x2e8b3e, 0.1, 2.21, -1.9));
    let P = null;
    if (suspicious) { P = guy(); P.g.position.set(-0.2, -0.2, -0.3); P.g.rotation.y = 0.15; W.scene.add(P.g); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = ease(t / d);
      if (!suspicious) look(W.camera, [lerp(0.5, 0.15, k), 2.25, lerp(0.6, -1.0, k)], [0.1, 2.08, -1.9]);
      else {
        P.brow(0.35); P.eyes.forEach(e => e.scale.y = 0.45); P.noBlink = true; P.mouth.scale.set(0.7, 1, 1);
        P.head.rotation.y = -0.3 + sin(t * 2) * 0.05; P.head.position.z = lerp(0, 0.15, k);
        look(W.camera, [1.5, 2.4, -1.7], [-0.25, 1.95, -0.3]);
      }
      return { tint: suspicious ? '' : `rgba(0,0,30,${0.15 * k})` };
    } };
  };
}
function kevinShot(tired) {
  return () => {
    const W = newWorld(); room(W.scene);
    const c = couch(0x3d8b4f); c.position.set(-0.3, 0, -2.2); W.scene.add(c);
    const D = dog(); D.position.set(0, 0, 0.6); W.scene.add(D);
    const tag = nameTag('KEVIN', 0.3, 0.2); tag.position.set(0, 0.62, 0.8); D.add(tag);
    const head = D.userData.head; const bags = [];
    if (tired) {
      for (const x of [-0.11, 0.11]) { const b = box(0.09, 0.05, 0.02, 0x4a3a5a, x, 0.05, 0.205); head.add(b); bags.push(b); }
      const mug = new THREE.Group(); mug.position.set(0.55, 0, 1.0); W.scene.add(mug);
      mug.add(cyl(0.1, 0.09, 0.18, 0xffffff, 10, 0, 0.09, 0)); mug.add(cyl(0.085, 0.085, 0.02, 0x4a2a12, 10, 0, 0.17, 0));
      const sp = wordSprite('sigh', { bg: null, fg: '#ffffff', size: 0.22, w: 400, h: 200, font: 140 }); sp.position.set(-0.5, 1.4, 1.0); W.scene.add(sp); D.userData.sigh = sp;
    } else {
      const nm = wordSprite('KEVIN', { size: 0.4, w: 640, h: 280 }); nm.position.set(0, 1.5, 0.8); W.scene.add(nm); D.userData.nm = nm;
    }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      D.userData.tail.rotation.y = tired ? sin(t * 1.5) * 0.15 : sin(t * 20) * 0.7;
      head.rotation.x = tired ? 0.35 + sin(t * 1.2) * 0.05 : sin(t * 3) * 0.08;
      head.rotation.z = tired ? 0 : sin(t * 2) * 0.15;
      if (D.userData.sigh) { D.userData.sigh.position.y = 1.3 + t * 0.15; D.userData.sigh.material.opacity = clamp(1 - t / d); }
      if (D.userData.nm) D.userData.nm.scale.set(0.4 * 640 / 280 * (1 + 0.1 * Math.max(0, 1 - t / 0.2)), 0.4 * (1 + 0.1 * Math.max(0, 1 - t / 0.2)), 1);
      look(W.camera, [lerp(0.6, 0.3, t / d), 1.4, lerp(3.8, 3.3, t / d)], [0, 0.95, 0.6]);
    } };
  };
}
function pennyShot() {
  const W = newWorld(); room(W.scene);
  const P = guy(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g);
  P.torso.scale.set(2.2, 1.1, 2.4);
  P.torsoMesh.material = mat(SHIRT, { transparent: true, opacity: 0.35, unique: true }); P.torsoMesh.castShadow = false;
  P.lArm.position.x = -0.92; P.rArm.position.x = 0.92;
  const inner = couch(0x3d8b4f); inner.scale.setScalar(0.32); inner.position.set(0, 1.2, 0.5); W.scene.add(inner);
  const penny = cyl(0.17, 0.17, 0.035, 0xb87333, 14, 0.2, 1.6, 0.75); penny.rotation.x = PI / 2; W.scene.add(penny);
  const yr = wordSprite('2004', { size: 0.18, w: 500, h: 260 }); yr.position.set(0.2, 2.0, 0.85); W.scene.add(yr);
  const st = sprite(starTex(), 0.15); st.position.set(0.45, 1.75, 0.9); W.scene.add(st);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    penny.rotation.z = t * 3; penny.position.y = 1.6 + sin(t * 2) * 0.04; st.material.rotation = t * 3;
    P.head.rotation.x = 0.5;
    look(W.camera, [0.3, 1.6, lerp(3.9, 3.4, t / d)], [0.1, 1.45, 0.5]);
  } };
}
function boatChannelShot() {
  const W = newWorld(); room(W.scene);
  const { g, P, scr } = couchGuy(); W.scene.add(g);
  const tex = boatTex(); scr.material = new THREE.MeshBasicMaterial({ map: tex });
  return { scene: W.scene, camera: W.camera, update(t, d) {
    tex.redraw(t * 2); P.blink(t, 0.4); P.head.rotation.x = 0.2;
    look(W.camera, [lerp(0.3, 0.1, t / d), 0.85, lerp(2.4, 1.9, t / d)], [0, 0.5, 0.5]);
  } };
}

// ---- wifi extras
function garyShot(close) {
  return () => {
    const W = newWorld(); outside(W.scene);
    const h = house(0xb8d4e8); h.position.set(-0.5, 0, -5); W.scene.add(h);
    W.scene.add(box(3.2, 0.25, 1.6, 0xa8774d, -0.5, 0.12, -2.8));
    const chair = new THREE.Group(); chair.position.set(0, 0, -2.6); W.scene.add(chair);
    chair.add(box(0.8, 0.1, 0.8, 0xffffff, 0, 0.75, 0)); chair.add(box(0.8, 0.9, 0.1, 0xffffff, 0, 1.2, -0.38));
    for (const [x, z] of [[-0.35, 0.35], [0.35, 0.35], [-0.35, -0.35], [0.35, -0.35]]) chair.add(box(0.07, 0.75, 0.07, 0xffffff, x, 0.37, z));
    const G = person({ shirt: 0x6ad36a, pants: 0x8a6a4a, hair: null, skin: 0xe0ac69 }); G.sit(); G.g.position.set(0, -0.1, -2.5); W.scene.add(G.g);
    G.head.add(box(0.3, 0.06, 0.03, 0x3a2414, 0, 0.21, 0.3));
    const bowl = soupBowl(); bowl.position.set(0, 1.15, -1.95); W.scene.add(bowl);
    const spoon = new THREE.Group(); W.scene.add(spoon); spoon.add(box(0.04, 0.02, 0.3, 0xcccccc, 0, 0, 0.1)); spoon.add(box(0.1, 0.03, 0.12, 0xcccccc, 0, 0, -0.06));
    const steam = []; for (let i = 0; i < 6; i++) { const s = box(0.06, 0.06, 0.06, 0xffffff); s.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }); s.userData.p = i / 6; W.scene.add(s); steam.push(s); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      G.lArm.rotation.x = -0.9; G.lArm.rotation.z = 0.35;
      const c = (t * 0.9) % 1; const up = c < 0.5 ? ease(c * 2) : ease((1 - c) * 2);
      G.rArm.rotation.x = lerp(-0.9, -2.0, up); G.rArm.rotation.z = lerp(-0.3, 0.25, up);
      spoon.position.set(lerp(0.05, 0.0, up), lerp(1.2, 2.0, up), lerp(-1.95, -2.25, up));
      G.mouth.scale.set(1.3, close ? 1 + up * 3 : 1, 1); G.noBlink = false;
      G.head.rotation.y = close ? 0 : 0.35; G.eyes.forEach(e => e.position.x = (e.position.x > 0 ? 0.12 : -0.12) + (close ? 0 : 0.03));
      steam.forEach((s, i) => { const p = (t * 0.5 + s.userData.p) % 1; s.position.set(sin(i * 2.1) * 0.1, 1.2 + p * 0.8, -1.95); s.material.opacity = 1 - p; });
      if (close) look(W.camera, [lerp(0.5, 0.3, t / d), 2.2, lerp(0.4, 0.0, t / d)], [0, 1.8, -2.3]);
      else look(W.camera, [lerp(1.5, 1.2, t / d), 2.3, lerp(3.4, 3.0, t / d)], [-0.2, 1.6, -2.4]);
    } };
  };
}
function cloudTalkShot() {
  const W = newWorld({ sky: 0x7fc8ff });
  const base = cloud(0xffffff, 8, 11); base.scale.set(1.6, 1.2, 1.8); W.scene.add(base);
  const big = cloud(0xf4f7fb, 7, 21); big.scale.set(1.5, 1.6, 1.2); big.position.set(1.2, 3.4, -2.5); W.scene.add(big);
  const face = new THREE.Group(); face.position.set(1.2, 3.6, -1.3); W.scene.add(face);
  face.add(box(0.18, 0.3, 0.05, 0x111111, -0.4, 0.2, 0)); face.add(box(0.18, 0.3, 0.05, 0x111111, 0.4, 0.2, 0));
  const mouth = box(0.4, 0.2, 0.05, 0x111111, 0, -0.3, 0); face.add(mouth);
  const sp = wordSprite("it's lowercase.", { size: 0.75, w: 1100, h: 300, font: 140 }); sp.position.set(0.5, 4.75, -0.6); W.scene.add(sp);
  const P = guy(); P.g.position.set(-1.0, 0.6, 0.8); P.g.rotation.y = 0.5; W.scene.add(P.g);
  const q = bubble('?'); q.position.set(-1.4, 3.5, 0.8); q.scale.setScalar(0.7); W.scene.add(q);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    mouth.scale.y = 0.4 + Math.abs(sin(t * 12)) * 1.2 * (t < 1.0 ? 1 : 0.2);
    P.head.rotation.z = 0.25; P.brow(-0.2); P.mouth.scale.set(0.8, 1, 1); P.lArm.rotation.z = -0.2;
    face.position.y = 3.6 + sin(t * 1.5) * 0.08; big.position.y = 3.4 + sin(t * 1.5) * 0.08;
    look(W.camera, [-0.3, 3.0, lerp(7.6, 6.8, t / d)], [0.1, 3.0, 0]);
  } };
}
function breadPodcast() {
  const L = podcastShot(false)();
  const br = bread(); br.position.set(0.55, 2.73, 0.3); br.rotation.y = 0.4; L.scene.add(br);
  const ep = wordSprite('EP.1: BREAD', { bg: '#fff3c4', size: 0.16, w: 900, h: 260, font: 150 }); ep.position.set(0.85, 3.25, 0); L.scene.add(ep);
  return L;
}

// ---- fridge extras
function grandmaShot() {
  const W = newWorld(); room(W.scene, 0xe9d3e0, 0xa8774d);
  const chair = new THREE.Group(); chair.position.set(0, 0, 0); W.scene.add(chair);
  chair.add(box(1.0, 0.1, 0.9, 0x7a4f2a, 0, 0.8, 0)); chair.add(box(1.0, 1.4, 0.1, 0x7a4f2a, 0, 1.5, -0.42));
  for (const x of [-0.45, 0.45]) { chair.add(box(0.08, 0.75, 0.08, 0x7a4f2a, x, 0.42, 0.35)); chair.add(box(0.08, 0.75, 0.08, 0x7a4f2a, x, 0.42, -0.35)); const r = box(0.08, 0.06, 1.4, 0x6e4a2a, x, 0.05, 0); chair.add(r); }
  const Gm = grandma(); Gm.sit(); Gm.g.position.set(0, -0.08, 0.05); chair.add(Gm.g);
  const yarn = blob(0.2, 0xd9342b, 0.9, 0.2, 0.8, 1); W.scene.add(yarn);
  const scarf = box(0.3, 0.02, 1.6, 0xff8fb1, 0.3, 0.02, 1.2); W.scene.add(scarf);
  const nL = cyl(0.015, 0.015, 0.5, 0xcccccc, 5), nR = cyl(0.015, 0.015, 0.5, 0xcccccc, 5); W.scene.add(nL, nR);
  const C = cat(); C.position.set(-1.1, 0, 0.9); C.rotation.y = 0.6; W.scene.add(C);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    chair.rotation.x = sin(t * 2.2) * 0.08;
    Gm.lArm.rotation.x = Gm.rArm.rotation.x = -1.1; Gm.lArm.rotation.z = 0.35; Gm.rArm.rotation.z = -0.35;
    const k = sin(t * 14) * 0.08;
    nL.position.set(-0.12, 1.25 + k, 0.75); nL.rotation.z = 0.8; nR.position.set(0.12, 1.25 - k, 0.75); nR.rotation.z = -0.8;
    Gm.mouth.scale.set(1.4, 0.8, 1); Gm.head.rotation.x = 0.2;
    look(W.camera, [lerp(1.6, 1.2, t / d), 2.4, lerp(4.8, 4.2, t / d)], [0, 1.6, 0]);
  } };
}
function bahamasShot() {
  const W = newWorld({ sky: 0xb4c6d8, sun: 1.4 }); outside(W.scene, 0xeef4fa);
  const P = guy({ cap: null, shirt: 0xff8fb1 }); P.headMesh.material = mat(0xaed4f0); P.g.position.z = 0.5; W.scene.add(P.g);
  P.torso.scale.set(1.12, 1.02, 1.15); addBahamas(P);
  const fall = snow(W.scene);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    fall(t); P.g.position.x = sin(t * 70) * 0.03;
    P.lArm.rotation.z = -0.25; P.rArm.rotation.z = 0.25; P.mouth.scale.set(1.5, 1 + Math.abs(sin(t * 40)) * 2, 1);
    look(W.camera, [lerp(0.3, 0.1, t / d), 1.9, lerp(3.0, 2.5, t / d)], [0, 1.75, 0.5]);
  } };
}
function yogurtShot(mode) { // 'there' | 'watch' | 'tyler'
  return () => {
    const W = newWorld({ hemi: 1.3 }); kitchen(W);
    const Fr = fridge(); Fr.g.position.set(0, 0, -2.0); Fr.door.rotation.y = -1.9; W.scene.add(Fr.g);
    const y = yogurt(); y.position.set(0.48, 1.03, -1.85); y.rotation.y = mode === 'watch' ? 0.3 : -0.4; W.scene.add(y);
    let P = null, K = null;
    if (mode !== 'tyler') { P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0); P.g.position.set(-0.15, 0.12, -2.05); P.g.scale.set(0.8, 0.97, 0.75); W.scene.add(P.g); P.lArm.rotation.z = -0.2; P.rArm.rotation.z = 0.2; }
    else { K = person(kidOpts); K.headMesh.material = mat(0x7ec8f0); const pop = popsicle(K); pop.scale.setScalar(0.3); pop.position.set(-0.25, 1.15, -2.0); W.scene.add(pop); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const dir = mode === 'watch' ? -0.012 : (sin(t * 2) > 0 ? 0.01 : -0.01);
      y.userData.eyes.forEach((e, i) => e.position.x = (i ? 0.06 : -0.06) + dir);
      if (P) { P.head.rotation.y = mode === 'watch' ? 0.4 : 0; P.eyes.forEach(e => e.position.x = (e.position.x > 0 ? 0.12 : -0.12) + (mode === 'watch' ? 0.03 : 0)); P.brow(mode === 'watch' ? -0.15 : 0); }
      const k = ease(t / d);
      if (mode === 'watch') look(W.camera, [lerp(0.9, 0.6, k), 1.35, lerp(-0.6, -1.1, k)], [0.45, 1.22, -1.85]);
      else if (mode === 'tyler') look(W.camera, [0.2, 1.5, lerp(0.6, 0.1, k)], [0.1, 1.3, -1.9]);
      else look(W.camera, [lerp(1.4, 1.1, k), 2.0, lerp(1.4, 0.8, k)], [0.15, 1.55, -1.9]);
      return { tint: mode === 'watch' ? `rgba(20,0,40,${0.25 * k})` : '' };
    } };
  };
}
function tylerShot() {
  const W = newWorld(); outside(W.scene);
  const K = person(kidOpts); K.g.position.set(0, 0, 0.5); W.scene.add(K.g);
  const tag = nameTag('TYLER', 0.36, 0.24); tag.position.set(0.12, 0.6, 0.225); K.torso.add(tag);
  const P = guy({ cap: null }); P.headMesh.material = mat(0xaed4f0);
  const pop = popsicle(P); pop.scale.setScalar(0.24); pop.position.set(0.45, 0.95, 0.9); W.scene.add(pop);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    K.rArm.rotation.x = -1.2; K.mouth.scale.set(2, 1.2, 1); K.brow(-0.15);
    K.g.rotation.y = sin(t * 1.2) * 0.1;
    look(W.camera, [lerp(0.4, 0.2, t / d), 1.35, lerp(3.0, 2.5, t / d)], [0.1, 1.15, 0.5]);
  } };
}

const CL = couchLong, WL = wifiLong, FL = fridgeLong;
const cv3 = [
  { at: 0, build: b(CL[0]) }, { at: 2, build: b(CL[1]) },
  { at: 3, build: grapeShot(false) }, { at: 5, build: grapeShot(true) },
  { at: 6, build: b(CL[2]) }, { at: 8, build: kevinShot(false) }, { at: 9, build: kevinShot(true) },
  { at: 10, build: b(CL[3]) }, { at: 11, build: b(CL[4]) },
  { at: 14, build: b(CL[5]) }, { at: 16, build: b(CL[6]) }, { at: 17, build: pennyShot },
  { at: 19, build: b(CL[7]) }, { at: 21, build: b(CL[8]) }, { at: 25, build: boatChannelShot },
  { at: 26, build: b(CL[9]) }, { at: 28, build: b(CL[10]) }, { at: 30, build: b(CL[11]) }, { at: 32, build: b(CL[12]) },
  { at: 34, build: b(CL[13]) }, { at: 37, build: b(CL[14]) }, { at: 39, build: b(CL[15]) }, { at: 43, build: b(CL[16]) },
];
const wv3 = [
  { at: 0, build: b(WL[0]) }, { at: 2, build: b(WL[1]) }, { at: 4, build: b(WL[2]) }, { at: 5, build: b(WL[3]) },
  { at: 7, build: garyShot(false) }, { at: 9, build: garyShot(true) }, { at: 10, build: b(WL[5]) },
  { at: 13, build: b(WL[6]) }, { at: 14, build: b(WL[7]) }, { at: 16, build: b(WL[8]) }, { at: 18, build: b(WL[9]) },
  { at: 21, build: cloudTalkShot }, { at: 22, build: b(WL[10]) }, { at: 24, build: b(WL[11]) }, { at: 26, build: b(WL[12]) },
  { at: 29, build: b(WL[13]) }, { at: 32, build: breadPodcast }, { at: 33, build: b(WL[14]) }, { at: 36, build: b(WL[15]) },
  { at: 38, build: garyShot(true) }, { at: 40, build: b(WL[16]) }, { at: 42, build: b(WL[17]) }, { at: 44, build: b(WL[18]) },
];
const fv3 = [
  { at: 0, build: b(FL[0]) }, { at: 2, build: snowShot({ shirt: 0xff8fb1, bahamas: true }) }, { at: 4, build: grandmaShot }, { at: 5, build: bahamasShot },
  { at: 6, build: snowShot({ shirt: 0xff8fb1, bahamas: true, q: '?' }) }, { at: 7, build: b(FL[3]) }, { at: 9, build: b(FL[4]) },
  { at: 11, build: b(FL[5]) }, { at: 14, build: b(FL[6]) }, { at: 16, build: b(FL[7]) },
  { at: 18, build: yogurtShot('there') }, { at: 20, build: yogurtShot('watch') },
  { at: 21, build: b(FL[8]) }, { at: 23, build: b(FL[9]) }, { at: 25, build: tylerShot }, { at: 26, build: b(FL[10]) }, { at: 27, build: b(FL[11]) },
  { at: 29, build: b(FL[12]) }, { at: 31, build: b(FL[13]) }, { at: 33, build: yogurtShot('tyler') },
  { at: 35, build: b(FL[14]) }, { at: 37, build: b(FL[15]) }, { at: 40, build: b(FL[16]) }, { at: 42, build: b(FL[17]) },
];


/* =========================== BATCH 2: new characters / structures / settings =========================== */
function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function camLabel(W, text, { bg = '#ffffff', fg = '#111', y = 0.6, size = 0.17 } = {}) {
  W.scene.add(W.camera);
  const sp = wordSprite(text, { bg, fg, size, w: Math.max(500, text.length * 95), h: 260, font: 150 });
  sp.position.set(0, y, -2); sp.material.depthTest = false; sp.renderOrder = 10; W.camera.add(sp);
  return sp;
}
function eyeWhites(P) { // visible eyes for dark scenes
  P.eyes.forEach(e => { const w = box(0.13, 0.15, 0.02, 0xffffff, e.position.x, e.position.y, 0.29); w.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); P.head.add(w); e.position.z = 0.305; e.material = new THREE.MeshBasicMaterial({ color: 0x111111 }); });
}
function hop(P, t, big = false) {
  P.g.position.y = Math.abs(sin(t * 9)) * 0.22;
  P.rLeg.rotation.x = -1.3; P.lLeg.rotation.x = 0.1;
  P.lArm.rotation.x = P.rArm.rotation.x = -0.7; P.lArm.rotation.z = 0.25; P.rArm.rotation.z = -0.1;
  P.g.rotation.z = sin(t * 9) * 0.08;
  P.mouth.scale.set(big ? 2 : 1.4, big ? 5 : 2.5, 1); P.brow(-0.3);
}
function redToe(P) { const t = box(0.2, 0.16, 0.12, 0xff2a2a, 0, 0, 0.18); t.material = new THREE.MeshBasicMaterial({ color: 0xff2a2a }); P.rLeg.userData.end.add(t); return t; }
function dizzyStars(W, P, n = 4) {
  const ss = []; for (let i = 0; i < n; i++) { const s = sprite(starTex(), 0.22); W.scene.add(s); ss.push(s); }
  return t => ss.forEach((s, i) => { const a = t * 5 + i * PI * 2 / n; const hp = new THREE.Vector3(); P.head.getWorldPosition(hp); s.position.set(hp.x + Math.cos(a) * 0.45, hp.y + 0.85 + sin(a * 2) * 0.05, hp.z + sin(a) * 0.45); s.material.rotation = t * 4; });
}
function confetti(W, n = 70, area = 4, top = 6) {
  const cs = [0xff6f91, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xb05be0, 0xffffff]; const r = rng(7); const ps = [];
  for (let i = 0; i < n; i++) { const p = box(0.08, 0.02, 0.12, cs[i % cs.length]); p.castShadow = false; p.userData.s = [r(), r(), r()]; W.scene.add(p); ps.push(p); }
  return t => ps.forEach(p => { const [a, b, c] = p.userData.s; p.position.set((a - 0.5) * area * 2, top - ((t * (1.2 + b) + c * top) % top), (b - 0.5) * 3 + 1); p.rotation.set(t * 5 * a, t * 4 * b, 0); });
}
function chunkyText(text, w, h, bg, fg, font = 150) {
  return textTexture((c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.font = `${font}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, W / 2, H / 2 + 6); }, w, h);
}

/* ---------- characters ---------- */
function beanieGuy() {
  const P = person({ shirt: 0x3f9e3f, pants: 0x555a60, hair: 0x5a3a22, skin: 0xe0ac69, shoe: 0x222222 });
  P.head.add(box(0.64, 0.24, 0.64, 0xf28c28, 0, 0.66, 0)); P.head.add(box(0.66, 0.08, 0.66, 0xd9721a, 0, 0.55, 0));
  P.head.add(box(0.2, 0.1, 0.2, 0xf28c28, 0, 0.82, 0));
  P.head.add(box(0.5, 0.14, 0.08, 0x5a3a22, 0, 0.08, 0.27)); P.head.add(box(0.08, 0.3, 0.3, 0x5a3a22, -0.27, 0.15, 0.12)); P.head.add(box(0.08, 0.3, 0.3, 0x5a3a22, 0.27, 0.15, 0.12));
  P.torso.add(box(0.3, 0.12, 0.02, 0x2e7a2e, 0, 0.35, 0.215));
  return P;
}
function manager() {
  const P = person({ shirt: 0xffffff, pants: 0x26355e, hair: 0x2b1a10, skin: 0xd9a066, shoe: 0x111111 });
  P.torso.add(box(0.1, 0.5, 0.02, 0xd9342b, 0, 0.5, 0.215)); P.head.add(box(0.3, 0.06, 0.03, 0x2b1a10, 0, 0.21, 0.3));
  const b = plane(0.26, 0.1, chunkyText('MANAGER', 400, 150, '#ffd21f', '#111', 100), 0.2, 0.68, 0.225, false); P.torso.add(b);
  return P;
}
function doug() {
  const P = person({ shirt: 0x8e6bbf, pants: 0xc8a06a, hair: 0xd9b84a, skin: 0xf1c27d, shoe: 0xffffff });
  P.head.add(box(0.6, 0.08, 0.1, 0x111111, 0, 0.55, 0.28));
  return P;
}
function cow(pearls = true) {
  const g = new THREE.Group(); const W_ = 0xf4f4f4, B = 0x222222;
  g.add(box(0.9, 0.8, 1.7, W_, 0, 1.1, 0));
  for (const [x, y, z, w, h, d] of [[0.455, 1.2, 0.3, 0.02, 0.4, 0.5], [-0.455, 1.0, -0.4, 0.02, 0.35, 0.6], [0.455, 0.95, -0.5, 0.02, 0.3, 0.3], [0, 1.505, -0.2, 0.5, 0.02, 0.5]]) g.add(box(w, h, d, B, x, y, z));
  for (const [x, z] of [[-0.3, 0.6], [0.3, 0.6], [-0.3, -0.6], [0.3, -0.6]]) { g.add(box(0.2, 0.7, 0.2, W_, x, 0.35, z)); g.add(box(0.22, 0.12, 0.22, B, x, 0.06, z)); }
  g.add(box(0.36, 0.2, 0.36, 0xffb3c7, 0, 0.62, -0.3));
  const head = new THREE.Group(); head.position.set(0, 1.45, 0.95); g.add(head);
  head.add(box(0.55, 0.55, 0.5, W_, 0, 0, 0)); head.add(box(0.5, 0.25, 0.2, 0xffb3c7, 0, -0.15, 0.3));
  head.add(box(0.05, 0.05, 0.02, 0x7a3a4a, -0.1, -0.13, 0.41)); head.add(box(0.05, 0.05, 0.02, 0x7a3a4a, 0.1, -0.13, 0.41));
  const eyes = [box(0.08, 0.1, 0.02, B, -0.14, 0.1, 0.26), box(0.08, 0.1, 0.02, B, 0.14, 0.1, 0.26)]; head.add(...eyes);
  const lashes = [box(0.14, 0.03, 0.02, B, -0.14, 0.18, 0.265), box(0.14, 0.03, 0.02, B, 0.14, 0.18, 0.265)]; lashes[0].rotation.z = 0.3; lashes[1].rotation.z = -0.3; head.add(...lashes);
  head.add(box(0.2, 0.08, 0.1, B, -0.36, 0.12, 0)); head.add(box(0.2, 0.08, 0.1, B, 0.36, 0.12, 0));
  head.add(box(0.06, 0.18, 0.06, 0xeee4c4, -0.2, 0.33, 0)); head.add(box(0.06, 0.18, 0.06, 0xeee4c4, 0.2, 0.33, 0));
  if (pearls) for (let i = 0; i < 11; i++) { const a = -PI * 0.9 + i * PI * 1.8 / 10; head.add(blob(0.045, 0xfdfbf2, Math.cos(a) * 0.3, -0.32 + Math.abs(sin(a)) * 0.02, -0.05 + sin(a) * 0.3, 1)); }
  const tail = new THREE.Group(); tail.position.set(0, 1.4, -0.86); g.add(tail); const tm = box(0.06, 0.6, 0.06, W_, 0, -0.3, 0); tail.add(tm); tail.add(box(0.12, 0.14, 0.12, B, 0, -0.62, 0));
  g.userData = { head, tail, eyes, lashes };
  g.userData.idle = t => { tail.rotation.z = sin(t * 2.4) * 0.35; };
  return g;
}
function cart() {
  const g = new THREE.Group();
  const bask = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 1.1, 4, 3, 6), new THREE.MeshBasicMaterial({ color: 0x9aa0a6, wireframe: true })); bask.position.y = 0.95; g.add(bask);
  g.add(box(0.82, 0.04, 1.12, 0x9aa0a6, 0, 0.68, 0));
  g.add(box(0.86, 0.08, 0.08, 0xd9342b, 0, 1.35, -0.65)); g.add(box(0.04, 0.45, 0.04, 0x9aa0a6, -0.38, 1.12, -0.6)); g.add(box(0.04, 0.45, 0.04, 0x9aa0a6, 0.38, 1.12, -0.6));
  g.add(box(0.04, 0.6, 0.04, 0x9aa0a6, -0.35, 0.35, 0.45)); g.add(box(0.04, 0.6, 0.04, 0x9aa0a6, 0.35, 0.35, 0.45)); g.add(box(0.04, 0.6, 0.04, 0x9aa0a6, -0.35, 0.35, -0.45)); g.add(box(0.04, 0.6, 0.04, 0x9aa0a6, 0.35, 0.35, -0.45));
  for (const [x, z] of [[-0.35, 0.45], [0.35, 0.45], [-0.35, -0.45], [0.35, -0.45]]) { const w = cyl(0.07, 0.07, 0.05, 0x222222, 8, x, 0.07, z); w.rotation.z = PI / 2; g.add(w); }
  return g;
}
function shelfUnit(x, z0, z1, face, seed) {
  const g = new THREE.Group(); const len = z1 - z0, zc = (z0 + z1) / 2, r = rng(seed);
  g.add(box(0.12, 2.7, len, 0xc9ced4, x, 1.35, zc));
  const cs = [0xd9342b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xf28c28, 0xffffff, 0xb05be0, 0x2ec4b6, 0xff6f91];
  for (const y of [0.25, 0.85, 1.45, 2.05]) {
    g.add(box(0.85, 0.06, len, 0xe3e6ea, x + face * 0.42, y, zc)); g.add(box(0.04, 0.12, len, 0x3b6fd6, x + face * 0.85, y - 0.02, zc));
    for (let z = z0 + 0.2; z < z1 - 0.15; z += 0.3) { const h = 0.22 + r() * 0.28; g.add(box(0.5, h, 0.24, cs[Math.floor(r() * cs.length)], x + face * 0.4, y + 0.03 + h / 2, z)); }
  }
  return g;
}
function storeSet(W, aisleNo = '7') {
  W.scene.add(box(20, 0.2, 20, 0xeeeeee, 0, -0.1, 0));
  for (let x = -6; x <= 6; x += 0.8) W.scene.add(box(0.02, 0.01, 20, 0xd6d6d6, x, 0.003, 0));
  for (let z = -8; z <= 8; z += 0.8) W.scene.add(box(20, 0.01, 0.02, 0xd6d6d6, 0, 0.003, z));
  W.scene.add(box(20, 8, 0.2, 0xdfe9f0, 0, 4, -7)); W.scene.add(box(20, 0.2, 20, 0xf6f6f6, 0, 5.2, 0));
  for (let z = -5; z <= 3; z += 2.5) { const l = box(0.3, 0.06, 1.6, 0xffffff, 0, 5.08, z); l.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); W.scene.add(l); }
  W.scene.add(shelfUnit(-2.4, -6.5, 3, 1, 3)); W.scene.add(shelfUnit(2.4, -6.5, 3, -1, 9));
  const sg = plane(1.2, 0.6, chunkyText('AISLE ' + aisleNo, 512, 256, '#3b6fd6', '#fff', 130), 0, 4.1, -1.5, false); W.scene.add(sg);
  W.scene.add(box(0.02, 0.8, 0.02, 0x666666, -0.4, 4.7, -1.5)); W.scene.add(box(0.02, 0.8, 0.02, 0x666666, 0.4, 4.7, -1.5));
  const spill = cyl(0.5, 0.5, 0.01, 0xfff3c4, 12, 1.0, 0.01, 1.6); W.scene.add(spill);
  const wet = new THREE.Group(); wet.position.set(1.5, 0, 1.0); wet.rotation.y = -0.5; W.scene.add(wet);
  const a = box(0.5, 0.8, 0.03, 0xffd21f, 0, 0.4, 0.12); a.rotation.x = 0.25; const b2 = box(0.5, 0.8, 0.03, 0xffd21f, 0, 0.4, -0.12); b2.rotation.x = -0.25; wet.add(a, b2);
  const wt = plane(0.42, 0.25, chunkyText('WET FLOOR', 512, 300, '#ffd21f', '#111', 120), 0, 0.5, 0.155, false); wt.rotation.x = 0.25; wet.add(wt);
}
function heatLamp(W, x = 0, z = -1.5) {
  const g = new THREE.Group(); g.position.set(x, 0, z); W.scene.add(g);
  g.add(box(3.4, 1.1, 1.2, 0x9aa0a6, 0, 0.55, 0)); g.add(box(3.5, 0.08, 1.3, 0x7b8188, 0, 1.12, 0));
  const lamp = box(3.4, 0.15, 0.9, 0xff8a2a, 0, 2.5, 0); lamp.material = new THREE.MeshBasicMaterial({ color: 0xff8a2a }); g.add(lamp);
  g.add(box(0.05, 1.3, 0.05, 0x666666, -1.6, 1.85, -0.4)); g.add(box(0.05, 1.3, 0.05, 0x666666, 1.6, 1.85, -0.4));
  const pl = new THREE.PointLight(0xffa040, 8, 4); pl.position.set(0, 2.2, 0.3); g.add(pl);
  const tag = plane(0.5, 0.22, chunkyText('HOT FOOD', 512, 220, '#d9342b', '#fff', 120), 0, 0.85, 0.61, false); g.add(tag);
  return g;
}
function dome(item) {
  const g = new THREE.Group(); g.add(cyl(0.55, 0.55, 0.06, 0x111111, 16, 0, 0.03, 0));
  if (item) { item.position.y = 0.06; g.add(item); }
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 6, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 })); d.position.y = 0.06; g.add(d);
  return g;
}
function roastChicken(withHead) {
  const g = new THREE.Group();
  const body = blob(0.35, 0xb5651d, 0, 0.25, 0, 1); body.scale.set(1.15, 0.75, 1); g.add(body);
  for (const x of [-0.25, 0.25]) { const l = blob(0.12, 0xa0521a, x, 0.2, 0.25, 0); g.add(l); g.add(box(0.05, 0.05, 0.14, 0xf4e6cc, x, 0.25, 0.38)); }
  let P = null;
  if (withHead) { P = beanieGuy(); P.g.remove(P.head); P.head.scale.setScalar(0.55); P.head.position.set(0, 0.32, 0.12); g.add(P.head); }
  g.userData.P = P; return g;
}
function priceSprite(text, s = 0.2) { return wordSprite(text, { bg: '#ffd21f', size: s, w: 500, h: 260, font: 150 }); }

/* ---------- V4: rotisserie chicken (start at the ending) ---------- */
function chickenShelfShot(final) {
  return () => {
    const W = newWorld({ sky: 0xdfe9f0, hemi: 1.8 }); storeSet(W);
    const hl = heatLamp(W, 0, -0.5);
    const ch = roastChicken(true); const d = dome(ch); d.position.set(0, 1.16, -0.4); hl.parent.add(d);
    const d2 = dome(roastChicken(false)); d2.position.set(-1.1, 1.16, -0.4); W.scene.add(d2);
    const d3 = dome(roastChicken(false)); d3.position.set(1.1, 1.16, -0.4); W.scene.add(d3);
    const pt = priceSprite('$6.99', 0.16); pt.position.set(0.62, 1.75, -0.1); W.scene.add(pt);
    const P = ch.userData.P;
    return { scene: W.scene, camera: W.camera, update(t, dd) {
      P.blink(t + (final ? 2 : 0.4)); P.mouth.scale.set(final ? 1 : 1.3, final ? 1 : 1.5, 1); P.head.rotation.z = sin(t * 1.3) * 0.08;
      if (final) look(W.camera, [0, 1.75, lerp(1.6, 1.3, t / dd)], [0, 1.55, -0.4]);
      else look(W.camera, [lerp(0.6, 0.2, t / dd), 2.0, lerp(3.2, 2.4, ease(t / dd))], [0, 1.45, -0.4]);
    } };
  };
}
function rewindShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
  const P = beanieGuy(); W.scene.add(P.g); P.g.rotation.y = PI;
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.g.position.set(0, 0, lerp(-3, 2.0, t / d)); P.lLeg.rotation.x = sin(t * 30) * 0.6; P.rLeg.rotation.x = -sin(t * 30) * 0.6;
    P.lArm.rotation.x = -sin(t * 30) * 0.5; P.rArm.rotation.x = sin(t * 30) * 0.5;
    look(W.camera, [1.2, 2.6, 6.5], [0, 1.4, 0]);
    return { rewind: true, tint: 'rgba(40,60,120,0.18)' };
  } };
}
function noMilkHome() {
  const W = newWorld(); kitchen(W);
  const Fr = fridge(); Fr.g.position.set(-1.5, 0, -2.0); Fr.door.rotation.y = -1.9; W.scene.add(Fr.g);
  const P = beanieGuy(); P.g.position.set(0.4, 0, 0.4); W.scene.add(P.g);
  const carton = new THREE.Group(); carton.add(box(0.22, 0.4, 0.22, 0xffffff, 0, 0, 0)); carton.add(box(0.22, 0.08, 0.22, 0x3b6fd6, 0, 0.1, 0)); const roof = box(0.16, 0.12, 0.23, 0xffffff, 0, 0.25, 0); roof.rotation.z = PI / 4; carton.add(roof);
  carton.rotation.z = PI * 0.9; P.rArm.userData.end.add(carton); carton.position.set(0, -0.25, 0.1);
  const drop = box(0.04, 0.06, 0.04, 0xffffff); drop.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); W.scene.add(drop);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.rArm.rotation.x = -2.6; P.rArm.rotation.z = 0.25; P.head.rotation.x = -0.4; P.mouth.scale.set(1.3, 2.5, 1); P.brow(0.15);
    const p = (t * 0.8) % 1; const hp = new THREE.Vector3(); carton.getWorldPosition(hp); drop.position.set(hp.x, hp.y - 0.25 - p * 1.4, hp.z); drop.visible = p < 0.9;
    look(W.camera, [lerp(0.3, 0.6, t / d), 2.4, lerp(5.2, 4.4, t / d)], [0.4, 2.2, 0.4]);
  } };
}
function outOfMilkShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W, '3');
  const dairy = new THREE.Group(); dairy.position.set(0, 0, -4.5); W.scene.add(dairy);
  dairy.add(box(4, 3, 1.2, 0xffffff, 0, 1.5, 0)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.6), new THREE.MeshBasicMaterial({ color: 0xcfeeff })); gl.position.set(0, 1.55, 0.61); dairy.add(gl);
  for (const y of [0.6, 1.3, 2.0]) dairy.add(box(3.7, 0.04, 0.9, 0xbfc5cc, 0, y, 0.1));
  dairy.add(plane(2.2, 0.6, chunkyText('OUT OF MILK', 768, 220, '#d9342b', '#fff', 150), 0, 3.35, 0.62, false));
  dairy.add(plane(1.0, 0.36, chunkyText('SORRY :)', 512, 190, '#fff', '#111', 120), 1.0, 1.35, 0.63, false));
  const P = beanieGuy(); P.g.position.set(0.3, 0, -2.0); P.g.rotation.y = PI * 0.95; W.scene.add(P.g);
  const c = cart(); c.position.set(-0.6, 0, -1.6); c.rotation.y = PI; W.scene.add(c);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.head.rotation.y = sin(t * 2) * 0.2; P.lArm.rotation.z = -0.6; P.rArm.rotation.z = 0.6;
    look(W.camera, [lerp(1.0, 0.6, t / d), 2.6, lerp(4.0, 3.3, t / d)], [0, 1.8, -3.5]);
  } };
}
function cowAisleShot(nameIt) {
  return () => {
    const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
    const C = cow(); C.position.set(0.1, 0, -1.6); C.rotation.y = 0.25; W.scene.add(C);
    let nm = null;
    if (nameIt) { nm = nameTag('DEBRA', 0.42, 0.28); nm.position.set(0, -0.05, 0.43); C.userData.head.add(nm); }
    const st = nameIt === 'pearls' ? sprite(starTex(), 0.18) : null; if (st) W.scene.add(st);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      C.userData.head.rotation.y = sin(t * 0.9) * 0.15; C.userData.head.rotation.x = sin(t * 1.7) * 0.05;
      const bl = ((t + 0.8) % 2.9) < 0.12 ? 0.1 : 1; C.userData.eyes.forEach(e => e.scale.y = bl);
      if (st) { st.position.set(0.28, 1.15, -0.4); st.material.rotation = t * 3; st.scale.setScalar(0.15 + 0.06 * Math.abs(sin(t * 6))); }
      if (!nameIt) look(W.camera, [lerp(1.2, 0.8, t / d), 2.4, lerp(4.8, 4.0, t / d)], [0, 1.6, -1.5]);
      else if (nameIt === 'pearls') look(W.camera, [lerp(1.0, 0.85, t / d), 1.45, lerp(1.0, 0.8, t / d)], [0.25, 1.15, -0.6]);
      else look(W.camera, [lerp(0.5, 0.3, t / d), 1.7, lerp(1.4, 0.95, t / d)], [0.2, 1.35, -0.5]);
    } };
  };
}
function cartMilkShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
  const C = cow(); C.position.set(0.3, 0, -1.6); C.rotation.y = PI / 2; W.scene.add(C);
  const P = beanieGuy(); W.scene.add(P.g); const c = cart(); W.scene.add(c);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    const cyc = (t * 1.3) % 1; const push = cyc < 0.6 ? ease(cyc / 0.6) : 1 - ease((cyc - 0.6) / 0.4);
    const z = lerp(1.6, 0.0, push);
    c.position.set(0.25, 0, z - 0.95); c.rotation.y = PI; c.rotation.x = push > 0.95 ? -0.08 : 0;
    P.g.position.set(0.25, 0, z); P.g.rotation.y = PI; P.lArm.rotation.x = P.rArm.rotation.x = -1.4; P.lLeg.rotation.x = sin(t * 14) * 0.4; P.rLeg.rotation.x = -sin(t * 14) * 0.4;
    C.userData.head.rotation.y = -0.5 + (push > 0.95 ? 0.15 : 0); C.position.x = 0.3 + (push > 0.95 ? 0.05 : 0);
    look(W.camera, [-1.5, 3.6, 5.2], [0.3, 0.9, -0.7]);
  } };
}
function offendedShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
  const C = cow(); C.position.set(0, 0, -1.6); W.scene.add(C);
  const brows = [box(0.18, 0.04, 0.03, 0x222222, -0.14, 0.22, 0.27), box(0.18, 0.04, 0.03, 0x222222, 0.14, 0.22, 0.27)]; brows[0].rotation.z = -0.4; brows[1].rotation.z = 0.4; C.userData.head.add(...brows);
  C.userData.lashes.forEach(l => l.visible = false);
  const ex = bubble('!', '#d9342b'); ex.position.set(0.55, 2.4, -0.6); ex.scale.setScalar(0.6); W.scene.add(ex);
  const steam = []; for (let i = 0; i < 6; i++) { const s = box(0.08, 0.08, 0.08, 0xffffff); s.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }); s.userData.p = i / 6; s.userData.side = i % 2 ? 1 : -1; W.scene.add(s); steam.push(s); }
  return { scene: W.scene, camera: W.camera, update(t, d) {
    C.userData.head.rotation.z = sin(t * 30) * 0.03;
    steam.forEach(s => { const p = (t * 1.2 + s.userData.p) % 1; s.position.set(s.userData.side * (0.25 + p * 0.2), 1.5 + p * 0.6, -0.55); s.material.opacity = 1 - p; });
    look(W.camera, [0, 1.6, lerp(1.6, 1.2, t / d)], [0, 1.5, -0.6]);
  } };
}
function complaintShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
  const desk = new THREE.Group(); desk.position.set(0, 0, -2.6); W.scene.add(desk);
  desk.add(box(3, 1.2, 0.8, 0x3b6fd6, 0, 0.6, 0)); desk.add(box(3.1, 0.08, 0.9, 0xffffff, 0, 1.22, 0));
  desk.add(plane(2.4, 0.5, chunkyText('CUSTOMER SERVICE', 1024, 210, '#3b6fd6', '#fff', 140), 0, 3.0, 0.1, false));
  const bell = blob(0.1, 0xd9b84a, 0.9, 1.3, 0.1); desk.add(bell);
  const M = manager(); M.g.position.set(0, 0, -3.3); W.scene.add(M.g);
  const C = cow(); C.position.set(-1.0, 0, -0.9); C.rotation.y = PI / 2; W.scene.add(C);
  const paper = plane(0.4, 0.5, textTexture((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9342b'; c.font = '70px Anton'; c.textAlign = 'center'; c.fillText('COMPLAINT', w / 2, 80); c.fillStyle = '#999'; for (let i = 0; i < 7; i++) c.fillRect(40, 120 + i * 45, w - 80 - (i % 3) * 60, 14); }, 400, 500), 0, -0.25, 0.42, false);
  C.userData.head.add(paper);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    C.userData.head.rotation.x = sin(t * 3) * 0.08; M.mouth.scale.set(1, 1.5, 1); M.head.rotation.x = 0.15;
    look(W.camera, [lerp(0.8, 0.5, t / d), 2.3, lerp(3.6, 3.2, t / d)], [-0.2, 1.4, -1.4]);
  } };
}
function managerAgreesShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
  const M = manager(); M.g.position.set(-0.4, 0, -1.2); M.g.rotation.y = 0.3; W.scene.add(M.g);
  const C = cow(); C.position.set(1.1, 0, -1.8); C.rotation.y = -0.3; W.scene.add(C);
  const P = beanieGuy(); P.g.position.set(-0.6, 0, 1.4); P.g.rotation.y = PI * 0.85; W.scene.add(P.g);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    M.head.rotation.x = 0.25 * Math.max(0, sin(t * 7)); M.mouth.scale.set(1.2, 1, 1);
    C.userData.head.rotation.x = 0.15 * Math.max(0, sin(t * 7 + 1)); C.userData.head.rotation.y = -0.2;
    M.rArm.rotation.x = -1.2; M.rArm.rotation.z = -0.4;
    look(W.camera, [lerp(0.6, 0.3, t / d), 2.3, lerp(4.6, 4.0, t / d)], [0.1, 1.6, -1.2]);
  } };
}
function putOnShelfShot() {
  const W = newWorld({ sky: 0xdfe9f0, hemi: 1.8 }); storeSet(W);
  const hl = heatLamp(W, 0, -0.5);
  const P = beanieGuy(); P.g.position.set(0, 0.57, -0.4); P.g.scale.setScalar(0.62); W.scene.add(P.g); P.sit();
  const dm = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 6, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.22 })); dm.position.set(0, 1.16, -0.4); dm.scale.set(1, 1.6, 1); W.scene.add(dm);
  const sweat = []; for (let i = 0; i < 4; i++) { const s = box(0.04, 0.06, 0.04, 0x9fe8ff); s.material = new THREE.MeshBasicMaterial({ color: 0x9fe8ff }); s.userData.p = i / 4; W.scene.add(s); sweat.push(s); }
  return { scene: W.scene, camera: W.camera, update(t, d) {
    const k = clamp(t / d);
    P.headMesh.material = P.headMesh.material.isMeshLambertMaterial && !P._hm ? (P._hm = mat(0xe0ac69, { unique: true })) : P.headMesh.material;
    P.headMesh.material.color.lerpColors(new THREE.Color(0xe0ac69), new THREE.Color(0xc0602a), k);
    P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3; P.lArm.rotation.x = P.rArm.rotation.x = -0.8; P.mouth.scale.set(1, 0.6, 1); P.brow(0.2);
    sweat.forEach((s, i) => { const p = (t * 1.1 + s.userData.p) % 1; s.position.set((i % 2 ? 0.15 : -0.15), 2.05 - p * 0.4, -0.25); });
    look(W.camera, [lerp(0.8, 0.4, t / d), 1.9, lerp(3.4, 2.8, t / d)], [0, 1.6, -0.4]);
  } };
}
function dougBuysShot() {
  const W = newWorld({ sky: 0xdfe9f0 }); storeSet(W);
  const reg = new THREE.Group(); reg.position.set(0.3, 0, -1.4); W.scene.add(reg);
  reg.add(box(2.6, 1.0, 0.9, 0x555a60, 0, 0.5, 0)); reg.add(box(2.0, 0.04, 0.6, 0x222222, -0.2, 1.02, 0));
  reg.add(box(0.5, 0.35, 0.4, 0x333333, 1.0, 1.2, 0)); const disp = plane(0.42, 0.18, chunkyText('$6.99', 400, 170, '#111', '#39ff6a', 130), 1.0, 1.25, 0.21, false); reg.add(disp);
  const D = doug(); D.g.position.set(-0.4, 0, -0.5); W.scene.add(D.g);
  const ch = roastChicken(true); const dm = dome(ch); dm.scale.setScalar(0.6); W.scene.add(dm);
  const beep = wordSprite('BEEP', { bg: null, fg: '#d9342b', size: 0.2, w: 500, h: 260 }); beep.position.set(1.0, 1.75, -1.2); W.scene.add(beep);
  const P = ch.userData.P;
  return { scene: W.scene, camera: W.camera, update(t, d) {
    const k = ease(clamp(t / (d * 0.6)));
    dm.position.set(lerp(-0.8, 0.6, k), 1.04, -1.4);
    D.rArm.rotation.x = -1.0; D.rArm.rotation.z = 0.5; D.mouth.scale.set(1, 1, 1); D.head.rotation.y = 0.3;
    beep.visible = k > 0.98 && Math.floor(t * 4) % 2 === 0;
    P.blink(t); P.mouth.scale.set(1.3, 2, 1);
    look(W.camera, [lerp(0.3, 0.6, t / d), 2.4, 4.6], [0.2, 1.4, -1.0]);
  } };
}
function dougHomeShot(container) {
  return () => {
    const W = newWorld(); room(W.scene, 0xd8e8d0, 0x9c7a5a);
    W.scene.add(box(2.4, 0.1, 1.3, 0x9b6b3f, 0, 1.2, 0)); for (const [x, z] of [[-1.1, -0.55], [1.1, -0.55], [-1.1, 0.55], [1.1, 0.55]]) W.scene.add(box(0.1, 1.2, 0.1, 0x6e4a2a, x, 0.6, z));
    const D = doug(); D.sit(); D.g.position.set(-0.2, -0.15, -0.9); W.scene.add(D.g);
    const ch = roastChicken(true); const dm = dome(ch); dm.scale.setScalar(0.6); dm.position.set(0.7, 1.25, 0.2); W.scene.add(dm);
    const bowl = cyl(0.22, 0.14, 0.14, 0x3b6fd6, 10, -0.2, 1.32, -0.2); W.scene.add(bowl); W.scene.add(cyl(0.2, 0.2, 0.02, 0xfff3c4, 10, -0.2, 1.38, -0.2));
    for (let i = 0; i < 6; i++) W.scene.add(box(0.05, 0.03, 0.05, 0xf2c230, -0.28 + (i % 3) * 0.07, 1.4, -0.24 + Math.floor(i / 3) * 0.07));
    const spoon = box(0.04, 0.02, 0.28, 0xcccccc); W.scene.add(spoon);
    const P = ch.userData.P;
    let empty = null;
    if (container) { dm.children.forEach(c => { if (c === ch) c.visible = false; }); empty = ch;
      const C2 = dome(null); C2.scale.setScalar(0.6); C2.position.set(-0.75, 1.25, 0.15); W.scene.add(C2);
      const bin = cyl(0.3, 0.25, 0.8, 0x666666, 10, 1.6, 0.4, 0.6); W.scene.add(bin);
      ch.visible = true; dm.remove(ch); ch.position.set(1.6, 0.85, 0.6); ch.scale.setScalar(0.6); W.scene.add(ch);
      const hrt = wordSprite('<3', { bg: null, fg: '#ff4d6d', size: 0.25, w: 400, h: 260 }); hrt.position.set(-0.75, 1.9, 0.15); W.scene.add(hrt);
    }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const c = (t * 1.1) % 1; const up = c < 0.5 ? ease(c * 2) : ease((1 - c) * 2);
      if (!container) { D.rArm.rotation.x = lerp(-0.9, -2.0, up); spoon.position.set(-0.05, lerp(1.4, 2.05, up), lerp(-0.25, -0.65, up)); D.mouth.scale.set(1.2, 1 + up * 2.5, 1); D.head.rotation.y = 0; }
      else { D.rArm.rotation.x = -1.2; spoon.visible = false; D.head.rotation.y = -0.4; D.mouth.scale.set(2, 1.3, 1); D.brow(-0.2); }
      D.lArm.rotation.x = -0.8;
      P.blink(t); P.mouth.scale.set(1, container ? 3 : 1, 1); P.head.rotation.y = container ? 0.4 : -0.5;
      look(W.camera, [lerp(1.2, 0.9, t / d), 2.5, lerp(3.6, 3.1, t / d)], [0.1, 1.5, -0.2]);
    } };
  };
}

/* ---------- V5: mailed to Hawaii (time skips) ---------- */
function traveler() {
  const P = person({ shirt: 0x8e6bbf, pants: 0xf2f2f2, hair: 0x2b1a10, skin: 0xc68642, shoe: 0xff6f91, longHair: false, brow: 0x2b1a10 });
  P.head.add(box(0.18, 0.42, 0.18, 0x2b1a10, 0, 0.52, -0.36)); P.head.add(box(0.2, 0.08, 0.2, 0xff6f91, 0, 0.72, -0.34));
  P.head.add(box(0.05, 0.08, 0.05, 0xffd21f, -0.33, 0.18, 0.02)); P.head.add(box(0.05, 0.08, 0.05, 0xffd21f, 0.33, 0.18, 0.02));
  return P;
}
function suitcase() { const g = new THREE.Group(); g.add(box(0.5, 0.65, 0.25, 0x2ec4b6, 0, 0.4, 0)); g.add(box(0.06, 0.4, 0.04, 0x333333, 0, 0.9, 0)); g.add(box(0.2, 0.04, 0.04, 0x333333, 0, 1.1, 0)); for (const x of [-0.18, 0.18]) g.add(cyl(0.05, 0.05, 0.04, 0x111111, 8, x, 0.05, 0)).children.at(-1).rotation.x = PI / 2; return g; }
function airplane(s = 1) {
  const g = new THREE.Group();
  const f = cyl(0.45, 0.45, 5, 0xffffff, 10, 0, 0, 0); f.rotation.z = PI / 2; g.add(f);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.8, 10), mat(0xffffff)); nose.rotation.z = -PI / 2; nose.position.x = 2.9; g.add(nose);
  g.add(box(1.2, 0.08, 4.6, 0xdde3ea, 0.2, -0.1, 0)); g.add(box(0.7, 1.1, 0.08, 0x3b6fd6, -2.2, 0.6, 0)); g.add(box(0.6, 0.06, 1.6, 0xdde3ea, -2.2, 0.1, 0));
  for (let i = 0; i < 9; i++) g.add(box(0.12, 0.12, 0.02, 0x3b6fd6, -1.6 + i * 0.4, 0.15, 0.44));
  g.add(box(5, 0.08, 0.02, 0x3b6fd6, 0, -0.1, 0.45));
  g.scale.setScalar(s); return g;
}
function boardTex(status) {
  return textTexture((c, w, h) => {
    c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.font = '54px Anton'; c.fillStyle = '#888'; c.fillText('DEPARTURES', 24, 64);
    const rows = [['HAWAII', status], ['OHIO', 'ON TIME'], ['DENVER', 'ON TIME'], ['TOLEDO', 'CANCELLED']];
    rows.forEach(([a, b], i) => { c.fillStyle = '#ffd21f'; c.fillText(a, 24, 140 + i * 70); c.fillStyle = b.startsWith('DEL') || b.startsWith('CAN') ? '#ff4b4b' : '#39ff6a'; c.fillText(b, 330, 140 + i * 70); });
  }, 768, 420);
}
function airportSet(W, status = 'DEPARTED') {
  room(W.scene, 0xe9eef3, 0xcfd6dd, 20, false);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(12, 3.4), new THREE.MeshBasicMaterial({ color: 0x9fd8ff })); win.position.set(0, 2.6, -2.85); W.scene.add(win);
  for (let x = -6; x <= 6; x += 1.5) W.scene.add(box(0.1, 3.4, 0.1, 0x555a60, x, 2.6, -2.82));
  W.scene.add(box(12, 0.1, 0.1, 0x555a60, 0, 0.9, -2.82)); W.scene.add(box(12, 0.1, 0.1, 0x555a60, 0, 4.3, -2.82));
  for (let i = 0; i < 4; i++) { const seat = new THREE.Group(); seat.position.set(-3.2 + i * 0.7, 0, 0.6); W.scene.add(seat); seat.add(box(0.6, 0.1, 0.6, 0x3b6fd6, 0, 0.6, 0)); seat.add(box(0.6, 0.6, 0.1, 0x3b6fd6, 0, 0.95, -0.28)); seat.add(box(0.06, 0.6, 0.06, 0x555a60, 0, 0.3, 0)); }
  const board = plane(1.9, 1.04, boardTex(status), 2.8, 3.4, -2.7, false); W.scene.add(board);
  W.scene.add(plane(1.0, 0.45, chunkyText('GATE 12', 512, 230, '#ffd21f', '#111', 150), -2.2, 4.75, -2.7, false));
  W.scene.add(cyl(0.25, 0.2, 0.6, 0x666666, 10, 4.2, 0.3, 0.2));
  const vend = new THREE.Group(); vend.position.set(-4.5, 0, -1.6); W.scene.add(vend); vend.add(box(1, 2.2, 0.8, 0xd9342b, 0, 1.1, 0)); vend.add(plane(0.7, 1.2, chunkyText('SNAX', 256, 400, '#111', '#ffd21f', 100), 0, 1.4, 0.41, false));
  return { board };
}
function lateShot() {
  const W = newWorld(); airportSet(W);
  const pl = airplane(0.32); W.scene.add(pl);
  const P = traveler(); W.scene.add(P.g); const sc = suitcase(); W.scene.add(sc);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    pl.position.set(lerp(-4, 5, t / d), 2.6 + t * 0.25, -2.7); pl.rotation.z = 0.15;
    const x = lerp(-3.5, 0.5, ease(t / d)); P.g.position.set(x, Math.abs(sin(t * 14)) * 0.08, 1.4); P.g.rotation.y = PI / 2 - 0.3;
    P.lLeg.rotation.x = sin(t * 14) * 0.8; P.rLeg.rotation.x = -sin(t * 14) * 0.8; P.lArm.rotation.x = -sin(t * 14) * 0.7; P.rArm.rotation.x = -0.5;
    P.mouth.scale.set(1.4, 3, 1); P.brow(-0.25);
    sc.position.set(x - 0.6, Math.abs(sin(t * 14 + 1)) * 0.15, 1.5); sc.rotation.z = sin(t * 14) * 0.15;
    look(W.camera, [x * 0.6 + 0.5, 2.4, 6.4], [x * 0.6 + 0.3, 1.8, 0]);
  } };
}
function cardboard(label = 'HAWAII') {
  const g = new THREE.Group(); const C = 0xc8a06a;
  g.add(box(1.4, 0.08, 1.2, C, 0, 0.04, 0)); g.add(box(0.08, 1.5, 1.2, C, -0.66, 0.75, 0)); g.add(box(0.08, 1.5, 1.2, C, 0.66, 0.75, 0)); g.add(box(1.4, 1.5, 0.08, C, 0, 0.75, -0.56));
  const front = box(1.4, 1.5, 0.08, C, 0, 0.75, 0.56); g.add(front);
  const fl = new THREE.Group(); fl.position.set(0, 1.5, 0.56); g.add(fl); fl.add(box(1.4, 0.05, 0.6, 0xb8905a, 0, 0, -0.3));
  const fb = new THREE.Group(); fb.position.set(0, 1.5, -0.56); g.add(fb); fb.add(box(1.4, 0.05, 0.6, 0xb8905a, 0, 0, 0.3));
  g.add(plane(0.9, 0.45, chunkyText(label, 512, 256, '#ffffff', '#111', 130), 0, 0.95, 0.605, false));
  g.add(plane(0.6, 0.22, chunkyText('FRAGILE', 512, 190, '#d9342b', '#fff', 120), 0.25, 0.35, 0.605, false));
  g.add(box(1.42, 0.12, 0.02, 0xd9c08a, 0, 1.42, 0.6));
  g.userData = { fl, fb }; return g;
}
function mailSelfShot() {
  const W = newWorld(); room(W.scene, 0xdce6f2, 0xb9c3cc, 14, false);
  W.scene.add(box(4, 1.2, 0.9, 0x3b6fd6, 0, 0.6, -1.9)); W.scene.add(plane(2.4, 0.5, chunkyText('POST OFFICE', 1024, 210, '#d9342b', '#fff', 140), 0, 3.6, -2.88, false));
  W.scene.add(box(0.3, 0.4, 0.3, 0xffd21f, 1.4, 1.4, -1.9));
  const clerk = person({ shirt: 0x3b6fd6, pants: 0x26355e, hair: 0x8a8f99, skin: 0xf1c27d }); clerk.g.position.set(-0.6, 0, -2.6); W.scene.add(clerk.g);
  const bx = cardboard('HAWAII'); bx.position.set(0.4, 0, 0.4); W.scene.add(bx);
  const P = traveler(); W.scene.add(P.g);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    const k = ease(clamp(t / (d * 0.6)));
    P.g.position.set(0.4, lerp(0.3, -0.9, k), 0.4); P.lArm.rotation.x = P.rArm.rotation.x = -2.8 * (1 - k) - 0.2; P.mouth.scale.set(1.6, 1.2, 1);
    const k2 = ease(clamp((t - d * 0.6) / (d * 0.3)));
    bx.userData.fl.rotation.x = lerp(2.9, 0, k2); bx.userData.fb.rotation.x = lerp(-2.9, 0, k2);
    clerk.rArm.rotation.x = -1.3 + Math.abs(sin(t * 8)) * 0.3; clerk.mouth.scale.set(1, 1, 1);
    look(W.camera, [lerp(1.6, 1.2, t / d), 2.6, lerp(4.4, 3.8, t / d)], [0.3, 1.2, 0]);
  } };
}
function darkBoxShot(granola) {
  return () => {
    const W = newWorld({ sky: 0x050505, hemi: 0.05, sun: 0.0, fog: false });
    W.scene.background = new THREE.Color(0x050505);
    const P = traveler(); P.g.position.set(0, -1.0, 0); W.scene.add(P.g); eyeWhites(P);
    camLabel(W, granola ? 'DAY 1' : 'DAY 1', { bg: '#ffd21f' });
    let bar = null, st = null, pl = null;
    if (granola) {
      bar = box(0.35, 0.08, 0.14, 0xd9a35a); bar.material = new THREE.MeshBasicMaterial({ color: 0xd9a35a }); W.scene.add(bar);
      const wrap = box(0.18, 0.09, 0.15, 0x3b6fd6); wrap.material = new THREE.MeshBasicMaterial({ color: 0x3b6fd6 }); bar.add(wrap); wrap.position.x = 0.1;
      st = sprite(starTex(), 0.2); W.scene.add(st); pl = new THREE.PointLight(0xffe7a0, 1.0, 2.0); W.scene.add(pl);
    }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      P.eyes.forEach(e => e.position.x = (e.position.x > 0 ? 0.12 : -0.12) + sin(t * 1.5) * 0.025);
      if (bar) { const k = ease(clamp(t / 0.6)); bar.position.set(0.3, lerp(0.6, 1.38, k), 0.55); bar.rotation.y = t; st.position.set(0.5, 1.55, 0.6); st.material.rotation = t * 3; pl.position.set(0.3, 1.5, 0.8); P.mouth.material = new THREE.MeshBasicMaterial({ color: 0x3a1a12 }); }
      look(W.camera, [0, 1.15, lerp(2.0, 1.7, t / d)], [0, 1.15, 0]);
    } };
  };
}
function ohioShot(why) {
  return () => {
    const W = newWorld({ sky: 0x9fd0f0 }); outside(W.scene, 0x7cc35c);
    const r = rng(3);
    for (let x = -8; x <= 8; x += 0.6) for (let z = -14; z <= -7; z += 0.8) { const h = 1.4 + r() * 0.6; W.scene.add(box(0.15, h, 0.15, 0xa8c84a, x + r() * 0.2, h / 2, z)); W.scene.add(box(0.12, 0.3, 0.12, 0xf2d24a, x, h * 0.7, z + 0.1)); }
    const barn = house(0xb0413e); barn.position.set(-4, 0, -6); W.scene.add(barn);
    const sign = new THREE.Group(); sign.position.set(2.4, 0, -1.2); W.scene.add(sign); sign.add(box(0.1, 1.6, 0.1, 0x7a4f2a, 0, 0.8, 0));
    sign.add(plane(1.2, 0.6, chunkyText('OHIO', 512, 256, '#2e8b3e', '#fff', 170), 0, 1.7, 0.06, false));
    W.scene.add(box(2, 0.02, 20, 0xb8905a, 0, 0.01, 0));
    const bx = cardboard('HAWAII'); bx.position.set(0.2, 0, 0.2); bx.rotation.y = 0.3; bx.userData.fl.rotation.x = 0; W.scene.add(bx);
    const C = cow(false); C.position.set(-2.4, 0, -2.0); C.rotation.y = 0.9; W.scene.add(C);
    camLabel(W, 'DAY 4', { bg: '#ffd21f' });
    let F = null, q = null;
    if (why) {
      F = person({ shirt: 0xd9342b, pants: 0x3b6fd6, hair: 0x8a5a2a, skin: 0xf1c27d, cap: 0xf4e6cc }); F.g.position.set(1.4, 0, 0.9); F.g.rotation.y = -0.9; W.scene.add(F.g);
      q = bubble('?'); q.position.set(1.4, 3.1, 0.9); q.scale.setScalar(0.7); W.scene.add(q);
    }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      C.userData.head.rotation.x = 0.4 + sin(t * 2) * 0.1;
      if (F) { F.head.rotation.z = 0.25; F.rArm.rotation.x = -2.4; F.rArm.rotation.z = 0.6; q.position.y = 3.1 + sin(t * 4) * 0.05; }
      look(W.camera, [lerp(1.8, 1.2, t / d), 2.4, lerp(6.6, 5.8, t / d)], [0.2, 1.2, 0]);
    } };
  };
}
function spider(hat = true) {
  const g = new THREE.Group();
  g.add(blob(0.16, 0x1a1a1a, 0, 0.18, -0.1, 1)); g.add(blob(0.1, 0x1a1a1a, 0, 0.17, 0.12, 1));
  for (const x of [-0.04, 0.04]) { const e = box(0.04, 0.04, 0.02, 0xffffff, x, 0.21, 0.21); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); g.add(e); }
  const legs = [];
  for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, j = i % 4; const l = new THREE.Group(); l.position.set(side * 0.08, 0.18, 0.1 - j * 0.08); g.add(l); const m = box(0.26, 0.025, 0.025, 0x1a1a1a, side * 0.13, 0, 0); m.rotation.z = side * -0.5; l.add(m); l.rotation.y = side * (j - 1.5) * 0.25; legs.push(l); }
  if (hat) { g.add(cyl(0.08, 0.08, 0.02, 0x222222, 10, 0, 0.29, 0.1)); g.add(cyl(0.05, 0.05, 0.1, 0x222222, 10, 0, 0.34, 0.1)); g.add(cyl(0.052, 0.052, 0.02, 0xd9342b, 10, 0, 0.31, 0.1)); }
  g.userData.legs = legs; return g;
}
function spiderShot() {
  const W = newWorld({ sky: 0x0a0a0a, hemi: 0.25, sun: 0.0, fog: false }); W.scene.background = new THREE.Color(0x0a0a0a);
  W.scene.add(box(3, 0.05, 3, 0x8a6a3a, 0, -0.02, 0)); W.scene.add(box(3, 3, 0.05, 0x7a5a2a, 0, 1.5, -1.0));
  const P = traveler(); P.sit(); P.g.position.set(-0.5, -0.82, -0.2); P.g.rotation.y = 0.5; W.scene.add(P.g);
  const phone = box(0.1, 0.18, 0.02, 0x111111); const scr = box(0.08, 0.15, 0.01, 0xffffff); scr.material = new THREE.MeshBasicMaterial({ color: 0xcfeeff }); scr.position.z = 0.015; phone.add(scr); W.scene.add(phone);
  const pl = new THREE.PointLight(0xcfeeff, 5, 3); W.scene.add(pl);
  const S = spider(); S.position.set(0.35, 0, 0.35); S.rotation.y = -0.9; S.scale.setScalar(1.3); W.scene.add(S);
  const tag = nameTag('RONALD', 0.36, 0.24); tag.position.set(0.35, 0.68, 0.45); tag.rotation.y = -0.5; W.scene.add(tag);
  camLabel(W, 'DAY 12', { bg: '#ffd21f' });
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.rArm.rotation.x = -1.1; P.rArm.rotation.z = -0.2; const hp = new THREE.Vector3(); P.rArm.userData.end.getWorldPosition(hp);
    phone.position.set(hp.x + 0.05, hp.y + 0.05, hp.z + 0.1); phone.rotation.set(-0.4, 0.5, 0); pl.position.set(hp.x + 0.3, hp.y + 0.3, hp.z + 0.4);
    S.userData.legs.forEach((l, i) => l.rotation.x = sin(t * 8 + i) * 0.2);
    S.rotation.z = sin(t * 3) * 0.08; P.mouth.scale.set(2, 1.2, 1); P.head.rotation.y = 0.35;
    look(W.camera, [lerp(1.3, 1.1, t / d), 1.35, lerp(2.8, 2.5, t / d)], [0, 0.6, 0]);
  } };
}
function hawaiiGuyShot(mode) { // 'arrive' | 'wrong' | 'named' | 'ohio'
  return () => {
    const W = newWorld(); room(W.scene, 0xf2e2c4, 0x9c7a5a);
    const pennant = textTexture((c, w, h) => { c.fillStyle = '#d9342b'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h / 2); c.lineTo(0, h); c.fill(); c.fillStyle = '#fff'; c.font = '90px Anton'; c.fillText('OHIO', 30, h / 2 + 32); }, 512, 200);
    W.scene.add(plane(1.4, 0.55, pennant, 2.2, 3.0, -2.86, true));
    const H_ = person({ shirt: 0xff6f91, pants: 0xf4e6cc, hair: 0x2b1a10, skin: 0xd9a066, shoe: 0x7a4f2a });
    const flor = textTexture((c, w, h) => { c.fillStyle = '#ff6f91'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; c.fillStyle = ['#ffd21f', '#fff', '#2e8b3e'][i % 3]; for (let p = 0; p < 5; p++) { c.beginPath(); c.ellipse(x + Math.cos(p * 1.26) * 14, y + Math.sin(p * 1.26) * 14, 12, 7, p * 1.26, 0, 7); c.fill(); } } }, 256, 256);
    H_.torsoMesh.material = new THREE.MeshLambertMaterial({ map: flor });
    H_.g.position.set(0.9, 0, -0.4); H_.g.rotation.y = -0.4; W.scene.add(H_.g);
    const bx = cardboard('HAWAII'); bx.position.set(-0.9, 0, -0.6); bx.userData.fl.rotation.x = 2.9; bx.userData.fb.rotation.x = -2.9; W.scene.add(bx);
    const P = traveler(); P.g.position.set(-0.9, -0.45, -0.6); W.scene.add(P.g);
    let tag = null;
    if (mode !== 'arrive') { tag = nameTag('HAWAII', 0.36, 0.24); tag.position.set(0.15, 0.62, 0.225); H_.torso.add(tag); }
    const sp = mode === 'arrive' ? wordSprite('ALOHA', { size: 0.3, w: 600, h: 260 }) : null; if (sp) { sp.position.set(1.0, 3.0, -0.3); W.scene.add(sp); }
    let corn = null;
    if (mode === 'ohio') { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshBasicMaterial({ map: chunkyText('', 64, 64, '#a8c84a', '#000') })); win.position.set(-2.6, 4.4, -2.82); W.scene.add(win); corn = win; }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      H_.lArm.rotation.x = H_.rArm.rotation.x = mode === 'arrive' ? -2.8 + sin(t * 8) * 0.2 : -0.3; H_.lArm.rotation.z = mode === 'arrive' ? -0.4 : 0;
      H_.mouth.scale.set(1.8, mode === 'arrive' ? 2.5 : 1.2, 1);
      P.mouth.scale.set(1, mode === 'wrong' ? 3 : 1, 1); P.brow(mode === 'wrong' ? -0.3 : 0.1); P.head.rotation.y = 0.4;
      if (mode === 'arrive') look(W.camera, [lerp(0.4, 0.2, t / d), 2.5, lerp(5.6, 5.0, t / d)], [0, 1.6, -0.5]);
      else if (mode === 'wrong') look(W.camera, [-0.7, 2.0, lerp(1.9, 1.5, t / d)], [-0.9, 1.7, -0.6]);
      else if (mode === 'named') look(W.camera, [lerp(1.3, 1.1, t / d), 2.2, lerp(2.3, 1.9, t / d)], [0.85, 1.9, -0.4]);
      else look(W.camera, [lerp(0.8, 0.6, t / d), 2.6, lerp(5.0, 4.4, t / d)], [0.9, 2.3, -1.5]);
    } };
  };
}
function moth() {
  const g = new THREE.Group(); g.add(box(0.08, 0.08, 0.3, 0xd8ccb0, 0, 0.18, 0)); g.add(box(0.1, 0.1, 0.1, 0xd8ccb0, 0, 0.2, 0.18));
  const wl = box(0.3, 0.02, 0.25, 0xf4ecd8, -0.18, 0.24, 0), wr = box(0.3, 0.02, 0.25, 0xf4ecd8, 0.18, 0.24, 0); g.add(wl, wr);
  for (const x of [-0.03, 0.03]) { const a = box(0.01, 0.14, 0.01, 0x5a4a3a, x, 0.3, 0.22); a.rotation.x = 0.5; g.add(a); }
  g.userData.w = [wl, wr]; return g;
}
function breakupShot() {
  const W = newWorld({ sky: 0xffa76b }); outside(W.scene, 0x7cc35c); const sun = blob(2.5, 0xffd24a, 0, 3, -30); sun.material = new THREE.MeshBasicMaterial({ color: 0xffd24a }); W.scene.add(sun);
  const bx = cardboard('HAWAII'); bx.position.set(-1.5, 0, 0.0); bx.userData.fl.rotation.x = 2.9; bx.userData.fb.rotation.x = -2.9; W.scene.add(bx);
  const P = traveler(); P.g.position.set(-1.5, -0.45, 0.0); P.g.rotation.y = 0.4; W.scene.add(P.g);
  const S = spider(); S.scale.setScalar(2.4); W.scene.add(S); const M = moth(); M.scale.setScalar(2.4); W.scene.add(M);
  const hrt = wordSprite('<3', { bg: null, fg: '#ff4d6d', size: 0.35, w: 400, h: 260 }); W.scene.add(hrt);
  camLabel(W, 'DAY 31', { bg: '#ffd21f' });
  return { scene: W.scene, camera: W.camera, update(t, d) {
    const z = lerp(0.6, -3.5, t / d);
    S.position.set(-0.2, 0, z); S.rotation.y = PI; M.position.set(0.25, 0, z); M.rotation.y = PI;
    S.userData.legs.forEach((l, i) => l.rotation.x = sin(t * 14 + i) * 0.35); M.userData.w.forEach((w, j) => w.rotation.z = sin(t * 18) * 0.5 * (j ? 1 : -1));
    hrt.position.set(0.05, 1.2 + sin(t * 3) * 0.05, z);
    P.brow(0.3); P.mouth.scale.set(0.8, 1, 1); P.mouth.rotation.z = PI; P.head.rotation.x = 0.1;
    look(W.camera, [-0.4, 1.8, lerp(4.8, 4.4, t / d)], [-0.3, 0.9, -0.6]);
  } };
}
function takeoffShot(delayed) {
  return () => {
    const W = newWorld(); const { board } = airportSet(W, delayed ? 'DELAYED 31 DAYS' : 'BOARDING');
    const pl = airplane(0.4); W.scene.add(pl);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      const k = t / d; pl.position.set(lerp(-5, 4, k), 1.3 + Math.max(0, k - 0.3) * 3, -2.7); pl.rotation.z = Math.max(0, k - 0.3) * 0.5;
      look(W.camera, [lerp(0.8, 1.4, k), 2.6, 3.6], delayed ? [2.4, 3.1, -2.7] : [0.5, 2.3, -3]);
    } };
  };
}
function boxFaceFinal() {
  const W = newWorld(); airportSet(W, 'LANDED');
  const bx = cardboard('HAWAII'); bx.position.set(0, 0, 0.2); bx.userData.fl.rotation.x = 2.9; bx.userData.fb.rotation.x = -2.9; W.scene.add(bx);
  const P = traveler(); P.g.position.set(0, -0.45, 0.2); W.scene.add(P.g);
  const S = spider(false); S.position.set(0.4, 1.53, 0.5); W.scene.add(S);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.mouth.scale.set(1, 1, 1); P.blink(t + 2);
    look(W.camera, [0, 2.0, lerp(2.4, 2.0, t / d)], [0, 1.75, 0.2]);
  } };
}

/* ---------- V6: sued the floor (normal people vs you) ---------- */
function oldMan() {
  const P = person({ shirt: 0x8a6a4a, pants: 0x5a5a5a, hair: null, skin: 0xf1c27d, shoe: 0x3a2a1a, brow: 0xdddddd });
  P.head.add(box(0.08, 0.2, 0.4, 0xdddddd, -0.3, 0.45, -0.05)); P.head.add(box(0.08, 0.2, 0.4, 0xdddddd, 0.3, 0.45, -0.05));
  P.head.add(box(0.34, 0.07, 0.04, 0xeeeeee, 0, 0.2, 0.3));
  for (const x of [-0.12, 0.12]) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 4, 8), mat(0x333333)); gl.position.set(x, 0.36, 0.31); P.head.add(gl); }
  P.head.add(box(0.08, 0.02, 0.02, 0x333333, 0, 0.37, 0.31));
  P.torso.add(box(0.1, 0.8, 0.02, 0xe8dcc6, 0, 0.42, 0.215));
  for (let i = 0; i < 3; i++) P.torso.add(box(0.05, 0.05, 0.02, 0x3a2a1a, 0.08, 0.2 + i * 0.22, 0.222));
  return P;
}
function normalGuy() { return person({ shirt: 0x9aa0a6, pants: 0x6b6b6b, hair: 0x6b5a4a, skin: 0xe0c0a0, shoe: 0x555555 }); }
function floorGuy(tie = true) {
  const g = new THREE.Group();
  g.add(box(1.0, 0.25, 1.0, 0xc8a06a, 0, 0.125, 0));
  for (const z of [-0.25, 0, 0.25]) g.add(box(1.0, 0.01, 0.015, 0xa57f4c, 0, 0.255, z));
  const fx = new THREE.Group(); fx.position.set(0, 0.125, 0.505); g.add(fx);
  const eyes = [box(0.08, 0.1, 0.02, 0x111111, -0.15, 0.03, 0), box(0.08, 0.1, 0.02, 0x111111, 0.15, 0.03, 0)]; fx.add(...eyes);
  const mouth = box(0.18, 0.03, 0.02, 0x3a1a12, 0, -0.06, 0); fx.add(mouth);
  if (tie) { fx.add(box(0.09, 0.2, 0.02, 0xd9342b, 0, -0.17, 0.01)); }
  g.userData = { eyes, mouth, fx };
  const off = Math.random() * 3; g.userData.idle = t => { const b = ((t + off) % 3.1) < 0.11 ? 0.1 : 1; eyes.forEach(e => e.scale.y = b); };
  return g;
}
function livingToe(isNormal) {
  return () => {
    const W = newWorld(); room(W.scene, isNormal ? 0xdedede : 0xe8dcc6, isNormal ? 0xaaaaaa : 0xb98a5e);
    W.scene.add(box(1.4, 0.45, 0.8, isNormal ? 0x888888 : 0x7a4f2a, 0.9, 0.22, -0.2));
    const P = isNormal ? normalGuy() : oldMan(); P.g.position.set(-0.2, 0, 0.6); P.g.rotation.y = 0.3; W.scene.add(P.g);
    const toe = isNormal ? null : redToe(P);
    const word = isNormal ? wordSprite('ouch', { size: 0.25, w: 500, h: 260 }) : wordSprite('AAAAAGH', { bg: '#d9342b', fg: '#fff', size: 0.3, w: 800, h: 260 });
    word.position.set(1.1, 2.4, 0.4); W.scene.add(word);
    const stars = isNormal ? null : dizzyStars(W, P);
    camLabel(W, isNormal ? 'NORMAL PEOPLE' : 'YOU', isNormal ? { bg: '#9aa0a6', fg: '#fff' } : { bg: '#ffd21f' });
    return { scene: W.scene, camera: W.camera, update(t, d) {
      hop(P, t, !isNormal); if (isNormal) { P.g.position.y *= 0.4; P.mouth.scale.set(1, 1.5, 1); }
      if (toe) toe.scale.setScalar(1 + 0.25 * Math.abs(sin(t * 10)));
      if (stars) stars(t);
      word.material.rotation = sin(t * 20) * (isNormal ? 0 : 0.06);
      look(W.camera, [lerp(0.6, 0.3, t / d), 2.2, lerp(5.6, 4.8, t / d)], [0.1, 1.6, 0.3]);
    } };
  };
}
function courtSet(W) {
  room(W.scene, 0x8a5a3a, 0x6e4a2a, 14, false);
  W.scene.add(box(3.2, 1.8, 1.0, 0x5a3a22, 0, 0.9, -2.2)); W.scene.add(box(3.3, 0.1, 1.1, 0x4a2a12, 0, 1.85, -2.2));
  W.scene.add(plane(1.2, 1.2, textTexture((c, w, h) => { c.fillStyle = '#d9b84a'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 10, 0, 7); c.fill(); c.fillStyle = '#5a3a22'; c.font = '120px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAW', w / 2, h / 2 + 8); }, 300, 300), 0, 4.0, -2.86, true));
  const J = person({ shirt: 0x1a1a1a, pants: 0x1a1a1a, hair: 0xffffff, skin: 0xe0ac69 }); J.g.position.set(0, 0.3, -2.9); W.scene.add(J.g);
  J.head.add(box(0.7, 0.4, 0.5, 0xffffff, 0, 0.45, -0.1));
  const gavel = new THREE.Group(); gavel.add(box(0.05, 0.4, 0.05, 0x7a4f2a, 0, -0.2, 0)); const gh = cyl(0.08, 0.08, 0.25, 0x5a3a22, 8, 0, -0.4, 0); gh.rotation.z = PI / 2; gavel.add(gh);
  gavel.position.set(0, -0.1, 0.1); J.rArm.userData.end.add(gavel);
  for (const x of [-1.6, 1.6]) { W.scene.add(box(1.8, 0.1, 0.8, 0x7a4f2a, x, 1.0, 0.3)); W.scene.add(box(0.1, 1.0, 0.1, 0x5a3a22, x - 0.8, 0.5, 0.3)); W.scene.add(box(0.1, 1.0, 0.1, 0x5a3a22, x + 0.8, 0.5, 0.3)); }
  W.scene.add(cyl(0.06, 0.06, 0.2, 0xffffff, 8, -2.2, 1.15, 0.3));
  return J;
}
function sueShot() {
  const W = newWorld(); const J = courtSet(W);
  const P = oldMan(); P.g.position.set(-1.0, 0, 1.2); P.g.rotation.y = 0.5; W.scene.add(P.g); redToe(P);
  const F = floorGuy(); F.position.set(1.15, 1.05, 0.3); F.rotation.y = -0.2; F.scale.setScalar(0.9); W.scene.add(F);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.rArm.rotation.x = -1.6; P.rArm.rotation.z = -0.9 + sin(t * 6) * 0.08; P.mouth.scale.set(1.5, 2 + Math.abs(sin(t * 10)) * 1.5, 1); P.brow(-0.3);
    J.rArm.rotation.x = -1.2 - Math.max(0, sin(t * 6)) * 0.6; J.head.rotation.y = sin(t) * 0.2;
    F.userData.mouth.scale.y = 1 + Math.abs(sin(t * 3)) * 0.5;
    look(W.camera, [0, 2.6, lerp(7.6, 6.9, t / d)], [0, 1.6, -0.5]);
  } };
}
function verdictShot(win) {
  return () => {
    const W = newWorld(); const J = courtSet(W);
    const P = win ? oldMan() : normalGuy(); P.g.position.set(-0.9, 0, 1.2); P.g.rotation.y = 0.3; W.scene.add(P.g);
    const F = win ? floorGuy() : null; if (F) { F.position.set(1.15, 1.05, 0.3); F.scale.setScalar(0.9); W.scene.add(F); }
    const conf = win ? confetti(W) : null;
    camLabel(W, win ? 'YOU' : 'NORMAL PEOPLE', win ? { bg: '#ffd21f' } : { bg: '#9aa0a6', fg: '#fff' });
    const ver = wordSprite(win ? 'WINNER' : 'CASE DISMISSED', { bg: win ? '#2ecc71' : '#d9342b', fg: '#fff', size: 0.35, w: win ? 700 : 1100, h: 260 }); ver.position.set(0, 3.4, -1.6); W.scene.add(ver);
    return { scene: W.scene, camera: W.camera, update(t, d) {
      J.rArm.rotation.x = -1.2 - (t < 0.4 ? Math.max(0, sin(t * 16)) * 0.7 : 0);
      if (win) { P.lArm.rotation.x = P.rArm.rotation.x = PI; P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5; P.g.position.y = Math.abs(sin(t * 8)) * 0.3; P.mouth.scale.set(2, 3, 1); conf(t); F.userData.mouth.scale.x = 0.6; }
      else { P.head.rotation.x = 0.4; P.mouth.scale.set(1, 1, 1); P.brow(0.3); }
      ver.scale.set(0.35 * (win ? 700 : 1100) / 260 * (1 + 0.2 * Math.max(0, 1 - t / 0.15)), 0.35, 1);
      look(W.camera, [lerp(-0.2, 0, t / d), 2.5, lerp(7.2, 6.6, t / d)], [0, 1.7, -0.4]);
    } };
  };
}
function checkShot() {
  const W = newWorld(); courtSet(W);
  const F = floorGuy(); F.position.set(0.6, 0, 1.0); F.rotation.y = -0.3; W.scene.add(F);
  const chk = textTexture((c, w, h) => {
    c.fillStyle = '#e9f7e4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2e8b3e'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#111'; c.font = '44px Anton'; c.fillText('PAY TO: YOU', 40, 80); c.font = '120px Anton'; c.fillText('$11,000,000', 40, 220);
    c.font = '40px Anton'; c.fillStyle = '#555'; c.fillText('MEMO: sorry about the toe', 40, 300); c.fillText('- the floor', w - 260, h - 40);
  }, 800, 380);
  const cp = plane(1.3, 0.62, chk, 0, 0, 0, false); const holder = new THREE.Group(); holder.add(cp); W.scene.add(holder);
  const P = oldMan(); P.g.position.set(-1.0, 0, 0.6); P.g.rotation.y = 0.4; W.scene.add(P.g);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    const k = ease(clamp(t / (d * 0.5)));
    holder.position.set(lerp(1.2, -0.1, k), 2.3, 1.2); holder.rotation.z = sin(t * 3) * 0.04;
    F.position.x = lerp(1.6, 0.6, k); F.userData.mouth.scale.set(0.6, 1, 1);
    P.mouth.scale.set(2, 3 * k + 1, 1); P.eyes.forEach(e => e.scale.y = 1 + k * 0.6); P.noBlink = true;
    look(W.camera, [lerp(0.4, 0.1, t / d), 2.2, lerp(5.6, 5.0, t / d)], [-0.2, 1.6, 0.6]);
  } };
}
function rocket() {
  const g = new THREE.Group();
  g.add(cyl(0.7, 0.7, 4, 0xf4f4f4, 12, 0, 2.6, 0));
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 12), mat(0xd9342b)); nose.position.y = 5.3; nose.castShadow = true; g.add(nose);
  for (let i = 0; i < 4; i++) { const f = box(0.08, 1.2, 0.8, 0xd9342b, Math.cos(i * PI / 2) * 0.8, 0.9, Math.sin(i * PI / 2) * 0.8); f.rotation.y = -i * PI / 2 + PI / 2; g.add(f); }
  const w = cyl(0.28, 0.28, 0.06, 0x7fc8ff, 12, 0, 3.6, 0.69); w.rotation.x = PI / 2; g.add(w);
  g.add(cyl(0.5, 0.6, 0.5, 0x555a60, 10, 0, 0.45, 0));
  const t = plane(1.0, 0.35, chunkyText('FLOOR HUNTER', 700, 240, '#fff', '#111', 110), 0, 2.4, 0.71, false); g.add(t);
  return g;
}
function houseOrRocket(isNormal) {
  return () => {
    const W = newWorld(); outside(W.scene);
    const P = isNormal ? normalGuy() : oldMan(); P.g.position.set(-1.2, 0, 1.2); P.g.rotation.y = 0.4; W.scene.add(P.g);
    if (isNormal) { const h = house(0xcfcfcf); h.position.set(1.2, 0, -2.5); h.scale.setScalar(0.8); W.scene.add(h); const s = wordSprite('SOLD', { bg: '#d9342b', fg: '#fff', size: 0.3, w: 520, h: 260 }); s.position.set(-0.2, 1.4, 0.2); W.scene.add(s); W.scene.add(box(0.06, 1.0, 0.06, 0x7a4f2a, -0.2, 0.5, 0.2)); }
    else { const r = rocket(); r.position.set(1.4, 0, -1.6); W.scene.add(r); for (let i = 0; i < 8; i++) { const m = money(1.2); m.position.set(-0.4 + (i % 4) * 0.35, 0.03 + Math.floor(i / 4) * 0.04, 0.6 + (i % 3) * 0.1); m.rotation.y = i; W.scene.add(m); } }
    camLabel(W, isNormal ? 'NORMAL PEOPLE' : 'YOU', isNormal ? { bg: '#9aa0a6', fg: '#fff' } : { bg: '#ffd21f' });
    return { scene: W.scene, camera: W.camera, update(t, d) {
      if (isNormal) { P.mouth.scale.set(1.3, 1, 1); P.rArm.rotation.x = -0.4; }
      else { P.rArm.rotation.x = -2.2; P.rArm.rotation.z = -0.6; P.mouth.scale.set(2, 2.5, 1); P.g.position.y = Math.abs(sin(t * 6)) * 0.1; }
      look(W.camera, isNormal ? [lerp(0.6, 0.3, t / d), 2.6, lerp(7.6, 6.8, t / d)] : [lerp(0.8, 0.4, t / d), 3.3, lerp(9.6, 8.6, t / d)], isNormal ? [0, 1.8, -0.5] : [0.2, 2.7, -0.5]);
    } };
  };
}
function starField(W, n = 260) {
  const r = rng(11); const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), m); const th = r() * PI * 2, ph = r() * PI; s.position.set(Math.cos(th) * Math.sin(ph) * 40, Math.cos(ph) * 40, Math.sin(th) * Math.sin(ph) * 40); s.scale.setScalar(0.6 + r() * 1.6); W.scene.add(s); }
}
function earth(r = 3) {
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat(0x2f7de1)));
  const rr = rng(5); for (let i = 0; i < 9; i++) { const c = blob(r * 0.32, 0x4fb44f, 0, 0, 0, 1); const th = rr() * PI * 2, ph = 0.4 + rr() * 2.3; c.position.set(Math.cos(th) * Math.sin(ph) * r * 0.85, Math.cos(ph) * r * 0.85, Math.sin(th) * Math.sin(ph) * r * 0.85); c.scale.set(1, 0.6, 1); g.add(c); }
  const cl = blob(r * 0.25, 0xffffff, r * 0.5, r * 0.75, r * 0.4, 1); g.add(cl);
  return g;
}
function fishbowl(P) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 10), new THREE.MeshLambertMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.28 })); h.position.y = 0.3; P.head.add(h); P.torso.add(box(0.5, 0.35, 0.2, 0xdddddd, 0, 0.45, -0.3)); return h; }
function spaceShot(isNormal) {
  return () => {
    const W = newWorld({ sky: 0x05060f, hemi: 1.2, fog: false }); W.scene.background = new THREE.Color(0x05060f); starField(W);
    const E = earth(3); E.position.set(isNormal ? 0.5 : 3.5, isNormal ? -1 : 0.5, -7); W.scene.add(E);
    const P = isNormal ? normalGuy() : oldMan(); fishbowl(P); W.scene.add(P.g);
    let mg = null;
    if (!isNormal) { mg = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 4, 12), mat(0x333333)); mg.add(ring); const gls = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), new THREE.MeshBasicMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.5 })); mg.add(gls); mg.add(box(0.05, 0.3, 0.05, 0x7a4f2a, 0, -0.3, 0)); P.rArm.userData.end.add(mg); mg.position.set(0, -0.35, 0.1); }
    camLabel(W, isNormal ? 'NORMAL PEOPLE' : 'YOU', isNormal ? { bg: '#9aa0a6', fg: '#fff' } : { bg: '#ffd21f' });
    return { scene: W.scene, camera: W.camera, update(t, d) {
      E.rotation.y = t * 0.1;
      P.g.position.set(isNormal ? 0 : -0.5, sin(t * 1.2) * 0.15, 0); P.g.rotation.set(sin(t * 0.7) * 0.1, isNormal ? PI + 0.4 : 0.4, sin(t * 0.9) * 0.15);
      P.lLeg.rotation.x = sin(t * 1.3) * 0.3; P.rLeg.rotation.x = -sin(t * 1.3) * 0.3;
      if (isNormal) { P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5; }
      else { P.rArm.rotation.x = -1.5; P.rArm.rotation.z = -0.3; P.head.rotation.y = sin(t * 2) * 0.5; P.brow(-0.2); }
      look(W.camera, isNormal ? [2.2, 1.9, 5.0] : [lerp(0.4, 0.2, t / d), 1.9, lerp(5.2, 4.6, t / d)], isNormal ? [0.2, 1.0, -1.5] : [-0.3, 1.6, 0]);
    } };
  };
}
function moonSet(W) {
  W.scene.background = new THREE.Color(0x05060f); starField(W);
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 1, 24), mat(0xb8b8bc)); ground.position.y = -0.5; ground.receiveShadow = true; W.scene.add(ground);
  const r = rng(9); for (let i = 0; i < 14; i++) { const c = cyl(0.4 + r() * 0.8, 0.3 + r() * 0.6, 0.06, 0x9a9aa0, 10, (r() - 0.5) * 14, 0.02, -r() * 12 + 2); W.scene.add(c); }
  const E = earth(1.6); E.position.set(-4, 6, -18); W.scene.add(E);
  const flag = new THREE.Group(); flag.position.set(-2.6, 0, -2.5); W.scene.add(flag); flag.add(box(0.05, 1.8, 0.05, 0xcccccc, 0, 0.9, 0)); flag.add(plane(0.8, 0.5, chunkyText('FLOOR + CARPET', 600, 380, '#ff8fb1', '#fff', 80), 0.42, 1.55, 0, false));
  return E;
}
function moonFloorShot(mode) { // 'great' | 'wife'
  return () => {
    const W = newWorld({ sky: 0x05060f, hemi: 1.3, fog: false }); const E = moonSet(W);
    const chair = new THREE.Group(); chair.position.set(0, 0, 0); W.scene.add(chair);
    chair.add(box(1.2, 0.06, 0.9, 0x2ec4b6, 0, 0.45, 0)); const back = box(1.2, 0.9, 0.06, 0x2ec4b6, 0, 0.85, -0.5); back.rotation.x = -0.4; chair.add(back);
    for (const x of [-0.55, 0.55]) { chair.add(box(0.04, 0.45, 0.04, 0xdddddd, x, 0.22, 0.35)); chair.add(box(0.04, 0.45, 0.04, 0xdddddd, x, 0.22, -0.35)); }
    const F = floorGuy(false); F.scale.setScalar(0.8); F.position.set(0, 0.5, 0.0); F.rotation.x = -0.35; W.scene.add(F);
    F.userData.fx.add(box(0.5, 0.08, 0.03, 0x111111, 0, 0.04, 0.02));
    const drink = cyl(0.06, 0.05, 0.18, 0xffd21f, 8, 0.65, 0.58, 0.2); W.scene.add(drink); W.scene.add(box(0.02, 0.2, 0.02, 0xff6f91, 0.67, 0.72, 0.2));
    let Cp = null, hrt = null;
    if (mode === 'wife') {
      Cp = new THREE.Group(); Cp.position.set(1.15, 0, 0.3); Cp.rotation.y = -0.4; W.scene.add(Cp);
      Cp.add(box(0.9, 0.1, 0.9, 0xff8fb1, 0, 0.05, 0)); for (let i = 0; i < 9; i++) Cp.add(box(0.04, 0.02, 0.12, 0xffc2d4, -0.4 + i * 0.1, 0.02, 0.5));
      Cp.add(box(0.06, 0.08, 0.02, 0x111111, -0.12, 0.09, 0.455)); Cp.add(box(0.06, 0.08, 0.02, 0x111111, 0.12, 0.09, 0.455));
      Cp.add(box(0.2, 0.1, 0.06, 0xd9342b, 0, 0.13, 0.35)); Cp.add(box(0.06, 0.06, 0.06, 0xb0222a, 0, 0.13, 0.36));
      const tag = nameTag('CARPET', 0.34, 0.22); tag.position.set(0, 0.35, 0.47); Cp.add(tag);
      hrt = wordSprite('<3', { bg: null, fg: '#ff4d6d', size: 0.3, w: 400, h: 260 }); hrt.position.set(0.55, 1.4, 0.2); W.scene.add(hrt);
    } else { const t = wordSprite('LIVING ITS BEST LIFE', { size: 0.16, w: 1200, h: 230, font: 130 }); t.position.set(0, 1.55, 0); W.scene.add(t); }
    return { scene: W.scene, camera: W.camera, update(t, d) {
      E.rotation.y = t * 0.1; drink.position.y = 0.58;
      F.userData.mouth.scale.set(2.2, 1.2, 1);
      if (Cp) { Cp.position.y = Math.abs(sin(t * 3)) * 0.05; hrt.position.y = 1.4 + sin(t * 3) * 0.05; }
      look(W.camera, mode === 'wife' ? [lerp(1.2, 1.0, t / d), 1.7, lerp(4.2, 3.7, t / d)] : [lerp(0.6, 0.4, t / d), 1.6, lerp(4.0, 3.5, t / d)], mode === 'wife' ? [0.5, 0.55, 0] : [0, 0.6, 0]);
    } };
  };
}
function normalHomeShot() {
  const W = newWorld(); room(W.scene, 0xdedede, 0xaaaaaa);
  const c = couch(0x888888); c.position.set(0, 0, -0.6); W.scene.add(c);
  const P = normalGuy(); P.sit(); P.g.position.set(0, -0.12, -0.5); W.scene.add(P.g);
  const tv = new THREE.Group(); tv.position.set(0, 0, 3.2); tv.rotation.y = PI; W.scene.add(tv);
  tv.add(box(1.6, 0.6, 0.5, 0x555555, 0, 0.3, 0)); tv.add(box(1.8, 1.0, 0.1, 0x111111, 0, 1.2, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.85), new THREE.MeshBasicMaterial({ color: 0x9fd8ff })); scr.position.set(0, 1.2, 0.06); tv.add(scr);
  camLabel(W, 'NORMAL PEOPLE', { bg: '#9aa0a6', fg: '#fff' });
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.mouth.scale.set(1.2, 1, 1); P.lArm.rotation.x = P.rArm.rotation.x = -0.5;
    look(W.camera, [lerp(2.8, 2.4, t / d), 2.3, 4.4], [0, 1.2, -0.4]);
  } };
}
function moonToeShot() {
  const W = newWorld({ sky: 0x05060f, hemi: 1.3, fog: false }); moonSet(W);
  const P = oldMan(); fishbowl(P); P.g.position.set(-0.3, 0, 0.6); P.g.rotation.y = 0.3; W.scene.add(P.g); const toe = redToe(P);
  const F = floorGuy(false); F.scale.setScalar(0.7); F.position.set(0.55, 0, 0.9); F.rotation.y = -0.5; W.scene.add(F);
  const stars = dizzyStars(W, P);
  const word = wordSprite('AAAAAGH', { bg: '#d9342b', fg: '#fff', size: 0.3, w: 800, h: 260 }); word.position.set(0.4, 3.2, 0.5); W.scene.add(word);
  camLabel(W, 'YOU', { bg: '#ffd21f' });
  return { scene: W.scene, camera: W.camera, update(t, d) {
    hop(P, t * 0.6, true); P.g.position.y *= 2.5;
    toe.scale.setScalar(1 + 0.25 * Math.abs(sin(t * 10))); stars(t);
    F.userData.mouth.scale.set(0.5, 3, 1);
    look(W.camera, [lerp(0.6, 0.3, t / d), 2.3, lerp(6.0, 5.2, t / d)], [0.1, 1.7, 0.4]);
  } };
}
function oldManFinal() {
  const W = newWorld({ sky: 0x05060f, hemi: 1.3, fog: false }); moonSet(W);
  const P = oldMan(); fishbowl(P); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); redToe(P);
  return { scene: W.scene, camera: W.camera, update(t, d) {
    P.mouth.scale.set(0.9, 1, 1); P.brow(0.15);
    look(W.camera, [0, 2.3, lerp(3.2, 2.8, t / d)], [0, 2.15, 0.6]);
  } };
}

/* ---------- shot lists ---------- */
const chickenV = [
  { at: 0, build: chickenShelfShot(false) }, { at: 2, build: rewindShot }, { at: 3, build: noMilkHome }, { at: 4, build: outOfMilkShot },
  { at: 6, build: cowAisleShot(false) }, { at: 8, build: cowAisleShot(true) }, { at: 9, build: cowAisleShot('pearls') },
  { at: 10, build: dramaticPush(W => { storeSet(W); const P = beanieGuy(); P.g.position.set(0, 0, 0.8); P.g.rotation.y = 0.3; W.scene.add(P.g); const c = cart(); c.position.set(0.4, 0, 1.6); W.scene.add(c); return P; }) },
  { at: 13, build: cartMilkShot }, { at: 15, build: offendedShot }, { at: 16, build: complaintShot }, { at: 18, build: managerAgreesShot },
  { at: 20, build: putOnShelfShot }, { at: 23, build: dougBuysShot }, { at: 26, build: dougHomeShot(false) }, { at: 28, build: dougHomeShot(true) },
  { at: 30, build: chickenShelfShot(false) }, { at: 33, build: chickenShelfShot(true) },
];
const hawaiiV = [
  { at: 0, build: lateShot },
  { at: 2, build: dramaticPush(W => { airportSet(W); const P = traveler(); P.g.position.set(0, 0, 0.8); P.g.rotation.y = 0.3; W.scene.add(P.g); const s = suitcase(); s.position.set(0.7, 0, 1.0); W.scene.add(s); return P; }) },
  { at: 5, build: mailSelfShot }, { at: 7, build: darkBoxShot(false) }, { at: 9, build: darkBoxShot(true) },
  { at: 11, build: ohioShot(false) }, { at: 14, build: ohioShot(true) }, { at: 15, build: spiderShot },
  { at: 19, build: hawaiiGuyShot('arrive') }, { at: 22, build: hawaiiGuyShot('wrong') }, { at: 24, build: hawaiiGuyShot('named') }, { at: 26, build: hawaiiGuyShot('ohio') },
  { at: 27, build: breakupShot }, { at: 30, build: takeoffShot(false) }, { at: 32, build: takeoffShot(true) }, { at: 34, build: boxFaceFinal },
];
const floorV = [
  { at: 0, build: livingToe(true) }, { at: 3, build: livingToe(false) },
  { at: 5, build: dramaticPush(W => { room(W.scene); const P = oldMan(); P.g.position.set(0, 0, 0.8); P.g.rotation.y = 0.3; W.scene.add(P.g); redToe(P); return P; }) },
  { at: 8, build: sueShot }, { at: 9, build: verdictShot(false) }, { at: 11, build: verdictShot(true) }, { at: 12, build: checkShot },
  { at: 15, build: houseOrRocket(true) }, { at: 17, build: houseOrRocket(false) }, { at: 19, build: spaceShot(true) }, { at: 21, build: spaceShot(false) },
  { at: 23, build: moonFloorShot('great') }, { at: 26, build: moonFloorShot('wife') }, { at: 28, build: normalHomeShot }, { at: 30, build: moonToeShot }, { at: 33, build: oldManFinal },
];
export const videos = { couch: cv3, wifi: wv3, fridge: fv3, chicken: chickenV, hawaii: hawaiiV, floor: floorV };

/* =========================== PROFILE PICTURES =========================== */
function pfpShot(kind) {
  return () => {
    const W = newWorld({ sky: kind === 'dunce' ? 0x7fd4ff : (kind === 'derp' ? 0xff8fb1 : 0xffd21f), fog: false });
    const P = guy(); W.scene.add(P.g); P.noBlink = true; P.g.rotation.y = 0.18;
    if (kind === 'smirk') {
      P.brows[0].position.y = 0.55; P.brows[0].rotation.z = 0.3; P.brows[1].rotation.z = -0.15; P.eyes[1].scale.y = 0.55;
      P.mouth.position.x = 0.05; P.mouth.rotation.z = 0.18; P.mouth.scale.set(1.1, 1, 1);
    } else if (kind === 'derp') {
      P.eyes[0].position.x = -0.06; P.eyes[1].position.x = 0.06; P.eyes[0].scale.set(1.2, 1.3, 1); P.eyes[1].scale.set(1.2, 1.3, 1);
      P.mouth.scale.set(1.6, 3.5, 1); P.mouth.position.y = 0.13;
      const tg = box(0.14, 0.05, 0.16, 0xff6f91, 0.03, 0.1, 0.36); tg.rotation.x = 0.5; P.head.add(tg);
      P.head.rotation.z = 0.15; P.brow(-0.25);
    } else {
      P.head.children.filter(c => c.material && c.material.color && c.material.color.getHex() === 0xe8483b).forEach(c => c.visible = false);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.95, 10), mat(0xffffff)); cone.position.set(0, 1.05, 0); cone.rotation.z = -0.12; cone.castShadow = true; P.head.add(cone);
      const d = plane(0.24, 0.24, chunkyText('D', 200, 200, '#ffffff', '#d9342b', 180), 0.04, 0.98, 0.25, false); d.rotation.z = -0.12; P.head.add(d);
      P.eyes.forEach(e => e.scale.set(1.1, 1.2, 1)); P.mouth.scale.set(1.3, 1.6, 1); P.brow(-0.2);
    }
    return { scene: W.scene, camera: W.camera, noShake: true, update(t, d) {
      look(W.camera, [0.2, 2.3 + (kind === 'dunce' ? 0.25 : 0), 1.95 + (kind === 'dunce' ? 0.45 : 0)], [0, 2.12 + (kind === 'dunce' ? 0.25 : 0), 0]);
    } };
  };
}
videos.pfpA = [{ at: 0, build: pfpShot('smirk') }];
videos.pfpB = [{ at: 0, build: pfpShot('derp') }];
videos.pfpC = [{ at: 0, build: pfpShot('dunce') }];

/* =========================== LADDER (video 7) =========================== */
function youL(robe = false) {
  const P = person({ shirt: 0x2ec4b6, pants: 0xc8a06a, hair: 0x2b1a10, skin: 0xe0ac69, shoe: 0x333333, brow: 0x2b1a10 });
  P.head.add(box(0.5, 0.12, 0.08, 0x2b1a10, 0, 0.07, 0.27)); P.head.add(box(0.07, 0.26, 0.3, 0x2b1a10, -0.27, 0.15, 0.12)); P.head.add(box(0.07, 0.26, 0.3, 0x2b1a10, 0.27, 0.15, 0.12));
  if (robe) {
    const R = 0xff8fb1;
    P.torso.add(box(0.8, 0.92, 0.5, R, 0, 0.44, 0)); P.torso.add(box(0.82, 0.1, 0.52, 0xffffff, 0, 0.3, 0));
    const sk = cyl(0.42, 0.5, 0.75, R, 6, 0, -0.32, 0); P.torso.add(sk);
    for (const a of [P.lArm, P.rArm]) a.add(box(0.27, 0.6, 0.29, R, 0, -0.3, 0));
    const m = plane(0.26, 0.13, chunkyText('PHIL', 300, 150, '#ff8fb1', '#ffffff', 120), 0.2, 0.68, 0.255, false); P.torso.add(m);
    P.torso.add(box(0.06, 0.6, 0.02, 0xffffff, 0.02, 0.55, 0.255));
  }
  return P;
}
function philL(o = {}) {
  const P = person({ shirt: 0x3f9e3f, pants: 0x555a60, hair: 0x9a9a9a, skin: 0xf1c27d, shoe: 0x3a2a1a, brow: 0x7a7a7a });
  P.head.add(box(0.34, 0.08, 0.05, 0x7a7a7a, 0, 0.22, 0.305));
  P.torso.add(box(0.2, 0.15, 0.02, 0xffffff, 0, 0.78, 0.215));
  if (o.scarf) { P.torso.add(box(0.5, 0.14, 0.5, 0xd9342b, 0, 0.86, 0)); P.torso.add(box(0.14, 0.4, 0.04, 0xd9342b, 0.12, 0.6, 0.24)); P.head.add(box(0.64, 0.2, 0.64, 0xd9342b, 0, 0.66, 0)); P.head.add(blob(0.1, 0xffffff, 0, 0.82, 0)); }
  return P;
}
function ladderObj(h = 3.6) {
  const g = new THREE.Group(); const C = 0xb8bec6;
  g.add(box(0.07, h, 0.07, C, -0.28, h / 2, 0)); g.add(box(0.07, h, 0.07, C, 0.28, h / 2, 0));
  for (let y = 0.3; y < h; y += 0.35) g.add(box(0.56, 0.05, 0.06, 0x9aa0a6, 0, y, 0));
  return g;
}
function pancake() {
  const D = dog(0xe0b070);
  const tag = plane(0.32, 0.12, chunkyText('PANCAKE', 420, 160, '#ffd21f', '#111', 120), 0, 0.6, 0.53, false); D.add(tag);
  D.userData.tag = tag; return D;
}
function yourHouse() {
  const g = new THREE.Group(); const C = 0x9fc7e8;
  g.add(box(4.4, 3.0, 3.2, C, 0, 1.5, 0));
  g.add(box(4.6, 0.2, 3.4, 0xeeeeee, 0, 3.1, 0));
  g.add(box(0.9, 1.6, 0.06, 0xd9342b, 0, 0.8, 1.62));
  for (const x of [-1.4, 1.4]) { const w = box(0.9, 0.8, 0.06, 0xfff3a0, x, 1.9, 1.62); w.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); g.add(w); }
  return g;
}
function streetSet(W, o = {}) {
  outside(W.scene, o.snow ? 0xf4f7fb : 0x5cc85c, !o.snow);
  if (o.snow) W.scene.add(fence());
  const Y = yourHouse(); Y.position.set(-2.8, 0, -4); W.scene.add(Y);
  const Ph = house(0xe9d8b4); Ph.position.set(3.4, 0, -4.4); W.scene.add(Ph);
  W.scene.add(tree(0.4, -6.5, 1.1));
  return { Y, Ph };
}
function roofCamp(W, Y, o = {}) {
  // Phil's life on your roof. world coords relative to your house
  const top = 3.2, x0 = Y.position.x, z0 = Y.position.z; const g = new THREE.Group(); g.position.set(x0, top, z0); W.scene.add(g);
  const tent = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.0, 1.2, 4), mat(0xf28c28)); tent.rotation.y = PI / 4; tent.position.set(-1.3, 0.6, -0.6); tent.castShadow = true; g.add(tent);
  const chair = new THREE.Group(); chair.add(box(0.6, 0.08, 0.5, 0x3b6fd6, 0, 0.4, 0)); chair.add(box(0.6, 0.6, 0.08, 0x3b6fd6, 0, 0.7, -0.25));
  for (const [x, z] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) chair.add(box(0.04, 0.4, 0.04, 0xdddddd, x, 0.2, z));
  chair.position.set(0.6, 0, 0.3); g.add(chair);
  let mb = null;
  if (o.mailbox) {
    mb = new THREE.Group(); mb.add(box(0.1, 0.9, 0.1, 0x7a4f2a, 0, 0.45, 0)); mb.add(box(0.36, 0.32, 0.6, 0x3b6fd6, 0, 1.05, 0));
    const lab = plane(0.5, 0.2, chunkyText('PHIL', 300, 120, '#ffffff', '#111', 100), 0.19, 1.05, 0, false); lab.rotation.y = PI / 2; mb.add(lab);
    const fl = box(0.04, 0.3, 0.1, 0xd9342b, 0.2, 1.25, -0.15); mb.add(fl); mb.userData.flag = fl;
    mb.position.set(1.7, 0, 1.2); g.add(mb);
  }
  if (o.lights) for (let i = 0; i < 9; i++) { const b = blob(0.06, [0xff6f91, 0xffd21f, 0x6ad36a][i % 3], -2 + i * 0.5, 1.0 + sin(i) * 0.08, 1.55); b.material = new THREE.MeshBasicMaterial({ color: [0xff6f91, 0xffd21f, 0x6ad36a][i % 3] }); g.add(b); }
  if (o.dish) { const d = cyl(0.35, 0.05, 0.15, 0xdddddd, 10, -1.8, 0.7, 1.0); d.rotation.x = -0.9; g.add(d); g.add(box(0.05, 0.6, 0.05, 0x888888, -1.8, 0.3, 1.0)); }
  return { g, chair, mb };
}
function walkCycle(P, t, sp = 9, amt = 0.6) { P.lLeg.rotation.x = sin(t * sp) * amt; P.rLeg.rotation.x = -sin(t * sp) * amt; P.lArm.rotation.x = -sin(t * sp) * amt * 0.8; P.rArm.rotation.x = sin(t * sp) * amt * 0.8; P.g.position.y = Math.abs(sin(t * sp)) * 0.05; }
function sitPose(P) { P.sit(); P.g.position.y = -0.5; P.lArm.rotation.x = P.rArm.rotation.x = -0.6; }
function philPhotoTex() {
  return textTexture((c, w, h) => {
    c.fillStyle = '#6e4a2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe3ff'; c.fillRect(24, 24, w - 48, h - 48);
    c.fillStyle = '#3f9e3f'; c.fillRect(w * 0.25, h * 0.68, w * 0.5, h * 0.3);
    c.fillStyle = '#f1c27d'; c.fillRect(w * 0.32, h * 0.25, w * 0.36, h * 0.42);
    c.fillStyle = '#9a9a9a'; c.fillRect(w * 0.3, h * 0.2, w * 0.4, h * 0.09);
    c.fillStyle = '#111'; c.fillRect(w * 0.4, h * 0.38, 14, 20); c.fillRect(w * 0.58, h * 0.38, 14, 20);
    c.fillStyle = '#7a7a7a'; c.fillRect(w * 0.4, h * 0.52, w * 0.2, 14);
    c.fillStyle = '#fff'; c.font = '44px Anton'; c.textAlign = 'center'; c.fillText('#1 PHIL', w / 2, h - 40);
  }, 400, 500);
}
function philRoom(W, wall = 0xd9c7e8) {
  room(W.scene, wall, 0x9c6b4a, 14, false);
  const ph = plane(0.9, 1.12, philPhotoTex(), 0.8, 3.0, -2.88, false); W.scene.add(ph);
  W.scene.add(box(2.4, 0.5, 0.9, 0x6b8e5a, -2.2, 0.25, -2.2)); W.scene.add(box(2.4, 0.7, 0.25, 0x6b8e5a, -2.2, 0.7, -2.6));
  W.scene.add(box(3.6, 0.03, 2.4, 0xc77b86, 0.2, 0.02, 0.6));
  W.scene.add(cyl(0.3, 0.22, 0.5, 0xc0603a, 8, 2.8, 0.25, -2.3)); W.scene.add(blob(0.35, 0x3f9e3f, 2.8, 0.85, -2.3));
}
const S = (W, upd, extra = {}) => ({ scene: W.scene, camera: W.camera, update: upd, ...extra });

function phlWalkLadder() {
  const W = newWorld(); const { Ph } = streetSet(W);
  const P = philL(); P.g.rotation.y = PI / 2; W.scene.add(P.g);
  const L = ladderObj(3.2); L.rotation.z = PI / 2; L.position.set(-1.6, 1.5, 0.15); P.g.add(L); L.rotation.y = 0;
  const tag = wordSprite('PHIL', { bg: '#3f9e3f', fg: '#fff', size: 0.32, w: 420, h: 260 }); W.scene.add(tag);
  return S(W, (t, d) => {
    P.g.position.set(lerp(-1.6, 1.4, t / d), 0, 0.6); walkCycle(P, t); P.rArm.rotation.x = -2.6; P.head.rotation.y = -0.9 + sin(t * 2) * 0.1; P.mouth.scale.set(1.3, 1, 1); P.brow(0.2);
    tag.position.set(P.g.position.x, 3.0 + sin(t * 6) * 0.05, 0.6);
    look(W.camera, [0, 2.4, 8.4], [0, 1.6, 0]);
  });
}
function ladderLeanShot() {
  const W = newWorld(); const { Ph } = streetSet(W);
  const L = ladderObj(3.4); L.position.set(4.6, 0, -2.75); L.rotation.x = -0.18; W.scene.add(L);
  const tg = plane(0.5, 0.3, chunkyText('NOT PHIL\'S', 500, 300, '#ffffff', '#d9342b', 110), 0, 1.6, 0.06, false); L.add(tg); tg.rotation.z = 0.08;
  return S(W, (t, d) => { look(W.camera, [lerp(2.9, 3.2, t / d), 1.5, lerp(1.8, 1.3, t / d)], [4.6, 1.9, -2.7]); tg.rotation.z = 0.08 + sin(t * 3) * 0.05; });
}
function calendarShot() {
  const W = newWorld({ sky: 0xf3e3b8, fog: false }); room(W.scene, 0xf3e3b8, 0x9fb7c9, 14, false);
  const n = { v: 1 };
  const tex = textTexture((c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9342b'; c.fillRect(0, 0, w, 130);
    c.fillStyle = '#fff'; c.font = '90px Anton'; c.textAlign = 'center'; c.fillText('NO LADDER', w / 2, 100);
    c.fillStyle = '#111'; c.font = '200px Anton'; c.fillText('DAY', w / 2, 330); c.font = '230px Anton'; c.fillText(n.v.toLocaleString('en-US'), w / 2, 570);
  }, 600, 640);
  const p = plane(1.6, 1.7, tex, 0, 2.4, -2.85, false); W.scene.add(p);
  const pg = plane(1.6, 1.7, tex, 0, 2.4, -2.8, false); W.scene.add(pg);
  return S(W, (t, d) => {
    const v = Math.min(1095, Math.round(1095 * ease(clamp(t / (d * 0.75))))); if (v !== n.v) { n.v = v; tex.redraw(); }
    pg.rotation.x = -((t * 14) % PI) * 0.5; pg.position.y = 2.4 + 0.85 - 0.85 * Math.cos(pg.rotation.x); pg.visible = t < d * 0.75;
    look(W.camera, [0, 2.0, 2.4], [0, 1.75, -2.85]);
  }, { noShake: false });
}
function youPushShot() {
  return dramaticPush(W => { outside(W.scene); const h = house(0xe9d8b4); h.position.set(2.5, 0, -6); W.scene.add(h); const P = youL(); P.g.position.set(0, 0, 0.8); P.g.rotation.y = 0.35; W.scene.add(P.g); return P; })();
}
function strideShot() {
  const W = newWorld(); const { Ph } = streetSet(W);
  const P = youL(); P.g.rotation.y = 0.6; W.scene.add(P.g);
  return S(W, (t, d) => {
    P.g.position.set(lerp(-1.2, 2.0, t / d), 0, lerp(1.0, -1.4, t / d)); walkCycle(P, t, 11, 0.8); P.brow(-0.35); P.mouth.scale.set(1.2, 0.6, 1);
    look(W.camera, [lerp(-2.2, -1.0, t / d), 1.0, 3.4], [P.g.position.x, 1.9, P.g.position.z]);
  });
}
function borrowedStampShot() {
  const W = newWorld(); const { Ph } = streetSet(W);
  const P = youL(); P.g.position.set(3.4, 0, -2.4); P.g.rotation.y = PI; W.scene.add(P.g);
  const st = wordSprite('BORROWED', { bg: '#d9342b', fg: '#fff', size: 0.9, w: 900, h: 260 }); st.position.set(3.4, 2.6, -2.6); W.scene.add(st);
  return S(W, (t, d) => {
    const k = clamp((t - 0.15) / 0.12); const s = lerp(3, 1, k); st.scale.set(0.9 * 900 / 260 * s, 0.9 * s, 1); st.material.opacity = k > 0 ? 1 : 0; st.material.rotation = -0.12;
    P.lArm.rotation.x = P.rArm.rotation.x = PI * 0.95; P.lArm.rotation.z = -0.4; P.rArm.rotation.z = 0.4;
    look(W.camera, [lerp(1.6, 1.9, t / d), 1.0, 5.2], [3.4, 2.4, -3.5]);
    return { flash: t > 0.27 && t < 0.4 ? 0.5 * (1 - (t - 0.27) / 0.13) : 0 };
  });
}
function doorKnobShot() {
  const W = newWorld({ sky: 0xbfe3ff }); outside(W.scene, 0x5cc85c, false);
  W.scene.add(box(4, 3, 0.3, 0xe9d8b4, 0, 1.5, -0.15));
  const door = new THREE.Group(); door.position.set(-0.45, 0, 0.02); W.scene.add(door);
  door.add(box(0.9, 1.9, 0.08, 0x7a4f2a, 0.45, 0.95, 0)); const kb = blob(0.06, 0xd9b84a, 0.78, 0.95, 0.08, 1); door.add(kb);
  const mat0 = plane(0.9, 0.5, chunkyText('GO AWAY', 500, 280, '#c49a62', '#5a3a22', 130), 0, 0.012, 0.5, false); mat0.rotation.x = -PI / 2; W.scene.add(mat0);
  const inside = box(0.86, 1.86, 0.02, 0x2a1a10, 0, 0.95, -0.02); W.scene.add(inside);
  const hand = new THREE.Group(); hand.add(box(0.22, 0.2, 0.5, 0x2ec4b6, 0, 0, 0.35)); hand.add(box(0.16, 0.14, 0.18, 0xe0ac69, 0, 0, 0.05)); W.scene.add(hand);
  return S(W, (t, d) => {
    const k = ease(clamp((t - 0.35) / 0.5)); door.rotation.y = -k * 1.4;
    const kw = new THREE.Vector3(); kb.getWorldPosition(kw); hand.position.set(kw.x + 0.02, kw.y, kw.z + 0.08); hand.rotation.z = -clamp(t / 0.3) * 0.6;
    look(W.camera, [1.5, 1.5, 2.7], [0.3, 1.05, 0]);
  });
}
function dogTagShot() {
  const W = newWorld(); philRoom(W);
  const D = pancake(); D.position.set(0, 0, 0.5); W.scene.add(D);
  return S(W, (t, d) => { D.userData.head.rotation.z = sin(t * 3) * 0.25; D.userData.tail.rotation.y = sin(t * 14) * 0.5; look(W.camera, [lerp(0.4, 0.2, t / d), 1.2, lerp(3.0, 2.6, t / d)], [0, 0.7, 0.5]); });
}
function dogStepShot() {
  const W = newWorld(); philRoom(W);
  const D = pancake(); D.position.set(0.2, 0, 0.8); D.rotation.y = 0.5; W.scene.add(D);
  const P = youL(); P.g.rotation.y = PI / 2; W.scene.add(P.g);
  return S(W, (t, d) => {
    P.g.position.set(lerp(-2.2, 1.6, t / d), 0, 0.4); walkCycle(P, t, 8, 0.5);
    D.userData.head.rotation.y = lerp(0.9, -0.9, t / d); D.userData.tail.rotation.y = sin(t * 4) * 0.1;
    look(W.camera, [0.2, 1.6, 5.4], [0, 1.0, 0.4]);
  });
}
function dogHatesShot() {
  const W = newWorld(); philRoom(W);
  const D = pancake(); D.position.set(0.8, 0, -1.2); D.rotation.y = PI; W.scene.add(D);
  const gr = wordSprite('grrrrr', { bg: '#fff', size: 0.28, w: 640, h: 260 }); gr.position.set(0.1, 1.6, -1.6); W.scene.add(gr);
  return S(W, (t, d) => { D.userData.head.position.y = 0.88 + Math.abs(sin(t * 18)) * 0.03; gr.material.rotation = sin(t * 25) * 0.05; look(W.camera, [lerp(1.5, 1.3, t / d), 1.4, 2.0], [0.8, 1.5, -2.0]); });
}
function kitchenL(W) { room(W.scene, 0xf3e3b8, 0x9fb7c9, 14, false); W.scene.add(box(4, 1.5, 1.2, 0xb5784a, 2.6, 0.75, -2.3)); W.scene.add(box(4, 0.1, 1.3, 0xeeeeee, 2.6, 1.55, -2.3)); const F = fridge(); F.g.position.set(-2.2, 0, -2.0); F.door.rotation.y = -1.6; W.scene.add(F.g); }
function yogurtCup(label = true) {
  const g = new THREE.Group();
  g.add(cyl(0.17, 0.13, 0.3, 0xffffff, 12, 0, 0.15, 0)); g.add(cyl(0.18, 0.18, 0.02, 0xd9d9d9, 12, 0, 0.31, 0));
  if (label) { const l = plane(0.26, 0.16, textTexture((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9342b'; c.font = '120px Anton'; c.textAlign = 'center'; c.fillText("PHIL'S", w / 2, 125); c.fillStyle = '#111'; c.font = '80px Anton'; c.fillText("DON'T.", w / 2, 225); }, 400, 250), 0, 0.15, 0.158, false); g.add(l); }
  return g;
}
function eatYogurtShot() {
  const W = newWorld(); kitchenL(W);
  const P = youL(); P.g.position.set(0, 0, 0.4); P.g.rotation.y = 0.2; W.scene.add(P.g);
  const y = yogurtCup(); y.scale.setScalar(0.9); y.position.set(0.05, -0.15, 0.2); P.lArm.userData.end.add(y);
  const sp = box(0.04, 0.4, 0.04, 0xcccccc, 0, -0.2, 0.1); P.rArm.userData.end.add(sp);
  return S(W, (t, d) => {
    P.lArm.rotation.x = -1.2; P.lArm.rotation.z = -0.3; P.rArm.rotation.x = -2.3 + Math.abs(sin(t * 6)) * 0.6; P.rArm.rotation.z = 0.35;
    P.mouth.scale.set(1.4, 1 + Math.abs(sin(t * 12)) * 2.5, 1); P.blink(t);
    look(W.camera, [lerp(0.8, 0.6, t / d), 2.2, lerp(4.4, 3.9, t / d)], [0, 1.85, 0.4]);
  });
}
function yogurtLabelShot() {
  const W = newWorld(); kitchenL(W);
  const y = yogurtCup(); y.position.set(0, 1.6, 0); W.scene.add(y);
  const lid = y.children[1];
  return S(W, (t, d) => { y.rotation.y = sin(t * 1.4) * 0.15; look(W.camera, [0, lerp(1.82, 1.78, t / d), lerp(0.85, 0.7, t / d)], [0, 1.75, 0]); });
}
function robeShot() {
  const W = newWorld(); philRoom(W);
  const P = youL(true); P.g.position.set(0, 0, 0.4); W.scene.add(P.g);
  const sp = []; for (let i = 0; i < 6; i++) { const s = sprite(starTex(), 0.25); W.scene.add(s); sp.push(s); }
  return S(W, (t, d) => {
    P.g.rotation.y = sin(t * 2.2) * 0.5; P.lArm.rotation.z = -0.3; P.rArm.rotation.x = -0.4; P.lArm.rotation.x = -0.2; P.rArm.rotation.z = 0.9 + sin(t * 4) * 0.1;
    P.brows[0].position.y = 0.53; P.brows[0].rotation.z = 0.25; P.mouth.rotation.z = 0.15; P.mouth.scale.set(1.2, 1, 1);
    sp.forEach((s, i) => { const a = t * 2 + i * PI / 3; s.position.set(Math.cos(a) * 1.1, 1.4 + sin(a * 2) * 0.5, 0.4 + sin(a) * 0.6); s.material.rotation = t * 3; });
    look(W.camera, [0, 2.0, lerp(5.2, 4.6, t / d)], [0, 1.5, 0.4]);
  });
}
function philHomeShot() {
  const W = newWorld(); streetSet(W);
  const P = philL(); P.g.rotation.y = PI; W.scene.add(P.g);
  const bc = box(0.5, 0.36, 0.12, 0x5a3a22, 0, -0.2, 0); P.rArm.userData.end.add(bc);
  return S(W, (t, d) => { P.g.position.set(3.4, 0, lerp(1.6, -0.6, t / d)); walkCycle(P, t, 7, 0.45); P.rArm.rotation.x = 0; look(W.camera, [lerp(2.2, 2.4, t / d), 1.6, 4.6], [3.4, 1.6, -1.5]); });
}
function philStareShot() {
  const W = newWorld({ hemi: 1.6 }); philRoom(W);
  const P = philL(); P.g.position.set(0, 0, 1.0); W.scene.add(P.g);
  const Y = youL(true); Y.g.position.set(-1.4, 0, -1.2); Y.g.rotation.y = 0.4; W.scene.add(Y.g);
  const y = yogurtCup(false); y.scale.setScalar(0.9); y.position.set(0.05, -0.15, 0.2); Y.lArm.userData.end.add(y);
  return S(W, (t, d) => {
    P.noBlink = true; P.mouth.scale.set(1.2, 0.6, 1); P.brow(0); P.eyes.forEach(e => e.scale.y = 1);
    Y.lArm.rotation.x = -1.3; Y.mouth.scale.set(1.4, 2.5, 1); Y.brow(0.3);
    const k = ease(t / d); look(W.camera, [lerp(0.6, 0.25, k), 2.15, lerp(4.0, 2.7, k)], [0, 2.05, 1.0]);
    return { tint: `rgba(0,0,0,${0.18 * k})` };
  });
}
function grabLadderShot() {
  const W = newWorld(); streetSet(W);
  const L = ladderObj(3.4); L.position.set(4.6, 0, -2.75); L.rotation.x = -0.18; W.scene.add(L);
  const P = philL(); P.g.position.set(4.6, 0, -1.9); P.g.rotation.y = PI; W.scene.add(P.g);
  return S(W, (t, d) => {
    const k = ease(clamp((t - 0.3) / 0.5));
    P.lArm.rotation.x = P.rArm.rotation.x = -2.4 * Math.min(1, t / 0.3); P.lArm.rotation.z = -0.2; P.rArm.rotation.z = 0.2;
    L.rotation.x = lerp(-0.18, 0.05, k); L.position.z = lerp(-2.75, -2.2, k); L.position.y = 0.3 * k; P.head.rotation.x = -0.3;
    look(W.camera, [lerp(2.4, 2.2, t / d), 2.0, 2.6], [4.5, 1.6, -2.4]);
  });
}
function climbShot() {
  const W = newWorld(); const { Y } = streetSet(W);
  const L = ladderObj(3.6); L.position.set(-2.8, 0, -2.0); L.rotation.x = -0.12; W.scene.add(L);
  const P = philL(); P.g.rotation.y = PI; W.scene.add(P.g);
  return S(W, (t, d) => {
    const k = t / d; P.g.position.set(-2.8, k * 1.7, lerp(-1.6, -1.8, k));
    P.lArm.rotation.x = -2.6 + sin(t * 8) * 0.3; P.rArm.rotation.x = -2.6 - sin(t * 8) * 0.3; P.lLeg.rotation.x = sin(t * 8) * 0.5; P.rLeg.rotation.x = -sin(t * 8) * 0.5;
    look(W.camera, [lerp(-0.4, -0.6, k), 1.6 + k * 0.8, 3.0], [-2.8, 2.2 + k * 0.6, -2.0]);
  });
}
function onRoofShot() {
  const W = newWorld(); const { Y } = streetSet(W);
  const L = ladderObj(3.6); L.position.set(-2.8, 0, -2.0); L.rotation.x = -0.12; W.scene.add(L);
  const P = philL(); P.g.position.set(-2.8, 3.2, -3.6); W.scene.add(P.g);
  return S(W, (t, d) => {
    P.lArm.rotation.x = P.rArm.rotation.x = PI; P.lArm.rotation.z = -0.4; P.rArm.rotation.z = 0.4; P.mouth.scale.set(1.2, 0.6, 1);
    look(W.camera, [lerp(-1.4, -1.8, t / d), 0.6, lerp(4.4, 4.0, t / d)], [-2.8, 3.3, -3.6]);
  });
}
function roofLifeShot(o = {}) {
  return () => {
    const W = newWorld(o.snow ? { sky: 0xc9d6e3 } : {}); const { Y } = streetSet(W, o);
    const camp = roofCamp(W, Y, { mailbox: o.mailbox, lights: o.lights, dish: o.dish });
    if (o.snow) { W.scene.add(box(4.6, 0.12, 3.4, 0xffffff, -2.8, 3.26, -4)); }
    const P = philL({ scarf: o.snow }); P.g.rotation.y = 0.2; sitPose(P); camp.chair.add(P.g); P.g.position.set(0, -0.45, 0.05);
    const snowF = o.snow ? snow(W.scene, 220) : null; if (snowF) W.scene.children.forEach(c => { });
    const mug = cyl(0.08, 0.07, 0.16, 0xffffff, 8, 0, -0.12, 0.08); P.rArm.userData.end.add(mug);
    let L = null; if (o.ladderOnRoof) { L = ladderObj(3.4); L.rotation.x = -PI / 2; L.rotation.z = 0.3; L.position.set(-1.0, 0.12, 1.4); camp.g.add(L); }
    const cam = o.cam;
    return S(W, (t, d) => {
      if (snowF) { snowF(t); }
      P.rArm.rotation.x = -1.2 - Math.max(0, sin(t * 2)) * 0.5; P.head.rotation.y = sin(t) * 0.2; P.mouth.scale.set(1.2, 0.8, 1);
      if (camp.mb) camp.mb.userData.flag.rotation.z = -Math.min(1, t / 0.4) * 1.4;
      const k = t / d; cam(W, k);
    });
  };
}
function snowAt(W, x, y, z) { }
function pancakePicksShot() {
  const W = newWorld(); philRoom(W);
  const P = youL(true); W.scene.add(P.g); P.g.position.set(-2.2, 0.15, -2.0); sitPose(P); P.g.position.y = -0.35;
  const D = pancake(); D.position.set(-1.6, 0.5, -1.9); D.rotation.y = -0.6; W.scene.add(D);
  const hs = []; for (let i = 0; i < 5; i++) { const h = wordSprite('♥', { bg: null, fg: '#ff3b6b', size: 0.35, w: 260, h: 260, font: 220 }); W.scene.add(h); hs.push(h); }
  return S(W, (t, d) => {
    D.userData.tail.rotation.y = sin(t * 18) * 0.6; D.userData.head.rotation.x = sin(t * 10) * 0.1;
    P.mouth.scale.set(1.5, 1.2, 1); P.lArm.rotation.x = -1.0; P.lArm.rotation.z = -0.5;
    hs.forEach((h, i) => { const ph = (t * 0.7 + i / 5) % 1; h.position.set(-1.9 + sin(i * 2 + t) * 0.5, 1.6 + ph * 1.4, -1.7); h.material.opacity = 1 - ph; });
    look(W.camera, [lerp(-0.6, -0.9, t / d), 1.8, lerp(1.8, 1.4, t / d)], [-1.9, 1.3, -2.0]);
  });
}
function wantBackShot() {
  const W = newWorld({ sky: 0xc9d6e3 }); const { Y } = streetSet(W, { snow: true });
  W.scene.add(box(4.6, 0.12, 3.4, 0xffffff, -2.8, 3.26, -4));
  const sn = snow(W.scene, 200);
  const P = youL(true); P.g.position.set(-0.5, 0, 1.3); P.g.rotation.y = PI - 0.3; W.scene.add(P.g);
  const camp = roofCamp(W, Y, { mailbox: true }); const Ph = philL({ scarf: true }); Ph.g.rotation.y = 0.2; sitPose(Ph); camp.chair.add(Ph.g); Ph.g.position.set(0, -0.45, 0.05);
  return S(W, (t, d) => {
    sn(t); P.rArm.rotation.x = PI * 0.9; P.rArm.rotation.z = 0.2 + sin(t * 10) * 0.08; P.head.rotation.x = -0.4;
    look(W.camera, [lerp(1.4, 1.2, t / d), 1.2, lerp(5.2, 4.8, t / d)], [-1.2, 2.6, -2.4]);
  });
}
function hugLadderShot() {
  const W = newWorld({ sky: 0xc9d6e3 }); const { Y } = streetSet(W, { snow: true });
  W.scene.add(box(4.6, 0.12, 3.4, 0xffffff, -2.8, 3.26, -4));
  const sn = snow(W.scene, 200);
  const P = philL({ scarf: true }); P.g.position.set(-2.4, 3.3, -3.0); W.scene.add(P.g);
  const L = ladderObj(3.0); L.position.set(-2.4, 3.3, -2.65); W.scene.add(L);
  return S(W, (t, d) => {
    sn(t); P.lArm.rotation.x = P.rArm.rotation.x = -1.4; P.lArm.rotation.z = 0.5; P.rArm.rotation.z = -0.5;
    P.brows[0].rotation.z = 0.3; P.brows[1].rotation.z = 0.3; P.mouth.rotation.z = -0.2; P.eyes.forEach(e => e.scale.y = 0.5); P.noBlink = true;
    P.g.rotation.z = sin(t * 3) * 0.05;
    look(W.camera, [lerp(-1.7, -1.9, t / d), 5.6, lerp(-0.2, -0.6, t / d)], [-2.4, 5.4, -3.0]);
  });
}
function finalRobeShot() {
  const W = newWorld({ sky: 0xc9d6e3, hemi: 1.6 }); const { Y } = streetSet(W, { snow: true });
  W.scene.add(box(4.6, 0.12, 3.4, 0xffffff, -2.8, 3.26, -4));
  const sn = snow(W.scene, 200);
  const P = youL(true); P.g.position.set(-0.6, 0, 1.2); P.g.rotation.y = 0.15; W.scene.add(P.g);
  const D = pancake(); D.position.set(0.5, 0, 1.4); D.rotation.y = -0.4; W.scene.add(D);
  const y = yogurtCup(); y.scale.setScalar(0.9); y.position.set(0.05, -0.15, 0.2); P.lArm.userData.end.add(y);
  return S(W, (t, d) => {
    sn(t); P.lArm.rotation.x = -1.2; P.mouth.scale.set(1.1, 0.7, 1); P.blink(t + 0.5);
    D.userData.tail.rotation.y = sin(t * 10) * 0.4;
    const k = ease(t / d); look(W.camera, [lerp(0.4, -0.2, k), 2.2, lerp(5.0, 3.2, k)], [-0.3, 1.9, 1.2]);
  });
}
const roofCams = {
  live: (W, k) => look(W.camera, [lerp(0.6, 0.2, k), 4.4, lerp(3.6, 3.1, k)], [-2.4, 3.9, -3.8]),
  mail: (W, k) => look(W.camera, [lerp(0.8, 0.6, k), 4.7, lerp(0.2, -0.2, k)], [-1.5, 3.9, -3.3]),
  snow: (W, k) => look(W.camera, [lerp(0.4, 0.2, k), 4.2, lerp(3.8, 3.3, k)], [-2.4, 3.9, -3.8]),
  ladder: (W, k) => look(W.camera, [lerp(0.4, 0.1, k), 5.3, lerp(1.6, 1.2, k)], [-2.5, 3.6, -3.4]),
  never: (W, k) => look(W.camera, [lerp(1.0, 5.0, k), lerp(4.0, 9.0, k), lerp(4.0, 13.0, k)], [-1.6, 3.4, -4]),
};
videos.ladder = [
  { at: 0, build: phlWalkLadder }, { at: 2, build: ladderLeanShot }, { at: 3, build: calendarShot },
  { at: 4, build: youPushShot }, { at: 7, build: strideShot }, { at: 8, build: borrowedStampShot },
  { at: 9, build: doorKnobShot }, { at: 10, build: dogTagShot }, { at: 11, build: dogStepShot }, { at: 12, build: dogHatesShot },
  { at: 13, build: eatYogurtShot }, { at: 14, build: yogurtLabelShot }, { at: 15, build: robeShot },
  { at: 16, build: philHomeShot }, { at: 17, build: philStareShot }, { at: 18, build: grabLadderShot }, { at: 19, build: climbShot }, { at: 20, build: onRoofShot },
  { at: 21, build: roofLifeShot({ cam: roofCams.live }) }, { at: 23, build: roofLifeShot({ mailbox: true, cam: roofCams.mail }) },
  { at: 25, build: pancakePicksShot }, { at: 26, build: roofLifeShot({ snow: true, mailbox: true, cam: roofCams.snow }) },
  { at: 27, build: wantBackShot }, { at: 29, build: roofLifeShot({ snow: true, mailbox: true, ladderOnRoof: true, cam: roofCams.ladder }) },
  { at: 30, build: hugLadderShot }, { at: 31, build: roofLifeShot({ snow: true, mailbox: true, lights: true, dish: true, ladderOnRoof: true, cam: roofCams.never }) },
  { at: 32, build: finalRobeShot },
];

/* =========================== CAR WASH (video 8, normal people vs you) =========================== */
function youCW() {
  const P = person({ shirt: 0xf2c230, pants: 0x3b6fd6, hair: 0x5a3a22, skin: 0xf1c27d, shoe: 0x6e4a2a, brow: 0x5a3a22 });
  P.head.add(box(0.34, 0.06, 0.05, 0x5a3a22, 0, 0.205, 0.31));
  P.head.add(box(0.95, 0.05, 0.95, 0x9a6a3a, 0, 0.62, 0)); P.head.add(box(0.58, 0.3, 0.58, 0x9a6a3a, 0, 0.78, 0)); P.head.add(box(0.6, 0.07, 0.6, 0x5a3a22, 0, 0.67, 0));
  P.torso.add(box(0.5, 0.4, 0.02, 0x3b6fd6, 0, 0.55, 0.215)); for (const x of [-0.18, 0.18]) P.torso.add(box(0.08, 0.5, 0.02, 0x3b6fd6, x, 0.6, 0.216));
  return P;
}
function horse(o = {}) {
  const C = o.color ?? 0x9a5a2e, D = 0x3a2414; const g = new THREE.Group(); const M = o.material;
  const add = (par, m) => { if (M) m.material = M; par.add(m); return m; };
  add(g, box(0.75, 0.8, 1.8, C, 0, 1.45, 0));
  const legs = [];
  for (const [x, z] of [[-0.24, 0.65], [0.24, 0.65], [-0.24, -0.65], [0.24, -0.65]]) {
    const L = new THREE.Group(); L.position.set(x, 1.15, z); g.add(L); add(L, box(0.2, 1.05, 0.22, C, 0, -0.52, 0));
    const hf = box(0.24, 0.14, 0.26, 0x222222, 0, -1.08, 0.01); L.add(hf); L.userData.hoof = hf; legs.push(L);
  }
  const neck = new THREE.Group(); neck.position.set(0, 1.7, 0.72); neck.rotation.x = 0.5; g.add(neck);
  add(neck, box(0.4, 1.0, 0.48, C, 0, 0.45, 0)); neck.add(box(0.12, 1.0, 0.18, D, 0, 0.5, -0.27));
  const head = new THREE.Group(); head.position.set(0, 0.95, 0); head.rotation.x = -0.5; neck.add(head);
  add(head, box(0.44, 0.44, 0.85, C, 0, 0, 0.2)); head.add(box(0.4, 0.3, 0.2, 0x6e3a1e, 0, -0.06, 0.58));
  head.add(box(0.05, 0.05, 0.02, 0x111111, -0.1, -0.03, 0.685)); head.add(box(0.05, 0.05, 0.02, 0x111111, 0.1, -0.03, 0.685));
  const eyes = [];
  for (const s of [-1, 1]) {
    const w = box(0.03, 0.14, 0.14, 0xffffff, s * 0.23, 0.08, 0.12); w.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); head.add(w);
    const p = box(0.03, 0.08, 0.07, 0x111111, s * 0.245, 0.07, 0.15); head.add(p); eyes.push(p);
    head.add(box(0.1, 0.18, 0.08, C, s * 0.14, 0.3, -0.12));
  }
  head.add(box(0.14, 0.2, 0.3, D, 0, 0.27, 0.05));
  if (o.old) { head.add(box(0.42, 0.1, 0.12, 0xdddddd, 0, -0.2, 0.55)); for (const s of [-1, 1]) head.add(box(0.02, 0.12, 0.14, 0xeeeeee, s * 0.235, 0.17, 0.12)); }
  const tail = new THREE.Group(); tail.position.set(0, 1.7, -0.9); g.add(tail); const tm = box(0.14, 0.9, 0.16, D, 0, -0.42, -0.1); tm.rotation.x = 0.3; tail.add(tm);
  if (o.tag !== false) { const nt = nameTag('BRIAN', 0.36, 0.24); nt.position.set(0, 0.35, 0.25); neck.add(nt); nt.rotation.x = -0.5; }
  g.userData = { head, neck, tail, legs, eyes };
  g.userData.idle = t => { tail.rotation.z = sin(t * 2.2) * 0.3; };
  return g;
}
function car(color = 0x3b6fd6) {
  const g = new THREE.Group();
  g.add(box(1.8, 0.6, 3.4, color, 0, 0.6, 0)); g.add(box(1.6, 0.6, 1.8, color, 0, 1.15, -0.25));
  const gl = new THREE.MeshLambertMaterial({ color: 0x9fd8ff, flatShading: true });
  for (const [w, h, d, x, y, z] of [[1.5, 0.45, 0.04, 0, 1.15, 0.66], [1.5, 0.45, 0.04, 0, 1.15, -1.16], [0.04, 0.42, 1.5, 0.81, 1.15, -0.25], [0.04, 0.42, 1.5, -0.81, 1.15, -0.25]]) { const m = box(w, h, d, 0, x, y, z, gl); g.add(m); }
  for (const [x, z] of [[-0.88, 1.1], [0.88, 1.1], [-0.88, -1.1], [0.88, -1.1]]) { const w = cyl(0.33, 0.33, 0.22, 0x222222, 10, x, 0.33, z); w.rotation.z = PI / 2; g.add(w); }
  for (const x of [-0.6, 0.6]) { const h = box(0.35, 0.18, 0.05, 0xfff3a0, x, 0.68, 1.71); h.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); g.add(h); }
  g.add(box(1.0, 0.14, 0.05, 0x333333, 0, 0.5, 1.72));
  return g;
}
function menuTex() {
  return textTexture((c, w, h) => {
    c.fillStyle = '#1e3a8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.font = '86px Anton'; c.textAlign = 'center'; c.fillText('WASH MENU', w / 2, 100);
    const rows = [['BASIC', '$8', '#ffffff'], ['SUPER', '$15', '#ffffff'], ['DELUXE', '$49.99', '#ff6f91']];
    rows.forEach(([a, b, col], i) => { c.textAlign = 'left'; c.fillStyle = col; c.font = '84px Anton'; c.fillText(a, 40, 230 + i * 120); c.textAlign = 'right'; c.fillText(b, w - 40, 230 + i * 120); });
    c.fillStyle = '#9fd8ff'; c.font = '34px Anton'; c.textAlign = 'center'; c.fillText('DELUXE: HOT WAX + TIRE SHINE + A HUG', w / 2, 560);
  }, 640, 600);
}
function tubeMan(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.add(cyl(0.3, 0.35, 0.5, 0x333333, 8, 0, 0.25, 0));
  const segs = []; let par = g; for (let i = 0; i < 6; i++) { const s = new THREE.Group(); s.position.y = i === 0 ? 0.5 : 0.5; par.add(s); s.add(cyl(0.2, 0.2, 0.5, 0xff3b6b, 8, 0, 0.25, 0)); segs.push(s); par = s; }
  par.add(blob(0.22, 0xff3b6b, 0, 0.7, 0)); par.add(box(0.06, 0.06, 0.02, 0x111111, -0.08, 0.75, 0.2)); par.add(box(0.06, 0.06, 0.02, 0x111111, 0.08, 0.75, 0.2));
  const arms = box(1.4, 0.12, 0.12, 0xff3b6b, 0, 0.3, 0); segs[3].add(arms);
  g.userData.idle = t => segs.forEach((s, i) => { s.rotation.z = sin(t * 5 + i) * 0.25; s.rotation.x = sin(t * 3.3 + i) * 0.1; });
  return g;
}
function washSet(W) {
  outside(W.scene, 0x8a9099, false); W.scene.add(sunSprite());
  for (let z = 6; z > -20; z -= 3) W.scene.add(box(0.15, 0.01, 1.4, 0xffffff, -3.2, 0.005, z));
  const T = new THREE.Group(); T.position.set(0, 0, -3); W.scene.add(T);
  T.add(box(0.4, 3.4, 6, 0xe8f0ff, -2.2, 1.7, -3)); T.add(box(0.4, 3.4, 6, 0xe8f0ff, 2.2, 1.7, -3)); T.add(box(4.8, 0.4, 6, 0x3b6fd6, 0, 3.5, -3));
  T.add(box(4.8, 0.6, 0.2, 0xffd21f, 0, 3.1, 0.05));
  const sign = plane(4.4, 1.2, chunkyText('WASH-O-RAMA', 900, 240, '#ff3b6b', '#ffffff', 170), 0, 4.4, 0.1, false); T.add(sign); T.add(box(4.6, 1.3, 0.1, 0xffffff, 0, 4.4, 0));
  const strips = []; for (let x = -1.8; x <= 1.8; x += 0.3) { const s = box(0.22, 1.6, 0.03, [0xff6f91, 0x6ad36a, 0x3b6fd6, 0xffd21f][Math.round((x + 1.8) / 0.3) % 4], x, 2.0, -0.2); T.add(s); strips.push(s); }
  const brushes = []; for (const [x, z] of [[-1.5, -1.6], [1.5, -1.6], [-1.5, -3.6], [1.5, -3.6]]) { const b = new THREE.Group(); b.position.set(x, 0, z); T.add(b); b.add(cyl(0.12, 0.12, 2.8, 0x888888, 6, 0, 1.6, 0)); for (let i = 0; i < 8; i++) { const f = box(0.7, 2.5, 0.08, 0x2ec4b6, 0.3, 1.5, 0); f.rotation.y = i * PI / 4; const p = new THREE.Group(); p.rotation.y = i * PI / 4; p.add(box(0.6, 2.5, 0.06, i % 2 ? 0x2ec4b6 : 0x6ad36a, 0.3, 1.5, 0)); b.add(p); } brushes.push(b); }
  W.scene.add(tubeMan(3.6, -1.2)); W.scene.add(tree(-5, -8, 1.3)); W.scene.add(tree(6, -10, 1.5));
  for (const [x, z] of [[2.9, 1.8], [-2.8, 1.5]]) { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 8), mat(0xf28c28)); cn.position.set(x, 0.28, z); W.scene.add(cn); }
  return { T, brushes, strips, update: t => brushes.forEach((b, i) => b.rotation.y = t * (i % 2 ? -6 : 6)) };
}
function bubbles(W, n = 40, area = 2, cx = 0, cz = 0) {
  const r = rng(11); const bs = []; for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.08 + r() * 0.1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); b.userData.s = [r(), r(), r()]; W.scene.add(b); bs.push(b); }
  return t => bs.forEach(b => { const [a, c, e] = b.userData.s; b.position.set(cx + (a - 0.5) * area * 2 + sin(t * 2 + e * 9) * 0.2, ((t * (0.4 + c) + e * 3.5) % 3.5), cz + (c - 0.5) * area); });
}
function normalTag(W) { return camLabel(W, 'NORMAL PEOPLE', { bg: '#9aa0a6', fg: '#fff' }); }
function youTag(W) { return camLabel(W, 'YOU', { bg: '#ffd21f' }); }

function cwNormalCarShot() {
  const W = newWorld(); const ws = washSet(W); normalTag(W);
  const c = car(0x9aa0a6); c.rotation.y = PI; W.scene.add(c);
  const N = normalGuy(); N.g.scale.setScalar(0.7); N.g.position.set(-0.4, 0.25, -0.25); c.add(N.g); N.g.rotation.y = 0;
  return S(W, (t, d) => { ws.update(t); c.position.set(0, 0, lerp(3.2, -0.8, t / d)); look(W.camera, [lerp(2.6, 2.2, t / d), 2.6, 9.5], [0, 2.0, -1.5]); });
}
function cwNoCarShot() {
  const W = newWorld(); washSet(W); youTag(W);
  const P = youCW(); P.g.position.set(0, 0, 2.6); W.scene.add(P.g);
  W.scene.add(box(0.15, 0.01, 4, 0xffffff, -1.4, 0.006, 2.6)); W.scene.add(box(0.15, 0.01, 4, 0xffffff, 1.4, 0.006, 2.6));
  const q = wordSprite('?', { size: 0.5, w: 260, h: 260, font: 220 }); q.position.set(0.9, 2.9, 2.6); W.scene.add(q);
  return S(W, (t, d) => {
    P.lArm.rotation.z = -0.7; P.rArm.rotation.z = 0.7; P.lArm.rotation.x = P.rArm.rotation.x = -0.4; P.brow(0.2); P.mouth.scale.set(1, 1.6, 1); q.material.rotation = sin(t * 4) * 0.2;
    look(W.camera, [lerp(0.5, 0.3, t / d), 2.3, lerp(8.2, 7.4, t / d)], [0, 1.6, 2.4]);
  });
}
function cwHorseRevealShot() {
  const W = newWorld(); washSet(W);
  const P = youCW(); P.g.position.set(-0.8, 0, 2.6); P.g.rotation.y = 0.2; W.scene.add(P.g);
  const H = horse({ old: true }); H.position.set(0.9, 0, 2.0); H.rotation.y = -0.5; W.scene.add(H);
  return S(W, (t, d) => {
    P.rArm.rotation.x = -1.6; P.rArm.rotation.z = -0.5; P.mouth.scale.set(1.5, 1.2, 1); P.blink(t);
    H.userData.head.rotation.x = -0.5 + sin(t * 2) * 0.08;
    const k = ease(clamp(t / 0.6)); look(W.camera, [lerp(3, 1.0, k), 2.6, lerp(6, 9.5, k)], [0.1, 1.6, 2.2]);
  });
}
function cwBrianShot() {
  const W = newWorld(); washSet(W);
  const H = horse({ old: true }); H.position.set(0, 0, 2.0); H.rotation.y = -0.35; W.scene.add(H);
  const hs = []; for (let i = 0; i < 4; i++) { const h = wordSprite('♥', { bg: null, fg: '#ff3b6b', size: 0.3, w: 260, h: 260, font: 220 }); W.scene.add(h); hs.push(h); }
  return S(W, (t, d) => {
    H.userData.head.rotation.y = sin(t * 1.5) * 0.12;
    hs.forEach((h, i) => { const ph = (t * 0.6 + i / 4) % 1; h.position.set(-0.6 + i * 0.4, 2.6 + ph * 1.2, 3.2); h.material.opacity = 1 - ph; });
    look(W.camera, [lerp(-0.4, -0.6, t / d), 2.9, lerp(8.0, 7.2, t / d)], [-0.4, 2.3, 2.4]);
  });
}
function cwCakeShot() {
  const W = newWorld(); washSet(W);
  const H = horse({ old: true }); H.position.set(0, 0, 1.6); H.rotation.y = -0.25; W.scene.add(H);
  const cake = new THREE.Group(); cake.position.set(-0.45, 0, 3.3); W.scene.add(cake);
  cake.add(box(0.6, 0.8, 0.6, 0x7a4f2a, 0, 0.4, 0)); cake.add(cyl(0.38, 0.38, 0.3, 0xffffff, 12, 0, 0.95, 0)); cake.add(cyl(0.4, 0.4, 0.06, 0xff6f91, 12, 0, 1.08, 0));
  const flames = []; for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; cake.add(box(0.03, 0.18, 0.03, 0x6ad36a, Math.cos(a) * 0.26, 1.2, sin(a) * 0.26)); const f = blob(0.035, 0xffa500, Math.cos(a) * 0.26, 1.32, sin(a) * 0.26); f.material = new THREE.MeshBasicMaterial({ color: 0xffa500 }); cake.add(f); flames.push(f); }
  const n = wordSprite('53', { bg: '#ff6f91', fg: '#fff', size: 0.4, w: 400, h: 260 }); n.position.set(-0.45, 1.75, 3.3); W.scene.add(n);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.4, 8), mat(0x3b6fd6)); hat.position.set(0, 0.42, 0.1); H.userData.head.add(hat);
  return S(W, (t, d) => { flames.forEach((f, i) => f.scale.setScalar(1 + 0.3 * sin(t * 20 + i))); H.userData.eyes.forEach(e => e.scale.y = 0.5); look(W.camera, [lerp(-0.2, -0.4, t / d), 2.6, lerp(8.6, 7.8, t / d)], [-0.3, 2.0, 2.2]); });
}
function cwRideInShot() {
  const W = newWorld(); const ws = washSet(W); const bb = bubbles(W, 50, 2, 0, -4);
  const H = horse({ old: true }); H.rotation.y = PI; W.scene.add(H);
  const P = youCW(); sitPose(P); P.g.position.set(0, 1.4, 0); P.lLeg.rotation.z = -0.5; P.rLeg.rotation.z = 0.5; H.add(P.g);
  return S(W, (t, d) => {
    ws.update(t); bb(t); const k = t / d; H.position.set(0, Math.abs(sin(t * 6)) * 0.06, lerp(3.4, 0.2, k));
    H.userData.legs.forEach((L, i) => L.rotation.x = sin(t * 6 + i * PI / 2) * 0.4);
    P.rArm.rotation.x = -2.8; P.rArm.rotation.z = 0.3 + sin(t * 8) * 0.2; P.head.rotation.y = PI * 0.15;
    look(W.camera, [lerp(3.0, 2.4, k), 3.0, lerp(10.5, 9.0, k)], [0, 2.0, lerp(2.0, 0, k)]);
  });
}
function cwMenuShot(isNormal) {
  return () => {
    const W = newWorld(); washSet(W); isNormal ? normalTag(W) : youTag(W);
    const post = new THREE.Group(); post.position.set(0.6, 0, 1.0); W.scene.add(post);
    post.add(box(0.1, 1.6, 0.1, 0x555a60, -0.7, 0.8, 0)); post.add(box(0.1, 1.6, 0.1, 0x555a60, 0.7, 0.8, 0));
    const m = plane(1.7, 1.6, menuTex(), 0, 2.4, 0.07, false); post.add(m); post.add(box(1.8, 1.7, 0.1, 0x111111, 0, 2.4, 0));
    const P = isNormal ? normalGuy() : youCW(); P.g.position.set(-0.85, 0, 1.9); P.g.rotation.y = -0.5; W.scene.add(P.g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 4, 20), new THREE.MeshBasicMaterial({ color: isNormal ? 0x111111 : 0xff3b6b })); ring.scale.set(1.5, 0.45, 1); W.scene.add(ring);
    const stars = []; if (!isNormal) for (let i = 0; i < 5; i++) { const s = sprite(starTex(), 0.22); W.scene.add(s); stars.push(s); }
    return S(W, (t, d) => {
      const ry = isNormal ? 2.4 + 0.53 - 0.8 + 0.27 : 2.4 + 0.53 - 0.8 - 0.37 + 0.27;
      ring.position.set(0.6, isNormal ? 2.67 : 2.03, 1.12); ring.scale.set(1.95, 0.38, 1); ring.visible = t > 0.25;
      if (isNormal) { P.rArm.rotation.x = -1.4; P.mouth.scale.set(1, 1, 1); }
      else { P.rArm.rotation.x = -2.0 + sin(t * 14) * 0.2; P.rArm.rotation.z = -0.4; P.mouth.scale.set(2, 3, 1); P.brow(-0.3); P.g.position.y = Math.abs(sin(t * 7)) * 0.12; stars.forEach((s, i) => { const a = t * 3 + i * 1.26; s.position.set(0.6 + Math.cos(a) * 1.0, 2.03 + sin(a) * 0.5, 1.3); s.material.rotation = t * 3; }); }
      look(W.camera, [lerp(0.0, -0.1, t / d), 2.2, lerp(8.4, 7.8, t / d)], [-0.1, 1.8, 1.2]);
    });
  };
}
function cwTunnelShot(mode) { // 'wax' | 'tires' | 'notires'
  return () => {
    const W = newWorld({ hemi: 1.8 }); const ws = washSet(W); ws.strips.forEach(s => s.visible = false); const bb = mode === 'wax' ? bubbles(W, 30, 1.6, 0, -6.0) : () => {};
    const H = horse({ old: true }); H.position.set(0, 0, mode === 'wax' ? -5.6 : -4.4); H.rotation.y = mode === 'wax' ? 0.35 : PI / 2; W.scene.add(H);
    const drips = []; if (mode === 'wax') for (let i = 0; i < 16; i++) { const dr = box(0.08, 0.25, 0.08, 0xffc21f); dr.material = new THREE.MeshBasicMaterial({ color: 0xffc21f }); dr.userData.s = [(i * 37 % 16) / 16, (i * 7 % 16) / 16]; W.scene.add(dr); drips.push(dr); }
    const nozzle = new THREE.Group(); if (mode !== 'wax') { nozzle.add(box(0.12, 0.12, 0.7, 0x333333, 0, 0, 0)); W.scene.add(nozzle); }
    const spray = []; if (mode !== 'wax') for (let i = 0; i < 20; i++) { const s = box(0.05, 0.05, 0.05, 0xbfe9ff); s.material = new THREE.MeshBasicMaterial({ color: 0xbfe9ff }); W.scene.add(s); spray.push(s); }
    const sp = []; if (mode !== 'wax') for (let i = 0; i < 4; i++) { const s = sprite(starTex('#ffffff'), 0.18); W.scene.add(s); sp.push(s); }
    let q = null; if (mode === 'notires') { q = wordSprite('TIRES?', { size: 0.32, w: 560, h: 260 }); W.scene.add(q); }
    W.scene.add(camLabel(W, mode === 'wax' ? 'HOT WAX' : 'TIRE SHINE', { bg: '#ff6f91', fg: '#fff' }));
    const hoof = H.userData.legs[0].userData.hoof; const hw = new THREE.Vector3();
    return S(W, (t, d) => {
      ws.update(t); bb(t); H.updateMatrixWorld(true); hoof.getWorldPosition(hw);
      drips.forEach(dr => { const [a, b] = dr.userData.s; dr.position.set(-0.5 + a, 3.1 - ((t * 2 + b * 3) % 1.6), -4.4 + (b - 0.5) * 1.4); });
      if (mode === 'wax') { H.userData.eyes.forEach(e => e.scale.y = 0.3 + 0.7 * Math.abs(sin(t))); look(W.camera, [lerp(1.1, 0.9, t / d), 2.45, lerp(-1.4, -1.9, t / d)], [0.4, 2.15, -4.9]); }
      else {
        nozzle.position.set(hw.x + 0.6, hw.y + 0.25, hw.z + 0.6); nozzle.lookAt(hw);
        spray.forEach((s, i) => { const f = ((t * 3 + i / 20) % 1); s.position.set(lerp(nozzle.position.x, hw.x, f) + sin(i) * 0.05, lerp(nozzle.position.y, hw.y, f), lerp(nozzle.position.z, hw.z, f) + Math.cos(i) * 0.05); });
        sp.forEach((s, i) => { s.position.set(hw.x + Math.cos(t * 3 + i * 1.6) * 0.25, hw.y + 0.15 + sin(t * 4 + i) * 0.1, hw.z + 0.2); s.material.rotation = t * 4; });
        if (q) { q.position.set(hw.x - 0.1, hw.y + 0.9, hw.z + 0.2); q.material.rotation = sin(t * 5) * 0.1; }
        look(W.camera, [hw.x + lerp(0.7, 0.5, t / d), hw.y + 1.3, hw.z + lerp(3.4, 3.0, t / d)], [hw.x, hw.y + 0.85, hw.z]);
      }
    });
  };
}
function cwCleanCarShot() {
  const W = newWorld(); const ws = washSet(W); normalTag(W);
  const c = car(0x9aa0a6); W.scene.add(c);
  const sp = []; for (let i = 0; i < 3; i++) { const s = sprite(starTex('#ffffff'), 0.25); W.scene.add(s); sp.push(s); }
  return S(W, (t, d) => { ws.update(t); c.position.set(0, 0, lerp(-1.0, 2.0, t / d)); sp.forEach((s, i) => { s.position.set(-0.6 + i * 0.6, 1.4 + sin(t * 3 + i) * 0.1, c.position.z + 1.0); s.material.rotation = t * 2; }); look(W.camera, [lerp(2.4, 2.0, t / d), 2.0, 9.5], [0, 1.6, 0.5]); });
}
function chromeHorse() { return horse({ old: true, material: new THREE.MeshLambertMaterial({ color: 0xfff6c8, emissive: 0xffe680, emissiveIntensity: 0.9, flatShading: true }) }); }
function shades(P) { const g = new THREE.Group(); g.add(box(0.2, 0.1, 0.03, 0x111111, -0.12, 0.36, 0.32)); g.add(box(0.2, 0.1, 0.03, 0x111111, 0.12, 0.36, 0.32)); g.add(box(0.5, 0.03, 0.03, 0x111111, 0, 0.4, 0.32)); P.head.add(g); return g; }
function rays(W, x, y, z, n = 14, len = 6) {
  const g = new THREE.Group(); g.position.set(x, y, z); W.scene.add(g); const m = new THREE.MeshBasicMaterial({ color: 0xfff6a8, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.25, len), m); r.position.y = len / 2; const p = new THREE.Group(); p.rotation.z = i * PI * 2 / n; p.add(r); g.add(p); }
  g.userData.idle = t => g.rotation.z = t * 0.6; return g;
}
function cwBlindingShot() {
  const W = newWorld({ hemi: 2.6 }); const ws = washSet(W);
  const H = chromeHorse(); H.rotation.y = 0.5; W.scene.add(H);
  const r = rays(W, 0, 1.8, 1.0);
  const P = youCW(); P.g.position.set(-1.4, 0, 3.6); P.g.rotation.y = 0.6; W.scene.add(P.g); shades(P);
  return S(W, (t, d) => {
    ws.update(t); H.position.set(0, 0, lerp(-0.6, 1.0, ease(t / d))); r.position.z = H.position.z + 1.2;
    P.lArm.rotation.x = -2.2; P.lArm.rotation.z = 0.5; P.g.rotation.z = -0.1; P.mouth.scale.set(1.6, 2.5, 1);
    look(W.camera, [lerp(1.2, 0.8, t / d), 2.4, lerp(10.0, 9.0, t / d)], [0, 1.8, 1.0]);
    return { flash: t < 0.4 ? 0.9 * (1 - t / 0.4) : 0.12 + 0.08 * sin(t * 12) };
  });
}
function cwPlaneLandShot() {
  const W = newWorld(); outside(W.scene, 0x8a9099, false); W.scene.add(sunSprite());
  W.scene.add(tree(-4, -6, 1.4)); W.scene.add(tree(5, -8, 1.6));
  const H = chromeHorse(); H.rotation.y = PI / 2; W.scene.add(H); rays(W, 0, 1.6, -0.6, 12, 5);
  const pl = airplane(0.55); W.scene.add(pl);
  return S(W, (t, d) => {
    const k = ease(clamp(t / (d * 0.75))); pl.position.set(lerp(-9, -0.2, k), lerp(6, 2.18, k), 0); pl.rotation.z = lerp(-0.25, 0, k);
    H.userData.eyes.forEach(e => e.scale.y = 1 + k); H.position.y = k > 0.98 ? -0.05 : 0;
    look(W.camera, [lerp(1.0, 0.6, t / d), 2.6, lerp(11, 10, t / d)], [0, 2.4, 0]);
  });
}
function cwDriveHomeShot() {
  const W = newWorld(); outside(W.scene); normalTag(W);
  W.scene.add(box(60, 0.02, 3, 0x555a60, 0, 0.01, 0)); for (let x = -20; x < 20; x += 2) W.scene.add(box(0.9, 0.025, 0.1, 0xffffff, x, 0.015, 0));
  const h = house(0xcfcfcf); h.position.set(2, 0, -5); W.scene.add(h);
  const c = car(0x9aa0a6); c.rotation.y = PI / 2; W.scene.add(c);
  return S(W, (t, d) => { c.position.set(lerp(-3, 2.5, t / d), 0, 0.6); look(W.camera, [lerp(-0.4, 0.4, t / d), 2.4, 10.5], [lerp(-0.4, 0.6, t / d), 1.8, -0.5]); });
}
function cwFlyAwayShot() {
  const W = newWorld(); outside(W.scene, 0x8a9099, false); W.scene.add(sunSprite());
  const pl = airplane(0.8); W.scene.add(pl);
  const H = chromeHorse(); H.scale.setScalar(0.55); H.rotation.y = PI / 2; H.position.set(0.2, 0.33, 0); pl.add(H);
  const P = youCW(); P.g.position.set(0.9, 0, 4.2); P.g.rotation.y = PI * 0.85; W.scene.add(P.g);
  const sg = new THREE.Group(); sg.position.set(-1.6, 0, 3.0); W.scene.add(sg); sg.add(box(0.1, 1.0, 0.1, 0x7a4f2a, 0, 0.5, 0));
  const arrow = plane(1.6, 0.5, chunkyText('BELGIUM →', 640, 200, '#ffffff', '#111', 130), 0, 1.0, 0.06, false); sg.add(arrow); sg.add(box(1.7, 0.55, 0.06, 0x111111, 0, 1.0, 0));
  return S(W, (t, d) => {
    const k = t / d; pl.position.set(lerp(-5, 7, k), 1.2 + Math.max(0, k - 0.2) * 7, -2.5); pl.rotation.z = Math.max(0, k - 0.2) * 0.5;
    P.rArm.rotation.x = PI * 0.9; P.rArm.rotation.z = 0.3 + sin(t * 10) * 0.2;
    look(W.camera, [lerp(0, 1.0, k), 2.6, 12], [lerp(-0.5, 1.5, k), 2.6 + k, -1]);
  });
}
function postcardTex() {
  return textTexture((c, w, h) => {
    c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fc8ff'; c.fillRect(30, 30, w - 60, h * 0.62);
    c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(w * 0.5, h * 0.36, 230, 46, -0.12, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.44, h * 0.36); c.lineTo(w * 0.36, h * 0.12); c.lineTo(w * 0.52, h * 0.34); c.fill(); c.beginPath(); c.moveTo(w * 0.5, h * 0.38); c.lineTo(w * 0.43, h * 0.6); c.lineTo(w * 0.58, h * 0.38); c.fill();
    c.fillStyle = '#3b6fd6'; for (let i = 0; i < 7; i++) c.fillRect(w * 0.36 + i * 34, h * 0.33, 16, 14);
    c.fillStyle = '#d9342b'; c.font = '62px Anton'; c.textAlign = 'center'; c.fillText('GREETINGS FROM BELGIUM', w / 2, h * 0.79);
    c.fillStyle = '#333'; c.font = 'italic 46px serif'; c.fillText('this is the plane.  — B', w / 2, h * 0.92);
  }, 900, 600);
}
function cwPostcardShot(close) {
  return () => {
    const W = newWorld(); outside(W.scene);
    const P = youCW(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g);
    const card = plane(0.9, 0.6, postcardTex(), 0, 0, 0, false); W.scene.add(card);
    if (close) W.scene.add(camLabel(W, 'POSTCARD #1 OF 1', { bg: '#ffffff', size: 0.14 }));
    return S(W, (t, d) => {
      P.lArm.rotation.x = P.rArm.rotation.x = -1.3; P.lArm.rotation.z = -0.25; P.rArm.rotation.z = 0.25; P.head.rotation.x = 0.35; P.brow(0.3); P.mouth.scale.set(1, 0.6, 1);
      card.position.set(0, 1.35, 1.05); card.rotation.x = -0.6; P.head.rotation.x = close ? 0.5 : 0.2;
      if (close) look(W.camera, [0, lerp(2.6, 2.5, t / d), lerp(2.85, 2.65, t / d)], [0, 1.35, 1.05]);
      else look(W.camera, [lerp(0.6, 0.4, t / d), 2.2, lerp(5.6, 4.8, t / d)], [0, 1.75, 0.6]);
    });
  };
}
function cwFinalShot() {
  const W = newWorld({ hemi: 1.7 }); washSet(W);
  const P = youCW(); P.g.position.set(0, 0, 2.6); W.scene.add(P.g);
  const card = plane(0.5, 0.33, postcardTex(), 0.25, -0.2, 0.15, false); P.rArm.userData.end.add(card);
  const sad = wordSprite('BRIAN?', { size: 0.26, w: 560, h: 260 }); W.scene.add(sad);
  return S(W, (t, d) => {
    P.rArm.rotation.x = -0.5; P.brow(0.35); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; P.blink(t + 0.7);
    sad.position.set(0.8, 3.1, 2.6); sad.material.opacity = clamp((t - 0.4) / 0.3);
    const k = ease(t / d); look(W.camera, [lerp(0.4, 0.1, k), 2.3, lerp(6.4, 3.4, k)], [0, 2.0, 2.6]);
  });
}
videos.carwash = [
  { at: 0, build: cwNormalCarShot }, { at: 3, build: cwNoCarShot }, { at: 4, build: cwHorseRevealShot }, { at: 5, build: cwBrianShot }, { at: 6, build: cwCakeShot },
  { at: 7, build: dramaticPush(W => { washSet(W); const P = youCW(); P.g.position.set(0, 0, 1.2); P.g.rotation.y = 0.3; W.scene.add(P.g); const H = horse({ old: true }); H.position.set(1.4, 0, -0.6); H.rotation.y = -0.4; W.scene.add(H); return P; }) },
  { at: 10, build: cwRideInShot }, { at: 12, build: cwMenuShot(true) }, { at: 14, build: cwMenuShot(false) },
  { at: 16, build: cwTunnelShot('wax') }, { at: 17, build: cwTunnelShot('tires') }, { at: 18, build: cwTunnelShot('notires') },
  { at: 20, build: cwCleanCarShot }, { at: 22, build: cwBlindingShot }, { at: 24, build: cwPlaneLandShot },
  { at: 26, build: cwDriveHomeShot }, { at: 28, build: cwFlyAwayShot }, { at: 30, build: cwPostcardShot(false) }, { at: 32, build: cwPostcardShot(true) }, { at: 34, build: cwFinalShot },
];

/* =========================== BOWLING (video 9, start at the ending) =========================== */
function youBW(bigShoes = false) {
  const P = person({ shirt: 0x2ec4b6, pants: 0x2a2a3a, hair: 0x111111, skin: 0xc68642, shoe: 0xd9342b, brow: 0x111111 });
  P.torso.add(box(0.34, 0.8, 0.02, 0xff6f91, 0.18, 0.45, 0.215)); P.head.add(box(0.5, 0.18, 0.2, 0x111111, 0, 0.74, 0.22));
  if (bigShoes) for (const L of [P.lLeg, P.rLeg]) { const e = L.userData.end; e.scale.set(1.7, 1.4, 3.2); e.position.z = 0.32; e.material = mat(0x6b8e5a); }
  return P;
}
function brenda() {
  const P = person({ shirt: 0xb05be0, pants: 0x26355e, hair: 0xb5651d, bun: true, skin: 0xf0c8a0, shoe: 0x5a3a22, brow: 0x8a4a1d });
  for (const x of [-0.12, 0.12]) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 4, 8), mat(0x222222)); gl.position.set(x, 0.36, 0.31); P.head.add(gl); }
  P.head.add(box(0.08, 0.02, 0.02, 0x222222, 0, 0.37, 0.31));
  const nt = nameTag('BRENDA', 0.3, 0.2); nt.position.set(0.17, 0.62, 0.215); P.torso.add(nt);
  const dept = plane(0.4, 0.1, chunkyText('ACCOUNTING', 500, 130, '#ffd21f', '#111', 100), -0.12, 0.3, 0.216, false); P.torso.add(dept);
  return P;
}
function calculator() { const g = new THREE.Group(); g.add(box(0.22, 0.32, 0.05, 0x333333)); const sc = box(0.17, 0.07, 0.02, 0x9fd89f, 0, 0.09, 0.03); sc.material = new THREE.MeshBasicMaterial({ color: 0x9fd89f }); g.add(sc); for (let i = 0; i < 9; i++) g.add(box(0.04, 0.04, 0.02, 0xdddddd, -0.06 + (i % 3) * 0.06, 0.0 - Math.floor(i / 3) * 0.055, 0.03)); return g; }
function googly(par, x, y, z, r = 0.07) {
  const w = cyl(r, r, 0.02, 0xffffff, 12, x, y, z); w.rotation.x = PI / 2; par.add(w);
  const p = cyl(r * 0.45, r * 0.45, 0.02, 0x111111, 10, x, y, z + 0.015); p.rotation.x = PI / 2; par.add(p); p.userData.base = [x, y]; return p;
}
function gerald(o = {}) {
  const g = new THREE.Group(); const C = o.gold ? 0xffc21f : 0x3b2f8f; const r = o.r ?? 0.3;
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), o.gold ? mat(C, { emissive: 0x553300 }) : mat(C)); m.castShadow = true; g.add(m);
  for (const [x, y] of [[-0.07, 0.2], [0.07, 0.2], [0, 0.1]]) { const h = cyl(0.03 * r / 0.3, 0.03 * r / 0.3, 0.05, 0x111111, 8, x * r / 0.3, y * r / 0.3, 0.21 * r / 0.3); h.rotation.x = 1.0; g.add(h); }
  const eyes = [googly(g, -0.1 * r / 0.3, 0.0, 0.29 * r / 0.3, 0.07 * r / 0.3), googly(g, 0.1 * r / 0.3, 0.0, 0.29 * r / 0.3, 0.07 * r / 0.3)];
  if (!o.gold) { const lab = plane(0.36, 0.11, textTexture((c, w, h) => { c.fillStyle = '#fff'; c.font = '110px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GERALD', w / 2, h / 2 + 6); }, 512, 160), 0, -0.14, 0.27, true); lab.rotation.x = 0.45; g.add(lab); }
  g.userData = { eyes };
  g.userData.idle = t => eyes.forEach((p, i) => { const [x, y] = p.userData.base; p.position.x = x + sin(t * 7 + i * 2) * 0.025 * r / 0.3; p.position.y = y + Math.cos(t * 9 + i) * 0.02 * r / 0.3; });
  return g;
}
function faceBall() {
  const g = new THREE.Group(); const r = 0.36;
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat(0x2ec4b6)); m.castShadow = true; g.add(m);
  g.add(box(0.3, 0.1, 0.22, 0x111111, 0, 0.33, 0.1));
  for (const [x, y] of [[-0.08, 0.26], [0.08, 0.26], [0, 0.15]]) { const h = cyl(0.035, 0.035, 0.05, 0x111111, 8, x - 0.18, y, -0.2); h.rotation.z = 1.0; g.add(h); }
  const eyes = [box(0.07, 0.1, 0.03, 0x111111, -0.1, 0.08, 0.345), box(0.07, 0.1, 0.03, 0x111111, 0.1, 0.08, 0.345)]; g.add(...eyes);
  const brows = [box(0.12, 0.03, 0.03, 0x111111, -0.1, 0.18, 0.33), box(0.12, 0.03, 0.03, 0x111111, 0.1, 0.18, 0.33)]; g.add(...brows);
  g.add(box(0.07, 0.07, 0.06, 0x24a89c, 0, 0.0, 0.36));
  const mouth = box(0.14, 0.04, 0.03, 0x3a1a12, 0, -0.1, 0.345); g.add(mouth);
  g.userData = { eyes, brows, mouth };
  return g;
}
function pin() {
  const g = new THREE.Group(); g.add(cyl(0.07, 0.1, 0.36, 0xffffff, 10, 0, 0.18, 0)); g.add(cyl(0.05, 0.07, 0.12, 0xffffff, 10, 0, 0.42, 0));
  g.add(cyl(0.052, 0.052, 0.04, 0xd9342b, 10, 0, 0.44, 0)); g.add(blob(0.075, 0xffffff, 0, 0.53, 0, 1)); return g;
}
function pinRack(W, x, z) { const ps = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) { const p = pin(); p.position.set(x + (i - r / 2) * 0.3, 0.06, z - r * 0.26); W.scene.add(p); ps.push(p); } return ps; }
function scoreTex(mode) {
  return textTexture((c, w, h) => {
    c.fillStyle = '#0d0b26'; c.fillRect(0, 0, w, h); c.font = '56px Anton'; c.textBaseline = 'middle';
    const rows = mode === 'perfect' ? [['BRENDA', 'X X X X X X X X X X', '300', '#39ff6a'], ['YOU', 'BALL', '-', '#ff4b4b']] : [['YOU', '- - - - - - - - - - -', '0', '#ff4b4b'], ['BRENDA', '7 2 9 / 8 1 6 3', '87', '#ffd21f']];
    rows.forEach(([n, f, s, col], i) => { const y = 70 + i * 110; c.fillStyle = '#ffffff'; c.fillText(n, 30, y); c.fillStyle = col; c.fillText(f, 280, y); c.fillText(s, w - 130, y); });
  }, 1024, 260);
}
function ballReturn(W, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); W.scene.add(g);
  g.add(box(0.6, 0.55, 1.8, 0x3a3f66, 0, 0.28, 0)); g.add(box(0.06, 0.12, 1.8, 0xb8bec6, -0.2, 0.62, 0)); g.add(box(0.06, 0.12, 1.8, 0xb8bec6, 0.2, 0.62, 0));
  const hood = cyl(0.45, 0.45, 0.6, 0x5a2a8a, 12, 0, 0.6, -0.95); hood.rotation.x = PI / 2; hood.scale.set(1, 1, 1.3); g.add(hood);
  const hole = cyl(0.3, 0.3, 0.02, 0x050505, 12, 0, 0.62, -0.64); hole.rotation.x = PI / 2; hole.material = new THREE.MeshBasicMaterial({ color: 0x050505 }); g.add(hole);
  return g;
}
function alleySet(W, o = {}) {
  W.scene.add(box(20, 0.2, 44, 0x3a2a5a, 0, -0.1, -10));
  for (let i = 0; i < 40; i++) { const s = box(0.3, 0.01, 0.3, [0xff6f91, 0x2ec4b6, 0xffd21f][i % 3], ((i * 37) % 19) - 9.5, 0.002, ((i * 53) % 12) + 1); W.scene.add(s); }
  W.scene.add(box(9, 0.05, 3, 0xe8c08a, 0, 0.025, 1.6));
  for (const x of [-2.6, 0, 2.6]) {
    W.scene.add(box(1.6, 0.06, 16, 0xe8c08a, x, 0.03, -8)); for (const s of [-1, 1]) { W.scene.add(box(0.26, 0.02, 16, 0x6a6f7a, x + s * 0.93, 0.01, -8)); W.scene.add(box(0.06, 0.3, 16, 0x2a2a3a, x + s * 1.3, 0.15, -8)); }
    for (let i = -2; i <= 2; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 3), mat(0x7a4f2a)); a.rotation.x = -PI / 2; a.position.set(x + i * 0.25, 0.065, -3.5 + Math.abs(i) * 0.3); W.scene.add(a); }
    if (!o.noPins) pinRack(W, x, -15.3);
  }
  W.scene.add(box(8, 1.2, 1, 0x15132a, 0, 1.6, -14.6)); const neon = box(8, 0.08, 0.05, 0xff3bd0, 0, 1.0, -14.08); neon.material = new THREE.MeshBasicMaterial({ color: 0xff3bd0 }); W.scene.add(neon);
  W.scene.add(box(20, 8, 0.2, 0x1a1430, 0, 4, -16.8));
  for (const [y, c] of [[2.6, 0x2ec4b6], [3.0, 0xffd21f]]) { const n = box(20, 0.1, 0.05, c, 0, y, -16.6); n.material = new THREE.MeshBasicMaterial({ color: c }); W.scene.add(n); }
  const sb = plane(3.2, 0.82, scoreTex(o.score ?? 'zeros'), 0, 3.6, -3.5, false); W.scene.add(sb); W.scene.add(box(3.3, 0.9, 0.1, 0x111111, 0, 3.6, -3.56));
  const shoe = plane(1.4, 0.5, chunkyText('SHOE RENTAL', 600, 200, '#ff3bd0', '#fff', 110), -3.6, 2.6, -1.0, false); shoe.rotation.y = 0.6; W.scene.add(shoe);
  const tbl = new THREE.Group(); tbl.position.set(-3.0, 0, 3.0); W.scene.add(tbl); tbl.add(box(1, 0.06, 0.8, 0xdddddd, 0, 0.9, 0)); tbl.add(box(0.08, 0.9, 0.08, 0x555555, 0, 0.45, 0)); tbl.add(box(0.4, 0.08, 0.3, 0xffd21f, 0.1, 0.97, 0));
  return { sb };
}
const alleyWorld = (o = {}) => { const W = newWorld({ sky: 0x2a1f4a, fogNear: 25, fogFar: 60, hemi: 2.4 }); const A = alleySet(W, o); return { W, A }; };

function bwBallShot(mode) { // 'open' | 'rewind' | 'back' | 'final'
  return () => {
    const { W } = alleyWorld(); ballReturn(W, 0, 0);
    const F = faceBall(); F.position.set(0, 0.98, 0.45); F.rotation.y = 0.5; W.scene.add(F);
    const G = gerald(); G.position.set(0, 0.92, -0.25); G.rotation.y = 0.6; W.scene.add(G);
    return S(W, (t, d) => {
      const k = ease(t / d); const u = F.userData;
      if (mode === 'final') { u.brows[0].rotation.z = 0.3; u.brows[1].rotation.z = -0.3; u.mouth.scale.set(0.8, 1, 1); u.mouth.rotation.z = 0.25; u.eyes.forEach(e => e.scale.y = 0.6); }
      else { u.mouth.scale.set(1.3, 2.2 + sin(t * 3), 1); u.brows[0].rotation.z = -0.2; u.brows[1].rotation.z = 0.2; }
      if (mode === 'rewind') { look(W.camera, [lerp(2.2, 0.6, k), lerp(1.8, 1.3, k), lerp(2.6, 2.2, k)], [0, 0.95, 0.2]); return { rewind: true, tint: 'rgba(40,60,120,0.2)' }; }
      if (mode === 'final') look(W.camera, [lerp(0.9, 0.55, k), 1.25, lerp(2.4, 1.5, k)], [0, 1.0, 0.25]);
      else look(W.camera, [lerp(1.3, 1.0, k), lerp(1.35, 1.25, k), lerp(3.6, 3.0, k)], [0, 0.85, 0.2]);
    });
  };
}
function bwDuoShot() {
  const { W } = alleyWorld();
  const P = youBW(); P.g.position.set(-0.6, 0, 1.6); P.g.rotation.y = 0.25; W.scene.add(P.g);
  const B = brenda(); B.g.position.set(0.6, 0, 1.6); B.g.rotation.y = -0.25; W.scene.add(B.g);
  const c = calculator(); c.position.set(0, -0.12, 0.12); c.rotation.x = -0.8; B.lArm.userData.end.add(c);
  return S(W, (t, d) => {
    P.rArm.rotation.x = -0.3; P.rArm.rotation.z = -0.9 + sin(t * 6) * 0.15; P.mouth.scale.set(1.6, 1.3, 1);
    B.lArm.rotation.x = -1.2; B.mouth.scale.set(0.9, 0.6, 1); B.blink(t + 0.4);
    look(W.camera, [lerp(0.3, 0.1, t / d), 2.2, lerp(7.6, 6.8, t / d)], [0, 1.65, 1.6]);
  });
}
function bwBrendaShot() {
  const { W } = alleyWorld();
  const B = brenda(); B.g.position.set(0, 0, 1.6); W.scene.add(B.g);
  const c = calculator(); c.position.set(0, -0.12, 0.12); c.rotation.x = -0.8; B.lArm.userData.end.add(c);
  const nums = []; for (const s of ['$', '%', '87', '÷']) { const n = wordSprite(s, { bg: null, fg: '#39ff6a', size: 0.3, w: 300, h: 260, font: 200 }); W.scene.add(n); nums.push(n); }
  return S(W, (t, d) => {
    B.lArm.rotation.x = -1.3; B.lArm.rotation.z = -0.2; B.rArm.rotation.x = -1.2 + Math.abs(sin(t * 14)) * 0.15; B.rArm.rotation.z = 0.45; B.head.rotation.x = 0.15; B.mouth.scale.set(0.8, 0.6, 1);
    nums.forEach((n, i) => { const ph = (t * 0.5 + i / 4) % 1; n.position.set(-0.6 + i * 0.4, 2.0 + ph * 1.2, 2.0); n.material.opacity = 1 - ph; });
    look(W.camera, [lerp(0.4, 0.3, t / d), 2.2, lerp(4.6, 4.0, t / d)], [0, 1.95, 1.6]);
  });
}
function bwShoesShot(walk) {
  return () => {
    const { W } = alleyWorld(); const P = youBW(true); P.g.position.set(0, 0, 1.4); W.scene.add(P.g);
    const lab = walk ? camLabel(W, "ACTUAL SIZE: 9", { bg: '#ffd21f' }) : wordSprite('14', { bg: '#ff3bd0', fg: '#fff', size: 0.35, w: 400, h: 260 });
    if (!walk) { lab.position.set(0.35, 1.45, 1.9); W.scene.add(lab); }
    return S(W, (t, d) => {
      if (walk) { walkCycle(P, t, 6, 0.35); P.g.position.z = lerp(0.6, 1.8, t / d); P.g.rotation.z = sin(t * 6) * 0.12; P.mouth.scale.set(1.3, 2, 1); P.brow(0.25); look(W.camera, [0.4, 1.8, lerp(7.2, 6.8, t / d)], [0, 1.3, 1.2]); }
      else { P.lLeg.rotation.x = 0; lab.material.rotation = sin(t * 6) * 0.08; look(W.camera, [lerp(1.1, 0.9, t / d), 1.3, lerp(5.6, 5.2, t / d)], [0, 0.7, 1.6]); }
    });
  };
}
function bwGutterShot() {
  const { W } = alleyWorld(); camLabel(W, 'GUTTER BALL #11', { bg: '#ff4b4b', fg: '#fff' });
  const P = youBW(); P.g.position.set(-0.2, 0, 1.2); P.g.rotation.y = PI; W.scene.add(P.g);
  const G = gerald(); W.scene.add(G);
  return S(W, (t, d) => {
    P.rArm.rotation.x = -2.2; P.lArm.rotation.x = 0.6; P.lLeg.rotation.x = 0.5; P.rLeg.rotation.x = -0.3; P.head.rotation.x = 0.2;
    const f = (t * 0.7) % 1; G.position.set(lerp(0.2, 0.93, Math.min(1, f * 4)), 0.3 - Math.min(1, f * 4) * 0.12, lerp(0.4, -14, f)); G.rotation.x = -t * 12;
    look(W.camera, [0.9, 2.3, 4.6], [0, 0.9, -5]);
  });
}
function bwGeraldShot(mode) {
  return () => {
    const { W } = alleyWorld(); ballReturn(W, 0, 0);
    const G = gerald(); G.position.set(0, 0.92, 0.3); G.rotation.y = 0.25; W.scene.add(G);
    let lab = null; if (mode === 'written') { lab = wordSprite('in permanent marker', { bg: '#fff', size: 0.12, w: 1000, h: 220, font: 120 }); lab.position.set(0.03, 1.3, 0.5); W.scene.add(lab); }
    return S(W, (t, d) => {
      G.rotation.x = mode === 'written' ? 0.15 : sin(t) * 0.05;
      if (mode === 'written') look(W.camera, [lerp(0.35, 0.25, t / d), 1.15, lerp(1.75, 1.55, t / d)], [0.03, 0.95, 0.3]);
      else look(W.camera, [lerp(0.5, 0.3, t / d), 1.25, lerp(2.0, 1.6, t / d)], [0, 1.0, 0.3]);
    });
  };
}
function slidingYou(W) {
  const P = youBW(); const wrap = new THREE.Group(); W.scene.add(wrap); wrap.add(P.g); P.g.rotation.x = -PI / 2; P.g.position.y = 0.26;
  P.lArm.rotation.x = P.rArm.rotation.x = PI; P.lArm.rotation.z = -0.2; P.rArm.rotation.z = 0.2; return { P, wrap };
}
function bwSlideShot() {
  const { W } = alleyWorld(); const { P, wrap } = slidingYou(W);
  const sp = []; for (let i = 0; i < 6; i++) { const s = box(0.06, 0.06, 0.06, 0xffffff); s.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); W.scene.add(s); sp.push(s); }
  return S(W, (t, d) => {
    const z = lerp(0.6, -9, t / d); wrap.position.z = z; P.mouth.scale.set(1.8, 4 + sin(t * 20), 1); P.brow(-0.3);
    P.lLeg.rotation.x = sin(t * 12) * 0.3; P.rLeg.rotation.x = -sin(t * 12) * 0.3;
    sp.forEach((s, i) => s.position.set(sin(i * 3) * 0.3, 0.1, z + 0.4 + ((t * 4 + i / 6) % 1) * 1.5));
    look(W.camera, [1.6, 2.7, z - 2.6], [0, 0.3, z - 1.7]);
  });
}
function bwWatchShot() {
  const { W } = alleyWorld(); ballReturn(W, 0.9, 1.6);
  const G = gerald(); G.position.set(0.9, 0.92, 2.0); G.rotation.y = -0.3; W.scene.add(G);
  const { P, wrap } = slidingYou(W);
  return S(W, (t, d) => {
    wrap.position.z = lerp(-4, -12, t / d); G.userData.eyes.forEach(e => e.scale.setScalar(1.2));
    look(W.camera, [1.9, 1.45, 4.8], [0.2, 0.75, -2]);
  });
}
function bwStrikeShot() {
  const W = newWorld({ sky: 0x2a1f4a, fogNear: 25, fogFar: 60, hemi: 2.4 }); alleySet(W, { noPins: true });
  const ps = pinRack(W, 0, -15.3); pinRack(W, -2.6, -15.3); pinRack(W, 2.6, -15.3);
  const r = rng(3); ps.forEach(p => p.userData.v = [(r() - 0.5) * 6, 3 + r() * 4, -r() * 3, (r() - 0.5) * 20]);
  const { P, wrap } = slidingYou(W);
  const st = wordSprite('STRIKE!', { bg: '#ffd21f', size: 0.7, w: 800, h: 260 }); st.position.set(0, 1.55, -14.0); W.scene.add(st);
  return S(W, (t, d) => {
    const hit = 0.35; wrap.position.z = lerp(-12.5, -15.6, clamp(t / hit)); P.mouth.scale.set(1.8, 4, 1);
    ps.forEach((p, i) => { const tt = Math.max(0, t - hit); const [vx, vy, vz, sp] = p.userData.v; p.position.set(p.userData.x0 ??= p.position.x, 0, 0); p.position.set(p.userData.x0 + vx * tt, 0.06 + Math.max(0, vy * tt - 4.9 * tt * tt), (p.userData.z0 ??= -15.3 - Math.floor(i / 2) * 0.1) + vz * tt); p.rotation.set(sp * tt, 0, sp * tt * 0.7); });
    const k = clamp((t - hit) / 0.15); st.scale.set(0.32 * 800 / 260 * lerp(3, 1, k), 0.32 * lerp(3, 1, k), 1); st.visible = t > hit; st.material.rotation = -0.1;
    look(W.camera, [0.3, 1.5, -10.6], [0, 0.7, -15]);
    return { flash: t > hit && t < hit + 0.2 ? 0.7 * (1 - (t - hit) / 0.2) : 0 };
  });
}
function bwMachineShot() {
  const W = newWorld({ sky: 0x2a1f4a, fogNear: 25, fogFar: 60, hemi: 1.8 }); alleySet(W, { noPins: true });
  const eyes = []; for (const x of [-0.6, 0.6]) { const e = box(0.4, 0.18, 0.05, 0xff2020, x, 1.75, -14.07); e.material = new THREE.MeshBasicMaterial({ color: 0xff2020 }); W.scene.add(e); eyes.push(e); }
  const bar = box(2.0, 0.14, 0.14, 0x9aa0a6, 0, 1.0, -14.4); W.scene.add(bar);
  const { P, wrap } = slidingYou(W); wrap.position.z = -13.0;
  const msg = wordSprite('BALL DETECTED', { bg: '#ff2020', fg: '#fff', size: 0.3, w: 1000, h: 260 }); msg.position.set(0, 2.55, -14); W.scene.add(msg);
  return S(W, (t, d) => {
    eyes.forEach(e => e.scale.y = 1 + 0.4 * sin(t * 10)); bar.position.y = lerp(1.2, 0.45, ease(clamp(t / (d * 0.7)))); bar.position.z = lerp(-14.4, -13.2, ease(clamp((t - d * 0.5) / (d * 0.5))));
    P.mouth.scale.set(1.2, 3, 1); P.head.rotation.x = 0.4; P.brow(0.3);
    look(W.camera, [lerp(0.8, 0.6, t / d), 1.9, lerp(-9.8, -10.4, t / d)], [0, 1.2, -13.8]);
  });
}
function bwSpitShot() {
  const { W } = alleyWorld(); ballReturn(W, 0, 0);
  const F = faceBall(); W.scene.add(F); const G = gerald(); G.position.set(0, 0.92, 0.6); G.rotation.y = 0.7; W.scene.add(G);
  const pop = wordSprite('PTOO!', { bg: '#fff', size: 0.3, w: 640, h: 260 }); pop.position.set(0.3, 1.9, -0.9); W.scene.add(pop);
  return S(W, (t, d) => {
    const k = clamp((t - 0.25) / 1.1); const arc = sin(k * PI) * 1.4;
    F.position.set(0, (t < 0.25 ? 0.6 : 0.98 + arc), lerp(-0.9, -0.1, k)); F.rotation.x = k * PI * 4; F.visible = t > 0.2;
    F.userData.mouth.scale.set(1.5, 3, 1); pop.visible = t > 0.25 && t < 1.0;
    look(W.camera, [2.4, 1.9, 2.0], [0, 1.4, -0.3]);
  });
}
function bwPickUpShot() {
  const { W } = alleyWorld();
  const B = brenda(); B.g.position.set(0, 0, 1.5); W.scene.add(B.g);
  const F = faceBall(); F.position.set(0, 1.5, 2.0); W.scene.add(F);
  return S(W, (t, d) => {
    const k = ease(clamp(t / 0.6)); F.position.y = lerp(0.4, 1.45, k);
    B.lArm.rotation.x = B.rArm.rotation.x = lerp(-0.6, -1.2, k); B.lArm.rotation.z = -0.3; B.rArm.rotation.z = 0.3; B.mouth.scale.set(1.2, 1, 1); B.head.rotation.x = 0.2;
    F.userData.mouth.scale.set(1.4, 3, 1); F.userData.brows[0].rotation.z = 0.3; F.userData.brows[1].rotation.z = -0.3;
    look(W.camera, [lerp(0.4, 0.3, t / d), 2.1, lerp(5.0, 4.5, t / d)], [0, 1.75, 1.6]);
  });
}
function bigScoreTex() {
  return textTexture((c, w, h) => {
    c.fillStyle = '#0d0b26'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '90px Anton'; c.fillText('BRENDA', w / 2, 130);
    c.fillStyle = '#39ff6a'; c.font = '300px Anton'; c.fillText('300', w / 2, 440); c.fillStyle = '#ffd21f'; c.font = '80px Anton'; c.fillText('PERFECT GAME', w / 2, 560);
  }, 640, 620);
}
function bwPerfectShot() {
  const { W } = alleyWorld({ score: 'perfect' });
  const scr = plane(1.6, 1.55, bigScoreTex(), 0, 2.6, 0.5, false); W.scene.add(scr); W.scene.add(box(1.75, 1.7, 0.1, 0x111111, 0, 2.6, 0.43));
  const cf = confetti(W, 80, 2, 4.5);
  return S(W, (t, d) => { cf(t); scr.scale.setScalar(1 + 0.03 * sin(t * 12)); look(W.camera, [0, 2.4, lerp(4.4, 4.0, t / d)], [0, 2.25, 0.5]); });
}
function trophy(s = 1) {
  const g = new THREE.Group(); const gold = mat(0xffc21f, { emissive: 0x553300 });
  g.add(box(0.5, 0.18, 0.5, 0x5a3a22, 0, 0.09, 0)); const st = cyl(0.05, 0.08, 0.35, 0xffc21f, 8, 0, 0.35, 0); st.material = gold; g.add(st);
  const cup = cyl(0.25, 0.12, 0.35, 0xffc21f, 10, 0, 0.7, 0); cup.material = gold; g.add(cup);
  const G = gerald({ gold: true, r: 0.17 }); G.position.y = 1.03; g.add(G);
  const pl = plane(0.36, 0.12, chunkyText('GERALD', 400, 130, '#ffc21f', '#111', 100), 0, 0.09, 0.26, false); g.add(pl);
  g.scale.setScalar(s); g.userData.G = G; return g;
}
function bwTrophyShot() {
  const { W } = alleyWorld({ score: 'perfect' }); const cf = confetti(W, 80, 2.5, 5);
  const B = brenda(); B.g.position.set(0, 0, 1.5); W.scene.add(B.g);
  const T = trophy(0.8); T.position.set(0, 0.1, 0); T.rotation.x = PI; B.rArm.userData.end.add(T);
  const F = faceBall(); F.scale.setScalar(0.8); F.position.set(0, -0.3, 0.15); B.lArm.userData.end.add(F);
  return S(W, (t, d) => {
    cf(t); B.rArm.rotation.x = PI * 0.95 + sin(t * 8) * 0.08; B.rArm.rotation.z = 0.2; B.lArm.rotation.x = -0.5; B.mouth.scale.set(1.8, 3, 1); B.g.position.y = Math.abs(sin(t * 6)) * 0.1;
    look(W.camera, [lerp(0.4, 0.2, t / d), 2.6, lerp(7.4, 6.8, t / d)], [0, 2.35, 1.5]);
  });
}
function bwGoldShot() {
  const { W } = alleyWorld({ score: 'perfect' }); const cf = confetti(W, 60, 1.5, 3.5);
  const tb = box(1.4, 0.9, 0.8, 0x5a2a8a, 0, 0.45, 0.5); W.scene.add(tb);
  const T = trophy(1); T.position.set(0, 0.9, 0.5); W.scene.add(T);
  const sp = []; for (let i = 0; i < 4; i++) { const s = sprite(starTex(), 0.15); W.scene.add(s); sp.push(s); }
  return S(W, (t, d) => { cf(t); T.rotation.y = sin(t * 1.5) * 0.3; sp.forEach((s, i) => { const a = t * 2 + i * PI / 2; s.position.set(Math.cos(a) * 0.4, 2.0 + sin(a * 2) * 0.1, 0.5 + sin(a) * 0.4); s.material.rotation = t * 3; }); look(W.camera, [lerp(0.3, 0.2, t / d), 2.2, lerp(2.6, 2.1, t / d)], [0, 1.65, 0.5]); });
}
videos.bowling = [
  { at: 0, build: bwBallShot('open') }, { at: 2, build: bwBallShot('rewind') }, { at: 3, build: bwDuoShot }, { at: 5, build: bwBrendaShot },
  { at: 6, build: bwShoesShot(false) }, { at: 8, build: bwShoesShot(true) }, { at: 9, build: bwGutterShot }, { at: 12, build: bwGeraldShot('name') }, { at: 14, build: bwGeraldShot('written') },
  { at: 15, build: dramaticPush(W => { alleySet(W); const P = youBW(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 18, build: bwSlideShot }, { at: 20, build: bwWatchShot }, { at: 22, build: bwStrikeShot }, { at: 23, build: bwMachineShot }, { at: 26, build: bwSpitShot },
  { at: 28, build: bwPickUpShot }, { at: 29, build: bwPerfectShot }, { at: 32, build: bwTrophyShot }, { at: 33, build: bwGoldShot },
  { at: 35, build: bwBallShot('back') }, { at: 38, build: bwBallShot('final') },
];

/* =========================== TOMATO (video 10, time skips) =========================== */
function gardener() {
  const P = person({ shirt: 0xd9342b, pants: 0x3b6fd6, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: 0x5a3a22, brow: 0xb8942a });
  P.torso.add(box(0.5, 0.45, 0.02, 0x3b6fd6, 0, 0.52, 0.215)); for (const x of [-0.2, 0.2]) P.torso.add(box(0.08, 0.4, 0.02, 0x3b6fd6, x, 0.68, 0.216));
  P.head.add(box(1.0, 0.04, 1.0, 0xe8c872, 0, 0.64, 0)); P.head.add(box(0.6, 0.24, 0.6, 0xe8c872, 0, 0.76, 0)); P.head.add(box(0.62, 0.06, 0.62, 0xd9342b, 0, 0.68, 0));
  return P;
}
function tomatoBall(r = 0.15) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(0xe8322b)); m.castShadow = true; m.scale.y = 0.85; g.add(m); for (let i = 0; i < 5; i++) { const l = box(r * 0.7, r * 0.08, r * 0.2, 0x2e8b3e, 0, r * 0.85, 0); const p = new THREE.Group(); p.rotation.y = i * PI * 0.4; l.position.x = r * 0.3; p.add(l); g.add(p); } g.add(box(r * 0.1, r * 0.4, r * 0.1, 0x2e8b3e, 0, r, 0)); return g; }
function tinySusan(sign = true) {
  const g = new THREE.Group(); g.add(blob(0.12, 0x5a3a22, 0, 0, 0)); g.add(cyl(0.015, 0.025, 0.3, 0x3f9e3f, 6, 0, 0.15, 0));
  for (const s of [-1, 1]) { const l = box(0.14, 0.02, 0.07, 0x4caf50, s * 0.07, 0.24, 0); l.rotation.z = s * 0.4; g.add(l); }
  if (sign) { g.add(box(0.02, 0.45, 0.02, 0xc49a62, 0.25, 0.2, 0)); g.add(plane(0.3, 0.14, chunkyText('SUSAN', 400, 180, '#fff7e0', '#d9342b', 130), 0.25, 0.42, 0.015, false)); }
  return g;
}
function bigSusan() {
  const g = new THREE.Group(); g.add(cyl(0.18, 0.3, 2.6, 0x3f9e3f, 8, 0, 1.3, 0));
  for (let i = 0; i < 6; i++) { const p = new THREE.Group(); p.position.y = 0.6 + i * 0.35; p.rotation.y = i * 2.1; g.add(p); const l = box(1.2, 0.06, 0.4, 0x4caf50, 0.6, 0, 0); l.rotation.z = 0.3; p.add(l); }
  const T = tomatoBall(1.45); T.position.set(0, 3.6, 0.2); g.add(T);
  const rib = rosette('1ST', 0x3b6fd6, 0.5); rib.position.set(0, 3.4, 1.62); g.add(rib);
  return g;
}
function rosette(text, color, s = 0.3) {
  const g = new THREE.Group(); const d = cyl(0.5, 0.5, 0.06, color, 14, 0, 0, 0); d.rotation.x = PI / 2; g.add(d);
  for (const x of [-0.18, 0.18]) { const t = box(0.22, 0.7, 0.03, color, x, -0.6, -0.02); t.rotation.z = x * 1.2; g.add(t); }
  g.add(plane(0.7, 0.45, chunkyText(text, 300, 200, color === 0x3b6fd6 ? '#3b6fd6' : '#d9342b', '#fff', 150), 0, 0, 0.04, false));
  g.scale.setScalar(s); return g;
}
function bee(tag = true) {
  const g = new THREE.Group(); g.add(box(0.14, 0.12, 0.2, 0xffd21f)); for (const z of [-0.04, 0.04]) g.add(box(0.145, 0.125, 0.03, 0x111111, 0, 0, z));
  g.add(box(0.03, 0.03, 0.02, 0x111111, -0.035, 0.02, 0.1)); g.add(box(0.03, 0.03, 0.02, 0x111111, 0.035, 0.02, 0.1));
  const wm = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
  const w1 = box(0.12, 0.01, 0.08, 0, -0.08, 0.08, 0, wm), w2 = box(0.12, 0.01, 0.08, 0, 0.08, 0.08, 0, wm); g.add(w1, w2);
  if (tag) { const n = plane(0.14, 0.06, chunkyText('LINDA', 300, 130, '#ffffff', '#111', 100), 0, -0.07, 0.105, false); g.add(n); }
  g.userData.idle = t => { w1.rotation.z = sin(t * 60) * 0.6; w2.rotation.z = -w1.rotation.z; };
  return g;
}
function gardenSet(W, o = {}) {
  outside(W.scene, o.autumn ? 0x9cbf4a : 0x5cc85c);
  W.scene.add(box(3.4, 0.25, 1.9, 0x6b4a2e, 0, 0.12, 0.5)); for (const s of [-1, 1]) W.scene.add(box(3.5, 0.3, 0.1, 0xc49a62, 0, 0.15, 0.5 + s * 0.97));
  const shed = new THREE.Group(); shed.position.set(-4.2, 0, -5); W.scene.add(shed); shed.add(box(2.4, 2.2, 2, 0x8e6bbf, 0, 1.1, 0)); shed.add(box(2.6, 0.2, 2.2, 0x5a3a22, 0, 2.3, 0)); shed.add(box(0.8, 1.5, 0.05, 0x5a3a22, 0, 0.75, 1.01));
  W.scene.add(tree(4.5, -6, 1.5));
  if (o.autumn) { const r = rng(5); for (let i = 0; i < 30; i++) { const l = box(0.12, 0.01, 0.08, [0xf28c28, 0xd9342b, 0xffd21f][i % 3], (r() - 0.5) * 8, 0.01, (r() - 0.5) * 6); l.rotation.y = r() * 3; W.scene.add(l); } }
}
function plantedYou(W, x = -0.45) {
  const P = gardener(); P.g.position.set(x, -0.75, 0.5); W.scene.add(P.g);
  W.scene.add(blob(0.55, 0x5a3a22, x, 0.2, 0.5)).children; const sh = new THREE.Group(); sh.position.set(x - 0.8, 0.25, 0.3); sh.rotation.z = 0.25; W.scene.add(sh);
  sh.add(box(0.05, 1.0, 0.05, 0x7a4f2a, 0, 0.5, 0)); sh.add(box(0.28, 0.35, 0.04, 0x9aa0a6, 0, -0.05, 0)); sh.add(box(0.25, 0.06, 0.06, 0x7a4f2a, 0, 1.0, 0));
  return P;
}
function tmLabel(W, text) { return camLabel(W, text, { bg: '#ffffff', fg: '#d9342b' }); }
function tmOpenShot() {
  const W = newWorld(); gardenSet(W);
  const S1 = tinySusan(); S1.position.set(0.45, 0.25, 0.6); W.scene.add(S1);
  const P = gardener(); P.g.position.set(-0.5, 0, -0.7); P.g.rotation.y = 0.3; W.scene.add(P.g);
  const rl = box(0.04, 1.0, 0.04, 0xffd21f, 0.75, 0.75, 0.6); W.scene.add(rl); for (let y = 0.3; y < 1.25; y += 0.1) W.scene.add(box(0.08, 0.01, 0.045, 0x111111, 0.75, y, 0.6));
  return S(W, (t, d) => {
    P.head.rotation.x = 0.45; P.lArm.rotation.z = -0.15; P.rArm.rotation.x = -0.3; P.brow(0.3); P.mouth.scale.set(1, 0.6, 1); P.mouth.rotation.z = 0.15;
    look(W.camera, [lerp(0.6, 0.4, t / d), 2.2, lerp(5.6, 5.0, t / d)], [0.1, 1.25, 0.2]);
  });
}
function tmSusanShot(mode) { // 'name' | 'nothing'
  return () => {
    const W = newWorld(); gardenSet(W);
    const S1 = tinySusan(); S1.position.set(0, 0.25, 0.6); W.scene.add(S1);
    let dots = null; if (mode === 'nothing') { dots = wordSprite('...', { size: 0.12, w: 400, h: 260 }); dots.position.set(0, 0.75, 0.6); W.scene.add(dots); }
    const hs = []; if (mode === 'name') for (let i = 0; i < 3; i++) { const h = wordSprite('♥', { bg: null, fg: '#ff3b6b', size: 0.12, w: 260, h: 260, font: 220 }); W.scene.add(h); hs.push(h); }
    return S(W, (t, d) => {
      S1.rotation.z = sin(t * 2) * 0.05; if (dots) dots.material.opacity = 0.5 + 0.5 * sin(t * 4);
      hs.forEach((h, i) => { const ph = (t * 0.6 + i / 3) % 1; h.position.set(-0.15 + i * 0.15, 0.6 + ph * 0.4, 0.7); h.material.opacity = 1 - ph; });
      look(W.camera, [lerp(0.25, 0.15, t / d), 0.85, lerp(2.6, 2.3, t / d)], [0.13, 0.5, 0.6]);
    });
  };
}
function tmWaterShot() {
  const W = newWorld(); gardenSet(W);
  const S1 = tinySusan(); S1.position.set(0.35, 0.25, 0.7); W.scene.add(S1);
  const P = gardener(); P.g.position.set(-0.6, 0, -0.3); P.g.rotation.y = 0.6; W.scene.add(P.g);
  const can = new THREE.Group(); can.add(cyl(0.15, 0.17, 0.3, 0x2ec4b6, 10, 0, 0, 0)); const sp = box(0.05, 0.05, 0.4, 0x2ec4b6, 0, 0.05, 0.25); sp.rotation.x = -0.6; can.add(sp); can.position.set(0, -0.2, 0.25); can.rotation.x = 0.7; P.rArm.userData.end.add(can);
  const drops = []; for (let i = 0; i < 14; i++) { const dr = box(0.03, 0.08, 0.03, 0x7fc8ff); dr.material = new THREE.MeshBasicMaterial({ color: 0x7fc8ff }); W.scene.add(dr); drops.push(dr); }
  return S(W, (t, d) => {
    P.rArm.rotation.x = -1.3; P.rArm.rotation.z = 0.1; P.head.rotation.x = 0.35; P.mouth.scale.set(1.3, 1, 1);
    drops.forEach((dr, i) => { const f = (t * 1.6 + i / 14) % 1; dr.position.set(0.35 + sin(i * 2) * 0.06, lerp(1.25, 0.35, f), 0.7 + Math.cos(i * 3) * 0.06); });
    look(W.camera, [lerp(0.9, 0.7, t / d), 1.9, lerp(4.6, 4.0, t / d)], [0.0, 1.2, 0.3]);
  });
}
function tmJazzShot() {
  const W = newWorld(); gardenSet(W);
  const S1 = tinySusan(); S1.position.set(0.5, 0.25, 0.7); W.scene.add(S1);
  const R = new THREE.Group(); R.position.set(0.05, 0.25, 0.9); W.scene.add(R); R.add(box(0.5, 0.3, 0.2, 0xc0603a, 0, 0.15, 0)); for (const x of [-0.13, 0.13]) { const sp = cyl(0.08, 0.08, 0.02, 0x333333, 10, x, 0.15, 0.1); sp.rotation.x = PI / 2; R.add(sp); } R.add(box(0.02, 0.35, 0.02, 0xaaaaaa, 0.2, 0.45, 0));
  const P = gardener(); P.g.position.set(-0.7, 0, -0.4); P.g.rotation.y = 0.4; W.scene.add(P.g); shades(P);
  const notes = []; for (let i = 0; i < 5; i++) { const n = wordSprite(i % 2 ? '♪' : '♫', { bg: null, fg: '#3b2f8f', size: 0.22, w: 260, h: 260, font: 220 }); W.scene.add(n); notes.push(n); }
  return S(W, (t, d) => {
    P.g.rotation.z = sin(t * 5) * 0.08; P.rArm.rotation.x = -1.6; P.rArm.rotation.z = 0.4 + sin(t * 10) * 0.15; P.lArm.rotation.x = -1.4; P.lArm.rotation.z = -0.3; P.mouth.scale.set(1.2, 0.8, 1); P.head.rotation.z = sin(t * 5) * 0.1;
    R.scale.setScalar(1 + 0.05 * Math.abs(sin(t * 10)));
    notes.forEach((n, i) => { const ph = (t * 0.5 + i / 5) % 1; n.position.set(0.05 + sin(ph * 6 + i) * 0.3, 0.6 + ph * 1.6, 0.9); n.material.opacity = 1 - ph; });
    look(W.camera, [lerp(0.8, 0.6, t / d), 1.9, lerp(4.8, 4.3, t / d)], [-0.05, 1.2, 0.4]);
  });
}
function tmPlantedShot(mode) { // 'plant' | 'day1' | 'day9'
  return () => {
    const W = newWorld(); gardenSet(W);
    const S1 = tinySusan(); S1.position.set(0.5, 0.25, 0.6); W.scene.add(S1);
    const P = plantedYou(W);
    if (mode === 'day1') tmLabel(W, 'DAY 1'); if (mode === 'day9') tmLabel(W, 'DAY 9');
    let B = null; if (mode === 'day9') { B = bee(false); W.scene.add(B); }
    return S(W, (t, d) => {
      if (mode === 'plant') { P.lArm.rotation.x = P.rArm.rotation.x = PI * 0.85; P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5; P.mouth.scale.set(1.8, 2.5, 1); look(W.camera, [lerp(0.4, 0.2, t / d), 1.8, lerp(5.0, 4.5, t / d)], [-0.15, 1.1, 0.5]); }
      else { P.lArm.rotation.x = P.rArm.rotation.x = 0; P.mouth.scale.set(1, 0.5, 1); P.noBlink = true; P.eyes.forEach(e => e.scale.y = 1); look(W.camera, [lerp(0.1, -0.1, t / d), 1.6, lerp(4.0, 3.6, t / d)], [-0.25, 1.15, 0.5]); }
      if (B) { const hp = new THREE.Vector3(); P.head.getWorldPosition(hp); B.position.set(hp.x + Math.cos(t * 4) * 0.6, hp.y + 0.35 + sin(t * 7) * 0.15, hp.z + sin(t * 4) * 0.6); B.rotation.y = -t * 4; P.head.rotation.y = Math.cos(t * 4) * 0.3; }
    });
  };
}
function tmEarShot() {
  const W = newWorld(); gardenSet(W);
  const P = plantedYou(W, 0);
  const ear = new THREE.Group(); ear.position.set(0.35, 0.3, 0); P.head.add(ear);
  const door = box(0.01, 0.1, 0.06, 0x7a4f2a, 0.0, -0.02, 0.0); ear.add(door); ear.add(box(0.012, 0.012, 0.012, 0xffd21f, 0.006, -0.02, 0.02));
  const mt = box(0.06, 0.005, 0.08, 0xd9342b, 0.03, -0.07, 0); ear.add(mt);
  const B = bee(true); B.scale.setScalar(0.9); W.scene.add(B);
  return S(W, (t, d) => {
    P.updateMatrixWorld?.(); P.g.updateMatrixWorld(true); const ew = new THREE.Vector3(); ear.getWorldPosition(ew);
    B.position.set(ew.x + 0.22, ew.y + 0.06 + sin(t * 6) * 0.03, ew.z + 0.12); B.rotation.y = -1.2 + sin(t * 3) * 0.3;
    P.eyes.forEach(e => e.scale.y = 1); P.noBlink = true; P.brow(0.2); P.mouth.scale.set(1, 0.5, 1);
    look(W.camera, [ew.x + lerp(1.1, 0.9, t / d), ew.y + 0.15, ew.z + lerp(1.0, 0.8, t / d)], [ew.x + 0.05, ew.y, ew.z + 0.05]);
  });
}
function tmTallShot(mode) { // 'day40' | 'seven'
  return () => {
    const W = newWorld(); gardenSet(W);
    const S1 = tinySusan(); S1.position.set(0.9, 0.25, 0.6); W.scene.add(S1);
    const P = plantedYou(W, -0.3);
    const B = bee(false); W.scene.add(B);
    let lab = null; if (mode === 'day40') tmLabel(W, 'DAY 40');
    const pole = new THREE.Group(); pole.position.set(0.55, 0, 0.0); W.scene.add(pole);
    if (mode === 'seven') { pole.add(box(0.1, 4.4, 0.06, 0xffd21f, 0, 2.2, 0)); for (let y = 0.4; y < 4.4; y += 0.4) pole.add(box(0.2, 0.03, 0.07, 0x111111, 0, y, 0)); lab = wordSprite('7 FT', { bg: '#ffd21f', size: 0.35, w: 480, h: 260 }); lab.position.set(0.95, 4.25, 0.1); W.scene.add(lab); }
    return S(W, (t, d) => {
      const s = mode === 'day40' ? lerp(1, 1.75, ease(clamp(t / (d * 0.8)))) : 1.75; P.g.scale.setScalar(s); P.g.position.y = -0.75 * s;
      P.lArm.rotation.z = -0.25; P.rArm.rotation.z = 0.25; P.mouth.scale.set(1.3, 1.6, 1); P.brow(-0.2);
      const hp = new THREE.Vector3(); P.head.getWorldPosition(hp); B.position.set(hp.x + Math.cos(t * 3) * 0.8, hp.y + 0.4 + sin(t * 5) * 0.1, hp.z + sin(t * 3) * 0.8);
      if (mode === 'day40') look(W.camera, [lerp(0.5, 0.3, t / d), 2.3, lerp(6.6, 6.0, t / d)], [0, 1.9, 0.4]);
      else look(W.camera, [lerp(0.5, 0.3, t / d), 0.7, lerp(6.4, 6.0, t / d)], [-0.05, 2.5, 0.3]);
    });
  };
}
function tmGrowShot(mode) { // 'grow' | 'head' | 'day90'
  return () => {
    const W = newWorld(mode === 'day90' ? { sky: 0xf3d9a8 } : {}); gardenSet(W, { autumn: mode === 'day90' });
    const S1 = tinySusan(); S1.position.set(0.9, 0.25, 0.6); W.scene.add(S1);
    const P = plantedYou(W, -0.3); P.g.scale.setScalar(1.75); P.g.position.y = -0.75 * 1.75;
    const T = tomatoBall(0.2); T.position.set(0, 1.08, 0.02); P.head.add(T);
    if (mode === 'grow') tmLabel(W, 'DAY 60'); if (mode === 'day90') tmLabel(W, 'DAY 90');
    const sp = []; if (mode === 'head') for (let i = 0; i < 4; i++) { const s = sprite(starTex(), 0.12); W.scene.add(s); sp.push(s); }
    if (mode === 'day90') { const B = bee(false); B.position.set(-0.3 + 0.36, 3.35, 0.9); W.scene.add(B); }
    return S(W, (t, d) => {
      const g = mode === 'grow' ? ease(clamp((t - 1.0) / 0.5)) : 1; T.scale.setScalar(Math.max(0.001, g * (1 + 0.15 * Math.max(0, 1 - Math.abs(t - 1.5) * 4))));
      P.mouth.scale.set(1.2, mode === 'head' ? 2.5 : 1, 1); P.brow(mode === 'head' ? 0.3 : 0);
      if (mode === 'head') { P.eyes.forEach(e => e.position.y = 0.42); P.noBlink = true; }
      const hp = new THREE.Vector3(); P.head.getWorldPosition(hp);
      sp.forEach((s, i) => { const a = t * 3 + i * PI / 2; s.position.set(hp.x + Math.cos(a) * 0.5, hp.y + 2.1 + sin(a * 2) * 0.05, hp.z + sin(a) * 0.5); s.material.rotation = t * 3; });
      if (mode === 'head') look(W.camera, [hp.x + lerp(0.6, 0.45, t / d), hp.y + 1.5, hp.z + lerp(3.6, 3.2, t / d)], [hp.x, hp.y + 1.2, hp.z]);
      else look(W.camera, [lerp(0.5, 0.3, t / d), 2.8, lerp(7.8, 7.2, t / d)], [-0.1, 2.5, 0.4]);
    });
  };
}
function fairSet(W) {
  outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite());
  for (const [x, z, c] of [[-4, -5, 0xd9342b], [4.5, -6, 0x3b6fd6], [-1, -8, 0xffd21f]]) { const g = new THREE.Group(); g.position.set(x, 0, z); W.scene.add(g); for (let i = 0; i < 8; i++) { const s = box(0.6, 1.6, 0.1, i % 2 ? 0xffffff : c, Math.cos(i / 8 * PI * 2) * 1.2, 0.8, sin(i / 8 * PI * 2) * 1.2); s.rotation.y = -i / 8 * PI * 2 + PI / 2; g.add(s); } const top = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.2, 8), mat(c)); top.position.y = 2.2; g.add(top); }
  const fw = new THREE.Group(); fw.position.set(1.5, 5, -12); W.scene.add(fw); fw.add(new THREE.Mesh(new THREE.TorusGeometry(4, 0.12, 6, 24), mat(0xdddddd)));
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const sp = box(0.08, 4, 0.08, 0xdddddd, Math.cos(a) * 2, sin(a) * 2, 0); sp.rotation.z = a + PI / 2; fw.add(sp); fw.add(box(0.6, 0.5, 0.5, [0xd9342b, 0x3b6fd6, 0xffd21f, 0x6ad36a][i % 4], Math.cos(a) * 4, sin(a) * 4, 0)); }
  W.scene.add(box(0.2, 5, 0.2, 0xaaaaaa, 0.3, 2.5, -12)); W.scene.add(box(0.2, 5, 0.2, 0xaaaaaa, 2.7, 2.5, -12));
  fw.userData.idle = t => fw.rotation.z = t * 0.2;
  for (let i = 0; i < 14; i++) W.scene.add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 3), mat([0xd9342b, 0xffd21f, 0x3b6fd6][i % 3]))).children.at(-1).position.set(-4 + i * 0.6, 3.4 - Math.abs(sin(i / 13 * PI)) * 0.5, -3);
  const sg = plane(3.2, 0.8, chunkyText('COUNTY FAIR', 800, 200, '#d9342b', '#fff', 150), 0, 3.9, -3.05, false); W.scene.add(sg);
  W.scene.add(box(0.12, 4, 0.12, 0x7a4f2a, -1.7, 2, -3.1)); W.scene.add(box(0.12, 4, 0.12, 0x7a4f2a, 1.7, 2, -3.1));
}
function potYou(W, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); W.scene.add(g);
  g.add(cyl(0.75, 0.55, 1.0, 0xc0603a, 12, 0, 0.6, 0)); g.add(cyl(0.8, 0.8, 0.15, 0xa85030, 12, 0, 1.1, 0)); g.add(cyl(0.72, 0.72, 0.05, 0x5a3a22, 12, 0, 1.15, 0));
  g.add(box(1.4, 0.1, 1.4, 0x555a60, 0, 0.1, 0)); for (const [a, b] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const w = cyl(0.1, 0.1, 0.06, 0x111111, 8, a, 0.06, b); w.rotation.z = PI / 2; g.add(w); }
  const P = gardener(); P.g.scale.setScalar(1.75); P.g.position.y = 1.15 - 1.2 * 1.75 + 0.2; g.add(P.g);
  const T = tomatoBall(0.2); T.position.set(0, 1.08, 0.02); P.head.add(T);
  return { g, P };
}
function tmFairShot() {
  const W = newWorld(); fairSet(W);
  const { g, P } = potYou(W, 0, 0.8);
  return S(W, (t, d) => { g.position.x = lerp(-3, 0, ease(clamp(t / (d * 0.8)))); P.mouth.scale.set(1.4, 1.4, 1); P.lArm.rotation.z = -0.8 + sin(t * 8) * 0.2; P.lArm.rotation.x = -0.4; look(W.camera, [lerp(-0.5, 0.2, t / d), 3.0, 9.0], [lerp(-0.8, 0, t / d), 2.6, 0]); });
}
function judge() { const P = person({ shirt: 0xffffff, pants: 0x555a60, hair: 0x888888, skin: 0xe0ac69, shoe: 0x111111 }); P.torso.add(box(0.1, 0.5, 0.02, 0x3b6fd6, 0, 0.5, 0.215)); const cb = box(0.3, 0.4, 0.03, 0xc49a62, 0, -0.15, 0.12); P.lArm.userData.end.add(cb); return P; }
function tmSecondShot() {
  const W = newWorld(); fairSet(W);
  const { g, P } = potYou(W, 0, 0.8);
  const J = judge(); J.g.position.set(1.15, 0, 1.6); J.g.rotation.y = -0.9; W.scene.add(J.g);
  const R = rosette('2ND', 0xd9342b, 0.32); W.scene.add(R);
  return S(W, (t, d) => {
    const k = ease(clamp(t / 0.6)); R.position.set(lerp(0.9, 0.0, k), lerp(1.4, 0.95, k), 1.6); R.rotation.z = sin(t * 3) * 0.08;
    J.rArm.rotation.x = -1.4 * (1 - k * 0.5); J.lArm.rotation.x = -1.0; P.mouth.scale.set(1.4, 0.8, 1); P.brow(0.15);
    look(W.camera, [lerp(0.4, 0.3, t / d), 2.6, lerp(6.8, 6.2, t / d)], [0.2, 2.0, 0.8]);
  });
}
function tmFirstShot() {
  const W = newWorld(); fairSet(W);
  const Sb = bigSusan(); Sb.position.set(0, 0, 0); W.scene.add(Sb);
  const cf = confetti(W, 90, 3, 7);
  return S(W, (t, d) => { cf(t); const k = ease(t / d); look(W.camera, [lerp(0.6, 0.3, k), lerp(1.4, 3.6, k), lerp(5.5, 8.5, k)], [0, lerp(1.2, 3.4, k), 0]); });
}
function tmCarShot() {
  const W = newWorld(); fairSet(W);
  const Sb = bigSusan(); Sb.position.set(-1.0, 0, -0.5); W.scene.add(Sb);
  const c = car(0x6ad36a); c.position.set(1.6, 0, 0.6); c.rotation.y = -0.4; W.scene.add(c);
  const eq = wordSprite('=', { size: 0.6, w: 260, h: 260, font: 220 }); eq.position.set(0.35, 2.6, 1.2); W.scene.add(eq);
  return S(W, (t, d) => { eq.material.rotation = sin(t * 4) * 0.1; look(W.camera, [lerp(0.4, 0.2, t / d), 3.4, lerp(13, 12, t / d)], [0.2, 2.6, 0]); });
}
function tmFinalShot() {
  const W = newWorld({ hemi: 1.8 }); fairSet(W);
  const Sb = bigSusan(); Sb.position.set(1.6, 0, -2.2); W.scene.add(Sb);
  const { g, P } = potYou(W, -0.2, 0.8);
  const R = rosette('2ND', 0xd9342b, 0.32); R.position.set(-0.2, 0.95, 1.62); W.scene.add(R);
  const B = bee(false); W.scene.add(B);
  return S(W, (t, d) => {
    P.brow(0.35); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; P.blink(t + 0.3);
    const hp = new THREE.Vector3(); P.head.getWorldPosition(hp); B.position.set(hp.x + Math.cos(t * 3) * 0.9, hp.y + 0.6, hp.z + sin(t * 3) * 0.9);
    const k = ease(t / d); look(W.camera, [lerp(0.6, 0.2, k), lerp(3.4, 3.3, k), lerp(8.0, 4.8, k)], [-0.1, lerp(2.9, 3.2, k), 0.8]);
  });
}
videos.tomato = [
  { at: 0, build: tmOpenShot }, { at: 2, build: tmSusanShot('name') }, { at: 3, build: tmWaterShot }, { at: 4, build: tmJazzShot }, { at: 5, build: tmSusanShot('nothing') },
  { at: 6, build: dramaticPush(W => { gardenSet(W); const P = gardener(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 9, build: tmPlantedShot('plant') }, { at: 12, build: tmPlantedShot('day1') }, { at: 14, build: tmPlantedShot('day9') }, { at: 15, build: tmEarShot },
  { at: 17, build: tmTallShot('day40') }, { at: 18, build: tmTallShot('seven') }, { at: 20, build: tmGrowShot('grow') }, { at: 22, build: tmGrowShot('head') }, { at: 23, build: tmGrowShot('day90') },
  { at: 24, build: tmFairShot }, { at: 26, build: tmSecondShot }, { at: 28, build: tmFirstShot }, { at: 30, build: tmCarShot }, { at: 32, build: tmFinalShot },
];

/* =========================== BATCH 6 shared helpers =========================== */
const _v = new THREE.Vector3();
function headPos(P) { let rt = P.g; while (rt.parent) rt = rt.parent; rt.updateMatrixWorld(true); P.head.getWorldPosition(_v); const s = P.g.scale.y; return { x: _v.x, y: _v.y + 0.3 * s, z: _v.z, s }; }
// camera on the face: ang = angle around the person relative to where they face, r0->r1 dolly
function camFace(W, P, t, d, o = {}) {
  const h = headPos(P); const ry = (o.facing ?? P.g.rotation.y) + (o.ang ?? 0.25); const r = lerp(o.r0 ?? 2.6, o.r1 ?? 2.1, ease(t / d)) * h.s;
  look(W.camera, [h.x + sin(ry) * r, h.y + (o.up ?? 0.2) * h.s, h.z + Math.cos(ry) * r], [h.x, h.y - (o.drop ?? 0.45) * h.s, h.z]);
}
function camWide(W, x, y, z, tx, ty, tz, t, d, dz = 0.6) { look(W.camera, [x, y, z - dz * ease(t / d)], [tx, ty, tz]); }
function heartSprite(s = 0.2) { return wordSprite('♥', { bg: null, fg: '#ff3b6b', size: s, w: 260, h: 260, font: 220 }); }
function floatHearts(W, n, cx, cy, cz, spread = 0.4) {
  const hs = []; for (let i = 0; i < n; i++) { const h = heartSprite(0.18); W.scene.add(h); hs.push(h); }
  return (t, ox, oy, oz) => hs.forEach((h, i) => { const ph = (t * 0.6 + i / n) % 1; if (ox !== undefined) { cx = ox; cy = oy; cz = oz; } h.position.set(cx +(i - (n - 1) / 2) * spread * 0.5 + sin(t * 3 + i) * 0.05, cy + ph * 0.7, cz); h.material.opacity = 1 - ph; });
}
function signPost(text, { bg = '#fff7e0', fg = '#d9342b', w = 0.7, h = 0.32, pole = 1.0 } = {}) {
  const g = new THREE.Group(); g.add(box(0.05, pole, 0.05, 0xc49a62, 0, pole / 2, 0));
  g.add(box(w + 0.06, h + 0.06, 0.04, 0x7a4f2a, 0, pole, -0.01));
  g.add(plane(w, h, chunkyText(text, Math.round(500 * w / h), 500, bg, fg, 330), 0, pole, 0.015, false)); return g;
}
function droplets(W, n, area, top, color = 0x9fd8ff, speed = 7) {
  const r = rng(11); const ds = []; const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 });
  for (let i = 0; i < n; i++) { const dr = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.28, 0.025), m); dr.userData.s = [r(), r(), r()]; W.scene.add(dr); ds.push(dr); }
  return (t, cx = 0, cz = 0) => ds.forEach(dr => { const [a, b, c] = dr.userData.s; dr.position.set(cx + (a - 0.5) * area * 2, top - ((t * speed * (0.8 + b * 0.4) + c * top) % top), cz + (b - 0.5) * area * 2); });
}
function pine(x, z, s = 1, c = 0x2e7a4a) {
  const g = new THREE.Group(); g.add(cyl(0.12, 0.16, 0.8, 0x7a4f2a, 6, 0, 0.4, 0));
  [[1.0, 1.2, 1.1], [0.8, 1.0, 1.75], [0.55, 0.8, 2.3]].forEach(([r, h, y]) => { const c1 = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(c)); c1.position.y = y; c1.castShadow = true; g.add(c1); });
  g.position.set(x, 0, z); g.scale.setScalar(s); return g;
}

/* =========================== CAMPFIRE (video 11, classic) =========================== */
function camper() {
  const P = person({ shirt: 0xc0392b, pants: 0x6b5a3a, hair: 0x2b1a10, skin: 0xc68642, shoe: 0x4a3420, brow: 0x2b1a10 });
  for (const y of [0.2, 0.45, 0.7]) P.torso.add(box(0.735, 0.05, 0.43, 0x7a1f16, 0, y, 0));
  P.head.add(box(0.36, 0.1, 0.05, 0x2b1a10, 0, 0.12, 0.31)); // beard strip
  P.head.add(box(0.66, 0.2, 0.66, 0x2e7a4a, 0, 0.68, 0)); P.head.add(box(0.2, 0.12, 0.2, 0xffd21f, 0, 0.84, 0));
  return P;
}
function tentDoris(o = {}) {
  const g = new THREE.Group(); const C = o.color ?? 0xf28c28, R = 1.0, L = 2.0;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 3), mat(C)); m.rotation.x = -PI / 2; m.position.y = 0.5 * R; m.castShadow = true; m.receiveShadow = true; g.add(m);
  const door = new THREE.Mesh(new THREE.CircleGeometry(0.55, 3), mat(0x8a4a12)); door.rotation.z = PI / 2; door.position.set(0, 0.3, L / 2 + 0.01); g.add(door);
  const eyes = [googly(g, -0.2, 0.95, L / 2 + 0.01, 0.11), googly(g, 0.2, 0.95, L / 2 + 0.01, 0.11)];
  const brows = [box(0.22, 0.04, 0.03, 0x5a2a0a, -0.2, 1.12, L / 2 + 0.02), box(0.22, 0.04, 0.03, 0x5a2a0a, 0.2, 1.12, L / 2 + 0.02)]; g.add(...brows);
  if (o.sign !== false) { const s = signPost('DORIS', { w: 0.8, h: 0.34, pole: 0.7 }); s.position.set(0.95, 0, L / 2 + 0.2); s.rotation.y = -0.3; g.add(s); }
  g.userData = { eyes, brows, setBrow: a => { brows[0].rotation.z = -a; brows[1].rotation.z = a; } };
  g.userData.idle = t => eyes.forEach((p, i) => { const [x, y] = p.userData.base; p.position.x = x + sin(t * 5 + i * 2) * 0.03; p.position.y = y + Math.cos(t * 7 + i) * 0.02; });
  return g;
}
function campfireObj() {
  const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const l = cyl(0.07, 0.07, 0.7, 0x6e4a2a, 6, 0, 0.07, 0); l.rotation.z = PI / 2; l.rotation.y = i * PI / 4; g.add(l); }
  for (let i = 0; i < 8; i++) g.add(box(0.14, 0.1, 0.12, 0x888888, Math.cos(i / 8 * PI * 2) * 0.45, 0.05, sin(i / 8 * PI * 2) * 0.45));
  const fl = []; for (const [c, s] of [[0xff5a1f, 0.28], [0xffb21f, 0.2], [0xfff36b, 0.12]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(s, s * 3, 6), new THREE.MeshBasicMaterial({ color: c })); f.position.y = 0.12 + s * 1.5; g.add(f); fl.push(f); }
  g.userData.idle = t => fl.forEach((f, i) => { f.scale.y = 1 + 0.2 * sin(t * 13 + i * 2); f.rotation.y = t * (i + 1); });
  return g;
}
function forestSet(W, o = {}) {
  W.scene.add(box(60, 0.2, 60, o.night ? 0x2f5a35 : 0x4f9a4a, 0, -0.1, 0));
  for (const [x, z, s] of [[-3.2, -3, 1.3], [3.4, -4, 1.5], [-5, -7, 1.8], [1, -8, 1.6], [5.5, -1, 1.2], [-5.5, 0, 1.1], [-1.8, -10, 2], [4.5, -9, 1.9]]) W.scene.add(pine(x, z, s, o.night ? 0x1f5a35 : 0x2e7a4a));
  for (const [x, z] of [[2, 1.6], [-2.4, 2], [3, -1.5]]) W.scene.add(blob(0.25, 0x888888, x, 0.12, z));
  if (o.night) { const m = sprite(starTex('#fffbe0'), 1.2); m.position.set(-3, 9, -20); W.scene.add(m); }
}
const nightW = () => newWorld({ sky: 0x1d2a4a, hemi: 1.2, sun: 0.9, sunColor: 0xaabbff, fogNear: 14, fogFar: 40 });
function cfOpenShot() {
  const W = newWorld(); forestSet(W);
  const T = tentDoris(); T.position.set(-0.9, 0, -0.8); T.rotation.y = 0.3; W.scene.add(T);
  const F = campfireObj(); F.position.set(1.0, 0, 0.9); W.scene.add(F);
  const P = camper(); P.g.position.set(0.5, 0, 0.0); P.g.rotation.y = -0.1; W.scene.add(P.g);
  return S(W, (t, d) => {
    P.lArm.rotation.z = -2.4 + sin(t * 4) * 0.1; P.rArm.rotation.z = 2.4 - sin(t * 4) * 0.1; P.mouth.scale.set(1.8, 2.5, 1); P.brow(-0.2);
    look(W.camera, [lerp(0.9, 0.5, t / d), 2.3, lerp(7.2, 6.4, t / d)], [0, 1.4, -0.2]);
  });
}
function cfDorisShot(mode) { // 'name' | 'two'
  return () => {
    const W = newWorld(); forestSet(W);
    const T = tentDoris(); W.scene.add(T);
    const hf = mode === 'name' ? floatHearts(W, 3, 0, 1.6, 1.1) : null;
    if (mode === 'two') { camLabel(W, 'CAPACITY: 2', { bg: '#ffd21f' }); for (const x of [-0.35, 0.35]) { const s = box(0.5, 0.12, 1.6, 0x3b6fd6, x, 0.06, 1.9); W.scene.add(s); } }
    return S(W, (t, d) => { if (hf) hf(t); look(W.camera, [lerp(0.9, 0.7, t / d), 1.6, lerp(5.4, 4.8, t / d)], [0.5, 0.85, 0.6]); });
  };
}
function cfOneShot() {
  const W = newWorld({ sky: 0xf0a868 }); forestSet(W);
  const T = tentDoris({ sign: false }); T.position.set(-1.2, 0, -1.2); T.rotation.y = 0.4; W.scene.add(T);
  const F = campfireObj(); F.position.set(0.9, 0, 0.6); W.scene.add(F);
  const P = camper(); P.g.position.set(0.0, 0, 0.6); P.g.rotation.y = PI / 2 - 0.3; W.scene.add(P.g); sitPose(P); P.g.position.y = -0.55;
  W.scene.add(box(0.9, 0.3, 0.5, 0x7a4f2a, 0.0, 0.15, 0.6));
  const sm = []; const pts = [];
  camLabel(W, '1 PERSON', { bg: '#ffffff' });
  return S(W, (t, d) => {
    P.head.rotation.y = -0.6; P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.15; P.brow(0.3);
    P.rArm.rotation.x = -1.2; P.lArm.rotation.x = -1.2;
    look(W.camera, [lerp(-0.6, -0.4, t / d), 1.9, lerp(4.6, 4.0, t / d)], [0.2, 1.2, 0.4]);
  });
}
function cfRainShot(mode) { // 'wide' | 'hours' | 'leak'
  return () => {
    const W = nightW(); forestSet(W, { night: true });
    const T = tentDoris({ sign: mode === 'wide' }); W.scene.add(T); T.userData.setBrow(-0.35);
    const rain = droplets(W, 260, 4, 7, 0x9fd8ff, 9);
    let P = null, drip = null;
    if (mode !== 'wide') {
      P = camper(); P.g.position.set(mode === 'leak' ? 0 : 1.3, 0, mode === 'leak' ? 1.6 : 1.4); W.scene.add(P.g); eyeWhites(P);
      if (mode === 'hours') camLabel(W, 'HOUR 11', { bg: '#ffffff', fg: '#1e3a8a' });
    }
    if (mode === 'leak') { const m = new THREE.MeshBasicMaterial({ color: 0x7fc8ff, transparent: true, opacity: 0.8 }); drip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1, 8), m); W.scene.add(drip); P.g.position.set(0, 0, 1.0); T.position.z = -1.2; }
    return S(W, (t, d) => {
      rain(t, 0, 0.5);
      if (P) { P.lArm.rotation.z = -0.15; P.rArm.rotation.z = 0.15; P.mouth.scale.set(1, 0.4, 1); P.brow(0.35); P.noBlink = true; P.eyes.forEach(e => e.scale.y = 0.6); P.g.position.x += 0; }
      if (drip) { const h = headPos(P); drip.position.set(h.x, h.y + 1.0, h.z); drip.scale.y = 1.6; P.head.rotation.x = 0.15; }
      if (mode === 'wide') look(W.camera, [lerp(1.4, 1.0, t / d), 2.2, lerp(6.4, 5.6, t / d)], [0, 0.9, 0]);
      else if (mode === 'hours') camFace(W, P, t, d, { ang: -0.35, r0: 3.4, r1: 2.8, drop: 0.7 });
      else camFace(W, P, t, d, { ang: 0.4, r0: 3.6, r1: 3.0, up: 0.6, drop: 0.6 });
    });
  };
}
function baggedCamper(bagColor = 0x3b6fd6) {
  const P = camper(); P.lArm.visible = P.rArm.visible = false; P.lLeg.visible = P.rLeg.visible = false;
  P.g.add(cyl(0.5, 0.44, 1.95, bagColor, 10, 0, 0.98, 0)); P.g.add(cyl(0.52, 0.52, 0.12, 0x26355e, 10, 0, 1.85, 0));
  P.g.add(box(0.04, 1.6, 0.04, 0xcccccc, 0.36, 1.0, 0.33));
  const roller = new THREE.Group(); P.g.rotation.x = -PI / 2; P.g.position.set(0, 0, 0.95); roller.add(P.g);
  const outer = new THREE.Group(); outer.add(roller); outer.userData = { roller, P };
  return outer;
}
function slopeWorld(W) { const g = new THREE.Group(); W.scene.add(g); g.rotation.z = -0.22; return g; }
function cfZipShot() {
  const W = newWorld({ sky: 0x2a3a6a, hemi: 1.5, sun: 1.2 }); forestSet(W, { night: true });
  const rain = droplets(W, 200, 4, 7, 0x9fd8ff, 9);
  const B = baggedCamper(); B.position.set(0, 0.5, 0); W.scene.add(B); const P = B.userData.P;
  const zip = box(0.08, 0.1, 0.06, 0xffd21f); W.scene.add(zip);
  return S(W, (t, d) => {
    rain(t);
    const k = ease(clamp(t / (d * 0.7))); zip.position.set(0.36, 1.03, lerp(0.9, -0.6, k));
    P.mouth.scale.set(1.4, 1.2, 1); P.brow(-0.25);
    look(W.camera, [lerp(1.1, 0.9, t / d), 2.3, lerp(-2.6, -2.3, t / d)], [0, 0.6, -0.7]);
  });
}
function cfRollShot(mode) { // 'down' | 'miles'
  return () => {
    const W = newWorld(mode === 'down' ? { sky: 0x2a3a6a, hemi: 1.5, sun: 1.2 } : {}); forestSet(W, { night: mode === 'down' });
    const B = baggedCamper(); W.scene.add(B); const P = B.userData.P;
    const signs = [];
    if (mode === 'miles') for (let i = 0; i < 3; i++) { const s = signPost(`MILE ${4 + i}`, { w: 1.0, h: 0.4, pole: 1.3, bg: '#2e7a4a', fg: '#fff' }); s.position.set(-4 - i * 5, 0, -1.5); W.scene.add(s); signs.push(s); }
    const rain = mode === 'down' ? droplets(W, 200, 5, 7, 0x9fd8ff, 9) : null;
    return S(W, (t, d) => {
      if (rain) rain(t, B.position.x, 0);
      const x = mode === 'down' ? lerp(3, -3, t / d) : lerp(2, -12, t / d);
      B.position.set(x, 0.5, 0.4); B.rotation.y = PI; B.userData.roller.rotation.z = x / 0.5;
      P.mouth.scale.set(1.8, 2.6, 1); P.brow(-0.3);
      look(W.camera, [x + 0.6, 1.7, 5.2], [x - 0.3, 0.7, 0]);
    });
  };
}
function bouquet() { const g = new THREE.Group(); g.add(cyl(0.05, 0.03, 0.3, 0x2e8b3e, 6, 0, -0.1, 0)); [[0xff6f91, 0, 0.1, 0], [0xffffff, -0.08, 0.08, 0.05], [0xffd21f, 0.08, 0.08, 0.04], [0xff6f91, 0.03, 0.12, -0.07], [0xffffff, -0.05, 0.14, -0.04]].forEach(([c, x, y, z]) => g.add(blob(0.08, c, x, y, z))); return g; }
function weddingSet(W) {
  outside(W.scene, 0x6ad36a, false); W.scene.add(sunSprite());
  const arch = new THREE.Group(); arch.position.set(0, 0, -4); W.scene.add(arch);
  for (const x of [-1.3, 1.3]) arch.add(box(0.18, 3, 0.18, 0xffffff, x, 1.5, 0)); arch.add(box(2.8, 0.2, 0.3, 0xffffff, 0, 3, 0));
  for (let i = 0; i < 14; i++) arch.add(blob(0.16, [0xff6f91, 0xffffff, 0xffd21f][i % 3], -1.3 + (i % 7) * 0.43, i < 7 ? 3.15 : 2.85, 0.15));
  const tables = [];
  for (const [x, z, n] of [[-2.4, -1, '4'], [2.4, -1.2, '6'], [-3, 2, '2'], [3.2, 2.2, '9']]) {
    const tg = new THREE.Group(); tg.position.set(x, 0, z); W.scene.add(tg); tg.add(cyl(0.9, 0.9, 0.08, 0xffffff, 16, 0, 0.78, 0)); tg.add(cyl(0.92, 0.75, 0.7, 0xf6f0ff, 16, 0, 0.4, 0));
    tg.add(cyl(0.05, 0.05, 0.25, 0xffffff, 6, 0, 0.95, 0)); tg.add(blob(0.13, 0xff6f91, 0, 1.12, 0));
    const ns = plane(0.3, 0.3, chunkyText(n, 300, 300, '#ffffff', '#b8860b', 230), 0.35, 1.0, 0.3, false); tg.add(ns); tables.push(tg);
  }
  const guests = []; const cols = [[0x8e6bbf, 0x26355e], [0x2ec4b6, 0x333333], [0xff6f91, 0x555a60], [0xffd21f, 0x26355e], [0x3b6fd6, 0x333333]];
  [[-2.4, -1.9, 0], [-1.5, -1, -PI / 2], [2.4, -2.1, 0], [1.5, -1.2, PI / 2], [-3, 1.1, 0]].forEach(([x, z, ry], i) => { const G = person({ shirt: cols[i][0], pants: cols[i][1], hair: [0x2b1a10, 0xd9b84a, 0x888888, 0x5a3a22, 0x111111][i], skin: [0xf1c27d, 0xe0ac69, 0x8d5524, 0xf0c8a0, 0xc68642][i], dress: i % 2 === 0, longHair: i % 2 === 0 }); sitPose(G); G.g.position.set(x, -0.5, z); G.g.rotation.y = ry; W.scene.add(G.g); guests.push(G); });
  return { tables, guests };
}
function bride() { const P = person({ shirt: 0xffffff, pants: 0xffffff, hair: 0x8a5a2a, skin: 0xf0c8a0, dress: true, longHair: true, shoe: 0xffffff }); P.head.add(box(0.7, 0.5, 0.05, 0xf8f8ff, 0, 0.5, -0.33)); return P; }
function groom() { const P = person({ shirt: 0x222222, pants: 0x222222, hair: 0x2b1a10, skin: 0xe0ac69, shoe: 0x111111 }); P.torso.add(box(0.14, 0.08, 0.02, 0xffffff, 0, 0.78, 0.215)); return P; }
function cfWeddingShot(mode) { // 'arrive' | 'notinvited'
  return () => {
    const W = newWorld(); const { guests } = weddingSet(W);
    const Br = bride(); Br.g.position.set(-0.45, 0, -3.6); W.scene.add(Br.g); const Gr = groom(); Gr.g.position.set(0.45, 0, -3.6); W.scene.add(Gr.g);
    const B = baggedCamper(); W.scene.add(B); const P = B.userData.P;
    if (mode === 'notinvited') camLabel(W, 'NOT ON THE LIST', { bg: '#ffffff', fg: '#d9342b' });
    return S(W, (t, d) => {
      const x = mode === 'arrive' ? lerp(5, 0, ease(clamp(t / (d * 0.8)))) : 0;
      B.position.set(x, 0.5, 0.6); B.userData.roller.rotation.z = mode === 'arrive' ? -x / 0.5 : 0; B.rotation.y = PI / 2;
      if (mode === 'notinvited') { P.g.rotation.x = 0; P.g.position.set(0, 0, 0); B.rotation.y = -0.2; B.position.set(0.7, 0, 1.2); }
      guests.forEach((G, i) => { G.head.rotation.y = Math.atan2(x - G.g.position.x, 0.6 - G.g.position.z) - G.g.rotation.y; G.mouth.scale.set(1.2, 2.5, 1); });
      Br.mouth.scale.set(1.3, mode === 'arrive' ? 3 : 0.5, 1); Br.brow(mode === 'arrive' ? -0.2 : 0.4); Gr.mouth.scale.set(1.2, 2, 1);
      if (mode === 'notinvited') { Br.lArm.rotation.x = -1.4; Br.g.rotation.y = 0.2; P.mouth.scale.set(1.2, 0.6, 1); }
      if (mode === 'arrive') look(W.camera, [lerp(1.5, 0.8, t / d), 3.2, lerp(9.0, 8.0, t / d)], [0.6, 1.0, -1.0]);
      else look(W.camera, [lerp(0.8, 0.5, t / d), 2.5, lerp(4.6, 4.0, t / d)], [0, 1.1, -1.6]);
    });
  };
}
function cfTableShot() {
  const W = newWorld(); const { tables } = weddingSet(W);
  const T9 = tables[3]; const B = baggedCamper(); W.scene.add(B); const P = B.userData.P;
  B.rotation.y = 0; B.userData.roller.rotation.z = 0;
  // sit him up: stand the bag next to table nine
  P.g.rotation.x = 0; P.g.position.set(0, 0, 0); B.position.set(2.2, 0, 2.9); B.rotation.y = 0.5;
  const ch = box(0.6, 0.5, 0.6, 0xc49a62, 2.2, 0.25, 2.9); W.scene.add(ch);
  B.position.y = 0.2;
  const g2 = person({ shirt: 0xff6f91, pants: 0x555a60, hair: 0x888888, skin: 0xe0ac69, dress: true, longHair: true }); sitPose(g2); g2.g.position.set(4.1, -0.5, 2.4); g2.g.rotation.y = -1.9; W.scene.add(g2.g);
  return S(W, (t, d) => {
    P.mouth.scale.set(1.6, 0.6, 1); P.mouth.rotation.z = -0.1; P.brow(-0.1); g2.head.rotation.y = 0.5; g2.brow(0.3); g2.mouth.scale.set(1, 0.4, 1);
    look(W.camera, [lerp(1.8, 1.6, t / d), 2.6, lerp(7.0, 6.4, t / d)], [2.9, 1.5, 2.4]);
  });
}
function cfBouquetShot(mode) { // 'catch' | 'close'
  return () => {
    const W = newWorld(); weddingSet(W);
    const Br = bride(); Br.g.position.set(0, 0, -1.2); Br.g.rotation.y = PI; W.scene.add(Br.g);
    const B = baggedCamper(); W.scene.add(B); const P = B.userData.P; P.g.rotation.x = 0; P.g.position.set(0, 0, 0); B.position.set(0, 0, 2.6); B.rotation.y = PI;
    const bq = bouquet(); W.scene.add(bq);
    const cf = mode === 'close' ? confetti(W, 70, 2, 5) : null;
    const ladies = []; for (const x of [-1.2, 1.2]) { const L = person({ shirt: x < 0 ? 0xb05be0 : 0x2ec4b6, pants: 0x333333, hair: 0x5a3a22, skin: 0xf0c8a0, dress: true, longHair: true }); L.g.position.set(x, 0, 2.2); L.g.rotation.y = PI + x * 0.2; W.scene.add(L.g); ladies.push(L); }
    return S(W, (t, d) => {
      if (cf) cf(t);
      const k = mode === 'catch' ? ease(clamp(t / (d * 0.8))) : 1;
      const h = headPos(P); bq.position.set(lerp(0, h.x, k), lerp(2.2, h.y - 0.25, k) + sin(k * PI) * 2.4, lerp(-1.2, h.z - 0.35, k)); bq.rotation.x = k * 6;
      if (k >= 1) { bq.position.set(h.x, h.y - 0.28, h.z - 0.38); bq.rotation.set(-0.6, 0, 0); }
      Br.rArm.rotation.x = -2.6 * (1 - k * 0.3);
      ladies.forEach(L => { L.lArm.rotation.x = L.rArm.rotation.x = -2.8; L.mouth.scale.set(1.3, mode === 'close' ? 3 : 1.5, 1); L.head.rotation.y = 0.8 * Math.sign(L.g.position.x); });
      P.mouth.scale.set(1.5, mode === 'close' ? 2.2 : 1, 1); P.brow(-0.3);
      if (mode === 'catch') look(W.camera, [3.6, 3.4, -2.0], [0, 1.6, 1.6]);
      else camFace(W, P, t, d, { facing: PI, ang: 0.3, r0: 2.6, r1: 2.0 });
    });
  };
}
function canoe() {
  const g = new THREE.Group(); const C = 0x2ec4b6;
  g.add(box(0.6, 0.35, 2.4, C, 0, 0.2, 0)); for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 4), mat(C)); c.rotation.x = s * PI / 2; c.rotation.y = PI / 4; c.scale.set(1, 1, 0.6); c.position.set(0, 0.2, s * 1.55); g.add(c); }
  g.add(box(0.5, 0.05, 2.3, 0x1a8a80, 0, 0.36, 0));
  const eyes = [googly(g, -0.13, 0.25, 1.21, 0.08), googly(g, 0.13, 0.25, 1.21, 0.08)];
  for (const x of [-0.13, 0.13]) for (const a of [-0.4, 0, 0.4]) { const l = box(0.015, 0.06, 0.01, 0x111111, x + a * 0.08, 0.36, 1.21); l.rotation.z = a; g.add(l); }
  return g;
}
function cfJealousShot() {
  const W = newWorld(); weddingSet(W);
  const T = tentDoris({ sign: false }); T.position.set(0.3, 0, 0.6); T.rotation.y = -0.15; W.scene.add(T); T.userData.setBrow(-0.5);
  const steam = []; for (let i = 0; i < 4; i++) { const s = blob(0.12, 0xffffff, 0, 0, 0); W.scene.add(s); steam.push(s); }
  return S(W, (t, d) => {
    T.position.x = 0.3 + sin(t * 30) * 0.02;
    steam.forEach((s, i) => { const ph = (t * 0.9 + i / 4) % 1; s.position.set(0.3 + (i % 2 ? 0.5 : -0.5) * (0.3 + ph), 1.6 + ph * 0.6, 0.6); s.scale.setScalar(0.5 + ph); });
    look(W.camera, [lerp(0.2, 0.3, t / d), 1.6, lerp(4.6, 3.8, t / d)], [0.35, 1.0, 0.6]);
  });
}
function cfCanoeShot() {
  const W = newWorld({ sky: 0xf3b27a }); W.scene.add(box(60, 0.2, 60, 0x4f9a4a, 0, -0.1, 0)); for (const [x, z, s] of [[-4, -9, 1.6], [3, -10, 1.8], [7, -8, 1.4]]) W.scene.add(pine(x, z, s));
  const lake = box(30, 0.1, 9, 0x3fa7d6, 0, 0.02, -2); W.scene.add(lake);
  const T = tentDoris({ sign: false }); T.scale.setScalar(0.6); W.scene.add(T); T.rotation.y = -0.3;
  const C = canoe(); C.rotation.y = 0.6; W.scene.add(C);
  const hf = floatHearts(W, 4, 0, 0, 0);
  const sun = sunSprite(0, 3.5, -14, 6); W.scene.add(sun);
  return S(W, (t, d) => {
    const x = lerp(1.5, -1.5, t / d);
    C.position.set(x - 0.7, 0.05 + sin(t * 2) * 0.03, -1.0); T.position.set(x + 0.8, 0.1, -1.4); T.rotation.z = sin(t * 2) * 0.04;
    hf(t, x + 0.2, 1.3, -0.7);
    look(W.camera, [x + 0.1, 1.7, 3.8], [x + 0.1, 0.7, -1]);
  });
}
function cfFinalShot() {
  const W = newWorld({ sky: 0x8a7ab8, hemi: 1.8 }); const { tables } = weddingSet(W);
  const B = baggedCamper(); W.scene.add(B); const P = B.userData.P; P.g.rotation.x = 0; P.g.position.set(0, 0, 0); B.position.set(2.2, 0.2, 2.9); B.rotation.y = 0.5;
  W.scene.add(box(0.6, 0.5, 0.6, 0xc49a62, 2.2, 0.25, 2.9));
  const bq = bouquet(); W.scene.add(bq);
  return S(W, (t, d) => {
    const h = headPos(P); bq.position.set(h.x + 0.05, h.y - 0.3, h.z + 0.32); bq.rotation.set(-0.5, 0, 0.3);
    P.brow(0.35); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; P.blink(t + 0.3);
    camFace(W, P, t, d, { facing: 0.5, ang: -0.1, r0: 4.2, r1: 2.4, drop: 0.5 });
  });
}
videos.campfire = [
  { at: 0, build: cfOpenShot }, { at: 1, build: cfDorisShot('name') }, { at: 3, build: cfDorisShot('two') }, { at: 4, build: cfOneShot },
  { at: 5, build: cfRainShot('wide') }, { at: 7, build: cfRainShot('hours') }, { at: 8, build: cfRainShot('leak') },
  { at: 9, build: dramaticPush(W => { forestSet(W); const P = camper(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 12, build: cfZipShot }, { at: 14, build: cfRollShot('down') }, { at: 16, build: cfRollShot('miles') },
  { at: 18, build: cfWeddingShot('arrive') }, { at: 20, build: cfWeddingShot('notinvited') }, { at: 21, build: cfTableShot },
  { at: 24, build: cfBouquetShot('catch') }, { at: 25, build: cfBouquetShot('close') }, { at: 26, build: cfJealousShot }, { at: 28, build: cfCanoeShot }, { at: 30, build: cfFinalShot },
];

/* =========================== DENTIST (video 12, start at the ending) =========================== */
function youDN() {
  const P = person({ shirt: 0x6ad36a, pants: 0xc8a06a, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: 0x5a3a22, brow: 0xb8942a });
  P.head.add(box(0.36, 0.07, 0.05, 0xb8942a, 0, 0.21, 0.31));
  return P;
}
function drPam() {
  const P = person({ shirt: 0xffffff, pants: 0x2ec4b6, hair: 0x3a1a10, skin: 0x8d5524, shoe: 0xffffff, bun: true });
  P.torso.add(box(0.74, 0.5, 0.44, 0x2ec4b6, 0, 0.6, -0.005)); P.torso.add(box(0.3, 0.5, 0.45, 0xffffff, 0, 0.6, 0));
  const mir = cyl(0.12, 0.12, 0.03, 0xdddddd, 12, 0, 0.6, 0.3); mir.rotation.x = PI / 2; P.head.add(mir); P.head.add(box(0.64, 0.05, 0.64, 0x333333, 0, 0.58, 0));
  const tg = plane(0.28, 0.12, chunkyText('DR. PAM', 470, 200, '#ffffff', '#1e3a8a', 130), -0.2, 0.7, 0.225, false); P.torso.add(tg);
  return P;
}
function gumMachine(o = {}) {
  const g = new THREE.Group(); const R = 0.85;
  g.add(cyl(0.5, 0.7, 0.2, 0xd9342b, 10, 0, 0.1, 0)); g.add(cyl(0.12, 0.16, 0.8, 0xd9342b, 8, 0, 0.6, 0));
  g.add(cyl(0.55, 0.45, 0.35, 0xd9342b, 10, 0, 1.1, 0));
  g.add(box(0.3, 0.22, 0.1, 0xc0c0c0, 0, 1.1, 0.47)); const kn = cyl(0.08, 0.08, 0.06, 0xeeeeee, 8, 0, 1.1, 0.54); kn.rotation.x = PI / 2; g.add(kn);
  g.add(plane(0.36, 0.2, chunkyText('25¢', 360, 200, '#ffd21f', '#111', 150), 0, 0.88, 0.5, false));
  const cy = 1.25 + R;
  const r = rng(o.seed ?? 3); const cs = [0xff3b6b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xffffff, 0xf28c28, 0xb05be0];
  const fill = o.fill ?? 0.75; const balls = [];
  for (let i = 0; i < 160; i++) { let x, y, z; do { x = (r() - 0.5) * 2 * R; y = (r() - 0.5) * 2 * R; z = (r() - 0.5) * 2 * R; } while (x * x + y * y + z * z > (R - 0.1) ** 2 || y > -R + 2 * R * fill); const b = blob(0.1, cs[i % cs.length], x, cy + y, z, 1); g.add(b); balls.push(b); }
  const glass = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), new THREE.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.22, depthWrite: false })); glass.position.y = cy; glass.renderOrder = 5; g.add(glass);
  g.add(cyl(0.3, 0.4, 0.2, 0xd9342b, 10, 0, cy + R - 0.02, 0)); g.add(blob(0.1, 0xd9342b, 0, cy + R + 0.12, 0));
  g.userData = { cy, R, balls }; return g;
}
function lobbySet(W) {
  room(W.scene, 0xcdeee8, 0xd8d8d8, 14, false);
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(); c.position.set(-3.6 + i * 0.75, 0, -2.4); W.scene.add(c); c.add(box(0.6, 0.1, 0.55, 0x3b6fd6, 0, 0.5, 0)); c.add(box(0.6, 0.6, 0.08, 0x3b6fd6, 0, 0.85, -0.25)); for (const x of [-0.25, 0.25]) c.add(box(0.05, 0.5, 0.05, 0x888888, x, 0.25, 0)); }
  W.scene.add(plane(2.4, 0.7, chunkyText('PAM DENTAL', 900, 260, '#ffffff', '#2ec4b6', 180), 1.6, 3.6, -2.88, false));
  const tooth = toothObj(0.5); tooth.position.set(3.4, 3.4, -2.8); W.scene.add(tooth);
  W.scene.add(cyl(0.3, 0.22, 0.5, 0xc0603a, 8, 4.0, 0.25, -2.2)); W.scene.add(blob(0.4, 0x3f9e3f, 4.0, 0.9, -2.2));
}
function officeSet(W) {
  room(W.scene, 0xe6f4f1, 0xcfd8dc, 14, false);
  const ch = new THREE.Group(); W.scene.add(ch); ch.add(box(0.8, 0.5, 0.8, 0x888888, 0, 0.25, 0)); const seat = box(0.9, 0.2, 1.0, 0x2ec4b6, 0, 0.6, 0); ch.add(seat);
  const back = box(0.9, 1.3, 0.2, 0x2ec4b6, 0, 1.1, -0.6); back.rotation.x = -0.5; ch.add(back); const leg = box(0.8, 0.2, 1.0, 0x2ec4b6, 0, 0.55, 0.9); leg.rotation.x = 0.25; ch.add(leg);
  const arm = new THREE.Group(); arm.position.set(0.9, 0, -0.9); W.scene.add(arm); arm.add(box(0.1, 2.6, 0.1, 0xdddddd, 0, 1.3, 0)); arm.add(box(0.1, 0.1, 1.2, 0xdddddd, 0, 2.6, 0.55));
  const lamp = box(0.5, 0.2, 0.3, 0xffffff, -0.1, 2.5, 1.15); arm.add(lamp); const lt = box(0.4, 0.04, 0.2, 0xfff3a0, -0.1, 2.39, 1.15); lt.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); arm.add(lt);
  const tray = box(0.6, 0.04, 0.4, 0xc0c0c0, -1.2, 1.1, 0.2); W.scene.add(tray); W.scene.add(box(0.05, 1.1, 0.05, 0xaaaaaa, -1.2, 0.55, 0.2));
  W.scene.add(plane(1.4, 1.0, chunkyText('FLOSS!', 600, 420, '#ffd21f', '#d9342b', 220), -1.6, 3.2, -2.88, false));
}
function toothObj(s = 1, cav = 0) {
  const g = new THREE.Group(); g.add(box(1.0, 0.8, 0.8, 0xffffff, 0, 0.6, 0)); for (const x of [-0.27, 0.27]) { const r = box(0.32, 0.7, 0.5, 0xf4f4f4, x, 0.05, 0); r.rotation.z = -x * 0.4; g.add(r); }
  const rr = rng(4); for (let i = 0; i < cav; i++) { const c = blob(0.06 + rr() * 0.04, 0x3a2a1a, (rr() - 0.5) * 0.9, 0.3 + rr() * 0.6, 0.4); g.add(c); }
  g.scale.setScalar(s); return g;
}
function stickerTex() {
  return textTexture((c, w, h) => {
    c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 8, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#111'; c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(w * 0.28, h * 0.22, w * 0.44, h * 0.38, 40); c.fill(); c.fillRect(w * 0.3, h * 0.5, w * 0.14, h * 0.26); c.fillRect(w * 0.56, h * 0.5, w * 0.14, h * 0.26); c.strokeStyle = '#111'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#111'; c.fillRect(w * 0.26, h * 0.32, w * 0.2, h * 0.09); c.fillRect(w * 0.54, h * 0.32, w * 0.2, h * 0.09); c.fillRect(w * 0.44, h * 0.34, w * 0.12, h * 0.03);
    c.beginPath(); c.arc(w / 2, h * 0.47, 40, 0.2, PI - 0.2); c.lineWidth = 10; c.stroke();
  }, 512, 512);
}
function machineYou(W, M, o = {}) { // tiny you sitting in the gumballs
  const P = youDN(); P.g.scale.setScalar(0.42); P.g.position.set(0, M.userData.cy - 0.62, 0.15); M.add(P.g); sitPose(P); P.g.position.y = M.userData.cy - 0.62; return P;
}
function dnMachineShot(mode) { // 'open' | 'rewind' | 'final'
  return () => {
    const W = newWorld({ sky: 0xcdeee8 }); lobbySet(W);
    const M = gumMachine({ fill: 0.33 }); M.position.set(0, 0, 0.5); W.scene.add(M); const P = machineYou(W, M);
    return S(W, (t, d) => {
      const k = ease(t / d); P.mouth.scale.set(1.1, mode === 'final' ? 0.5 : 1.4, 1); P.brow(mode === 'final' ? 0.35 : -0.1); P.mouth.rotation.z = mode === 'final' ? 0.2 : 0;
      P.rArm.rotation.x = mode === 'open' ? -2.4 + sin(t * 6) * 0.2 : -0.4;
      if (mode === 'final') look(W.camera, [lerp(0.2, 0.1, k), lerp(2.45, 2.35, k), lerp(3.4, 2.5, k)], [0, 2.15, 0.5]);
      else look(W.camera, [lerp(1.0, 0.6, k), lerp(2.6, 2.4, k), lerp(4.8, 3.6, k)], [0, 1.95, 0.5]);
      if (mode === 'rewind') return { rewind: true, tint: 'rgba(40,60,120,0.2)' };
    });
  };
}
function dnChairShot(mode) { // 'go' | 'pam' | 'cavity' | 'sticker'
  return () => {
    const W = newWorld({ sky: 0xe6f4f1 }); officeSet(W);
    const P = youDN(); sitPose(P); P.g.position.set(0, 0.1, 0.1); W.scene.add(P.g); P.torso.rotation.x = -0.35; P.head.rotation.x = -0.1;
    const D = drPam(); D.g.position.set(-1.0, 0, 0.9); D.g.rotation.y = 0.9; W.scene.add(D.g);
    let st = null; if (mode === 'sticker') { st = plane(0.3, 0.3, stickerTex(), 0, 0, 0, true); W.scene.add(st); }
    return S(W, (t, d) => {
      P.mouth.scale.set(1.2, mode === 'cavity' ? 3 : 1, 1); P.brow(mode === 'cavity' ? -0.3 : 0.1);
      if (mode === 'go') { look(W.camera, [lerp(1.8, 1.4, t / d), 2.4, lerp(5.2, 4.6, t / d)], [-0.2, 1.3, 0.2]); P.rArm.rotation.x = -1.2 + sin(t * 5) * 0.2; }
      if (mode === 'pam') { D.rArm.rotation.z = 2.5 + sin(t * 8) * 0.25; D.mouth.scale.set(1.6, 2, 1); D.g.rotation.y = 0.5; camFace(W, D, t, d, { ang: 0.1, r0: 3.0, r1: 2.4 }); }
      if (mode === 'sticker') { D.rArm.rotation.x = -1.5; const k = ease(clamp(t / (d * 0.6))); st.position.set(lerp(-0.6, -0.1, k), lerp(1.7, 2.0, k), lerp(1.2, 1.0, k)); st.rotation.y = 0.4; P.mouth.scale.set(1.8, 1.6, 1); look(W.camera, [0.7, 2.3, 3.2], [-0.3, 1.8, 0.6]); }
      if (mode === 'cavity') { D.lArm.rotation.x = -1.4; D.rArm.rotation.x = -1.2; D.head.rotation.x = 0.3; look(W.camera, [lerp(0.9, 0.7, t / d), 2.3, lerp(2.8, 2.4, t / d)], [-0.2, 1.75, 0.2]); }
    });
  };
}
function dnFishShot() {
  const W = newWorld({ sky: 0xe6f4f1 }); officeSet(W);
  const T = new THREE.Group(); T.position.set(-1.6, 1.2, -2.2); W.scene.add(T); T.add(box(2.2, 1.6, 0.9, 0, 0, 0, 0, new THREE.MeshLambertMaterial({ color: 0x5fb8e8, transparent: true, opacity: 0.45, depthWrite: false })));
  T.add(box(2.3, 0.1, 1.0, 0x333333, 0, -0.85, 0)); T.add(box(2.3, 0.1, 1.0, 0x333333, 0, 0.85, 0)); W.scene.add(box(2.2, 0.4, 0.9, 0x6b4a2e, -1.6, 0.2, -2.2));
  const r = rng(9); const fish = []; const cs = [0xf28c28, 0xffd21f, 0xff3b6b, 0x3b6fd6, 0x6ad36a];
  for (let i = 0; i < 41; i++) { const f = new THREE.Group(); f.add(box(0.16, 0.1, 0.05, cs[i % 5])); const tl = box(0.07, 0.1, 0.03, cs[(i + 2) % 5], -0.1, 0, 0); f.add(tl); f.userData.s = [r(), r(), r()]; T.add(f); fish.push(f); }
  camLabel(W, '41 FISH', { bg: '#ffffff', fg: '#1e3a8a' });
  return S(W, (t, d) => {
    fish.forEach(f => { const [a, b, c] = f.userData.s; const x = sin(t * (0.6 + a) + c * 9) * 0.95; f.position.set(x, (b - 0.5) * 1.3 + sin(t * 2 + a * 5) * 0.05, (c - 0.5) * 0.7); f.rotation.y = Math.cos(t * (0.6 + a) + c * 9) > 0 ? 0 : PI; });
    look(W.camera, [lerp(-1.4, -1.6, t / d), 1.5, lerp(0.6, 0.2, t / d)], [-1.6, 1.1, -2.2]);
  });
}
function dnToothShot(cav) {
  return () => {
    const W = newWorld({ sky: 0x1e2a3a, fog: false, hemi: 2.6 }); W.scene.add(box(20, 0.1, 20, 0x2a3a4a, 0, -0.05, 0));
    const T = toothObj(1.2, cav); T.position.set(0, 0.5, 0); W.scene.add(T);
    camLabel(W, cav === 1 ? '1 CAVITY' : '40 CAVITIES', { bg: '#ffffff', fg: '#d9342b' });
    return S(W, (t, d) => { T.rotation.y = sin(t * 1.5) * 0.3; look(W.camera, [0, 1.6, lerp(4.6, 3.9, t / d)], [0, 1.1, 0]); });
  };
}
function dnStickerClose() {
  const W = newWorld({ sky: 0xe6f4f1 }); officeSet(W);
  const st = plane(1, 1, stickerTex(), 0, 1.6, 0.5, true); W.scene.add(st);
  return S(W, (t, d) => { st.rotation.z = sin(t * 3) * 0.12; st.scale.setScalar(1 + 0.05 * sin(t * 6)); look(W.camera, [0, 1.6, lerp(2.6, 2.2, t / d)], [0, 1.6, 0.5]); });
}
function dnLobbyShot(mode) { // 'see' | 'price' | 'nickel'
  return () => {
    const W = newWorld({ sky: 0xcdeee8 }); lobbySet(W);
    const M = gumMachine(); M.position.set(0.6, 0, -0.6); W.scene.add(M);
    const P = youDN(); P.g.position.set(-0.7, 0, 1.0); P.g.rotation.y = 0.7; W.scene.add(P.g);
    let coin = null; if (mode === 'nickel') { coin = cyl(0.1, 0.1, 0.02, 0xb0b0b0, 14); P.rArm.userData.end.add(coin); coin.position.set(0, -0.1, 0.15); coin.rotation.x = 0.3; camLabel(W, 'YOU HAVE: 5¢', { bg: '#ffffff' }); }
    return S(W, (t, d) => {
      if (mode === 'see') { P.mouth.scale.set(1.4, 2.4, 1); P.brow(-0.3); P.head.rotation.y = 0.2; look(W.camera, [lerp(1.6, 1.2, t / d), 2.6, lerp(5.4, 4.8, t / d)], [0, 1.6, 0]); }
      if (mode === 'price') { look(W.camera, [0.6, 1.0, lerp(0.95, 0.75, t / d)], [0.6, 0.92, -0.1]); }
      if (mode === 'nickel') { P.rArm.rotation.x = -1.3; P.rArm.rotation.z = 0.3; P.head.rotation.x = 0.4; P.mouth.scale.set(1, 0.5, 1); P.brow(0.3); camFace(W, P, t, d, { ang: 0.2, r0: 2.6, r1: 2.2, drop: 0.7 }); }
    });
  };
}
function dnClimbShot() {
  const W = newWorld({ sky: 0xcdeee8 }); lobbySet(W);
  const M = gumMachine({ fill: 0.55 }); M.position.set(0, 0, 0); W.scene.add(M);
  const P = youDN(); P.g.scale.setScalar(0.6); W.scene.add(P.g);
  return S(W, (t, d) => {
    const k = ease(clamp(t / d)); P.g.rotation.x = PI; P.g.position.set(0, lerp(4.6, 3.6, k), 0.1);
    P.lLeg.rotation.x = sin(t * 14) * 0.6; P.rLeg.rotation.x = -sin(t * 14) * 0.6; P.lArm.rotation.z = -0.4; P.rArm.rotation.z = 0.4;
    look(W.camera, [lerp(1.6, 1.3, t / d), 2.9, lerp(4.4, 3.8, t / d)], [0, 2.5, 0]);
  });
}
function dnInsideShot(mode) { // 'free' | 'eat' | 'rent'
  return () => {
    const W = newWorld({ sky: 0xcdeee8 }); lobbySet(W);
    const M = gumMachine({ fill: 0.33 }); M.position.set(0, 0, 0.5); W.scene.add(M); const P = machineYou(W, M);
    let lab = null, flying = [], D = null, sign = null;
    if (mode === 'free') camLabel(W, 'FREE!', { bg: '#6ad36a', fg: '#fff' });
    if (mode === 'eat') { lab = dynLabel(W, 'GUMBALLS: 0'); for (let i = 0; i < 6; i++) { const b = blob(0.06, [0xff3b6b, 0xffd21f, 0x3b6fd6, 0x6ad36a][i % 4], 0, 0, 0, 1); M.add(b); flying.push(b); } }
    if (mode === 'rent') { D = drPam(); D.g.position.set(1.15, 0, 1.6); D.g.rotation.y = -0.7; W.scene.add(D.g); sign = plane(0.7, 0.45, chunkyText('RENT: $400', 700, 450, '#ffffff', '#d9342b', 150), 0, 0, 0, false); D.lArm.userData.end.add(sign); sign.position.set(0.15, -0.1, 0.2); }
    return S(W, (t, d) => {
      const h = headPos(P); const lh = M.worldToLocal(new THREE.Vector3(h.x, h.y, h.z));
      if (mode === 'free') { P.mouth.scale.set(2, 2.4, 1); P.lArm.rotation.x = P.rArm.rotation.x = -2.6 + sin(t * 8) * 0.2; P.g.position.y = M.userData.cy - 0.62 + Math.abs(sin(t * 8)) * 0.04; look(W.camera, [0.4, 2.5, lerp(3.2, 2.8, t / d)], [0, 2.15, 0.5]); }
      if (mode === 'eat') {
        lab.userData.set('GUMBALLS: ' + Math.min(300, Math.floor(300 * clamp(t / (d * 0.85)))));
        flying.forEach((b, i) => { const ph = (t * 2.2 + i / 6) % 1; b.position.set(lerp((i - 2.5) * 0.25, lh.x, ph), lerp(M.userData.cy - 0.3, lh.y - 0.07, ph) + sin(ph * PI) * 0.3, lerp(0.1, lh.z + 0.12, ph)); b.scale.setScalar(1 - ph * 0.6); });
        P.mouth.scale.set(1.5, 3 + sin(t * 20), 1); P.torso.scale.set(1 + t * 0.12, 1, 1 + t * 0.12); look(W.camera, [0.3, 2.45, lerp(3.0, 2.6, t / d)], [0, 2.15, 0.5]);
      }
      if (mode === 'rent') { D.lArm.rotation.x = -1.6; D.rArm.rotation.x = -1.0 + Math.abs(sin(t * 7)) * 0.4; D.brow(0.25); P.mouth.scale.set(1, 0.5, 1); P.brow(0.3); look(W.camera, [lerp(-0.4, -0.2, t / d), 2.4, lerp(5.6, 5.0, t / d)], [0.6, 1.9, 0.9]); }
    });
  };
}
function dynLabel(W, init, { bg = '#ffd21f', fg = '#111', y = 0.6, size = 0.17, w = 700 } = {}) {
  W.scene.add(W.camera); const st = { text: String(init) };
  const tex = textTexture((c, Wd, Hd) => { c.fillStyle = bg; c.strokeStyle = '#111'; c.lineWidth = 12; c.beginPath(); c.roundRect(12, 12, Wd - 24, Hd - 24, 60); c.fill(); c.stroke(); c.fillStyle = fg; c.font = '150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(st.text, Wd / 2, Hd / 2 + 8); }, w, 260);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true })); sp.scale.set(size * w / 260, size, 1);
  sp.position.set(0, y, -2); sp.material.depthTest = false; sp.renderOrder = 10; W.camera.add(sp);
  sp.userData.set = s => { s = String(s); if (s !== st.text) { st.text = s; tex.redraw(); } };
  return sp;
}
videos.dentist = [
  { at: 0, build: dnMachineShot('open') }, { at: 3, build: dnMachineShot('rewind') }, { at: 4, build: dnChairShot('go') }, { at: 5, build: dnChairShot('pam') },
  { at: 6, build: dnFishShot }, { at: 9, build: dnToothShot(1) }, { at: 11, build: dnChairShot('sticker') }, { at: 13, build: dnStickerClose },
  { at: 15, build: dnLobbyShot('see') }, { at: 17, build: dnLobbyShot('price') }, { at: 19, build: dnLobbyShot('nickel') },
  { at: 21, build: dramaticPush(W => { lobbySet(W); const P = youDN(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 24, build: dnClimbShot }, { at: 25, build: dnInsideShot('free') }, { at: 27, build: dnInsideShot('eat') }, { at: 30, build: dnToothShot(40) },
  { at: 32, build: dnInsideShot('rent') }, { at: 34, build: dnMachineShot('open') }, { at: 36, build: dnMachineShot('final') },
];

/* =========================== SOURDOUGH (video 13, time skips) =========================== */
function baker() {
  const P = person({ shirt: 0xb05be0, pants: 0x333a4a, hair: 0x111111, skin: 0xe0ac69, shoe: 0x222222, brow: 0x111111 });
  P.torso.add(box(0.6, 0.75, 0.02, 0xffffff, 0, 0.4, 0.215)); P.torso.add(box(0.1, 0.4, 0.02, 0xffffff, -0.2, 0.75, 0.216)); P.torso.add(box(0.1, 0.4, 0.02, 0xffffff, 0.2, 0.75, 0.216));
  P.head.add(box(0.12, 0.1, 0.1, 0x111111, 0, 0.62, 0.15));
  return P;
}
function beverly(s = 1, o = {}) {
  const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 2), mat(0xf3e2b8)); body.scale.y = 0.75; body.castShadow = true; g.add(body);
  const r = rng(6); for (let i = 0; i < 10; i++) { const a = r() * PI * 2, b = r() * 0.8; g.add(blob(0.04, 0xe8d29a, Math.cos(a) * 0.42 * Math.cos(b), 0.1 + sin(b) * 0.3, sin(a) * 0.42 * Math.cos(b))); }
  const eyes = [googly(g, -0.15, 0.12, 0.47, 0.09), googly(g, 0.15, 0.12, 0.47, 0.09)];
  const mouth = box(0.2, 0.05, 0.03, 0x7a5a2a, 0, -0.08, 0.47); g.add(mouth);
  if (o.tie) { g.add(box(0.1, 0.3, 0.03, 0xd9342b, 0, -0.25, 0.43)); g.add(box(0.14, 0.08, 0.03, 0xb02020, 0, -0.08, 0.45)); mouth.position.y = 0.0; }
  if (o.tag) { const t = nameTag('BEVERLY', 0.36, 0.24); t.position.set(0.25, -0.12, 0.44); t.rotation.y = 0.2; g.add(t); }
  g.userData = { body, eyes, mouth };
  g.userData.idle = t => { body.scale.set(1 + 0.04 * sin(t * 3), 0.75 + 0.04 * Math.cos(t * 3), 1); eyes.forEach((p, i) => { const [x, y] = p.userData.base; p.position.x = x + sin(t * 4 + i * 2) * 0.03; p.position.y = y + Math.cos(t * 6 + i) * 0.02; }); };
  g.scale.setScalar(s); return g;
}
function jar(o = {}) {
  const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 16, 1, true), new THREE.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 0.4; gl.renderOrder = 5; g.add(gl);
  g.add(cyl(0.32, 0.32, 0.03, 0xdff4ff, 16, 0, 0.015, 0)); g.add(cyl(0.34, 0.34, 0.08, 0xc0c0c0, 16, 0, 0.82, 0));
  if (o.label !== false) g.add(plane(0.4, 0.18, chunkyText('BEVERLY', 500, 220, '#fff7e0', '#7a4f2a', 140), 0, 0.3, 0.325, false));
  return g;
}
function bakeKitchen(W) {
  room(W.scene, 0xf6e7c8, 0x8fb0a0, 14, false);
  W.scene.add(box(5, 1.2, 1.1, 0x6b8e5a, 0, 0.6, -2.3)); W.scene.add(box(5.1, 0.1, 1.2, 0xeeeeee, 0, 1.25, -2.3));
  for (const x of [-2.3, -1.2, 0, 1.2]) W.scene.add(box(1.0, 0.8, 0.5, 0x7fa86e, x + 0.55, 3.4, -2.6));
  const F = fridge(); F.g.position.set(3.6, 0, -2.2); W.scene.add(F.g);
  W.scene.add(plane(1.2, 0.8, chunkyText('LIVE LAUGH LOAF', 900, 600, '#ffffff', '#b05be0', 110), -1.6, 2.4, -2.88, false));
}
function sdJarShot(mode) { // 'make' | 'name' | 'spoon' | 'pour' | 'day1'
  return () => {
    const W = newWorld({ sky: 0xf6e7c8 }); bakeKitchen(W);
    const J = jar(); J.position.set(0.5, 1.3, -2.1); W.scene.add(J);
    const B = beverly(0.5); W.scene.add(B);
    let P = null, hf = null, sp = null, bag = null, flour = null;
    if (mode === 'make') { P = baker(); P.g.position.set(-0.6, 0, -1.2); P.g.rotation.y = 0.35; W.scene.add(P.g); }
    if (mode === 'name') hf = floatHearts(W, 3, 0.5, 2.0, -1.9);
    if (mode === 'spoon') { sp = new THREE.Group(); sp.add(box(0.05, 0.02, 0.5, 0xc0c0c0, 0, 0, -0.25)); sp.add(blob(0.07, 0xffffff, 0, 0.03, 0.02)); sp.scale.setScalar(2.2); W.scene.add(sp); camLabel(W, '1 SPOON', { bg: '#ffffff', fg: '#7a4f2a' }); }
    if (mode === 'pour') { bag = new THREE.Group(); bag.add(box(0.55, 0.8, 0.35, 0xf2ead8)); bag.add(plane(0.4, 0.25, chunkyText('FLOUR 25 LB', 600, 360, '#f2ead8', '#d9342b', 130), 0, 0, 0.18, false)); W.scene.add(bag); flour = droplets(W, 90, 0.12, 1.0, 0xffffff, 4); }
    if (mode === 'day1') camLabel(W, 'DAY 1', { bg: '#ffffff', fg: '#7a4f2a' });
    return S(W, (t, d) => {
      const grow = mode === 'pour' ? lerp(0.5, 0.58, t / d) : mode === 'day1' ? lerp(0.58, 0.9, ease(clamp(t / (d * 0.7)))) : 0.5;
      B.scale.setScalar(grow); B.position.set(0.5, 1.3 + 0.35 + (grow - 0.5) * 0.6, -2.1);
      if (P) { P.lArm.rotation.z = -2.3; P.rArm.rotation.x = -1.2; P.mouth.scale.set(1.8, 2, 1); look(W.camera, [lerp(0.3, 0.1, t / d), 2.4, lerp(4.4, 3.8, t / d)], [0, 1.7, -1.6]); }
      else if (mode === 'spoon') { const k = ease(clamp(t / (d * 0.6))); sp.position.set(lerp(1.2, 0.6, k), lerp(2.6, 2.25, k), -1.9); look(W.camera, [0.6, 2.3, lerp(0.6, 0.3, t / d)], [0.55, 2.0, -2.1]); }
      else if (mode === 'pour') { bag.position.set(0.75, 3.0, -2.1); bag.rotation.z = 2.4; flour(t, 0.5, -2.1); B.userData.mouth.scale.set(1.5, 4, 1); look(W.camera, [lerp(0.9, 0.7, t / d), 2.5, lerp(1.3, 1.0, t / d)], [0.55, 2.2, -2.1]); }
      else { if (mode === 'day1') B.userData.mouth.scale.set(1.4, 2, 1); else if (hf) hf(t); look(W.camera, [0.55, 2.0, lerp(0.5, 0.2, t / d)], [0.5, 1.75, -2.1]); }
    });
  };
}
function sdFloodShot(mode) { // 'kitchen' | 'toaster'
  return () => {
    const W = newWorld({ sky: 0xf6e7c8 }); bakeKitchen(W);
    const B = beverly(mode === 'kitchen' ? 6 : 1.8); B.position.set(mode === 'kitchen' ? 0 : -0.5, mode === 'kitchen' ? 1.6 : 1.0, mode === 'kitchen' ? -1.2 : -1.4); W.scene.add(B);
    let P = null, T = null;
    if (mode === 'kitchen') { P = baker(); P.g.position.set(1.7, 0, 1.6); P.g.rotation.y = -0.3; W.scene.add(P.g); camLabel(W, 'DAY 3', { bg: '#ffffff', fg: '#7a4f2a' }); }
    if (mode === 'toaster') { T = toasterRon(); W.scene.add(T); camLabel(W, 'DAY 5', { bg: '#ffffff', fg: '#7a4f2a' }); }
    return S(W, (t, d) => {
      if (P) { P.lArm.rotation.z = -0.3; P.lArm.rotation.x = -1.4; P.rArm.rotation.x = -1.4; P.mouth.scale.set(1.5, 3, 1); P.brow(-0.3); P.g.position.z = 1.6 + t * 0.15; B.scale.setScalar(6 + t * 0.4); look(W.camera, [lerp(2.8, 2.6, t / d), 2.6, lerp(6.8, 6.2, t / d)], [1.0, 1.9, 0]); }
      if (T) { const k = ease(clamp(t / (d * 0.85))); T.position.set(lerp(1.4, -0.45, k), lerp(1.5, 0.95, k), lerp(-1.6, -0.6, k)); T.rotation.z = k * 2; T.scale.setScalar(1 - k * 0.8); B.userData.mouth.scale.set(2, 4 + sin(t * 10) * 1.5, 1); look(W.camera, [lerp(0.5, 0.3, t / d), 2.1, lerp(3.4, 3.0, t / d)], [-0.05, 1.25, -1.3]); }
    });
  };
}
function toasterRon() {
  const g = new THREE.Group(); g.add(box(0.6, 0.4, 0.35, 0xc0c0c0)); for (const x of [-0.12, 0.12]) g.add(box(0.08, 0.02, 0.25, 0x333333, x, 0.2, 0));
  googly(g, -0.1, 0.04, 0.18, 0.06); googly(g, 0.1, 0.04, 0.18, 0.06); g.add(box(0.03, 0.12, 0.05, 0x333333, 0.32, 0.0, 0));
  g.add(plane(0.24, 0.09, chunkyText('RON', 300, 120, '#ffffff', '#111', 100), 0, -0.12, 0.18, false)); return g;
}
function sdRonShot() {
  const W = newWorld({ sky: 0x6a6f8a, hemi: 1.6 }); bakeKitchen(W);
  const fr = new THREE.Group(); fr.position.set(0.3, 2.3, -2.8); W.scene.add(fr); fr.add(box(1.1, 0.9, 0.06, 0x111111)); fr.add(box(0.95, 0.75, 0.02, 0xfff7e0, 0, 0, 0.03)); const T = toasterRon(); T.position.set(0, -0.05, 0.12); T.scale.setScalar(1.1); fr.add(T);
  const cnd = cyl(0.05, 0.05, 0.25, 0xffffff, 8, -0.6, 1.42, -2.3); W.scene.add(cnd); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 6), new THREE.MeshBasicMaterial({ color: 0xffb21f })); fl.position.set(-0.6, 1.6, -2.3); W.scene.add(fl);
  const P = baker(); P.g.position.set(0.9, 0, -1.0); P.g.rotation.y = -0.5; W.scene.add(P.g);
  return S(W, (t, d) => { fl.scale.y = 1 + 0.3 * sin(t * 15); P.head.rotation.x = 0.3; P.brow(0.4); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; P.lArm.rotation.x = P.rArm.rotation.x = -0.6; P.lArm.rotation.z = 0.5; P.rArm.rotation.z = -0.5; look(W.camera, [lerp(0.0, 0.2, t / d), 2.5, lerp(3.8, 3.4, t / d)], [0.55, 2.1, -1.8]); });
}
function bankSet(W) {
  room(W.scene, 0xdfe6ee, 0xb0a090, 14, false);
  W.scene.add(box(6, 1.2, 0.8, 0x6b4a2e, 0, 0.6, -0.6)); W.scene.add(box(6.1, 0.08, 0.9, 0xd8c8a8, 0, 1.24, -0.6));
  for (const x of [-2.2, 0, 2.2]) { W.scene.add(box(0.06, 1.3, 0.06, 0xd9b84a, x - 0.9, 1.9, -0.6)); W.scene.add(box(0.06, 1.3, 0.06, 0xd9b84a, x + 0.9, 1.9, -0.6)); W.scene.add(box(1.86, 0.06, 0.06, 0xd9b84a, x, 2.55, -0.6)); }
  W.scene.add(plane(3.0, 0.8, chunkyText('FIRST LOAF BANK', 1100, 300, '#1e3a8a', '#ffd21f', 170), 0, 4.0, -2.88, false));
  for (const x of [-3.6, 3.6]) { W.scene.add(cyl(0.3, 0.35, 4.5, 0xeeeeee, 10, x, 2.25, -2.5)); }
}
function sdJobShot(mode) { // 'job' | 'bank' | 'manager'
  return () => {
    const W = newWorld({ sky: 0xdfe6ee }); bankSet(W);
    const B = beverly(1.4, { tie: true, tag: mode !== 'job' }); B.position.set(0, 1.9, -1.0); W.scene.add(B);
    if (mode === 'job') camLabel(W, 'DAY 9', { bg: '#ffffff', fg: '#7a4f2a' });
    let pl = null; if (mode === 'manager') { pl = plane(0.9, 0.3, chunkyText('MANAGER', 600, 200, '#ffd21f', '#111', 150), 0, 1.38, -0.14, false); W.scene.add(pl); var cf = confetti(W, 60, 2, 4); }
    return S(W, (t, d) => {
      if (cf) cf(t); B.userData.mouth.scale.set(1.3, mode === 'manager' ? 2.5 : 1.2, 1);
      if (mode === 'bank') look(W.camera, [lerp(1.4, 1.0, t / d), 2.3, lerp(5.6, 5.0, t / d)], [0, 1.8, -1]);
      else look(W.camera, [lerp(0.3, 0.1, t / d), 2.1, lerp(2.4, 1.9, t / d)], [0, 1.8, -1]);
    });
  };
}
function sdHouseShot() {
  const W = newWorld(); outside(W.scene);
  const H = house(0xe9d8b4); H.position.set(0, 0, -4); W.scene.add(H);
  const sg = signPost('SOLD', { bg: '#d9342b', fg: '#fff', w: 1.0, h: 0.45, pole: 1.3 }); sg.position.set(-2.4, 0, -1.2); W.scene.add(sg);
  const B = beverly(1.6, { tie: true }); B.position.set(0.6, 0.6, -1.0); W.scene.add(B);
  const K = keys(); K.scale.setScalar(2); W.scene.add(K);
  camLabel(W, 'DAY 20', { bg: '#ffffff', fg: '#7a4f2a' });
  return S(W, (t, d) => { K.position.set(1.5, 1.4 + sin(t * 4) * 0.08, -0.6); K.rotation.z = sin(t * 5) * 0.4; B.userData.mouth.scale.set(1.6, 2, 1); look(W.camera, [lerp(0.6, 0.3, t / d), 2.6, lerp(7.0, 6.2, t / d)], [0, 1.8, -2]); });
}
function sdSleepShot(mode) { // 'sleep' | 'final'
  return () => {
    const W = newWorld({ sky: 0x2a2a4a, hemi: 1.6 }); bakeKitchen(W);
    const J = jar({ label: false }); J.position.set(0.3, 1.3, -2.1); W.scene.add(J); J.add(plane(0.3, 0.12, chunkyText('YOU', 500, 220, '#fff7e0', '#7a4f2a', 150), 0, 0.1, 0.325, false));
    const P = baker(); P.g.scale.setScalar(0.22); P.g.rotation.z = PI / 2 - 0.15; P.g.position.set(0.55, 1.4, -2.1); W.scene.add(P.g); P.eyes.forEach(e => e.scale.y = 0.15); P.noBlink = true;
    P.g.add(box(1.6, 0.4, 0.8, 0xff6f91, 0, 1.0, 0)); // blanket over torso
    const B = beverly(2.2, { tie: true }); B.position.set(-2.0, 1.4, -1.0); W.scene.add(B);
    const z = []; for (let i = 0; i < 3; i++) { const s = wordSprite('Z', { bg: null, fg: '#ffffff', size: 0.12, w: 200, h: 200, font: 180 }); W.scene.add(s); z.push(s); }
    return S(W, (t, d) => {
      z.forEach((s, i) => { const ph = (t * 0.5 + i / 3) % 1; s.position.set(0.3 + ph * 0.3, 1.75 + ph * 0.6, -2.0); s.material.opacity = 1 - ph; });
      B.userData.mouth.scale.set(1.2, 1, 1);
      if (mode === 'sleep') look(W.camera, [lerp(-0.6, -0.4, t / d), 2.2, lerp(2.4, 2.0, t / d)], [-0.2, 1.7, -2.0]);
      else { P.eyes.forEach(e => e.scale.y = 1); P.brow(0.4); P.mouth.rotation.z = 0.2; look(W.camera, [0.18, 1.6, lerp(-0.9, -1.3, ease(t / d))], [0.18, 1.47, -2.1]); }
    });
  };
}
videos.sourdough = [
  { at: 0, build: sdJarShot('make') }, { at: 2, build: sdJarShot('name') }, { at: 3, build: sdJarShot('spoon') },
  { at: 5, build: dramaticPush(W => { bakeKitchen(W); const P = baker(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 8, build: sdJarShot('pour') }, { at: 11, build: sdJarShot('day1') }, { at: 14, build: sdFloodShot('kitchen') }, { at: 17, build: sdFloodShot('toaster') }, { at: 20, build: sdRonShot },
  { at: 23, build: sdJobShot('job') }, { at: 26, build: sdJobShot('bank') }, { at: 27, build: sdJobShot('manager') }, { at: 29, build: sdHouseShot },
  { at: 32, build: sdSleepShot('sleep') }, { at: 34, build: sdSleepShot('final') },
];

/* =========================== LAUNDROMAT (video 14, normal people vs you) =========================== */
function youLM() {
  const P = person({ shirt: 0xf28c28, pants: 0x3a3a4a, hair: 0xc0392b, skin: 0xf1c27d, shoe: 0xffffff, brow: 0xa02a1b });
  P.head.add(box(0.2, 0.2, 0.05, 0xc0392b, 0, 0.08, 0.3)); // red goatee
  P.torso.add(plane(0.4, 0.22, chunkyText('NO.', 300, 160, '#f28c28', '#fff', 130), 0, 0.55, 0.215, false));
  return P;
}
function sockObj(tag = false) {
  const g = new THREE.Group(); const cs = [0xffffff, 0xd9342b];
  for (let i = 0; i < 5; i++) g.add(box(0.16, 0.1, 0.12, cs[i % 2], 0, 0.25 - i * 0.1, 0));
  g.add(box(0.16, 0.1, 0.28, 0xd9342b, 0, -0.25, 0.08));
  if (tag) { g.add(box(0.005, 0.12, 0.005, 0x111111, 0.1, 0.3, 0)); const t = plane(0.28, 0.14, chunkyText('DENISE', 400, 200, '#ffffff', '#111', 130), 0.18, 0.2, 0.07, false); g.add(t); }
  return g;
}
function frontLoader(num, o = {}) {
  const g = new THREE.Group(); g.add(box(1.0, 1.2, 0.9, 0xf4f4f4, 0, 0.6, 0)); g.add(box(1.0, 0.25, 0.1, 0xd8dde2, 0, 1.08, 0.46));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 20), mat(0xaaaaaa)); ring.position.set(0, 0.55, 0.46); g.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.29, 20), new THREE.MeshLambertMaterial({ color: o.hot ? 0xff9a6a : 0x7fc8ff, transparent: true, opacity: 0.55 })); gl.position.set(0, 0.55, 0.47); g.add(gl);
  const door = new THREE.Group(); door.position.set(-0.3, 0.55, 0.48); g.add(door); door.add(ring); ring.position.set(0.3, 0, 0); door.add(gl); gl.position.set(0.3, 0, 0.005);
  g.add(plane(0.22, 0.2, chunkyText(String(num), 220, 200, '#1e3a8a', '#fff', 170), 0.3, 1.08, 0.515, false));
  const dial = cyl(0.07, 0.07, 0.04, 0x333333, 10, -0.25, 1.08, 0.52); dial.rotation.x = PI / 2; g.add(dial);
  g.userData = { door, gl }; return g;
}
function laundroSet(W, o = {}) {
  room(W.scene, o.night ? 0x8fb0c8 : 0xbfe0f5, 0xe6e6e6, 14, false);
  for (let x = -5; x < 5; x += 1) for (let z = -2.8; z < 5; z += 1) if ((Math.round(x) + Math.round(z)) % 2 === 0) W.scene.add(box(1, 0.01, 1, 0x9aa0a6, x + 0.5, 0.005, z + 0.5));
  const ms = []; [3, 4, 5, 6, 7, 8].forEach((n, i) => { const M = frontLoader(n, { hot: o.hot && n === 7 }); M.position.set(-3.2 + i * 1.1, 0, -2.4); W.scene.add(M); ms.push(M); });
  W.scene.add(plane(3.6, 0.7, chunkyText('SUDSY SUZY\'S', 1100, 220, '#ffffff', '#2ec4b6', 170), 0, 3.6, -2.88, false));
  const clk = plane(1.2, 0.45, chunkyText(o.night ? '3:00 AM' : '2:15 PM', 600, 220, '#111111', o.night ? '#ff3b3b' : '#6ad36a', 170), -2.6, 2.6, -2.88, false); W.scene.add(clk);
  W.scene.add(box(2.0, 0.08, 0.8, 0xd8c8a8, 3.0, 0.9, 0.5)); for (const [x, z] of [[2.1, 0.2], [3.9, 0.2], [2.1, 0.8], [3.9, 0.8]]) W.scene.add(box(0.06, 0.9, 0.06, 0x888888, x, 0.45, z));
  return ms;
}
function lmNormalShot(mode) { // 'load' | 'cold' | 'clean' | 'home'
  return () => {
    if (mode === 'home') {
      const W = newWorld({ sky: 0xf3b27a }); outside(W.scene); const H = house(0x9fd8c8); H.position.set(0, 0, -5); W.scene.add(H);
      const N = normalGuy(); N.g.rotation.y = PI; W.scene.add(N.g); const bk = box(0.6, 0.35, 0.4, 0xd8c8a8); N.lArm.userData.end.add(bk); bk.position.set(0.1, -0.2, 0.2); normalTag(W);
      return S(W, (t, d) => { N.g.position.set(0, 0, lerp(0.5, -2.2, t / d)); walkCycle(N, t); N.lArm.rotation.x = -0.9; look(W.camera, [0.8, 2.6, 5.4], [0, 1.6, -2]); });
    }
    const W = newWorld({ sky: 0xbfe0f5 }); const ms = laundroSet(W);
    const N = normalGuy(); N.g.position.set(-0.8, 0, -1.0); W.scene.add(N.g); normalTag(W);
    let bk = null; if (mode === 'load') { bk = new THREE.Group(); bk.add(box(0.6, 0.35, 0.4, 0xd8c8a8)); for (let i = 0; i < 4; i++) bk.add(box(0.15, 0.1, 0.15, [0xd9342b, 0x3b6fd6, 0xffd21f, 0x6ad36a][i], -0.18 + i * 0.12, 0.2, 0)); N.lArm.userData.end.add(bk); bk.position.set(0.25, -0.2, 0.25); }
    let fold = null, sp = []; if (mode === 'clean') { fold = new THREE.Group(); for (let i = 0; i < 4; i++) fold.add(box(0.5, 0.08, 0.4, [0xffffff, 0x3b6fd6, 0xff6f91, 0xffd21f][i], 0, i * 0.09, 0)); W.scene.add(fold); for (let i = 0; i < 4; i++) { const s = sprite(starTex('#ffffff'), 0.15); W.scene.add(s); sp.push(s); } }
    let lab = null; if (mode === 'cold') { lab = wordSprite('COLD', { bg: '#7fc8ff', fg: '#fff', size: 0.2, w: 400, h: 200 }); lab.position.set(-0.15, 1.3, -1.85); W.scene.add(lab); }
    return S(W, (t, d) => {
      N.mouth.scale.set(1, 0.6, 1);
      if (mode === 'load') { N.g.rotation.y = 0; N.g.position.set(-0.4, 0, -1.2); N.g.rotation.y = PI - 0.4; ms[3].userData.door.rotation.y = -1.3; N.lArm.rotation.x = -1.2; look(W.camera, [lerp(1.6, 1.2, t / d), 2.4, lerp(4.4, 3.8, t / d)], [-0.2, 1.4, -1.6]); }
      if (mode === 'cold') { N.g.position.set(-0.9, 0, -1.3); N.g.rotation.y = PI + 0.6; N.rArm.rotation.x = -1.6; look(W.camera, [0.4, 1.8, lerp(0.0, -0.3, t / d)], [-0.2, 1.15, -1.9]); }
      if (mode === 'clean') { N.g.position.set(2.4, 0, 1.6); N.g.rotation.y = -0.5; fold.position.set(3.0, 0.98, 0.5); N.mouth.scale.set(1.5, 0.8, 1); sp.forEach((s, i) => { s.position.set(3.0 + Math.cos(t * 3 + i * 1.6) * 0.45, 1.3 + sin(t * 4 + i) * 0.15, 0.5 + sin(t * 3 + i * 1.6) * 0.3); s.material.rotation = t * 3; }); look(W.camera, [lerp(1.4, 1.6, t / d), 2.4, lerp(5.0, 4.4, t / d)], [2.7, 1.5, 0.8]); }
    });
  };
}
function lmYouShot(mode) { // 'arrive' | 'sock' | 'tag'
  return () => {
    const W = newWorld({ sky: 0x1d2a4a, hemi: 1.8 }); laundroSet(W, { night: true });
    const P = youLM(); P.g.position.set(0.2, 0, 0.6); P.g.rotation.y = -0.15; W.scene.add(P.g);
    const sk = sockObj(mode === 'tag'); P.rArm.userData.end.add(sk); sk.position.set(0, -0.35, 0.05); sk.scale.setScalar(mode === 'arrive' ? 0.9 : 1);
    if (mode === 'arrive') youTag(W);
    return S(W, (t, d) => {
      P.rArm.rotation.x = -1.4; P.mouth.scale.set(1.4, 1.2, 1); P.brow(-0.15);
      if (mode === 'arrive') look(W.camera, [lerp(1.0, 0.7, t / d), 2.4, lerp(5.6, 5.0, t / d)], [-0.3, 1.6, -0.5]);
      else { const sw = new THREE.Vector3(); sk.getWorldPosition(sw); P.head.rotation.x = 0.3; P.head.rotation.y = 0.2; look(W.camera, [sw.x + lerp(0.5, 0.3, t / d), sw.y + 0.4, sw.z + lerp(1.4, 1.1, t / d)], [sw.x, sw.y + 0.2, sw.z]); }
    });
  };
}
function lmClimbShot() {
  const W = newWorld({ sky: 0x1d2a4a, hemi: 1.8 }); const ms = laundroSet(W, { night: true }); const M = ms[4];
  const P = youLM(); P.g.scale.setScalar(0.55); W.scene.add(P.g);
  return S(W, (t, d) => {
    M.userData.door.rotation.y = -1.6; const k = ease(clamp(t / d));
    P.g.rotation.set(-PI / 2 + 0.1, 0, 0); P.g.position.set(M.position.x, 0.5, lerp(-0.4, -0.9, k));
    P.lLeg.rotation.x = sin(t * 14) * 0.6; P.rLeg.rotation.x = -sin(t * 14) * 0.6;
    look(W.camera, [M.position.x + lerp(1.6, 1.3, t / d), 1.5, lerp(0.8, 0.5, t / d)], [M.position.x, 0.6, -1.4]);
  });
}
function lmDialShot() {
  const W = newWorld({ sky: 0x1d2a4a, hemi: 1.8 }); const ms = laundroSet(W, { night: true, hot: true }); const M = ms[4];
  const lab = wordSprite('EXTRA HOT', { bg: '#ff3b3b', fg: '#fff', size: 0.2, w: 600, h: 200 }); lab.position.set(M.position.x - 0.1, 1.28, -1.9); W.scene.add(lab);
  const P = youLM(); P.g.scale.setScalar(0.16); W.scene.add(P.g); youTag(W);
  M.userData.door.position.z = 0.64; const hole = new THREE.Mesh(new THREE.CircleGeometry(0.29, 20), new THREE.MeshBasicMaterial({ color: 0x3a2a2a })); hole.position.set(0, 0.55, 0.455); M.add(hole);
  const steam = []; for (let i = 0; i < 6; i++) { const s = blob(0.1, 0xffffff, 0, 0, 0); W.scene.add(s); steam.push(s); }
  return S(W, (t, d) => {
    M.position.x = -3.2 + 4 * 1.1 + sin(t * 40) * 0.015;
    const th = t * 9, hh = 0.19; P.g.rotation.z = th; P.g.position.set(M.position.x + hh * sin(th), 0.55 - hh * Math.cos(th), -1.86); P.mouth.scale.set(1.6, 3, 1);
    steam.forEach((s, i) => { const ph = (t * 0.8 + i / 6) % 1; s.position.set(M.position.x + (i - 2.5) * 0.12, 1.25 + ph * 0.8, -2.0); s.scale.setScalar(0.5 + ph); });
    look(W.camera, [M.position.x + 0.2, 1.3, lerp(0.4, 0.1, t / d)], [M.position.x, 0.85, -2.0]);
  });
}
function raccoon() {
  const g = new THREE.Group(); const G = 0x8a8f99, D = 0x3a3a40;
  g.add(box(0.5, 0.45, 0.8, G, 0, 0.45, 0)); for (const [x, z] of [[-0.17, 0.28], [0.17, 0.28], [-0.17, -0.28], [0.17, -0.28]]) g.add(box(0.13, 0.3, 0.13, D, x, 0.15, z));
  const head = new THREE.Group(); head.position.set(0, 0.75, 0.42); g.add(head); head.add(box(0.45, 0.38, 0.38, G)); head.add(box(0.47, 0.12, 0.1, D, 0, 0.04, 0.16)); head.add(box(0.18, 0.12, 0.2, 0xdddddd, 0, -0.08, 0.25)); head.add(box(0.07, 0.06, 0.05, 0x111111, 0, -0.05, 0.36));
  for (const x of [-0.11, 0.11]) { const e = box(0.06, 0.06, 0.03, 0xffffff, x, 0.05, 0.215); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); head.add(e); head.add(box(0.03, 0.04, 0.02, 0x111111, x, 0.05, 0.23)); head.add(box(0.12, 0.14, 0.06, G, x * 1.7, 0.24, -0.05)); }
  const tail = new THREE.Group(); tail.position.set(0, 0.55, -0.4); g.add(tail); for (let i = 0; i < 5; i++) tail.add(box(0.18, 0.18, 0.14, i % 2 ? D : G, 0, 0.05 * i, -0.13 * i));
  const tg = nameTag('FRANK', 0.32, 0.21); tg.position.set(0, 0.5, 0.41); g.add(tg);
  g.userData = { head, tail }; g.userData.idle = t => tail.rotation.y = sin(t * 3) * 0.3; return g;
}
function lmTinyShot(mode) { // 'tiny' | 'sock' | 'frank'
  return () => {
    const W = newWorld({ sky: 0x1d2a4a, hemi: 1.8 }); const ms = laundroSet(W, { night: true }); const M = ms[4]; M.userData.door.rotation.y = -1.6;
    const P = youLM(); P.g.scale.setScalar(0.13); W.scene.add(P.g); eyeWhites(P);
    const sk = sockObj(false); sk.scale.setScalar(1.1); sk.rotation.z = PI / 2; W.scene.add(sk);
    let R = null; if (mode === 'frank') { R = raccoon(); R.position.set(M.position.x - 0.9, 0, -0.6); R.rotation.y = 0.9; W.scene.add(R); }
    if (mode === 'tiny') camLabel(W, '9 INCHES', { bg: '#ffffff' });
    const sp = []; if (mode === 'sock') for (let i = 0; i < 4; i++) { const s = sprite(starTex('#ffffff'), 0.12); W.scene.add(s); sp.push(s); }
    return S(W, (t, d) => {
      P.g.position.set(M.position.x + (mode === 'tiny' ? lerp(-0.1, 0.1, t / d) : 0.1), 0, -1.6); P.mouth.scale.set(1.3, 2.4, 1); P.brow(-0.2); if (mode === 'tiny') walkCycle(P, t, 8, 0.5);
      sk.position.set(M.position.x + 0.45, 0.08, -1.6);
      sp.forEach((s, i) => { s.position.set(sk.position.x + Math.cos(t * 3 + i * 1.6) * 0.3, 0.25 + sin(t * 5 + i) * 0.1, -1.5 + sin(t * 3 + i * 1.6) * 0.15); s.material.rotation = t * 3; });
      if (R) { R.userData.head.rotation.y = -0.4; R.userData.head.rotation.x = 0.3; }
      if (mode === 'sock') look(W.camera, [sk.position.x + 0.2, 0.7, lerp(-0.1, -0.4, t / d)], [sk.position.x - 0.15, 0.2, -1.6]);
      else if (mode === 'tiny') look(W.camera, [P.g.position.x + 0.2, 0.55, lerp(-0.5, -0.75, t / d)], [P.g.position.x, 0.2, -1.6]);
      else look(W.camera, [M.position.x + 0.3, 1.5, lerp(2.4, 2.1, t / d)], [M.position.x - 0.5, 0.5, -1.0]);
    });
  };
}
function trashCan() { const g = new THREE.Group(); g.add(cyl(0.35, 0.3, 0.9, 0x7a8a7a, 10, 0, 0.45, 0)); for (let i = 0; i < 6; i++) { const r = box(0.03, 0.85, 0.03, 0x5a6a5a, Math.cos(i) * 0.33, 0.45, sin(i) * 0.33); g.add(r); } const lid = cyl(0.38, 0.38, 0.06, 0x5a6a5a, 10, 0, 0.93, 0); g.add(lid); g.userData.lid = lid; return g; }
function alleySetLM(W) {
  W.scene.add(box(40, 0.2, 40, 0x555a60, 0, -0.1, 0));
  W.scene.add(box(14, 6, 0.4, 0x9a5a3a, 0, 3, -2.2)); for (let x = -6; x <= 6; x += 0.6) for (let y = 0.3; y < 6; y += 0.35) if (((x * 10 + y * 7) | 0) % 3 === 0) W.scene.add(box(0.5, 0.05, 0.02, 0x7a4a2a, x, y, -1.99));
  W.scene.add(plane(3.0, 0.8, chunkyText('BANK - BACK DOOR', 1100, 300, '#1e3a8a', '#ffd21f', 150), 0.5, 3.4, -1.98, false));
  W.scene.add(box(1.0, 2.0, 0.08, 0x444a55, 2.2, 1.0, -1.98));
  const lamp = box(0.5, 0.15, 0.3, 0x333333, -1.2, 3.0, -1.85); W.scene.add(lamp); const lg = box(0.4, 0.03, 0.2, 0xfff3a0, -1.2, 2.92, -1.85); lg.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); W.scene.add(lg);
}
function lmTrashShot(mode) { // 'adopt' | 'live' | 'final'
  return () => {
    const W = newWorld({ sky: 0x1d2a4a, hemi: 1.9, sun: 1.0, sunColor: 0xaabbff }); alleySetLM(W);
    const C = trashCan(); C.position.set(-0.6, 0, -1.0); W.scene.add(C); C.userData.lid.position.set(-0.3, 0.95, -0.25); C.userData.lid.rotation.z = 0.9;
    const R = raccoon(); R.position.set(0.25, 0, -0.6); R.rotation.y = -0.5; W.scene.add(R);
    const P = youLM(); P.g.scale.setScalar(0.14); W.scene.add(P.g); eyeWhites(P);
    const hf = mode === 'adopt' ? floatHearts(W, 3, 0.2, 1.3, -0.4, 0.3) : null;
    return S(W, (t, d) => {
      if (hf) hf(t);
      if (mode === 'adopt') { P.g.position.set(0.3, 0.98, -0.15); P.g.rotation.y = -0.3; R.userData.head.rotation.x = 0.25; P.mouth.scale.set(1.2, 2, 1); P.brow(-0.2); look(W.camera, [lerp(0.9, 0.7, t / d), 1.3, lerp(2.4, 2.0, t / d)], [0.15, 0.9, -0.5]); }
      else { P.g.position.set(-0.6, 0.84, -0.95); P.g.rotation.y = 0.2; P.mouth.scale.set(1, 0.5, 1); P.brow(0.35); R.position.set(0.3, 0, -0.5); R.rotation.y = -0.9;
        if (mode === 'live') look(W.camera, [lerp(0.2, 0.0, t / d), 2.2, lerp(4.4, 3.8, t / d)], [0, 1.6, -1.2]);
        else look(W.camera, [-0.5, 1.3, lerp(0.2, -0.3, ease(t / d))], [-0.6, 1.02, -1.0]); }
    });
  };
}
videos.laundromat = [
  { at: 0, build: lmNormalShot('load') }, { at: 3, build: lmYouShot('arrive') }, { at: 5, build: lmYouShot('sock') }, { at: 6, build: lmYouShot('tag') },
  { at: 7, build: dramaticPush(W => { laundroSet(W, { night: true }); const P = youLM(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 10, build: lmClimbShot }, { at: 13, build: lmNormalShot('cold') }, { at: 15, build: lmDialShot }, { at: 17, build: lmNormalShot('clean') },
  { at: 19, build: lmTinyShot('tiny') }, { at: 21, build: lmTinyShot('sock') }, { at: 24, build: lmTinyShot('frank') }, { at: 25, build: lmTrashShot('adopt') },
  { at: 28, build: lmNormalShot('home') }, { at: 30, build: lmTrashShot('live') }, { at: 33, build: lmTrashShot('final') },
];

/* =========================== LIBRARY (video 15, classic) =========================== */
function youLB() {
  const P = person({ shirt: 0x8a6a3a, pants: 0x4a4a5a, hair: 0x9a9a9a, skin: 0xf0c8a0, shoe: 0x3a2414, brow: 0x777777 });
  P.torso.add(box(0.5, 0.6, 0.02, 0x2e5a3a, 0, 0.45, 0.215));
  for (const x of [-0.12, 0.12]) { const f = box(0.17, 0.13, 0.02, 0x111111, x, 0.36, 0.305); P.head.add(f); const l = box(0.13, 0.09, 0.01, 0xbfe3ff, x, 0.36, 0.317); P.head.add(l); }
  return P;
}
function gloria() {
  const P = person({ shirt: 0x9c4a5a, pants: 0x4a3a3a, hair: 0xdddddd, skin: 0xc68642, shoe: 0x3a2414, bun: true, dress: true });
  for (const x of [-0.12, 0.12]) P.head.add(box(0.15, 0.13, 0.02, 0xd9342b, x, 0.36, 0.305));
  return P;
}
function duckSuit(P, c = 0xffd21f) {
  P.g.add(box(0.95, 1.15, 0.7, c, 0, 1.35, -0.02)); P.g.add(box(0.5, 0.4, 0.3, c, 0, 1.1, -0.45));
  P.head.add(box(0.7, 0.45, 0.7, c, 0, 0.62, -0.02)); P.head.add(box(0.7, 0.25, 0.2, c, 0, 0.75, 0.25));
  P.head.add(box(0.36, 0.1, 0.25, 0xf28c28, 0, 0.8, 0.42));
  for (const A of [P.lArm, P.rArm]) A.add(box(0.28, 0.6, 0.35, c, 0, -0.35, -0.04));
  for (const L of [P.lLeg, P.rLeg]) L.userData.end.add(box(0.36, 0.06, 0.5, 0xf28c28, 0, -0.04, 0.12));
}
function duckBook(s = 1, o = {}) {
  const g = new THREE.Group(); g.add(box(0.5, 0.65, 0.1, 0x2e7a4a)); g.add(box(0.46, 0.61, 0.11, 0xf2ead8, 0.02, 0, 0));
  const cov = textTexture((c, w, h) => { c.fillStyle = '#2e7a4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.font = '120px Anton'; c.textAlign = 'center'; c.fillText('DUCKS', w / 2, 130);
    c.beginPath(); c.ellipse(w / 2, h * 0.62, 120, 80, 0, 0, 7); c.fill(); c.beginPath(); c.arc(w / 2 + 90, h * 0.48, 55, 0, 7); c.fill(); c.fillStyle = '#f28c28'; c.fillRect(w / 2 + 135, h * 0.48, 60, 20); c.fillStyle = '#111'; c.beginPath(); c.arc(w / 2 + 105, h * 0.46, 9, 0, 7); c.fill();
    if (o.dust) { c.fillStyle = 'rgba(200,200,190,0.45)'; c.fillRect(0, 0, w, h); } }, 400, 520);
  g.add(plane(0.48, 0.63, cov, 0, 0, 0.056, false)); g.scale.setScalar(s); return g;
}
function libSet(W, o = {}) {
  room(W.scene, o.night ? 0x5a4a6a : 0xd9c8a8, 0x6b4a2e, 14, false);
  const r = rng(12);
  for (const x of [-3.4, -1.4, 1.4, 3.4]) { const sh = new THREE.Group(); sh.position.set(x, 0, -2.5); W.scene.add(sh); sh.add(box(1.8, 3.4, 0.5, 0x5a3a22, 0, 1.7, 0));
    for (const y of [0.4, 1.2, 2.0, 2.8]) for (let bx = -0.78; bx < 0.75; bx += 0.12) { const h = 0.45 + r() * 0.2; sh.add(box(0.1, h, 0.35, [0xd9342b, 0x3b6fd6, 0x2e7a4a, 0xffd21f, 0x8e6bbf, 0xf28c28][Math.floor(r() * 6)], bx, y + h / 2, 0.12)); } }
  W.scene.add(plane(2.4, 0.6, chunkyText('PUBLIC LIBRARY', 1000, 250, '#2e5a3a', '#fff7e0', 160), 0, 4.0, -2.88, false));
  W.scene.add(plane(1.6, 0.45, chunkyText('SHHH!', 700, 200, '#fff7e0', '#d9342b', 160), 0, 3.4, -2.88, false));
}
function libDesk(W) { const g = new THREE.Group(); W.scene.add(g); g.add(box(2.4, 1.1, 0.8, 0x7a4f2a, 0, 0.55, 0)); g.add(box(2.5, 0.08, 0.9, 0x5a3a22, 0, 1.14, 0)); g.add(plane(0.8, 0.22, chunkyText('GLORIA', 600, 160, '#d9b84a', '#111', 130), 0.6, 0.85, 0.41, false));
  const lp = new THREE.Group(); lp.position.set(-0.8, 1.18, -0.1); g.add(lp); lp.add(cyl(0.12, 0.15, 0.05, 0x2e7a4a, 8)); lp.add(box(0.03, 0.45, 0.03, 0xd9b84a, 0, 0.22, 0)); const sh = cyl(0.1, 0.25, 0.2, 0x2e7a4a, 8, 0, 0.47, 0); lp.add(sh); const lt = new THREE.PointLight(0xffe7a0, 3, 4); lt.position.set(0, 0.3, 0.1); lp.add(lt);
  return g; }
function lbHomeShot(mode) { // 'late' | 'card' | 'cover' | 'fine'
  return () => {
    const W = newWorld({ sky: 0xd9c8a8 }); room(W.scene, 0xe8d8b8, 0x9a6a4a);
    const P = youLB(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g);
    const B = duckBook(1, { dust: true }); P.rArm.userData.end.add(B); B.position.set(-0.05, -0.25, 0.25); B.rotation.set(-0.2, -0.3, 0);
    let L = null; if (mode === 'fine') { L = new THREE.Group(); L.add(plane(0.6, 0.8, textTexture((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '60px Anton'; c.textAlign = 'center'; c.fillText('LATE FEE', w / 2, 90); c.fillStyle = '#d9342b'; c.font = '120px Anton'; c.fillText('$300.11', w / 2, 290); c.fillStyle = '#888'; for (let y = 360; y < 620; y += 40) c.fillRect(40, y, w - 80, 10); }, 400, 640), 0, 0, 0, false)); P.lArm.userData.end.add(L); L.position.set(0.05, -0.35, 0.2); L.rotation.y = 0.3; }
    if (mode === 'late') camLabel(W, 'DUE: 1980', { bg: '#ffffff', fg: '#d9342b' });
    if (mode === 'card') camLabel(W, '46 YEARS LATE', { bg: '#ffffff', fg: '#d9342b' });
    return S(W, (t, d) => {
      P.rArm.rotation.x = -1.3; P.rArm.rotation.z = 0.25; P.mouth.scale.set(1.3, mode === 'fine' ? 3 : 1.2, 1); P.brow(mode === 'fine' ? -0.35 : 0.15);
      if (L) { P.lArm.rotation.x = -1.4; P.lArm.rotation.z = -0.3; }
      if (mode === 'late') look(W.camera, [lerp(1.0, 0.7, t / d), 2.4, lerp(5.0, 4.4, t / d)], [0, 1.6, 0]);
      else if (mode === 'fine') camFace(W, P, t, d, { ang: 0.05, r0: 3.4, r1: 2.8, drop: 0.8 });
      else { const bw = new THREE.Vector3(); B.getWorldPosition(bw); look(W.camera, [bw.x - 0.2, bw.y + 0.15, bw.z + lerp(1.3, 1.0, t / d)], [bw.x, bw.y, bw.z]); }
    });
  };
}
function lbCostumeShot() {
  const W = newWorld({ sky: 0xd9c8a8 }); room(W.scene, 0xe8d8b8, 0x9a6a4a);
  const P = youLB(); duckSuit(P); P.g.position.set(0, 0, 0.6); W.scene.add(P.g);
  return S(W, (t, d) => { P.lArm.rotation.z = -1.0 - sin(t * 12) * 0.5; P.rArm.rotation.z = 1.0 + sin(t * 12) * 0.5; P.g.rotation.y = sin(t * 3) * 0.3; P.mouth.scale.set(1.5, 2, 1); look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(5.6, 5.0, t / d)], [0, 1.5, 0]); });
}
function lbSneakShot() {
  const W = newWorld({ sky: 0x1d2a4a, hemi: 1.5, sun: 0.9, sunColor: 0xaabbff }); W.scene.add(box(60, 0.2, 60, 0x3a5a3a, 0, -0.1, 0));
  const lib = new THREE.Group(); lib.position.set(0, 0, -5); W.scene.add(lib); lib.add(box(8, 4, 3, 0xc9b28a, 0, 2, 0)); lib.add(box(8.6, 0.4, 3.4, 0x8a7a5a, 0, 4.2, 0)); for (let x = -3; x <= 3; x += 1.5) lib.add(cyl(0.22, 0.25, 3.6, 0xeeeeee, 8, x, 1.8, 1.7));
  lib.add(plane(3.6, 0.6, chunkyText('PUBLIC LIBRARY', 1100, 200, '#c9b28a', '#3a2a1a', 150), 0, 3.6, 1.52, false)); const dr = box(1.0, 1.8, 0.05, 0x5a3a22, 0, 0.9, 1.52); lib.add(dr);
  const m = sprite(starTex('#fffbe0'), 1.4); m.position.set(-3, 7, -12); W.scene.add(m);
  const P = youLB(); duckSuit(P); W.scene.add(P.g); const B = duckBook(0.8); P.rArm.userData.end.add(B); B.position.set(0, -0.3, 0.25);
  camLabel(W, '12:00 AM', { bg: '#111111', fg: '#ff3b3b' });
  return S(W, (t, d) => { P.g.position.set(lerp(-2.2, 0.3, t / d), 0, lerp(1.0, -1.6, t / d)); P.g.rotation.y = 2.4; walkCycle(P, t, 7, 0.4); P.g.rotation.z = sin(t * 7) * 0.12; P.rArm.rotation.x = -1.2; P.head.rotation.y = sin(t * 2) * 0.5; look(W.camera, [P.g.position.x + 1.3, 2.5, P.g.position.z + 4.2], [P.g.position.x, 1.5, P.g.position.z - 0.5]); });
}
function lbGloriaShot(mode) { // 'waiting' | 'duck' | 'years' | 'stamp' | 'forehead'
  return () => {
    const W = newWorld({ sky: 0x2a2a4a, hemi: 1.6, sun: 1.0 }); libSet(W, { night: true });
    const D = libDesk(W); D.position.set(0, 0, -0.6);
    const G = gloria(); duckSuit(G, 0xffffff); G.g.position.set(-0.2, 0, -1.4); W.scene.add(G.g);
    const P = youLB(); duckSuit(P); P.g.position.set(0.35, 0, 0.9); P.g.rotation.y = PI; W.scene.add(P.g);
    if (mode === 'waiting' || mode === 'years') P.g.visible = false;
    if (mode === 'duck') { P.g.position.set(1.1, 0, 0.5); P.g.rotation.y = PI + 0.7; }
    let cobs = []; if (mode === 'years') { camLabel(W, '46 YEARS', { bg: '#ffffff', fg: '#111' }); for (let i = 0; i < 3; i++) { const c = box(0.5, 0.02, 0.02, 0xdddddd, 0, 0, 0); c.rotation.z = i * 1.0; G.head.add(c); c.position.set(0.3, 0.75, 0.2); cobs.push(c); } }
    let st = null; if (mode === 'stamp') { st = new THREE.Group(); st.add(box(0.2, 0.3, 0.2, 0x7a4f2a, 0, 0.15, 0)); st.add(box(0.3, 0.08, 0.25, 0x222222, 0, -0.04, 0)); W.scene.add(st); }
    let mark = null; if (mode === 'forehead') { mark = plane(0.32, 0.13, chunkyText('DUE: JAN 4', 500, 200, '#ffd21f', '#d9342b', 120), 0, 0.53, 0.3, true); P.head.add(mark); mark.position.set(0, 0.48, 0.345); }
    return S(W, (t, d) => {
      G.brow(mode === 'waiting' ? 0 : 0.4); G.mouth.scale.set(1.2, 0.5, 1);
      if (mode === 'waiting') { G.g.position.set(-0.2, -0.5, -1.2); sitPose(G); G.g.position.y = -0.5; G.head.rotation.y = 0.2; look(W.camera, [lerp(-0.4, -0.2, t / d), 2.4, lerp(4.4, 3.8, t / d)], [0, 1.4, -0.8]); }
      if (mode === 'duck') { const k = ease(clamp(t / 0.6)); G.g.position.y = lerp(-0.5, 0, k); G.lArm.rotation.z = -1.2 - sin(t * 10) * 0.3; G.rArm.rotation.z = 1.2 + sin(t * 10) * 0.3; P.mouth.scale.set(1.5, 3, 1); look(W.camera, [lerp(-1.0, -0.8, t / d), 2.5, lerp(3.4, 3.0, t / d)], [0.2, 1.8, -0.8]); }
      if (mode === 'years') camFace(W, G, t, d, { ang: 0.2, r0: 3.6, r1: 3.0, up: 0.35, drop: 0.35 });
      if (mode === 'stamp') { G.g.position.set(0.0, 0, -0.1); G.rArm.rotation.x = -2.0; const h = headPos(P); const k = clamp((t % 0.8) / 0.4); st.position.set(h.x, h.y + 0.25 + 0.6 * Math.abs(1 - k * 2), h.z - 0.35); st.rotation.x = -1.4; P.mouth.scale.set(1.4, 2.2, 1); P.brow(-0.3); look(W.camera, [h.x + 3.0, h.y + 0.3, h.z - 0.6], [h.x - 0.3, h.y - 0.3, h.z - 0.6]); }
      if (mode === 'forehead') { P.g.rotation.y = 0; P.g.position.set(0, 0, 0.8); P.mouth.scale.set(1, 0.5, 1); P.brow(0.3); P.eyes.forEach(e => e.scale.y = 0.6); P.noBlink = true; camFace(W, P, t, d, { ang: 0.15, r0: 2.6, r1: 2.1, drop: 0.3, up: 0.15 }); }
    });
  };
}
function lbShelfShot(mode) { // 'live' | 'D' | 'final'
  return () => {
    const W = newWorld({ sky: 0xd9c8a8 }); room(W.scene, 0xd9c8a8, 0x6b4a2e, 14, false);
    const sh = new THREE.Group(); sh.position.set(0, 0, -1.6); W.scene.add(sh); sh.add(box(5, 4.6, 0.9, 0x5a3a22, 0, 2.3, -0.2));
    const r = rng(3); for (const y of [0.3, 1.8, 3.3]) { sh.add(box(4.8, 0.08, 0.9, 0x7a4f2a, 0, y, 0.25)); for (let bx = -2.3; bx < 2.3; bx += 0.14) { if (y === 1.8 && bx > 0.3 && bx < 2.25) continue; const h = 0.8 + r() * 0.4; sh.add(box(0.12, h, 0.6, [0xd9342b, 0x3b6fd6, 0x2e7a4a, 0xffd21f, 0x8e6bbf][Math.floor(r() * 5)], bx, y + 0.04 + h / 2, 0.2)); } }
    sh.add(plane(0.6, 0.5, chunkyText('D', 300, 250, '#fff7e0', '#111', 220), 1.3, 1.5, 0.71, false));
    const P = youLB(); duckSuit(P); P.g.scale.setScalar(0.48); P.g.rotation.z = PI / 2; P.g.position.set(1.95, 1.84 + 0.18, -1.35); W.scene.add(P.g);
    const mark = plane(0.32, 0.13, chunkyText('DUE: JAN 4', 500, 200, '#ffd21f', '#d9342b', 120), 0, 0.53, 0.3, true); P.head.add(mark);
    return S(W, (t, d) => {
      P.mouth.scale.set(1, 0.5, 1); P.brow(0.35); P.head.rotation.x = 0;
      if (mode === 'live') look(W.camera, [lerp(1.4, 1.2, t / d), 2.4, lerp(3.6, 3.0, t / d)], [1.2, 2.0, -1.4]);
      else if (mode === 'D') look(W.camera, [1.05, 2.0, lerp(0.8, 0.5, t / d)], [1.05, 1.85, -1.6]);
      else look(W.camera, [0.85, 2.25, lerp(0.0, 1.4, ease(t / d))], [0.9, 2.05, -1.35]);
    });
  };
}
videos.library = [
  { at: 0, build: lbHomeShot('late') }, { at: 2, build: lbHomeShot('card') }, { at: 3, build: lbHomeShot('cover') }, { at: 6, build: lbHomeShot('fine') },
  { at: 9, build: dramaticPush(W => { room(W.scene, 0xe8d8b8, 0x9a6a4a); const P = youLB(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 12, build: lbCostumeShot }, { at: 13, build: lbSneakShot }, { at: 15, build: lbGloriaShot('waiting') }, { at: 18, build: lbGloriaShot('duck') }, { at: 20, build: lbGloriaShot('years') },
  { at: 23, build: lbGloriaShot('stamp') }, { at: 24, build: lbGloriaShot('forehead') }, { at: 27, build: lbShelfShot('live') }, { at: 29, build: lbShelfShot('D') }, { at: 31, build: lbShelfShot('final') },
];

/* =========================== PIZZA (video 16, start at the ending) =========================== */
function youPZ() {
  const P = person({ shirt: 0xff6f91, pants: 0x2e5a3a, hair: 0x111111, skin: 0x8d5524, shoe: 0xffffff, brow: 0x111111 });
  P.head.add(box(0.7, 0.3, 0.7, 0x111111, 0, 0.66, -0.02)); return P;
}
function marco() {
  const P = person({ shirt: 0xffffff, pants: 0x333333, hair: 0x3a2414, skin: 0xf0c8a0, shoe: 0x111111, brow: 0x3a2414 });
  P.head.add(box(0.4, 0.07, 0.05, 0x3a2414, 0, 0.21, 0.31)); P.head.add(cyl(0.3, 0.26, 0.4, 0xffffff, 10, 0, 0.85, 0)); P.head.add(blob(0.36, 0xffffff, 0, 1.08, 0));
  P.torso.add(box(0.6, 0.75, 0.02, 0xd9342b, 0, 0.4, 0.215));
  for (const x of [-0.12, 0.12]) P.head.add(box(0.12, 0.05, 0.02, 0x7a5a8a, x, 0.29, 0.3));
  return P;
}
function steve() {
  const P = person({ shirt: 0xd9342b, pants: 0x26355e, hair: 0xd9b84a, skin: 0xf1c27d, shoe: 0x111111, cap: 0xd9342b });
  const t = nameTag('STEVE', 0.3, 0.2); t.position.set(-0.2, 0.62, 0.22); P.torso.add(t); return P;
}
function toppings(P, lvl) { // 1 sauce, 2 cheese, 3 olives(n), pineapple with 3
  const L = []; const add = (par, m) => { par.add(m); L.push(m); return m; };
  if (lvl >= 1) { add(P.torso, box(0.78, 0.8, 0.05, 0xc0281b, 0, 0.42, 0.23)); for (const lg of [P.lLeg, P.rLeg]) add(lg, box(0.29, 0.8, 0.05, 0xc0281b, 0, -0.45, 0.16)); }
  if (lvl >= 2) { for (const [x, y] of [[-0.2, 0.6], [0.15, 0.35], [0.1, 0.7], [-0.15, 0.2]]) add(P.torso, box(0.3, 0.22, 0.03, 0xffe08a, x, y, 0.265)); for (const lg of [P.lLeg, P.rLeg]) add(lg, box(0.22, 0.4, 0.03, 0xffe08a, 0, -0.35, 0.195)); }
  const ol = [];
  if (lvl >= 3) { const pos = [[-0.25, 0.7], [0.2, 0.62], [0, 0.45], [-0.22, 0.3], [0.24, 0.2], [0.05, 0.12]]; pos.forEach(([x, y]) => { const o = cyl(0.06, 0.06, 0.03, 0x111111, 8, x, y, 0.29); o.rotation.x = PI / 2; P.torso.add(o); ol.push(o); });
    for (const lg of [P.lLeg, P.rLeg]) { const o = cyl(0.06, 0.06, 0.03, 0x111111, 8, 0, -0.5, 0.22); o.rotation.x = PI / 2; lg.add(o); ol.push(o); }
    const o9 = cyl(0.06, 0.06, 0.03, 0x111111, 8, 0, 0.45, 0.3); o9.rotation.x = PI / 2; P.head.add(o9); ol.push(o9);
    for (const [x, y] of [[0.25, 0.5], [-0.1, 0.55], [0.0, 0.25]]) P.torso.add(box(0.08, 0.08, 0.06, 0xffd21f, x, y, 0.28)); }
  return { L, ol };
}
function pizzaBox() { const g = new THREE.Group(); g.add(box(1.7, 0.1, 3.0, 0xd8b98a, 0, 0.05, 0)); for (const [w, d, x, z] of [[1.7, 0.08, 0, 1.5], [1.7, 0.08, 0, -1.5], [0.08, 3.0, 0.85, 0], [0.08, 3.0, -0.85, 0]]) g.add(box(w, 0.25, d, 0xd8b98a, x, 0.15, z));
  const lid = new THREE.Group(); lid.position.set(0, 0.25, -1.5); g.add(lid); const lp = box(1.7, 0.08, 3.0, 0xd8b98a, 0, 0, -1.5); lid.add(lp); lid.rotation.x = -1.2;
  const lg = plane(1.2, 0.6, chunkyText("MARCO'S", 700, 350, '#d8b98a', '#d9342b', 180), 0, -0.05, -1.5, false); lg.rotation.x = PI / 2; lid.add(lg); return g; }
function lyingPizzaYou(W) { const P = youPZ(); toppings(P, 3); P.g.rotation.x = -PI / 2; P.g.position.set(0, 0.34, 1.05); W.scene.add(P.g); return P; }
function pzBoxShot(mode) { // 'open' | 'rewind' | 'final'
  return () => {
    const W = newWorld({ sky: 0xe8dcc6 }); room(W.scene);
    const B = pizzaBox(); W.scene.add(B); const P = lyingPizzaYou(W);
    return S(W, (t, d) => {
      const k = ease(t / d); P.mouth.scale.set(1.2, mode === 'final' ? 0.5 : 1.6, 1); P.brow(mode === 'final' ? 0.35 : -0.1); P.mouth.rotation.z = mode === 'final' ? 0.2 : 0;
      if (mode === 'final') look(W.camera, [0.0, lerp(3.2, 2.2, k), lerp(0.9, 0.0, k)], [0, 0.4, -1.0]);
      else look(W.camera, [lerp(0.6, 0.3, k), lerp(3.6, 3.0, k), lerp(2.6, 1.8, k)], [0, 0.3, -0.3]);
      if (mode === 'rewind') return { rewind: true, tint: 'rgba(40,60,120,0.2)' };
    });
  };
}
function pzCouchShot(mode) { // 'order' | 'large' | 'toppings' | 'wait'
  return () => {
    const W = newWorld({ sky: 0xe8dcc6 }); room(W.scene);
    const C = couch(0x8e6bbf); C.position.set(0, 0, -1.6); W.scene.add(C);
    const P = youPZ(); sitPose(P); P.g.position.set(0.2, -0.05, -1.5); W.scene.add(P.g);
    const ph = box(0.12, 0.22, 0.03, 0x111111); P.rArm.userData.end.add(ph); ph.position.set(0, -0.12, 0.12);
    const dg = dog(0x6b8e2a); dg.position.set(-1.4, 0, -0.6); dg.rotation.y = 0.6; W.scene.add(dg); const nt = nameTag('PICKLES', 0.3, 0.2); nt.position.set(0, 0.6, 0.54); dg.add(nt);
    if (mode === 'large') camLabel(W, 'LARGE', { bg: '#ffd21f' });
    if (mode === 'toppings') camLabel(W, 'PINEAPPLE + 9 OLIVES', { bg: '#ffffff', fg: '#2e5a3a', size: 0.1 });
    let lab = null; if (mode === 'wait') lab = dynLabel(W, '0 MIN', { bg: '#ffffff', fg: '#d9342b' });
    return S(W, (t, d) => {
      P.rArm.rotation.x = -1.3; P.head.rotation.x = 0.25;
      if (lab) { lab.userData.set(Math.min(52, Math.floor(40 + 12 * t / (d * 0.8))) + ' MIN'); P.brow(0.4); P.mouth.scale.set(1.3, 0.5, 1); P.lLeg.rotation.x = -PI / 2 + Math.abs(sin(t * 12)) * 0.3; P.head.rotation.x = 0; }
      else { P.mouth.scale.set(1.4, 1.4, 1); P.brow(-0.15); }
      if (mode === 'order') look(W.camera, [lerp(1.4, 1.1, t / d), 2.2, lerp(3.4, 2.9, t / d)], [-0.2, 1.3, -1.4]);
      else camFace(W, P, t, d, { ang: 0.3, r0: 3.0, r1: 2.5, drop: 0.6 });
    });
  };
}
function pizzaShop(W) {
  room(W.scene, 0xf6e1c0, 0x8a3a2a, 14, false);
  for (let x = -5; x < 5; x += 0.5) for (let z = -2.8; z < 5; z += 0.5) if ((Math.round(x * 2) + Math.round(z * 2)) % 2 === 0) W.scene.add(box(0.5, 0.01, 0.5, 0xeeeeee, x + 0.25, 0.005, z + 0.25));
  const ov = new THREE.Group(); ov.position.set(-2.3, 0, -2.2); W.scene.add(ov); ov.add(box(2.2, 1.0, 1.4, 0x9a5a3a, 0, 0.5, 0)); const dm = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 6, 0, PI * 2, 0, PI / 2), mat(0xb0603a)); dm.position.y = 1.0; ov.add(dm);
  const mo = new THREE.Mesh(new THREE.CircleGeometry(0.45, 10, 0, PI), new THREE.MeshBasicMaterial({ color: 0xff7a1f })); mo.position.set(0, 1.0, 1.0); ov.add(mo);
  W.scene.add(box(4.2, 1.1, 1.0, 0x2e7a4a, 0.6, 0.55, -0.4)); W.scene.add(box(4.3, 0.1, 1.1, 0xeeeeee, 0.6, 1.15, -0.4));
  W.scene.add(plane(3.0, 0.8, chunkyText("MARCO'S PIZZA", 1100, 300, '#d9342b', '#fff', 180), 1.0, 3.8, -2.88, false));
  W.scene.add(plane(1.4, 1.0, chunkyText('OPEN 24/7', 600, 420, '#ffffff', '#2e7a4a', 140), 2.9, 2.6, -2.88, false));
}
function pzWalkShot() {
  const W = newWorld({ sky: 0x2a3a6a, hemi: 1.8, sun: 1.0 }); W.scene.add(box(60, 0.2, 60, 0x555a60, 0, -0.1, 0)); W.scene.add(box(60, 0.05, 3, 0x777c82, 0, 0.02, 1.2));
  const sh = new THREE.Group(); sh.position.set(2.5, 0, -3); W.scene.add(sh); sh.add(box(4, 3, 2, 0xf6e1c0, 0, 1.5, 0)); sh.add(box(4.2, 0.6, 0.3, 0xd9342b, 0, 3.0, 1.1));
  sh.add(plane(3.4, 0.5, chunkyText("MARCO'S PIZZA", 1100, 160, '#d9342b', '#fff', 130), 0, 3.0, 1.26, false)); const wn = box(2.2, 1.2, 0.05, 0xfff3a0, -0.6, 1.4, 1.01); wn.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); sh.add(wn);
  const P = youPZ(); W.scene.add(P.g); P.g.rotation.y = PI / 2;
  return S(W, (t, d) => { P.g.position.set(lerp(-3, 0.8, t / d), 0, 1.0); walkCycle(P, t, 12, 0.8); P.brow(0.35); P.mouth.scale.set(1.3, 0.5, 1); look(W.camera, [P.g.position.x - 0.5, 2.2, 5.6], [P.g.position.x + 0.6, 1.6, 0]); });
}
function pzCounterShot(mode) { // 'lie' | 'show' | 'marco' | 'sauce' | 'cheese' | 'olives'
  return () => {
    const W = newWorld({ sky: 0xf6e1c0 }); pizzaShop(W);
    const lvl = { sauce: 1, cheese: 2, olives: 3 }[mode] ?? 0;
    const P = youPZ(); const wr = new THREE.Group(); wr.rotation.y = PI / 2; wr.position.set(-0.1, 1.42, -0.4); W.scene.add(wr); wr.add(P.g); P.g.rotation.x = -PI / 2; P.g.position.set(0, 0, 1.2); const T = toppings(P, lvl);
    const M = marco(); M.g.position.set(0.6, 0, -1.4); W.scene.add(M.g);
    let lab = null, lad = null;
    if (mode === 'marco') camLabel(W, 'SHIFT #14', { bg: '#ffffff', fg: '#d9342b' });
    if (mode === 'olives') lab = dynLabel(W, 'OLIVES: 0', { bg: '#111111', fg: '#ffffff' });
    if (mode === 'sauce') { lad = new THREE.Group(); lad.add(box(0.05, 0.5, 0.05, 0x999999, 0, 0.25, 0)); lad.add(cyl(0.12, 0.08, 0.08, 0x999999, 8, 0, 0, 0)); M.rArm.userData.end.add(lad); lad.position.set(0, -0.15, 0.2); }
    return S(W, (t, d) => {
      M.brow(0.2); M.mouth.scale.set(1, 0.5, 1); M.eyes.forEach(e => e.scale.y = 0.55); M.noBlink = true; M.head.rotation.x = 0.3;
      if (mode === 'lie' || mode === 'show') { P.lArm.rotation.z = -1.4; P.rArm.rotation.z = 1.4; P.mouth.scale.set(1.5, 1.8, 1); }
      else { P.mouth.scale.set(1.3, 2.2, 1); P.brow(-0.25); }
      if (mode !== 'lie' && mode !== 'marco') { M.rArm.rotation.x = -1.2 + sin(t * 8) * 0.25; M.lArm.rotation.x = -1.0; }
      if (lab) { const n = Math.min(9, Math.floor(1 + 9 * t / (d * 0.8))); lab.userData.set('OLIVES: ' + n); T.ol.forEach((o, i) => o.visible = i < n); }
      if (mode === 'lie') look(W.camera, [lerp(2.4, 2.0, t / d), 2.6, lerp(4.4, 3.8, t / d)], [0.0, 1.4, -0.6]);
      else if (mode === 'marco') camFace(W, M, t, d, { ang: -0.2, r0: 2.8, r1: 2.3 });
      else if (mode === 'show') look(W.camera, [-0.6, 3.6, lerp(2.2, 1.9, t / d)], [-0.6, 1.4, -0.45]);
      else look(W.camera, [lerp(2.0, 1.7, t / d), 3.0, lerp(0.6, 0.4, t / d)], [-0.5, 1.4, -0.5]);
    });
  };
}
function streetPZ(W) { W.scene.add(box(60, 0.2, 60, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(60, 0.05, 4, 0x444a50, 0, 0.02, 0)); for (let x = -20; x < 20; x += 2) W.scene.add(box(0.9, 0.06, 0.12, 0xffffff, x, 0.03, 0)); for (const x of [-8, -3, 3, 9]) W.scene.add(tree(x, -4, 1.3)); }
function pzCarShot(mode) { // 'steve' | 'drive'
  return () => {
    const W = newWorld(); streetPZ(W);
    const c = car(0xffd21f); W.scene.add(c); const bx = new THREE.Group(); bx.add(box(1.7, 0.25, 3.0, 0xd8b98a)); bx.add(plane(1.0, 0.5, chunkyText("MARCO'S", 600, 300, '#d8b98a', '#d9342b', 150), 0, 0.13, 0, false)).children.at(-1).rotation.x = -PI / 2; bx.position.y = 1.6; c.add(bx);
    const ft = youPZ(); ft.g.scale.setScalar(0.35); ft.g.rotation.x = -PI / 2; ft.g.position.set(0, 1.75, 1.0); c.add(ft.g); toppings(ft, 3);
    const St = steve(); W.scene.add(St.g);
    return S(W, (t, d) => {
      if (mode === 'steve') { c.position.set(0.6, 0, -0.8); c.rotation.y = PI / 2; St.g.position.set(-1.2, 0, 1.0); St.g.rotation.y = 0.4; St.rArm.rotation.z = 2.4 + sin(t * 8) * 0.2; St.mouth.scale.set(1.6, 2, 1); look(W.camera, [lerp(-1.0, -0.8, t / d), 2.3, lerp(5.4, 4.8, t / d)], [-0.5, 1.4, 0]); }
      else { St.g.visible = false; c.rotation.y = PI / 2; c.position.set(lerp(-4, 4, t / d), 0, 0.6); look(W.camera, [c.position.x - 1.5, 3.2, 6.4], [c.position.x, 1.2, 0.6]); }
    });
  };
}
function pzDoorShot(mode) { // 'arrive' | 'pickles' | 'tip'
  return () => {
    const W = newWorld(); outside(W.scene); const H = house(0xb5d0e8); H.position.set(0, 0, -3.5); W.scene.add(H);
    const St = steve(); St.g.position.set(0.9, 0, 0.6); St.g.rotation.y = -2.6; W.scene.add(St.g);
    const bx = new THREE.Group(); bx.add(box(1.0, 0.18, 1.6, 0xd8b98a)); St.g.add(bx); bx.position.set(0, 1.4, 0.55);
    const D = dog(0x6b8e2a); D.position.set(-0.2, 0, -1.4); D.rotation.y = 0.6; W.scene.add(D); const nt = nameTag('PICKLES', 0.3, 0.2); nt.position.set(0, 0.6, 0.54); D.add(nt);
    const ms = []; if (mode === 'tip') for (let i = 0; i < 3; i++) { const m = money(0.8); W.scene.add(m); ms.push(m); }
    if (mode === 'tip') camLabel(W, 'TIP: $11', { bg: '#6ad36a', fg: '#fff' });
    return S(W, (t, d) => {
      D.userData.tail.rotation.y = sin(t * 20) * 0.6; St.mouth.scale.set(1.3, mode === 'arrive' ? 1 : 2.5, 1); St.lArm.rotation.x = St.rArm.rotation.x = -1.4;
      ms.forEach((m, i) => { const k = clamp((t - i * 0.3) / 0.8); m.position.set(lerp(0.0, 0.7, k), lerp(0.95, 1.4, k) + sin(k * PI) * 0.3, lerp(-0.85, 0.3, k)); m.rotation.y = k * 3; });
      if (mode === 'arrive') look(W.camera, [lerp(2.6, 2.2, t / d), 2.4, lerp(4.0, 3.4, t / d)], [0.2, 1.3, -1.0]);
      else look(W.camera, [lerp(-1.6, -1.3, t / d), 1.6, lerp(1.8, 1.4, t / d)], [0.0, 0.9, -1.0]);
    });
  };
}
videos.pizza = [
  { at: 0, build: pzBoxShot('open') }, { at: 2, build: pzBoxShot('rewind') }, { at: 3, build: pzCouchShot('order') }, { at: 4, build: pzCouchShot('large') }, { at: 5, build: pzCouchShot('toppings') }, { at: 7, build: pzCouchShot('wait') },
  { at: 9, build: dramaticPush(W => { room(W.scene); const P = youPZ(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 12, build: pzWalkShot }, { at: 14, build: pzCounterShot('lie') }, { at: 16, build: pzCounterShot('show') }, { at: 17, build: pzCounterShot('marco') },
  { at: 19, build: pzCounterShot('sauce') }, { at: 21, build: pzCounterShot('cheese') }, { at: 22, build: pzCounterShot('olives') },
  { at: 24, build: pzCarShot('steve') }, { at: 25, build: pzCarShot('drive') }, { at: 26, build: pzDoorShot('arrive') }, { at: 27, build: pzDoorShot('pickles') }, { at: 28, build: pzDoorShot('tip') },
  { at: 30, build: pzBoxShot('open') }, { at: 32, build: pzBoxShot('final') },
];

/* =========================== GYM / PEDRO (video 17, time skips) =========================== */
function youGY() {
  const P = person({ shirt: 0x2ec4b6, pants: 0x333333, hair: 0x5a3a22, skin: 0xe0ac69, shoe: 0xffffff, brow: 0x3a2414 });
  P.head.add(box(0.64, 0.09, 0.64, 0xd9342b, 0, 0.5, 0)); return P;
}
function pedro(s = 1) {
  const g = new THREE.Group(); const bar = cyl(0.04, 0.04, 0.6, 0x999999, 8); bar.rotation.z = PI / 2; g.add(bar);
  for (const x of [-0.25, 0.25]) { const p = cyl(0.16, 0.16, 0.12, 0x333333, 6, x, 0, 0); p.rotation.z = PI / 2; g.add(p); }
  const fx = 0.32;
  const face = new THREE.Group(); face.position.set(fx, 0, 0); face.rotation.y = PI / 2; g.add(face);
  googly(face, -0.06, 0.04, 0.0, 0.05); googly(face, 0.06, 0.04, 0.0, 0.05); face.add(box(0.14, 0.03, 0.02, 0x3a2414, 0, -0.04, 0.01));
  const t = plane(0.2, 0.08, chunkyText('PEDRO', 300, 120, '#ffd21f', '#111', 100), 0, 0.06, 0.045, false); g.add(t);
  g.scale.setScalar(s); return g;
}
function holdPedro(P) { const D = pedro(1); P.lArm.userData.end.add(D); D.position.set(0, -0.12, 0.05); D.rotation.y = -PI / 2; return D; }
function bigArm(P, k) { P.lArm.scale.set(lerp(1, 2.6, k), lerp(1, 1.12, k), lerp(1, 2.4, k)); P.lArm.position.x = -0.47 - 0.3 * k; P.rArm.scale.set(lerp(1, 0.35, k), lerp(1, 1.15, k), lerp(1, 0.35, k)); }
function gymHome(W) { room(W.scene, 0xcfe3c8, 0x9a6a4a); const mr = new THREE.Group(); mr.position.set(1.8, 0, -2.6); W.scene.add(mr); mr.add(box(1.2, 2.4, 0.08, 0x6e4a2a, 0, 1.4, 0)); const gl = box(1.0, 2.2, 0.02, 0xbfe3ff, 0, 1.4, 0.05); gl.material = new THREE.MeshBasicMaterial({ color: 0xcfeaff }); mr.add(gl); }
function gyMirrorShot(mode) { // 'want' | 'day30' | 'noodle'
  return () => {
    const W = newWorld({ sky: 0xcfe3c8 }); gymHome(W);
    const P = youGY(); P.g.position.set(0.2, 0, 0.6); P.g.rotation.y = -0.3; W.scene.add(P.g);
    if (mode !== 'want') { bigArm(P, 1); holdPedro(P); }
    if (mode === 'day30') camLabel(W, 'DAY 30', { bg: '#ffffff', fg: '#2e7a4a' });
    return S(W, (t, d) => {
      if (mode === 'want') { P.lArm.rotation.z = -1.4; P.rArm.rotation.z = 1.4; P.lArm.rotation.x = P.rArm.rotation.x = -0.2 + sin(t * 6) * 0.15; P.mouth.scale.set(1.2, 0.6, 1); P.brow(0.3); look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(4.6, 4.0, t / d)], [0.3, 1.6, 0]); }
      else if (mode === 'day30') { P.lArm.rotation.z = -1.0; P.lArm.rotation.x = -0.6 + sin(t * 4) * 0.2; P.mouth.scale.set(1.8, 2, 1); P.brow(-0.3); look(W.camera, [lerp(0.6, 0.3, t / d), 2.3, lerp(5.6, 5.0, t / d)], [0.0, 1.5, 0]); }
      else { P.rArm.rotation.z = 0.15 + sin(t * 8) * 0.25; P.mouth.scale.set(1.2, 0.5, 1); P.brow(0.4); P.head.rotation.y = -0.6; P.head.rotation.x = 0.3; look(W.camera, [lerp(2.3, 2.0, t / d), 2.6, lerp(4.6, 4.1, t / d)], [0.4, 1.7, 0.6]); }
    });
  };
}
function gyStoreShot(mode) { // 'buy' | 'name' | 'eight'
  return () => {
    const W = newWorld({ sky: 0xdfe6ee }); room(W.scene, 0xdfe6ee, 0x9aa0a6, 14, false);
    W.scene.add(plane(2.6, 0.7, chunkyText('SWOLE MART', 1000, 260, '#111111', '#ffd21f', 180), 0, 3.8, -2.88, false));
    const rack = new THREE.Group(); rack.position.set(0, 0, -2.2); W.scene.add(rack); rack.add(box(3.6, 0.1, 0.8, 0x333333, 0, 0.9, 0)); for (let i = 0; i < 6; i++) { const d = pedro(0.8 + i * 0.1); d.position.set(-1.4 + i * 0.56, 1.05 + i * 0.01, 0); rack.add(d); }
    const P = youGY(); P.g.position.set(0.2, 0, 0.4); W.scene.add(P.g); let D = holdPedro(P);
    if (mode !== 'buy') { D.visible = false; D = pedro(1.3); D.rotation.y = -PI / 2; D.position.set(0.1, 1.75, 1.3); W.scene.add(D); }
    const hf = mode === 'name' ? floatHearts(W, 3, 0, 0, 0, 0.3) : null;
    if (mode === 'eight') camLabel(W, '8 LBS', { bg: '#ffd21f' });
    return S(W, (t, d) => {
      P.lArm.rotation.x = -1.5; P.lArm.rotation.z = 0.2; P.mouth.scale.set(1.7, 2, 1); P.brow(-0.2); P.head.rotation.y = -0.3;
      const dw = new THREE.Vector3(); D.getWorldPosition(dw); if (hf) hf(t, dw.x, dw.y + 0.2, dw.z);
      if (mode === 'buy') look(W.camera, [lerp(0.8, 0.5, t / d), 2.3, lerp(4.6, 4.0, t / d)], [0, 1.6, 0]);
      else look(W.camera, [dw.x + 0.3, dw.y + 0.35, dw.z + lerp(1.9, 1.6, t / d)], [dw.x, dw.y + 0.1, dw.z]);
    });
  };
}
function gyWalkShot() {
  const W = newWorld(); outside(W.scene); const H = house(); H.position.set(3, 0, -6); W.scene.add(H);
  const P = youGY(); W.scene.add(P.g); P.g.rotation.y = PI / 2; holdPedro(P);
  return S(W, (t, d) => { P.g.position.set(lerp(-2.5, 1.5, t / d), 0, 0.5); walkCycle(P, t, 10, 0.6); P.lArm.rotation.x = -0.3; P.mouth.scale.set(1.5, 1.2, 1); look(W.camera, [P.g.position.x + 0.3, 2.1, 5.2], [P.g.position.x, 1.5, 0]); });
}
function gyWorkShot() {
  const W = newWorld({ sky: 0xdfe6ee }); room(W.scene, 0xdfe6ee, 0x6a7a8a);
  W.scene.add(box(2.2, 0.08, 1.0, 0xc49a62, 0, 1.0, -0.6)); for (const [x, z] of [[-1, -1], [1, -1], [-1, -0.2], [1, -0.2]]) W.scene.add(box(0.06, 1.0, 0.06, 0x555555, x, 0.5, z));
  W.scene.add(box(0.8, 0.5, 0.05, 0x222222, 0, 1.4, -0.9)); const sc = box(0.7, 0.4, 0.02, 0x7fc8ff, 0, 1.4, -0.87); sc.material = new THREE.MeshBasicMaterial({ color: 0x7fc8ff }); W.scene.add(sc);
  const P = youGY(); sitPose(P); P.g.position.set(0, -0.45, 0.2); P.g.rotation.y = PI; W.scene.add(P.g); holdPedro(P);
  const C = person({ shirt: 0xffffff, pants: 0x333333, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: 0x111111 }); C.torso.add(box(0.1, 0.5, 0.02, 0x3b6fd6, 0, 0.5, 0.215)); C.g.position.set(1.6, 0, 0.2); C.g.rotation.y = -1.1; W.scene.add(C.g);
  camLabel(W, 'DAY 1', { bg: '#ffffff', fg: '#2e7a4a' });
  return S(W, (t, d) => { P.lArm.rotation.x = -0.8; P.rArm.rotation.x = -1.3 + Math.abs(sin(t * 18)) * 0.15; P.head.rotation.y = -0.5; C.mouth.scale.set(1, 0.4, 1); C.brow(0.35); C.noBlink = true; look(W.camera, [lerp(1.9, 1.6, t / d), 2.3, lerp(-2.0, -1.7, t / d)], [0.4, 1.4, 0.1]); });
}
function mom() { return person({ shirt: 0x8e6bbf, pants: 0x8e6bbf, hair: 0xcccccc, skin: 0xe0ac69, shoe: 0x5a3a22, dress: true, bun: true }); }
function cake() { const g = new THREE.Group(); g.add(cyl(0.35, 0.35, 0.3, 0xff9ab8, 14, 0, 0.15, 0)); g.add(cyl(0.36, 0.36, 0.06, 0xffffff, 14, 0, 0.3, 0)); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; g.add(cyl(0.015, 0.015, 0.15, 0x6ad36a, 6, Math.cos(a) * 0.2, 0.4, sin(a) * 0.2)); const f = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 6), new THREE.MeshBasicMaterial({ color: 0xffb21f })); f.position.set(Math.cos(a) * 0.2, 0.5, sin(a) * 0.2); g.add(f); } return g; }
function gyMomShot(mode) { // 'arrive' | 'likes'
  return () => {
    const W = newWorld({ sky: 0xf3e3b8 }); room(W.scene, 0xf3d9e8, 0x9a6a4a);
    W.scene.add(cyl(0.9, 0.9, 0.08, 0xffffff, 14, 0, 0.95, -1.4)); W.scene.add(cyl(0.15, 0.2, 0.9, 0x7a4f2a, 8, 0, 0.45, -1.4)); const ck = cake(); ck.position.set(0, 1.0, -1.4); W.scene.add(ck);
    W.scene.add(plane(2.4, 0.6, chunkyText('HAPPY 70TH MOM', 1000, 250, '#ff6f91', '#fff', 150), 0, 3.4, -2.88, false));
    const M = mom(); M.g.position.set(-0.8, 0, -0.4); M.g.rotation.y = 0.5; W.scene.add(M.g);
    const P = youGY(); P.g.position.set(0.9, 0, 0.2); P.g.rotation.y = -0.6; W.scene.add(P.g);
    let D = null, hf = null;
    if (mode === 'arrive') { D = holdPedro(P); camLabel(W, 'DAY 12', { bg: '#ffffff', fg: '#2e7a4a' }); }
    else { D = pedro(1); M.lArm.userData.end.add(D); D.position.set(0.15, -0.15, 0.2); hf = floatHearts(W, 3, -0.6, 2.6, -0.2, 0.3); }
    return S(W, (t, d) => {
      if (hf) hf(t);
      if (mode === 'arrive') { P.lArm.rotation.x = -1.4; P.mouth.scale.set(1.6, 1.6, 1); M.mouth.scale.set(1.2, 2, 1); M.brow(-0.2); look(W.camera, [lerp(0.4, 0.2, t / d), 2.4, lerp(5.0, 4.4, t / d)], [0, 1.5, -0.5]); }
      else { M.lArm.rotation.x = -1.6; M.rArm.rotation.x = -1.2; M.rArm.rotation.z = -0.4; M.mouth.scale.set(1.6, 1.5, 1); M.blink(t); P.mouth.scale.set(1.1, 0.5, 1); P.brow(0.4); P.mouth.rotation.z = 0.2; look(W.camera, [lerp(0.1, 0.0, t / d), 2.5, lerp(4.6, 4.0, t / d)], [0.0, 1.7, -0.2]); }
    });
  };
}
function gyCircleShot() {
  const W = newWorld(); outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); for (const [x, z] of [[-4, -5], [4, -6], [0, -9]]) W.scene.add(tree(x, z, 1.4));
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.7, 32), new THREE.MeshLambertMaterial({ color: 0x8a6a3a })); ring.rotation.x = -PI / 2; ring.position.y = 0.01; W.scene.add(ring);
  const P = youGY(); bigArm(P, 1); holdPedro(P); W.scene.add(P.g);
  camLabel(W, 'DAY 50', { bg: '#ffffff', fg: '#2e7a4a' });
  return S(W, (t, d) => { const a = t * 1.4; P.g.position.set(Math.cos(a) * 1.5, 0, sin(a) * 1.5); P.g.rotation.y = -a + PI; P.g.rotation.z = -0.15; walkCycle(P, t, 9, 0.5); P.lArm.rotation.x = 0; P.mouth.scale.set(1.2, 0.6, 1); P.brow(0.3); look(W.camera, [lerp(0.5, 0.3, t / d), 4.6, lerp(6.2, 5.6, t / d)], [0, 0.8, 0]); });
}
function dateLady() { const P = person({ shirt: 0xd9342b, pants: 0xd9342b, hair: 0x111111, skin: 0xc68642, shoe: 0x111111, dress: true, longHair: true }); return P; }
function restaurant(W) { room(W.scene, 0x5a2a3a, 0x3a2a2a, 14, false); W.scene.add(cyl(0.8, 0.8, 0.06, 0xffffff, 14, 0, 0.95, 0)); W.scene.add(cyl(0.12, 0.2, 0.92, 0x333333, 8, 0, 0.46, 0));
  W.scene.add(cyl(0.04, 0.04, 0.25, 0xffffff, 6, 0, 1.1, 0)); const f = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 6), new THREE.MeshBasicMaterial({ color: 0xffb21f })); f.position.set(0, 1.27, 0); W.scene.add(f);
  W.scene.add(plane(2.0, 0.6, chunkyText('LA FANCY', 800, 240, '#5a2a3a', '#ffd21f', 170), 0, 3.6, -2.88, false)); for (const x of [-3, 3]) W.scene.add(blob(0.6, 0x3f9e3f, x, 0.6, -2.4)); }
function gyDateShot(mode) { // 'date' | 'leaves' | 'final'
  return () => {
    const W = newWorld({ sky: 0x5a2a3a, hemi: 1.8 }); restaurant(W);
    const P = youGY(); bigArm(P, 1); sitPose(P); P.g.position.set(0.95, -0.45, 0.2); P.g.rotation.y = -PI / 2; W.scene.add(P.g);
    W.scene.add(box(0.6, 0.5, 0.6, 0x7a4f2a, 1.0, 0.25, 0.2)); W.scene.add(box(0.6, 0.5, 0.6, 0x7a4f2a, -1.0, 0.25, 0.2));
    const L = dateLady(); W.scene.add(L.g); const D = pedro(1); W.scene.add(D);
    if (mode === 'date') camLabel(W, 'DAY 60', { bg: '#ffffff', fg: '#2e7a4a' });
    const hf = mode === 'leaves' ? floatHearts(W, 3, 0, 0, 0, 0.3) : null;
    return S(W, (t, d) => {
      P.lArm.rotation.x = -0.4;
      if (mode === 'date') { sitPose(L); L.g.position.set(-0.95, -0.45, 0.2); L.g.rotation.y = PI / 2; D.position.set(0, 1.1, 0.1); D.rotation.y = 0.6; L.head.rotation.y = 0.3; L.mouth.scale.set(1.4, 1.4, 1); L.blink(t); P.mouth.scale.set(1.5, 1.2, 1); look(W.camera, [lerp(0.2, 0.0, t / d), 2.6, lerp(5.4, 4.8, t / d)], [0, 1.5, 0]); }
      else if (mode === 'leaves') { L.g.position.set(lerp(-1.2, -2.6, t / d), 0, lerp(0.6, 1.6, t / d)); L.g.rotation.y = -1.6; walkCycle(L, t, 8, 0.5); L.lArm.rotation.x = -1.3; L.lArm.add(D); D.position.set(0, -0.85, 0.2); D.rotation.set(0, 0, 0); const dw = new THREE.Vector3(); L.head.getWorldPosition(dw); hf(t, dw.x, dw.y + 0.8, dw.z); P.mouth.scale.set(1.5, 2.5, 1); P.brow(-0.3); P.head.rotation.y = -0.6; look(W.camera, [0.6, 2.4, 5.2], [-0.7, 1.5, 0.4]); }
      else { L.g.visible = false; D.visible = false; P.brow(0.4); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; P.blink(t + 0.4); camFace(W, P, t, d, { facing: -PI / 2, ang: 0.5, r0: 4.0, r1: 2.6, drop: 0.6 }); }
    });
  };
}
videos.gym = [
  { at: 0, build: gyMirrorShot('want') }, { at: 2, build: gyStoreShot('buy') }, { at: 4, build: gyStoreShot('name') }, { at: 5, build: gyStoreShot('eight') },
  { at: 6, build: dramaticPush(W => { gymHome(W); const P = youGY(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 9, build: gyWalkShot }, { at: 11, build: gyWorkShot }, { at: 14, build: gyMomShot('arrive') }, { at: 17, build: gyMomShot('likes') },
  { at: 18, build: gyMirrorShot('day30') }, { at: 21, build: gyMirrorShot('noodle') }, { at: 24, build: gyCircleShot },
  { at: 27, build: gyDateShot('date') }, { at: 30, build: gyDateShot('leaves') }, { at: 32, build: gyDateShot('final') },
];

/* =========================== SNOWMAN / GREGORY (video 18, normal people vs you) =========================== */
function youSN(o = {}) {
  const P = person({ shirt: 0xb05be0, pants: 0x26355e, hair: 0xd9b84a, skin: 0xf1c27d, shoe: o.barefoot ? 0xf1c27d : 0xff9ab8, brow: 0xb8942a });
  if (o.coat) { P.torso.add(box(0.8, 0.9, 0.48, 0xd9342b, 0, 0.42, 0)); for (const A of [P.lArm, P.rArm]) A.add(box(0.24, 0.6, 0.26, 0xd9342b, 0, -0.32, 0)); }
  return P;
}
function gregory(o = {}) {
  const g = new THREE.Group(); const Wt = 0xf8f8ff;
  g.add(blob(0.62, Wt, 0, 0.55, 0, 1)); const mid = blob(0.45, Wt, 0, 1.4, 0, 1); g.add(mid); const head = new THREE.Group(); head.position.y = 2.05; g.add(head); head.add(blob(0.33, Wt, 0, 0, 0, 1));
  for (const x of [-0.11, 0.11]) head.add(box(0.07, 0.07, 0.05, 0x111111, x, 0.06, 0.3));
  for (let i = 0; i < 5; i++) head.add(box(0.04, 0.04, 0.04, 0x111111, -0.12 + i * 0.06, -0.12 - Math.abs(i - 2) * -0.015, 0.3));
  for (const y of [1.25, 1.45, 1.65]) g.add(box(0.06, 0.06, 0.05, 0x111111, 0, y, 0.44));
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.4, 1.5, 0); g.add(a); const st = box(0.6, 0.05, 0.05, 0x6e4a2a, s * 0.3, 0, 0); a.add(st); a.rotation.z = s * 0.4; a.userData.end = new THREE.Group(); a.userData.end.position.set(s * 0.6, 0, 0); a.add(a.userData.end); arms.push(a); }
  if (o.carrot) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 6), mat(0xf28c28)); c.rotation.x = PI / 2; c.position.set(0, 0, 0.42); head.add(c); }
  if (o.phone) { const ph = box(0.12, 0.22, 0.03, 0x111111); const sc = box(0.1, 0.18, 0.01, 0x7fc8ff, 0, 0, 0.02); sc.material = new THREE.MeshBasicMaterial({ color: 0x7fc8ff }); ph.add(sc); arms[1].userData.end.add(ph); ph.position.set(0, 0.15, 0.08); ph.rotation.z = -0.4; ph.scale.setScalar(1.8); }
  if (o.coat) { g.add(cyl(0.5, 0.55, 0.75, 0xd9342b, 10, 0, 1.4, 0)); g.add(box(0.7, 0.12, 0.25, 0xd9342b, 0, 1.75, 0)); }
  if (o.slippers) for (const x of [-0.25, 0.25]) g.add(box(0.25, 0.12, 0.45, 0xff9ab8, x, 0.06, 0.45));
  if (o.sign !== false) { const s = signPost('GREGORY', { w: 1.0, h: 0.3, pole: 0.9, bg: '#ffffff', fg: '#3b6fd6' }); s.position.set(0.95, 0, 0.3); s.rotation.y = -0.3; g.add(s); }
  g.userData = { head, arms }; return g;
}
function snowSet(W, o = {}) {
  W.scene.add(box(60, 0.2, 60, 0xf4f8ff, 0, -0.1, 0)); for (const [x, z, s] of [[-4, -6, 1.4], [4.5, -7, 1.7], [-6, -2, 1.2]]) { const p = pine(x, z, s, 0x2e6a4a); W.scene.add(p); W.scene.add(cyl(0.9 * s, 0.01, 0.4 * s, 0xffffff, 7, x, 2.6 * s, z)); }
  if (o.house !== false) { const H = house(0xc9a27a); H.position.set(o.hx ?? 2.6, 0, -4.2); W.scene.add(H); W.scene.add(box(4.2, 0.3, 3.2, 0xffffff, H.position.x, 3.1, H.position.z)); }
  return snow(W.scene, 160);
}
const snowW = (o = {}) => newWorld({ sky: o.night ? 0x3a4a6a : 0xcfe0f0, hemi: o.night ? 1.7 : 2.4 });
function snNormalShot(mode) { // 'build' | 'carrot' | 'inside' | 'mom'
  return () => {
    if (mode === 'mom') {
      const W = newWorld({ sky: 0xf3e3b8 }); room(W.scene, 0xf3e3b8, 0x9a6a4a);
      const M = mom(); M.g.position.set(-0.35, 0, 0); M.g.rotation.y = 0.4; W.scene.add(M.g); const N = normalGuy(); N.g.position.set(0.45, 0, 0.1); N.g.rotation.y = -0.4; W.scene.add(N.g); normalTag(W);
      W.scene.add(plane(0.9, 0.7, chunkyText('1 SON', 400, 300, '#ffffff', '#111', 150), 0.2, 3.2, -2.88, false));
      return S(W, (t, d) => { M.lArm.rotation.x = -1.0; M.lArm.rotation.z = -0.9; N.rArm.rotation.z = 0.9; N.rArm.rotation.x = -0.8; M.mouth.scale.set(1.3, 1, 1); N.mouth.scale.set(1.2, 0.8, 1); look(W.camera, [lerp(0.3, 0.1, t / d), 2.4, lerp(5.0, 4.4, t / d)], [0, 1.6, 0]); });
    }
    const W = snowW(); const sn = snowSet(W);
    const G = gregory({ carrot: mode !== 'build' || true, sign: false }); G.position.set(-0.5, 0, -0.6); W.scene.add(G);
    const N = normalGuy(); N.g.position.set(0.7, 0, 0.3); N.g.rotation.y = -0.7; W.scene.add(N.g); normalTag(W);
    return S(W, (t, d) => {
      sn(t); N.mouth.scale.set(1.2, 0.8, 1);
      if (mode === 'inside') { N.g.position.set(lerp(0.8, 2.6, t / d), 0, lerp(0.3, -2.4, t / d)); N.g.rotation.y = PI - 0.6; walkCycle(N, t); look(W.camera, [0.4, 2.6, 6.0], [1.4, 1.5, -1.5]); }
      else if (mode === 'carrot') { N.rArm.rotation.x = -1.6; N.rArm.rotation.z = 0.5; look(W.camera, [lerp(0.4, 0.2, t / d), 2.4, lerp(3.4, 3.0, t / d)], [-0.2, 1.9, -0.4]); }
      else look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(5.6, 5.0, t / d)], [0, 1.4, -0.2]);
    });
  };
}
function snYouShot(mode) { // 'build' | 'phone' | 'cold' | 'coat' | 'stand' | 'turn'
  return () => {
    const W = snowW({ night: mode === 'stand' || mode === 'turn' }); const sn = snowSet(W);
    const gi = mode === 'coat' || mode === 'stand' || mode === 'turn';
    const G = gregory({ phone: mode !== 'build', coat: gi, slippers: gi, sign: mode === 'build' || mode === 'cold' }); G.position.set(-0.5, 0, -0.6); W.scene.add(G);
    const P = youSN({ coat: !gi, barefoot: gi }); P.g.position.set(0.7, 0, 0.3); P.g.rotation.y = -0.7; W.scene.add(P.g);
    if (mode === 'build' || mode === 'phone') youTag(W);
    if (mode === 'stand') camLabel(W, 'DAY 3', { bg: '#ffffff', fg: '#3b6fd6' });
    let brr = null; if (mode === 'cold') { brr = wordSprite('BRRR', { bg: '#ffffff', fg: '#3b6fd6', size: 0.3, w: 500, h: 260 }); brr.position.set(-0.1, 2.75, -0.4); W.scene.add(brr); }
    const cap = blob(0.4, 0xffffff, 0, 0.62, 0); cap.scale.set(1, 0.4, 1); P.head.add(cap); cap.visible = mode === 'stand';
    if (mode === 'turn') { P.recolor(0xf8f8ff); P.g.add(blob(0.7, 0xffffff, 0, 0.2, 0, 1)); }
    return S(W, (t, d) => {
      sn(t);
      if (mode === 'build') { P.mouth.scale.set(1.8, 2.2, 1); P.lArm.rotation.z = -2.2; P.rArm.rotation.z = 2.2; look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(5.6, 5.0, t / d)], [0, 1.4, -0.2]); }
      if (mode === 'phone') { P.rArm.rotation.x = -1.3; P.rArm.rotation.z = 0.6; P.mouth.scale.set(1.5, 1.4, 1); look(W.camera, [lerp(-0.6, -0.8, t / d), 2.3, lerp(3.2, 2.8, t / d)], [0.1, 1.8, -0.3]); }
      if (mode === 'cold') { G.position.x = -0.5 + sin(t * 40) * 0.02; brr.position.x = -0.1 + sin(t * 30) * 0.03; look(W.camera, [lerp(-0.2, -0.3, t / d), 2.4, lerp(2.6, 2.2, t / d)], [-0.45, 2.0, -0.6]); }
      if (mode === 'coat') { P.g.position.x = 0.7 + sin(t * 40) * 0.015; P.lArm.rotation.x = P.rArm.rotation.x = -1.0; P.lArm.rotation.z = 0.6; P.rArm.rotation.z = -0.6; P.mouth.scale.set(1.2, 0.5, 1); P.brow(0.3); P.eyes.forEach(e => e.scale.y = 0.5); P.noBlink = true; look(W.camera, [lerp(0.5, 0.3, t / d), 2.3, lerp(5.2, 4.6, t / d)], [0, 1.3, -0.2]); }
      if (mode === 'stand') { cap.scale.set(1, lerp(0.2, 0.9, t / d), 1); P.mouth.scale.set(1, 0.4, 1); P.brow(0.3); P.noBlink = true; P.eyes.forEach(e => e.scale.y = 0.4); camFace(W, P, t, d, { ang: 0.1, r0: 3.2, r1: 2.6 }); }
      if (mode === 'turn') { G.position.set(lerp(-0.5, 1.6, t / d), Math.abs(sin(t * 8)) * 0.15, lerp(-0.6, -2.0, t / d)); P.mouth.scale.set(1.4, 2.2, 1); P.brow(-0.3); look(W.camera, [lerp(0.3, 0.1, t / d), 2.5, lerp(5.4, 4.8, t / d)], [0.4, 1.4, -0.4]); }
    });
  };
}
function snInsideShot(mode) { // 'door' | 'call'
  return () => {
    if (mode === 'door') {
      const W = snowW({ night: true }); const sn = snowSet(W, { hx: 0 });
      const G = gregory({ phone: true, coat: true, slippers: true, sign: false }); W.scene.add(G);
      const Y = youSN({ barefoot: true }); Y.recolor(0xf8f8ff); Y.g.add(blob(0.7, 0xffffff, 0, 0.2, 0, 1)); Y.g.position.set(-1.8, 0, 1.4); Y.g.rotation.y = 0.6; W.scene.add(Y.g);
      return S(W, (t, d) => { sn(t); G.position.set(0, Math.abs(sin(t * 8)) * 0.12, lerp(0.6, -2.4, t / d)); G.rotation.y = PI; look(W.camera, [lerp(-0.6, -0.4, t / d), 2.6, 6.0], [0, 1.6, -2.0]); });
    }
    const W = newWorld({ sky: 0xe8dcc6 }); room(W.scene); const C = couch(0x3d8b4f); C.position.set(0, 0, -1.6); W.scene.add(C);
    const G = gregory({ phone: true, coat: true, slippers: true, sign: false }); G.scale.setScalar(0.8); G.position.set(0, 0.45, -1.4); W.scene.add(G); G.userData.arms[1].rotation.z = 1.6;
    const b = wordSprite('HI MOM!', { bg: '#ffffff', fg: '#d9342b', size: 0.35, w: 640, h: 260 }); b.position.set(0.9, 2.7, -1.2); W.scene.add(b);
    return S(W, (t, d) => { b.scale.setScalar(1 + 0.05 * sin(t * 8)); b.scale.set(0.35 * 640 / 260 * (1 + 0.05 * sin(t * 8)), 0.35, 1); look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(3.6, 3.1, t / d)], [0.2, 1.7, -1.2]); });
  };
}
function snMomShot(mode) { // 'phone' | 'better'
  return () => {
    const W = newWorld({ sky: 0xf3d9e8 }); room(W.scene, 0xf3d9e8, 0x9a6a4a);
    const M = mom(); M.g.position.set(0, 0, 0.2); W.scene.add(M.g); const ph = box(0.12, 0.22, 0.03, 0x111111); M.rArm.userData.end.add(ph); ph.position.set(0, -0.1, 0.12);
    const fr = new THREE.Group(); fr.position.set(-0.9, 3.0, -2.85); W.scene.add(fr); fr.add(box(1.0, 1.2, 0.05, 0xd9b84a)); fr.add(box(0.85, 1.05, 0.02, 0xcfe0f0, 0, 0, 0.03)); const gp = gregory({ sign: false, coat: true }); gp.scale.setScalar(0.4); gp.position.set(0, -0.5, 0.05); fr.add(gp);
    fr.add(plane(0.5, 0.2, chunkyText('#1 SON', 400, 160, '#ffd21f', '#111', 120), 0, -0.45, 0.4, false));
    const hf = floatHearts(W, 4, 0, 2.7, 0.3, 0.4);
    return S(W, (t, d) => {
      hf(t); M.rArm.rotation.x = -2.6; M.rArm.rotation.z = 0.35; M.head.rotation.z = -0.15; M.mouth.scale.set(1.6, 2, 1); M.blink(t);
      if (mode === 'phone') camFace(W, M, t, d, { ang: 0.2, r0: 3.8, r1: 3.2, up: 0.3, drop: 0.5 });
      else look(W.camera, [lerp(0.4, 0.0, t / d), 2.6, lerp(4.6, 4.0, t / d)], [-0.4, 2.2, -1]);
    });
  };
}
function snFinalShot() {
  const W = snowW({ night: true }); const sn = snowSet(W, { hx: 1.4 });
  const P = youSN({ barefoot: true }); P.recolor(0xf8f8ff); P.g.add(blob(0.7, 0xffffff, 0, 0.2, 0, 1)); P.g.position.set(-0.4, 0, 0.6); P.g.rotation.y = 0.3; W.scene.add(P.g);
  const H = W.scene.children.find(o => o.userData && o.userData.wins); if (H) H.userData.wins.forEach(w => w.material.color.set(0xffd27a));
  return S(W, (t, d) => { sn(t); P.brow(0.4); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; P.blink(t + 0.2); camFace(W, P, t, d, { ang: 0.2, r0: 5.0, r1: 2.6, drop: 0.6 }); });
}
videos.snowman = [
  { at: 0, build: snNormalShot('build') }, { at: 2, build: snYouShot('build') }, { at: 4, build: snNormalShot('carrot') }, { at: 6, build: snYouShot('phone') }, { at: 8, build: snYouShot('cold') },
  { at: 10, build: dramaticPush(W => { snowSet(W); const P = youSN({ coat: true }); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 13, build: snYouShot('coat') }, { at: 15, build: snNormalShot('inside') }, { at: 17, build: snYouShot('stand') }, { at: 19, build: snYouShot('turn') },
  { at: 21, build: snInsideShot('door') }, { at: 23, build: snInsideShot('call') }, { at: 24, build: snNormalShot('mom') }, { at: 26, build: snMomShot('phone') }, { at: 27, build: snMomShot('better') },
  { at: 29, build: snFinalShot },
];

/* =========================== BARBER / LOU (video 19, classic) =========================== */
const GLOW = () => new THREE.MeshBasicMaterial({ color: 0xd8ff3a });
function youBB(state = 'shaggy') { // shaggy | left | both | bald | glow
  const P = person({ shirt: 0x3b2f8f, pants: 0x8a6a3a, hair: null, skin: 0xc68642, shoe: 0x333333, brow: 0x5a2a0a });
  const H = 0x8a4a1a; const top = box(0.7, 0.3, 0.7, H, 0, 0.68, -0.02), L = box(0.16, 0.6, 0.66, H, -0.36, 0.38, -0.04), R = box(0.16, 0.6, 0.66, H, 0.36, 0.38, -0.04), back = box(0.7, 0.7, 0.16, H, 0, 0.35, -0.35), fr = box(0.66, 0.14, 0.1, H, 0, 0.6, 0.3);
  P.head.add(top, L, R, back, fr);
  if (P.hairMesh) P.hairMesh.visible = false;
  if (state !== 'shaggy') { L.scale.y = 0.2; L.position.y = 0.6; }
  if (state === 'both' || state === 'bald' || state === 'glow') { R.scale.y = 0.2; R.position.y = 0.6; }
  if (state === 'bald' || state === 'glow') [top, L, R, back, fr].forEach(m => m.visible = false);
  if (state === 'glow') { const g = GLOW(); for (let i = 0; i < 9; i++) { const s = box(0.06, 0.06, 0.5, 0, -0.26 + i * 0.065, 0.62 + (i % 2) * 0.03, 0, g); s.rotation.z = (i % 3 - 1) * 0.3; P.head.add(s); } for (const x of [-0.31, 0.31]) P.head.add(box(0.04, 0.3, 0.4, 0, x, 0.45, 0, g)); P.brows.forEach(b => b.material = g); P.head.add(box(0.3, 0.05, 0.02, 0, 0, 0.1, 0.3, g)); }
  return P;
}
function vince() { const P = person({ shirt: 0xffffff, pants: 0x333333, hair: 0x111111, skin: 0xe0ac69, shoe: 0x111111, brow: 0x111111 }); P.torso.add(box(0.74, 0.7, 0.44, 0x2e2e3a, 0, 0.4, 0)); P.head.add(box(0.4, 0.08, 0.05, 0x111111, 0, 0.21, 0.31)); P.head.add(box(0.66, 0.2, 0.66, 0x111111, 0, 0.7, 0)); return P; }
function scissors() { const g = new THREE.Group(); const a = box(0.03, 0.03, 0.3, 0xcccccc, 0, 0, 0.12); const b = box(0.03, 0.03, 0.3, 0xcccccc, 0, 0, 0.12); a.rotation.y = 0.2; b.rotation.y = -0.2; g.add(a, b); for (const x of [-0.05, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 4, 8), mat(0xd9342b)); r.position.set(x, 0, -0.04); r.rotation.x = PI / 2; g.add(r); } g.userData = { a, b }; return g; }
function ferret(fancy = false) {
  const g = new THREE.Group(); const C = 0xd8b88a; g.add(box(0.28, 0.24, 0.9, C, 0, 0.2, 0)); for (const [x, z] of [[-0.1, 0.32], [0.1, 0.32], [-0.1, -0.32], [0.1, -0.32]]) g.add(box(0.08, 0.14, 0.08, 0x5a3a22, x, 0.07, z));
  const h = new THREE.Group(); h.position.set(0, 0.3, 0.5); g.add(h); h.add(box(0.26, 0.22, 0.26, C)); h.add(box(0.27, 0.07, 0.1, 0x5a3a22, 0, 0.03, 0.09)); h.add(box(0.08, 0.06, 0.05, 0x111111, 0, -0.04, 0.15)); for (const x of [-0.07, 0.07]) { const e = box(0.04, 0.04, 0.02, 0xffffff, x, 0.04, 0.14); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); h.add(e); h.add(box(0.06, 0.07, 0.04, C, x * 1.4, 0.13, -0.03)); }
  g.add(box(0.1, 0.1, 0.4, C, 0, 0.2, -0.6)); const t = nameTag('LOU', 0.22, 0.15); t.position.set(0, 0.2, 0.46); g.add(t);
  if (fancy) { h.add(box(0.24, 0.22, 0.3, 0x3a2414, 0, 0.2, 0.02)); h.add(box(0.24, 0.1, 0.14, 0x3a2414, 0, 0.3, 0.12)); const sh = box(0.06, 0.03, 0.02, 0xffffff, -0.06, 0.25, 0.2); sh.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); h.add(sh); }
  g.userData = { head: h }; return g;
}
function barberShop(W) {
  room(W.scene, 0xe8f0f8, 0x333333, 14, false); for (let x = -5; x < 5; x += 0.7) for (let z = -2.8; z < 5; z += 0.7) if ((Math.round(x / 0.7) + Math.round(z / 0.7)) % 2 === 0) W.scene.add(box(0.7, 0.01, 0.7, 0xffffff, x + 0.35, 0.005, z + 0.35));
  const ch = new THREE.Group(); ch.position.set(0, 0, -0.8); W.scene.add(ch); ch.add(cyl(0.3, 0.4, 0.5, 0x888888, 10, 0, 0.25, 0)); ch.add(box(0.9, 0.2, 0.8, 0xd9342b, 0, 0.6, 0)); ch.add(box(0.9, 1.0, 0.15, 0xd9342b, 0, 1.15, -0.35));
  const mr = box(1.4, 1.4, 0.05, 0xcfeaff, 0, 2.4, -2.85); mr.material = new THREE.MeshBasicMaterial({ color: 0xcfeaff }); W.scene.add(mr); W.scene.add(box(1.5, 1.5, 0.03, 0x6e4a2a, 0, 2.4, -2.88));
  const pole = new THREE.Group(); pole.position.set(-2.4, 2.0, -2.7); W.scene.add(pole); for (let i = 0; i < 8; i++) { const s = cyl(0.15, 0.15, 0.2, i % 3 === 0 ? 0xd9342b : i % 3 === 1 ? 0xffffff : 0x3b6fd6, 10, 0, -0.7 + i * 0.2, 0); pole.add(s); } pole.userData.idle = t => pole.rotation.y = t * 2;
  W.scene.add(plane(1.4, 0.6, chunkyText('CUTS $14', 700, 300, '#111111', '#ffd21f', 170), 2.2, 3.0, -2.88, false));
  W.scene.add(plane(2.4, 0.6, chunkyText("VINCE'S", 900, 220, '#e8f0f8', '#d9342b', 180), 0, 3.6, -2.88, false));
  W.scene.add(box(1.6, 1.0, 0.6, 0x7a4f2a, 2.4, 0.5, -2.4)); W.scene.add(box(1.7, 0.06, 0.7, 0xeeeeee, 2.4, 1.03, -2.4));
}
function bathroomBB(W, dark = false) { room(W.scene, dark ? 0x2a2a3a : 0xbfe6e0, dark ? 0x222233 : 0xdddddd, 14, false); const mr = box(1.4, 1.6, 0.05, dark ? 0x334 : 0xdff4ff, 0, 2.5, -2.85); mr.material = new THREE.MeshBasicMaterial({ color: dark ? 0x333344 : 0xdff4ff }); W.scene.add(mr); W.scene.add(box(1.5, 1.7, 0.03, 0xffffff, 0, 2.5, -2.88)); W.scene.add(box(1.4, 0.9, 0.7, 0xffffff, 0, 0.45, -2.5)); W.scene.add(box(1.5, 0.1, 0.8, 0xeeeeee, 0, 0.95, -2.5)); }
function bbHomeShot(state, mode) { // modes: need | snip | close | marker
  return () => {
    const W = newWorld({ sky: 0xbfe6e0 }); bathroomBB(W);
    const P = youBB(state); P.g.position.set(0, 0, 0.3); W.scene.add(P.g);
    let sc = null; if (mode === 'snip') { sc = scissors(); P.rArm.userData.end.add(sc); sc.position.set(0, -0.15, 0.1); }
    let mk = null; if (mode === 'marker') { mk = new THREE.Group(); mk.add(box(0.07, 0.07, 0.35, 0xd8ff3a)); mk.add(box(0.075, 0.075, 0.1, 0x111111, 0, 0, -0.15)); P.rArm.userData.end.add(mk); mk.position.set(0, -0.12, 0.15); }
    if (mode === 'close' && state === 'left') camLabel(W, 'LEFT SIDE', { bg: '#ffffff' });
    if (mode === 'close' && state === 'both') camLabel(W, 'RIGHT SIDE', { bg: '#ffffff' });
    return S(W, (t, d) => {
      if (mode === 'need') { P.mouth.scale.set(1.2, 0.5, 1); P.brow(0.3); P.lArm.rotation.x = -2.6; P.lArm.rotation.z = -0.3; look(W.camera, [lerp(0.5, 0.3, t / d), 2.3, lerp(4.4, 3.8, t / d)], [0, 1.8, 0]); }
      if (mode === 'snip') { P.rArm.rotation.x = -2.6; P.rArm.rotation.z = 0.6; sc.userData.a.rotation.y = 0.2 * Math.abs(sin(t * 12)); sc.userData.b.rotation.y = -sc.userData.a.rotation.y; P.mouth.scale.set(1.2, 0.8, 1); P.brow(-0.1); P.mouth.rotation.z = 0.15; camFace(W, P, t, d, { ang: 0.4, r0: 3.2, r1: 2.6, drop: 0.6 }); }
      if (mode === 'close') { P.mouth.scale.set(1.6, 3, 1); P.brow(-0.35); P.lArm.rotation.x = P.rArm.rotation.x = -2.6; P.lArm.rotation.z = -0.4; P.rArm.rotation.z = 0.4; camFace(W, P, t, d, { ang: 0.0, r0: 2.4, r1: 2.0, drop: 0.3 }); }
      if (mode === 'marker') { P.rArm.rotation.x = -2.8; P.rArm.rotation.z = 0.5 + sin(t * 10) * 0.15; P.mouth.scale.set(1.2, 1, 1); P.brow(-0.2); camFace(W, P, t, d, { ang: 0.3, r0: 2.8, r1: 2.4, drop: 0.4 }); }
    });
  };
}
function bbVinceShot(mode) { // 'vince' | 'lou' | 'fancy'
  return () => {
    const W = newWorld({ sky: 0xe8f0f8 }); barberShop(W);
    const V = vince(); V.g.position.set(0.9, 0, -0.5); V.g.rotation.y = -0.5; W.scene.add(V.g); const sc = scissors(); V.rArm.userData.end.add(sc); sc.position.set(0, -0.15, 0.1);
    const F = ferret(mode === 'fancy'); W.scene.add(F);
    if (mode === 'vince') { F.position.set(2.4, 1.06, -2.3); F.rotation.y = 0.4; camLabel(W, '$14', { bg: '#ffd21f' }); }
    else if (mode === 'lou') { F.position.set(2.2, 1.06, -2.2); F.rotation.y = -0.3; }
    else { F.position.set(0, 0.7, -0.75); F.scale.setScalar(1.6); }
    const sp = []; if (mode === 'fancy') for (let i = 0; i < 4; i++) { const s = sprite(starTex('#ffffff'), 0.15); W.scene.add(s); sp.push(s); }
    return S(W, (t, d) => {
      V.mouth.scale.set(1.2, 1.2, 1); V.rArm.rotation.x = -1.6 + sin(t * 10) * 0.15; sc.userData.a.rotation.y = 0.2 * Math.abs(sin(t * 12)); sc.userData.b.rotation.y = -sc.userData.a.rotation.y;
      sp.forEach((s, i) => { const a = t * 3 + i * 1.6; s.position.set(Math.cos(a) * 0.5, 1.6 + sin(a * 2) * 0.1, -0.5 + sin(a) * 0.3); s.material.rotation = t * 3; });
      if (mode === 'vince') camFace(W, V, t, d, { ang: 0.3, r0: 3.4, r1: 2.8, drop: 0.6 });
      else if (mode === 'lou') look(W.camera, [lerp(1.6, 1.8, t / d), 1.6, lerp(-0.6, -0.9, t / d)], [2.2, 1.3, -2.1]);
      else { F.userData.head.rotation.y = sin(t * 2) * 0.3; look(W.camera, [lerp(0.5, 0.3, t / d), 2.1, lerp(2.9, 2.5, t / d)], [0, 1.3, -0.6]); }
    });
  };
}
function bbHighlighterShot() {
  const W = newWorld({ sky: 0xbfe6e0 }); bathroomBB(W);
  const mk = new THREE.Group(); mk.add(box(0.3, 0.3, 1.6, 0xd8ff3a)); mk.add(box(0.31, 0.31, 0.4, 0x111111, 0, 0, -0.7)); mk.add(plane(0.9, 0.24, chunkyText('HIGHLIGHTER', 900, 240, '#d8ff3a', '#111', 150), 0.156, 0, 0.1, false)).children.at(-1).rotation.y = PI / 2; mk.position.set(0, 1.8, 0.2); mk.rotation.y = -PI / 2 + 0.3; W.scene.add(mk);
  return S(W, (t, d) => { mk.rotation.z = sin(t * 3) * 0.1; look(W.camera, [0.3, 2.0, lerp(2.6, 2.2, t / d)], [0, 1.8, 0.2]); });
}
function bbGlowShot(mode) { // 'glow' | 'barry' | 'rent' | 'final'
  return () => {
    const W = newWorld({ sky: 0x0d0d1a, hemi: mode === 'glow' || mode === 'final' ? 0.35 : 0.9, sun: 0.25, fog: false });
    if (mode === 'glow') bathroomBB(W, true); else { room(W.scene, 0x2a2a44, 0x2a2233, 14, false); const bed = new THREE.Group(); bed.position.set(-1.2, 0, -1.2); W.scene.add(bed); bed.add(box(1.6, 0.5, 2.4, 0x6e4a2a, 0, 0.25, 0)); bed.add(box(1.5, 0.2, 2.2, 0x9fb7c9, 0, 0.6, 0.05)); bed.add(box(0.8, 0.15, 0.4, 0xffffff, 0, 0.75, -0.9)); }
    const P = youBB('glow'); P.g.position.set(mode === 'glow' ? 0 : 1.2, 0, mode === 'glow' ? 0.3 : -1.6); P.g.rotation.y = mode === 'glow' ? 0 : -0.5; W.scene.add(P.g);
    const pl = new THREE.PointLight(0xd8ff3a, 6, 6); W.scene.add(pl);
    let B = null; if (mode !== 'glow') { B = person({ shirt: 0x6a9ad9, pants: 0x6a9ad9, hair: 0x888888, skin: 0xf0c8a0, shoe: 0x6a9ad9 }); B.g.rotation.x = -PI / 2; B.g.position.set(-1.2, 0.85, 0.4); W.scene.add(B.g); B.g.add(box(0.9, 0.3, 1.6, 0x3b6fd6, 0, 0.8, 0.25)); const nt = nameTag('BARRY', 0.3, 0.2); nt.position.set(-1.2, 1.5, -2.25); W.scene.add(nt); }
    let ms = []; if (mode === 'rent') { camLabel(W, '$12 / NIGHT', { bg: '#d8ff3a' }); for (let i = 0; i < 3; i++) { const m = money(0.8); W.scene.add(m); ms.push(m); } }
    return S(W, (t, d) => {
      const h = headPos(P); pl.position.set(h.x, h.y + 0.4, h.z + 0.5); pl.intensity = 5 + sin(t * 3);
      P.mouth.scale.set(1, 0.5, 1); P.brow(0.3); P.noBlink = true; P.eyes.forEach(e => { e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); e.scale.y = 1; });
      ms.forEach((m, i) => { const k = ((t * 0.6) + i / 3) % 1; m.position.set(lerp(-1.0, h.x, k), lerp(1.2, h.y - 0.6, k) + sin(k * PI) * 0.4, lerp(-0.6, h.z, k)); m.rotation.y = k * 4; });
      if (B) { B.eyes.forEach(e => e.scale.y = 0.15); B.noBlink = true; }
      if (mode === 'glow') camFace(W, P, t, d, { ang: 0.1, r0: 3.4, r1: 2.6, drop: 0.5 });
      else if (mode === 'final') camFace(W, P, t, d, { ang: 0.2, r0: 4.0, r1: 2.2, drop: 0.4 });
      else look(W.camera, [lerp(-0.1, -0.3, t / d), 3.0, lerp(5.4, 4.9, t / d)], [-0.1, 1.1, -1.2]);
    });
  };
}
videos.barber = [
  { at: 0, build: bbHomeShot('shaggy', 'need') }, { at: 2, build: bbVinceShot('vince') }, { at: 4, build: bbVinceShot('lou') },
  { at: 6, build: dramaticPush(W => { bathroomBB(W); const P = youBB('shaggy'); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 9, build: bbHomeShot('shaggy', 'snip') }, { at: 11, build: bbHomeShot('left', 'close') }, { at: 13, build: bbHomeShot('both', 'close') }, { at: 15, build: bbHomeShot('bald', 'close') },
  { at: 17, build: bbHomeShot('bald', 'marker') }, { at: 19, build: bbHighlighterShot }, { at: 20, build: bbGlowShot('glow') },
  { at: 22, build: bbGlowShot('barry') }, { at: 25, build: bbGlowShot('rent') }, { at: 26, build: bbVinceShot('fancy') }, { at: 29, build: bbGlowShot('final') },
];

/* =========================== PENGUIN (video 20, start at the ending) =========================== */
function youPG() {
  const P = person({ shirt: 0x111111, pants: 0x111111, hair: 0xb05a2a, skin: 0xf0c8a0, shoe: 0x111111, brow: 0x8a3a1a });
  P.torso.add(box(0.26, 0.75, 0.02, 0xffffff, 0, 0.45, 0.215)); P.torso.add(box(0.2, 0.08, 0.04, 0xd9342b, 0, 0.78, 0.23)); P.torso.add(box(0.06, 0.06, 0.05, 0xb01a1a, 0, 0.78, 0.25));
  return P;
}
function auntMargaret() {
  const P = person({ shirt: 0x8e6bbf, pants: 0x8e6bbf, hair: 0xdddddd, skin: 0xf0c8a0, shoe: 0x5a3a22, dress: true, bun: true });
  for (const x of [-0.12, 0.12]) P.head.add(box(0.15, 0.13, 0.02, 0xd9b84a, x, 0.36, 0.305));
  const bk = new THREE.Group(); bk.add(box(0.5, 0.3, 0.35, 0xc49a62)); for (let i = 0; i < 6; i++) bk.add(box(0.3, 0.07, 0.25, i % 2 ? 0xf2ead8 : 0x6ad36a, 0, 0.2 + i * 0.075, 0)); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 4, 10, PI), mat(0x8a6a3a)); hd.position.y = 0.15; bk.add(hd);
  P.lArm.userData.end.add(bk); bk.position.set(0, -0.25, 0.1); P.basket = bk; return P;
}
function ned() { const P = person({ shirt: 0xc8a06a, pants: 0x6b5a3a, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0x3a2414 }); P.head.add(box(0.9, 0.05, 0.9, 0x9a7a4a, 0, 0.64, 0)); P.head.add(box(0.6, 0.2, 0.6, 0x9a7a4a, 0, 0.75, 0)); const t = nameTag('NED', 0.26, 0.17); t.position.set(-0.2, 0.62, 0.22); P.torso.add(t); const cb = box(0.3, 0.4, 0.03, 0xc49a62, 0, -0.15, 0.12); P.rArm.userData.end.add(cb); return P; }
function penguin(s = 1) {
  const g = new THREE.Group(); g.add(box(0.36, 0.55, 0.3, 0x1a1a22, 0, 0.35, 0)); g.add(box(0.26, 0.42, 0.02, 0xffffff, 0, 0.32, 0.155)); const h = new THREE.Group(); h.position.y = 0.7; g.add(h); h.add(box(0.28, 0.24, 0.26, 0x1a1a22)); h.add(box(0.08, 0.05, 0.12, 0xf28c28, 0, -0.02, 0.17));
  for (const x of [-0.07, 0.07]) { const e = box(0.04, 0.04, 0.02, 0xffffff, x, 0.04, 0.135); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); h.add(e); }
  for (const x of [-0.09, 0.09]) g.add(box(0.12, 0.04, 0.16, 0xf28c28, x, 0.02, 0.05)); const wl = box(0.05, 0.36, 0.16, 0x1a1a22, -0.2, 0.38, 0), wr = box(0.05, 0.36, 0.16, 0x1a1a22, 0.2, 0.38, 0); g.add(wl, wr);
  g.userData = { h, wl, wr }; g.scale.setScalar(s); return g;
}
function penguinPen(W, o = {}) {
  W.scene.add(box(60, 0.2, 60, 0x9fd0a0, 0, -0.1, 0));
  const pool = box(6, 0.1, 3, 0x2f8fd6, 0, -0.02, -2.2); W.scene.add(pool); W.scene.add(box(6, 0.4, 2.2, 0xf4f8ff, 0, 0.2, 0.4)); W.scene.add(box(6.4, 3, 0.4, 0xdfe8f0, 0, 1.5, -4.0)); for (const [x, z, s] of [[-2.2, 0.2, 0.6], [2.4, 0.6, 0.5], [1.4, -0.2, 0.4]]) W.scene.add(box(s, s * 0.8, s, 0xffffff, x, 0.4 + s * 0.4, z));
  W.scene.add(plane(2.4, 0.6, chunkyText('PENGUINS', 900, 220, '#1e3a8a', '#fff', 170), 0, 2.6, -3.78, false));
  const r = rng(o.seed ?? 4); const ps = []; const n = o.n ?? 10;
  for (let i = 0; i < n; i++) { const p = penguin(1); p.position.set(-2.6 + r() * 5.2, 0.4, -0.3 + r() * 1.2); p.rotation.y = (r() - 0.5) * 1.6; W.scene.add(p); ps.push(p); }
  if (o.rail !== false) { for (let x = -3; x <= 3; x += 0.6) W.scene.add(box(0.06, 1.0, 0.06, 0x555a60, x, 0.5, 1.8)); W.scene.add(box(6.2, 0.08, 0.08, 0x555a60, 0, 1.0, 1.8)); }
  return ps;
}
function wobble(ps, t) { ps.forEach((p, i) => { p.rotation.z = sin(t * 6 + i) * 0.08; p.userData.wl.rotation.z = sin(t * 8 + i) * 0.3; p.userData.wr.rotation.z = -p.userData.wl.rotation.z; }); }
function pgIceShot(mode) { // 'open' | 'rewind' | 'final'
  return () => {
    const W = newWorld(); const ps = penguinPen(W, { n: 8 });
    const P = youPG(); P.g.position.set(0.3, 0.4, 0.5); W.scene.add(P.g);
    return S(W, (t, d) => {
      wobble(ps, t); P.g.rotation.z = sin(t * 6) * 0.06; P.lArm.rotation.z = -0.3 + sin(t * 8) * 0.15; P.rArm.rotation.z = 0.3 - sin(t * 8) * 0.15;
      P.mouth.scale.set(1.1, mode === 'final' ? 0.5 : 0.8, 1); P.brow(mode === 'final' ? 0.4 : 0.2);
      if (mode === 'final') camFace(W, P, t, d, { ang: 0.1, r0: 4.0, r1: 2.2, drop: 0.5 });
      else look(W.camera, [lerp(0.8, 0.5, t / d), 2.6, lerp(6.4, 5.6, t / d)], [0.2, 1.4, 0]);
      if (mode === 'rewind') return { rewind: true, tint: 'rgba(40,60,120,0.2)' };
    });
  };
}
function pgZooShot(mode) { // 'gate' | 'age' | 'sandwich' | 'tux' | 'why' | 'leave'
  return () => {
    const W = newWorld(); W.scene.add(box(60, 0.2, 60, 0x9fd0a0, 0, -0.1, 0)); W.scene.add(box(4, 0.05, 30, 0xd8c8a8, 0, 0.01, 0));
    const ar = new THREE.Group(); ar.position.set(0, 0, -3); W.scene.add(ar); for (const x of [-2.2, 2.2]) ar.add(box(0.5, 3.4, 0.5, 0x6e4a2a, x, 1.7, 0)); ar.add(box(5, 0.9, 0.4, 0x2e7a4a, 0, 3.4, 0)); ar.add(plane(4.4, 0.7, chunkyText('CITY ZOO', 1000, 160, '#2e7a4a', '#ffd21f', 130), 0, 3.4, 0.21, false));
    for (const [x, z] of [[-4, -5], [4, -6], [-5, 0], [5, 1]]) W.scene.add(tree(x, z, 1.5));
    const M = auntMargaret(); W.scene.add(M.g); const P = youPG(); W.scene.add(P.g);
    let q = null;
    if (mode === 'age') camLabel(W, 'AGE: 79', { bg: '#ffffff', fg: '#8e6bbf' });
    if (mode === 'sandwich') { camLabel(W, '40 SANDWICHES', { bg: '#ffffff', fg: '#2e7a4a' }); M.basket.scale.setScalar(1.6); for (let i = 6; i < 30; i++) M.basket.add(box(0.3, 0.07, 0.25, i % 2 ? 0xf2ead8 : 0x6ad36a, sin(i) * 0.02, 0.2 + i * 0.075, 0)); }
    if (mode === 'why') { q = wordSprite('?', { bg: null, fg: '#d9342b', size: 0.5, w: 260, h: 260, font: 220 }); W.scene.add(q); }
    return S(W, (t, d) => {
      M.mouth.scale.set(1.2, 1, 1);
      if (mode === 'gate' || mode === 'leave') {
        const z = mode === 'gate' ? lerp(3, 0.5, t / d) : lerp(0.5, -3.5, t / d);
        M.g.position.set(-0.5, 0, z); M.g.rotation.y = PI; P.g.position.set(0.5, 0, z); P.g.rotation.y = PI; walkCycle(M, t, 7, 0.4); walkCycle(P, t, 7, 0.4);
        if (mode === 'leave') { P.g.visible = false; M.g.position.x = 0; }
        look(W.camera, [0.4, 2.4, z + 5.0], [0, 1.6, z - 1]);
      } else {
        M.g.position.set(-0.55, 0, 0.6); M.g.rotation.y = 0.3; P.g.position.set(0.55, 0, 0.6); P.g.rotation.y = -0.3; M.blink(t);
        if (mode === 'age') camFace(W, M, t, d, { ang: 0.2, r0: 3.2, r1: 2.6 });
        if (mode === 'sandwich') { M.lArm.rotation.x = -0.9; const bw = new THREE.Vector3(); M.basket.getWorldPosition(bw); look(W.camera, [bw.x + 0.4, bw.y + 1.2, bw.z + 2.6], [bw.x, bw.y + 0.9, bw.z]); }
        if (mode === 'tux') { P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3; P.mouth.scale.set(1.4, 1.2, 1); look(W.camera, [lerp(1.0, 0.8, t / d), 2.2, lerp(4.2, 3.6, t / d)], [0.4, 1.4, 0.6]); camLabel; }
        if (mode === 'why') { q.position.set(-0.5, 3.0 + sin(t * 4) * 0.05, 0.6); M.brow(0.4); M.lArm.rotation.z = -0.8; M.rArm.rotation.z = 0.8; look(W.camera, [lerp(0.2, 0.0, t / d), 2.3, lerp(4.8, 4.2, t / d)], [0, 1.6, 0.6]); }
      }
    });
  };
}
function pgJumpShot(mode) { // 'jump' | 'swim'
  return () => {
    const W = newWorld(); const ps = penguinPen(W, { n: 6, seed: 9 });
    W.scene.add(box(6, 0.1, 2.0, 0x2f8fd6, 0, 0.05, 2.9)); // moat in front
    const P = youPG(); W.scene.add(P.g); const sp = droplets(W, 50, 0.5, 1.5, 0xbfe6ff, 3);
    return S(W, (t, d) => {
      wobble(ps, t);
      if (mode === 'jump') { const k = clamp(t / (d * 0.9)); P.g.position.set(lerp(0.6, 0.0, k), lerp(1.0, 0.0, k) + sin(k * PI) * 1.4, lerp(3.8, 2.8, k)); P.g.rotation.x = k * 1.2; P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.mouth.scale.set(1.8, 2.6, 1); look(W.camera, [P.g.position.x + 2.6, P.g.position.y + 2.0, P.g.position.z + 3.6], [P.g.position.x, P.g.position.y + 1.3, P.g.position.z]); }
      else { P.g.position.set(0, -1.3 + sin(t * 5) * 0.15, 2.8); P.lArm.rotation.z = -2.6 + sin(t * 14) * 0.5; P.rArm.rotation.z = 2.6 - sin(t * 14) * 0.5; P.mouth.scale.set(1.8, 2.8, 1); P.brow(-0.35); sp(t, 0, 2.8); camFace(W, P, t, d, { ang: 0.2, r0: 3.0, r1: 2.6, up: 0.5 }); }
    });
  };
}
function pgNedShot(mode) { // 'count' | 'thirty' | 'fish'
  return () => {
    const W = newWorld(); const ps = penguinPen(W, { n: 10, seed: 5, rail: false });
    const P = youPG(); P.g.position.set(0.5, 0.4, 0.6); W.scene.add(P.g);
    const N = ned(); N.g.position.set(-0.7, 0, 2.0); N.g.rotation.y = 0.5; W.scene.add(N.g);
    let lab = null, q = null, fish = [];
    if (mode === 'count') lab = dynLabel(W, 'COUNT: 24', { bg: '#ffffff', fg: '#1e3a8a' });
    if (mode === 'thirty') { camLabel(W, 'SHOULD BE: 30', { bg: '#ffffff', fg: '#d9342b' }); q = wordSprite('?', { bg: null, fg: '#d9342b', size: 0.5, w: 260, h: 260, font: 220 }); W.scene.add(q); }
    if (mode === 'fish') { lab = dynLabel(W, 'FISH: 0', { bg: '#ffffff', fg: '#1e3a8a' }); for (let i = 0; i < 3; i++) { const f = new THREE.Group(); f.add(box(0.25, 0.1, 0.05, 0x9aa0a6)); f.add(box(0.08, 0.12, 0.03, 0x9aa0a6, -0.15, 0, 0)); W.scene.add(f); fish.push(f); } }
    return S(W, (t, d) => {
      wobble(ps, t); P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3; P.g.rotation.z = sin(t * 6) * 0.06;
      N.rArm.rotation.x = -1.2; N.mouth.scale.set(1, 0.6, 1);
      if (mode === 'count') { lab.userData.set('COUNT: ' + Math.min(31, 24 + Math.floor(8 * t / (d * 0.9)))); N.lArm.rotation.x = -1.4 + sin(t * 6) * 0.2; N.head.rotation.y = sin(t * 2) * 0.4; look(W.camera, [lerp(0.8, 0.6, t / d), 2.8, lerp(6.4, 5.8, t / d)], [-0.1, 1.5, 1.2]); }
      if (mode === 'thirty') { q.position.set(-0.7, 3.0 + sin(t * 4) * 0.05, 2.0); N.brow(0.4); N.head.rotation.z = 0.2; P.mouth.scale.set(1.2, 0.5, 1); look(W.camera, [lerp(0.6, 0.4, t / d), 2.8, lerp(6.6, 6.0, t / d)], [-0.1, 1.5, 1.2]); }
      if (mode === 'fish') { const n = Math.min(11, Math.floor(1 + 11 * t / (d * 0.85))); lab.userData.set('FISH: ' + n); const h = headPos(P); fish.forEach((f, i) => { const k = ((t * 1.6) + i / 3) % 1; f.position.set(lerp(-0.5, h.x, k), lerp(1.8, h.y - 0.15, k) + sin(k * PI) * 0.6, lerp(2.0, h.z + 0.2, k)); f.rotation.z = k * 6; }); N.lArm.rotation.x = -1.8 + sin(t * 10) * 0.5; P.mouth.scale.set(1.5, 3, 1); P.head.rotation.x = -0.3; look(W.camera, [lerp(0.6, 0.4, t / d), 2.8, lerp(6.4, 5.8, t / d)], [-0.1, 1.5, 1.2]); }
    });
  };
}
videos.penguin = [
  { at: 0, build: pgIceShot('open') }, { at: 2, build: pgIceShot('rewind') }, { at: 3, build: pgZooShot('gate') }, { at: 5, build: pgZooShot('age') }, { at: 6, build: pgZooShot('sandwich') },
  { at: 8, build: pgZooShot('tux') }, { at: 10, build: pgZooShot('why') },
  { at: 11, build: dramaticPush(W => { penguinPen(W); const P = youPG(); P.g.position.set(0, 0, 2.6); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 14, build: pgJumpShot('jump') }, { at: 17, build: pgJumpShot('swim') }, { at: 18, build: pgNedShot('count') }, { at: 21, build: pgNedShot('thirty') }, { at: 23, build: pgNedShot('fish') },
  { at: 25, build: pgZooShot('leave') }, { at: 28, build: pgIceShot('open') }, { at: 30, build: pgIceShot('final') },
];

/* =========================== BEACH / RODNEY (video 21, time skips) =========================== */
function youBC(o = {}) {
  const sk = 0xf6dcc0; const P = person({ shirt: sk, pants: 0xff6f91, hair: 0x111111, skin: sk, shoe: sk, brow: 0x111111 });
  P.torso.children.filter(m => m.isMesh && m.material.color && m.material.color.getHex() === 0x3a2a1a).forEach(m => m.visible = false);
  if (o.burn) { P.headMesh.material = mat(0xff5a4a); P.nose.material = mat(0xe04a3a); }
  return P;
}
function crab(o = {}) {
  const g = new THREE.Group(); const C = 0xe8442b; g.add(box(0.3, 0.12, 0.22, C, 0, 0.1, 0));
  for (const s of [-1, 1]) { g.add(box(0.03, 0.12, 0.03, C, s * 0.06, 0.2, 0.08)); const e = box(0.05, 0.05, 0.05, 0xffffff, s * 0.06, 0.27, 0.08); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); g.add(e); g.add(box(0.025, 0.025, 0.02, 0x111111, s * 0.06, 0.27, 0.105));
    const cl = box(0.1, 0.07, 0.08, C, s * 0.22, 0.14, 0.12); g.add(cl); for (let i = 0; i < 3; i++) { const l = box(0.12, 0.02, 0.02, C, s * 0.2, 0.06, -0.06 + i * 0.06); l.rotation.z = s * -0.4; g.add(l); } }
  if (o.mayor) { g.add(cyl(0.06, 0.06, 0.14, 0x111111, 8, 0, 0.24, -0.02)); g.add(cyl(0.1, 0.1, 0.015, 0x111111, 8, 0, 0.17, -0.02)); const sh = box(0.32, 0.04, 0.23, 0xd9342b, 0, 0.12, 0); sh.rotation.z = 0.5; g.add(sh); }
  const t = nameTag('RODNEY', 0.2, 0.13); t.position.set(0, 0.1, 0.115); g.add(t);
  return g;
}
function beachSet(W) {
  W.scene.add(box(60, 0.2, 60, 0xf2d8a0, 0, -0.1, 0)); const sea = box(60, 0.1, 30, 0x2fa8d6, 0, 0.01, -21); W.scene.add(sea); W.scene.add(box(60, 0.05, 0.6, 0xffffff, 0, 0.04, -6));
  const um = new THREE.Group(); um.position.set(-2.6, 0, -2); W.scene.add(um); um.add(box(0.06, 2.4, 0.06, 0xffffff, 0, 1.2, 0)); const top = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.5, 8), mat(0xff6f91)); top.position.y = 2.4; um.add(top);
  W.scene.add(box(1.0, 0.03, 1.8, 0x3b6fd6, 2.2, 0.02, -1.5)); W.scene.add(box(1.0, 0.035, 0.3, 0xffffff, 2.2, 0.025, -1.0));
  const palm = new THREE.Group(); palm.position.set(4, 0, -4); W.scene.add(palm); for (let i = 0; i < 6; i++) palm.add(cyl(0.16, 0.18, 0.6, 0x9a6a3a, 6, i * 0.06, 0.3 + i * 0.58, 0)); for (let i = 0; i < 6; i++) { const l = box(1.4, 0.05, 0.35, 0x3f9e3f, 0.3 + Math.cos(i) * 0.6, 3.6, sin(i) * 0.6); l.rotation.y = i * 1.05; l.rotation.z = -0.3; palm.add(l); }
  W.scene.add(sunSprite(-3, 9, -25, 7));
}
function sandCastle(s = 1) { const g = new THREE.Group(); const C = 0xe8c888; g.add(box(0.7, 0.3, 0.7, C, 0, 0.15, 0)); for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) { g.add(cyl(0.12, 0.13, 0.5, C, 8, x, 0.25, z)); g.add(box(0.03, 0.2, 0.03, 0x888888, x, 0.6, z)); g.add(box(0.12, 0.08, 0.01, [0xd9342b, 0x3b6fd6][(x > 0) + 0], x + 0.06, 0.66, z)); } g.add(box(0.3, 0.4, 0.3, C, 0, 0.5, 0)); g.scale.setScalar(s); return g; }
function buriedYou(W, x = 0, z = 0.5, o = {}) { const P = youBC(o); P.g.position.set(x, -1.62, z); W.scene.add(P.g); const m = blob(0.9, 0xe8c888, x, 0.0, z, 1); m.scale.set(1, 0.25, 1); W.scene.add(m); return P; }
function bcLabel(W, t) { return camLabel(W, t, { bg: '#ffffff', fg: '#e8442b' }); }
function bcWalkShot(mode) { // 'walk' | 'nosun'
  return () => {
    const W = newWorld({ sky: 0x8fd8ff }); beachSet(W); const P = youBC(); W.scene.add(P.g);
    let bt = null; if (mode === 'nosun') { camLabel(W, 'NO SUNSCREEN', { bg: '#ffffff', fg: '#d9342b' }); }
    return S(W, (t, d) => {
      if (mode === 'walk') { P.g.rotation.y = PI / 2; P.g.position.set(lerp(-1.5, 1.0, t / d), 0, 0.8); walkCycle(P, t, 8, 0.6); P.mouth.scale.set(1.6, 1.6, 1); look(W.camera, [P.g.position.x - 0.4, 2.2, 5.6], [P.g.position.x + 0.4, 1.5, 0]); }
      else { P.g.position.set(0, 0, 0.8); P.lArm.rotation.x = -1.0; P.rArm.rotation.x = -1.0; P.lArm.rotation.z = 0.4; P.rArm.rotation.z = -0.4; P.head.rotation.x = 0.3; P.mouth.scale.set(1.4, 2.4, 1); P.brow(-0.35); camFace(W, P, t, d, { ang: 0.2, r0: 3.0, r1: 2.5, drop: 0.5 }); }
    });
  };
}
function bcBuryShot(mode) { // 'bury' | 'day1' | 'crab' | 'day4' | 'castle' | 'day9' | 'mayor' | 'day20' | 'tour'
  return () => {
    const W = newWorld({ sky: 0x8fd8ff }); beachSet(W); const P = buriedYou(W, 0, 0.5);
    const hasCrab = !['bury', 'day1'].includes(mode) || mode === 'day1'; const C = crab({ mayor: ['day9', 'mayor', 'day20', 'tour'].includes(mode) }); W.scene.add(C);
    const hasCastle = ['castle', 'day9', 'mayor', 'day20', 'tour'].includes(mode) || mode === 'day4'; const K = sandCastle(0.9); if (hasCastle) W.scene.add(K);
    const lab = { day1: 'DAY 1', day4: 'DAY 4', day9: 'DAY 9', day20: 'DAY 20' }[mode]; if (lab) bcLabel(W, lab);
    let sh = null; if (mode === 'bury') { sh = new THREE.Group(); sh.add(box(0.05, 1.0, 0.05, 0x7a4f2a, 0, 0.5, 0)); sh.add(box(0.28, 0.32, 0.04, 0xd9342b, 0, -0.05, 0)); sh.position.set(0.8, 0.3, 0.6); sh.rotation.z = 0.4; W.scene.add(sh); }
    const kids = []; if (mode === 'day4') for (const [x, c] of [[-0.9, 0xffd21f], [0.9, 0x6ad36a]]) { const k = person({ shirt: c, pants: 0x3b6fd6, hair: 0x5a3a22, skin: 0xe0ac69, scale: 0.6 }); k.g.position.set(x, 0, 0.7); k.g.rotation.y = -Math.sign(x) * 1.2; W.scene.add(k.g); kids.push(k); }
    const tours = []; if (mode === 'day20' || mode === 'tour') { [[-1.2, 2.0, 0xff6f91], [-0.4, 2.6, 0x2ec4b6], [0.6, 2.4, 0xb05be0], [1.4, 2.0, 0xffd21f]].forEach(([x, z, c], i) => { const T = person({ shirt: c, pants: 0xc8a06a, hair: [0x2b1a10, 0xd9b84a, 0x888888, 0x111111][i], skin: [0xf1c27d, 0x8d5524, 0xf0c8a0, 0xc68642][i] }); T.g.position.set(x, 0, z); T.g.rotation.y = PI + Math.atan2(x, z - 0.5) * -1; W.scene.add(T.g); const cm = box(0.2, 0.14, 0.1, 0x222222); T.rArm.userData.end.add(cm); cm.position.set(0, -0.1, 0.12); tours.push(T); });
      const s = signPost('SEE THE HEAD $6', { w: 1.6, h: 0.35, pole: 1.3, bg: '#ffffff', fg: '#d9342b' }); s.position.set(1.5, 0, 0.0); s.rotation.y = -0.4; W.scene.add(s); }
    return S(W, (t, d) => {
      const h = headPos(P);
      P.mouth.scale.set(1.2, mode === 'bury' ? 1.8 : 0.6, 1); P.brow(mode === 'bury' ? -0.2 : 0.3);
      if (hasCastle) { const k = mode === 'day4' ? ease(clamp(t / (d * 0.8))) : 1; K.position.set(h.x, h.y + 0.28, h.z - 0.05); K.scale.setScalar(Math.max(0.01, 0.9 * k)); }
      if (C.parent) { if (mode === 'day1') { const k = ease(clamp(t / (d * 0.8))); C.position.set(lerp(1.4, h.x + 0.05, k), lerp(0.05, h.y + 0.3, k), lerp(1.0, h.z, k)); C.rotation.y = -0.6; }
        else if (hasCastle) { C.position.set(h.x, h.y + 0.28 + 0.62 * 0.9, h.z); C.rotation.y = 0.3 + sin(t * 2) * 0.2; }
        else { C.position.set(h.x + 0.05, h.y + 0.3, h.z); C.rotation.y = sin(t * 2) * 0.3; } }
      if (mode === 'bury') { C.visible = false; sh.rotation.z = 0.4 + sin(t * 8) * 0.2; }
      kids.forEach((k, i) => { k.rArm.rotation.x = -1.4 + sin(t * 10 + i) * 0.4; k.mouth.scale.set(1.4, 1.6, 1); });
      tours.forEach((T, i) => { T.rArm.rotation.x = -1.6; T.mouth.scale.set(1.3, 1.5, 1); });
      const fl = (mode === 'tour' && (t % 0.6) < 0.06) ? 0.5 : 0;
      if (mode === 'crab' || mode === 'mayor') { const cy = mode === 'mayor' ? h.y + 0.9 : h.y + 0.35; look(W.camera, [h.x + 0.35, cy + 0.35, h.z + lerp(2.0, 1.7, t / d)], [h.x, cy - 0.05, h.z]); }
      else if (mode === 'day20' || mode === 'tour') look(W.camera, [lerp(1.0, 0.8, t / d), 2.3, lerp(-2.6, -2.2, t / d)], [0, 1.1, 1.4]);
      else if (hasCastle) look(W.camera, [lerp(0.6, 0.4, t / d), 1.8, lerp(3.6, 3.2, t / d)], [0, 0.95, 0.5]);
      else look(W.camera, [lerp(0.5, 0.3, t / d), 1.4, lerp(2.9, 2.5, t / d)], [0, 0.55, 0.5]);
      return fl ? { flash: fl } : undefined;
    });
  };
}
function bcOutShot(mode) { // 'dig' | 'burn' | 'face' | 'final'
  return () => {
    const W = newWorld({ sky: 0xf3b27a }); beachSet(W); const P = youBC({ burn: true }); W.scene.add(P.g);
    const m = blob(0.9, 0xe8c888, 0, 0.0, 0.5, 1); m.scale.set(1, 0.25, 1); W.scene.add(m);
    const K = sandCastle(0.9); W.scene.add(K); const C = crab({ mayor: true }); W.scene.add(C);
    if (mode === 'dig') bcLabel(W, 'DAY 30');
    const sand = droplets(W, 40, 0.4, 1.6, 0xe8c888, 2);
    return S(W, (t, d) => {
      const k = mode === 'dig' ? ease(clamp(t / (d * 0.8))) : 1; P.g.position.set(0, lerp(-1.62, 0, k), 0.5);
      K.position.set(-1.2, 0, 1.2); C.position.set(-1.2, 0.62 * 0.9 + 0.27, 1.2); C.rotation.y = 0.6;
      if (mode === 'dig') { sand(t, 0, 0.5); P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.mouth.scale.set(1.8, 2.4, 1); look(W.camera, [lerp(0.6, 0.4, t / d), 2.2, lerp(5.6, 5.0, t / d)], [0, 1.3, 0.5]); }
      else { P.mouth.scale.set(1.2, 0.5, 1); P.brow(0.35); P.lArm.rotation.z = -0.2; P.rArm.rotation.z = 0.2;
        if (mode === 'burn') camFace(W, P, t, d, { ang: 0.1, r0: 2.6, r1: 2.1 });
        else if (mode === 'face') look(W.camera, [lerp(0.6, 0.4, t / d), 2.0, lerp(6.0, 5.4, t / d)], [0, 1.3, 0.5]);
        else { P.blink(t + 0.3); camFace(W, P, t, d, { ang: 0.25, r0: 4.5, r1: 2.3, drop: 0.5 }); } }
    });
  };
}
videos.beach = [
  { at: 0, build: bcWalkShot('walk') }, { at: 2, build: bcWalkShot('nosun') },
  { at: 4, build: dramaticPush(W => { beachSet(W); const P = youBC(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 7, build: bcBuryShot('bury') }, { at: 10, build: bcBuryShot('day1') }, { at: 12, build: bcBuryShot('crab') }, { at: 13, build: bcBuryShot('day4') }, { at: 16, build: bcBuryShot('castle') },
  { at: 17, build: bcBuryShot('day9') }, { at: 20, build: bcBuryShot('mayor') }, { at: 21, build: bcBuryShot('day20') }, { at: 23, build: bcBuryShot('tour') },
  { at: 25, build: bcOutShot('dig') }, { at: 28, build: bcOutShot('burn') }, { at: 30, build: bcOutShot('face') }, { at: 31, build: bcOutShot('final') },
];

/* =========================== STATUE / WALTER (video 22, classic) =========================== */
const GOLDM = () => new THREE.MeshLambertMaterial({ color: 0xffc21f, emissive: 0x4a3000, flatShading: true });
function youST(gold = false) {
  const P = person({ shirt: 0xf28c28, pants: 0x3b6fd6, hair: 0x2b1a10, skin: 0xe0ac69, shoe: 0x333333, brow: 0x2b1a10 });
  P.head.add(box(0.3, 0.12, 0.05, 0x2b1a10, 0, 0.13, 0.31));
  if (gold) { const g = GOLDM(); P.g.traverse(m => { if (m.isMesh && !P.eyes.includes(m) && m !== P.mouth) m.material = g; }); P.eyes.forEach(e => e.material = new THREE.MeshBasicMaterial({ color: 0x111111 })); }
  return P;
}
function walter(tag = true) { const b = bird(0x8a8f99); b.scale.setScalar(1.3); if (tag) { const t = nameTag('WALTER', 0.2, 0.13); t.position.set(0, 0.12, 0.18); b.add(t); } return b; }
function statuePose(P) { P.rArm.rotation.z = 2.6; P.rArm.rotation.x = -0.2; P.lArm.rotation.z = -0.25; P.head.rotation.y = 0.15; }
function parkSet(W, o = {}) {
  outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); for (const [x, z] of [[-4, -5], [4, -6], [-2, -9], [6, -2], [-6, -1]]) W.scene.add(tree(x, z, 1.5));
  W.scene.add(box(3, 0.05, 30, 0xd8c8a8, 0, 0.01, 0));
  const ped = new THREE.Group(); W.scene.add(ped); ped.add(box(1.2, 1.0, 1.2, 0xbbbbbb, 0, 0.5, 0)); ped.add(box(1.35, 0.12, 1.35, 0xaaaaaa, 0, 1.02, 0)); ped.add(plane(0.8, 0.3, chunkyText('UNKNOWN GUY', 600, 220, '#bbbbbb', '#555', 110), 0, 0.55, 0.61, false));
  const hat = new THREE.Group(); hat.position.set(0.9, 0, 1.0); W.scene.add(hat); hat.add(cyl(0.25, 0.25, 0.02, 0x222222, 12, 0, 0.01, 0)); const hc = cyl(0.15, 0.15, 0.18, 0x222222, 10, 0, 0.1, 0); hat.add(hc);
  const bench = new THREE.Group(); bench.position.set(-2.4, 0, 1.2); bench.rotation.y = 0.5; W.scene.add(bench); bench.add(box(1.6, 0.08, 0.5, 0x8a5a2a, 0, 0.5, 0)); bench.add(box(1.6, 0.4, 0.06, 0x8a5a2a, 0, 0.8, -0.22)); for (const x of [-0.7, 0.7]) bench.add(box(0.08, 0.5, 0.45, 0x333333, x, 0.25, 0));
  return { ped, hat };
}
function stHomeShot(mode) { // 'famous' | 'talent' | 'still' | 'paint'
  return () => {
    const W = newWorld({ sky: 0xe8dcc6 }); room(W.scene, 0xd9e8c8, 0x9a6a4a);
    const P = youST(mode === 'paint'); P.g.position.set(0, 0, 0.6); W.scene.add(P.g);
    const ss = []; if (mode === 'famous') for (let i = 0; i < 5; i++) { const s = sprite(starTex(), 0.3); W.scene.add(s); ss.push(s); }
    const balls = []; if (mode === 'talent') { camLabel(W, 'TALENT: 0', { bg: '#ffffff', fg: '#d9342b' }); for (let i = 0; i < 3; i++) { const b = blob(0.1, [0xd9342b, 0x3b6fd6, 0xffd21f][i], 0, 0, 0, 1); W.scene.add(b); balls.push(b); } }
    if (mode === 'still') camLabel(W, 'SKILL: STANDING STILL', { bg: '#ffffff', fg: '#2e7a4a', size: 0.12 });
    let can = null; if (mode === 'paint') { can = new THREE.Group(); can.add(cyl(0.15, 0.15, 0.25, 0xffc21f, 10)); can.add(plane(0.2, 0.1, chunkyText('GOLD', 300, 150, '#ffc21f', '#111', 110), 0, 0, 0.152, false)); P.lArm.userData.end.add(can); can.position.set(0, -0.2, 0.1); var drips = droplets(W, 20, 0.3, 2.3, 0xffc21f, 1.2); }
    return S(W, (t, d) => {
      if (mode === 'famous') { P.lArm.rotation.z = -2.4; P.rArm.rotation.z = 2.4; P.mouth.scale.set(2, 2.5, 1); P.brow(-0.3); ss.forEach((s, i) => { const a = t * 2 + i * 1.25; s.position.set(Math.cos(a) * 1.0, 2.3 + sin(a * 2) * 0.2, 0.6 + sin(a) * 0.5); s.material.rotation = t * 2; }); look(W.camera, [lerp(0.5, 0.3, t / d), 2.3, lerp(5.0, 4.4, t / d)], [0, 1.6, 0.6]); }
      if (mode === 'talent') { P.lArm.rotation.x = P.rArm.rotation.x = -1.2 + sin(t * 10) * 0.2; balls.forEach((b, i) => { const ph = (t * 1.2 + i / 3) % 1; b.position.set(-0.3 + i * 0.3, 2.6 - ph * ph * 2.6, 0.9); }); P.mouth.scale.set(1.3, 2.4, 1); P.brow(-0.3); look(W.camera, [lerp(0.5, 0.3, t / d), 2.2, lerp(4.4, 3.9, t / d)], [0, 1.6, 0.6]); }
      if (mode === 'still') { P.noBlink = true; P.mouth.scale.set(1, 0.5, 1); look(W.camera, [lerp(0.4, 0.3, t / d), 2.3, lerp(4.6, 4.2, t / d)], [0, 1.6, 0.6]); return { }; }
      if (mode === 'paint') { drips(t, 0, 0.6); P.rArm.rotation.x = -2.6; P.rArm.rotation.z = 0.3; P.lArm.rotation.x = -1.0; P.mouth.scale.set(1.6, 1.8, 1); look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(4.4, 3.8, t / d)], [0, 1.6, 0.6]); }
    });
  };
}
function stParkShot(mode) { // 'stand' | 'hours' | 'walter' | 'family' | 'coins' | 'money'
  return () => {
    const W = newWorld(); const { ped, hat } = parkSet(W);
    const P = youST(true); P.g.position.set(0, 1.08, 0); W.scene.add(P.g); statuePose(P);
    let lab = null;
    if (mode === 'stand') lab = dynLabel(W, 'HOUR 1', { bg: '#ffffff', fg: '#111' });
    if (mode === 'hours') camLabel(W, 'HOUR 91', { bg: '#ffffff', fg: '#d9342b' });
    const Wt = (mode === 'walter' || mode === 'family' || mode === 'coins' || mode === 'money') ? walter() : null; if (Wt) W.scene.add(Wt);
    const fam = []; if (mode === 'family' || mode === 'coins' || mode === 'money') for (let i = 0; i < 5; i++) { const b = bird([0x9aa0a6, 0x7a7f88, 0xaab0b6][i % 3]); b.scale.setScalar(0.9 + (i % 2) * 0.2); W.scene.add(b); fam.push(b); }
    const tour = []; const coins = [];
    if (mode === 'coins' || mode === 'money') { [[-1.2, 2.6, 0xff6f91], [0.2, 3.0, 0x2ec4b6], [1.4, 2.6, 0xb05be0]].forEach(([x, z, c]) => { const T = person({ shirt: c, pants: 0xc8a06a, hair: 0x5a3a22, skin: 0xf0c8a0 }); T.g.position.set(x, 0, z); T.g.rotation.y = PI + Math.atan2(x, z) * -0.6; W.scene.add(T.g); tour.push(T); }); for (let i = 0; i < 5; i++) { const c = cyl(0.05, 0.05, 0.02, 0xd9b84a, 10); W.scene.add(c); coins.push(c); } }
    if (mode === 'money') lab = dynLabel(W, '$0.00', { bg: '#6ad36a', fg: '#fff' });
    return S(W, (t, d) => {
      statuePose(P); P.noBlink = true; const h = headPos(P);
      if (lab && mode === 'stand') lab.userData.set('HOUR ' + Math.min(91, 1 + Math.floor(90 * clamp(t / (d * 0.85)))));
      if (lab && mode === 'money') { const c = Math.round(409 * clamp(t / (d * 0.85))); lab.userData.set('$' + (c / 100).toFixed(2)); }
      if (mode === 'hours') { P.g.position.x = sin(t * 30) * 0.01; P.eyes.forEach(e => e.scale.y = 1.3); P.mouth.scale.set(1, 0.4, 1); }
      if (Wt) { const k = mode === 'walter' ? ease(clamp(t / (d * 0.7))) : 1; Wt.position.set(lerp(h.x + 2.5, h.x, k), lerp(h.y + 2, h.y + 0.3, k), lerp(h.z + 1, h.z, k)); Wt.rotation.y = mode === 'walter' ? -0.6 : 0.3; Wt.userData.wings.forEach((w, i) => w.rotation.z = k < 1 ? sin(t * 40) * 0.8 * (i ? -1 : 1) : 0); }
      const spots = [[0.75, 2.4, 0.0], [-0.45, 2.0, 0.05], [0.45, 2.0, 0.05], [-0.2, 2.75, 0.1], [0.25, 2.75, -0.1]];
      fam.forEach((b, i) => { const [x, y, z] = spots[i]; const k = mode === 'family' ? ease(clamp((t - i * 0.15) / 0.6)) : 1; b.position.set(lerp(x + 2, x, k), lerp(y + 2, y + 1.08, k), z); b.rotation.y = 0.3 * (i % 2 ? 1 : -1); });
      tour.forEach((T, i) => { T.rArm.rotation.x = -1.2 - Math.abs(sin(t * 4 + i)) * 0.6; T.mouth.scale.set(1.3, 1.4, 1); });
      coins.forEach((c, i) => { const ph = (t * 0.9 + i / 5) % 1; const T = tour[i % 3]; c.position.set(lerp(T.g.position.x, hat.position.x, ph), lerp(1.8, 0.15, ph) + sin(ph * PI) * 0.8, lerp(T.g.position.z, hat.position.z, ph)); c.rotation.x = t * 10; });
      if (mode === 'stand') look(W.camera, [lerp(0.8, 0.5, t / d), 2.8, lerp(7.4, 6.6, t / d)], [0, 2.0, 0]);
      else if (mode === 'hours') camFace(W, P, t, d, { ang: 0.1, r0: 2.6, r1: 2.0 });
      else if (mode === 'walter') look(W.camera, [h.x + 0.6, h.y + 0.6, h.z + lerp(2.6, 2.2, t / d)], [h.x, h.y + 0.1, h.z]);
      else if (mode === 'family') look(W.camera, [lerp(0.6, 0.4, t / d), 2.9, lerp(5.0, 4.5, t / d)], [0, 2.7, 0]);
      else look(W.camera, [lerp(3.6, 3.3, t / d), 3.4, lerp(4.6, 4.2, t / d)], [0, 2.0, 0.6]);
    });
  };
}
function stTruckShot() {
  const W = newWorld(); streetPZ(W);
  const tr = new THREE.Group(); W.scene.add(tr); tr.add(box(1.8, 1.6, 1.6, 0xffffff, 0, 1.1, 1.6)); tr.add(box(1.8, 0.3, 3.2, 0x555a60, 0, 0.5, -0.8)); for (const [x, z] of [[-0.9, 1.6], [0.9, 1.6], [-0.9, -1.6], [0.9, -1.6]]) { const w = cyl(0.35, 0.35, 0.22, 0x222222, 10, x, 0.35, z); w.rotation.z = PI / 2; tr.add(w); }
  tr.add(plane(1.4, 0.4, chunkyText('CITY', 500, 150, '#ffffff', '#1e3a8a', 120), 0.91, 1.3, 1.6, false)).children.at(-1).rotation.y = PI / 2;
  const P = youST(true); P.g.position.set(0, 0.65, -0.8); tr.add(P.g); const Wt = walter(); tr.add(Wt);
  return S(W, (t, d) => { statuePose(P); tr.rotation.y = PI / 2; tr.position.set(lerp(-3, 3, t / d), 0, 0.3); Wt.position.set(0, 0.65 + 2.42, -0.8); look(W.camera, [tr.position.x - 1.0, 3.6, 8.6], [tr.position.x, 2.4, 0.3]); });
}
function museumSet(W) {
  room(W.scene, 0xe8e0d0, 0x8a6a4a, 14, false);
  for (const [x, c] of [[-3.2, '#3b6fd6'], [3.2, '#d9342b']]) { W.scene.add(box(1.4, 1.1, 0.06, 0xd9b84a, x, 2.8, -2.88)); W.scene.add(plane(1.2, 0.9, chunkyText('ART', 400, 300, c, '#fff', 150), x, 2.8, -2.84, false)); }
  W.scene.add(plane(2.6, 0.5, chunkyText('CITY MUSEUM', 1000, 200, '#e8e0d0', '#5a3a22', 150), 0, 4.2, -2.88, false));
  W.scene.add(box(1.4, 1.0, 1.4, 0xffffff, 0, 0.5, -0.8));
  const gl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.2, 1.5), new THREE.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.18, depthWrite: false })); gl.position.set(0, 2.6, -0.8); gl.renderOrder = 5; W.scene.add(gl);
  for (const x of [-1.4, 1.4]) { W.scene.add(cyl(0.05, 0.12, 1.0, 0xd9b84a, 8, x, 0.5, 0.6)); } const rope = box(2.8, 0.05, 0.05, 0xd9342b, 0, 0.9, 0.6); W.scene.add(rope);
  W.scene.add(plane(0.6, 0.25, chunkyText('WALTER', 500, 200, '#d9b84a', '#111', 140), 0, 0.6, -0.09, false));
  const P = youST(true); P.g.position.set(0, 1.0, -0.8); W.scene.add(P.g); statuePose(P); const Wt = walter(); W.scene.add(Wt);
  return { P, Wt };
}
function stMuseumShot(mode) { // 'move' | 'glass' | 'line' | 'see' | 'final'
  return () => {
    const W = newWorld({ sky: 0xe8e0d0 }); const { P, Wt } = museumSet(W);
    const ppl = []; if (mode === 'line' || mode === 'see') for (let i = 0; i < 8; i++) { const Q = person({ shirt: [0xff6f91, 0x2ec4b6, 0xb05be0, 0xffd21f, 0x6ad36a, 0x3b6fd6, 0xd9342b, 0xf28c28][i], pants: 0x555a60, hair: [0x2b1a10, 0xd9b84a, 0x888888, 0x111111][i % 4], skin: [0xf1c27d, 0x8d5524, 0xf0c8a0, 0xc68642][i % 4] }); Q.g.position.set(-0.9 + (i % 2) * 0.5, 0, 1.4 + i * 0.9); Q.g.rotation.y = PI; W.scene.add(Q.g); ppl.push(Q); }
    if (mode === 'glass') camLabel(W, 'DO NOT TAP THE GLASS', { bg: '#ffffff', fg: '#d9342b', size: 0.11 });
    if (mode === 'line') camLabel(W, 'WAIT: 3 HOURS', { bg: '#ffffff', fg: '#111' });
    const sp = []; if (mode === 'see') for (let i = 0; i < 4; i++) { const s = sprite(starTex(), 0.18); W.scene.add(s); sp.push(s); }
    return S(W, (t, d) => {
      statuePose(P); P.noBlink = true; const h = headPos(P); Wt.position.set(h.x, h.y + 0.3, h.z); Wt.rotation.y = 0.2 + sin(t * 2) * 0.3;
      ppl.forEach((Q, i) => { Q.lArm.rotation.x = i === 0 ? -1.6 : 0; Q.mouth.scale.set(1.3, 1.6, 1); Q.head.rotation.x = -0.3; });
      sp.forEach((s, i) => { const a = t * 3 + i * 1.6; s.position.set(h.x + Math.cos(a) * 0.4, h.y + 0.55 + sin(a * 2) * 0.05, h.z + sin(a) * 0.4); s.material.rotation = t * 3; });
      if (mode === 'move' || mode === 'glass') look(W.camera, [lerp(0.6, 0.4, t / d), 2.6, lerp(6.0, 5.2, t / d)], [0, 2.1, -0.8]);
      else if (mode === 'line') look(W.camera, [3.6, 5.6, 5.6], [-0.3, 2.0, 0.6]);
      else if (mode === 'see') look(W.camera, [h.x + 0.4, h.y + 0.5, h.z + lerp(2.2, 1.8, t / d)], [h.x, h.y + 0.25, h.z]);
      else { P.brow(0.35); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.2; camFace(W, P, t, d, { ang: 0.15, r0: 4.0, r1: 2.3, drop: 0.3 }); }
    });
  };
}
videos.statue = [
  { at: 0, build: stHomeShot('famous') }, { at: 2, build: stHomeShot('talent') }, { at: 4, build: stHomeShot('still') },
  { at: 6, build: dramaticPush(W => { room(W.scene, 0xd9e8c8, 0x9a6a4a); const P = youST(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 9, build: stHomeShot('paint') }, { at: 10, build: stParkShot('stand') }, { at: 12, build: stParkShot('hours') }, { at: 13, build: stParkShot('walter') }, { at: 15, build: stParkShot('family') },
  { at: 17, build: stParkShot('coins') }, { at: 18, build: stParkShot('money') }, { at: 21, build: stTruckShot }, { at: 23, build: stMuseumShot('move') }, { at: 24, build: stMuseumShot('glass') },
  { at: 25, build: stMuseumShot('line') }, { at: 27, build: stMuseumShot('see') }, { at: 29, build: stMuseumShot('final') },
];

/* =========================== BATCH 7 helpers =========================== */
function shotOf(wopts, setup, upd) { return () => { const W = newWorld(wopts); const c = setup(W) || {}; return S(W, (t, d) => upd(t, d, c, W)); }; }
function worldWord(W, text, { bg = '#ffffff', fg = '#d9342b', size = 0.3 } = {}) { const sp = wordSprite(text, { bg, fg, size, w: Math.max(400, text.length * 110), h: 260, font: 160 }); W.scene.add(sp); return sp; }
function pulse(sp, t, base, period = 1.1) { const ph = (t % period) / period; sp.scale.set(sp.userData.w0 ?? (sp.userData.w0 = sp.scale.x), sp.userData.h0 ?? (sp.userData.h0 = sp.scale.y), 1); const k = ph < 0.15 ? 1 + 0.6 * (1 - ph / 0.15) : 1; sp.scale.set(sp.userData.w0 * k * base, sp.userData.h0 * k * base, 1); sp.material.opacity = ph < 0.7 ? 1 : 1 - (ph - 0.7) / 0.3; }
function runCycle(P, t, sp = 14) { walkCycle(P, t, sp, 1.0); P.lArm.rotation.x *= 1.3; P.rArm.rotation.x *= 1.3; P.g.position.y = Math.abs(sin(t * sp)) * 0.12; }
function crowd(W, n, x0, x1, z0, z1, seed = 3, mk = goose) { const r = rng(seed); const a = []; for (let i = 0; i < n; i++) { const g = mk(); g.position.set(lerp(x0, x1, r()), 0, lerp(z0, z1, r())); g.rotation.y = (r() - 0.5) * 1.2; g.userData.ph = r() * 6; W.scene.add(g); a.push(g); } return a; }
function waddle(a, t) { a.forEach(g => { g.rotation.z = sin(t * 8 + g.userData.ph) * 0.08; }); }
function talkMouth(P, t, k = 1) { P.mouth.scale.set(1.2, (1 + Math.abs(sin(t * 14)) * 1.6) * k, 1); }

/* =========================== HICCUPS (batch 7, classic) =========================== */
function youHC() { const P = person({ shirt: 0x6ad36a, pants: 0x5a3a8a, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: 0x333333, brow: 0x8a6a2a }); P.head.add(box(0.34, 0.06, 0.04, 0x8a6a2a, 0, 0.12, 0.31)); return P; }
function goose(s = 1) {
  const g = new THREE.Group(); g.add(box(0.36, 0.3, 0.55, 0xffffff, 0, 0.42, 0)); g.add(box(0.3, 0.12, 0.2, 0xeeeeee, 0, 0.48, -0.3));
  g.add(box(0.1, 0.42, 0.1, 0xffffff, 0, 0.75, 0.22)); g.add(box(0.16, 0.15, 0.2, 0xffffff, 0, 0.98, 0.25)); g.add(box(0.08, 0.06, 0.16, 0xf28c28, 0, 0.96, 0.4));
  for (const s2 of [-1, 1]) { g.add(box(0.03, 0.03, 0.02, 0x111111, s2 * 0.082, 1.01, 0.3)); g.add(box(0.04, 0.28, 0.04, 0xf28c28, s2 * 0.08, 0.14, 0)); g.add(box(0.1, 0.02, 0.12, 0xf28c28, s2 * 0.08, 0.01, 0.05)); }
  g.scale.setScalar(s); return g;
}
function hicJolt(P, t, period = 1.1) { const ph = (t % period) / period; const k = ph < 0.12 ? sin(ph / 0.12 * PI) : 0; P.g.position.y += k * 0.14; P.lArm.rotation.z = -0.1 - k * 0.3; P.rArm.rotation.z = 0.1 + k * 0.3; P.eyes.forEach(e => e.scale.y = 1 + k * 0.6); P.mouth.scale.set(1 + k, 1 + k * 3, 1); return k; }
function hcRoom(W, o = {}) { room(W.scene, 0xf2d6c2, 0x9a6a4a); let C = null; if (o.couch !== false) { C = couch(0x8e6bbf); C.position.set(2.2, 0, -2.1); W.scene.add(C); } return C; }
function biscuits() { const c = cat(0xf28c28); c.scale.setScalar(1.6); const t = nameTag('MR BISCUITS', 0.3, 0.16); t.position.set(0, 0.25, 0.26); c.add(t); return c; }
const hcShot = {
  hic: shotOf({}, W => { hcRoom(W); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const w = worldWord(W, 'HIC!'); return { P, w }; }, (t, d, c, W) => {
    c.P.g.position.y = 0; hicJolt(c.P, t, 0.9); c.w.position.set(0.45, 2.85, 0.6); pulse(c.w, t, 0.8, 0.9); look(W.camera, [lerp(0.5, 0.3, t / d), 2.2, lerp(4.6, 4.0, t / d)], [0, 1.6, 0.6]); }),
  goose: shotOf({}, W => { hcRoom(W); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const w = worldWord(W, 'HONK!', { fg: '#f28c28' }); return { P, w }; }, (t, d, c, W) => {
    c.P.g.position.y = 0; hicJolt(c.P, t, 0.9); c.P.brow(0.3); const h = headPos(c.P); c.w.position.set(h.x - 0.1, h.y + 0.6, h.z); pulse(c.w, t, 0.5, 0.9); camFace(W, c.P, t, d, { ang: -0.2, r0: 3.4, r1: 2.9, drop: 0.6 }); }),
  cat: shotOf({}, W => { const C = hcRoom(W); const K = biscuits(); K.position.set(2.0, 0.71, -2.0); K.rotation.y = -0.5; W.scene.add(K); const P = youHC(); P.g.position.set(-0.6, 0, 0.4); P.g.rotation.y = 0.6; W.scene.add(P.g); return { P, K }; }, (t, d, c, W) => {
    c.P.g.position.y = 0; const k = hicJolt(c.P, t, 0.9); c.K.position.y = 0.71 + k * 0.1; c.K.children[1].rotation.y = 0; look(W.camera, [lerp(1.7, 1.6, t / d), 2.1, lerp(1.2, 0.8, t / d)], [2.0, 0.75, -2.0]); }),
  upside: shotOf({}, W => { hcRoom(W); const P = youHC(); W.scene.add(P.g); const gl = cyl(0.08, 0.06, 0.2, 0x9fd8ff, 8); P.rArm.userData.end.add(gl); gl.position.set(0, -0.15, 0.08); return { P }; }, (t, d, c, W) => {
    const P = c.P; P.g.rotation.z = PI; P.g.position.set(0, 2.55 + sin(t * 3) * 0.03, 0.6); P.rArm.rotation.x = -2.6; P.lArm.rotation.z = 0.6; P.lLeg.rotation.z = 0.3; P.rLeg.rotation.z = -0.3; P.mouth.scale.set(1.4, 1.4, 1);
    look(W.camera, [lerp(0.5, 0.3, t / d), 1.5, lerp(5.0, 4.4, t / d)], [0, 1.3, 0.6]); }),
  nothing: shotOf({}, W => { hcRoom(W); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const w = worldWord(W, 'HIC!'); return { P, w }; }, (t, d, c, W) => {
    c.P.g.position.y = 0; hicJolt(c.P, t + 0.5, 0.8); c.P.brow(0.35); const h = headPos(c.P); c.w.position.set(h.x - 0.55, h.y + 0.5, h.z); pulse(c.w, t + 0.5, 0.6, 0.8); camFace(W, c.P, t, d, { ang: 0.25, r0: 2.6, r1: 2.2 }); }),
  breath: shotOf({}, W => { hcRoom(W); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const lab = dynLabel(W, '1', { bg: '#ffffff', fg: '#111' }); const ch = [-1, 1].map(s => { const b = blob(0.13, 0xf0c8a0, s * 0.2, 0.18, 0.26); P.head.add(b); return b; }); return { P, lab, ch }; }, (t, d, c, W) => {
    const P = c.P; const k = clamp(t / d); c.lab.userData.set(String(1 + Math.floor(k * 8.99)) + ' SEC'); P.mouth.scale.set(0.6, 0.4, 1); P.noBlink = true; P.eyes.forEach(e => e.scale.y = 1.4);
    P.headMesh.material = mat(new THREE.Color(0xf0c8a0).lerp(new THREE.Color(0xd9342b), k * 0.7).getHex()); c.ch.forEach(b => { b.scale.setScalar(1 + k * 0.6); b.material = P.headMesh.material; });
    camFace(W, P, t, d, { ang: 0.0, r0: 2.4, r1: 2.0 }); }),
  still: shotOf({}, W => { hcRoom(W); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const ws = [0, 1, 2].map(() => worldWord(W, 'HIC!')); return { P, ws }; }, (t, d, c, W) => {
    c.P.g.position.y = 0; hicJolt(c.P, t, 0.6); c.P.brow(0.4); c.ws.forEach((w, i) => { w.position.set(-0.6 + i * 0.6, 3.0 + (i % 2) * 0.3, 0.6); pulse(w, t + i * 0.2, 0.6, 0.6); }); look(W.camera, [lerp(0.4, 0.3, t / d), 2.3, lerp(4.8, 4.2, t / d)], [0, 1.8, 0.6]); }),
  mirror: shotOf({}, W => { hcRoom(W, { couch: false }); const fr = new THREE.Group(); fr.position.set(0, 0, -1.2); W.scene.add(fr); fr.add(box(1.4, 0.1, 0.1, 0xd9b84a, 0, 2.75, 0)); fr.add(box(0.1, 2.7, 0.1, 0xd9b84a, -0.7, 1.35, 0)); fr.add(box(0.1, 2.7, 0.1, 0xd9b84a, 0.7, 1.35, 0));
    const bg = box(1.4, 2.7, 0.02, 0xcfeaff, 0, 1.35, -1.0); bg.material = new THREE.MeshBasicMaterial({ color: 0xcfeaff }); fr.add(bg);
    const G = new THREE.Group(); G.rotation.y = PI / 2; G.position.x = 0.5; W.scene.add(G); W.scene.remove(fr); G.add(fr); const P = youHC(); P.g.rotation.y = PI; G.add(P.g); const Q = youHC(); Q.g.position.set(0, 0, -1.9); G.add(Q.g); return { P, Q }; }, (t, d, c, W) => {
    const k = ease(clamp(t / 0.5)); for (const [X, z0, z1] of [[c.P, 0.4, -0.5], [c.Q, -2.8, -1.9]]) { X.g.position.set(0, Math.max(0, sin(k * PI)) * 0.4, lerp(z0, z1, k)); X.lArm.rotation.z = -1.4 * k; X.rArm.rotation.z = 1.4 * k; X.mouth.scale.set(2, 4 * k + 1, 1); X.brow(-0.4 * k); }
    look(W.camera, [-0.6, 2.4, lerp(6.4, 5.8, t / d)], [-0.6, 1.7, 0]); }),
  scared: shotOf({}, W => { hcRoom(W, { couch: false }); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); return { P }; }, (t, d, c, W) => {
    const P = c.P; P.g.position.x = sin(t * 40) * 0.03; P.mouth.scale.set(2.2, 5, 1); P.eyes.forEach(e => e.scale.set(1.5, 1.8, 1)); P.brow(-0.5); P.lArm.rotation.z = -2.8; P.rArm.rotation.z = 2.8; P.hairMesh.position.y = 0.62 + 0.15;
    camFace(W, P, t, d, { ang: 0.1, r0: 2.4, r1: 1.9 }); return { flash: Math.max(0, 0.6 - t * 2) }; }),
  run: shotOf({}, W => { streetPZ(W); const P = youHC(); P.g.rotation.y = PI / 2; W.scene.add(P.g); const lab = dynLabel(W, 'MILE 0', { bg: '#ffffff', fg: '#111' }); return { P, lab }; }, (t, d, c, W) => {
    const P = c.P; const x = lerp(-6, 6, t / d); runCycle(P, t); P.g.position.x = x; P.g.position.z = 0; P.mouth.scale.set(2, 4, 1); P.lArm.rotation.z = -0.5; c.lab.userData.set('MILE ' + Math.min(4, Math.floor(t / d * 4.99)));
    look(W.camera, [x - 1.2, 2.0, 5.0], [x + 0.6, 1.4, 0]); }),
  farm: (n) => shotOf({}, W => { outside(W.scene, 0x7cc85c, false); W.scene.add(sunSprite()); W.scene.add(fence(-7));
    const barn = new THREE.Group(); barn.position.set(-4, 0, -6); W.scene.add(barn); barn.add(box(4, 3, 3, 0xc0392b, 0, 1.5, 0)); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.0, 1.6, 4), mat(0x5a3a22)); rf.position.y = 3.8; rf.rotation.y = PI / 4; barn.add(rf); barn.add(box(1.4, 2, 0.06, 0xffffff, 0, 1, 1.52));
    const G = crowd(W, n === 'many' ? 70 : 14, -5, 5, -5, 2.5, 4); if (n === 'many') camLabel(W, '206 GEESE', { bg: '#ffffff', fg: '#111' });
    const P = youHC(); P.g.position.set(0, 0, 2.4); W.scene.add(P.g); return { P, G }; }, (t, d, c, W) => {
    waddle(c.G, t); const P = c.P;
    if (n === 'arrive') { P.g.rotation.y = PI; P.g.position.z = lerp(4.0, 2.2, ease(clamp(t / d))); runCycle(P, t); look(W.camera, [0.4, 2.3, lerp(7.5, 7.0, t / d)], [0, 1.2, 0]); P.g.rotation.y = 0; c.G.forEach(g => g.lookAt(P.g.position.x, 0, P.g.position.z)); }
    else { P.g.position.y = 0; hicJolt(P, t, 0.9); c.G.forEach(g => g.lookAt(P.g.position.x, 0, P.g.position.z)); look(W.camera, [lerp(1.5, 1.0, t / d), 5.5, lerp(10, 9, t / d)], [0, 0.6, -0.5]); } }),
  leader: shotOf({}, W => { outside(W.scene, 0x7cc85c, false); W.scene.add(sunSprite()); const G = []; for (let r = 1; r <= 5; r++) for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const g = goose(); g.position.set(s * (r * 0.55 + j * 0.3), 0, -r * 0.8 - j * 0.4); g.userData.ph = r + j; W.scene.add(g); G.push(g); }
    const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const crown = new THREE.Group(); crown.add(box(0.5, 0.15, 0.5, 0xffc21f, 0, 0, 0)); for (const [x, z] of [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]]) crown.add(box(0.08, 0.15, 0.08, 0xffc21f, x, 0.12, z)); crown.position.y = 0.78; P.head.add(crown); camLabel(W, 'LEADER', { bg: '#ffd21f', fg: '#111' }); return { P, G }; }, (t, d, c, W) => {
    waddle(c.G, t); c.P.g.position.y = 0; hicJolt(c.P, t, 1.0); c.P.brow(0.2); look(W.camera, [lerp(0.8, 0.5, t / d), 2.6, lerp(5.2, 4.5, t / d)], [0, 1.4, -1.0]); }),
  home: shotOf({}, W => { lawn(W); const P = youHC(); P.g.rotation.y = -PI / 2; W.scene.add(P.g); const G = []; for (let i = 0; i < 16; i++) { const g = goose(); g.rotation.y = -PI / 2; g.userData.ph = i; W.scene.add(g); G.push(g); } return { P, G }; }, (t, d, c, W) => {
    const x = lerp(5, -1.5, t / d); c.P.g.position.set(x, 0, 0.5); walkCycle(c.P, t, 9, 0.6); c.G.forEach((g, i) => { g.position.set(x + 1.0 + (i >> 1) * 0.7, Math.abs(sin(t * 9 + i)) * 0.05, 0.5 + ((i & 1) ? 0.35 : -0.35)); }); waddle(c.G, t);
    look(W.camera, [x + 0.9, 2.6, 6.8], [x + 0.9, 0.8, 0]); }),
  catLeaves: shotOf({}, W => { hcRoom(W); const K = biscuits(); K.rotation.y = PI / 2; W.scene.add(K); const sc = suitcase(); sc.scale.setScalar(0.5); W.scene.add(sc); const G = crowd(W, 10, -3.5, 3.5, -2.2, 0.0, 9); const P = youHC(); P.g.position.set(-1.6, 0, 0.8); P.g.rotation.y = 0.5; W.scene.add(P.g); return { K, sc, G, P }; }, (t, d, c, W) => {
    const x = lerp(-1.0, 3.0, t / d); c.K.position.set(x, Math.abs(sin(t * 10)) * 0.04, 0.6); c.sc.position.set(x - 0.5, 0, 0.3); waddle(c.G, t); c.P.mouth.scale.set(1.4, 2, 1); c.P.brow(0.3);
    look(W.camera, [x + 2.4, 1.5, 3.4], [x + 0.3, 0.2, 0.6]); }),
  couchOut: shotOf({}, W => { lawn(W); const C = couch(0x8e6bbf); W.scene.add(C); const K = biscuits(); W.scene.add(K); const G = crowd(W, 12, -4, -1, -3, 1, 5); return { C, K, G }; }, (t, d, c, W) => {
    const k = clamp(t / d); c.C.position.set(lerp(0.2, 4.0, k), 0, lerp(-3.8, 1.5, k)); c.C.rotation.y = -0.6; c.K.position.set(c.C.position.x, 0.71, c.C.position.z); c.K.rotation.y = -0.6; waddle(c.G, t);
    look(W.camera, [c.C.position.x - 1.5, 2.2, c.C.position.z + 4.0], [c.C.position.x, 0.3, c.C.position.z]); }),
  end: (fin) => shotOf({}, W => { hcRoom(W, { couch: false }); const P = youHC(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const G = crowd(W, 18, -3.5, 3.5, -2.4, 0.2, 12); G.push(...crowd(W, 4, -2.2, 2.2, 1.0, 1.6, 2)); const w = worldWord(W, 'HIC!'); return { P, G, w }; }, (t, d, c, W) => {
    waddle(c.G, t); c.G.forEach(g => g.lookAt(0, 0, 0.6)); c.P.g.position.y = 0; hicJolt(c.P, t, 1.0); c.P.brow(0.35); const h = headPos(c.P); c.w.position.set(h.x + 0.6, h.y + 0.45, h.z); pulse(c.w, t, 0.6, 1.0);
    if (fin) { c.P.mouth.rotation.z = 0.15; camFace(W, c.P, t, d, { ang: 0.2, r0: 4.2, r1: 2.3, drop: 0.5 }); } else look(W.camera, [lerp(0.6, 0.4, t / d), 2.8, lerp(6.2, 5.4, t / d)], [0, 1.2, 0.0]); }),
};
videos.hiccups = [
  { at: 0, build: hcShot.hic }, { at: 2, build: hcShot.goose }, { at: 4, build: hcShot.cat }, { at: 7, build: hcShot.upside }, { at: 9, build: hcShot.nothing }, { at: 10, build: hcShot.breath }, { at: 12, build: hcShot.still },
  { at: 14, build: dramaticPush(W => { hcRoom(W); const P = youHC(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 19, build: hcShot.mirror }, { at: 21, build: hcShot.scared }, { at: 23, build: hcShot.run }, { at: 24, build: hcShot.farm('arrive') }, { at: 25, build: hcShot.farm('many') }, { at: 27, build: hcShot.leader },
  { at: 30, build: hcShot.home }, { at: 31, build: hcShot.catLeaves }, { at: 33, build: hcShot.couchOut }, { at: 34, build: hcShot.end(false) }, { at: 36, build: hcShot.end(true) },
];

/* =========================== MASCOT (batch 7, start at the ending) =========================== */
const HAM = 0xc8843a;
function youMS(o = {}) { const P = person({ shirt: 0xffffff, pants: 0x3b6fd6, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0x222222, cap: o.noCap ? null : 0x2e7a4a, brow: 0x111111 }); P.torso.add(box(0.2, 0.2, 0.02, 0xd9342b, 0, 0.55, 0.215)); return P; }
function hamster(o = {}) {
  const P = person({ shirt: HAM, pants: HAM, hair: null, skin: HAM, shoe: 0xf0c8a0, brow: 0x5a3a1a });
  P.head.scale.setScalar(1.7); P.head.position.y = 1.75;
  for (const s of [-1, 1]) { P.head.add(blob(0.12, 0xf0a0a0, s * 0.24, 0.66, 0)); P.head.add(blob(0.1, 0xf6dcc0, s * 0.17, 0.16, 0.27)); }
  P.head.add(box(0.12, 0.1, 0.03, 0xffffff, 0, 0.08, 0.3)); P.torso.add(box(0.5, 0.55, 0.02, 0xf6dcc0, 0, 0.4, 0.215));
  P.eyes.forEach(e => e.scale.set(1.3, 1.2, 1)); P.mouth.visible = false;
  if (o.tag !== false) { const t = nameTag(o.tag || 'CHUCK', 0.3, 0.2); t.position.set(0, 0.62, 0.23); P.torso.add(t); }
  if (o.inside) { const f = box(0.22, 0.2, 0.02, 0x8d5524, 0, 0.36, 0.3); P.head.add(f); f.add(box(0.03, 0.04, 0.01, 0x111111, -0.05, 0.02, 0.012)); f.add(box(0.03, 0.04, 0.01, 0x111111, 0.05, 0.02, 0.012)); }
  return P;
}
function uncleRay() { const P = person({ shirt: 0x3b6fd6, pants: 0xc8a06a, hair: 0xbbbbbb, skin: 0xf0c8a0, shoe: 0x5a3a22, cap: 0xd9342b, brow: 0x999999 }); P.head.add(box(0.4, 0.1, 0.05, 0xbbbbbb, 0, 0.13, 0.31)); P.torso.add(box(0.76, 0.4, 0.5, 0x3b6fd6, 0, 0.3, 0.06)); return P; }
function chuckGuy() { const P = person({ shirt: 0x9aa0a6, pants: 0x555a60, hair: 0x111111, skin: 0xf1c27d, shoe: 0x111111, cap: 0x2e7a4a }); return P; }
function hotdog() { const g = new THREE.Group(); g.add(box(0.36, 0.08, 0.12, 0xe8c27a, 0, 0, 0)); g.add(box(0.42, 0.06, 0.06, 0xb0413e, 0, 0.05, 0)); g.add(box(0.3, 0.015, 0.03, 0xffd21f, 0, 0.085, 0)); return g; }
function stadium(W, o = {}) {
  W.scene.add(box(80, 0.2, 80, 0x4fae4f, 0, -0.1, 0)); for (let i = -10; i < 10; i++) W.scene.add(box(80, 0.01, 1.5, 0x5cbf5c, 0, 0.003, i * 3));
  const dirt = box(10, 0.02, 10, 0xc8945a, 0, 0.01, 14); dirt.rotation.y = PI / 4; W.scene.add(dirt);
  const st = new THREE.Group(); W.scene.add(st); const r = rng(o.seed || 5); const fans = [];
  for (let row = 0; row < 9; row++) { st.add(box(30, 0.5, 1.2, 0x8a8f99, 0, 0.25 + row * 0.5, -row * 1.2)); st.add(box(30, 0.08, 0.3, 0x3b6fd6, 0, 0.55 + row * 0.5, -row * 1.2 + 0.1));
    if (o.crowd !== false) for (let x = -7; x <= 7; x += 1.1) { if (r() < 0.35) continue; if (o.gap && Math.abs(x - o.gap[0]) < 1.5 && row === o.gap[1]) continue; const F = person({ shirt: [0xd9342b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xff6f91, 0xffffff][Math.floor(r() * 6)], pants: 0x555a60, hair: [0x2b1a10, 0xd9b84a, 0x888888, 0x111111][Math.floor(r() * 4)], skin: [0xf1c27d, 0x8d5524, 0xf0c8a0, 0xc68642][Math.floor(r() * 4)], scale: 0.85 });
      sitPose(F); F.g.position.set(x + r() * 0.3, 0.5 + row * 0.5 + 0.08, -row * 1.2 + 0.1); F.g.userData.ph = r() * 6; st.add(F.g); fans.push(F); } }
  st.position.z = o.z ?? -4; st.position.y = o.y ?? 0;
  return { st, fans };
}
function seatAt(st, P, x, row) { sitPose(P); P.g.position.set(x, 0.5 + row * 0.5 + 0.08, -row * 1.2 + 0.1); st.add(P.g); }
function cheer(fans, t) { fans.forEach(F => { const k = sin(t * 6 + F.g.userData.ph); F.lArm.rotation.x = F.rArm.rotation.x = k > 0.6 ? -2.6 : -0.6; }); }
function danceHam(P, t) { P.g.position.y = Math.abs(sin(t * 7)) * 0.3; P.lArm.rotation.z = -1.5 - sin(t * 7) * 1.0; P.rArm.rotation.z = 1.5 - sin(t * 7) * 1.0; P.g.rotation.y = sin(t * 3.5) * 0.5; P.lLeg.rotation.x = sin(t * 7) * 0.5; P.rLeg.rotation.x = -sin(t * 7) * 0.5; }
const msShot = {
  dance: (rew) => shotOf({ sky: 0x8fd0ff }, W => { const { fans } = stadium(W, { z: -6 }); const P = hamster({ inside: true, tag: 'CHUCK' }); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); if (!rew) confetti(W); return { P, fans, cf: null }; }, (t, d, c, W) => {
    cheer(c.fans, t); danceHam(c.P, rew ? -t * 2 : t); look(W.camera, [lerp(0.6, 0.3, t / d), 2.6, lerp(7.0, 6.4, t / d)], [0, 1.8, 0.5]); if (rew) return { rewind: true, tint: 'rgba(40,60,120,0.18)' }; }),
  seats: (mode) => shotOf({ sky: 0x8fd0ff }, W => { const { st, fans } = stadium(W, { z: 0, gap: [0, 4] }); const P = youMS(); seatAt(st, P, -0.35, 4); const R = uncleRay(); seatAt(st, R, 0.45, 4);
    let hd = null; if (mode === 'dog') { hd = hotdog(); P.rArm.userData.end.add(hd); hd.position.set(0, -0.12, 0.1); hd.rotation.y = PI / 2; const ps = priceSprite('$19', 0.35); ps.position.set(-0.35, 4.3, -4.0); st.add(ps); }
    if (mode === 'seat') camLabel(W, 'SEAT 4,012', { bg: '#ffffff', fg: '#111' });
    let ball = null; if (mode === 'ball') { ball = blob(0.12, 0xffffff, 0, 0, 0, 1); W.scene.add(ball); }
    return { P, R, fans, ball }; }, (t, d, c, W) => {
    cheer(c.fans, t); const h = headPos(c.P);
    if (mode === 'game') { c.R.rArm.rotation.x = -2.4 + sin(t * 8) * 0.3; talkMouth(c.R, t); c.P.mouth.scale.set(1.3, 1.3, 1); look(W.camera, [h.x + 0.4, h.y + 0.3, h.z + lerp(4.2, 3.6, t / d)], [h.x + 0.4, h.y - 0.5, h.z]); }
    else if (mode === 'seat') look(W.camera, [lerp(5, 4, t / d), 9, 14], [0, 2.4, -4]);
    else if (mode === 'dog') { c.P.rArm.rotation.x = -1.4; c.P.brow(0.4); c.P.mouth.scale.set(1, 0.5, 1); look(W.camera, [h.x + 0.3, h.y + 0.2, h.z + lerp(3.2, 2.7, t / d)], [h.x + 0.2, h.y - 0.4, h.z]); }
    else { const k = clamp(t / d); c.ball.position.set(lerp(6, h.x, k), h.y + sin(k * PI) * 3, lerp(12, h.z + 0.3, k)); c.P.eyes.forEach(e => e.scale.set(1.4, 1.6, 1)); c.P.mouth.scale.set(1.6, 3, 1); look(W.camera, [h.x + 0.9, h.y + 0.5, h.z + 3.2], [h.x + 0.3, h.y - 0.2, h.z]); } }),
  bonk: shotOf({ sky: 0x8fd0ff }, W => { const { st, fans } = stadium(W, { z: 0, gap: [0, 4] }); const P = youMS(); seatAt(st, P, -0.35, 4); const R = uncleRay(); seatAt(st, R, 0.45, 4); const ball = blob(0.12, 0xffffff, 0, 0, 0, 1); W.scene.add(ball); const ds = dizzyStars(W, P); return { P, R, fans, ball, ds }; }, (t, d, c, W) => {
    cheer(c.fans, t); const h = headPos(c.P); c.ball.position.set(h.x, h.y - 0.05, h.z + 0.35 - Math.min(0.05, t * 0.3)); c.P.head.rotation.x = -0.35; c.P.eyes.forEach(e => e.scale.set(1.6, 0.3, 1)); c.P.mouth.scale.set(1.5, 2, 1); c.ds(t); c.R.mouth.scale.set(1.6, 3, 1); c.R.brow(-0.3);
    look(W.camera, [h.x + 0.7, h.y + 0.4, h.z + lerp(2.8, 2.4, t / d)], [h.x + 0.2, h.y - 0.3, h.z]); return { flash: Math.max(0, 0.7 - t * 2.5) }; }),
  chuck: shotOf({ sky: 0x8fd0ff }, W => { const { fans } = stadium(W, { z: -8 }); const P = hamster(); P.g.rotation.y = 0; W.scene.add(P.g); return { P, fans }; }, (t, d, c, W) => {
    cheer(c.fans, t); c.P.g.position.set(0, 0, lerp(-1.5, 1.2, t / d)); runCycle(c.P, t, 12); c.P.lArm.rotation.z = -0.4; c.P.rArm.rotation.z = 0.4; look(W.camera, [0.8, 2.6, c.P.g.position.z + 4.8], [0, 2.0, c.P.g.position.z]); }),
  fall: shotOf({ sky: 0x8fd0ff }, W => { stadium(W, { z: -8, crowd: false }); const P = youMS(); P.g.rotation.x = -PI / 2; P.g.position.set(-0.6, 0.22, 0.4); W.scene.add(P.g); const Q = hamster(); Q.g.rotation.x = -PI / 2; Q.g.rotation.z = 0.4; Q.g.position.set(0.7, 0.22, 0.0); W.scene.add(Q.g); const ds = dizzyStars(W, P); const ds2 = dizzyStars(W, Q); return { P, Q, ds, ds2 }; }, (t, d, c, W) => {
    c.ds(t); c.ds2(t + 1); c.P.eyes.forEach(e => e.scale.set(1.4, 0.3, 1)); c.Q.eyes.forEach(e => e.scale.set(1.4, 0.3, 1)); look(W.camera, [0.0, lerp(5.2, 4.6, t / d), 3.4], [0, 0, 0.2]); }),
  wake: shotOf({ sky: 0x8fd0ff }, W => { const { fans } = stadium(W, { z: -8 }); const P = hamster({ inside: true, tag: false }); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); return { P, fans }; }, (t, d, c, W) => {
    cheer(c.fans, t * 0.3); const P = c.P; P.lArm.rotation.x = -1.2; P.lArm.rotation.z = 0.3; P.head.rotation.z = sin(t * 2) * 0.12; P.head.rotation.y = sin(t * 1.3) * 0.3; camFace(W, P, t, d, { ang: 0.2, r0: 4.8, r1: 4.2, drop: 0.55 }); }),
  hat: shotOf({ sky: 0x8fd0ff }, W => { stadium(W, { z: -8 }); const C = chuckGuy(); C.g.position.set(0.5, 0, 0.5); C.g.rotation.y = -0.3; W.scene.add(C.g); const P = hamster({ inside: true, tag: false }); P.g.position.set(-0.9, 0, 0.2); P.g.rotation.y = 0.5; W.scene.add(P.g); return { C, P }; }, (t, d, c, W) => {
    c.C.mouth.scale.set(1.8, 1.2, 1); c.C.mouth.rotation.z = 0; c.C.rArm.rotation.x = -2.6; c.C.rArm.rotation.z = 0.4; c.P.lArm.rotation.x = -1.4; c.P.lArm.rotation.z = -0.6;
    look(W.camera, [lerp(0.2, 0.0, t / d), 2.8, lerp(6.6, 6.1, t / d)], [-0.2, 1.9, 0.3]); }),
  home: shotOf({ sky: 0xffb07a }, W => { W.scene.add(box(60, 0.2, 60, 0x555a60, 0, -0.1, 0)); for (let x = -12; x < 12; x += 3) W.scene.add(box(0.1, 0.01, 4, 0xffffff, x, 0.01, -3)); const cr = car(0xd9b84a); cr.position.set(3.5, 0, -3); W.scene.add(cr); const c2 = car(0x3b6fd6); c2.position.set(-6, 0, -3); W.scene.add(c2);
    const C = chuckGuy(); C.g.rotation.y = PI / 2; W.scene.add(C.g); const R = uncleRay(); R.g.rotation.y = PI / 2; W.scene.add(R.g); return { C, R }; }, (t, d, c, W) => {
    const x = lerp(-2.2, 1.2, t / d); c.C.g.position.set(x, 0, 0); c.R.g.position.set(x - 0.2, 0, 1.0); walkCycle(c.C, t, 8, 0.5); walkCycle(c.R, t + 0.3, 8, 0.5); c.R.rArm.rotation.z = 0.9; talkMouth(c.R, t); c.R.head.rotation.y = -0.6;
    look(W.camera, [x + 2.5, 2.6, 6.5], [x + 0.6, 1.4, 0.4]); }),
  drive: shotOf({ sky: 0x2a3a6a, hemi: 1.6 }, W => { streetPZ(W); const cr = car(0xd9b84a); W.scene.add(cr); const R = uncleRay(); sitPose(R); R.g.position.set(-0.4, 0.25, -0.2); R.g.scale.setScalar(0.8); cr.add(R.g); const C = chuckGuy(); sitPose(C); C.g.position.set(0.4, 0.25, -0.2); C.g.scale.setScalar(0.8); cr.add(C.g); cr.children.filter(m => m.material && m.material.color && m.material.color.getHex() === 0x9fd8ff).forEach(m => m.visible = false); cr.children[1].visible = false; camLabel(W, 'DIDN\'T NOTICE', { bg: '#ffffff', fg: '#d9342b', size: 0.14 }); return { cr, R, C }; }, (t, d, c, W) => {
    c.cr.rotation.y = PI / 2; c.cr.position.set(lerp(-1, 1, t / d), 0, 0); talkMouth(c.R, t); c.R.head.rotation.y = 0.7; c.R.rArm.rotation.x = -1.4 + sin(t * 6) * 0.3; c.C.head.rotation.y = -0.3; c.C.mouth.scale.set(1.6, 1, 1);
    look(W.camera, [c.cr.position.x + 3.6, 2.3, 2.6], [c.cr.position.x, 0.9, 0]); }),
  final: shotOf({ sky: 0x8fd0ff }, W => { const { fans } = stadium(W, { z: -6 }); const P = hamster({ inside: true, tag: false }); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); return { P, fans }; }, (t, d, c, W) => {
    cheer(c.fans, t); const P = c.P; P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3; P.head.children.at(-1).children.forEach(e => e.scale.y = ((t % 2.5) < 0.12) ? 0.2 : 1); camFace(W, P, t, d, { ang: 0.1, r0: 6.0, r1: 4.2, drop: 0.5 }); }),
};
videos.mascot = [
  { at: 0, build: msShot.dance(false) }, { at: 2, build: msShot.dance(true) }, { at: 3, build: msShot.seats('game') }, { at: 5, build: msShot.seats('seat') }, { at: 7, build: msShot.seats('dog') }, { at: 10, build: msShot.seats('ball') },
  { at: 12, build: dramaticPush(W => { stadium(W, { z: -6 }); const P = youMS(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 15, build: msShot.bonk }, { at: 17, build: msShot.chuck }, { at: 21, build: msShot.fall }, { at: 22, build: msShot.wake }, { at: 24, build: msShot.hat },
  { at: 26, build: msShot.home }, { at: 28, build: msShot.drive }, { at: 30, build: msShot.dance(false) }, { at: 33, build: msShot.final },
];

/* =========================== GOLDFISH LAWRENCE (batch 7, time skips) =========================== */
function youGF() { const P = person({ shirt: 0xff6f91, pants: 0x2e7a4a, hair: 0x8a4a2a, skin: 0xf1c27d, shoe: 0xffffff, brow: 0x6a3a1a }); P.head.add(box(0.64, 0.08, 0.64, 0x8a4a2a, 0, 0.72, 0)); return P; }
function goldfish(o = {}) {
  const g = new THREE.Group(); const O = 0xf28c28; g.add(box(0.22, 0.16, 0.1, O, 0, 0, 0)); const tail = box(0.1, 0.16, 0.03, 0xf2a650, -0.15, 0, 0); g.add(tail); g.add(box(0.06, 0.05, 0.02, 0xf2a650, 0, 0.1, 0));
  for (const s of [-1, 1]) { const e = box(0.035, 0.035, 0.01, 0x111111, 0.07, 0.03, s * 0.052); g.add(e); }
  if (o.tag) { const t = nameTag('LAWRENCE', 0.16, 0.1); t.position.set(-0.01, -0.02, 0.055); t.scale.setScalar(0.7); g.add(t); }
  g.userData.tail = tail; g.userData.idle = t => tail.rotation.y = sin(t * 12) * 0.5; return g;
}
function fishBag() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshLambertMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.35 })); g.add(b); g.add(box(0.06, 0.12, 0.06, 0xbfe8ff, 0, 0.24, 0)); const f = goldfish(); f.scale.setScalar(0.9); g.add(f); g.userData.f = f; return g; }
function bathroom(W, o = {}) {
  room(W.scene, 0xbfe6e0, 0xdddddd, 14, false); for (let x = -4.6; x < 5; x += 0.6) for (let y = 0.3; y < 3; y += 0.6) W.scene.add(box(0.56, 0.56, 0.02, 0xa8d8d0, x, y, -2.88));
  const tub = new THREE.Group(); tub.position.set(0, 0, -1.6); W.scene.add(tub); tub.add(box(3.0, 0.9, 1.4, 0xffffff, 0, 0.45, 0)); const wat = box(2.7, 0.04, 1.1, 0x4fb0e8, 0, 0.92, 0); wat.material = new THREE.MeshLambertMaterial({ color: 0x4fb0e8, transparent: true, opacity: 0.85 }); tub.add(wat);
  tub.add(box(0.1, 0.4, 0.1, 0xcccccc, 1.35, 1.1, -0.55)); tub.add(box(0.1, 0.1, 0.3, 0xcccccc, 1.35, 1.3, -0.45));
  const t2 = new THREE.Group(); t2.position.set(-3.4, 0, -2.2); W.scene.add(t2); t2.add(box(0.6, 0.5, 0.7, 0xffffff, 0, 0.25, 0)); t2.add(box(0.7, 0.6, 0.25, 0xffffff, 0, 0.75, -0.25));
  return tub;
}
function duck(s = 1) { const g = new THREE.Group(); g.add(box(0.2, 0.14, 0.26, 0xffd21f, 0, 0.07, 0)); g.add(box(0.13, 0.13, 0.13, 0xffd21f, 0, 0.2, 0.08)); g.add(box(0.06, 0.03, 0.08, 0xf28c28, 0, 0.19, 0.17)); g.add(box(0.02, 0.03, 0.01, 0x111111, -0.04, 0.23, 0.145)); g.add(box(0.02, 0.03, 0.01, 0x111111, 0.04, 0.23, 0.145)); g.scale.setScalar(s); return g; }
function stink(W, n = 6) { const ls = []; for (let i = 0; i < n; i++) { const l = box(0.04, 0.35, 0.04, 0x8ac926); l.material = new THREE.MeshBasicMaterial({ color: 0x8ac926, transparent: true }); W.scene.add(l); ls.push(l); } return (t, x, y, z) => ls.forEach((l, i) => { const ph = (t * 0.7 + i / n) % 1; l.position.set(x + sin(i * 2.4) * 0.5 + sin(t * 4 + i) * 0.06, y + ph * 1.0, z + Math.cos(i * 2.4) * 0.3); l.rotation.z = sin(t * 5 + i) * 0.4; l.material.opacity = 1 - ph; }); }
const gfLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#f28c28' });
const gfShot = {
  fair: shotOf({ sky: 0x8fd0ff }, W => { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); const bo = new THREE.Group(); bo.position.set(0, 0, -2.5); W.scene.add(bo); bo.add(box(4, 1.2, 1, 0xd9342b, 0, 0.6, 0)); for (let i = 0; i < 6; i++) bo.add(box(0.66, 0.6, 0.06, i % 2 ? 0xffffff : 0xd9342b, -1.66 + i * 0.66, 3.2, 0.5)); for (const x of [-1.9, 1.9]) bo.add(box(0.1, 3, 0.1, 0xffffff, x, 1.5, 0.45)); bo.add(plane(2.4, 0.5, chunkyText('WIN A FISH', 900, 190, '#ffd21f', '#d9342b', 140), 0, 2.4, 0.5, false));
    for (let i = 0; i < 5; i++) { const b = fishBag(); b.position.set(-1.4 + i * 0.7, 1.45, -2.3); W.scene.add(b); }
    const P = youGF(); P.g.position.set(0, 0, 0.4); W.scene.add(P.g); const B = fishBag(); P.rArm.userData.end.add(B); B.position.set(0, -0.3, 0.1); confetti(W, 40, 3, 5); return { P }; }, (t, d, c, W) => {
    c.P.rArm.rotation.x = -2.0; c.P.mouth.scale.set(2, 2, 1); c.P.brow(-0.3); c.P.g.position.y = Math.abs(sin(t * 6)) * 0.08; look(W.camera, [lerp(0.6, 0.3, t / d), 2.3, lerp(5.2, 4.6, t / d)], [0, 1.8, 0.4]); }),
  name: shotOf({ sky: 0x8fd0ff }, W => { outside(W.scene, 0x5cc85c, false); const B = fishBag(); B.position.set(0, 1.6, 0); B.scale.setScalar(2); W.scene.add(B); const t = nameTag('LAWRENCE', 0.3, 0.2); t.position.set(0, 2.15, 0.1); W.scene.add(t); return { B }; }, (t, d, c, W) => {
    c.B.userData.f.rotation.y = sin(t * 1.5) * 0.5; c.B.rotation.z = sin(t * 2) * 0.05; look(W.camera, [0, 1.9, lerp(2.3, 2.0, t / d)], [0, 1.5, 0]); }),
  price: (which) => shotOf({ sky: 0xe8dcc6 }, W => { room(W.scene, 0xf3e3b8, 0x9a6a4a); W.scene.add(box(2.4, 1.0, 1.0, 0x8a5a2a, 0, 0.5, 0)); const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), new THREE.MeshLambertMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.4 })); bowl.position.set(-0.5, 1.33, 0); W.scene.add(bowl);
    const B = fishBag(); B.position.set(0.5, 1.22, 0); W.scene.add(B); const p1 = priceSprite('$8.00', 0.22); p1.position.set(-0.5, 1.95, 0); W.scene.add(p1); let p2 = null; if (which === 'fish') { p2 = priceSprite('$0.40', 0.22); p2.position.set(0.5, 1.85, 0); W.scene.add(p2); } return { B }; }, (t, d, c, W) => {
    c.B.userData.f.rotation.y = sin(t * 1.5) * 0.6; look(W.camera, [lerp(0.2, 0.1, t / d), 2.3, lerp(3.6, 3.2, t / d)], [0, 0.95, 0]); }),
  pour: shotOf({}, W => { const tub = bathroom(W); const P = youGF(); P.g.position.set(0.6, 0, -0.3); P.g.rotation.y = PI * 0.85; W.scene.add(P.g); const B = fishBag(); P.rArm.userData.end.add(B); B.position.set(0, -0.3, 0.1); const f = goldfish({ tag: true }); W.scene.add(f); return { P, f, B }; }, (t, d, c, W) => {
    const k = clamp(t / d); c.P.rArm.rotation.x = -1.5; c.P.mouth.scale.set(1.5, 1.6, 1); c.B.rotation.z = k * 2; c.B.userData.f.visible = k < 0.4; c.f.visible = k >= 0.4; const fk = clamp((k - 0.4) / 0.3); c.f.position.set(0.3, lerp(1.6, 1.0, fk), -1.4); c.f.rotation.z = -1.2 * (1 - fk);
    look(W.camera, [lerp(3.6, 3.3, k), 2.6, lerp(2.2, 1.9, k)], [0.3, 1.5, -0.8]); }),
  tub: (mode) => shotOf({}, W => { const tub = bathroom(W); const big = { day20: 4, day40: 5, day60: 5, duck: 5 }[mode] || 1.4; const f = goldfish({ tag: true }); f.scale.setScalar(big); tub.add(f);
    const lab = { day1: 'DAY 1', day20: 'DAY 20', day60: 'DAY 60' }[mode]; if (lab) gfLab(W, lab);
    let bub = null; if (mode === 'day60' || mode === 'duck') { bub = []; for (let i = 0; i < 26; i++) { const b = blob(0.12 + (i % 3) * 0.05, 0xffffff, -1.2 + (i % 9) * 0.3, 0.92 + (i % 2) * 0.06, -0.4 + Math.floor(i / 9) * 0.4, 1); tub.add(b); bub.push(b); } }
    let D = null; if (mode === 'duck') { D = duck(1.6); tub.add(D); }
    if (mode === 'happy') { for (let i = 0; i < 5; i++) { const h = heartSprite(0.15); h.position.set(-0.5 + i * 0.25, 1.4 + (i % 2) * 0.2, -1.6); W.scene.add(h); } }
    return { f, big, D, bub }; }, (t, d, c, W) => {
    const { f, big } = c;
    if (big < 2) { const a = t * (mode === 'laps' ? 3.2 : 1.2); f.position.set(Math.cos(a) * 1.0, 1.0, sin(a) * 0.35); f.rotation.y = -a - PI / 2 + PI; look(W.camera, [lerp(0.3, 0.2, t / d), 4.2, lerp(0.4, 0.1, t / d)], [0, 0.3, -1.6]); }
    else { f.position.set(0, 0.95, 0.05); f.rotation.y = sin(t * 0.8) * 0.15; f.rotation.z = (mode === 'day60' || mode === 'duck') ? 0.25 : 0; if (c.D) { c.D.position.set(0.55, 1.55, 0.25); c.D.rotation.y = sin(t * 2) * 0.3; }
      look(W.camera, [lerp(0.4, 0.3, t / d), 3.0, lerp(2.9, 2.5, t / d)], [0, 0.55, -1.6]); } }),
  stinky: (mode) => shotOf({}, W => { bathroom(W); const P = youGF(); P.g.position.set(0, 0, 0.8); W.scene.add(P.g); const st = stink(W); const fl = [flyBug(0, 2.6, 0.8, 0.6), flyBug(0.3, 2.3, 0.8, 0.5), flyBug(-0.3, 2.9, 0.8, 0.4)]; fl.forEach(x => W.scene.add(x)); if (mode === 'day6') gfLab(W, 'DAY 6'); return { P, st }; }, (t, d, c, W) => {
    c.st(t, 0, 1.5, 0.8); c.P.brow(0.3); c.P.mouth.scale.set(1.2, 0.6, 1); c.P.mouth.rotation.z = -0.2; c.P.hairMesh.rotation.z = sin(t * 3) * 0.1; c.P.lArm.rotation.z = -0.4;
    if (mode === 'day6') look(W.camera, [lerp(0.4, 0.3, t / d), 2.3, lerp(5.0, 4.4, t / d)], [0, 1.6, 0.8]); else camFace(W, c.P, t, d, { ang: 0.2, r0: 3.0, r1: 2.5, drop: 0.55 }); }),
  door: shotOf({}, W => { room(W.scene, 0xf3e3b8, 0x9a6a4a, 14, false); W.scene.add(box(1.2, 2.4, 0.1, 0xffffff, 0, 1.2, -2.85)); W.scene.add(box(0.12, 0.08, 0.1, 0xd9b84a, 0.45, 1.2, -2.75)); W.scene.add(plane(0.9, 0.45, chunkyText('LAWRENCE ONLY', 700, 350, '#ffffff', '#d9342b', 110), 0, 1.75, -2.79, false));
    gfLab(W, 'DAY 40'); const P = youGF(); P.g.position.set(1.0, 0, -2.2); P.g.rotation.y = -0.6; W.scene.add(P.g); const st = stink(W, 4); return { P, st }; }, (t, d, c, W) => {
    c.st(t, 1.0, 1.5, -2.2); c.P.rArm.rotation.z = 1.4 + Math.abs(sin(t * 9)) * 0.3; c.P.mouth.scale.set(1.5, 2, 1); c.P.brow(0.3); look(W.camera, [lerp(0.7, 0.6, t / d), 2.3, lerp(2.4, 1.9, t / d)], [0.5, 1.55, -2.4]); }),
  hose: (mode) => shotOf({ sky: 0x8fd0ff }, W => { lawn(W); const P = youGF(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const ho = cyl(0.04, 0.04, 0.4, 0x2e8b3e, 6); P.rArm.userData.end.add(ho); ho.position.set(0, -0.2, 0.15); ho.rotation.x = 0.4; const dr = droplets(W, 60, 0.45, 3.0, 0x9fd8ff, 6); if (mode === 'day50') gfLab(W, 'DAY 50'); return { P, dr }; }, (t, d, c, W) => {
    const P = c.P; c.dr(t, 0, 0.6); P.rArm.rotation.x = -2.9; P.rArm.rotation.z = 0.2; P.lArm.rotation.z = -0.5; P.g.position.x = sin(t * 18) * 0.02; P.eyes.forEach(e => e.scale.y = 0.3); P.mouth.scale.set(1.8, 2.6, 1); P.brow(0.4);
    if (mode === 'day50') look(W.camera, [lerp(0.6, 0.4, t / d), 2.4, lerp(5.6, 5.0, t / d)], [0, 1.6, 0.6]); else camFace(W, P, t, d, { ang: 0.3, r0: 3.4, r1: 2.8, drop: 0.6 }); }),
  final: shotOf({}, W => { room(W.scene, 0xf3e3b8, 0x9a6a4a, 14, false); W.scene.add(box(1.2, 2.4, 0.1, 0xffffff, 0, 1.2, -2.85)); W.scene.add(plane(0.9, 0.45, chunkyText('LAWRENCE ONLY', 700, 350, '#ffffff', '#d9342b', 110), 0, 1.75, -2.79, false));
    const P = youGF(); P.g.position.set(0, 0, -0.4); W.scene.add(P.g); const dr = droplets(W, 14, 0.4, 2.5, 0x9fd8ff, 2); const st = stink(W, 4); return { P, dr, st }; }, (t, d, c, W) => {
    c.dr(t, 0, -0.4); c.st(t, 0, 1.6, -0.4); c.P.brow(0.35); c.P.mouth.scale.set(1, 0.5, 1); c.P.mouth.rotation.z = 0.15; c.P.lArm.rotation.z = -0.1; camFace(W, c.P, t, d, { ang: 0.15, r0: 4.6, r1: 2.6, drop: 0.5 }); }),
};
videos.goldfish = [
  { at: 0, build: gfShot.fair }, { at: 2, build: gfShot.name }, { at: 3, build: gfShot.price('bowl') }, { at: 5, build: gfShot.price('fish') },
  { at: 7, build: dramaticPush(W => { bathroom(W); const P = youGF(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 10, build: gfShot.pour }, { at: 13, build: gfShot.tub('day1') }, { at: 14, build: gfShot.tub('happy') }, { at: 15, build: gfShot.tub('laps') }, { at: 16, build: gfShot.stinky('day6') }, { at: 17, build: gfShot.stinky('close') },
  { at: 19, build: gfShot.tub('day20') }, { at: 23, build: gfShot.door }, { at: 26, build: gfShot.hose('day50') }, { at: 27, build: gfShot.hose('close') }, { at: 29, build: gfShot.tub('day60') }, { at: 32, build: gfShot.tub('duck') }, { at: 34, build: gfShot.final },
];

/* =========================== GPS / BERNARD (batch 7, normal people vs you) =========================== */
function youGP() { const P = person({ shirt: 0xffd21f, pants: 0x3a2a6a, hair: 0x111111, skin: 0xc68642, shoe: 0xd9342b, brow: 0x111111 }); P.head.add(box(0.5, 0.05, 0.05, 0x111111, 0, 0.36, 0.33)); for (const x of [-0.12, 0.12]) P.head.add(box(0.18, 0.15, 0.03, 0x111111, x, 0.36, 0.32)).children; return P; }
function openCar(color, o = {}) { const c = car(color); c.children[1].visible = false; c.children.filter(m => m.material && m.material.color && m.material.color.getHex() === 0x9fd8ff).forEach(m => m.visible = false); c.add(box(1.6, 0.08, 1.4, color, 0, 1.5, -0.35)); for (const [x, z] of [[-0.75, 0.3], [0.75, 0.3], [-0.75, -1.0], [0.75, -1.0]]) c.add(box(0.07, 0.6, 0.07, color, x, 1.2, z));
  if (o.tag) { const t = nameTag(o.tag, 0.5, 0.32); t.position.set(0, 0.95, 1.55); t.rotation.x = -0.6; c.add(t); } if (o.rust) for (const [x, y, z] of [[0.91, 0.5, 0.8], [-0.91, 0.7, -0.6], [0.91, 0.6, -1.2]]) c.add(box(0.02, 0.2, 0.3, 0x8a4a1a, x, y, z)); return c; }
function seatIn(cr, P, x = -0.4) { sitPose(P); P.g.position.set(x, 0.12, -0.35); P.g.scale.setScalar(0.8); cr.add(P.g); }
function gpsScreen(text, arrow = '') { const g = new THREE.Group(); g.add(box(0.9, 0.62, 0.06, 0x222222)); g.add(plane(0.8, 0.52, textTexture((c, w, h) => { c.fillStyle = '#2f7de1'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '150px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(arrow, w / 2, h * 0.38); c.font = '80px Anton'; c.fillText(text, w / 2, h * 0.8, w * 0.9); }, 512, 340), 0, 0, 0.035, false)); return g; }
function lakeRoad(W) { W.scene.add(box(80, 0.2, 80, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(4, 0.04, 80, 0x444a50, 0, 0.01, 0)); for (let z = -40; z < 40; z += 3) W.scene.add(box(0.12, 0.05, 1.2, 0xffffff, 0, 0.03, z)); const lake = box(30, 0.06, 60, 0x2fa8d6, -18, 0.02, 0); W.scene.add(lake); for (const [x, z] of [[6, -8], [8, -2], [5, 6], [9, 12]]) W.scene.add(tree(x, z, 1.4)); W.scene.add(sunSprite()); }
function underwater(W) { W.scene.add(box(60, 0.2, 60, 0xd8c08a, 0, -0.1, 0)); const r = rng(21); const weeds = []; for (let i = 0; i < 30; i++) { const w = box(0.12, 0.8 + r() * 1.4, 0.12, 0x2e8b3e, (r() - 0.5) * 14, 0.5, -1 - r() * 8); W.scene.add(w); weeds.push(w); } const fish = []; for (let i = 0; i < 8; i++) { const f = goldfish(); f.scale.setScalar(1.5); f.children[0].material = mat([0xff6f91, 0xffd21f, 0x6ad36a, 0xb05be0][i % 4]); f.userData.s = [r(), r(), r()]; W.scene.add(f); fish.push(f); }
  const bub = []; for (let i = 0; i < 20; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.7 })); b.userData.s = [r(), r(), r()]; W.scene.add(b); bub.push(b); }
  return t => { weeds.forEach((w, i) => w.rotation.z = sin(t * 1.5 + i) * 0.15); fish.forEach((f, i) => { const [a, b2, c] = f.userData.s; f.position.set(((t * (0.4 + a * 0.4) + c * 10) % 14) - 7, 1 + b2 * 3, -2 - a * 5); f.rotation.y = 0; }); bub.forEach(b => { const [a, b2, c] = b.userData.s; b.position.set((a - 0.5) * 4, ((t * (0.6 + b2) + c * 5) % 5), 0.2 + (c - 0.5) * 2); }); }; }
const uwWorld = () => newWorld({ sky: 0x1f6fa8, fogNear: 6, fogFar: 26, hemi: 2.0, sunColor: 0x9fd8ff });
const gpShot = {
  normal: (mode) => shotOf({ sky: 0x8fd0ff }, W => { lakeRoad(W); const cr = openCar(0x9aa0a6); W.scene.add(cr); const N = normalGuy(); seatIn(cr, N); normalTag(W); return { cr, N }; }, (t, d, c, W) => {
    c.cr.position.set(1, 0, lerp(-4, 4, t / d)); c.N.head.rotation.y = 0; look(W.camera, [4.5, 2.6, c.cr.position.z + 4.5], [1, 1.0, c.cr.position.z]); }),
  you: (mode) => shotOf({ sky: 0x8fd0ff }, W => { lakeRoad(W); const cr = openCar(0x8a6a3a, { tag: mode !== 'drive' ? 'BERNARD' : null, rust: true }); W.scene.add(cr); const P = youGP(); seatIn(cr, P); if (mode === 'drive') youTag(W); if (mode === 'year') camLabel(W, 'SINCE 1994', { bg: '#ffffff', fg: '#8a4a1a' });
    const sm = []; for (let i = 0; i < 6; i++) { const s = blob(0.15, 0x555555, 0, 0, 0); W.scene.add(s); sm.push(s); } return { cr, P, sm }; }, (t, d, c, W) => {
    const z = lerp(-4, 3, t / d); c.cr.position.set(1, Math.abs(sin(t * 12)) * 0.03, z); c.P.mouth.scale.set(1.6, 1.4, 1); c.P.rArm.rotation.x = -1.2; c.sm.forEach((s, i) => { const ph = (t * 1.5 + i / 6) % 1; s.position.set(1.3 + sin(i) * 0.2, 0.4 + ph * 1.2, z - 1.9 - ph * 1.5); s.scale.setScalar(0.5 + ph * 1.5); });
    if (mode === 'drive') look(W.camera, [4.5, 2.6, z + 4.5], [1, 1.0, z]); else look(W.camera, [2.0, 2.2, z + 4.2], [1, 1.1, z + 0.3]); }),
  screen: (text, arrow, uw) => shotOf(uw ? { sky: 0x1f6fa8, fogNear: 6, fogFar: 26 } : { sky: 0x8fd0ff }, W => { if (uw) underwater(W); else lakeRoad(W); const s = gpsScreen(text, arrow); s.position.set(0, 1.6, 0); W.scene.add(s); const dash = box(2.4, 0.4, 0.8, 0x333333, 0, 1.1, -0.2); W.scene.add(dash); return { s }; }, (t, d, c, W) => {
    c.s.rotation.z = sin(t * 8) * 0.01; look(W.camera, [0.1, 1.5, lerp(2.0, 1.7, t / d)], [0, 1.1, 0]); }),
  lake: shotOf({ sky: 0x8fd0ff }, W => { lakeRoad(W); const cr = openCar(0x8a6a3a, { rust: true }); cr.position.set(1, 0, 2); W.scene.add(cr); const P = youGP(); seatIn(cr, P); const ar = wordSprite('←', { bg: '#ffffff', fg: '#d9342b', size: 0.8, w: 300, h: 260, font: 220 }); ar.position.set(-3, 2.5, 0); W.scene.add(ar); return { ar }; }, (t, d, c, W) => {
    c.ar.position.x = -3 + sin(t * 6) * 0.3; look(W.camera, [lerp(3, 2, t / d), 6, 8], [-5, 0, -1]); }),
  turn: shotOf({ sky: 0x8fd0ff }, W => { lakeRoad(W); const cr = openCar(0x8a6a3a, { rust: true }); W.scene.add(cr); const P = youGP(); seatIn(cr, P); const sp = droplets(W, 50, 1.4, 3, 0xdff4ff, 5); return { cr, P, sp }; }, (t, d, c, W) => {
    const k = clamp(t / d); c.cr.rotation.y = -PI / 2 * ease(clamp(k * 2)); c.cr.position.set(lerp(1, -6, ease(clamp(k * 1.4))), k > 0.55 ? -(k - 0.55) * 4 : 0, 0); c.P.mouth.scale.set(1.5, 1.5, 1); if (k > 0.55) c.sp(t, c.cr.position.x, 0); else c.sp(t, 100, 100);
    look(W.camera, [1.5, 3.5, 6.5], [-3.5, 0.3, 0]); return k > 0.55 && k < 0.6 ? { flash: 0.4 } : undefined; }),
  work: shotOf({ sky: 0x8fd0ff }, W => { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); const b = new THREE.Group(); b.position.set(0, 0, -5); W.scene.add(b); b.add(box(6, 7, 3, 0x9aa0a6, 0, 3.5, 0)); for (let y = 1.5; y < 7; y += 1.4) for (let x = -2.2; x <= 2.2; x += 1.1) { const w = box(0.7, 0.8, 0.05, 0x9fd8ff, x, y, 1.52); b.add(w); } b.add(plane(2.4, 0.5, chunkyText('WORK', 800, 160, '#ffffff', '#555', 140), 0, 0.9, 1.55, false));
    const N = normalGuy(); N.g.position.set(0, 0, 0.5); W.scene.add(N.g); const cup = cyl(0.07, 0.06, 0.18, 0xffffff, 8); N.rArm.userData.end.add(cup); cup.position.set(0, -0.12, 0.08); normalTag(W); return { N }; }, (t, d, c, W) => {
    c.N.rArm.rotation.x = -1.3; c.N.mouth.scale.set(1.2, 0.8, 1); walkCycle(c.N, t, 7, 0.4); c.N.g.position.z = lerp(1.0, -0.5, t / d); look(W.camera, [0.5, 2.6, lerp(6, 5.4, t / d)], [0, 1.9, 0]); }),
  bottom: (mode) => shotOf({ sky: 0x1f6fa8, fogNear: 6, fogFar: 26, hemi: 2.0 }, W => { const u = underwater(W); const cr = openCar(0x8a6a3a, { tag: 'BERNARD', rust: true }); cr.rotation.y = 0.5; W.scene.add(cr); const P = youGP(); seatIn(cr, P);
    if (mode === 'arrive') camLabel(W, 'YOU', { bg: '#ffd21f' }); let F = null; if (mode === 'carol') { F = goldfish(); F.scale.setScalar(2.5); F.children[0].material = mat(0x2ec4b6); const tg = nameTag('CAROL', 0.16, 0.1); tg.position.set(0, 0, 0.055); F.add(tg); W.scene.add(F); }
    let hp = null; if (mode === 'podcast') { hp = new THREE.Group(); hp.add(box(0.66, 0.06, 0.1, 0x222222, 0, 0.66, 0)); for (const s of [-1, 1]) hp.add(box(0.08, 0.22, 0.2, 0xd9342b, s * 0.33, 0.35, 0)); P.head.add(hp); dynLabel(W, 'PODCAST: 2 HRS LEFT', { bg: '#ffffff', fg: '#111', size: 0.12, w: 1400 }); }
    let boatT = null; if (mode === 'boats') { boatT = bubble('⛵'); boatT.scale.set(0.8, 0.8, 1); W.scene.add(boatT); }
    return { u, cr, P, F, boatT }; }, (t, d, c, W) => {
    c.u(t); const P = c.P; const h = headPos(P);
    if (mode === 'carol') { const k = ease(clamp(t / (d * 0.85))); c.F.position.set(lerp(2.5, 0.35, k), lerp(2.4, 0.75, k), lerp(1.5, 0.9, k)); c.F.rotation.y = -0.6; P.head.rotation.y = 0.5; P.mouth.scale.set(1.3, 1.5, 1); look(W.camera, [2.2, 2.0, 3.6], [0.4, 0.9, 0.3]); }
    else if (mode === 'podcast' || mode === 'boats') { P.eyes.forEach(e => e.scale.y = 0.35); P.mouth.scale.set(1.2, 0.5, 1); P.mouth.rotation.z = 0.15; P.head.rotation.z = sin(t * 2) * 0.08; if (c.boatT) c.boatT.position.set(h.x + 0.6, h.y + 0.8, h.z); look(W.camera, [h.x + 1.2, h.y + 0.6, h.z + lerp(2.8, 2.4, t / d)], [h.x + 0.2, h.y, h.z]); }
    else { P.mouth.scale.set(1, 0.6, 1); P.brow(0.2); c.cr.position.y = mode === 'arrive' ? Math.max(0, 3 * (1 - t / 0.8)) : 0; look(W.camera, [lerp(3.5, 3.0, t / d), 2.4, lerp(5.2, 4.6, t / d)], [0, 1.0, 0]); } }),
  escape: shotOf({ sky: 0x1f6fa8, fogNear: 6, fogFar: 26, hemi: 2.0 }, W => { const u = underwater(W); const cr = openCar(0x9aa0a6); W.scene.add(cr); const N = normalGuy(); W.scene.add(N.g); normalTag(W); return { u, N }; }, (t, d, c, W) => {
    c.u(t); const k = clamp(t / d); c.N.g.position.set(0.3, 1.2 + k * 2.5, 0.2); c.N.lArm.rotation.z = -2.6 + sin(t * 8) * 0.5; c.N.rArm.rotation.z = 2.6 - sin(t * 8) * 0.5; c.N.lLeg.rotation.x = sin(t * 10) * 0.6; c.N.rLeg.rotation.x = -sin(t * 10) * 0.6; c.N.brow(0.2);
    look(W.camera, [1.5, 2.5 + k * 1.5, 6.5], [0, 2.0 + k * 1.8, 0]); }),
  catch: (mode) => shotOf({ sky: 0x8fd0ff }, W => { W.scene.add(box(80, 0.1, 80, 0x2fa8d6, 0, 0, 0)); W.scene.add(sunSprite()); const bt = new THREE.Group(); bt.position.set(-1.8, 0, -1); W.scene.add(bt); bt.add(box(1.8, 0.6, 3.6, 0xffffff, 0, 0.25, 0)); bt.add(box(1.9, 0.12, 3.7, 0x3b6fd6, 0, 0.5, 0));
    const F = person({ shirt: 0xd9b84a, pants: 0x2e7a4a, hair: 0x888888, skin: 0xe0ac69, shoe: 0x333333 }); F.head.add(box(0.7, 0.06, 0.7, 0xd9b84a, 0, 0.66, 0)); F.head.add(box(0.44, 0.18, 0.44, 0xd9b84a, 0, 0.76, 0)); F.head.add(box(0.36, 0.14, 0.05, 0xdddddd, 0, 0.12, 0.31)); F.g.position.set(0, 0.55, 0.4); F.g.rotation.y = 0.9; bt.add(F.g);
    const rod = box(0.04, 0.04, 2.2, 0x5a3a22); rod.position.set(0, -0.15, 1.0); F.rArm.userData.end.add(rod);
    const cr = openCar(0x8a6a3a, { tag: 'BERNARD', rust: true }); W.scene.add(cr); const P = youGP(); seatIn(cr, P); const line = box(0.02, 1, 0.02, 0xffffff); W.scene.add(line); const dr = droplets(W, 40, 1.0, 2, 0x9fd8ff, 3);
    if (mode === 'keep') { cr.position.set(-1.8, 0.55, -1.2); cr.scale.setScalar(0.75); cr.rotation.y = 0.3; bt.position.set(-1.8, 0, -1); F.g.position.set(0.4, 0.55, 1.3); } return { F, cr, P, line, dr, bt }; }, (t, d, c, W) => {
    const { F, cr, P } = c; P.mouth.scale.set(1.1, 0.5, 1); P.eyes.forEach(e => e.scale.y = 0.4);
    if (mode === 'catch') { const k = ease(clamp(t / (d * 0.9))); F.rArm.rotation.x = -1.8 + k * 0.4; F.mouth.scale.set(2, 2.5, 1); F.brow(-0.3); cr.position.set(1.2, lerp(-1.8, 1.2, k), 0.5); cr.rotation.z = sin(t * 3) * 0.1; c.dr(t, 1.2, 0.5); c.line.position.set(1.2, cr.position.y + 2.4, 0.5); c.line.scale.y = 2.2; look(W.camera, [lerp(4.0, 3.6, t / d), 3.2, 7.5], [0, 1.4, 0]); }
    else { c.dr(t, 100, 100); c.line.visible = false; F.g.rotation.y = 0.3; F.rArm.rotation.x = -0.4; F.lArm.rotation.z = -2.3; F.mouth.scale.set(2, 1.4, 1); F.brow(-0.3); look(W.camera, [lerp(1.2, 0.8, t / d), 2.6, lerp(5.6, 4.8, t / d)], [-1.6, 1.4, -0.6]); } }),
  final: shotOf({ sky: 0x8fd0ff }, W => { W.scene.add(box(80, 0.1, 80, 0x2fa8d6, 0, 0, 0)); const bt = box(2.6, 0.6, 4.6, 0xffffff, 0, 0.25, 0); W.scene.add(bt); const cr = openCar(0x8a6a3a, { tag: 'BERNARD', rust: true }); cr.position.set(0, 0.55, 0); W.scene.add(cr); const P = youGP(); seatIn(cr, P); const dr = droplets(W, 12, 0.3, 2.4, 0x9fd8ff, 2); return { P, dr }; }, (t, d, c, W) => {
    const h = headPos(c.P); c.dr(t, h.x, h.z); c.P.brow(0.35); c.P.mouth.scale.set(1, 0.5, 1); c.P.mouth.rotation.z = 0.15; look(W.camera, [h.x + 0.3, h.y + 0.3, h.z + lerp(4.0, 2.0, ease(t / d))], [h.x, h.y - 0.3, h.z]); }),
};
videos.gps = [
  { at: 0, build: gpShot.normal() }, { at: 3, build: gpShot.you('drive') }, { at: 5, build: gpShot.you('name') }, { at: 7, build: gpShot.you('year') }, { at: 9, build: gpShot.screen('TURN LEFT', '←') }, { at: 11, build: gpShot.lake },
  { at: 13, build: dramaticPush(W => { lakeRoad(W); const P = youGP(); P.g.position.set(1.5, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 16, build: gpShot.turn }, { at: 17, build: gpShot.work }, { at: 19, build: gpShot.bottom('arrive') }, { at: 22, build: gpShot.screen('YOU HAVE ARRIVED', '🏁', true) }, { at: 24, build: gpShot.bottom('carol') },
  { at: 27, build: gpShot.escape }, { at: 29, build: gpShot.bottom('podcast') }, { at: 31, build: gpShot.bottom('boats') }, { at: 32, build: gpShot.catch('catch') }, { at: 34, build: gpShot.catch('keep') }, { at: 35, build: gpShot.final },
];

/* =========================== POPCORN / MARTINA (batch 7, classic) =========================== */
function youPC() { const P = person({ shirt: 0x2ec4b6, pants: 0x555a60, hair: 0xd9342b, skin: 0xf6dcc0, shoe: 0xffffff, brow: 0xa02a1a, longHair: false }); P.head.add(box(0.62, 0.3, 0.2, 0xd9342b, 0, 0.5, -0.24)); return P; }
function howard() { const P = person({ shirt: 0x6b4a2a, pants: 0x333333, hair: 0x888888, skin: 0x8d5524, shoe: 0x111111, brow: 0xcccccc }); P.head.add(box(0.44, 0.2, 0.05, 0xcccccc, 0, 0.1, 0.31)); return P; }
function popcornTub(s = 1) { const g = new THREE.Group(); g.add(cyl(0.2, 0.15, 0.4, 0xffffff, 8, 0, 0.2, 0)); for (let i = 0; i < 4; i++) { const st = box(0.06, 0.4, 0.02, 0xd9342b, Math.cos(i * PI / 2 + 0.4) * 0.18, 0.2, sin(i * PI / 2 + 0.4) * 0.18); st.rotation.y = -(i * PI / 2 + 0.4); g.add(st); } const r = rng(3); for (let i = 0; i < 14; i++) g.add(blob(0.06, 0xfff3c0, (r() - 0.5) * 0.3, 0.42 + r() * 0.1, (r() - 0.5) * 0.3)); g.scale.setScalar(s); return g; }
function kernel(tag) { const g = new THREE.Group(); g.add(blob(0.05, 0xfff3c0, 0, 0, 0)); g.add(blob(0.035, 0xffd21f, 0.03, -0.02, 0)); if (tag) { const t = nameTag('MARTINA', 0.08, 0.05); t.position.set(0, 0.075, 0.03); g.add(t); } return g; }
function screenTex(kind) { return textTexture((c, w, h) => { if (kind === 'whale') { c.fillStyle = '#1f6fa8'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a7a9a'; c.beginPath(); c.ellipse(w * 0.5, h * 0.55, w * 0.3, h * 0.2, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.78, h * 0.55); c.lineTo(w * 0.95, h * 0.35); c.lineTo(w * 0.95, h * 0.75); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * 0.3, h * 0.5, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.fillRect(w * 0.42 + i * 14 - 4, h * 0.22 - i * 20, 8, 30); } }
  else { c.fillStyle = '#ff9a3c'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9342b'; c.fillRect(0, h * 0.7, w, h * 0.3); c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(w * 0.5, h * 0.62, 80, 0, 7); c.fill(); } }, 512, 256); }
function theater(W, o = {}) {
  W.scene.add(box(30, 0.2, 30, 0x3a1a2a, 0, -0.1, 0)); W.scene.add(box(30, 10, 0.2, 0x2a1a2a, 0, 5, -8)); W.scene.add(box(0.2, 10, 30, 0x3a2a3a, -7, 5, 0)); W.scene.add(box(0.2, 10, 30, 0x3a2a3a, 7, 5, 0));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshBasicMaterial({ map: screenTex(o.kind) })); scr.position.set(0, 4.2, -7.85); W.scene.add(scr);
  const seats = []; for (let r = 0; r < 5; r++) for (let x = -5; x <= 5; x += 1.0) { const s = new THREE.Group(); s.position.set(x, r * 0.35, r * 1.4); W.scene.add(s); s.add(box(0.9, 0.12, 0.7, 0xb0213a, 0, 0.5, 0)); s.add(box(0.9, 0.8, 0.12, 0xb0213a, 0, 0.9, 0.35)); s.add(box(0.1, 0.5, 0.5, 0x333333, 0.45, 0.25, 0)); seats.push(s); }
  for (let r = 0; r < 5; r++) W.scene.add(box(14, r * 0.35 + 0.01, 1.4, 0x3a1a2a, 0, (r * 0.35) / 2, r * 1.4));
  if (o.sign) W.scene.add(plane(2.2, 0.6, chunkyText(o.sign, 700, 190, '#111', '#ffd21f', 140), -4.0, 7.2, -7.85, false));
  return seats;
}
const thW = () => newWorld({ sky: 0x1a0a1a, hemi: 1.6, sun: 1.4, sunColor: 0xffe0c0, fogNear: 20, fogFar: 50 });
function seatYou(P, row = 2, x = 0) { sitPose(P); P.g.position.set(x, row * 0.35 + 0.05, row * 1.4 + 0.05); P.g.rotation.y = PI; P.g.rotation.y = 0; }
const pcShot = {
  arrive: shotOf({ sky: 0x1a0a1a, hemi: 1.6 }, W => { theater(W); const P = youPC(); W.scene.add(P.g); const pt = popcornTub(1.2); P.rArm.userData.end.add(pt); pt.position.set(0, -0.15, 0.15); return { P }; }, (t, d, c, W) => {
    c.P.g.position.set(lerp(-0.9, 0.3, t / d), 0, 7.5); c.P.g.rotation.y = 0.3; walkCycle(c.P, t, 8, 0.5); c.P.rArm.rotation.x = -1.0; c.P.mouth.scale.set(1.8, 1.4, 1); look(W.camera, [0.3, 2.4, 12.2], [0, 1.6, 7]); }),
  price: shotOf({ sky: 0x1a0a1a, hemi: 1.6 }, W => { theater(W); const pt = popcornTub(2.5); pt.position.set(0, 0.6, 9); W.scene.add(pt); W.scene.add(box(1.4, 0.6, 1.0, 0x222222, 0, 0.3, 9)); const ps = priceSprite('$22', 0.4); ps.position.set(0, 2.3, 9); W.scene.add(ps); return { pt }; }, (t, d, c, W) => {
    c.pt.rotation.y = t * 0.6; look(W.camera, [0, 2.0, lerp(12.6, 12.0, t / d)], [0, 1.6, 9]); }),
  seat: (mode) => shotOf({ sky: 0x1a0a1a, hemi: 1.6 }, W => { theater(W); const P = youPC(); seatYou(P, 2); W.scene.add(P.g); const pt = popcornTub(1.0); P.rArm.userData.end.add(pt); pt.position.set(0, -0.15, 0.15);
    if (mode === 'row') camLabel(W, 'ROW Q', { bg: '#ffffff', fg: '#b0213a' }); const goo = []; if (mode === 'sticky') for (let i = 0; i < 4; i++) { const g = box(0.025, 0.4, 0.025, 0x9adf3a); W.scene.add(g); goo.push(g); }
    let K = null; if (mode === 'drop') { K = kernel(); W.scene.add(K); } return { P, goo, K }; }, (t, d, c, W) => {
    const P = c.P; const h = headPos(P); P.rArm.rotation.x = -1.0;
    if (mode === 'sticky') { const k = 0.5 + 0.5 * sin(t * 3); P.lArm.rotation.x = -0.6 - k * 0.8; P.brow(0.4); P.mouth.scale.set(1.3, 0.6, 1); c.goo.forEach((g, i) => { g.position.set(-0.47 * 0.8 * 0 - 0.36 + i * 0.03, 0.95 + k * 0.3, 2.8 + 0.25); g.scale.y = 0.3 + k * 1.6; }); }
    if (mode === 'drop') { const k = clamp(t / (d * 0.7)); c.K.position.set(h.x + 0.3, lerp(h.y - 0.9, 0.75, k * k), h.z + 0.4); P.eyes.forEach(e => e.scale.y = 1.4); P.mouth.scale.set(1.4, 2.2, 1); P.head.rotation.x = 0.3; }
    else talkMouth(P, t, mode === 'row' ? 0.4 : 0.6);
    look(W.camera, [h.x + 0.5, h.y + 0.2, h.z + lerp(3.0, 2.6, t / d)], [h.x + 0.1, h.y - 0.6, h.z]); }),
  kernel: (mode) => shotOf({ sky: 0x1a0a1a, hemi: 1.8 }, W => { theater(W); const K = kernel(true); K.scale.setScalar(2.5); W.scene.add(K); return { K }; }, (t, d, c, W) => {
    if (mode === 'name') { c.K.position.set(0, 3.1, 2.85); c.K.rotation.y = sin(t) * 0.3; look(W.camera, [0, 3.35, lerp(3.9, 3.7, t / d)], [0, 3.05, 2.85]); }
    else { const x = lerp(0.4, -0.6, t / d); c.K.position.set(x, 0.12 + 0.7, 2.8); c.K.rotation.z = t * 6; c.K.position.y = 0.82; look(W.camera, [x + 0.3, 1.25, 4.0], [x - 0.1, 0.75, 2.8]); } }),
  crawl: (mode) => shotOf({ sky: 0x0a0510, hemi: 1.4, sun: 1.0 }, W => { theater(W); const G = new THREE.Group(); G.rotation.y = -PI / 2; W.scene.add(G); const P = youPC(); P.g.rotation.x = PI / 2; P.g.position.set(0, 0, -1.2); G.add(P.g); eyeWhites(P); const lab = mode === 'hours' ? dynLabel(W, '0:00', { bg: '#ffffff', fg: '#111' }) : null; return { P, G, lab }; }, (t, d, c, W) => {
    const P = c.P; const x = lerp(2.5, -1.5, t / d); c.G.position.set(x, 0.92, 2.12); P.lArm.rotation.x = -2.6 + sin(t * 8) * 0.5; P.rArm.rotation.x = -2.6 - sin(t * 8) * 0.5; P.lLeg.rotation.x = sin(t * 8) * 0.3; P.rLeg.rotation.x = -sin(t * 8) * 0.3; P.head.rotation.x = -1.0; P.mouth.scale.set(1.2, 1.2, 1);
    if (c.lab) { const m = Math.floor(120 * clamp(t / (d * 0.9))); c.lab.userData.set(Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0')); }
    look(W.camera, [x - 3.6, 1.35, 2.1], [x + 0.3, 0.85, 2.12]); }),
  popup: shotOf({ sky: 0x1a0a1a, hemi: 1.6 }, W => { theater(W, { kind: 'whale', sign: 'THEATER 9' }); const P = youPC(); P.g.position.set(0, 0, 3.3); W.scene.add(P.g); for (const x of [-2, 2]) { const Q = person({ shirt: 0x9aa0a6, pants: 0x555a60, hair: 0x2b1a10, skin: 0xe0ac69 }); seatYou(Q, 3, x); Q.g.rotation.y = PI; Q.g.position.z += 0.2; W.scene.add(Q.g); } return { P }; }, (t, d, c, W) => {
    const k = ease(clamp(t / 0.6)); c.P.g.position.y = lerp(-1.6, 0.35, k); c.P.g.rotation.y = PI; c.P.mouth.scale.set(1.4, 2, 1); c.P.head.rotation.y = 0.4; look(W.camera, [lerp(-0.9, -0.6, t / d), 3.2, -0.3], [0, 2.0, 3.3]); }),
  movie: shotOf({ sky: 0x1a0a1a, hemi: 1.6 }, W => { theater(W, { kind: 'whale', sign: 'THEATER 9' }); const P = youPC(); seatYou(P, 2); W.scene.add(P.g); return { P }; }, (t, d, c, W) => { c.P.rotation = 0; look(W.camera, [0.5, 3.6, lerp(6.6, 6.0, t / d)], [0, 3.0, -4]); }),
  cry: (mode) => shotOf({ sky: 0x1a0a1a, hemi: 1.8 }, W => { theater(W, { kind: 'whale' }); const P = youPC(); seatYou(P, 2, 0); W.scene.add(P.g); let H = null; if (mode !== 'cry') { H = howard(); seatYou(H, 2, 1.0); W.scene.add(H.g); const tg = nameTag('HOWARD', 0.3, 0.2); tg.position.set(0, 0.6, 0.23); H.torso.add(tg); }
    const tears = droplets(W, 16, 0.25, 1.0, 0x9fd8ff, 2.5); const t2 = mode === 'both' ? droplets(W, 16, 0.25, 1.0, 0x9fd8ff, 2.5) : null; if (mode === 'cry') dynLabel(W, '0 MIN', { bg: '#ffffff', fg: '#1f6fa8' }); return { P, H, tears, t2, lab: W.camera.children.at(-1) }; }, (t, d, c, W) => {
    const P = c.P; const h = headPos(P); c.tears(t, h.x, h.z + 0.3); for (const X of [P, c.H]) { if (!X) continue; X.eyes.forEach(e => e.scale.y = 0.3); X.brow(0.5); X.mouth.scale.set(1.6, 1.6 + Math.abs(sin(t * 9)) * 1.2, 1); X.mouth.rotation.z = 0; }
    if (c.t2) { const g = headPos(c.H); c.t2(t, g.x, g.z + 0.3); } if (c.H) { P.rArm.rotation.z = 0.9; P.rArm.rotation.x = -0.6; c.H.lArm.rotation.z = -0.9; c.H.lArm.rotation.x = -0.6; c.H.head.rotation.y = mode === 'both' ? 0 : -0.4; if (mode === 'hand') c.H.mouth.scale.set(1, 0.6, 1), c.H.eyes.forEach(e => e.scale.y = 1); }
    if (mode === 'cry' && c.lab.userData.set) c.lab.userData.set(Math.floor(40 * clamp(t / (d * 0.9))) + ' MIN');
    if (c.H) look(W.camera, [h.x + 0.5, h.y + 0.1, h.z + lerp(3.4, 3.0, t / d)], [h.x + 0.5, h.y - 0.6, h.z]); else camFace(W, P, t, d, { ang: 0.0, r0: 2.6, r1: 2.2, facing: 0 }); }),
  hair: (fin) => shotOf({ sky: 0x1a0a1a, hemi: 1.8 }, W => { theater(W); const P = youPC(); P.g.position.set(0, 0, 8.0); W.scene.add(P.g); const K = kernel(true); K.position.set(0.08, 0.72, 0.12); P.head.add(K); return { P, K }; }, (t, d, c, W) => {
    const P = c.P; P.brow(0.35); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.12; P.head.rotation.y = fin ? 0 : sin(t * 2) * 0.4;
    if (fin) camFace(W, P, t, d, { ang: 0.1, r0: 4.0, r1: 2.3, drop: 0.45 }); else { const h = headPos(P); look(W.camera, [h.x + 0.2, h.y + 1.0, h.z + lerp(1.4, 1.1, t / d)], [h.x, h.y + 0.3, h.z]); } }),
  never: shotOf({ sky: 0x1a0a1a, hemi: 1.6 }, W => { theater(W); const P = youPC(); P.g.position.set(0, 0, 8.0); W.scene.add(P.g); return { P }; }, (t, d, c, W) => { const P = c.P; P.head.rotation.x = 0.5; P.head.rotation.y = sin(t * 3) * 0.5; P.lArm.rotation.z = -0.4; P.rArm.rotation.z = 0.4; P.brow(0.4); P.mouth.scale.set(1.2, 1.5, 1); look(W.camera, [lerp(0.6, 0.3, t / d), 2.4, lerp(12.6, 12.0, t / d)], [0, 1.4, 8]); }),
};
videos.popcorn = [
  { at: 0, build: pcShot.arrive }, { at: 2, build: pcShot.price }, { at: 4, build: pcShot.seat('row') }, { at: 6, build: pcShot.seat('sticky') }, { at: 7, build: pcShot.seat('drop') }, { at: 9, build: pcShot.kernel('name') }, { at: 10, build: pcShot.kernel('roll') },
  { at: 12, build: dramaticPush(W => { theater(W); const P = youPC(); P.g.position.set(0, 0, 9.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 15, build: pcShot.crawl('go') }, { at: 18, build: pcShot.crawl('hours') }, { at: 21, build: pcShot.popup }, { at: 23, build: pcShot.movie }, { at: 25, build: pcShot.cry('cry') }, { at: 27, build: pcShot.cry('hand') }, { at: 30, build: pcShot.cry('both') },
  { at: 32, build: pcShot.never }, { at: 34, build: pcShot.hair(false) }, { at: 36, build: pcShot.hair(true) },
];

/* =========================== BOUNCY CASTLE / OLIVER (batch 7, start at the ending) =========================== */
function youBN() { const P = person({ shirt: 0xb05be0, pants: 0xc8a06a, hair: 0x5a3a22, skin: 0xe0ac69, shoe: 0x3b6fd6, brow: 0x3a2414 }); P.head.add(box(0.5, 0.18, 0.06, 0x5a3a22, 0, 0.05, 0.3)); return P; }
function oliver(age = 6) { const P = person({ shirt: 0x6ad36a, pants: 0x3b6fd6, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: 0xffffff, scale: age === 6 ? 0.6 : 0.68 }); const hat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), mat(0xff6f91)); hat.position.y = 0.9; P.head.add(hat); const t = nameTag('OLIVER', 0.36, 0.24); t.position.set(0, 0.55, 0.23); P.torso.add(t); return P; }
function patricia() { const P = person({ shirt: 0xff6f91, pants: 0xff6f91, hair: 0xeeeeee, skin: 0xf0c8a0, shoe: 0xffffff, bun: true, brow: 0xcccccc }); P.head.add(box(0.5, 0.12, 0.04, 0x111111, 0, 0.36, 0.31)); const t = nameTag('PATRICIA', 0.32, 0.2); t.position.set(0, 0.55, 0.23); P.torso.add(t); return P; }
function whaleCastle() {
  const g = new THREE.Group(); const B = 0x3b8fe6, L = 0x8fd0ff; g.add(box(4.2, 0.5, 3.4, L, 0, 0.25, 0)); g.add(box(4.2, 2.6, 0.6, B, 0, 1.3, -1.6)); g.add(box(0.6, 1.2, 3.4, B, -1.9, 0.6, 0)); g.add(box(0.6, 1.2, 3.4, B, 1.9, 0.6, 0));
  for (const x of [-1.9, 1.9]) g.add(cyl(0.45, 0.45, 0.5, B, 10, x, 2.8, -1.6)); g.add(box(4.0, 0.5, 0.6, B, 0, 2.85, -1.6));
  for (const s of [-1, 1]) { const e = box(0.4, 0.4, 0.05, 0xffffff, s * 0.9, 1.9, -1.28); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); g.add(e); g.add(box(0.2, 0.25, 0.05, 0x111111, s * 0.9, 1.85, -1.25)); }
  g.add(box(1.6, 0.12, 0.05, 0x1a3a6a, 0, 1.2, -1.28)); const tail = new THREE.Group(); tail.position.set(2.4, 1.0, -1.0); g.add(tail); const t1 = box(0.9, 0.3, 0.6, B, 0.4, 0.3, 0); t1.rotation.z = 0.6; tail.add(t1); const t2 = box(0.9, 0.3, 0.6, B, 0.4, -0.3, 0); t2.rotation.z = -0.6; tail.add(t2);
  const sp = new THREE.Group(); sp.position.set(0, 3.2, -1.6); g.add(sp); for (let i = 0; i < 5; i++) { const d = box(0.08, 0.6, 0.08, 0x9fd8ff, (i - 2) * 0.15, 0.3, 0); d.rotation.z = (i - 2) * 0.35; sp.add(d); }
  g.userData.idle = t => { g.scale.y = 1 + sin(t * 2) * 0.015; tail.rotation.y = sin(t * 1.5) * 0.2; }; return g;
}
function yardBN(W, o = {}) { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); W.scene.add(fence(-5.5)); W.scene.add(tree(-5, -3), tree(5.5, -4, 1.3)); const h = house(0xf2d6c2); h.position.set(-1, 0, 6); h.rotation.y = PI; if (o.house) W.scene.add(h);
  const pool = new THREE.Group(); pool.position.set(0, 0, -9); W.scene.add(pool); pool.add(box(6, 0.4, 4, 0xffffff, 0, 0.2, 0)); const wt = box(5.6, 0.05, 3.6, 0x4fc3f7, 0, 0.42, 0); wt.material = new THREE.MeshLambertMaterial({ color: 0x4fc3f7 }); pool.add(wt); return { pool }; }
function bannerBN(text) { return plane(3, 0.6, chunkyText(text, 1000, 200, '#ffd21f', '#d9342b', 120), 0, 0, 0, false); }
const bnShot = {
  live: (rew) => shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const C = whaleCastle(); W.scene.add(C); const P = youBN(); W.scene.add(P.g); const tv = box(0.6, 0.45, 0.1, 0x222222, -1.0, 0.95, -1.0); W.scene.add(tv); const mb = mailbox(-2.8, 1.6); W.scene.add(mb); const sign = signPost('HOME', { w: 0.7, h: 0.3, pole: 1.0 }); sign.position.set(2.8, 0, 1.6); W.scene.add(sign); return { P }; }, (t, d, c, W) => {
    const tt = rew ? -t * 2 : t; c.P.g.position.set(0.4, 0.5 + Math.abs(sin(tt * 3)) * 0.35, 0.3); c.P.g.rotation.y = -0.2; c.P.lArm.rotation.z = -0.4; c.P.rArm.rotation.z = 0.4; c.P.mouth.scale.set(1, 0.6, 1); c.P.brow(0.2);
    look(W.camera, [lerp(1.0, 0.6, t / d), 3.0, lerp(7.4, 6.6, t / d)], [0, 1.7, 0]); if (rew) return { rewind: true, tint: 'rgba(40,60,120,0.18)' }; }),
  party: shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const O = oliver(); O.g.position.set(0, 0, 0.5); W.scene.add(O.g); const tb = box(1.4, 0.7, 0.8, 0xffffff, 0, 0.35, -0.6); W.scene.add(tb); const ck = cake(); ck.position.set(0, 0.7, -0.6); W.scene.add(ck); const bn = bannerBN('HAPPY 6TH OLIVER'); bn.position.set(0, 2.4, -1.5); W.scene.add(bn); for (const x of [-1.8, 1.8]) W.scene.add(box(0.06, 2.6, 0.06, 0x7a4f2a, x * 0.85, 1.3, -1.52)); confetti(W, 40, 2.5, 4); return { O }; }, (t, d, c, W) => {
    c.O.g.position.y = Math.abs(sin(t * 8)) * 0.15; c.O.lArm.rotation.z = -2.4; c.O.rArm.rotation.z = 2.4; c.O.mouth.scale.set(2, 2.4, 1); look(W.camera, [lerp(0.4, 0.2, t / d), 1.9, lerp(4.4, 3.9, t / d)], [0, 1.35, -0.2]); }),
  inflate: (mode) => shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const C = whaleCastle(); W.scene.add(C); const O = oliver(); O.g.position.set(2.3, 0, 1.2); O.g.rotation.y = PI + 0.3; W.scene.add(O.g); let ps = null; if (mode === 'price') camLabel(W, '$40 / HOUR', { bg: '#ffd21f', fg: '#111' }); if (mode === 'whale') camLabel(W, 'IT\'S A WHALE', { bg: '#ffffff', fg: '#3b8fe6' }); return { C, O }; }, (t, d, c, W) => {
    if (mode === 'rent') { const k = ease(clamp(t / (d * 0.8))); c.C.scale.set(1, Math.max(0.05, k), 1); } c.O.g.position.y = Math.abs(sin(t * 8)) * 0.12;
    look(W.camera, [lerp(3.0, 2.4, t / d), 3.4, lerp(8.6, 7.8, t / d)], [0, 1.6, 0]); }),
  test: shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const C = whaleCastle(); W.scene.add(C); const P = youBN(); W.scene.add(P.g); const O = oliver(); O.g.position.set(1.8, 0, 2.6); O.g.rotation.y = -0.5; W.scene.add(O.g); return { P, O }; }, (t, d, c, W) => {
    const P = c.P; const y = 0.5 + Math.abs(sin(t * 4)) * 1.6; P.g.position.set(0, y, 0.2); P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.mouth.scale.set(2, 2.5, 1); P.brow(-0.3); c.O.lArm.rotation.z = -0.3; c.O.mouth.scale.set(1, 0.6, 1); c.O.brow(0.4); c.O.head.rotation.y = 0.5;
    look(W.camera, [lerp(1.2, 0.8, t / d), 3.0, lerp(8.0, 7.2, t / d)], [0.3, 2.2, 0.5]); }),
  over: shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const C = whaleCastle(); W.scene.add(C); const P = youBN(); W.scene.add(P.g); return { P }; }, (t, d, c, W) => {
    const k = clamp(t / d); const P = c.P; P.g.position.set(0, 0.5 + sin(k * PI) * 7, lerp(0, -9, k)); P.g.rotation.x = -k * PI * 2; P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.mouth.scale.set(2, 4, 1);
    look(W.camera, [7, P.g.position.y * 0.5 + 2.5, P.g.position.z + 6], [0, P.g.position.y - 0.9, P.g.position.z]); }),
  pool: (mode) => shotOf({ sky: 0x8fd0ff }, W => { const { pool } = yardBN(W); const Pa = patricia(); Pa.g.position.set(0.6, -0.9, -8.6); Pa.g.rotation.y = 0.1; W.scene.add(Pa.g); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.15, 6, 12), mat(0xffd21f)); ring.rotation.x = PI / 2; ring.position.set(0.6, 0.48, -8.6); W.scene.add(ring);
    const P = youBN(); W.scene.add(P.g); const sp = droplets(W, 60, 0.8, 3, 0xdff4ff, 4); if (mode === 'age') camLabel(W, 'AGE 81', { bg: '#ffffff', fg: '#d9342b' }); return { Pa, P, sp }; }, (t, d, c, W) => {
    const { Pa, P } = c; Pa.lArm.rotation.z = -0.8; Pa.rArm.rotation.z = 0.8;
    if (mode === 'splash') { const k = clamp(t / (d * 0.5)); P.g.position.set(-1.0, lerp(5, -1.4, k), -8.8); P.g.rotation.x = PI; c.sp(t, -1.0, -8.8); Pa.mouth.scale.set(2, 3, 1); Pa.brow(-0.3); look(W.camera, [-0.2, 3.2, -3.5], [-0.2, 0.6, -8.8]); return t < 0.6 && k >= 1 ? { flash: 0.3 } : undefined; }
    P.g.position.set(-1.0, -1.2, -8.8); P.g.rotation.x = 0; P.mouth.scale.set(1.4, 1.4, 1); c.sp(t, 100, 100); Pa.brow(0.4); Pa.mouth.scale.set(1.2, 0.6, 1); Pa.head.rotation.y = -0.6;
    const h = headPos(Pa); look(W.camera, [h.x - 0.2, h.y + 0.4, h.z + lerp(3.4, 3.0, t / d)], [h.x - 0.4, h.y - 0.65, h.z]); }),
  back: (mode) => shotOf({ sky: mode === 'days' ? 0x2a3a6a : 0x8fd0ff, hemi: mode === 'days' ? 1.6 : 2.2 }, W => { yardBN(W); const C = whaleCastle(); W.scene.add(C); const P = youBN(); W.scene.add(P.g); const lab = mode === 'days' ? dynLabel(W, 'DAY 1', { bg: '#ffffff', fg: '#111' }) : null; return { P, lab }; }, (t, d, c, W) => {
    const sp = mode === 'days' ? 1.6 : 0.9; const ph = (t * sp) % 2; const k = ph < 1 ? ph : 2 - ph; const P = c.P; P.g.position.set(0, 0.5 + sin((ph % 1) * PI) * 6, lerp(0, -9, k)); P.g.rotation.x = -t * 5; P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.mouth.scale.set(1.4, 1.4, 1);
    if (c.lab) c.lab.userData.set('DAY ' + (1 + Math.floor(8.99 * clamp(t / (d * 0.9)))));
    look(W.camera, [3.0, 7.5, 10.5], [0, 2.2, -4.5]); }),
  seven: shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const O = oliver(7); O.g.position.set(0, 0, 0.5); W.scene.add(O.g); const tb = box(1.4, 0.7, 0.8, 0xffffff, 0, 0.35, -0.6); W.scene.add(tb); const ck = cake(); ck.position.set(0, 0.7, -0.6); W.scene.add(ck); const bn = bannerBN('HAPPY 7TH OLIVER'); bn.position.set(0, 2.4, -1.5); W.scene.add(bn); const P = youBN(); W.scene.add(P.g); return { O, P }; }, (t, d, c, W) => {
    c.O.lArm.rotation.z = -0.2; c.O.mouth.scale.set(1.2, 0.6, 1); c.O.brow(0.4); c.O.head.rotation.x = -0.4; const ph = (t * 1.6) % 1; c.P.g.position.set(-1.2, 0.3 + sin(ph * PI) * 3, -1.5 + ph * 0.5); c.P.g.rotation.x = -t * 5; look(W.camera, [lerp(0.4, 0.2, t / d), 1.7, lerp(4.4, 3.9, t / d)], [-0.2, 1.2, -0.3]); }),
  bill: (mode) => shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const C = whaleCastle(); C.position.z = -3; W.scene.add(C); const P = youBN(); P.g.position.set(0, 0, 0.8); W.scene.add(P.g); const R = person({ shirt: 0xd9342b, pants: 0x333333, hair: 0x111111, skin: 0xc68642, cap: 0xd9342b }); R.g.position.set(1.2, 0, 0.8); R.g.rotation.y = -0.6; W.scene.add(R.g);
    const bl = wordSprite('$8,000', { bg: '#ffffff', fg: '#d9342b', size: 0.45, w: 620, h: 260, font: 170 }); bl.position.set(1.0, 2.9, 0.8); W.scene.add(bl); const pk = []; if (mode === 'pay') for (const s of [-1, 1]) { const p = box(0.18, 0.25, 0.04, 0xffffff, s * 0.3, 0.05, 0.22); P.torso.add(p); pk.push(p); } return { P, R }; }, (t, d, c, W) => {
    c.R.rArm.rotation.x = -1.5; c.R.brow(0.4); if (mode === 'pay') { c.P.lArm.rotation.z = -0.6; c.P.rArm.rotation.z = 0.6; c.P.mouth.scale.set(1.2, 0.6, 1); c.P.brow(0.4); } else { c.P.mouth.scale.set(1.8, 3, 1); c.P.eyes.forEach(e => e.scale.set(1.3, 1.6, 1)); }
    look(W.camera, [lerp(0.8, 0.6, t / d), 2.4, lerp(5.6, 5.0, t / d)], [0.5, 1.8, 0.8]); }),
  final: shotOf({ sky: 0x8fd0ff }, W => { yardBN(W); const C = whaleCastle(); W.scene.add(C); const P = youBN(); W.scene.add(P.g); return { P }; }, (t, d, c, W) => {
    c.P.g.position.set(0, 0.5 + Math.abs(sin(t * 3)) * 0.2, 0.4); c.P.brow(0.35); c.P.mouth.scale.set(1, 0.5, 1); c.P.mouth.rotation.z = 0.15; const h = headPos(c.P); look(W.camera, [h.x + 0.3, h.y + 0.3, h.z + lerp(4.2, 2.2, ease(t / d))], [h.x, h.y - 0.35, h.z]); }),
};
videos.bouncy = [
  { at: 0, build: bnShot.live(false) }, { at: 3, build: bnShot.live(true) }, { at: 4, build: bnShot.party }, { at: 6, build: bnShot.inflate('rent') }, { at: 8, build: bnShot.inflate('whale') }, { at: 10, build: bnShot.inflate('price') },
  { at: 12, build: dramaticPush(W => { yardBN(W); const P = youBN(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 15, build: bnShot.test }, { at: 17, build: bnShot.over }, { at: 19, build: bnShot.pool('splash') }, { at: 20, build: bnShot.pool('name') }, { at: 21, build: bnShot.pool('age') },
  { at: 22, build: bnShot.back('back') }, { at: 24, build: bnShot.back('days') }, { at: 26, build: bnShot.seven }, { at: 27, build: bnShot.bill('cost') }, { at: 29, build: bnShot.bill('pay') }, { at: 30, build: bnShot.live(false) }, { at: 33, build: bnShot.final },
];

/* =========================== PARROT KENNETH (batch 7, time skips) =========================== */
function youPR() { const P = person({ shirt: 0xf2f2f2, pants: 0x2e3a5e, hair: 0x888888, skin: 0xf1c27d, shoe: 0x5a3a22, brow: 0x666666 }); P.torso.add(box(0.74, 0.5, 0.44, 0x8e6bbf, 0, 0.55, 0)); P.head.add(box(0.62, 0.1, 0.62, 0x888888, 0, 0.66, 0)); return P; }
function parrot(o = {}) {
  const g = new THREE.Group(); const G = 0x2eb84a; g.add(box(0.22, 0.3, 0.22, G, 0, 0.2, 0)); g.add(box(0.2, 0.2, 0.2, 0xd9342b, 0, 0.42, 0.02)); const bk = box(0.08, 0.1, 0.1, 0xffd21f, 0, 0.39, 0.15); bk.rotation.x = 0.3; g.add(bk);
  for (const s of [-1, 1]) { const e = box(0.05, 0.05, 0.02, 0xffffff, s * 0.101, 0.45, 0.04); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); g.add(e); g.add(box(0.025, 0.03, 0.02, 0x111111, s * 0.107, 0.45, 0.05)); }
  const tail = box(0.1, 0.32, 0.05, 0x3b6fd6, 0, 0.02, -0.12); tail.rotation.x = -0.4; g.add(tail);
  const wl = box(0.04, 0.24, 0.16, 0x1e8a3a, -0.13, 0.22, -0.02), wr = wl.clone(); wr.position.x = 0.13; g.add(wl, wr); g.userData.wings = [wl, wr];
  for (const s of [-1, 1]) g.add(box(0.03, 0.06, 0.03, 0x888888, s * 0.05, 0.03, 0));
  if (o.tag) { const t = nameTag('KENNETH', 0.17, 0.11); t.position.set(0, 0.2, 0.115); g.add(t); }
  if (o.glasses) { g.add(box(0.2, 0.04, 0.02, 0x111111, 0, 0.47, 0.125)); }
  if (o.captain) { const h = new THREE.Group(); h.position.set(0, 0.55, 0.02); g.add(h); h.add(box(0.26, 0.04, 0.26, 0x1e2a4a, 0, 0, 0.02)); h.add(box(0.2, 0.1, 0.2, 0xffffff, 0, 0.06, 0)); h.add(box(0.06, 0.04, 0.01, 0xffd21f, 0, 0.06, 0.105)); }
  if (o.bag) { const sc = suitcase(); sc.scale.setScalar(0.22); sc.position.set(0.12, -0.05, 0.02); g.add(sc); }
  g.scale.setScalar(o.s || 1); return g;
}
function mailman() { const P = person({ shirt: 0x6a8ac8, pants: 0x2e3a5e, hair: 0x2b1a10, skin: 0xc68642, shoe: 0x111111, cap: 0x2e3a5e }); const bag = box(0.4, 0.4, 0.15, 0x7a4f2a, 0.4, 0.4, 0.1); P.torso.add(bag); return P; }
function livingPR(W) { room(W.scene, 0xe8f0c8, 0x9a6a4a); const perch = new THREE.Group(); perch.position.set(2.2, 0, -1.8); W.scene.add(perch); perch.add(box(0.08, 1.8, 0.08, 0x7a4f2a, 0, 0.9, 0)); perch.add(box(0.7, 0.06, 0.06, 0x7a4f2a, 0, 1.8, 0)); }
function sayWord(W, text, col = '#2eb84a') { return worldWord(W, text, { bg: '#ffffff', fg: col, size: 0.28 }); }
function boatPR(W) { W.scene.add(box(80, 0.1, 80, 0x2fa8d6, 0, 0, 0)); W.scene.add(sunSprite()); const bt = new THREE.Group(); W.scene.add(bt); bt.add(box(2.2, 0.7, 4.4, 0xffffff, 0, 0.3, 0)); bt.add(box(2.3, 0.14, 4.5, 0xd9342b, 0, 0.65, 0)); bt.add(box(1.4, 1.0, 1.2, 0xffffff, 0, 1.2, -1.0)); bt.add(box(0.08, 3, 0.08, 0xcccccc, 0, 2.2, 0.6)); bt.add(plane(1.4, 0.35, chunkyText('PICKLE 44', 700, 175, '#ffffff', '#1e2a4a', 120), 1.11, 0.35, 0.6, false)).children.at(-1).rotation.y = PI / 2; return bt; }
const prLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#2eb84a' });
const prShot = {
  buy: shotOf({}, W => { livingPR(W); const P = youPR(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); const K = parrot(); P.lArm.userData.end.add(K); K.position.set(0, 0.05, 0); return { P, K }; }, (t, d, c, W) => {
    c.P.lArm.rotation.x = -1.4; c.P.lArm.rotation.z = -0.3; c.K.rotation.x = 1.4; c.K.rotation.y = 0.6; c.P.mouth.scale.set(1.8, 1.6, 1); c.P.brow(-0.2); look(W.camera, [lerp(-0.2, -0.3, t / d), 2.3, lerp(4.8, 4.2, t / d)], [-0.3, 1.7, 0.5]); }),
  kenneth: (mode) => shotOf({}, W => { livingPR(W); const K = parrot({ tag: true, glasses: mode === 'age' }); K.scale.setScalar(2.4); K.position.set(2.2, 1.83, -1.8); W.scene.add(K); if (mode === 'age') prLab(W, 'AGE 62'); const ws = []; if (mode === 'knows') prLab(W, '3 WORDS'); if (mode && mode.startsWith('w:')) ws.push(sayWord(W, mode.slice(2))); return { K, ws }; }, (t, d, c, W) => {
    c.K.rotation.y = sin(t * 2) * 0.3; c.K.userData.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (mode && mode.startsWith('w:') ? Math.abs(sin(t * 12)) * 0.6 : 0)); c.ws.forEach(w => { w.position.set(2.3, 3.2, -1.5); pulse(w, t, 0.75, 10); });
    look(W.camera, [2.2 + lerp(0.3, 0.2, t / d), 2.6, -1.8 + lerp(3.6, 3.2, t / d)], [2.2, 2.15, -1.8]); }),
  teach: (mode) => shotOf({}, W => { livingPR(W); const P = youPR(); P.g.position.set(1.5, 0, -1.2); P.g.rotation.y = 0.7; W.scene.add(P.g); const K = parrot({ s: 1.6 }); K.position.set(2.2, 1.83, -1.8); K.rotation.y = -1.0; W.scene.add(K); const w = worldWord(W, 'PICKLE44', { bg: '#ffffff', fg: '#d9342b', size: mode === 'pw' ? 0.45 : 0.25 }); return { P, K, w }; }, (t, d, c, W) => {
    c.P.head.rotation.y = 0.4; talkMouth(c.P, t, 0.6); c.P.rArm.rotation.x = -1.3; c.P.rArm.rotation.z = 0.5; c.w.position.set(1.9, 3.0, -1.4); pulse(c.w, t, 1, 10);
    look(W.camera, [lerp(0.4, 0.6, t / d), 2.6, lerp(2.6, 2.2, t / d)], [1.8, 2.0, -1.6]); }),
  says: (mode) => shotOf({}, W => { livingPR(W); const K = parrot({ s: 2.4, tag: true }); K.position.set(2.2, 1.83, -1.8); W.scene.add(K); const lab = { day1: 'DAY 1' }[mode]; if (lab) prLab(W, lab); const w = sayWord(W, 'PICKLE 44!', '#d9342b'); return { K, w }; }, (t, d, c, W) => {
    c.K.userData.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * Math.abs(sin(t * 12)) * 0.6); c.w.position.set(2.3, 3.2, -1.5); pulse(c.w, t, 0.7, 1.0); look(W.camera, [2.4, 2.6, lerp(1.8, 1.4, t / d)], [2.2, 2.15, -1.8]); }),
  door: (mode) => shotOf({ sky: 0x8fd0ff }, W => { lawn(W); const P = youPR(); P.g.position.set(-0.6, 0, -4.3); W.scene.add(P.g); const K = parrot({ s: 1.2 }); P.torso.add(K); K.position.set(0.3, 0.83, 0); K.scale.setScalar(1.0); const M = mailman(); M.g.position.set(0.7, 0, -3.6); M.g.rotation.y = -1.6; W.scene.add(M.g); const pad = box(0.25, 0.32, 0.03, 0xffffff); M.lArm.userData.end.add(pad); pad.position.set(0, -0.15, 0.12);
    if (mode === 'day4') prLab(W, 'DAY 4'); const w = sayWord(W, 'PICKLE 44!', '#d9342b'); return { P, K, M, w }; }, (t, d, c, W) => {
    c.M.lArm.rotation.x = -1.3; c.M.rArm.rotation.x = -1.2 + sin(t * 14) * 0.15; c.M.mouth.scale.set(1.2, 0.6, 1); c.M.brow(-0.2); c.P.mouth.scale.set(1.6, 2.6, 1); c.P.eyes.forEach(e => e.scale.set(1.3, 1.5, 1)); c.w.position.set(-0.2, 3.1, -4.2); pulse(c.w, t, 0.7, 1.0);
    look(W.camera, [lerp(0.6, 0.4, t / d), 2.5, lerp(0.8, 0.2, t / d)], [0.1, 1.8, -4.0]); }),
  boat: (mode) => shotOf({ sky: 0x8fd0ff }, W => { const bt = boatPR(W); const M = mailman(); M.g.position.set(0, 0.72, 0.6); bt.add(M.g); let K = null; if (mode === 'photo') { K = parrot({ captain: true, s: 1.4 }); M.head.add(K); K.position.set(0, 0.74, 0); K.scale.setScalar(1.3); }
    const lab = { day9: 'DAY 9' }[mode]; if (lab) prLab(W, lab); if (mode === 'photo') { W.scene.add(W.camera); const fr = new THREE.Group(); W.camera.add(fr); fr.position.z = -1.2; for (const [w, h, x, y] of [[0.75, 0.04, 0, 0.5], [0.75, 0.04, 0, -0.5], [0.04, 1.04, 0.37, 0], [0.04, 1.04, -0.37, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, 0); fr.add(m); } }
    return { bt, M, K }; }, (t, d, c, W) => {
    c.bt.rotation.z = sin(t * 1.5) * 0.04; c.bt.position.y = sin(t * 2) * 0.05; c.M.lArm.rotation.z = -2.5; c.M.mouth.scale.set(2, 1.6, 1); c.M.brow(-0.3); c.M.lArm.rotation.x = 0;
    if (mode === 'photo') { c.M.rArm.rotation.z = 0.3; look(W.camera, [0.6, 3.4, 5.4], [0, 2.75, 0.6]); } else look(W.camera, [lerp(5.0, 4.4, t / d), 3.2, lerp(6.6, 6.0, t / d)], [0, 1.9, 0.3]); }),
  moves: shotOf({ sky: 0x8fd0ff }, W => { lawn(W); const M = mailman(); M.g.position.set(1.4, 0, -3.0); M.g.rotation.y = -0.4; W.scene.add(M.g); const P = youPR(); P.g.position.set(-1.2, 0, -3.8); P.g.rotation.y = 0.3; W.scene.add(P.g); const K = parrot({ bag: true, s: 1.3 }); W.scene.add(K); prLab(W, 'DAY 12'); return { M, P, K }; }, (t, d, c, W) => {
    const k = ease(clamp(t / (d * 0.85))); const h = headPos(c.M); c.K.position.set(lerp(-0.9, h.x + 0.35, k), lerp(2.6, h.y - 0.25, k) + sin(k * PI) * 0.8, lerp(-3.8, h.z, k)); c.K.rotation.y = 1.4 - k * 1.4; c.K.userData.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (k < 1 ? Math.abs(sin(t * 20)) * 1.2 : 0));
    c.P.lArm.rotation.x = -1.5; c.P.mouth.scale.set(1.6, 2.6, 1); c.P.brow(0.4); c.M.mouth.scale.set(1.8, 1.4, 1); look(W.camera, [lerp(0.4, 0.2, t / d), 2.5, lerp(2.4, 1.8, t / d)], [0.1, 1.9, -3.4]); }),
  photo: shotOf({}, W => { livingPR(W); const P = youPR(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); const ph = plane(0.5, 0.36, textTexture((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fd0ff'; c.fillRect(16, 16, w - 32, h * 0.6); c.fillStyle = '#2fa8d6'; c.fillRect(16, h * 0.55, w - 32, h * 0.25); c.fillStyle = '#fff'; c.fillRect(w * 0.3, h * 0.45, w * 0.4, h * 0.15); c.fillStyle = '#d9342b'; c.fillRect(w * 0.55, h * 0.3, 30, 30); c.fillStyle = '#111'; c.font = '50px Anton'; c.textAlign = 'center'; c.fillText('WISH YOU WERE HERE', w / 2, h * 0.94); }, 512, 368), 0, 0, 0, false); P.rArm.userData.end.add(ph); ph.position.set(0, -0.2, 0.15); prLab(W, 'DAY 30'); return { P }; }, (t, d, c, W) => {
    c.P.rArm.rotation.x = -1.5; c.P.rArm.rotation.z = 0.15; c.P.head.rotation.x = 0.2; c.P.head.rotation.y = 0.4; c.P.brow(0.4); c.P.mouth.scale.set(1.2, 0.6, 1); look(W.camera, [lerp(0.8, 0.7, t / d), 2.3, lerp(4.0, 3.6, t / d)], [0.4, 1.75, 0.5]); }),
  broke: (fin) => shotOf({}, W => { livingPR(W); const P = youPR(); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); const wl = box(0.3, 0.2, 0.05, 0x5a3a22); P.rArm.userData.end.add(wl); wl.position.set(0, -0.15, 0.12); if (!fin) camLabel(W, 'BANK: $11.00', { bg: '#ffffff', fg: '#d9342b' }); const mt = flyBug(0.4, 2.0, 0.9, 0.3); W.scene.add(mt); return { P }; }, (t, d, c, W) => {
    c.P.rArm.rotation.x = -1.2; c.P.brow(0.4); c.P.mouth.scale.set(1, 0.5, 1); c.P.mouth.rotation.z = 0.15; if (fin) camFace(W, c.P, t, d, { ang: 0.15, r0: 4.2, r1: 2.3, drop: 0.5 }); else look(W.camera, [lerp(0.5, 0.3, t / d), 2.3, lerp(4.4, 3.8, t / d)], [0, 1.7, 0.5]); }),
};
videos.parrot = [
  { at: 0, build: prShot.buy }, { at: 1, build: prShot.kenneth('') }, { at: 2, build: prShot.kenneth('age') }, { at: 4, build: prShot.kenneth('knows') }, { at: 6, build: prShot.kenneth('w:HELLO') }, { at: 7, build: prShot.kenneth('w:CRACKER') }, { at: 8, build: prShot.kenneth('w:TUESDAY') },
  { at: 9, build: dramaticPush(W => { livingPR(W); const P = youPR(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 12, build: prShot.teach('teach') }, { at: 14, build: prShot.teach('pw') }, { at: 16, build: prShot.says('day1') }, { at: 19, build: prShot.door('day4') }, { at: 22, build: prShot.boat('day9') }, { at: 25, build: prShot.moves },
  { at: 28, build: prShot.photo }, { at: 31, build: prShot.boat('photo') }, { at: 34, build: prShot.broke(false) }, { at: 37, build: prShot.broke(true) },
];

/* =========================== PARKING / OFFICER DENISE (batch 7, normal people vs you) =========================== */
function youPK(shoes = true) { const P = person({ shirt: 0xf28c28, pants: 0x2e7a4a, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: shoes ? 0x6b4a2a : 0xf0c8a0, brow: 0x8a6a2a }); P.head.add(box(0.2, 0.12, 0.05, 0xd9b84a, 0, 0.08, 0.31)); return P; }
function denise(o = {}) { const P = person({ shirt: 0x1e2a4a, pants: 0x1e2a4a, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0x111111, cap: 0x1e2a4a, bun: true }); P.torso.add(box(0.12, 0.14, 0.02, 0xffd21f, 0.18, 0.62, 0.215)); P.head.add(box(0.5, 0.1, 0.04, 0x111111, 0, 0.36, 0.31)); const t = nameTag('DENISE', 0.24, 0.16); t.position.set(-0.17, 0.6, 0.22); P.torso.add(t);
  if (o.shoes) for (const s of [-1, 1]) { const sh = box(0.16, 0.12, 0.3, 0x6b4a2a, s * 0.12, -0.1, 0.1); P.rArm.userData.end.add(sh); } return P; }
function meter() { const g = new THREE.Group(); g.add(box(0.08, 1.2, 0.08, 0x888888, 0, 0.6, 0)); g.add(box(0.3, 0.4, 0.25, 0x555a60, 0, 1.35, 0)); const w = box(0.2, 0.15, 0.02, 0xdff4ff, 0, 1.4, 0.13); w.material = new THREE.MeshBasicMaterial({ color: 0xdff4ff }); g.add(w); g.add(box(0.06, 0.02, 0.02, 0x111111, 0, 1.25, 0.13)); return g; }
function streetPK(W) { streetPZ(W); W.scene.add(box(60, 0.15, 2, 0xcccccc, 0, 0.07, -3)); const m = meter(); m.position.set(0.8, 0, -2.4); W.scene.add(m); W.scene.add(sunSprite()); return m; }
function greenCar() { const c = car(0x2e9a4a); const t = plane(0.5, 0.2, chunkyText('2003', 500, 200, '#ffffff', '#111', 150), 0, 0.5, 1.73, false); c.add(t); return c; }
function policeLight(c) { const g = new THREE.Group(); g.position.set(0, 1.5, -0.25); c.add(g); g.add(box(0.7, 0.12, 0.25, 0x333333)); const r = box(0.28, 0.16, 0.22, 0xff2a2a, -0.18, 0.1, 0); r.material = new THREE.MeshBasicMaterial({ color: 0xff2a2a }); const b = box(0.28, 0.16, 0.22, 0x2a6aff, 0.18, 0.1, 0); b.material = new THREE.MeshBasicMaterial({ color: 0x2a6aff }); g.add(r, b); g.userData.idle = t => { const on = (t * 4) % 2 < 1; r.visible = on; b.visible = !on; }; return g; }
function wormPose(P, t) { P.g.rotation.order = 'YXZ'; P.g.rotation.x = PI / 2; P.g.position.y = 0.25 + Math.abs(sin(t * 6)) * 0.25; P.g.rotation.z = 0; P.lLeg.rotation.x = P.rLeg.rotation.x = sin(t * 6 - 1) * 0.6; P.lArm.rotation.x = P.rArm.rotation.x = -PI + sin(t * 6) * 0.3; P.head.rotation.x = -1.1; P.mouth.scale.set(1.6, 1.6, 1); }
function danceP(P, t, k = 1) { P.g.position.y = Math.abs(sin(t * 8)) * 0.15 * k; P.lArm.rotation.z = -1.2 - sin(t * 8) * 1.0; P.rArm.rotation.z = 1.2 - sin(t * 8) * 1.0; P.lLeg.rotation.z = sin(t * 8) * 0.3; P.rLeg.rotation.z = sin(t * 8) * 0.3; P.g.rotation.y = sin(t * 4) * 0.4; }
const pkShot = {
  normalPay: shotOf({ sky: 0x8fd0ff }, W => { const m = streetPK(W); const c = car(0x9aa0a6); c.position.set(-1.6, 0, -1.2); c.rotation.y = PI / 2; W.scene.add(c); const N = normalGuy(); N.g.position.set(0.8, 0, -1.6); N.g.rotation.y = PI; W.scene.add(N.g); const coin = cyl(0.05, 0.05, 0.02, 0xd9b84a, 10); W.scene.add(coin); normalTag(W); return { N, coin }; }, (t, d, c, W) => {
    c.N.rArm.rotation.x = -1.4; const ph = (t * 0.8) % 1; c.coin.position.set(0.8, 1.3 + (1 - ph) * 0.1, -2.1 - ph * 0.2); c.coin.rotation.x = PI / 2; c.N.g.rotation.y = PI * 0.85; look(W.camera, [lerp(3.0, 2.7, t / d), 2.4, lerp(3.0, 2.6, t / d)], [0.6, 1.55, -2.0]); }),
  youDont: shotOf({ sky: 0x8fd0ff }, W => { streetPK(W); const c = greenCar(); c.position.set(-1.6, 0, -1.2); c.rotation.y = PI / 2; W.scene.add(c); const P = youPK(); W.scene.add(P.g); youTag(W); return { P }; }, (t, d, c, W) => {
    c.P.g.position.set(lerp(0.2, 2.0, t / d), 0, -0.2); c.P.g.rotation.y = PI / 2 - 0.4; walkCycle(c.P, t, 8, 0.5); c.P.mouth.scale.set(1.6, 1.2, 1); c.P.brow(-0.2); look(W.camera, [c.P.g.position.x + 0.6, 2.3, 4.8], [c.P.g.position.x - 0.6, 1.4, -0.5]); }),
  car: (mode) => shotOf({ sky: 0x8fd0ff }, W => { streetPK(W); const c = greenCar(); c.position.set(0, 0, -1.2); c.rotation.y = 0.5; W.scene.add(c); if (mode === 'year') camLabel(W, 'GREEN 2003', { bg: '#ffffff', fg: '#2e9a4a' }); const lab = mode === 'min' ? dynLabel(W, '0 MIN', { bg: '#ffffff', fg: '#111' }) : null; let tk = null; if (mode === 'ticket') { tk = box(0.3, 0.02, 0.4, 0xffd21f, 0, 1.47, 0.0); c.add(tk); const ps = priceSprite('$45', 0.4); ps.position.set(0.3, 2.3, -1); W.scene.add(ps); } return { lab }; }, (t, d, c, W) => {
    if (c.lab) c.lab.userData.set(Math.min(4, Math.floor(4.99 * clamp(t / (d * 0.9)))) + ' MIN'); look(W.camera, [lerp(2.6, 2.2, t / d), 2.4, lerp(5.2, 4.6, t / d)], [0, 0.9, -1.2]); }),
  quarter: shotOf({ sky: 0x8fd0ff }, W => { const m = streetPK(W); const s = priceSprite('25¢', 0.3); s.position.set(0.8, 2.0, -2.3); W.scene.add(s); const sp = wordSprite('EXPIRED', { bg: '#d9342b', fg: '#fff', size: 0.12, w: 600, h: 260, font: 150 }); sp.position.set(0.8, 1.41, -2.25); W.scene.add(sp); return {}; }, (t, d, c, W) => { look(W.camera, [lerp(1.1, 1.0, t / d), 1.7, lerp(-0.2, -0.6, t / d)], [0.8, 1.45, -2.4]); }),
  battle: (mode) => shotOf({ sky: 0x8fd0ff }, W => { streetPK(W); const c = greenCar(); c.position.set(-2.4, 0, -1.4); c.rotation.y = PI / 2; W.scene.add(c); const D = denise(); D.g.position.set(0.9, 0, 0.2); D.g.rotation.y = -0.9; W.scene.add(D.g); const P = youPK(); P.g.position.set(-0.7, 0, 0.4); P.g.rotation.y = 0.9; W.scene.add(P.g);
    if (mode === 'challenge') camLabel(W, 'DANCE BATTLE', { bg: '#ffd21f', fg: '#d9342b' }); if (mode === 'record') { camLabel(W, '22 YEARS UNDEFEATED', { bg: '#ffffff', fg: '#1e2a4a', size: 0.12 }); for (let i = 0; i < 3; i++) { const tr = trophy(0.6); tr.position.set(1.6 + i * 0.35, 0, -0.4); W.scene.add(tr); } } return { D, P }; }, (t, d, c, W) => {
    const { D, P } = c;
    if (mode === 'challenge') { P.rArm.rotation.x = -1.6; P.rArm.rotation.z = 0.3; P.mouth.scale.set(1.6, 1.4, 1); P.brow(-0.4); D.brow(0.3); D.lArm.rotation.z = -0.5; D.rArm.rotation.z = 0.5; look(W.camera, [lerp(0.4, 0.2, t / d), 2.3, lerp(5.2, 4.6, t / d)], [0.1, 1.6, 0.3]); }
    else if (mode === 'worm') { P.g.rotation.y = PI / 2; P.g.position.x = lerp(-2.0, -0.8, t / d); P.g.position.z = 0.4; wormPose(P, t); D.brow(0.4); D.mouth.scale.set(1, 0.5, 1); look(W.camera, [P.g.position.x + 1.2, 1.9, 5.6], [P.g.position.x + 1.2, 0.2, 0.4]); }
    else { danceP(D, t); P.mouth.scale.set(1.6, 2.6, 1); P.brow(0.4); look(W.camera, [lerp(1.4, 1.2, t / d), 2.3, lerp(4.4, 3.9, t / d)], [0.9, 1.6, 0.2]); } }),
  splits: shotOf({ sky: 0x8fd0ff }, W => { streetPK(W); const c = greenCar(); c.position.set(0, 0, -1.0); c.rotation.y = PI / 2; W.scene.add(c); const D = denise(); D.g.position.set(0, 1.12, -1.25); W.scene.add(D.g); const P = youPK(); P.g.position.set(1.6, 0, 1.0); P.g.rotation.y = -0.6; W.scene.add(P.g); return { D, P, c }; }, (t, d, c, W) => {
    const k = ease(clamp(t / 0.6)); const D = c.D; D.lLeg.rotation.x = -PI / 2 * k; D.rLeg.rotation.x = PI / 2 * k; D.g.position.y = 1.5 - 0.88 * k + 0.4; D.lArm.rotation.z = -2.6; D.rArm.rotation.z = 2.6; c.c.position.y = -0.08 * k; c.P.mouth.scale.set(1.8, 3, 1); c.P.eyes.forEach(e => e.scale.set(1.3, 1.6, 1));
    look(W.camera, [lerp(2.8, 2.4, t / d), 2.8, lerp(5.6, 5.0, t / d)], [0.3, 1.7, -0.6]); }),
  normalPays: shotOf({ sky: 0x8fd0ff }, W => { streetPK(W); const N = normalGuy(); N.g.position.set(-0.5, 0, 0.3); N.g.rotation.y = 0.8; W.scene.add(N.g); const D = denise(); D.g.position.set(0.6, 0, 0.3); D.g.rotation.y = -0.8; W.scene.add(D.g); const m = money(1.2); N.rArm.userData.end.add(m); m.position.set(0, -0.12, 0.15); normalTag(W); return { N }; }, (t, d, c, W) => {
    c.N.rArm.rotation.x = -1.4; look(W.camera, [lerp(0.3, 0.2, t / d), 2.3, lerp(4.8, 4.2, t / d)], [0, 1.6, 0.3]); }),
  normalDrive: shotOf({ sky: 0xffb07a }, W => { streetPK(W); const cr = openCar(0x9aa0a6); W.scene.add(cr); const N = normalGuy(); seatIn(cr, N); normalTag(W); return { cr }; }, (t, d, c, W) => { c.cr.rotation.y = PI / 2; c.cr.position.set(lerp(-3, 3, t / d), 0, 0); look(W.camera, [c.cr.position.x + 1, 2.6, 5.2], [c.cr.position.x, 1.0, 0]); }),
  walk: (fin) => shotOf({ sky: 0xffb07a }, W => { streetPK(W); const P = youPK(false); W.scene.add(P.g); if (!fin) youTag(W); return { P }; }, (t, d, c, W) => {
    const P = c.P; if (fin) { P.g.position.set(0, 0, 0.6); P.brow(0.35); P.mouth.scale.set(1, 0.5, 1); P.mouth.rotation.z = 0.15; camFace(W, P, t, d, { ang: 0.15, r0: 4.4, r1: 2.3, drop: 0.5 }); return; }
    P.g.rotation.y = PI / 2; P.g.position.set(lerp(-2, 1.5, t / d), 0, -2.8); walkCycle(P, t, 6, 0.4); P.head.rotation.x = 0.3; P.brow(0.4); look(W.camera, [P.g.position.x + 2.2, 2.0, 2.2], [P.g.position.x, 1.0, -2.8]); }),
  shoes: shotOf({ sky: 0xffb07a }, W => { streetPK(W); const D = denise({ shoes: true }); D.g.position.set(0, 0, 0.4); W.scene.add(D.g); return { D }; }, (t, d, c, W) => { c.D.rArm.rotation.x = -1.1; c.D.rArm.rotation.z = -0.5; c.D.mouth.scale.set(1.8, 1.2, 1); c.D.brow(-0.3); look(W.camera, [lerp(0.4, 0.3, t / d), 2.2, lerp(4.0, 3.5, t / d)], [0, 1.7, 0.4]); }),
  drive: (work) => shotOf({ sky: work ? 0x8fd0ff : 0xffb07a }, W => { streetPK(W); const cr = openCar(0x2e9a4a); W.scene.add(cr); const D = denise(); seatIn(cr, D); if (work) { policeLight(cr); const b = new THREE.Group(); b.position.set(4, 0, -6); W.scene.add(b); b.add(box(5, 3.5, 3, 0xdddddd, 0, 1.75, 0)); b.add(plane(3, 0.6, chunkyText('POLICE', 900, 180, '#1e2a4a', '#ffffff', 140), 0, 2.8, 1.52, false)); } return { cr, D }; }, (t, d, c, W) => {
    c.cr.rotation.y = PI / 2; c.cr.position.set(lerp(-3, 2, t / d), 0, 0); c.D.mouth.scale.set(1.8, 1.2, 1); c.D.lArm.rotation.x = -1.4; look(W.camera, [c.cr.position.x + 2.8, 2.4, 4.0], [c.cr.position.x, 1.1, 0]); }),
};
videos.parking = [
  { at: 0, build: pkShot.normalPay }, { at: 2, build: pkShot.youDont }, { at: 3, build: pkShot.car('year') }, { at: 6, build: pkShot.car('min') }, { at: 8, build: pkShot.quarter }, { at: 10, build: pkShot.car('ticket') },
  { at: 12, build: dramaticPush(W => { streetPK(W); const P = youPK(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 15, build: pkShot.battle('challenge') }, { at: 18, build: pkShot.normalPays }, { at: 20, build: pkShot.battle('worm') }, { at: 22, build: pkShot.battle('record') }, { at: 25, build: pkShot.splits },
  { at: 27, build: pkShot.normalDrive }, { at: 29, build: pkShot.walk(false) }, { at: 30, build: pkShot.shoes }, { at: 32, build: pkShot.drive(false) }, { at: 34, build: pkShot.drive(true) }, { at: 36, build: pkShot.walk(true) },
];

/* =========================== NUGGETS / GUS (batch 7, classic) =========================== */
function youNG() { const P = person({ shirt: 0x3b6fd6, pants: 0x222222, hair: 0x2b1a10, skin: 0xe0ac69, shoe: 0xffffff, brow: 0x111111, cap: 0xffd21f }); return P; }
function wendell(o = {}) { const P = person({ shirt: 0xd9342b, pants: 0x333333, hair: 0xd9b84a, skin: 0xf6dcc0, shoe: 0x111111, cap: o.boss ? null : 0xd9342b }); const t = nameTag(o.boss ? 'MANAGER' : 'WENDELL', 0.3, 0.2); t.position.set(0, 0.6, 0.22); P.torso.add(t); if (o.boss) { const cr = new THREE.Group(); cr.add(box(0.5, 0.15, 0.5, 0xffc21f)); for (const [x, z] of [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]]) cr.add(box(0.08, 0.15, 0.08, 0xffc21f, x, 0.12, z)); cr.position.y = 0.72; P.head.add(cr); } return P; }
function nugget(o = {}) { const g = new THREE.Group(); const b = blob(0.09, 0xd9943a, 0, 0, 0, 1); b.scale.set(1.3, 0.7, 1); g.add(b); if (o.face) { for (const s of [-1, 1]) g.add(box(0.02, 0.025, 0.01, 0x111111, s * 0.035, 0.015, 0.085)); g.add(box(0.04, 0.008, 0.01, 0x3a1a12, 0, -0.015, 0.088)); } if (o.tag) { const t = nameTag('GUS', 0.09, 0.06); t.position.set(0.0, -0.035, 0.1); t.scale.setScalar(0.6); g.add(t); } g.scale.setScalar(o.s || 1); return g; }
function nugBag(label = '9') { const g = new THREE.Group(); g.add(box(0.3, 0.4, 0.18, 0xc8a06a, 0, 0.2, 0)); g.add(plane(0.22, 0.22, chunkyText(label, 200, 200, '#c8a06a', '#d9342b', 170), 0, 0.22, 0.091, false)); return g; }
function driveThru(W) { W.scene.add(box(80, 0.2, 80, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(12, 0.03, 12, 0x555a60, 0, 0.01, 0)); const b = new THREE.Group(); W.scene.add(b); b.add(box(5, 3, 4, 0xffe7b0, 0, 1.5, 0)); b.add(box(5.4, 0.4, 4.4, 0xd9342b, 0, 3.2, 0)); b.add(plane(3.6, 0.7, chunkyText('CLUCK SHACK', 1000, 200, '#d9342b', '#ffd21f', 140), 0, 3.2, 2.21, false));
  const win = box(0.06, 0.9, 1.2, 0x9fd8ff, 2.52, 1.5, 0.5); win.material = new THREE.MeshBasicMaterial({ color: 0x9fd8ff }); b.add(win); b.add(plane(1.2, 0.3, chunkyText('PICK UP', 600, 150, '#ffffff', '#d9342b', 110), 2.54, 2.2, 0.5, false)).children.at(-1).rotation.y = PI / 2;
  const mb = new THREE.Group(); mb.position.set(3.8, 0, 3.5); W.scene.add(mb); mb.add(box(0.1, 1.2, 0.1, 0x333333, 0, 0.6, 0)); mb.add(box(0.5, 0.5, 0.3, 0x333333, 0, 1.3, 0)); W.scene.add(sunSprite()); W.scene.add(tree(-6, -4, 1.3), tree(7, -5, 1.5)); return b; }
function carNG(W, x = -0.4) { const cr = openCar(0xd9342b); W.scene.add(cr); const P = youNG(); seatIn(cr, P, x); return { cr, P }; }
const ngShot = {
  arrive: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const { cr, P } = carNG(W); return { cr, P }; }, (t, d, c, W) => { c.cr.position.set(4.0, 0, lerp(7, 4.5, ease(t / d))); c.cr.rotation.y = PI; c.P.mouth.scale.set(1.6, 1.4, 1); look(W.camera, [8.5, 3.2, 9.5], [3.0, 1.5, 2.5]); }),
  order: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const { cr, P } = carNG(W); cr.position.set(4.0, 0, 4.1); cr.rotation.y = PI; const w = worldWord(W, '9 NUGGETS', { bg: '#ffffff', fg: '#d9342b', size: 0.3 }); return { P, w }; }, (t, d, c, W) => {
    const h = headPos(c.P); talkMouth(c.P, t, 0.8); c.P.head.rotation.y = -0.6; c.w.position.set(h.x + 0.1, h.y + 0.75, h.z); pulse(c.w, t, 0.6, 10); look(W.camera, [h.x - 1.6, h.y + 0.9, h.z - 2.6], [h.x - 0.1, h.y - 0.2, h.z]); }),
  window: (mode) => shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const { cr, P } = carNG(W, 0.4); cr.position.set(4.0, 0, 0.6); cr.rotation.y = PI; const Wd = wendell(); Wd.g.position.set(2.85, 0, 0.5); Wd.g.rotation.y = PI / 2; W.scene.add(Wd.g); const bg = nugBag('9'); Wd.rArm.userData.end.add(bg); bg.position.set(0, -0.2, 0.15);
    if (mode === 'eight') camLabel(W, '8 NUGGETS', { bg: '#ffffff', fg: '#d9342b' }); if (mode === 'more') camLabel(W, '8 MORE', { bg: '#ffffff', fg: '#d9342b' }); return { P, Wd }; }, (t, d, c, W) => {
    c.Wd.rArm.rotation.x = -1.5; c.P.head.rotation.y = -1.2; c.Wd.g.remove; if (mode === 'wave') { c.Wd.rArm.rotation.x = 0; c.Wd.rArm.rotation.z = 2.6 + sin(t * 10) * 0.3; c.Wd.mouth.scale.set(2, 1.4, 1); } else c.Wd.mouth.scale.set(1.2, 1, 1);
    look(W.camera, [lerp(3.4, 3.3, t / d), 2.5, lerp(4.4, 4.0, t / d)], [3.0, 1.6, 0.4]); }),
  count: (mode) => shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const { cr, P } = carNG(W); cr.position.set(0, 0, 6); const ns = []; for (let i = 0; i < 8; i++) { const n = nugget({ s: mode === 'close' ? 1 : 1.2 }); n.position.set(-0.7 + i * 0.2, 0.98, 0.65); cr.add(n); ns.push(n); } const lab = mode === 'count' ? dynLabel(W, '1', { bg: '#ffffff', fg: '#111' }) : camLabel(W, '8', { bg: '#ffffff', fg: '#d9342b' }); return { P, ns, lab, cr }; }, (t, d, c, W) => {
    if (mode === 'count') { const n = Math.floor(t * 8) % 8; c.lab.userData.set('COUNT ' + (1 + Math.floor(t / 1.0)) + ': ' + (n + 1)); c.ns.forEach((x, i) => x.position.y = 0.98 + (i === n ? 0.1 : 0)); c.P.rArm.rotation.x = -1.4; c.P.head.rotation.x = 0.4; }
    c.P.brow(0.35); c.P.mouth.scale.set(1.2, 0.6, 1); const h = headPos(c.P);
    if (mode === 'close') look(W.camera, [0.2, 1.7, lerp(8.4, 8.1, t / d)], [-0.1, 0.95, 6.65]); else look(W.camera, [h.x + 0.3, h.y + 0.5, h.z + 3.0], [h.x + 0.1, h.y - 0.45, h.z + 0.3]); }),
  bag: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const bg = nugBag('9'); bg.scale.setScalar(2.5); bg.position.set(0, 0, 6); W.scene.add(bg); W.scene.add(box(1.5, 0.02, 1.0, 0x333333, 0, 0.0, 6)); return { bg }; }, (t, d, c, W) => { c.bg.rotation.y = sin(t) * 0.3; look(W.camera, [0, 1.0, lerp(8.0, 7.6, t / d)], [0, 0.55, 6]); }),
  loop: (mode) => shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const { cr, P } = carNG(W); const lab = mode === 'laps' ? dynLabel(W, 'LAP 1', { bg: '#ffffff', fg: '#111' }) : null; return { cr, lab }; }, (t, d, c, W) => {
    const sp = mode === 'laps' ? 2.4 : 0.9; const a = -t * sp; c.cr.position.set(Math.cos(a) * 5.6, 0, sin(a) * 5.6); c.cr.rotation.y = -a + PI; if (c.lab) c.lab.userData.set('LAP ' + Math.min(43, 1 + Math.floor(42 * clamp(t / (d * 0.9)))));
    look(W.camera, [0, 21, 12], [0, 0, 0.8]); }),
  pile: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const { cr, P } = carNG(W); cr.position.set(0, 0, 6); const r = rng(5); for (let i = 0; i < 90; i++) { const n = nugget({ s: 1.6 }); n.position.set((r() - 0.5) * 1.5, 0.6 + r() * 0.9, -0.9 + (r() - 0.5) * 2.4); n.rotation.set(r() * 3, r() * 3, r() * 3); cr.add(n); } camLabel(W, '344 NUGGETS', { bg: '#ffffff', fg: '#d9342b' }); return { P }; }, (t, d, c, W) => {
    c.P.mouth.scale.set(1.2, 0.6, 1); c.P.brow(0.35); const h = headPos(c.P); look(W.camera, [h.x + 1.8, h.y + 1.0, h.z + lerp(3.4, 3.0, t / d)], [h.x + 0.4, h.y - 0.4, h.z - 0.3]); }),
  promo: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const Wd = wendell({ boss: true }); Wd.g.position.set(3.6, 0, 3.0); W.scene.add(Wd.g); confetti(W, 50, 2.5, 4); return { Wd }; }, (t, d, c, W) => { c.Wd.lArm.rotation.z = -2.5; c.Wd.rArm.rotation.z = 2.5; c.Wd.mouth.scale.set(2, 2, 1); c.Wd.g.position.y = Math.abs(sin(t * 7)) * 0.12; look(W.camera, [3.9, 2.4, lerp(7.8, 7.3, t / d)], [3.6, 1.65, 3.0]); }),
  smell: shotOf({ sky: 0xffb07a }, W => { streetPZ(W); const { cr, P } = carNG(W); const st = stink(W, 10); st.isS = true; const ls = []; W.scene.traverse(m => { if (m.isMesh && m.material && m.material.color && m.material.color.getHex() === 0x8ac926 && m.material.transparent) { m.material = m.material.clone(); m.material.color.set(0xd9943a); } }); return { cr, P, st }; }, (t, d, c, W) => {
    c.cr.rotation.y = PI / 2; c.cr.position.set(lerp(-2, 2, t / d), 0, 0); c.st(t, c.cr.position.x, 1.4, 0); c.P.mouth.scale.set(1.2, 0.5, 1); c.P.brow(0.3); look(W.camera, [c.cr.position.x + 1, 2.8, 5.4], [c.cr.position.x, 1.2, 0]); }),
  pocket: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const P = youNG(); P.g.position.set(0, 0, 6.5); W.scene.add(P.g); const n = nugget({ s: 1.5 }); P.rArm.userData.end.add(n); n.position.set(0, -0.15, 0.1); return { P }; }, (t, d, c, W) => {
    const k = ease(clamp(t / (d * 0.5))); c.P.rArm.rotation.x = -1.5 * k; c.P.rArm.rotation.z = 0.2; c.P.mouth.scale.set(1.8, 3 * k + 0.5, 1); c.P.eyes.forEach(e => e.scale.set(1 + 0.3 * k, 1 + 0.5 * k, 1)); look(W.camera, [lerp(0.5, 0.4, t / d), 2.3, lerp(10.6, 10.0, t / d)], [0, 1.6, 6.5]); }),
  gus: (cold) => shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const n = nugget({ s: 5, face: true, tag: true }); n.position.set(0, 1.6, 6.5); W.scene.add(n); if (cold) { n.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === 0xd9943a) m.material = mat(0xc8b8a8); }); var fl = droplets(W, 30, 0.8, 2.6, 0xffffff, 0.8); } return { n, fl }; }, (t, d, c, W) => {
    c.n.rotation.y = cold ? 0 : sin(t) * 0.3; if (cold) { c.n.position.x = sin(t * 40) * 0.01; c.fl(t, 0, 6.5); } look(W.camera, [0, 1.9, lerp(9.4, 9.1, t / d)], [0, 1.35, 6.5]); }),
  final: shotOf({ sky: 0x8fd0ff }, W => { driveThru(W); const P = youNG(); P.g.position.set(0, 0, 6.5); W.scene.add(P.g); const n = nugget({ s: 1.5, face: true }); P.rArm.userData.end.add(n); n.position.set(0, -0.15, 0.1); return { P }; }, (t, d, c, W) => {
    c.P.rArm.rotation.x = -1.3; c.P.brow(0.35); c.P.mouth.scale.set(1, 0.5, 1); c.P.mouth.rotation.z = 0.15; camFace(W, c.P, t, d, { ang: 0.15, r0: 4.4, r1: 2.4, drop: 0.55 }); }),
};
videos.nuggets = [
  { at: 0, build: ngShot.arrive }, { at: 2, build: ngShot.order }, { at: 4, build: ngShot.window('eight') }, { at: 6, build: ngShot.count('count') }, { at: 8, build: ngShot.count('close') }, { at: 9, build: ngShot.bag },
  { at: 11, build: dramaticPush(W => { driveThru(W); const P = youNG(); P.g.position.set(0, 0, 7.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 14, build: ngShot.loop('go') }, { at: 16, build: ngShot.window('more') }, { at: 18, build: ngShot.loop('laps') }, { at: 21, build: ngShot.window('wave') }, { at: 23, build: ngShot.pile }, { at: 26, build: ngShot.promo },
  { at: 29, build: ngShot.smell }, { at: 32, build: ngShot.pocket }, { at: 35, build: ngShot.gus(false) }, { at: 36, build: ngShot.gus(true) }, { at: 37, build: ngShot.final },
];

/* =========================== BOOT / LIGHTHOUSE (batch 7, start at the ending) =========================== */
function youBT(beard = 0) { const P = person({ shirt: 0x2e7a4a, pants: 0x3a3a5a, hair: beard > 0.5 ? 0xbbbbbb : 0x8a4a2a, skin: 0xf1c27d, shoe: 0x5a3a22, cap: 0xf28c28, brow: beard > 0.5 ? 0xbbbbbb : 0x6a3a1a });
  if (beard > 0) { const L = beard; const bd = box(0.52, L, 0.16, beard > 0.5 ? 0xcccccc : 0x8a4a2a, 0, 0.15 - L / 2, 0.3); P.head.add(bd); P.beard = bd; } return P; }
function bootObj(s = 1, c = 0x6b4a2a) { const g = new THREE.Group(); g.add(box(0.2, 0.45, 0.22, c, 0, 0.32, 0)); g.add(box(0.2, 0.16, 0.42, c, 0, 0.08, 0.1)); g.add(box(0.22, 0.04, 0.44, 0x222222, 0, 0.0, 0.1)); g.scale.setScalar(s); return g; }
function mabel() { const P = person({ shirt: 0xffd21f, pants: 0x3a3a5a, hair: 0xdddddd, skin: 0xe0ac69, shoe: 0x111111, bun: true, brow: 0xcccccc }); P.head.add(box(0.7, 0.08, 0.7, 0xffd21f, 0, 0.64, 0)); const t = nameTag('MABEL', 0.26, 0.17); t.position.set(0, 0.6, 0.22); P.torso.add(t);
  P.rLeg.userData.end.visible = false; const b = bootObj(1.1); b.position.set(0, -0.95, -0.05); P.rLeg.add(b); return P; }
function gull(tag = true) { const b = bird(0xffffff); b.children[2].material = mat(0xffd21f); const w = b.userData.wings; w.forEach(x => x.material = mat(0x9aa0a6)); b.scale.setScalar(1.2); if (tag) { const t = nameTag('DOREEN', 0.2, 0.13); t.position.set(0, 0.12, 0.18); b.add(t); } return b; }
function lighthouse() { const g = new THREE.Group(); for (let i = 0; i < 6; i++) g.add(cyl(1.3 - i * 0.1, 1.4 - i * 0.1, 1.2, i % 2 ? 0xd9342b : 0xffffff, 12, 0, 0.6 + i * 1.2, 0)); g.add(cyl(1.0, 1.0, 0.15, 0x333333, 12, 0, 7.3, 0)); const lamp = cyl(0.6, 0.6, 1.0, 0xfff3a0, 10, 0, 7.9, 0); lamp.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); g.add(lamp); const roof = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.8, 10), mat(0xd9342b)); roof.position.y = 8.8; g.add(roof); g.add(box(0.8, 1.4, 0.1, 0x5a3a22, 0, 0.7, 1.38)); const win = box(0.6, 0.6, 0.1, 0xfff3a0, 0, 5.0, 1.0); win.material = new THREE.MeshBasicMaterial({ color: 0xfff3a0 }); g.add(win); return g; }
function seaSet(W, o = {}) { W.scene.add(box(80, 0.1, 80, 0x2fa8d6, 0, -0.3, 0)); const isl = box(8, 0.6, 6, 0x9a9a8a, -4, -0.05, -6); W.scene.add(isl); const L = lighthouse(); L.position.set(-4, 0.25, -6.5); W.scene.add(L); const pier = new THREE.Group(); W.scene.add(pier); pier.add(box(2, 0.15, 8, 0xa0784a, 0, 0.2, 0)); for (const [x, z] of [[-0.9, -3], [0.9, -3], [-0.9, 1], [0.9, 1], [-0.9, 3.5], [0.9, 3.5]]) pier.add(box(0.15, 1, 0.15, 0x7a5a3a, x, -0.2, z)); if (o.sun !== false) W.scene.add(sunSprite(9, 12, -30)); return { L }; }
function fishPose(P, t) { P.rArm.rotation.x = -1.1; P.lArm.rotation.x = -1.1; P.lArm.rotation.z = 0.2; }
function rod(P) { const r = box(0.04, 0.04, 2.4, 0x5a3a22); r.position.set(0, -0.15, 1.1); r.rotation.x = -0.5; P.rArm.userData.end.add(r); return r; }
const btShot = {
  live: (rew) => shotOf({ sky: 0x8fd0ff }, W => { const { L } = seaSet(W); const P = youBT(1.2); P.g.position.set(-4, 4.3, -5.35); P.g.scale.setScalar(0.9); W.scene.add(P.g); const G = gull(false); P.head.add(G); G.position.set(0, -0.55, 0.42); G.scale.setScalar(0.5); return { P }; }, (t, d, c, W) => {
    const tt = rew ? -t * 2 : t; c.P.rArm.rotation.z = 2.4 + sin(tt * 6) * 0.3; c.P.mouth.scale.set(1, 0.4, 1); look(W.camera, [lerp(-2.5, -3.0, t / d), 5.4, lerp(1.0, 0.0, t / d)], [-4, 5.0, -5.6]); if (rew) return { rewind: true, tint: 'rgba(40,60,120,0.18)' }; }),
  fish: (mode) => shotOf({ sky: 0x8fd0ff }, W => { seaSet(W); const P = youBT(mode === 'cast' ? 0.25 : 0); P.g.position.set(0, 0.28, 2.6); P.g.rotation.y = PI; W.scene.add(P.g); rod(P); const B = bootObj(1.3); W.scene.add(B); const line = box(0.015, 1, 0.015, 0xffffff); W.scene.add(line); return { P, B, line }; }, (t, d, c, W) => {
    fishPose(c.P, t); const k = mode === 'catch' ? ease(clamp(t / (d * 0.6))) : 0; c.B.visible = mode === 'catch'; c.B.position.set(0, lerp(-0.6, 1.4, k), -0.1); c.B.rotation.z = sin(t * 4) * 0.3; c.line.position.set(0, (c.B.position.y + 2.4) / 2 + 0.3, -0.1); c.line.scale.y = 2.6 - c.B.position.y; c.line.visible = mode === 'catch';
    if (mode === 'catch') { c.P.rArm.rotation.x = -1.8; c.P.mouth.scale.set(1.8, 2.4, 1); } else c.P.mouth.scale.set(1.2, 0.8, 1);
    look(W.camera, [lerp(1.8, 1.5, t / d), 2.6, lerp(-1.6, -2.0, t / d)], [0, 1.6, 1.2]); }),
  boot: (lab) => shotOf({ sky: 0x8fd0ff }, W => { seaSet(W); const B = bootObj(3); B.position.set(0, 1.0, 0); W.scene.add(B); camLabel(W, lab, { bg: '#ffffff', fg: '#6b4a2a' }); const dr = droplets(W, 14, 0.4, 2.4, 0x9fd8ff, 2); return { B, dr }; }, (t, d, c, W) => { c.B.rotation.y = -0.9 + sin(t) * 0.2; c.dr(t, 0, 0); look(W.camera, [0.3, 2.3, lerp(3.6, 3.2, t / d)], [0, 1.65, 0]); }),
  years: (mode) => shotOf({ sky: 0x8fd0ff }, W => { seaSet(W); const P = youBT(0.1); P.g.position.set(0, 0.28, 2.6); P.g.rotation.y = PI * 0.75; W.scene.add(P.g); rod(P); const lab = mode === 'years' ? dynLabel(W, 'YEAR 1', { bg: '#ffffff', fg: '#111' }) : null; if (mode === 'long') camLabel(W, '4 FEET', { bg: '#ffffff', fg: '#111' }); return { P, lab }; }, (t, d, c, W) => {
    fishPose(c.P, t); const k = mode === 'years' ? clamp(t / (d * 0.9)) : 1; const L = lerp(0.1, 1.7, k); c.P.beard.scale.y = L / 0.1; c.P.beard.position.y = 0.15 - L / 2; if (k > 0.5) { c.P.beard.material = mat(0xcccccc); c.P.hairMesh.material = mat(0xbbbbbb); }
    if (c.lab) c.lab.userData.set('YEAR ' + (1 + Math.floor(10.99 * k))); c.P.mouth.scale.set(1, 0.4, 1); c.P.brow(0.2);
    look(W.camera, [lerp(3.1, 2.9, t / d), 2.6, lerp(-0.5, -0.2, t / d)], [0, 1.9, 2.6]); }),
  doreen: shotOf({ sky: 0x8fd0ff }, W => { seaSet(W); const P = youBT(1.7); P.g.position.set(0, 0.28, 2.6); P.g.rotation.y = PI * 0.75; W.scene.add(P.g); const G = gull(); W.scene.add(G); return { P, G }; }, (t, d, c, W) => {
    const k = ease(clamp(t / (d * 0.6))); const h = headPos(c.P); c.G.position.set(lerp(h.x + 2, h.x + 0.3, k), lerp(h.y + 2, h.y - 0.95, k), lerp(h.z - 1, h.z - 0.3, k)); c.G.rotation.y = 2.36; c.G.userData.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (k < 1 ? Math.abs(sin(t * 20)) : 0)); c.P.mouth.scale.set(1, 0.4, 1);
    look(W.camera, [h.x + 1.9, h.y + 0.1, h.z - 1.9], [h.x, h.y - 0.6, h.z]); }),
  mabel: (mode) => shotOf({ sky: 0xffb07a }, W => { seaSet(W, { sun: false }); const M = mabel(); M.g.position.set(-4, 0.25, -4.6); W.scene.add(M.g); const P = youBT(1.7); P.g.position.set(-2.6, 0.25, -4.3); P.g.rotation.y = -1.2; W.scene.add(P.g); const G = gull(false); P.head.add(G); G.position.set(0, -0.55, 0.42); G.scale.setScalar(0.5); M.g.rotation.y = 0.6; if (mode === 'reveal') { P.g.visible = false; camLabel(W, 'RIGHT BOOT', { bg: '#ffffff', fg: '#6b4a2a' }); } return { M, P }; }, (t, d, c, W) => {
    const M = c.M; if (mode === 'stay') { M.rArm.rotation.z = 1.4; M.mouth.scale.set(1.8, 1.4, 1); look(W.camera, [-2.9, 2.4, -0.4], [-3.3, 1.6, -4.4]); }
    else if (mode === 'never') { M.mouth.scale.set(1, 0.6, 1); look(W.camera, [-2.7, 2.4, -0.6], [-3.2, 1.5, -4.4]); c.P.head.rotation.y = 0.3; c.P.brow(0.4); }
    else { M.mouth.scale.set(1.8, 1.0, 1); M.mouth.rotation.z = -0.1; M.brow(-0.2); look(W.camera, [lerp(-3.0, -3.2, t / d), lerp(1.5, 1.2, t / d), -2.6], [-3.9, 0.7, -4.6]); return { tint: 'rgba(0,0,0,0.08)' }; } }),
  final: shotOf({ sky: 0x8fd0ff }, W => { seaSet(W); const P = youBT(1.7); P.g.position.set(0, 0.28, 2.0); W.scene.add(P.g); const G = gull(false); P.head.add(G); G.position.set(0, -0.55, 0.42); G.scale.setScalar(0.5); const B = bootObj(1); P.rArm.userData.end.add(B); B.position.set(0, -0.3, 0.1); return { P }; }, (t, d, c, W) => {
    c.P.brow(0.35); c.P.mouth.scale.set(1, 0.4, 1); camFace(W, c.P, t, d, { ang: 0.15, r0: 4.6, r1: 2.7, drop: 0.7 }); }),
};
videos.boot = [
  { at: 0, build: btShot.live(false) }, { at: 2, build: btShot.live(true) }, { at: 3, build: btShot.fish('sit') }, { at: 4, build: btShot.fish('catch') }, { at: 6, build: btShot.boot('SIZE 11') }, { at: 7, build: btShot.boot('LEFT BOOT') },
  { at: 8, build: dramaticPush(W => { seaSet(W); const P = youBT(); P.g.position.set(0, 0.28, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 11, build: btShot.fish('cast') }, { at: 13, build: btShot.years('years') }, { at: 16, build: btShot.years('long') }, { at: 18, build: btShot.doreen }, { at: 20, build: btShot.mabel('stay') }, { at: 23, build: btShot.mabel('never') },
  { at: 25, build: btShot.mabel('reveal') }, { at: 29, build: btShot.live(false) }, { at: 32, build: btShot.final },
];

/* =========================== CACTUS REGINALD (batch 7, time skips) =========================== */
function youCT(sp = 0) { const P = person({ shirt: 0xff9ab8, pants: 0x5a6a8a, hair: 0x111111, skin: 0x8d5524, shoe: 0xffffff, brow: 0x111111, longHair: true }); if (sp) needles(P, sp); return P; }
function needles(P, n) { const r = rng(17); const parts = [[P.torso, 0.36, 0.42, 0.22, 0.42], [P.head, 0.3, 0.3, 0.3, 0.3], [P.lArm, 0.1, -0.35, 0.11, 0.35], [P.rArm, 0.1, -0.35, 0.11, 0.35], [P.lLeg, 0.13, -0.4, 0.15, 0.4], [P.rLeg, 0.13, -0.4, 0.15, 0.4]];
  for (let i = 0; i < n; i++) { const [par, hw, cy, hd, hh] = parts[i % parts.length]; const side = Math.floor(r() * 4); const sp = box(0.015, 0.015, 0.14, 0xe8f0c0); let x = (r() - 0.5) * 2 * hw, y = cy + (r() - 0.5) * 2 * hh, z = hd; if (side === 1) z = -hd; if (side === 2) { x = hw; z = (r() - 0.5) * 2 * hd; sp.rotation.y = PI / 2; } if (side === 3) { x = -hw; z = (r() - 0.5) * 2 * hd; sp.rotation.y = PI / 2; } sp.position.set(x, y, z); par.add(sp); } }
function reginald(s = 1, o = {}) { const g = new THREE.Group(); g.add(cyl(0.22, 0.17, 0.3, 0xc0603a, 8, 0, 0.15, 0)); const C = 0x3f9e3f; g.add(box(0.26, 0.6, 0.26, C, 0, 0.6, 0)); const a1 = box(0.12, 0.3, 0.12, C, 0.2, 0.75, 0); g.add(a1); g.add(box(0.14, 0.1, 0.12, C, 0.15, 0.62, 0)); g.add(box(0.12, 0.24, 0.12, C, -0.2, 0.62, 0)); g.add(box(0.14, 0.1, 0.12, C, -0.15, 0.53, 0));
  for (let i = 0; i < 14; i++) g.add(box(0.01, 0.01, 0.07, 0xe8f0c0, ((i % 3) - 1) * 0.1, 0.4 + (i % 5) * 0.1, 0.15));
  googly(g, -0.06, 0.75, 0.135, 0.045); googly(g, 0.06, 0.75, 0.135, 0.045); g.add(box(0.08, 0.015, 0.01, 0x1a4a1a, 0, 0.64, 0.135));
  if (o.tag) { const t = nameTag('REGINALD', 0.2, 0.13); t.position.set(0, 0.2, 0.225); g.add(t); } if (o.flower) g.add(blob(0.07, 0xff6f91, 0, 0.94, 0)); g.scale.setScalar(s); return g; }
function balloonB(c = 0xff3b6b) { const g = new THREE.Group(); const b = blob(0.35, c, 0, 0, 0, 1); b.scale.y = 1.2; g.add(b); g.add(box(0.015, 1.2, 0.015, 0xffffff, 0, -0.95, 0)); return g; }
function homeCT(W) { room(W.scene, 0xf2e2c2, 0x9a6a4a); W.scene.add(box(1.4, 0.9, 0.8, 0x7a4f2a, 0.0, 0.45, -1.6)); }
const ctLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#3f9e3f' });
const ctShot = {
  adopt: shotOf({}, W => { homeCT(W); const P = youCT(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const R = reginald(1.0); P.rArm.userData.end.add(R); R.position.set(-0.2, -0.1, 0.25); return { P }; }, (t, d, c, W) => { c.P.rArm.rotation.x = -1.2; c.P.rArm.rotation.z = 0.5; c.P.lArm.rotation.x = -1.2; c.P.lArm.rotation.z = -0.4; c.P.mouth.scale.set(1.8, 1.6, 1); look(W.camera, [lerp(0.4, 0.3, t / d), 2.2, lerp(4.4, 3.8, t / d)], [0, 1.6, 0.6]); }),
  reg: (mode) => shotOf({}, W => { homeCT(W); const R = reginald(2.2, { tag: true }); R.position.set(0, 0.9, -1.6); W.scene.add(R); if (mode === 'nohug') ctLab(W, 'NO HUGS'); if (mode === 'month') camLabel(W, 'WATER: 1x / MONTH', { bg: '#ffffff', fg: '#3b6fd6', size: 0.12 }); return { R }; }, (t, d, c, W) => { c.R.rotation.y = sin(t) * 0.2; look(W.camera, [0.2, 2.5, lerp(1.4, 1.1, t / d)], [0, 2.1, -1.6]); }),
  gas: shotOf({ sky: 0x8fd0ff }, W => { W.scene.add(box(60, 0.2, 60, 0x555a60, 0, -0.1, 0)); const roof = box(7, 0.3, 4, 0xd9342b, 0, 3.5, -1); W.scene.add(roof); for (const x of [-2.5, 2.5]) W.scene.add(box(0.3, 3.5, 0.3, 0xdddddd, x, 1.75, -1)); for (const x of [-1, 1]) { W.scene.add(box(0.6, 1.4, 0.4, 0xffffff, x, 0.7, -1)); W.scene.add(box(0.5, 0.3, 0.02, 0x111111, x, 1.1, -0.79)); }
    W.scene.add(plane(2, 0.4, chunkyText('GAS & STUFF', 800, 160, '#d9342b', '#ffffff', 120), 0, 3.5, 1.02, false)); W.scene.add(box(1.6, 1.0, 0.6, 0xc8a06a, 0, 0.5, 1.2)); const R = reginald(1.1); R.position.set(0, 1.0, 1.2); W.scene.add(R); const ps = priceSprite('$3.99', 0.22); ps.position.set(0.45, 1.9, 1.3); W.scene.add(ps); W.scene.add(sunSprite()); return {}; }, (t, d, c, W) => { look(W.camera, [lerp(0.6, 0.4, t / d), 2.0, lerp(4.4, 3.9, t / d)], [0, 1.45, 1.2]); }),
  hug: shotOf({}, W => { homeCT(W); const R = reginald(1.6); R.position.set(0, 0.9, -1.6); W.scene.add(R); const P = youCT(); P.g.position.set(0, 0, -0.9); P.g.rotation.y = PI; W.scene.add(P.g); const hs = floatHearts(W, 4, 0, 2.6, -1.4); return { P, hs }; }, (t, d, c, W) => { c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.4; c.P.lArm.rotation.z = 0.5; c.P.rArm.rotation.z = -0.5; c.hs(t); c.P.g.position.z = -0.9 + sin(t * 3) * 0.04; look(W.camera, [lerp(2.6, 2.4, t / d), 2.4, lerp(-0.4, -0.7, t / d)], [0, 1.6, -1.3]); }),
  ow: shotOf({}, W => { homeCT(W); const P = youCT(6); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); ctLab(W, 'DAY 1'); const w = worldWord(W, 'OW!'); return { P, w }; }, (t, d, c, W) => { c.P.mouth.scale.set(2, 3.5, 1); c.P.eyes.forEach(e => e.scale.y = 0.3); c.P.brow(0.4); const h = headPos(c.P); c.w.position.set(h.x + 0.5, h.y + 0.5, h.z); pulse(c.w, t, 0.5, 0.8); camFace(W, c.P, t, d, { ang: 0.2, r0: 3.6, r1: 3.2, drop: 0.3 }); }),
  needly: (mode) => shotOf({}, W => { homeCT(W); const P = youCT(mode === 'day7' ? 60 : 110); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); if (mode === 'day7') { ctLab(W, 'DAY 7'); } else { ctLab(W, '40% NEEDLES'); } return { P }; }, (t, d, c, W) => { c.P.mouth.scale.set(1.2, 0.6, 1); c.P.brow(0.3); c.P.lArm.rotation.z = -0.3; c.P.rArm.rotation.z = 0.3; look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(4.6, 4.0, t / d)], [0, 1.6, 0.6]); }),
  balloons: shotOf({ sky: 0x8fd0ff }, W => { outside(W.scene); const P = youCT(110); P.g.position.set(-1.5, 0, 0.5); P.g.rotation.y = 1.2; W.scene.add(P.g); const bs = []; for (let i = 0; i < 6; i++) { const b = balloonB([0xff3b6b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xb05be0, 0xf28c28][i]); W.scene.add(b); bs.push(b); } ctLab(W, 'DAY 15'); return { P, bs }; }, (t, d, c, W) => {
    c.P.g.position.x = lerp(-1.5, -0.7, t / d); walkCycle(c.P, t, 6, 0.4); c.P.mouth.scale.set(1.6, 1.4, 1); c.bs.forEach((b, i) => { const k = clamp(t / d); b.position.set(0.4 + (i % 3) * 0.35 + k * 0.8, 2.4 + (i >> 1) * 0.3 + sin(t * 5 + i) * 0.1 + k * 1.0, -0.5 + (i % 2) * 0.6); b.rotation.z = sin(t * 8 + i) * 0.2; });
    look(W.camera, [0.0, 2.4, 6.6], [0.0, 1.7, 0]); }),
  sit: shotOf({}, W => { homeCT(W); const ch = new THREE.Group(); ch.position.set(0, 0, 0.3); W.scene.add(ch); ch.add(box(0.8, 0.1, 0.8, 0x7a4f2a, 0, 0.6, 0)); ch.add(box(0.8, 0.9, 0.1, 0x7a4f2a, 0, 1.05, -0.35)); for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) ch.add(box(0.08, 0.6, 0.08, 0x7a4f2a, x, 0.3, z)); const P = youCT(110); W.scene.add(P.g); ctLab(W, 'DAY 30'); return { P }; }, (t, d, c, W) => {
    const P = c.P; sitPose(P); P.g.position.set(0, 0.3 + Math.abs(sin(t * 2)) * 0.2, 0.45); P.mouth.scale.set(1.4, 2, 1); P.brow(0.4); P.lArm.rotation.x = P.rArm.rotation.x = -0.3; P.lArm.rotation.z = -0.8; P.rArm.rotation.z = 0.8; look(W.camera, [lerp(1.2, 0.9, t / d), 2.6, lerp(5.4, 4.8, t / d)], [0, 1.9, 0.3]); }),
  desert: shotOf({ sky: 0xffc07a }, W => { W.scene.add(box(80, 0.2, 80, 0xe8c888, 0, -0.1, 0)); W.scene.add(sunSprite(4, 10, -25, 10)); for (const [x, z] of [[-3, -3], [3.5, -4], [-5, -8], [6, -9], [1.5, -7]]) { const c2 = reginald(3.5); c2.children[0].visible = false; c2.position.set(x, -0.5, z); W.scene.add(c2); } const P = youCT(110); P.g.position.set(0, 0, 0.5); W.scene.add(P.g); P.shirtCol = 1; P.recolor(0x3f9e3f); camLabel(W, 'HIRED: CACTUS', { bg: '#ffffff', fg: '#3f9e3f', size: 0.14 }); return { P }; }, (t, d, c, W) => {
    const P = c.P; P.lArm.rotation.z = -1.57; P.rArm.rotation.z = 1.57; P.lArm.children[0].rotation.z = 0; P.noBlink = true; look(W.camera, [lerp(0.6, 0.3, t / d), 2.2, lerp(5.6, 5.0, t / d)], [0, 1.6, 0.5]); }),
  gf: (mode) => shotOf({}, W => { homeCT(W); const R = reginald(2.2, { tag: true, flower: true }); R.position.set(-0.45, 0.9, -1.6); W.scene.add(R); const B = balloonB(0xff3b6b); B.scale.setScalar(0.9); W.scene.add(B); googly(B, -0.1, 0.1, 0.33, 0.06); googly(B, 0.1, 0.1, 0.33, 0.06); const hs = floatHearts(W, 5, -0.1, 3.4, -1.4); if (mode === 'day50') ctLab(W, 'DAY 50'); return { B, hs }; }, (t, d, c, W) => { c.B.position.set(0.55, 2.55 + sin(t * 2) * 0.05, -1.6); c.B.rotation.z = sin(t * 2) * 0.1; c.hs(t); look(W.camera, [0.1, 2.6, lerp(2.4, 2.1, t / d)], [0.05, 2.25, -1.6]); }),
  final: shotOf({}, W => { homeCT(W); const P = youCT(110); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); return { P }; }, (t, d, c, W) => { c.P.brow(0.35); c.P.mouth.scale.set(1, 0.5, 1); c.P.mouth.rotation.z = 0.15; camFace(W, c.P, t, d, { ang: 0.15, r0: 4.4, r1: 2.4, drop: 0.5 }); }),
};
videos.cactus = [
  { at: 0, build: ctShot.adopt }, { at: 2, build: ctShot.reg('name') }, { at: 4, build: ctShot.gas }, { at: 6, build: ctShot.reg('month') },
  { at: 9, build: dramaticPush(W => { homeCT(W); const P = youCT(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 12, build: ctShot.hug }, { at: 15, build: ctShot.reg('nohug') }, { at: 17, build: ctShot.ow }, { at: 19, build: ctShot.needly('day7') }, { at: 20, build: ctShot.needly('forty') }, { at: 22, build: ctShot.balloons }, { at: 25, build: ctShot.sit },
  { at: 28, build: ctShot.desert }, { at: 32, build: ctShot.gf('day50') }, { at: 35, build: ctShot.gf('balloon') }, { at: 37, build: ctShot.final },
];

/* =========================== BOOKSHELF / NOODLE (batch 7, normal people vs you) =========================== */
function youBS() { const P = person({ shirt: 0xd9342b, pants: 0x3b6fd6, hair: 0xf2f2f2, skin: 0xf0c8a0, shoe: 0x222222, brow: 0xcccccc }); P.head.add(box(0.66, 0.1, 0.1, 0xffd21f, 0, 0.5, 0.0)); return P; }
function shelfObj(books = true) { const g = new THREE.Group(); const C = 0xc8945a; g.add(box(1.4, 0.08, 0.5, C, 0, 0.04, 0)); for (let i = 1; i <= 4; i++) g.add(box(1.4, 0.06, 0.5, C, 0, i * 0.5, 0)); for (const x of [-0.7, 0.7]) g.add(box(0.06, 2.06, 0.5, C, x, 1.03, 0)); g.add(box(1.4, 2.06, 0.04, C, 0, 1.03, -0.23));
  if (books) { const r = rng(9); for (let s = 0; s < 4; s++) for (let i = 0; i < 9; i++) if (r() < 0.8) g.add(box(0.1, 0.32 + r() * 0.08, 0.34, [0xd9342b, 0x3b6fd6, 0x2e7a4a, 0xffd21f, 0x8e6bbf][Math.floor(r() * 5)], -0.6 + i * 0.14, s * 0.5 + 0.24, 0.02)); } return g; }
function boards(W, x, z) { const r = rng(4); for (let i = 0; i < 7; i++) { const b = box(1.4, 0.06, 0.4, 0xc8945a, x + (r() - 0.5) * 0.6, 0.03 + i * 0.07, z + (r() - 0.5) * 0.5); b.rotation.y = (r() - 0.5) * 0.8; W.scene.add(b); } }
function flatBox(label = '2 HOURS') { const g = new THREE.Group(); g.add(box(1.6, 0.9, 0.5, 0xc8a06a, 0, 0.45, 0)); g.add(plane(1.2, 0.35, chunkyText(label, 700, 200, '#c8a06a', '#111', 140), 0, 0.5, 0.26, false)); return g; }
function doghouse(big = true) { const g = new THREE.Group(); const C = 0xc8945a; g.add(box(3, 2, 2.4, C, 0, 1, 0)); g.add(box(3, 2, 2.4, 0xb8844a, 0, 3, 0)); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.4, 1.4, 4), mat(0xd9342b)); rf.position.y = 4.7; rf.rotation.y = PI / 4; rf.scale.set(1, 1, 0.8); g.add(rf); g.add(box(0.9, 1.1, 0.06, 0x3a2414, 0, 0.55, 1.21));
  const bal = new THREE.Group(); bal.position.set(0, 2.0, 1.6); g.add(bal); bal.add(box(2.6, 0.1, 0.8, C, 0, 0, 0)); bal.add(box(2.6, 0.5, 0.05, 0xffffff, 0, 0.25, 0.4)); for (let x = -1.2; x <= 1.2; x += 0.3) bal.add(box(0.05, 0.5, 0.05, 0xffffff, x, 0.25, 0.4));
  g.add(plane(1.2, 0.3, chunkyText('NOODLE', 600, 150, '#c8945a', '#111', 130), 0, 1.6, 1.22, false)); const dish = new THREE.Group(); dish.position.set(0.9, 4.2, 1.2); dish.scale.setScalar(2.2); g.add(dish); const dm = cyl(0.45, 0.12, 0.18, 0xdddddd, 12); dm.rotation.x = 1.0; dm.position.y = 0.1; dish.add(dm); dish.add(box(0.05, 0.5, 0.05, 0x888888, 0, -0.2, 0)); g.userData.bal = bal; return g; }
function noodle() { const g = dog(0x8a4a1a); g.scale.set(0.8, 0.7, 1.4); const t = nameTag('NOODLE', 0.22, 0.14); t.position.set(0, 0.6, 0.55); t.scale.set(1.25, 1.4, 0.7); g.add(t); return g; }
function workshop(W) { room(W.scene, 0xdfe8f0, 0x9a6a4a); }
const bsShot = {
  normal: (mode) => shotOf({}, W => { workshop(W); const N = normalGuy(); N.g.position.set(-0.6, 0, 0.4); N.g.rotation.y = 0.4; W.scene.add(N.g); const S2 = shelfObj(mode !== 'read'); S2.position.set(0.8, 0, -0.5); S2.visible = mode !== 'read'; W.scene.add(S2); normalTag(W); let bk = null; if (mode === 'read') { bk = box(0.4, 0.5, 0.03, 0xffffff); N.rArm.userData.end.add(bk); bk.position.set(0.1, -0.15, 0.15); boards(W, 0.8, -0.2); }
    if (mode === 'screws') camLabel(W, '40 SCREWS', { bg: '#9aa0a6', fg: '#fff', y: 0.45 }); return { N }; }, (t, d, c, W) => { if (c.N.rArm.userData.end.children.length > 2) { c.N.rArm.rotation.x = -1.3; c.N.head.rotation.x = 0.3; } c.N.mouth.scale.set(1.2, 0.8, 1); look(W.camera, [lerp(-0.3, -0.4, t / d), 2.2, lerp(5.0, 4.5, t / d)], [-0.35, 1.5, 0]); }),
  toss: shotOf({}, W => { workshop(W); const P = youBS(); P.g.position.set(0, 0, 0.4); W.scene.add(P.g); const bk = box(0.4, 0.5, 0.03, 0xffffff); W.scene.add(bk); boards(W, 1.2, -0.6); youTag(W); return { P, bk }; }, (t, d, c, W) => { const k = clamp(t / (d * 0.7)); c.P.rArm.rotation.x = -2.8 * (1 - k) - 0.2; c.bk.position.set(0.4 + k * 0.5, 2.6 + sin(k * PI) * 1.2 - k * 2.5, 0.4 - k * 2.5); c.bk.rotation.set(t * 8, t * 5, 0); c.P.mouth.scale.set(1.8, 1.2, 1); c.P.brow(-0.3); look(W.camera, [lerp(0.4, 0.3, t / d), 2.2, lerp(4.8, 4.2, t / d)], [0.1, 1.6, 0]); }),
  build: (mode) => shotOf({ sky: 0xdfe8f0 }, W => { workshop(W); const P = youBS(); P.g.position.set(-0.5, 0, 0.5); P.g.rotation.y = 0.5; W.scene.add(P.g); boards(W, 0.7, 0.0); const hm = new THREE.Group(); hm.add(box(0.04, 0.35, 0.04, 0x7a4f2a, 0, 0, 0)); hm.add(box(0.18, 0.07, 0.07, 0x555555, 0, 0.18, 0)); P.rArm.userData.end.add(hm); hm.position.set(0, -0.1, 0.1); hm.rotation.x = PI / 2;
    let bb = null; if (mode === 'never') { bb = bubble('?'); bb.scale.set(0.8, 0.8, 1); W.scene.add(bb); } const lab = mode === 'days' ? dynLabel(W, 'DAY 1', { bg: '#ffffff', fg: '#111' }) : null; return { P, bb, lab }; }, (t, d, c, W) => {
    c.P.rArm.rotation.x = -1.6 + Math.abs(sin(t * 8)) * 0.9; c.P.brow(0.3); c.P.mouth.scale.set(1.2, 0.8, 1); const h = headPos(c.P); if (c.bb) c.bb.position.set(h.x + 0.4, h.y + 0.8, h.z); if (c.lab) c.lab.userData.set('DAY ' + (1 + Math.floor(3.99 * clamp(t / (d * 0.9)))));
    look(W.camera, [lerp(0.6, 0.4, t / d), 2.3, lerp(4.6, 4.0, t / d)], [0.1, 1.6, 0.2]); }),
  box: shotOf({}, W => { workshop(W); const B = flatBox('2 HOURS'); B.position.set(0, 0, 0); B.rotation.y = 0.2; W.scene.add(B); return {}; }, (t, d, c, W) => { look(W.camera, [0.3, 1.6, lerp(3.2, 2.8, t / d)], [0, 0.35, 0]); }),
  screws: (mode) => shotOf({}, W => { workshop(W); const P = youBS(); P.g.position.set(0, 0, 0.6); W.scene.add(P.g); const r = rng(3); const sc = []; if (mode === 'pile') for (let i = 0; i < 120; i++) { const s = box(0.03, 0.12, 0.03, 0xbbbbbb, (r() - 0.5) * 1.4, r() * 0.3, 1.3 + (r() - 0.5) * 0.8); s.rotation.set(r() * 3, r() * 3, r() * 3); W.scene.add(s); }
    if (mode === 'pile') camLabel(W, '900 SCREWS', { bg: '#ffd21f', fg: '#111' }); let st = null; if (mode === 'stapler') { st = new THREE.Group(); st.add(box(0.12, 0.08, 0.4, 0x222222, 0, 0, 0)); st.add(box(0.12, 0.06, 0.38, 0xd9342b, 0, 0.07, -0.01)); P.rArm.userData.end.add(st); st.position.set(0, -0.12, 0.15); } return { P, st }; }, (t, d, c, W) => {
    if (c.st) { c.P.rArm.rotation.x = -1.3 + Math.abs(sin(t * 10)) * 0.2; c.P.mouth.scale.set(1.6, 1.0, 1); c.P.brow(-0.3); } else { c.P.lArm.rotation.z = -0.6; c.P.rArm.rotation.z = 0.6; c.P.mouth.scale.set(1.6, 2, 1); }
    look(W.camera, [lerp(0.4, 0.3, t / d), 2.3, lerp(5.0, 4.4, t / d)], [0, 1.5, 0.6]); }),
  doghouse: (mode) => shotOf({ sky: 0x8fd0ff }, W => { outside(W.scene); const D = doghouse(); D.position.set(0, 0, -1.5); W.scene.add(D); const P = youBS(); P.g.position.set(-2.4, 0, 1.2); P.g.rotation.y = 0.5; W.scene.add(P.g); if (mode === 'two') camLabel(W, '2 STORIES', { bg: '#ffffff', fg: '#111' }); if (mode === 'balcony') camLabel(W, 'BALCONY', { bg: '#ffffff', fg: '#111' });
    const N = (mode === 'noodle' || mode === 'tub' || mode === 'dish') ? noodle() : null; if (N) W.scene.add(N); let tub = null; if (mode === 'tub' || mode === 'dish') { tub = new THREE.Group(); D.userData.bal.add(tub); tub.add(cyl(0.6, 0.6, 0.5, 0xffffff, 12, 0, 0.3, 0)); const w2 = cyl(0.55, 0.55, 0.05, 0x4fc3f7, 12, 0, 0.53, 0); tub.add(w2); var bub = bubbles(W, 16, 0.4, 0, -0.1); }
    return { D, P, N, tub }; }, (t, d, c, W) => {
    c.P.mouth.scale.set(1.6, 1.4, 1);
    if (mode === 'noodle') { const k = clamp(t / d); c.N.position.set(lerp(-1.5, 0, k), 0, lerp(2.5, 0.2, k)); c.N.rotation.y = 2.6 + k * 0.5; c.N.userData.tail.rotation.y = sin(t * 15) * 0.6; look(W.camera, [lerp(0.6, 0.2, t / d), 2.2, 6.0], [-0.6, 1.2, 0.5]); }
    else if (mode === 'tub' || mode === 'dish') { c.N.position.set(0, 2.2, 0.15); c.N.rotation.y = 0.2; c.N.scale.set(0.6, 0.55, 1.1); c.N.userData.head.rotation.x = -0.2; if (mode === 'tub') look(W.camera, [0.6, 3.6, lerp(4.0, 3.6, t / d)], [0, 2.45, 0]); else look(W.camera, [2.4, 4.0, 5.4], [0.8, 3.4, -0.6]); }
    else look(W.camera, [lerp(1.4, 1.0, t / d), 3.2, lerp(9.0, 8.2, t / d)], [-0.3, 2.4, -1.0]); }),
  bed: shotOf({ sky: 0x2a3a6a, hemi: 1.6 }, W => { room(W.scene, 0x5a6a9a, 0x7a5a4a); const bd = new THREE.Group(); bd.position.set(0, 0, -0.6); W.scene.add(bd); bd.add(box(1.6, 0.5, 2.6, 0x7a4f2a, 0, 0.25, 0)); bd.add(box(1.5, 0.2, 2.4, 0xffffff, 0, 0.6, 0)); bd.add(box(1.5, 0.18, 1.6, 0x3b6fd6, 0, 0.72, 0.4)); bd.add(box(0.7, 0.12, 0.4, 0xffffff, 0, 0.72, -1.0)); const N = normalGuy(); N.g.rotation.x = -PI / 2; N.g.position.set(0, 0.85, 1.25); bd.add(N.g); N.eyes.forEach(e => e.scale.y = 0.15); normalTag(W); return {}; }, (t, d, c, W) => { look(W.camera, [lerp(1.0, 0.8, t / d), 2.6, lerp(1.6, 1.3, t / d)], [0, 0.6, -1.2]); }),
  sleepBox: (fin) => shotOf({ sky: 0x2a3a6a, hemi: 1.6 }, W => { outside(W.scene, 0x3a8a3a, false); const D = doghouse(); D.position.set(0, 0, -3.5); W.scene.add(D); const B = flatBox('2 HOURS'); B.position.set(0, 0, 0.6); W.scene.add(B); const P = youBS(); P.g.position.set(0, -0.75, 0.6); W.scene.add(P.g); P.eyes.forEach(e => e.scale.y = fin ? 1 : 0.2); if (!fin) youTag(W); return { P }; }, (t, d, c, W) => {
    c.P.brow(0.35); c.P.mouth.scale.set(1, 0.5, 1); if (fin) { const h = headPos(c.P); look(W.camera, [h.x + 0.2, h.y + 0.3, h.z + lerp(3.6, 1.9, ease(t / d))], [h.x, h.y - 0.3, h.z]); } else look(W.camera, [lerp(1.0, 0.8, t / d), 2.6, lerp(5.0, 4.4, t / d)], [0, 1.4, 0]); }),
};
videos.bookshelf = [
  { at: 0, build: bsShot.normal('done') }, { at: 2, build: bsShot.normal('read') }, { at: 4, build: bsShot.toss },
  { at: 5, build: dramaticPush(W => { workshop(W); const P = youBS(); P.g.position.set(0, 0, 1.4); P.g.rotation.y = 0.3; W.scene.add(P.g); return P; }) },
  { at: 8, build: bsShot.build('go') }, { at: 10, build: bsShot.build('never') }, { at: 12, build: bsShot.box }, { at: 14, build: bsShot.build('days') }, { at: 16, build: bsShot.normal('screws') }, { at: 18, build: bsShot.screws('pile') }, { at: 20, build: bsShot.screws('stapler') },
  { at: 22, build: bsShot.normal('done') }, { at: 24, build: bsShot.doghouse('reveal') }, { at: 26, build: bsShot.doghouse('two') }, { at: 27, build: bsShot.doghouse('balcony') }, { at: 28, build: bsShot.doghouse('noodle') }, { at: 30, build: bsShot.doghouse('tub') }, { at: 32, build: bsShot.doghouse('dish') },
  { at: 33, build: bsShot.bed }, { at: 35, build: bsShot.sleepBox(false) }, { at: 37, build: bsShot.sleepBox(true) },
];

/* =========================== BATCH 8 KIT (declarative shots) =========================== */
function pose8(P, pose, t) {
  if (!pose) return;
  for (const p of pose.split(' ')) switch (p) {
    case 'shock': P.mouth.scale.set(1.8, 3, 1); P.brow(-0.3); P.lArm.rotation.z = -0.5; P.rArm.rotation.z = 0.5; break;
    case 'gasp': P.mouth.scale.set(1.6, 2.6, 1); P.brow(-0.3); break;
    case 'happy': P.mouth.scale.set(2, 1.4, 1); P.brow(-0.15); break;
    case 'talk': talkMouth(P, t); break;
    case 'sad': P.mouth.scale.set(1.2, 0.6, 1); P.brow(0.35); P.head.rotation.x = 0.15; break;
    case 'smug': P.mouth.scale.set(1.3, 0.8, 1); P.mouth.rotation.z = 0.15; P.brow(-0.1); break;
    case 'angry': P.mouth.scale.set(1.6, 0.8, 1); P.brow(-0.45); break;
    case 'fist': P.rArm.rotation.x = -2.9; P.rArm.rotation.z = -0.1 + sin(t * 8) * 0.1; break;
    case 'point': P.rArm.rotation.x = -1.5; break;
    case 'armsup': P.lArm.rotation.z = -2.6 + sin(t * 8) * 0.2; P.rArm.rotation.z = 2.6 - sin(t * 8) * 0.2; break;
    case 'walk': walkCycle(P, t, 9, 0.6); P.g.position.y += P.g.userData.y0 || 0; break;
    case 'run': runCycle(P, t); P.g.position.y += P.g.userData.y0 || 0; break;
    case 'sit': P.sit(); P.lArm.rotation.x = P.rArm.rotation.x = -0.6; break;
    case 'wave': P.rArm.rotation.z = 2.6 + sin(t * 10) * 0.3; break;
    case 'dance': danceP(P, t); P.g.position.y += P.g.userData.y0 || 0; break;
    case 'bounce': P.g.position.y += Math.abs(sin(t * 6)) * 0.08; break;
    case 'hold': P.lArm.rotation.x = P.rArm.rotation.x = -1.2; P.lArm.rotation.z = 0.25; P.rArm.rotation.z = -0.25; break;
    case 'sleep': P.eyes.forEach(e => e.scale.y = 0.15); P.noBlink = true; break;
    case 'crow': P.head.rotation.x = -0.45; P.mouth.scale.set(1.6, 3.2 + sin(t * 20), 1); P.lArm.rotation.z = -1.2 + sin(t * 14) * 0.4; P.rArm.rotation.z = 1.2 - sin(t * 14) * 0.4; break;
    case 'shake': P.g.rotation.z = sin(t * 30) * 0.05; break;
    case 'flat': P.lArm.rotation.z = -0.1; P.rArm.rotation.z = 0.1; break;
  }
}
const _w8 = new THREE.Vector3();
function cam8(W, c, cam, t, d, o) {
  if (typeof cam === 'function') return cam(t, d, c, W);
  if (Array.isArray(cam)) { const [p, q, dz = 0.5] = cam; const k = ease(t / d); return look(W.camera, [p[0], p[1], p[2] - dz * k], q); }
  const P = c.P; const s = P.g.scale.y; const ry = P.g.rotation.y + (o.ang ?? 0.15);
  if (cam === 'face') return camFace(W, P, t, d, { ang: o.ang ?? 0.2, r0: o.r0 ?? 3.0, r1: o.r1 ?? 2.4, drop: 0.35, facing: o.facing });
  W.scene.updateMatrixWorld(true); P.g.getWorldPosition(_w8);
  const [r0, r1, hy, ty] = cam === 'wide' ? [8, 7.2, 3.0, 1.4] : [4.8, 4.2, 2.2, 1.35];
  const r = lerp(o.r0 ?? r0, o.r1 ?? r1, ease(t / d)) * s;
  look(W.camera, [_w8.x + sin(ry) * r + (o.dx || 0), _w8.y - (P.g.userData.y0 && P.g.parent === W.scene ? 0 : 0) + hy * s + (o.dy || 0), _w8.z + Math.cos(ry) * r], [_w8.x + (o.dx || 0), _w8.y + ty * s + (o.ty || 0), _w8.z]);
}
// o: { w, set(W)->ctx, you: ()=>P, at:[x,z,ry,y], props(W,c)->ctx, pose, label, lbg, lfg, word, wfg, wordAt(c)->[x,y,z], upd(t,d,c,W), cam:'body'|'face'|'wide'|[[p],[q],dz]|fn, ang, r0, r1, dx, dy, ty }
function SH(o) {
  return shotOf(o.w || {}, W => {
    const c = {};
    if (o.set) Object.assign(c, o.set(W) || {});
    if (o.you) { const P = o.you(); const [x = 0, z = 0.5, ry = 0, y = 0] = o.at || []; P.g.position.set(x, y, z); P.g.rotation.y = ry; (c.par || W.scene).add(P.g); P.g.userData.y0 = y; c.P = P; }
    if (o.props) Object.assign(c, o.props(W, c) || {});
    if (o.label) c.lab = camLabel(W, o.label, { bg: o.lbg || '#ffffff', fg: o.lfg || '#d9342b', size: o.lsize || 0.17 });
    if (o.word) c.word = worldWord(W, o.word, { fg: o.wfg || '#d9342b', size: o.wsize || 0.3 });
    return c;
  }, (t, d, c, W) => {
    if (c.P) { if (c.P.g.userData.y0 !== undefined) c.P.g.position.y = c.P.g.userData.y0; pose8(c.P, o.pose, t); }
    let r; if (o.upd) r = o.upd(t, d, c, W);
    if (c.word) { const wp = o.wordAt ? o.wordAt(c, t) : (c.P ? (h => [h.x + 0.55, h.y + 0.5, h.z])(headPos(c.P)) : [0, 2.5, 0]); c.word.position.set(...wp); pulse(c.word, t, 1, 0.9); }
    cam8(W, c, o.cam || 'body', t, d, o);
    return r;
  });
}
const push8 = (set, you, at = [0, 1.4, 0.3]) => dramaticPush(W => { set(W); const P = you(); P.g.position.set(at[0], 0, at[1]); P.g.rotation.y = at[2]; W.scene.add(P.g); return P; });
const NW8 = { sky: 0x1a2340, hemi: 1.1, sun: 0.7, sunColor: 0x9fb0ff, fogNear: 20, fogFar: 60 };
function moon8(W, x = 6, y = 9, z = -25) { const m = blob(1.6, 0xfff6c8, x, y, z, 1); m.material = new THREE.MeshBasicMaterial({ color: 0xfff6c8 }); W.scene.add(m); return m; }
function bedroom8(W, wall = 0x9ab0d8) { room(W.scene, wall, 0x7a5a4a); const bd = new THREE.Group(); bd.position.set(0, 0, -0.6); W.scene.add(bd); bd.add(box(1.6, 0.5, 2.6, 0x7a4f2a, 0, 0.25, 0)); bd.add(box(1.5, 0.2, 2.4, 0xffffff, 0, 0.6, 0)); bd.add(box(1.5, 0.18, 1.6, 0x3b6fd6, 0, 0.72, 0.4)); bd.add(box(0.7, 0.12, 0.4, 0xffffff, 0, 0.72, -1.0)); bd.add(box(1.7, 1.2, 0.12, 0x7a4f2a, 0, 0.6, -1.3)); return bd; }
function inBed(bd, P) { P.g.rotation.x = -PI / 2; P.g.position.set(0, 0.85, 1.25); bd.add(P.g); P.g.userData.y0 = 0.85; return P; }
const bedCam = (t, d, c, W) => look(W.camera, [lerp(0.7, 0.5, t / d), 3.3, lerp(0.6, 0.4, t / d)], [0, 0.8, -1.2]);

/* =========================== ROOSTER CARL (batch 8, classic) =========================== */
function youRC(robe = false) { const P = person({ shirt: robe ? 0x8e4bbf : 0x2ec4b6, pants: robe ? 0x8e4bbf : 0x3a3a5a, hair: 0x6a3a1a, skin: 0xf1c27d, shoe: 0xffffff, brow: 0x4a2a10 }); if (robe) { P.torso.add(box(0.76, 0.1, 0.46, 0xc89be8, 0, 0.35, 0)); P.lLeg.add(box(0.3, 0.5, 0.33, 0x8e4bbf, 0, -0.25, 0)); P.rLeg.add(box(0.3, 0.5, 0.33, 0x8e4bbf, 0, -0.25, 0)); } P.head.add(box(0.62, 0.22, 0.2, 0x6a3a1a, 0, 0.55, 0.2)); return P; }
function rooster8(o = {}) { const g = new THREE.Group(); const C = 0xf4ead6;
  g.add(box(0.5, 0.45, 0.62, C, 0, 0.55, 0)); for (let i = 0; i < 4; i++) { const f = box(0.08, 0.5, 0.12, [0x1f5a3a, 0x2e7a4a, 0xb0413e, 0x1f5a3a][i], (i - 1.5) * 0.09, 0.85, -0.35); f.rotation.x = -0.5 + i * 0.05; g.add(f); }
  for (const x of [-0.1, 0.1]) { g.add(box(0.05, 0.35, 0.05, 0xffb21f, x, 0.17, 0)); g.add(box(0.12, 0.03, 0.18, 0xffb21f, x, 0.015, 0.05)); }
  for (const x of [-0.26, 0.26]) g.add(box(0.04, 0.3, 0.42, 0xe6d8bc, x, 0.58, -0.02));
  const head = new THREE.Group(); head.position.set(0, 0.8, 0.22); g.add(head);
  head.add(box(0.26, 0.34, 0.26, C, 0, 0.12, 0)); head.add(box(0.07, 0.16, 0.24, 0xd9342b, 0, 0.36, 0)); head.add(box(0.07, 0.12, 0.07, 0xd9342b, 0, 0.0, 0.14));
  const up = box(0.1, 0.05, 0.14, 0xffb21f, 0, 0.16, 0.18), lo = box(0.09, 0.04, 0.12, 0xf29a1f, 0, 0.12, 0.17); head.add(up, lo);
  for (const x of [-0.1, 0.1]) head.add(box(0.05, 0.06, 0.02, 0x111111, x, 0.2, 0.135));
  if (o.tag) { const t = nameTag('CARL', 0.26, 0.17); t.position.set(0, 0.55, 0.32); g.add(t); }
  g.userData = { head, lo }; g.scale.setScalar(o.s || 1); return g; }
function crowR(R, t, on = true) { const h = R.userData.head; if (on) { h.rotation.x = -0.6 + sin(t * 18) * 0.08; R.userData.lo.rotation.x = 0.5; R.userData.lo.position.y = 0.08; } else { h.rotation.x = sin(t * 2) * 0.1; R.userData.lo.rotation.x = 0; R.userData.lo.position.y = 0.12; } }
function yardRC(W, night = false) { outside(W.scene, night ? 0x2e6a3a : 0x5cc85c, !night); W.scene.add(fence(-1.2, -8, 8)); const h = house(0xd8c8f0); h.position.set(-3.5, 0, -6); W.scene.add(h); const h2 = house(0xf2d6a2); h2.position.set(3.5, 0, -6); W.scene.add(h2); if (night) { moon8(W); [h, h2].forEach(x => x.userData.wins.forEach(w => w.material.color.set(0x333a55))); } return { h, h2 }; }
function onRoof(W, P, x = 0, z = 0.6) { const h = house(0xf2c8a8); h.position.set(x, 0, z - 0.3); W.scene.add(h); P.g.position.set(x, 3.95, z); P.g.userData.y0 = 3.95; return h; }
const rcLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#b0413e' });
const rc = {
  intro: SH({ set: W => { yardRC(W); const R = rooster8(); R.position.set(0.6, 1.4, -1.2); W.scene.add(R); return { R }; }, you: () => youRC(), at: [-0.5, 0.8, 0.3], pose: 'smug', upd: (t, d, c) => crowR(c.R, t, false), cam: [[0.2, 2.6, 6.6], [0.1, 1.7, -0.2]] }),
  name: SH({ set: W => { yardRC(W); const R = rooster8({ tag: true }); R.position.set(0, 1.4, -1.2); W.scene.add(R); return { R }; }, upd: (t, d, c) => crowR(c.R, t, false), cam: [[0.3, 2.3, 1.2], [0, 2.0, -1.2], 0.2] }),
  crow4: (lab, col) => SH({ w: NW8, set: W => { yardRC(W, true); const R = rooster8(); R.position.set(0, 1.4, -1.2); W.scene.add(R); return { R }; }, props: W => { const w = worldWord(W, 'COCK-A-DOODLE!', { fg: '#d9342b', size: 0.28 }); w.position.set(0, 2.9, -1.2); rcLab(W, lab); return { w }; }, upd: (t, d, c) => { crowR(c.R, t); pulse(c.w, t, 1, 0.7); }, cam: [[0.4, 2.3, 2.6], [0, 2.1, -1.2], 0.3] }),
  bed: (mode) => SH({ w: { ...NW8, hemi: 1.5 }, set: W => { const bd = bedroom8(W, 0x55608a); const P = inBed(bd, youRC()); if (mode === 'plugs') for (const s of [-1, 1]) P.head.add(blob(0.07, 0xffd21f, s * 0.33, 0.3, 0)); if (mode === 'alarm') rcLab(W, '3:59 AM'); if (mode === 'four') rcLab(W, '4:00 AM'); if (mode === 'sunday') rcLab(W, 'SUNDAY'); return { P }; }, props: W => { if (mode !== 'alarm') { const w = worldWord(W, 'COCK-A-DOODLE!', { fg: '#d9342b', size: 0.2 }); w.position.set(0.5, 1.25, -2.1); return { w }; } }, upd: (t, d, c) => { const P = c.P; if (mode === 'alarm') { P.eyes.forEach(e => e.scale.y = 1.3); P.mouth.scale.set(1.4, 0.6, 1); P.brow(-0.35); P.noBlink = true; } else { P.mouth.scale.set(1.6, 2.6, 1); P.brow(0.35); P.g.rotation.z = sin(t * 30) * 0.02; pulse(c.w, t, 1, 0.7); } }, cam: bedCam }),
  louder: SH({ set: W => { yardRC(W); const R = rooster8(); R.position.set(0, 1.4, -1.2); R.scale.setScalar(1.4); W.scene.add(R); const w = worldWord(W, 'BAWK!!!', { fg: '#d9342b', size: 0.5 }); w.position.set(0.1, 3.2, -1.2); return { R, w }; }, upd: (t, d, c) => { crowR(c.R, t); c.R.rotation.z = sin(t * 30) * 0.05; pulse(c.w, t, 1, 0.5); }, cam: [[0.3, 2.4, 3.2], [0, 2.3, -1.2], 0.3] }),
  fort: (mode) => SH({ set: W => { room(W.scene, 0x55608a, 0x7a5a4a); const g = new THREE.Group(); W.scene.add(g); const r = rng(5); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; const p = box(0.7, 0.45, 0.25, [0xffffff, 0xff9ab8, 0x9fd8ff, 0xffd21f][i % 4], Math.cos(a) * 1.0, 0.25 + (i % 2) * 0.45, sin(a) * 1.0 + 0.4); p.rotation.y = -a + PI / 2; p.rotation.z = (r() - 0.5) * 0.3; g.add(p); } return {}; }, you: () => youRC(), at: [0, 0.4, 0, 0], pose: mode === 'nothing' ? 'sad' : 'smug', props: W => { if (mode === 'nothing') { const w = worldWord(W, 'BAWK!', { fg: '#d9342b', size: 0.3 }); return { w2: w }; } }, upd: (t, d, c) => { if (c.w2) { c.w2.position.set(0.8, 2.5, -0.5); pulse(c.w2, t, 1, 0.6); } }, cam: [[0.3, 2.8, 4.2], [0, 1.6, 0.3], 0.5] }),
  beat: SH({ set: W => { yardRC(W); const R = rooster8(); R.position.set(0.9, 1.4, -1.2); R.rotation.y = -0.5; W.scene.add(R); return { R }; }, you: () => youRC(), at: [-0.6, 0.6, 0.6], pose: 'angry point', upd: (t, d, c) => crowR(c.R, t, false), cam: [[-1.5, 2.2, 4.2], [0.1, 1.6, -0.4], 0.4] }),
  roof: (mode) => SH({ w: NW8, set: W => { outside(W.scene, 0x2e6a3a, false); moon8(W); }, you: () => youRC(true), props: (W, c) => { onRoof(W, c.P); let R = null; if (mode === 'both') { R = rooster8(); R.position.set(0.8, 3.95, 0.6); R.rotation.y = -0.3; W.scene.add(R); c.P.g.position.x = -0.5; } if (mode === 'two') rcLab(W, '2:00 AM'); if (mode === 'both') rcLab(W, 'FRIDAY 12:00 AM'); let w = null; if (mode !== 'climb') { w = worldWord(W, 'COCK-A-DOODLE!', { fg: '#8e4bbf', size: 0.24 }); } return { R, w }; }, pose: mode === 'climb' ? 'smug' : 'crow', upd: (t, d, c) => { if (c.R) crowR(c.R, t); if (c.w) { const h = headPos(c.P); c.w.position.set(h.x + 0.2, h.y + 0.75, h.z); pulse(c.w, t, 1, 0.7); } }, cam: mode === 'climb' ? [[1.2, 5.0, 9.0], [0, 4.6, 0.6], 0.8] : [[0.4, 6.0, 6.6], [0, 5.1, 0.6], 0.5] }),
  shocked: SH({ w: NW8, set: W => { yardRC(W, true); const R = rooster8(); R.position.set(0, 1.4, -1.2); W.scene.add(R); const b = bubble('!'); b.position.set(0.45, 2.55, -1.2); b.scale.setScalar(0.6); W.scene.add(b); return { R }; }, upd: (t, d, c) => { c.R.userData.head.rotation.x = 0.15; c.R.userData.lo.rotation.x = 0.6; c.R.position.y = 1.4 + Math.abs(sin(t * 8)) * 0.1 * (t < 0.5 ? 1 : 0); }, cam: [[0.3, 2.3, 1.6], [0, 2.0, -1.2], 0.2] }),
  street: SH({ w: NW8, set: W => { outside(W.scene, 0x2e6a3a, false); moon8(W); const hs = []; for (const [x, z] of [[-5, -4], [5, -4], [-9, -1], [9, -1]]) { const h = house([0xd8c8f0, 0xf2d6a2, 0xc8e8c8, 0xf2c8a8][hs.length]); h.position.set(x, 0, z); h.rotation.y = -x * 0.04; W.scene.add(h); hs.push(h); } const P = youRC(true); const h0 = onRoof(W, P, 0, -1); W.scene.add(P.g); return { hs, P2: P }; }, upd: (t, d, c) => { pose8(c.P2, 'crow', t); c.hs.forEach((h, i) => h.userData.wins.forEach((w, j) => w.material.color.set(t > 0.2 + i * 0.15 + j * 0.08 ? 0xfff3a0 : 0x333a55))); }, cam: [[0, 4.5, 13], [0, 2.8, -2], 1.0] }),
  shoe: SH({ w: NW8, set: W => { outside(W.scene, 0x2e6a3a, false); moon8(W); const A = person({ shirt: 0xff9ab8, pants: 0xff9ab8, dress: true, hair: 0xdddddd, bun: true, skin: 0xe0ac69, shoe: 0x111111, brow: 0xcccccc }); A.head.add(box(0.5, 0.1, 0.04, 0x111111, 0, 0.36, 0.31)); A.g.position.set(1.6, 0, 3.2); A.g.rotation.y = -2.4; W.scene.add(A.g); const t = nameTag('MRS ALBRIGHT', 0.42, 0.2); t.position.set(0, 0.6, 0.22); A.torso.add(t); const sh = new THREE.Group(); sh.add(box(0.14, 0.1, 0.32, 0x5a3a22)); sh.add(box(0.14, 0.14, 0.12, 0x5a3a22, 0, 0.1, -0.1)); W.scene.add(sh); return { A, sh }; }, you: () => youRC(true), props: (W, c) => { onRoof(W, c.P, 0, -0.5); }, pose: 'shock', upd: (t, d, c) => { const k = clamp(t / (d * 0.8)); c.A.rArm.rotation.x = -2.8 + k * 2.2; c.A.mouth.scale.set(1.6, 1.4, 1); c.A.brow(-0.4); const h = headPos(c.P); c.sh.position.set(lerp(1.4, h.x + 0.2, k), lerp(2.6, h.y, k) + sin(k * PI) * 1.2, lerp(3.0, h.z + 0.3, k)); c.sh.rotation.set(t * 12, t * 7, 0); }, cam: [[3.4, 2.6, 8.2], [0.5, 3.7, 0.2], 0.4] }),
  hoarse: SH({ set: W => { yardRC(W); const R = rooster8(); R.position.set(0, 1.4, -1.2); W.scene.add(R); const sc = box(0.3, 0.08, 0.3, 0xd9342b, 0, 0.82, 0.24); R.add(sc); R.add(box(0.08, 0.25, 0.04, 0xd9342b, 0.12, 0.65, 0.38)); const w = worldWord(W, '...', { fg: '#888', size: 0.3 }); w.position.set(0.35, 2.75, -1.1); return { R, w }; }, upd: (t, d, c) => { c.R.userData.head.rotation.x = 0.3; c.R.userData.lo.rotation.x = 0.3; }, cam: [[0.3, 2.3, 1.7], [0, 2.0, -1.2], 0.2] }),
  barn: (mode) => SH({ set: W => { outside(W.scene, 0x7ac84c, false); W.scene.add(sunSprite()); const b = new THREE.Group(); b.position.set(0, 0, -3); W.scene.add(b); b.add(box(5, 3.5, 4, 0xb0413e, 0, 1.75, 0)); const rf = box(5.4, 0.2, 2.5, 0x5a3a22, 0, 4.1, -0.9); rf.rotation.x = 0.6; b.add(rf); const rf2 = box(5.4, 0.2, 2.5, 0x5a3a22, 0, 4.1, 0.9); rf2.rotation.x = -0.6; b.add(rf2); b.add(box(1.8, 2.2, 0.06, 0xffffff, 0, 1.1, 2.02)); b.add(box(1.7, 0.1, 0.07, 0xffffff, 0, 1.1, 2.04)); const cw = cow(false); cw.position.set(-2.6, 0, 0.5); cw.rotation.y = 0.6; W.scene.add(cw); }, you: () => { const P = youRC(); P.head.add(box(0.66, 0.12, 0.66, 0xffd21f, 0, 0.66, 0)); return P; }, at: mode === 'roof' ? [0, -2.3, 0, 4.25] : [0.6, 0.8, -0.2], props: W => { if (mode === 'hired') rcLab(W, 'HIRED: ROOSTER'); if (mode === 'roof') { rcLab(W, '$11 / HOUR'); } }, pose: mode === 'roof' ? 'crow' : 'happy armsup', cam: mode === 'roof' ? [[0.5, 6.6, 4.4], [0, 5.6, -2.3], 0.4] : [[0.8, 2.0, 5.2], [0.4, 1.6, -0.2], 0.5] }),
  retire: (fin) => SH({ w: { hemi: 1.8 }, set: W => { const bd = bedroom8(W, 0xf2d6c2); const R = rooster8({ tag: !fin }); R.rotation.x = -0.3; R.position.set(0, 0.55, -0.9); bd.add(R); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 8), mat(0x3b6fd6)); cap.position.set(0, 0.5, 0); cap.rotation.z = 0.5; R.userData.head.add(cap); const w = worldWord(W, 'Zzz', { fg: '#3b6fd6', size: 0.25 }); w.position.set(0.5, 1.9, -1.4); if (!fin) rcLab(W, 'RETIRED'); return { R, w }; }, upd: (t, d, c) => { c.R.userData.head.rotation.x = 0.3; pulse(c.w, t, 1, 1.4); }, cam: (t, d, c, W) => look(W.camera, [0.6, 2.2, lerp(1.6, 1.3, t / d)], [0, 1.1, -1.4]) }),
  final: SH({ w: NW8, set: W => { outside(W.scene, 0x2e6a3a, false); moon8(W); }, you: () => youRC(true), props: (W, c) => { onRoof(W, c.P); }, pose: 'sad', cam: 'face', r0: 4.0, r1: 2.7 }),
};
videos.rooster = [
  { at: 0, build: rc.intro }, { at: 2, build: rc.name }, { at: 3, build: rc.bed('four') }, { at: 5, build: rc.bed('sunday') }, { at: 6, build: rc.bed('plugs') }, { at: 7, build: rc.louder },
  { at: 9, build: rc.fort('build') }, { at: 11, build: rc.fort('nothing') },
  { at: 12, build: push8(W => yardRC(W), () => youRC()) }, { at: 15, build: rc.beat }, { at: 17, build: rc.bed('alarm') }, { at: 19, build: rc.roof('climb') }, { at: 21, build: rc.roof('crow') },
  { at: 22, build: rc.shocked }, { at: 23, build: rc.street }, { at: 25, build: rc.shoe }, { at: 27, build: rc.crow4('3:00 AM') }, { at: 29, build: rc.roof('two') }, { at: 30, build: rc.roof('both') },
  { at: 33, build: rc.hoarse }, { at: 34, build: rc.barn('hired') }, { at: 37, build: rc.barn('roof') }, { at: 39, build: rc.retire(false) }, { at: 41, build: rc.retire(true) }, { at: 42, build: rc.final },
];

/* =========================== TRAFFIC CONE / GLORIA (batch 8, start at the ending) =========================== */
function carP(cr, P, x = -0.4) { seatIn(cr, P, x); P.g.userData.y0 = 0.12; return P; }
function youCN(o = {}) { const P = person({ shirt: 0x6ad36a, pants: 0x3a3a5a, hair: 0x111111, skin: 0xc68642, shoe: 0xffffff, brow: 0x111111 }); P.head.add(box(0.64, 0.24, 0.64, 0x111111, 0, 0.6, 0)); if (o.vest) { P.torso.add(box(0.76, 0.6, 0.46, 0xff7a1a, 0, 0.5, 0)); P.torso.add(box(0.77, 0.08, 0.47, 0xf2f2f2, 0, 0.45, 0)); } if (o.hat) { const c = cone8(0.9); c.position.y = 0.6; P.head.add(c); } return P; }
function cone8(s = 1) { const g = new THREE.Group(); g.add(box(0.5, 0.05, 0.5, 0xff6a10, 0, 0.025, 0)); g.add(cyl(0.04, 0.2, 0.65, 0xff7a1a, 10, 0, 0.36, 0)); g.add(cyl(0.12, 0.155, 0.12, 0xffffff, 10, 0, 0.38, 0)); g.scale.setScalar(s); return g; }
function marjorie8() { const P = person({ shirt: 0x3b6fd6, pants: 0x2e3a5e, hair: 0x7a5a9a, skin: 0xf0c8a0, shoe: 0x111111, bun: true, brow: 0x5a3a7a }); P.head.add(box(0.5, 0.1, 0.04, 0x111111, 0, 0.36, 0.31)); const t = nameTag("MARJORIE", 0.34, 0.2); t.position.set(-0.15, 0.6, 0.22); P.torso.add(t); return P; }
function todd(tag = true) { const g = new THREE.Group(); g.add(box(0.36, 0.48, 0.03, 0x9a6a3a)); g.add(box(0.3, 0.38, 0.01, 0xffffff, 0, -0.02, 0.02)); g.add(box(0.14, 0.06, 0.04, 0xbbbbbb, 0, 0.22, 0.02)); if (tag) { const t = nameTag('TODD', 0.24, 0.16); t.position.set(0, -0.05, 0.03); g.add(t); } return g; }
function lotCN(W, n = 6) { W.scene.add(box(60, 0.2, 60, 0x6a6e74, 0, -0.1, 0)); for (let x = -12; x <= 12; x += 3) W.scene.add(box(0.1, 0.02, 3, 0xffffff, x, 0.01, -5)); const b = new THREE.Group(); b.position.set(0, 0, -12); W.scene.add(b); b.add(box(12, 4, 3, 0xe8dcc6, 0, 2, 0)); b.add(plane(5, 0.9, chunkyText('DRIVING TESTS', 1000, 180, '#3b6fd6', '#fff', 130), 0, 3.3, 1.52, false)); W.scene.add(sunSprite()); const cs = []; for (let i = 0; i < n; i++) { const c = cone8(); c.position.set(-2.5 + i * 1.0, 0, -1.8); W.scene.add(c); cs.push(c); } return cs; }
const cnLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#ff6a10' });
function holdCone(P) { const c = cone8(1.0); c.position.set(0, -0.15, 0.45); c.rotation.x = 0; return c; }
const cn = {
  isCone: (mode) => SH({ set: W => { lotCN(W, 0); for (let i = 0; i < 4; i++) { const c = cone8(); c.position.set([-1.6, -0.8, 0.8, 1.6][i], 0, 0.4); W.scene.add(c); } if (mode === 'back') cnLab(W, 'EARLIER...'); }, you: () => youCN({ vest: true, hat: true }), at: [0, 0.4, 0], pose: mode === 'back' ? 'sad flat' : 'smug flat', cam: 'body', r0: 5.6, r1: 5.0 }),
  car: (mode) => SH({ set: W => { lotCN(W); const cr = openCar(0xffd21f); cr.position.set(0, 0, 1.2); W.scene.add(cr); const P = carP(cr, youCN(), -0.4); const G = carP(cr, marjorie8(), 0.4); const T = todd(false); T.position.set(0, -0.2, 0.3); T.rotation.x = -0.6; G.rArm.userData.end.add(T); if (mode === 'test') cnLab(W, 'DRIVING TEST'); if (mode === 'years') cnLab(W, '31 YEARS'); return { cr, P, G }; }, upd: (t, d, c) => { pose8(c.P, mode === 'test' ? 'happy' : 'gasp', t); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.2; c.G.mouth.scale.set(1.2, 0.5, 1); c.G.brow(-0.3); c.G.rArm.rotation.x = -1.0; }, cam: [[0.3, 3.0, 6.4], [0, 1.4, 1.2], 0.6] }),
  glo: (mode) => SH({ set: W => { lotCN(W); }, you: marjorie8, at: [0, 0.6, 0], props: (W, c) => { const T = todd(mode === 'todd'); T.position.set(0, -0.15, 0.3); T.rotation.x = -0.5; c.P.rArm.userData.end.add(T); if (mode === 'years') cnLab(W, '31 YEARS'); return { T }; }, pose: mode === 'write' ? 'angry' : 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.1; if (mode === 'write') { c.P.lArm.rotation.x = -1.2 + sin(t * 14) * 0.15; c.P.head.rotation.x = 0.3; } }, cam: mode === 'todd' ? (t, d, c, W) => { const h = headPos(c.P); look(W.camera, [0.1, h.y - 0.6, lerp(2.4, 2.0, t / d)], [0, h.y - 0.8, 0.6]); } : 'body' }),
  hit: SH({ set: W => { const cs = lotCN(W); const cr = openCar(0xffd21f); W.scene.add(cr); const P = carP(cr, youCN(), -0.4); const G = carP(cr, marjorie8(), 0.4); return { cr, P, G, cs }; }, upd: (t, d, c) => { const k = clamp(t / d); c.cr.position.set(lerp(-3.4, -0.6, k), 0, -1.2); c.cr.rotation.y = PI / 2; const hk = clamp((t - d * 0.45) / 0.3); c.cs[1].rotation.z = -hk * PI / 2; c.cs[1].position.y = hk * 0.2; pose8(c.P, 'gasp', t); c.G.mouth.scale.set(1.6, 2, 1); }, cam: [[1.0, 3.2, 6.5], [-1.0, 0.8, -1.6], 0.4] }),
  down: (lab) => SH({ set: W => { const cs = lotCN(W); cs[1].rotation.z = -PI / 2; cs[1].position.y = 0.2; if (lab) cnLab(W, lab); }, cam: [[-1.2, 1.4, 1.2], [-1.5, 0.3, -1.8], 0.3] }),
  sorry: (mode) => SH({ set: W => { const cs = lotCN(W); cs[1].rotation.z = -PI / 2; cs[1].position.y = 0.2; if (mode === 'min') cnLab(W, '11 MINUTES'); }, you: () => youCN(), at: [-1.3, -0.9, 0.3, -0.5], pose: 'sad talk', upd: (t, d, c) => { c.P.lLeg.rotation.x = c.P.rLeg.rotation.x = -1.4; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.0; }, cam: [[1.0, 2.0, 3.4], [-1.3, 0.9, -1.2], 0.3] }),
  hold: (mode) => SH({ set: W => { const cs = lotCN(W); cs[1].visible = false; if (mode === 'hold') cnLab(W, 'HOLDING IT'); }, you: () => youCN(), at: [-1.5, -1.3, 0], props: (W, c) => { const k = cone8(); k.position.set(-1.5, 0, -1.0); W.scene.add(k); return { k }; }, pose: mode === 'fall' ? 'shock' : (mode === 'put' ? 'happy' : 'smug'), upd: (t, d, c) => { const P = c.P; P.lArm.rotation.x = P.rArm.rotation.x = -0.9; P.lArm.rotation.z = 0.25; P.rArm.rotation.z = -0.25; if (mode === 'fall') { const hk = clamp((t - 0.2) / 0.3); c.k.rotation.z = -hk * PI / 2; c.k.position.y = hk * 0.2; P.lArm.rotation.z = -0.6; P.rArm.rotation.z = 0.6; } }, cam: [[-0.6, 2.2, 3.4], [-1.5, 1.0, -1.2], 0.4] }),
  fail: SH({ set: W => { lotCN(W); const st = wordSprite('FAIL', { bg: '#ffffff', fg: '#d9342b', size: 0.5, w: 500, h: 260 }); st.position.set(0.55, 2.5, 0.9); W.scene.add(st); return { st }; }, you: marjorie8, at: [0, 0.6, 0], props: (W, c) => { const T = todd(); T.position.set(0, -0.15, 0.3); T.rotation.x = -0.5; c.P.rArm.userData.end.add(T); }, pose: 'angry', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.1; c.st.material.rotation = 0.2; const k = clamp(t / 0.3); c.st.scale.set(lerp(2.5, 1, k) * 0.5 * 500 / 260, lerp(2.5, 1, k) * 0.5, 1); }, cam: 'body' }),
  student: (mode) => SH({ set: W => { const cs = lotCN(W); cs[1].visible = false; const cr = openCar(0x3b6fd6); W.scene.add(cr); const S2 = carP(cr, person({ shirt: 0xd9342b, hair: 0xd9b84a, skin: 0xf0c8a0 }), -0.4); return { cr, S2 }; }, you: () => youCN({ hat: mode === 'pro' }), at: [-1.5, -1.6, 0], props: (W, c) => { const k = cone8(); k.position.set(-1.5, 0, -1.2); W.scene.add(k); }, pose: mode === 'pro' ? 'smug flat' : 'flat', upd: (t, d, c) => { const k = clamp(t / (d * 0.5)); c.cr.rotation.y = PI / 2; c.cr.position.set(lerp(-6, -3.2, k), 0, -1.4); c.S2.mouth.scale.set(1.6, 2.5, 1); if (k >= 1) { c.P.g.rotation.z = sin(t * 30) * 0.04 * Math.max(0, 1 - (t - d * 0.5)); } c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.9; }, cam: [[0.8, 2.4, 3.8], [-1.9, 1.1, -1.4], 0.4] }),
  toddC: SH({ set: W => { lotCN(W); const T = todd(); T.scale.setScalar(2.2); T.position.set(0, 2.1, 0.5); T.rotation.x = -0.15; W.scene.add(T); return { T }; }, upd: (t, d, c) => { c.T.rotation.z = sin(t * 1.5) * 0.05; }, cam: [[0.2, 1.9, 2.7], [0, 1.75, 0.5], 0.3] }),
  vest: (lab) => SH({ set: W => { lotCN(W); if (lab) cnLab(W, lab); }, you: () => youCN({ vest: true }), at: [0, 0.6, 0], pose: 'happy armsup', cam: 'body' }),
  shift: SH({ set: W => { W.scene.add(box(60, 0.2, 60, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(60, 0.05, 5, 0x444a50, 0, 0.02, 0)); for (let x = -20; x < 20; x += 2) W.scene.add(box(0.9, 0.06, 0.12, 0xffffff, x, 0.03, 0)); W.scene.add(sunSprite()); for (const x of [-2, -1, 1, 2]) { const c = cone8(); c.position.set(x, 0, 0.2); W.scene.add(c); } cnLab(W, 'TUE + FRI'); }, you: () => youCN({ vest: true, hat: true }), at: [0, 0.2, 0], pose: 'smug flat', cam: 'body', r0: 5.4, r1: 4.8 }),
  wave: SH({ set: W => { lotCN(W); const cr = openCar(0xffd21f); cr.position.set(0.3, 0, 0.6); cr.rotation.y = 0.3; W.scene.add(cr); const G = carP(cr, marjorie8(), -0.4); return { G }; }, upd: (t, d, c) => { pose8(c.G, 'wave happy', t); }, cam: [[0.4, 2.6, 5.6], [0.0, 1.5, 0.6], 0.5] }),
  final: SH({ set: W => { lotCN(W, 0); }, you: () => youCN({ vest: true, hat: true }), at: [0, 0.4, 0], pose: 'sad flat', cam: 'face', r0: 4.0, r1: 2.8 }),
};
videos.cone = [
  { at: 0, build: cn.isCone('now') }, { at: 2, build: cn.isCone('back') }, { at: 3, build: cn.car('test') }, { at: 5, build: cn.glo('hi') }, { at: 7, build: cn.glo('years') }, { at: 9, build: cn.toddC },
  { at: 11, build: cn.hit }, { at: 12, build: cn.down('1 CONE') }, { at: 13, build: cn.down('') },
  { at: 14, build: push8(W => lotCN(W), () => youCN()) }, { at: 17, build: cn.sorry('go') }, { at: 20, build: cn.sorry('min') }, { at: 21, build: cn.glo('write') },
  { at: 23, build: cn.hold('put') }, { at: 24, build: cn.hold('fall') }, { at: 25, build: cn.hold('hold') }, { at: 27, build: cn.fail }, { at: 28, build: cn.student('hit') }, { at: 31, build: cn.student('pro') },
  { at: 33, build: cn.vest('') }, { at: 35, build: cn.vest('ORANGE') }, { at: 36, build: cn.vest('SIZE: S') }, { at: 37, build: cn.shift }, { at: 39, build: cn.wave }, { at: 40, build: cn.toddC }, { at: 41, build: cn.final },
];

/* =========================== STEP COUNTER / HERBERT THE FAN (batch 8, time skips) =========================== */
function youSP(o = {}) { const P = person({ shirt: 0xff6f91, pants: 0x2e3a5e, hair: 0xd9b84a, skin: 0xf6dcc0, shoe: 0x3b6fd6, brow: 0xa08030 }); P.head.add(box(0.64, 0.1, 0.1, 0xffffff, 0, 0.48, 0.28)); if (o.medal) { P.torso.add(box(0.03, 0.4, 0.02, 0x3b6fd6, -0.12, 0.65, 0.22)); P.torso.add(box(0.03, 0.4, 0.02, 0x3b6fd6, 0.12, 0.65, 0.22)); const m = cyl(0.12, 0.12, 0.03, 0xffc21f, 12, 0, 0.42, 0.23); m.rotation.x = PI / 2; P.torso.add(m); } if (o.bib) P.torso.add(plane(0.4, 0.3, chunkyText('406', 300, 220, '#ffffff', '#111', 160), 0, 0.5, 0.215, false)); return P; }
function phone8(lines, o = {}) { const g = new THREE.Group(); g.add(box(0.3, 0.56, 0.04, 0x222222)); g.add(plane(0.26, 0.5, textTexture((c, w, h) => { c.fillStyle = o.bg || '#1e2a4a'; c.fillRect(0, 0, w, h); if (o.flag) { for (let i = 0; i < 3; i++) { c.fillStyle = ['#2f4fd6', '#ffffff', '#d9342b'][i]; c.fillRect(60 + i * 130, 120, 130, 260); } } c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; lines.forEach((l, i) => { c.font = (l.length > 9 ? 70 : 120) + 'px Anton'; c.fillStyle = i === 0 ? (o.fg || '#ffd21f') : '#fff'; c.fillText(l, w / 2, (o.flag ? 560 : 330) + i * 150, w * 0.9); }); }, 512, 984), 0, 0, 0.022, false)); g.scale.setScalar(o.s || 1); return g; }
function fan8(o = {}) { const g = new THREE.Group(); g.add(box(0.06, 0.35, 0.06, 0x888888, 0, 0.18, 0)); g.add(cyl(0.18, 0.22, 0.16, 0xc8a06a, 10, 0, 0, 0)); const bl = new THREE.Group(); g.add(bl); for (let i = 0; i < 4; i++) { const b = box(1.1, 0.03, 0.24, 0x7a4f2a, 0.65, 0, 0); const a = new THREE.Group(); a.rotation.y = i * PI / 2; a.add(b); bl.add(a); } if (o.phone) { const p = phone8(['40,000']); p.rotation.x = -PI / 2; p.position.set(1.0, 0.04, 0); p.scale.setScalar(0.8); bl.children[0].add(p); } if (o.tag) { const t = nameTag('HERBERT', 0.36, 0.22); t.position.set(0, -0.2, 0.23); g.add(t); } g.userData.bl = bl; return g; }
function roomSP(W, o = {}) { room(W.scene, 0xc8e0d0, 0x9a6a4a); W.scene.add(box(14, 0.2, 14, 0xf2f2f2, 0, 3.9, 0)); const F = fan8(o); F.position.set(0, 3.45, 0); W.scene.add(F); const C = couch(0x3b6fd6); C.position.set(0, 0, -2.0); W.scene.add(C); return F; }
const spLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#ff3b6b' });
const fanCam = (t, d, c, W) => look(W.camera, [lerp(0.6, 0.5, t / d), 1.6, lerp(3.6, 3.2, t / d)], [0, 2.6, 0]);
const sp = {
  hold: (mode) => SH({ set: W => { roomSP(W); if (mode === 'goal') spLab(W, 'GOAL: 10,000'); }, you: () => youSP(), at: [0, 0.6, 0], props: (W, c) => { const p = phone8(mode === 'did' ? ['406', 'STEPS'] : ['STEPS', 'TODAY']); p.scale.setScalar(1.4); p.position.set(0, -0.3, 0.2); p.rotation.x = -0.3; c.P.rArm.userData.end.add(p); }, pose: mode === 'did' ? 'sad' : 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.3; c.P.head.rotation.x = 0.25; }, cam: 'body', ty: 0.2 }),
  tape: SH({ set: W => { roomSP(W); W.scene.add(box(0.7, 0.8, 0.7, 0x7a4f2a, 0.6, 0.4, 0)); }, you: () => youSP(), at: [0.6, 0, 0, 0.8], props: (W, c) => { const p = phone8(['STEPS']); p.position.set(0, -0.15, 0.1); c.P.rArm.userData.end.add(p); }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.9; c.P.head.rotation.x = -0.4; }, cam: [[1.2, 2.6, 5.4], [0.3, 2.4, 0], 0.4] }),
  herbert: (lab) => SH({ set: W => { const F = roomSP(W, { tag: true }); if (lab) spLab(W, lab); return { F }; }, upd: (t, d, c) => { c.F.userData.bl.rotation.y = t * 0.6; }, cam: (t, d, c, W) => look(W.camera, [0.2, 2.75, lerp(2.2, 1.9, t / d)], [0, 3.05, 0]) }),
  spin: (lab, wob) => SH({ set: W => { const F = roomSP(W, { phone: true, tag: true }); const L = lab.startsWith('#') ? dynLabel(W, '0 STEPS', { bg: '#ffffff', fg: '#ff3b6b', w: 900 }) : spLab(W, lab); const w = wob ? camLabel(W, 'CLICK CLICK', { bg: '#111', fg: '#fff', y: 0.42 }) : null; return { F, L, w }; }, upd: (t, d, c) => { c.F.userData.bl.rotation.y = t * (wob ? 5 : 14); if (wob) { c.F.rotation.z = sin(t * 9) * 0.12; c.F.rotation.x = Math.cos(t * 9) * 0.08; c.w.visible = (t % 0.5) < 0.3; } if (lab.startsWith('#')) c.L.userData.set(Math.floor(40000 * clamp(t / (d * 0.8))).toLocaleString('en-US') + ' STEPS'); }, cam: fanCam }),
  medal: SH({ set: W => { roomSP(W, { phone: true }); spLab(W, 'GOLD MEDAL'); }, you: () => youSP({ medal: true }), at: [0, 0.8, 0], pose: 'happy armsup', cam: 'body' }),
  screen: (lines, o = {}) => SH({ set: W => { roomSP(W); const p = phone8(lines, o); p.position.set(0, 1.6, 0.8); p.scale.setScalar(2.2); W.scene.add(p); if (o.lab) spLab(W, o.lab); return { p }; }, upd: (t, d, c) => { c.p.rotation.y = sin(t * 1.2) * 0.08; }, cam: [[0, 1.75, 3.2], [0, 1.6, 0.8], 0.3] }),
  confused: SH({ set: W => { roomSP(W); const b = bubble('?'); b.scale.setScalar(0.7); W.scene.add(b); return { b }; }, you: () => youSP(), at: [0, 0.6, 0], pose: 'gasp', upd: (t, d, c) => { const h = headPos(c.P); c.b.position.set(h.x + 0.3, h.y + 0.45, h.z); c.P.head.rotation.z = 0.2; }, cam: 'face' }),
  street: (mode) => SH({ w: { sky: 0x8fd0ff }, set: W => { W.scene.add(box(80, 0.2, 80, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(6, 0.05, 80, 0x444a50, 0, 0.02, 0)); for (const z of [-30, -15, 0, 15]) W.scene.add(tree(-5, z, 1.3), tree(5, z + 5, 1.2)); W.scene.add(sunSprite()); const ban = new THREE.Group(); ban.position.set(0, 0, mode === 'finish' ? -2 : -3); W.scene.add(ban); for (const x of [-2.8, 2.8]) ban.add(box(0.15, 3.6, 0.15, 0x888888, x, 1.8, 0)); ban.add(plane(5.6, 0.8, chunkyText(mode === 'finish' ? 'FINISH' : 'MARATHON', 1200, 170, '#d9342b', '#fff', 130), 0, 3.4, 0, false)); const rs = []; const r = rng(4); if (mode === 'start') for (let i = 0; i < 10; i++) { const R = person({ shirt: [0xd9342b, 0x3b6fd6, 0xffd21f, 0x6ad36a][i % 4], skin: [0xf1c27d, 0x8d5524, 0xe0ac69][i % 3], hair: 0x2b1a10 }); R.g.position.set((r() - 0.5) * 4.5, 0, -1 - r() * 3); R.g.rotation.y = PI; W.scene.add(R.g); rs.push(R); } let B = null; if (mode === 'banana') { B = person({ shirt: 0xffe14d, pants: 0xffe14d, skin: 0xf1c27d, hair: 0x2b1a10 }); const bn = cyl(0.25, 0.45, 2.8, 0xffe14d, 8, 0, 0.4, 0); B.torso.add(bn); B.torso.add(box(0.15, 0.25, 0.15, 0x5a3a22, 0, 1.9, 0)); B.g.position.set(0.8, 0, -2.2); W.scene.add(B.g); } if (mode === 'miles') spLab(W, '26 MILES'); if (mode === 'finish') spLab(W, 'LAST PLACE'); if (mode === 'start') spLab(W, 'DAY 9'); return { rs, B }; }, you: () => youSP({ bib: true }), at: mode === 'start' ? [-0.8, 1.0, PI] : [-0.6, 0.6, 0], pose: mode === 'start' ? 'gasp' : 'run gasp', upd: (t, d, c) => { c.rs.forEach((R, i) => walkCycle(R, t + i, 9, 0.4)); if (c.B) { runCycle(c.B, t); c.B.g.position.z = -2.2 - t * 0.3; } if (mode !== 'start') { c.P.brow(0.4); c.P.head.add; } }, cam: mode === 'start' ? [[0.5, 2.6, 6.5], [0, 1.6, -1.5], 0.4] : (mode === 'banana' ? [[0.6, 2.4, 6.4], [0.1, 1.6, -0.6], 0.4] : 'body') }),
  home: (lab) => SH({ w: { hemi: 1.4 }, set: W => { const F = roomSP(W, { phone: true, tag: true }); spLab(W, lab); return { F }; }, upd: (t, d, c) => { c.F.userData.bl.rotation.y = t * 0.5; }, cam: (t, d, c, W) => look(W.camera, [1.2, 2.2, lerp(3.4, 3.0, t / d)], [0.3, 3.2, 0]) }),
  final: SH({ w: { sky: 0x8fd0ff }, set: W => { W.scene.add(box(80, 0.2, 80, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(6, 0.05, 80, 0x444a50, 0, 0.02, 0)); W.scene.add(sunSprite()); }, you: () => youSP({ bib: true }), at: [0, 0.6, 0], pose: 'sad', cam: 'face', r0: 4.0, r1: 2.6 }),
};
videos.steps = [
  { at: 0, build: sp.screen(['0', 'STEPS']) }, { at: 2, build: sp.hold('goal') }, { at: 4, build: sp.screen(['406', 'STEPS'], { fg: '#ff3b6b' }) },
  { at: 6, build: push8(W => roomSP(W), () => youSP()) }, { at: 9, build: sp.tape }, { at: 11, build: sp.herbert('') }, { at: 13, build: sp.herbert('SINCE 1988') },
  { at: 14, build: sp.spin('DAY 1') }, { at: 15, build: sp.spin('#') }, { at: 16, build: sp.medal }, { at: 18, build: sp.spin('DAY 3') }, { at: 19, build: sp.screen(['FRANCE', 'YOU MADE IT!'], { flag: true }) }, { at: 21, build: sp.confused },
  { at: 23, build: sp.spin('DAY 5', true) }, { at: 27, build: sp.spin('DAY 8') }, { at: 28, build: sp.screen(['MARATHON', 'REGISTERED'], { fg: '#6ad36a' }) },
  { at: 30, build: sp.street('start') }, { at: 32, build: sp.street('miles') }, { at: 34, build: sp.home('PHONE: HOME') }, { at: 35, build: sp.home('WITH HERBERT') },
  { at: 36, build: sp.street('finish') }, { at: 37, build: sp.street('banana') }, { at: 39, build: sp.screen(['0', 'STEPS'], { fg: '#ff3b6b' }) }, { at: 41, build: sp.final },
];

/* =========================== BEAR SUIT INTERVIEW / LINDA + FERN (batch 8, normal people vs you) =========================== */
function youBR() { const P = person({ shirt: 0x8a5a2a, pants: 0x8a5a2a, hair: null, skin: 0x8a5a2a, shoe: 0x6a4a2a, brow: 0x3a2414 }); const B = 0x8a5a2a; for (const s of [-1, 1]) { P.head.add(box(0.2, 0.2, 0.1, B, s * 0.24, 0.66, 0)); P.head.add(box(0.1, 0.1, 0.02, 0xe8b88a, s * 0.24, 0.66, 0.06)); } P.head.add(box(0.3, 0.16, 0.08, 0xc8945a, 0, 0.2, 0.32)); P.head.add(box(0.1, 0.07, 0.04, 0x111111, 0, 0.26, 0.37)); P.mouth.position.z = 0.365; P.mouth.position.y = 0.15; P.torso.add(box(0.5, 0.55, 0.02, 0xc8945a, 0, 0.42, 0.215)); return P; }
function suitGuy() { const P = normalGuy(); P.torso.add(box(0.74, 0.8, 0.44, 0x3a3e46, 0, 0.45, 0)); P.torso.add(box(0.2, 0.5, 0.02, 0xffffff, 0, 0.55, 0.225)); P.torso.add(box(0.08, 0.4, 0.02, 0xd9342b, 0, 0.55, 0.235)); return P; }
function linda() { const P = person({ shirt: 0xd9342b, pants: 0x222222, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0x111111, longHair: true, brow: 0x111111 }); P.head.add(box(0.5, 0.1, 0.04, 0x111111, 0, 0.36, 0.31)); const t = nameTag('LINDA', 0.26, 0.17); t.position.set(-0.17, 0.6, 0.22); P.torso.add(t); return P; }
function fern(o = {}) { const g = new THREE.Group(); g.add(cyl(0.18, 0.13, 0.28, 0xd9a066, 8, 0, 0.14, 0)); const r = rng(8); for (let i = 0; i < 9; i++) { const l = box(0.06, 0.45, 0.03, 0x2e9a4a, 0, 0.45, 0); l.rotation.z = (i - 4) * 0.25; l.rotation.y = r() * 3; l.position.x = sin(l.rotation.z) * -0.15; g.add(l); } if (o.tag) { const t = nameTag(o.tag, 0.3, 0.2); t.position.set(0, 0.14, 0.19); g.add(t); } if (o.tie) g.add(box(0.06, 0.25, 0.02, 0xd9342b, 0, 0.32, 0.14)); return g; }
function officeBR(W, o = {}) { room(W.scene, 0xdfe6ec, 0x6a7a8a); const dk = new THREE.Group(); dk.position.set(0, 0, -1.2); W.scene.add(dk); dk.add(box(2.4, 0.1, 1.0, 0x7a4f2a, 0, 1.0, 0)); dk.add(box(2.3, 0.95, 0.06, 0x6a4020, 0, 0.5, 0.45)); const F = fern(o.fern || {}); F.position.set(0.8, 1.05, 0); dk.add(F); dk.add(box(0.5, 0.35, 0.05, 0x222222, -0.6, 1.3, -0.2)); let L = null; if (o.linda) { L = linda(); L.g.position.set(0, -0.1, -0.8); L.sit(); W.scene.add(L.g); L.g.position.set(-0.1, 0.0, -2.0); L.g.userData.y0 = 0.0; } return { dk, F, L }; }
function stapler8() { const g = new THREE.Group(); g.add(box(0.12, 0.06, 0.36, 0x222222)); g.add(box(0.12, 0.06, 0.34, 0xd9342b, 0, 0.06, -0.01)); return g; }
function salmon8() { const g = new THREE.Group(); g.add(box(0.6, 0.2, 0.12, 0xff8a7a)); g.add(box(0.16, 0.22, 0.04, 0xe86a5a, -0.36, 0, 0)); for (const s of [-1, 1]) g.add(box(0.04, 0.04, 0.01, 0x111111, 0.22, 0.04, s * 0.065)); return g; }
const brLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#8a5a2a' });
const br = {
  normal: (mode) => SH({ set: W => { officeBR(W); normalTag(W); if (mode === 'callback') camLabel(W, 'CALLBACK', { bg: '#9aa0a6', fg: '#fff', y: 0.42 }); if (mode === 'friday') camLabel(W, 'PAYDAY', { bg: '#9aa0a6', fg: '#fff', y: 0.42 }); if (mode === 'desk') camLabel(W, 'A DESK', { bg: '#9aa0a6', fg: '#fff', y: 0.42 }); }, you: suitGuy, at: [0.2, 0.6, -0.2], pose: mode === 'talk' ? 'talk' : 'smug', props: (W, c) => { if (mode === 'shake') { const L = linda(); L.g.position.set(-0.75, 0, 0.6); L.g.rotation.y = PI / 2; W.scene.add(L.g); c.P.g.position.x = 0.45; c.P.g.rotation.y = -PI / 2; return { L }; } if (mode === 'friday') { const ck = plane(0.6, 0.3, chunkyText('$ PAYCHECK', 600, 300, '#c8f0c8', '#1a6a2a', 110), 0, -0.2, 0.2, false); c.P.rArm.userData.end.add(ck); } }, upd: (t, d, c) => { if (c.L) { c.P.rArm.rotation.x = c.L.rArm.rotation.x = -1.2 + sin(t * 10) * 0.15; c.L.mouth.scale.set(1.6, 1.2, 1); } if (mode === 'friday') c.P.rArm.rotation.x = -1.3; }, cam: mode === 'shake' ? [[0.4, 2.9, 5.6], [0, 2.0, 0.6], 0.5] : 'body' }),
  bear: (lab) => SH({ set: W => { officeBR(W); if (lab === 'YOU') youTag(W); else if (lab) brLab(W, lab); }, you: youBR, at: [0, 0.6, 0], pose: 'smug', cam: 'body' }),
  growl: (lab) => SH({ set: W => { officeBR(W, { linda: true }); if (lab) brLab(W, lab); }, you: youBR, at: [0.3, 0.9, -0.4], word: 'GRRR!', pose: 'angry armsup', upd: (t, d, c) => { c.P.mouth.scale.set(2, 3, 1); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.6; }, cam: [[1.4, 2.5, 4.6], [0.2, 1.7, -0.6], 0.4] }),
  lindaS: (mode) => SH({ set: W => { const o = officeBR(W, { fern: { tag: 'FERN' } }); return o; }, you: linda, at: [-0.3, -2.0, 0, 0], props: (W, c) => { c.P.sit(); }, pose: mode === 'notes' ? 'smug' : (mode === 'need' ? 'happy talk' : 'smug'), upd: (t, d, c) => { if (mode === 'notes') { c.P.rArm.rotation.x = -1.4 + sin(t * 14) * 0.12; c.P.head.rotation.x = 0.35; } }, cam: [[0.2, 2.6, 3.0], [-0.1, 1.85, -1.5], 0.3] }),
  fernC: (o = {}) => SH({ set: W => { const r = officeBR(W, { fern: o }); if (o.lab) brLab(W, o.lab); }, cam: [[0.85, 1.65, 0.4], [0.8, 1.4, -1.2], 0.2] }),
  stapler: SH({ set: W => { officeBR(W, { linda: true }); }, you: youBR, at: [0.3, 0.9, -0.4], props: (W, c) => { const s = stapler8(); s.position.set(0, 0.15, 0.42); s.rotation.y = PI / 2; c.P.head.add(s); return { s }; }, pose: 'gasp', upd: (t, d, c) => { c.s.position.z = 0.42 - (t % 0.5) * 0.1; c.P.mouth.scale.set(2.2, 3.4, 1); c.P.head.rotation.x = sin(t * 12) * 0.08; }, cam: 'face', ang: 0.5, r0: 2.8, r1: 2.3 }),
  hired: SH({ set: W => { officeBR(W); brLab(W, 'HIRED!'); return { cf: confetti(W, 60, 3, 4.5) }; }, you: youBR, at: [0, 0.6, 0], pose: 'happy armsup bounce', upd: (t, d, c) => c.cf(t), cam: 'body' }),
  cave: SH({ set: W => { room(W.scene, 0xf2e6c8, 0x9a9a9a); W.scene.add(box(0.9, 2.0, 0.8, 0xeeeeee, 2.4, 1.0, -2.4)); W.scene.add(box(0.5, 0.6, 0.5, 0x333333, -2.2, 1.2, -2.6)); W.scene.add(box(1.6, 1.0, 0.8, 0xc8a06a, -2.2, 0.5, -2.6)); const r = rng(3); for (let i = 0; i < 26; i++) { const a = i / 25 * PI; const b = blob(0.5 + r() * 0.25, 0x6a6a70, Math.cos(a) * 1.3, sin(a) * 1.5 + 0.1, -1.4 + (r() - 0.5) * 0.3, 0); W.scene.add(b); } W.scene.add(box(1.8, 1.4, 0.2, 0x222228, 0, 0.7, -1.6)); brLab(W, 'BREAK ROOM'); }, you: youBR, at: [0, -0.6, 0, 0], pose: 'sit happy', cam: [[0.4, 2.4, 4.6], [0, 1.2, -1.0], 0.4] }),
  salmon: (lab) => SH({ set: W => { officeBR(W); brLab(W, lab); }, you: youBR, at: [0, 0.6, 0], props: (W, c) => { const s = salmon8(); s.position.set(0.1, -0.15, 0.25); s.rotation.y = 0.3; c.P.rArm.userData.end.add(s); let st = null; if (lab === 'RAW') st = stink(W, 6); return { st }; }, pose: lab === 'RAW' ? 'sad' : 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.3; if (c.st) c.st(t, 0.4, 1.9, 1.3); }, cam: 'body' }),
  boss: SH({ set: W => { const o = officeBR(W, { fern: { tag: 'MANAGER', tie: true } }); o.F.scale.setScalar(1.7); o.F.position.x = 0.5; }, you: youBR, at: [-0.7, -0.2, 0.4], pose: 'sad', cam: [[1.1, 2.4, 3.8], [-0.1, 1.7, -0.7], 0.4] }),
  final: SH({ set: W => { officeBR(W); }, you: youBR, at: [0, 0.6, 0], pose: 'sad', cam: 'face', r0: 3.8, r1: 2.6 }),
};
videos.bearsuit = [
  { at: 0, build: br.normal('suit') }, { at: 3, build: br.bear('YOU') }, { at: 5, build: br.bear('ON SALE') }, { at: 6, build: br.bear('$9') },
  { at: 7, build: push8(W => officeBR(W), youBR) }, { at: 10, build: br.growl('') }, { at: 11, build: br.normal('shake') }, { at: 13, build: br.growl('') }, { at: 14, build: br.growl('x2') },
  { at: 15, build: br.lindaS('hi') }, { at: 17, build: br.fernC({ tag: 'FERN' }) }, { at: 19, build: br.normal('talk') }, { at: 21, build: br.stapler }, { at: 23, build: br.lindaS('notes') },
  { at: 24, build: br.normal('callback') }, { at: 26, build: br.hired }, { at: 27, build: br.lindaS('need') }, { at: 29, build: br.normal('desk') }, { at: 31, build: br.cave },
  { at: 33, build: br.normal('friday') }, { at: 35, build: br.salmon('SALMON') }, { at: 37, build: br.salmon('RAW') }, { at: 38, build: br.boss }, { at: 40, build: br.final },
];

/* =========================== APARTMENT POOL / LARRY THE HOSE (batch 8, classic) =========================== */
function youPL(o = {}) { const P = person({ shirt: 0xffd21f, pants: 0xd9342b, hair: 0x2b1a10, skin: 0xe0ac69, shoe: 0x3b6fd6, brow: 0x111111 }); P.head.add(box(0.2, 0.12, 0.05, 0x2b1a10, 0, 0.08, 0.31)); if (o.floaties) for (const A of [P.lArm, P.rArm]) A.add(cyl(0.2, 0.2, 0.2, 0xff7a1a, 10, 0, -0.25, 0)); if (o.whistle) { P.torso.add(box(0.03, 0.35, 0.02, 0xd9342b, 0, 0.65, 0.22)); P.torso.add(box(0.1, 0.06, 0.08, 0xc0c0c0, 0, 0.47, 0.25)); } return P; }
function water8(W, h, x0 = -5, x1 = 7, z0 = -3, z1 = 7) { const m = new THREE.MeshLambertMaterial({ color: 0x3fa8e8, transparent: true, opacity: 0.6 }); const w = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 1, z1 - z0), m); w.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); W.scene.add(w); w.userData.set = hh => { w.scale.y = Math.max(0.001, hh); w.position.y = hh / 2; }; w.userData.set(h); return w; }
function aptPL(W, o = {}) { room(W.scene, 0xf2e2c2, 0x9a6a4a); const C = couch(0x2e7a4a); C.position.set(-1.8, 0, -1.8); W.scene.add(C); const tv = new THREE.Group(); tv.position.set(2.2, 0, -2.4); W.scene.add(tv); tv.add(box(1.2, 0.6, 0.5, 0x6b4a2e, 0, 0.3, 0)); tv.add(box(1.4, 0.8, 0.1, 0x111111, 0, 1.05, 0)); const fr = new THREE.Group(); fr.position.set(4.2, 0, -2.2); W.scene.add(fr); fr.add(box(1.0, 2.2, 0.8, 0xf2f2f2, 0, 1.1, 0)); fr.add(box(0.05, 0.5, 0.05, 0x888888, -0.4, 1.4, 0.42)); const win = box(1.6, 1.2, 0.05, 0x9fd8ff, -0.6, 2.4, -2.88); win.material = new THREE.MeshBasicMaterial({ color: 0x9fd8ff }); W.scene.add(win); const wt = o.water != null ? water8(W, o.water) : null; return { C, tv, fr, wt }; }
function hose8(tag = false) { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.35 - i * 0.02, 0.05, 6, 16), mat(0x2e9a4a)); r.rotation.x = PI / 2; r.position.y = 0.05 + i * 0.1; g.add(r); } if (tag) { const t = nameTag('LARRY', 0.3, 0.2); t.position.set(0, 0.25, 0.42); g.add(t); } return g; }
function stream8(W) { const s = box(0.08, 0.08, 1.6, 0x9fd8ff); s.material = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.8 }); W.scene.add(s); return s; }
function canoe8(W) { const g = new THREE.Group(); g.add(box(0.8, 0.35, 3.2, 0xa0602a, 0, 0, 0)); g.add(box(0.7, 0.05, 3.0, 0x6a4020, 0, 0.16, 0)); const P = person({ shirt: 0x6a8ac8, pants: 0x333333, hair: 0x888888, skin: 0xf6dcc0, brow: 0x666666, cap: 0x2e3a5e }); P.head.add(box(0.44, 0.12, 0.05, 0x888888, 0, 0.1, 0.31)); sitPose(P); P.g.position.set(0, -0.35, 0); g.add(P.g); const t = nameTag('MR PETROV', 0.4, 0.2); t.position.set(0, 0.6, 0.22); P.torso.add(t); const pd = box(0.06, 0.06, 1.6, 0x7a4f2a); pd.rotation.x = 0.4; P.rArm.userData.end.add(pd); W.scene.add(g); return { g, P }; }
const plLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#2f7de1' });
const pl = {
  dry: (lab, pose) => SH({ set: W => { aptPL(W); plLab(W, lab); }, you: youPL, at: [0, 0.8, 0], pose, cam: 'body' }),
  hose: SH({ set: W => { const a = aptPL(W, { water: 0.25 }); return { s: stream8(W) }; }, you: youPL, at: [0.4, 1.0, -0.5], props: (W, c) => { const n = cyl(0.06, 0.06, 0.4, 0x2e9a4a, 6); n.rotation.x = PI / 2; n.position.set(0, -0.12, 0.2); c.P.rArm.userData.end.add(n); }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.2; const h = c.P.rArm.userData.end.getWorldPosition(new THREE.Vector3()); c.s.position.set(h.x, h.y - 0.3, h.z + 0.9); c.s.rotation.x = 0.5; c.s.scale.z = 1 + sin(t * 30) * 0.05; }, cam: [[1.8, 2.4, 5.2], [0.2, 1.3, 0.6], 0.4] }),
  larry: (lab) => SH({ set: W => { aptPL(W, { water: lab ? 0 : 0.15 }); const H = hose8(true); H.position.set(0, 0, 1.0); W.scene.add(H); if (lab) plLab(W, lab); }, cam: [[0.2, 1.2, 2.6], [0, 0.4, 1.0], 0.3] }),
  rise: SH({ set: W => { const a = aptPL(W, { water: 0.2 }); plLab(W, '9 HOURS'); return a; }, you: youPL, at: [0.8, 0.6, -0.3], pose: 'shock', upd: (t, d, c) => { c.wt.userData.set(lerp(0.2, 1.4, clamp(t / d))); c.C.position.y = Math.max(0, lerp(0.2, 1.4, clamp(t / d)) - 0.5); }, cam: [[2.0, 3.6, 6.0], [0.5, 1.0, -1.0], 0.4] }),
  couch: SH({ set: W => { const a = aptPL(W, { water: 1.4 }); return a; }, upd: (t, d, c) => { c.C.position.y = 0.9 + sin(t * 2) * 0.06; c.C.rotation.z = sin(t * 1.5) * 0.06; c.C.rotation.y = 0.2 + t * 0.05; }, cam: [[-0.6, 2.8, 3.0], [-1.8, 1.4, -1.6], 0.3] }),
  tv: SH({ set: W => { const a = aptPL(W, { water: 1.4 }); return a; }, upd: (t, d, c) => { }, cam: [[3.6, 2.8, 2.0], [2.2, 0.9, -2.4], 0.3] }),
  muffin: SH({ set: W => { aptPL(W, { water: 1.4 }); const k = cat(0xf28c28); k.scale.setScalar(1.6); k.position.set(4.2, 2.2, -2.1); k.rotation.y = -0.4; W.scene.add(k); const t = nameTag('MUFFIN', 0.4, 0.26); t.position.set(4.2, 2.1, -1.75); W.scene.add(t); }, cam: [[3.0, 3.5, 1.6], [4.2, 2.8, -2.1], 0.3] }),
  swim: (mode) => SH({ set: W => { const a = aptPL(W, { water: 1.4 }); if (mode === 'kids' || mode === 'money') { for (let i = 0; i < 3; i++) { const K = person({ shirt: [0xff6f91, 0x6ad36a, 0xb05be0][i], skin: [0xf1c27d, 0x8d5524, 0xf6dcc0][i], hair: [0x2b1a10, 0xd9b84a, 0x111111][i], scale: 0.62 }); K.g.position.set(-1.2 + i * 1.2, 0.25, 1.0 - (i % 2) * 0.6); W.scene.add(K.g); K.mouth.scale.set(1.8, 1.6, 1); K.lArm.rotation.z = -2.4; K.rArm.rotation.z = 2.4; } plLab(W, mode === 'kids' ? '$2 / SWIM' : '$64'); } return a; }, you: () => youPL({ floaties: true }), at: mode === 'kids' || mode === 'money' ? [1.9, 0.4, -0.3] : [0, 0.6, 0], pose: 'happy bounce', upd: (t, d, c) => { c.P.lArm.rotation.z = -0.8; c.P.rArm.rotation.z = 0.8; }, cam: mode === 'floaties' ? 'face' : [[0.6, 3.2, 5.6], [0.4, 1.4, 0.2], 0.4], r0: 3.2, r1: 2.6 }),
  guard: (lab) => SH({ set: W => { aptPL(W, { water: 1.4 }); const ch = new THREE.Group(); ch.position.set(0, 0, 0); W.scene.add(ch); for (const x of [-0.4, 0.4]) ch.add(box(0.1, 2.4, 0.1, 0xffffff, x, 1.2, 0)); ch.add(box(0.9, 0.1, 0.7, 0xffffff, 0, 2.4, 0)); plLab(W, lab); }, you: () => youPL({ whistle: true }), at: [0, 0.05, 0, 2.0], pose: 'sit smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.3; c.P.rArm.rotation.z = 0.4; }, cam: [[0.6, 4.3, 5.8], [0, 3.5, 0], 0.4] }),
  petrov: (mode) => SH({ set: W => { const a = aptPL(W, { water: 1.4 }); const K = canoe8(W); K.g.position.set(0.3, 1.5, 0.6); K.g.rotation.y = 0.5; if (mode === 'rent') plLab(W, 'RENT +$500'); return { K }; }, upd: (t, d, c) => { const P = c.K.P; c.K.g.position.y = 1.5 + sin(t * 2) * 0.05; P.rArm.rotation.x = -0.6 + sin(t * 3) * 0.4; if (mode === 'wow' || mode === 'rent') { P.mouth.scale.set(2, 2, 1); P.brow(-0.3); } else { P.mouth.scale.set(1.2, 0.6, 1); } }, cam: [[1.6, 3.9, 5.2], [0.3, 2.9, 0.6], 0.4] }),
  wow: SH({ set: W => { aptPL(W, { water: 1.4 }); const K = canoe8(W); K.g.position.set(0, 1.5, 0); const w = worldWord(W, 'WOW!', { fg: '#2f7de1' }); return { K, w }; }, upd: (t, d, c) => { c.K.P.mouth.scale.set(2, 2.5, 1); c.K.P.lArm.rotation.z = -2.4; c.K.P.brow(-0.3); const h = headPos(c.K.P); c.w.position.set(h.x + 0.5, h.y + 0.5, h.z); pulse(c.w, t, 1, 0.8); }, cam: (t, d, c, W) => camFace(W, c.K.P, t, d, { r0: 3.0, r1: 2.4 }) }),
  view: SH({ set: W => { aptPL(W, { water: 1.4 }); plLab(W, 'POOL WITH A VIEW'); const P = youPL({ floaties: true }); P.g.position.set(-0.6, 0.3, -1.8); P.g.rotation.y = PI; W.scene.add(P.g); }, cam: [[0.2, 2.4, 3.6], [-0.6, 2.0, -2.8], 0.4] }),
  final: SH({ set: W => { aptPL(W, { water: 1.75 }); }, you: () => youPL({ floaties: true }), at: [0, 0.6, 0], pose: 'sad', cam: 'face', r0: 3.4, r1: 2.3 }),
};
videos.pool = [
  { at: 0, build: pl.dry('98°', 'sad') }, { at: 1, build: pl.dry('POOL?', 'happy') }, { at: 2, build: pl.dry('POOL: $40,000', 'shock') }, { at: 4, build: pl.dry('YOU: $212', 'sad') },
  { at: 6, build: push8(W => aptPL(W), youPL) }, { at: 9, build: pl.hose }, { at: 11, build: pl.larry('') }, { at: 12, build: pl.rise }, { at: 14, build: pl.couch }, { at: 15, build: pl.tv }, { at: 17, build: pl.muffin },
  { at: 19, build: pl.swim('floaties') }, { at: 21, build: pl.swim('kids') }, { at: 24, build: pl.swim('money') }, { at: 26, build: pl.guard('WHISTLE') }, { at: 27, build: pl.guard('LIFEGUARD') },
  { at: 28, build: pl.petrov('in') }, { at: 32, build: pl.wow }, { at: 34, build: pl.petrov('rent') }, { at: 35, build: pl.view }, { at: 38, build: pl.larry('STILL RUNNING') }, { at: 39, build: pl.final },
];

/* =========================== KITE PATRICK / OAK TREE (batch 8, start at the ending) =========================== */
function youKT() { const P = person({ shirt: 0x2f7de1, pants: 0xc8a06a, hair: 0xd9342b, skin: 0xf6dcc0, shoe: 0x5a3a22, brow: 0xa02a1a }); for (const x of [-0.18, 0, 0.18]) P.head.add(box(0.12, 0.2, 0.12, 0xd9342b, x, 0.75, 0.05)); return P; }
function patrick(o = {}) { const g = new THREE.Group(); const b = box(0.7, 0.4, 0.06, 0xff7a1a, 0, 0, 0); g.add(b); g.add(box(0.5, 0.3, 0.07, 0xffa23a, 0.05, 0, 0)); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.35, 3), mat(0xff7a1a)); tl.rotation.z = PI / 2; tl.position.set(-0.5, 0, 0); g.add(tl); googly(g, 0.2, 0.06, 0.05, 0.06); g.add(box(0.12, 0.03, 0.02, 0x7a2a0a, 0.27, -0.08, 0.04)); if (o.tag) { const t = nameTag('PATRICK', 0.3, 0.2); t.position.set(-0.1, -0.05, 0.06); g.add(t); } g.scale.setScalar(o.s || 1); return g; }
function bigKite() { const g = new THREE.Group(); const k = box(1.6, 1.6, 0.06, 0xd9342b); k.rotation.z = PI / 4; g.add(k); const c1 = box(2.2, 0.06, 0.08, 0x5a3a22, 0, 0, 0.05); g.add(c1); const c2 = box(0.06, 2.2, 0.08, 0x5a3a22, 0, 0, 0.05); g.add(c2); for (let i = 0; i < 4; i++) g.add(box(0.2, 0.12, 0.04, 0xffd21f, 0, -1.3 - i * 0.35, 0)); return g; }
function oak8(W, x = 0, z = -1.5) { const g = new THREE.Group(); g.position.set(x, 0, z); W.scene.add(g); g.add(box(0.9, 3.4, 0.9, 0x6a4020, 0, 1.7, 0)); for (const [bx, by] of [[-1, 3.0], [1, 3.1]]) { const br2 = box(1.6, 0.25, 0.25, 0x6a4020, bx * 0.8, by, 0); br2.rotation.z = -bx * 0.4; g.add(br2); } const r = rng(12); for (let i = 0; i < 16; i++) g.add(blob(1.0 + r() * 0.4, [0x3f9e3f, 0x2e8a3a, 0x4fb04f][i % 3], (r() - 0.5) * 4.0, 3.8 + r() * 2.2, (r() - 0.5) * 2.4 - 0.6, 0)); return g; }
function string8(W) { const s = box(0.015, 0.015, 1, 0xffffff); s.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); W.scene.add(s); s.userData.between = (a, b) => { const d = new THREE.Vector3().subVectors(b, a); s.position.copy(a).addScaledVector(d, 0.5); s.scale.z = d.length(); s.lookAt(b); }; return s; }
function ruth() { const P = person({ shirt: 0x3a3a3a, pants: 0x3a3a3a, hair: 0x5a3a22, skin: 0xe0ac69, shoe: 0x111111, longHair: true }); P.torso.add(box(0.74, 0.08, 0.44, 0xffd21f, 0, 0.3, 0)); P.torso.add(box(0.74, 0.08, 0.44, 0xffd21f, 0, 0.6, 0)); P.head.add(box(0.7, 0.2, 0.7, 0xffd21f, 0, 0.68, 0)); P.head.add(box(0.5, 0.06, 0.25, 0xffd21f, 0, 0.6, 0.42)); const t = nameTag('RUTH', 0.26, 0.17); t.position.set(-0.17, 0.75, 0.23); P.torso.add(t); return P; }
function fireTruck(W) { const g = new THREE.Group(); W.scene.add(g); g.add(box(2.2, 1.6, 6, 0xd9342b, 0, 1.2, 0)); g.add(box(2.2, 1.0, 1.6, 0xd9342b, 0, 2.5, 2.1)); const w = box(2.0, 0.6, 0.05, 0x9fd8ff, 0, 2.6, 2.92); g.add(w); for (const [x, z] of [[-1.1, 1.8], [1.1, 1.8], [-1.1, -1.8], [1.1, -1.8]]) { const wh = cyl(0.45, 0.45, 0.3, 0x222222, 10, x, 0.45, z); wh.rotation.z = PI / 2; g.add(wh); } const lad = new THREE.Group(); lad.position.set(0, 2.1, -1.5); g.add(lad); for (const x of [-0.3, 0.3]) lad.add(box(0.08, 0.08, 5.5, 0xcccccc, x, 0, 2.6)); for (let i = 0; i < 12; i++) lad.add(box(0.6, 0.06, 0.06, 0xcccccc, 0, 0, 0.3 + i * 0.45)); lad.rotation.x = -0.75; const l = box(0.4, 0.2, 0.3, 0x2a6aff, 0, 3.1, 2.2); l.material = new THREE.MeshBasicMaterial({ color: 0x2a6aff }); g.add(l); return g; }
function yardKT(W) { outside(W.scene); oak8(W); }
const ktLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#ff7a1a' });
const treeCam = [[0.6, 5.1, 4.8], [-0.1, 4.7, -0.8], 0.4];
const kt = {
  stuck: (lab, o = {}) => SH({ set: W => { yardKT(W); if (lab) ktLab(W, lab); let K = null; if (o.patrick) { K = patrick({ tag: o.tag }); K.position.set(0.85, 4.35, -0.3); K.rotation.z = 0.3; W.scene.add(K); } const hs = o.hearts ? floatHearts(W, 3, 0.85, 4.7, -0.3) : null; return { K, hs }; }, you: youKT, at: [-0.4, -0.5, 0.1, 3.25], pose: o.pose || 'sad', upd: (t, d, c) => { c.P.lLeg.rotation.x = -0.4; c.P.rLeg.rotation.x = 0.3; if (c.hs) c.hs(t); if (c.K) c.K.rotation.z = 0.3 + sin(t * 3) * 0.05; }, cam: treeCam }),
  hold: (lab, o = {}) => SH({ set: W => { outside(W.scene); oak8(W, -3.5, -4); if (lab) ktLab(W, lab); const K = patrick({ tag: o.tag }); K.position.set(0.55, 1.5, 0.6); W.scene.add(K); let ps = null; if (o.price) { ps = priceSprite('$4', 0.3); ps.position.set(0.9, 2.1, 0.7); W.scene.add(ps); } return { K }; }, you: youKT, at: [-0.2, 0.4, 0.2], pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.0; c.P.rArm.rotation.z = -0.3; c.K.rotation.z = sin(t * 2) * 0.08; if (o.close) c.P.g.visible = false; }, cam: o.close ? [[1.5, 1.8, 2.3], [0.55, 1.5, 0.6], 0.2] : 'body' }),
  fly: (mode) => SH({ set: W => { outside(W.scene); oak8(W, 2.2, -3); const K = patrick(); W.scene.add(K); const s = string8(W); if (mode === 'wind') ktLab(W, 'WIND: 3 MPH'); if (mode === 'two') ktLab(W, '2 SECONDS'); return { K, s }; }, you: youKT, at: [-0.4, 0.8, 0.4], pose: mode === 'two' ? 'gasp' : 'run happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.2; const k = clamp(t / d); let p; if (mode === 'wind') p = new THREE.Vector3(-0.6 + k * 0.4, 1.4 + sin(t * 4) * 0.3, -0.5); else p = new THREE.Vector3(lerp(-0.2, 2.0, k), 2.0 + sin(k * PI) * 2.0 + k * 2.0, lerp(-0.5, -2.8, k)); c.K.position.copy(p); c.K.rotation.z = sin(t * 6) * 0.3; const h = c.P.rArm.userData.end.getWorldPosition(new THREE.Vector3()); c.s.userData.between(h, p); }, cam: [[0.6, 2.9, 7.6], [0.4, 2.4, -0.6], 0.5] }),
  inTree: SH({ set: W => { yardKT(W); const K = patrick({ tag: true }); K.position.set(0.85, 4.35, -0.3); K.rotation.z = 0.3; W.scene.add(K); }, cam: [[1.4, 4.5, 2.0], [0.85, 4.35, -0.3], 0.3] }),
  big: (mode) => SH({ set: W => { outside(W.scene); oak8(W, -3.5, -4); const B = bigKite(); B.position.set(0.9, 2.6, -0.6); W.scene.add(B); const s = string8(W); if (mode === 'buy') ktLab(W, 'BIGGER KITE'); if (mode === 'belt') ktLab(W, 'TIED TO BELT'); return { B, s }; }, you: youKT, at: [-0.3, 0.6, 0.3], pose: mode === 'buy' ? 'happy' : 'smug', upd: (t, d, c, W) => { c.B.rotation.z = sin(t * 2) * 0.06; const a = c.P.torso.localToWorld(new THREE.Vector3(0, 0.05, 0.25)); c.s.userData.between(a, new THREE.Vector3(0.9, 2.6, -0.6)); c.P.rArm.rotation.x = mode === 'buy' ? -2.6 : 0; }, cam: [[0.6, 2.4, 6.2], [0.3, 1.9, -0.2], 0.4] }),
  lift: (mode) => SH({ w: { sky: 0x9fc8e8 }, set: W => { outside(W.scene); oak8(W, 4, -5); W.scene.add(fence(-0.5, -8, 8)); let D = null; if (mode === 'doyle') { D = person({ shirt: 0x6ad36a, pants: 0x3a3a5a, hair: 0x888888, skin: 0xf1c27d, cap: 0x2e7a4a }); D.g.position.set(0.8, 0, -2.4); W.scene.add(D.g); const t = nameTag('MR DOYLE', 0.36, 0.2); t.position.set(0, 0.6, 0.22); D.torso.add(t); const mw = new THREE.Group(); mw.position.set(0.8, 0, -1.4); W.scene.add(mw); mw.add(box(0.7, 0.35, 0.8, 0xd9342b, 0, 0.3, 0)); mw.add(box(0.05, 0.9, 0.05, 0x333333, 0, 0.8, -0.5)); D.lArm.rotation.x = D.rArm.rotation.x = -1.0; } const B = bigKite(); W.scene.add(B); const s = string8(W); if (mode === 'wind') ktLab(W, 'WIND: 40 MPH'); return { B, s, D }; }, you: youKT, at: [0, 0.6, 0, 0], pose: 'shock', upd: (t, d, c) => { const P = c.P; const k = clamp(t / d); const y = mode === 'wind' ? k * 1.8 : (mode === 'doyle' ? 3.0 : 3.8) + sin(t * 3) * 0.2; P.g.position.y = y; P.g.position.z = mode === 'doyle' ? -1.0 : (mode === 'fence' ? lerp(1.5, -1.5, k) : 0.6); P.g.rotation.z = sin(t * 4) * 0.15; P.lArm.rotation.z = -2.6; P.rArm.rotation.z = 2.6; P.lLeg.rotation.x = sin(t * 10) * 0.6; P.rLeg.rotation.x = -sin(t * 10) * 0.6; c.B.position.set(P.g.position.x + 0.3, y + 3.6, P.g.position.z - 0.6); c.B.rotation.z = sin(t * 6) * 0.2; c.s.userData.between(P.torso.localToWorld(new THREE.Vector3(0, 0.05, 0.25)), c.B.position.clone()); if (c.D) { c.D.head.rotation.x = -0.6; c.D.mouth.scale.set(1.6, 2.5, 1); } }, cam: (t, d, c, W) => { const p = c.P.g.position; if (mode === 'doyle') look(W.camera, [1.6, 1.4, 5.8], [0.5, 3.3, -1.4]); else look(W.camera, [p.x + 0.4, p.y + 2.2, p.z + 6.8], [p.x, p.y + 2.2, p.z]); } }),
  truck: SH({ set: W => { yardKT(W); const T = fireTruck(W); T.position.set(2.6, 0, 1.0); T.rotation.y = -0.4; return { T }; }, upd: (t, d, c) => { c.T.position.x = lerp(5, 2.6, clamp(t / (d * 0.6))); }, cam: [[1.0, 3.4, 10.5], [0.8, 2.8, -0.5], 0.5] }),
  ruth: (mode) => SH({ set: W => { yardKT(W); const T = fireTruck(W); T.visible = !(mode === 'leave' || mode === 'lunch'); T.position.set(2.6, 0, 1.0); T.rotation.y = -0.4; let K = null; if (mode !== 'climb' && mode !== 'hi') { K = patrick({ tag: true }); W.scene.add(K); } if (mode === 'lunch') ktLab(W, 'LUNCH BREAK'); return { K }; }, you: ruth, at: mode === 'climb' ? [0.2, 0.0, PI, 0] : [0.6, 1.4, -0.4], pose: mode === 'climb' ? '' : (mode === 'leave' || mode === 'lunch' ? 'walk happy' : 'happy'), upd: (t, d, c) => { const P = c.P; if (mode === 'climb') { P.g.position.y = lerp(0.6, 2.4, clamp(t / d)); P.lArm.rotation.x = -2.6 + sin(t * 8) * 0.3; P.rArm.rotation.x = -2.6 - sin(t * 8) * 0.3; P.lLeg.rotation.x = sin(t * 8) * 0.5; } if (c.K) { P.rArm.rotation.x = -1.4; c.K.position.copy(P.rArm.userData.end.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 0.1, 0.25)); } if (mode === 'leave' || mode === 'lunch') { P.g.position.x = 0.6 - t * 0.6; P.g.rotation.y = -0.9; } }, cam: mode === 'climb' ? [[-1.6, 3.2, 5.0], [0.2, 2.8, 0.0], 0.4] : (mode === 'hi' || mode === 'save' ? 'body' : [[0.8, 2.4, 6.6], [-0.5, 1.6, 0.6], 0.4]) }),
  final: SH({ set: W => { yardKT(W); }, you: youKT, at: [-0.4, -0.5, 0.1, 3.25], pose: 'sad', cam: 'face', r0: 3.6, r1: 2.6 }),
};
videos.kite = [
  { at: 0, build: kt.stuck('') }, { at: 2, build: kt.stuck('EARLIER...') }, { at: 3, build: kt.hold('') }, { at: 5, build: kt.hold('', { tag: true, close: true }) }, { at: 6, build: kt.hold('', { tag: true, price: true }) }, { at: 7, build: kt.hold('ON SALE', { tag: true, price: true }) },
  { at: 8, build: kt.fly('wind') }, { at: 10, build: kt.fly('two') }, { at: 12, build: kt.inTree },
  { at: 14, build: push8(W => { outside(W.scene); oak8(W, -3.5, -4); }, youKT) }, { at: 17, build: kt.big('buy') }, { at: 19, build: kt.big('belt') }, { at: 21, build: kt.lift('wind') }, { at: 23, build: kt.lift('fly') }, { at: 24, build: kt.lift('fence') }, { at: 25, build: kt.lift('doyle') },
  { at: 27, build: kt.stuck('', { patrick: true, pose: 'shock' }) }, { at: 28, build: kt.stuck('', { patrick: true, tag: true }) }, { at: 29, build: kt.stuck('', { patrick: true, tag: true, hearts: true }) },
  { at: 30, build: kt.truck }, { at: 31, build: kt.ruth('hi') }, { at: 32, build: kt.ruth('climb') }, { at: 33, build: kt.ruth('save') }, { at: 34, build: kt.ruth('leave') }, { at: 35, build: kt.ruth('lunch') }, { at: 36, build: kt.final },
];

/* =========================== PET ROCK GERALD (batch 8, time skips) =========================== */
function youRK() { const P = person({ shirt: 0x8e6bbf, pants: 0x5a6a3a, hair: 0x111111, skin: 0xc68642, shoe: 0xf2f2f2, brow: 0x111111, bun: true }); P.head.add(box(0.3, 0.06, 0.04, 0x111111, 0, 0.08, 0.31)); return P; }
function desmond8(o = {}) { const g = new THREE.Group(); const b = blob(0.22, 0x8a8a8e, 0, 0.16, 0, 0); b.scale.set(1.25, 0.8, 1); g.add(b); googly(g, -0.08, 0.24, 0.17, 0.05); googly(g, 0.08, 0.24, 0.17, 0.05); if (o.tag) { const t = nameTag("DESMOND", 0.24, 0.14); t.position.set(0, 0.08, 0.24); g.add(t); } g.scale.setScalar(o.s || 1); return g; }
function dogPose(P, t, mv = 0) { P.g.rotation.order = 'YXZ'; P.g.rotation.x = PI / 2; P.g.position.y = 0.95 + Math.abs(sin(t * 10)) * 0.04 * mv; for (const L of [P.lLeg, P.rLeg, P.lArm, P.rArm]) { L.rotation.x = -PI / 2; L.rotation.z = 0; } if (mv) { P.lLeg.rotation.x += sin(t * 10) * 0.4; P.rLeg.rotation.x -= sin(t * 10) * 0.4; P.lArm.rotation.x -= sin(t * 10) * 0.4; P.rArm.rotation.x += sin(t * 10) * 0.4; } P.head.rotation.x = -PI / 2 + 0.2; }
function trophy8() { const g = new THREE.Group(); g.add(box(0.3, 0.1, 0.3, 0x5a3a22, 0, 0.05, 0)); g.add(box(0.06, 0.2, 0.06, 0xffc21f, 0, 0.2, 0)); g.add(cyl(0.2, 0.1, 0.3, 0xffc21f, 10, 0, 0.45, 0)); for (const s of [-1, 1]) g.add(box(0.05, 0.15, 0.05, 0xffc21f, s * 0.24, 0.48, 0)); return g; }
function bone8() { const g = new THREE.Group(); g.add(box(0.3, 0.07, 0.07, 0xd9a066)); for (const x of [-0.16, 0.16]) for (const y of [-0.04, 0.04]) g.add(blob(0.05, 0xd9a066, x, y, 0)); return g; }
function aptRK(W) { room(W.scene, 0xe8d8f0, 0x9a7a5a); const C = couch(0xd9a066); C.position.set(-1.5, 0, -1.9); W.scene.add(C); }
function parkRK(W) { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); W.scene.add(fence(-5, -12, 12)); for (const [x, z] of [[-4, -3], [4.5, -3.5]]) W.scene.add(tree(x, z, 1.3)); }
function showRK(W) { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); const b = new THREE.Group(); b.position.set(0, 0, -3.5); W.scene.add(b); for (const x of [-3, 3]) b.add(box(0.15, 3.4, 0.15, 0xffffff, x, 1.7, 0)); b.add(plane(6, 0.8, chunkyText('DOG SHOW', 1200, 160, '#3b6fd6', '#fff', 130), 0, 3.2, 0, false)); W.scene.add(box(9, 0.04, 6, 0x4aa84a, 0, 0.02, -0.5)); const ds = []; for (const [x, c] of [[-2.6, 0xa86b32], [-1.6, 0xffffff], [2.0, 0x333333], [3.0, 0xd9a066]]) { const d = dog(c); d.position.set(x, 0, -2.2); W.scene.add(d); ds.push(d); } return ds; }
const rkLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#6a6a70' });
const lowCam = (x = 0, z = 0.8) => [[x + 1.2, 1.9, z + 3.6], [x, 0.8, z], 0.4];
const rk = {
  apt: (lab, pose) => SH({ set: W => { aptRK(W); if (lab) rkLab(W, lab); }, you: youRK, at: [0, 0.8, 0], pose, cam: 'body' }),
  landlord: SH({ set: W => { aptRK(W); }, you: () => { const P = person({ shirt: 0x555a60, pants: 0x333333, hair: 0x888888, skin: 0xf1c27d, brow: 0x666666 }); P.head.add(box(0.5, 0.1, 0.04, 0x111111, 0, 0.36, 0.31)); return P; }, at: [0, 0.6, 0], props: (W, c) => { const s = signPost('NO PETS', { pole: 0.8 }); s.position.set(0, -0.1, 0.2); s.rotation.x = -PI / 2 + 0.1; c.P.rArm.userData.end.add(s); }, pose: 'angry', upd: (t, d, c) => { c.P.rArm.rotation.x = -PI / 2; }, cam: 'body' }),
  rock: (o = {}) => SH({ set: W => { aptRK(W); const G = desmond8({ tag: o.tag, s: 1.6 }); G.position.set(0, 1.0, 0.6); W.scene.add(G); W.scene.add(box(0.9, 1.0, 0.6, 0x7a4f2a, 0, 0.5, 0.6)); if (o.cush) W.scene.add(box(0.6, 0.1, 0.5, 0xd9342b, 0, 1.03, 0.6)); if (o.price) { const p = priceSprite('75¢', 0.3); p.position.set(0.45, 1.65, 0.6); W.scene.add(p); } if (o.lab) rkLab(W, o.lab); }, cam: [[0.3, 1.9, 3.3], [0, 1.3, 0.6], 0.3] }),
  holdRock: (lab) => SH({ set: W => { parkRK(W); if (lab) rkLab(W, lab); }, you: youRK, at: [0, 0.6, 0], props: (W, c) => { const G = desmond8({ tag: true }); G.position.set(0, -0.3, 0.1); c.P.rArm.userData.end.add(G); }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.3; }, cam: 'body' }),
  throw: SH({ set: W => { parkRK(W); rkLab(W, 'DAY 1'); const G = desmond8(); W.scene.add(G); return { G }; }, you: youRK, at: [-1.2, 1.0, 0.4], pose: 'happy', upd: (t, d, c) => { const k = clamp(t / (d * 0.7)); c.P.rArm.rotation.x = lerp(-2.8, -0.6, clamp(t / 0.3)); c.G.position.set(lerp(-0.8, 2.5, k), 2.3 + sin(k * PI) * 1.5 - k * 2.3, lerp(1.0, -2.0, k)); c.G.rotation.z = -t * 6; }, cam: [[-0.3, 2.5, 6.6], [-0.1, 1.5, -0.5], 0.4] }),
  waiting: SH({ set: W => { parkRK(W); const G = desmond8(); G.position.set(2.5, 0, -2.0); W.scene.add(G); }, you: youRK, at: [0.0, 1.2, PI - 0.3], pose: 'sad', cam: [[1.4, 2.4, 5.2], [0.8, 0.8, -1.0], 0.4] }),
  crawl: (mode) => SH({ set: W => { parkRK(W); if (mode === 'four') rkLab(W, 'DAY 4'); let G = null; if (mode === 'four') { G = desmond8(); G.position.set(0.3, 0, -1.2); W.scene.add(G); } return { G }; }, you: youRK, at: [0, 0.5, PI * 0.95], props: (W, c) => { if (mode === 'mouth') { const G = desmond8({ tag: true }); G.position.set(0, 0.0, 0.42); c.P.head.add(G); } }, upd: (t, d, c) => { dogPose(c.P, t, 1); c.P.g.position.z = 0.5 - t * 0.3; if (mode === 'mouth') { c.P.mouth.scale.set(2, 2, 1); } }, cam: (t, d, c, W) => { const p = c.P.g.position; look(W.camera, [p.x + 1.8, 2.3, p.z - 5.0], [p.x, 0.8, p.z - 1.0]); } }),
  leash: (lab) => SH({ set: W => { parkRK(W); if (lab) rkLab(W, lab); const bn = new THREE.Group(); bn.position.set(1.2, 0, -1.0); W.scene.add(bn); bn.add(box(1.6, 0.1, 0.5, 0x8a5a2a, 0, 0.6, 0)); for (const x of [-0.7, 0.7]) bn.add(box(0.1, 0.6, 0.4, 0x555555, x, 0.3, 0)); const G = desmond8({ tag: true, s: 1.2 }); G.position.set(1.2, 0.65, -1.0); W.scene.add(G); const s = string8(W); s.material.color.set(0xd9342b); return { G, s }; }, you: youRK, at: [-0.6, 0.4, 0.6], props: (W, c) => { c.P.head.add(box(0.66, 0.1, 0.66, 0xd9342b, 0, -0.02, 0)); }, upd: (t, d, c) => { dogPose(c.P, t, 0); c.P.head.rotation.x = -PI / 2 + 0.6; const a = c.P.head.localToWorld(new THREE.Vector3(0.3, 0, 0)); c.s.userData.between(a, new THREE.Vector3(1.2, 0.85, -0.85)); c.P.mouth.scale.set(1.8, 1.2, 1); }, cam: [[1.4, 2.6, 5.4], [0.2, 0.9, -0.3], 0.4] }),
  show: (mode) => SH({ set: W => { const ds = showRK(W); if (mode === 'enter') rkLab(W, 'DAY 30'); if (mode === 'win') rkLab(W, '1ST PLACE'); const cf = mode === 'win' ? confetti(W, 60, 3, 4) : null; let G = null; if (mode === 'enter') { G = desmond8({ tag: true }); G.position.set(1.0, 0, 0.6); W.scene.add(G); } return { ds, cf }; }, you: youRK, at: [-0.4, 0.4, 0.6], props: (W, c) => { if (mode === 'fetch') { const st = box(0.06, 0.06, 0.7, 0x7a4f2a); st.rotation.y = PI / 2; st.position.set(0, 0.1, 0.4); c.P.head.add(st); } if (mode === 'win') c.P.torso.add(box(0.2, 0.3, 0.02, 0x3b6fd6, 0, 0.5, 0.23)); }, upd: (t, d, c) => { const P = c.P; if (c.cf) c.cf(t); c.ds.forEach((g, i) => g.userData.tail && (g.userData.tail.rotation.y = sin(t * 12 + i) * 0.6)); if (mode === 'sit') { P.g.rotation.set(0, 0.6, 0); P.sit(); P.g.position.y = 0.0; P.lArm.rotation.x = P.rArm.rotation.x = -1.4; P.mouth.scale.set(1.8, 1.4, 1); } else if (mode === 'roll') { dogPose(P, t, 0); P.g.rotation.z = t * 6; P.g.position.y = 0.6; } else { dogPose(P, t, mode === 'fetch' ? 1 : 0); P.g.rotation.y = mode === 'fetch' ? 0.6 : 0.4; if (mode === 'fetch') P.g.position.x = -0.4 + t * 0.4; P.mouth.scale.set(1.8, 1.4, 1); } }, cam: [[1.4, 2.4, 5.4], [-0.1, 0.9, -0.2], 0.4] }),
  podium: SH({ set: W => { showRK(W); const pd = box(1.0, 0.6, 0.8, 0xffffff, 0.6, 0.3, 0.2); W.scene.add(pd); W.scene.add(plane(0.4, 0.4, chunkyText('1', 200, 200, '#ffffff', '#ffc21f', 180), 0.6, 0.3, 0.61, false)); const G = desmond8({ tag: true, s: 1.3 }); G.position.set(0.6, 0.6, 0.1); W.scene.add(G); const T = trophy8(); T.position.set(0.95, 0.6, 0.25); W.scene.add(T); rkLab(W, 'TROPHY'); }, you: youRK, at: [-2.4, 0.4, 0.4], upd: (t, d, c) => { dogPose(c.P, t, 0); c.P.mouth.scale.set(1.2, 0.6, 1); c.P.brow(0.35); }, cam: [[0.2, 2.0, 4.2], [0.0, 0.9, 0.2], 0.3] }),
  biscuit: (fin) => SH({ set: W => { showRK(W); if (!fin) rkLab(W, 'BISCUIT'); }, you: youRK, at: [0, 0.6, 0.5], props: (W, c) => { if (!fin) { const b = bone8(); b.position.set(0, 0.12, 0.38); c.P.head.add(b); } }, upd: (t, d, c) => { dogPose(c.P, t, 0); c.P.mouth.scale.set(1.2, 0.6, 1); c.P.brow(0.35); }, cam: (t, d, c, W) => { const h = headPos(c.P); const r = lerp(fin ? 3.2 : 2.6, fin ? 1.9 : 2.2, ease(t / d)); look(W.camera, [h.x + 0.3, h.y + 0.25, h.z + r], [h.x, h.y - 0.05, h.z]); } }),
};
videos.rock = [
  { at: 0, build: rk.apt('NO DOGS', 'sad') }, { at: 1, build: rk.landlord }, { at: 3, build: rk.rock({}) }, { at: 5, build: rk.rock({ tag: true }) }, { at: 6, build: rk.rock({ tag: true, lab: 'GRAY' }) }, { at: 7, build: rk.rock({ tag: true, cush: true }) }, { at: 8, build: rk.rock({ tag: true, price: true }) },
  { at: 10, build: push8(W => aptRK(W), youRK) }, { at: 13, build: rk.holdRock('FETCH?') }, { at: 15, build: rk.throw }, { at: 17, build: rk.waiting }, { at: 18, build: rk.crawl('four') }, { at: 21, build: rk.crawl('mouth') },
  { at: 22, build: rk.leash('DAY 10') }, { at: 24, build: rk.leash('') }, { at: 26, build: rk.show('enter') }, { at: 30, build: rk.show('fetch') }, { at: 31, build: rk.show('sit') }, { at: 32, build: rk.show('roll') }, { at: 33, build: rk.show('win') },
  { at: 35, build: rk.podium }, { at: 37, build: rk.biscuit(false) }, { at: 39, build: rk.biscuit(true) },
];

/* =========================== SHOPPING CART WANDA (batch 8, normal people vs you) =========================== */
function youCR(o = {}) { const P = person({ shirt: 0xd9342b, pants: 0x3b6fd6, hair: 0xd9b84a, skin: 0xf0c8a0, shoe: 0x222222, brow: 0x8a6a2a, longHair: true }); if (o.helmet) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 6, 0, PI * 2, 0, PI / 2), new THREE.MeshLambertMaterial({ color: 0xbfe8c0, transparent: true, opacity: 0.75, flatShading: true })); b.position.y = 0.55; P.head.add(b); P.head.add(box(0.15, 0.06, 0.15, 0x6ad36a, 0.1, 0.85, 0)); } return P; }
function wanda(o = {}) { const c = cart(); if (o.tag !== false) { const t = nameTag('WANDA', 0.4, 0.26); t.position.set(0, 0.95, 0.56); c.add(t); } return c; }
function rideCart(W, o = {}) { const C = wanda(o); W.scene.add(C); const P = youCR(o); sitPose(P); P.g.scale.setScalar(0.75); P.g.position.set(0, 0.35, -0.05); P.g.userData.y0 = 0.35; C.add(P.g); if (o.dryer) { const d = new THREE.Group(); d.add(box(0.12, 0.25, 0.12, 0xff6f91, 0, 0, 0)); d.add(box(0.14, 0.14, 0.3, 0xff6f91, 0, 0.12, -0.15)); d.position.set(0, -0.15, 0.1); d.rotation.x = PI; P.rArm.userData.end.add(d); } return { C, P }; }
function lotCR(W) { W.scene.add(box(60, 0.2, 60, 0x6a6e74, 0, -0.1, 0)); const b = new THREE.Group(); b.position.set(0, 0, -7); W.scene.add(b); b.add(box(14, 4, 3, 0xf2f2f2, 0, 2, 0)); b.add(plane(6, 0.9, chunkyText('SUPERMARKET', 1200, 180, '#2e9a4a', '#fff', 140), 0, 3.3, 1.52, false)); for (let x = -5; x <= 5; x += 2.2) { const dr = box(1.6, 2.4, 0.05, 0x9fd8ff, x, 1.2, -5.48); W.scene.add(dr); } W.scene.add(sunSprite()); const cor = new THREE.Group(); cor.position.set(-2.5, 0, -2.5); W.scene.add(cor); for (const x of [-0.6, 0.6]) cor.add(box(0.08, 1.0, 2.4, 0xcccccc, x, 0.5, 0)); return cor; }
function hwyCR(W) { W.scene.add(box(200, 0.2, 60, 0x7ac84c, 0, -0.1, 0)); W.scene.add(box(200, 0.05, 8, 0x444a50, 0, 0.02, 0)); for (let x = -100; x < 100; x += 4) W.scene.add(box(2, 0.06, 0.15, 0xffffff, x, 0.03, 0)); for (let x = -60; x < 60; x += 9) W.scene.add(tree(x, -7, 1.3)); W.scene.add(sunSprite()); }
function bus8() { const g = new THREE.Group(); g.add(box(8, 2.6, 2.4, 0xffc21f, 0, 1.6, 0)); for (let x = -3.2; x <= 2.4; x += 1.1) g.add(box(0.8, 0.7, 2.45, 0x9fd8ff, x, 2.2, 0)); for (const x of [-2.6, 2.6]) for (const z of [-1.2, 1.2]) { const w = cyl(0.45, 0.45, 0.3, 0x222222, 10, x, 0.45, z); w.rotation.x = PI / 2; g.add(w); } return g; }
function dale() { const P = person({ shirt: 0x1e2a4a, pants: 0x1e2a4a, hair: 0x5a3a22, skin: 0xe0ac69, shoe: 0x111111, cap: 0x1e2a4a, brow: 0x3a2414 }); P.head.add(box(0.4, 0.1, 0.05, 0x5a3a22, 0, 0.12, 0.31)); P.torso.add(box(0.12, 0.14, 0.02, 0xffd21f, 0.18, 0.62, 0.215)); const t = nameTag('DALE', 0.24, 0.16); t.position.set(-0.17, 0.6, 0.22); P.torso.add(t); return P; }
function bev() { const P = person({ shirt: 0xb05be0, pants: 0xb05be0, dress: true, hair: 0xeeeeee, bun: true, skin: 0xf0c8a0, shoe: 0xffffff, brow: 0xcccccc }); P.head.add(box(0.5, 0.1, 0.04, 0x111111, 0, 0.36, 0.31)); const t = nameTag('BEV', 0.24, 0.16); t.position.set(0, 0.6, 0.22); P.torso.add(t); const wk = new THREE.Group(); wk.position.set(0, 0, 0.55); for (const x of [-0.3, 0.3]) for (const z of [-0.2, 0.2]) wk.add(box(0.04, 0.9, 0.04, 0xcccccc, x, 0.45, z)); wk.add(box(0.64, 0.04, 0.04, 0xcccccc, 0, 0.9, -0.2)); for (const x of [-0.3, 0.3]) wk.add(box(0.04, 0.04, 0.44, 0xcccccc, x, 0.9, 0)); P.g.add(wk); P.lArm.rotation.x = P.rArm.rotation.x = -0.7; return P; }
const crLab = (W, t, y) => camLabel(W, t, { bg: '#ffffff', fg: '#2e9a4a', y: y ?? 0.6 });
const sideCam = (x, y = 2.2, dist = 6.5, ty = 1.0) => (t, d, c, W) => look(W.camera, [x(t) + 0.5, y, dist], [x(t), ty, 0]);
const cr = {
  normal: (mode) => SH({ set: W => { const cor = lotCR(W); normalTag(W); const C = cart(); W.scene.add(C); if (mode === 'gas') { const pm = new THREE.Group(); pm.position.set(1.0, 0, -0.4); W.scene.add(pm); pm.add(box(0.6, 1.6, 0.5, 0xd9342b, 0, 0.8, 0)); pm.add(box(0.4, 0.3, 0.02, 0x111111, 0, 1.25, 0.26)); C.visible = false; crLab(W, 'GAS', 0.42); } if (mode === 'car') { C.visible = false; const k = openCar(0x9aa0a6); k.position.set(0.6, 0, -0.6); k.rotation.y = -0.5; W.scene.add(k); crLab(W, 'A CAR', 0.42); } if (mode === 'race') { C.visible = false; crLab(W, 'RACE CARS', 0.42); const k = openCar(0x3b6fd6); k.position.set(1.2, 0, -0.8); W.scene.add(k); } return { C }; }, you: suitGuy, at: [-0.6, 0.8, 0.3], pose: mode === 'return' ? 'walk smug' : 'smug', upd: (t, d, c) => { if (mode === 'return') { c.P.g.position.z = 0.8 - t * 0.4; c.C.position.set(-0.6, 0, c.P.g.position.z - 1.1); c.C.rotation.y = 0; c.P.g.rotation.y = PI; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.3; } }, cam: [[1.2, 2.6, 5.4], [-0.3, 1.2, -0.4], 0.4] }),
  hug: (lab) => SH({ set: W => { lotCR(W); youTag(W); const C = wanda(); C.position.set(0.4, 0, 0.6); C.rotation.y = -1.2; W.scene.add(C); const hs = floatHearts(W, 3, 0.2, 2.6, 0.6); let w = null; if (lab === 'squeak') { w = worldWord(W, 'SQUEAK!', { fg: '#2e9a4a', size: 0.26 }); w.position.set(-0.2, 1.7, 1.0); } return { hs, C, w }; }, you: youCR, at: [-0.6, 0.6, 0.4], pose: 'happy', upd: (t, d, c) => { c.hs(t); if (lab) c.P.g.visible = false; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.3; if (c.w) pulse(c.w, t, 1, 0.5); }, cam: lab === 'tag' ? [[-1.7, 1.3, 2.2], [0.3, 0.6, 0.6], 0.3] : (lab === 'squeak' ? [[-1.4, 1.2, 3.0], [0.2, 0.6, 0.6], 0.3] : [[0.8, 2.6, 6.2], [0, 1.3, 0.4], 0.4]) }),
  driveLot: SH({ set: W => { lotCR(W); const R = rideCart(W); return R; }, upd: (t, d, c) => { c.C.position.set(-1 + t * 0.8, 0, 0.5); c.C.rotation.y = PI / 2; pose8(c.P, 'happy', t); c.C.rotation.z = sin(t * 20) * 0.02; }, cam: (t, d, c, W) => look(W.camera, [c.C.position.x + 0.6, 2.4, 4.6], [c.C.position.x, 1.1, 0.5]) }),
  hwy: (mode) => SH({ set: W => { hwyCR(W); const R = rideCart(W, { helmet: mode !== 'hwy', dryer: ['dryer', 'cord', 'speed', 'bus'].includes(mode) }); R.C.position.set(0, 0, 1.8); R.C.rotation.y = PI / 2; let B = null, s = null; if (mode === 'bus') { B = bus8(); B.position.set(-2, 0, -2); W.scene.add(B); } if (mode === 'cord') { s = string8(W); s.material.color.set(0x111111); crLab(W, 'CORD: 2 MILES'); } if (mode === 'speed') crLab(W, '40 MPH'); if (mode === 'hwy') crLab(W, 'HIGHWAY'); if (mode === 'you') youTag(W); if (mode === 'bowlL') crLab(W, 'SALAD BOWL'); const lines = []; if (mode === 'speed' || mode === 'bus') for (let i = 0; i < 6; i++) { const l = box(0.8, 0.03, 0.03, 0xffffff); W.scene.add(l); lines.push(l); } return { ...R, B, s, lines }; }, upd: (t, d, c) => { const x = t * (mode === 'speed' || mode === 'bus' ? 6 : 2); c.C.position.x = x; c.C.rotation.z = sin(t * 25) * 0.02; pose8(c.P, mode === 'speed' || mode === 'bus' ? 'shock' : 'happy', t); if (c.P.rArm.userData.end.children.length > 1) { c.P.rArm.rotation.x = -0.4; c.P.rArm.rotation.z = 0.3; } if (c.B) c.B.position.x = -3 + t * 3; if (c.s) c.s.userData.between(c.C.position.clone().add(new THREE.Vector3(0, 1.0, 0)), new THREE.Vector3(x - 40, 0.05, 1.8)); c.lines.forEach((l, i) => l.position.set(x - 1 - (i % 3) * 0.5 - ((t * 8 + i) % 1), 0.8 + i * 0.12, 1.8 + (i % 2) * 0.3)); }, cam: mode === 'bowl' ? (t, d, c, W) => camFace(W, c.P, t, d, { facing: PI / 2, r0: 3.3, r1: 2.7, ang: 0.3 }) : (t, d, c, W) => look(W.camera, [c.C.position.x + 0.4 + (mode === 'bus' ? -1 : 0), mode === 'bus' ? 3.0 : 2.2, mode === 'bus' ? 9.5 : 6.2], [c.C.position.x + (mode === 'bus' ? -1 : 0), 1.1, mode === 'bus' ? 0 : 1.8]) }),
  cop: (mode) => SH({ set: W => { hwyCR(W); const R = rideCart(W, { helmet: true }); R.C.position.set(0.6, 0, 1.8); R.C.rotation.y = PI / 2; const k = car(0xffffff); k.position.set(-3.2, 0, 1.8); k.rotation.y = PI / 2; W.scene.add(k); const pl2 = policeLight(k); const D = dale(); D.g.position.set(-1.1, 0, 2.6); D.g.rotation.y = 1.0; W.scene.add(D.g); if (mode === 'write') { const nb = box(0.25, 0.32, 0.03, 0xffffff); nb.position.set(0, -0.15, 0.2); D.rArm.userData.end.add(nb); crLab(W, 'WANDA'); } if (mode === 'nothing') { const b = bubble('?'); b.scale.setScalar(0.6); b.position.set(-0.6, 2.9, 2.6); W.scene.add(b); } return { ...R, D, pl2 }; }, upd: (t, d, c) => { c.pl2.userData.idle(t); pose8(c.P, 'gasp', t); pose8(c.D, mode === 'write' ? 'smug' : 'gasp', t); if (mode === 'nothing') { c.D.rArm.rotation.x = -2.6; c.D.rArm.rotation.z = -0.4; } if (mode === 'write') { c.D.rArm.rotation.x = -1.2; c.D.lArm.rotation.x = -1.2 + sin(t * 14) * 0.15; c.D.head.rotation.x = 0.3; } }, cam: mode === 'dale' ? (t, d, c, W) => camFace(W, c.D, t, d, { r0: 3.4, r1: 2.8, ang: 0.3 }) : [[0.0, 2.6, 7.6], [-0.8, 1.2, 1.8], 0.5] }),
  race: (mode) => SH({ set: W => { hwyCR(W); const R = rideCart(W, { helmet: true }); R.C.rotation.y = PI / 2; const B = bev(); B.g.rotation.y = PI / 2; W.scene.add(B.g); if (mode !== 'win') { W.scene.add(box(0.4, 0.07, 8, 0xffffff, 0.6, 0.04, 0)); } else { const ban = new THREE.Group(); ban.position.set(4, 0, 0); W.scene.add(ban); for (const z of [-3.6, 3.6]) ban.add(box(0.15, 3.4, 0.15, 0xffffff, 0, 1.7, z)); const fp = plane(7.2, 0.8, chunkyText('FINISH', 1200, 160, '#111', '#fff', 130), 0, 3.2, 0, false); fp.rotation.y = PI / 2; ban.add(fp); } if (mode === 'age') crLab(W, 'AGE: 91'); if (mode === 'mile') crLab(W, 'BY 1 MILE'); const cf = mode === 'win' || mode === 'mile' ? confetti(W, 50, 3, 4) : null; return { ...R, B, cf }; }, upd: (t, d, c) => { pose8(c.P, mode === 'win' || mode === 'mile' ? 'sad' : 'smug', t); if (mode === 'win' || mode === 'mile') { c.B.g.position.set(4.2 + t * 0.2, 0, -1.2); c.C.position.set(-6, 0, 1.4); c.B.mouth.scale.set(2, 1.4, 1); c.B.lArm.rotation.z = -2.6; c.cf(t); } else { c.B.g.position.set(0, 0, -1.2); c.C.position.set(0, 0, 1.4); } }, cam: mode === 'bev' ? (t, d, c, W) => camFace(W, c.B, t, d, { r0: 3.2, r1: 2.6, ang: -0.6 }) : (mode === 'win' || mode === 'mile' ? [[2.6, 2.6, 8.0], [3.6, 1.2, -0.6], 0.4] : [[4.2, 2.6, 4.6], [0.2, 1.1, 0.0], 0.4]) }),
  final: SH({ set: W => { hwyCR(W); const R = rideCart(W, { helmet: true }); R.C.rotation.y = 0.3; return R; }, upd: (t, d, c) => pose8(c.P, 'sad', t), cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.4, r1: 2.2, facing: 0.3 }) }),
};
videos.cart = [
  { at: 0, build: cr.normal('return') }, { at: 2, build: cr.hug('') }, { at: 3, build: cr.hug('tag') }, { at: 4, build: cr.hug('squeak') },
  { at: 6, build: push8(W => lotCR(W), youCR) }, { at: 9, build: cr.driveLot }, { at: 10, build: cr.hwy('hwy') }, { at: 11, build: cr.normal('car') }, { at: 13, build: cr.hwy('you') }, { at: 15, build: cr.hwy('bowl') }, { at: 16, build: cr.hwy('bowlL') },
  { at: 17, build: cr.normal('gas') }, { at: 19, build: cr.hwy('dryer') }, { at: 21, build: cr.hwy('cord') }, { at: 22, build: cr.hwy('speed') }, { at: 24, build: cr.hwy('bus') },
  { at: 25, build: cr.cop('pull') }, { at: 26, build: cr.cop('dale') }, { at: 27, build: cr.cop('nothing') }, { at: 29, build: cr.cop('write') },
  { at: 31, build: cr.normal('race') }, { at: 33, build: cr.race('start') }, { at: 36, build: cr.race('bev') }, { at: 37, build: cr.race('age') }, { at: 38, build: cr.race('win') }, { at: 39, build: cr.race('mile') }, { at: 40, build: cr.final },
];

/* =========================== SPIDER NORMAN (batch 8, classic) =========================== */
function youNM() { const P = person({ shirt: 0x6ad36a, pants: 0x5a3a22, hair: 0x8a4a2a, skin: 0xf1c27d, shoe: 0xffffff, brow: 0x5a2a10 }); P.head.add(box(0.5, 0.12, 0.05, 0x111111, 0, 0.36, 0.31)); for (const x of [-0.12, 0.12]) P.head.add(box(0.16, 0.14, 0.03, 0x111111, x, 0.36, 0.31)); P.eyes.forEach(e => e.material = new THREE.MeshBasicMaterial({ color: 0xffffff })); return P; }
function spider8(o = {}) { const g = new THREE.Group(); const C = o.color ?? 0x222226; const b = blob(0.2, C, 0, 0.2, -0.15, 0); b.scale.set(1, 0.8, 1.2); g.add(b); g.add(blob(0.12, C, 0, 0.18, 0.1, 0)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.08, 0.2, 0.05 - i * 0.08); l.rotation.y = s * (0.6 - i * 0.4) + (s < 0 ? PI : 0); g.add(l); const a = box(0.24, 0.03, 0.03, C, 0.12, 0.06, 0); a.rotation.z = 0.5; l.add(a); const b2 = box(0.22, 0.03, 0.03, C, 0.3, -0.04, 0); b2.rotation.z = -0.9; l.add(b2); } for (let i = 0; i < 8; i++) { const e = box(0.03, 0.03, 0.01, 0xffffff, (i % 4 - 1.5) * 0.04, 0.22 + Math.floor(i / 4) * 0.045, 0.215); e.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); g.add(e); } if (o.bow) g.add(box(0.14, 0.07, 0.05, 0xff6f91, 0, 0.32, 0.08)); if (o.tag) { const t = nameTag(o.tag, 0.3, 0.2); t.position.set(0, 0.5, 0.1); g.add(t); } g.scale.setScalar(o.s || 1); return g; }
function bathSN(W, o = {}) { room(W.scene, 0xdff0f4, 0xe8e8e8, 14, false); for (let x = -4.5; x < 6; x += 0.5) W.scene.add(box(0.02, 3, 0.02, 0xc8dce0, x, 1.5, -2.88)); const tub = new THREE.Group(); tub.position.set(0, 0, -1.9); W.scene.add(tub); tub.add(box(2.4, 0.7, 1.2, 0xffffff, 0, 0.35, 0)); const inn = box(2.1, 0.05, 0.9, 0xe8f4fa, 0, 0.7, 0); tub.add(inn); tub.add(box(0.1, 0.4, 0.1, 0xc0c0c0, -1.0, 1.0, -0.45)); return tub; }
function crowdSpiders(W, n, area, seed = 3, s = 0.35) { const r = rng(seed); const a = []; for (let i = 0; i < n; i++) { const sp = spider8({ s: s * (0.7 + r() * 0.6) }); const wall = r(); if (wall < 0.5) { sp.position.set((r() - 0.5) * area * 2, 0, -2.6 + r() * 3.5); sp.rotation.y = r() * 6; } else { sp.position.set((r() - 0.5) * area * 2, 0.3 + r() * 3.2, -2.85); sp.rotation.x = -PI / 2; } W.scene.add(sp); a.push(sp); } return a; }
function kitchenSN(W) { room(W.scene, 0xf2e8c8, 0xc8a06a); W.scene.add(box(3, 0.9, 0.8, 0xf2f2f2, -1.2, 0.45, -2.4)); W.scene.add(box(3, 0.08, 0.85, 0x555a60, -1.2, 0.94, -2.4)); W.scene.add(box(1.0, 2.2, 0.8, 0xf2f2f2, 1.6, 1.1, -2.4)); }
const snLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#222226' });
const tubCam = [[0.4, 2.2, 0.2], [0, 0.7, -1.9], 0.2];
const sn = {
  tub: (o = {}) => SH({ set: W => { bathSN(W); const S2 = spider8({ s: 0.35, tag: o.tag ? 'NORMAN' : null }); S2.position.set(0.1, 0.72, -1.9); S2.rotation.y = 0.4; W.scene.add(S2); if (o.coin) { const c = cyl(0.12, 0.12, 0.02, 0xc0c0c0, 16, -0.35, 0.73, -1.8); W.scene.add(c); snLab(W, 'QUARTER SIZE'); } return { S2 }; }, upd: (t, d, c) => { c.S2.rotation.y = 0.4 + sin(t * 2) * 0.2; }, cam: tubCam }),
  you: (mode) => SH({ set: W => { bathSN(W); if (mode === 'name') snLab(W, 'NORMAN'); }, you: youNM, at: [0.3, 0.6, 0], props: (W, c) => { if (mode === 'kill') { const sh = new THREE.Group(); sh.add(box(0.14, 0.1, 0.34, 0x5a3a22)); sh.position.set(0, -0.15, 0.1); c.P.rArm.userData.end.add(sh); } }, pose: mode === 'kill' ? 'sad' : 'happy', upd: (t, d, c) => { if (mode === 'kill') c.P.rArm.rotation.x = -2.4 + sin(t * 3) * 0.2; }, cam: 'body' }),
  door: SH({ set: W => { room(W.scene, 0xf2e2c2, 0x9a6a4a); W.scene.add(box(1.2, 2.4, 0.1, 0xffffff, 0, 1.2, -2.85)); W.scene.add(plane(0.8, 0.4, chunkyText("NORMAN'S", 700, 350, '#fff7e0', '#222', 170), 0, 1.8, -2.78, false)); snLab(W, 'BATHROOM: NORMAN'); }, you: youNM, at: [0.9, 0.2, 0.5], pose: 'smug', cam: [[0.6, 2.0, 4.4], [0.3, 1.5, -1.0], 0.4] }),
  gym: (mode) => SH({ set: W => { room(W.scene, 0xc8c8d0, 0x555a60); W.scene.add(plane(2, 0.5, chunkyText('IRON GYM', 900, 220, '#d9342b', '#fff', 160), 0, 3.4, -2.88, false)); for (const x of [-2.5, 2.5]) { W.scene.add(box(1.6, 0.1, 0.1, 0x888888, x, 0.3, -1.6)); for (const s of [-0.7, 0.7]) W.scene.add(cyl(0.25, 0.25, 0.12, 0x222222, 10, x + s, 0.3, -1.6).rotateZ(PI / 2)); } W.scene.add(box(0.1, 2.6, 0.1, 0xc0c0c0, 0, 1.3, -0.5)); W.scene.add(box(0.4, 0.06, 0.3, 0xc0c0c0, 0, 2.6, -0.3)); const ds = droplets(W, 30, 0.5, 2.5); let G = null; if (mode === 'member') { G = person({ shirt: 0xd9342b, pants: 0x222222, hair: 0x111111, skin: 0x8d5524 }); G.torso.scale.set(1.4, 1, 1.2); G.g.position.set(1.4, 0, 0.6); G.g.rotation.y = -0.7; W.scene.add(G.g); snLab(W, 'NOT A MEMBER'); } return { ds, G }; }, you: youNM, at: [0, -0.3, 0], pose: mode === 'member' ? 'gasp' : 'happy', upd: (t, d, c) => { c.ds(t, 0, -0.2); if (c.G) { c.G.mouth.scale.set(1.6, 0.8, 1); c.G.brow(-0.45); c.G.rArm.rotation.x = -1.5; } }, cam: [[0.8, 2.4, 5.2], [0.3, 1.5, 0], 0.4] }),
  crowd: (mode) => SH({ set: W => { bathSN(W); const N = spider8({ s: 0.9, tag: 'NORMAN' }); N.position.set(0, 0, -0.9); W.scene.add(N); const n = { friends: 6, cousins: 16, carol: 16, four: 140, club: 8 }[mode]; const cs = crowdSpiders(W, n, mode === 'four' ? 4 : 2.2, 5); let C = null; if (mode === 'carol') { C = spider8({ s: 0.6, bow: true, tag: 'CAROL', color: 0x3a2a3a }); C.position.set(0.85, 0, -0.5); C.rotation.y = -0.5; W.scene.add(C); } if (mode === 'four') snLab(W, '400 SPIDERS'); if (mode === 'cousins') snLab(W, 'COUSINS'); if (mode === 'friends') snLab(W, 'FRIENDS'); if (mode === 'club') { snLab(W, 'BOOK CLUB'); cs.forEach((s2, i) => { const a = i / cs.length * PI * 2; s2.position.set(Math.cos(a) * 1.0, 0, 0.4 + sin(a) * 0.7); s2.rotation.set(0, -a - PI / 2, 0); s2.scale.setScalar(0.45); s2.add(box(0.2, 0.25, 0.03, [0xd9342b, 0x3b6fd6, 0xffd21f][i % 3], 0, 0.3, 0.35)); }); N.position.set(0, 0, 0.4); } return { N, cs }; }, upd: (t, d, c) => { c.N.rotation.y = sin(t * 1.5) * 0.3; c.cs.forEach((s2, i) => { if (mode !== 'club') s2.position.x += sin(t * 3 + i) * 0.002; }); }, cam: [[0.3, 1.7, 3.2], [0, 0.15, 0.0], 0.4] }),
  mail: SH({ set: W => { bathSN(W); const N = spider8({ s: 0.8, tag: 'NORMAN' }); N.position.set(0, 0, 0.6); W.scene.add(N); const env = new THREE.Group(); env.add(box(0.5, 0.32, 0.02, 0xffffff)); env.add(plane(0.4, 0.15, chunkyText('YOUR MAIL', 400, 150, '#ffffff', '#d9342b', 90), 0, 0, 0.015, false)); env.position.set(0, 1.0, 1.0); env.rotation.x = -0.3; W.scene.add(env); crowdSpiders(W, 10, 2.2, 8); }, cam: [[0.3, 1.6, 2.8], [0, 0.5, 0.6], 0.3] }),
  kitchen: (mode) => SH({ set: W => { kitchenSN(W); const N = spider8({ s: 3.2, tag: 'NORMAN' }); N.position.set(0.9, 0, -0.8); N.rotation.y = -0.6; W.scene.add(N); if (mode === 'want') snLab(W, 'WANTS: KITCHEN'); return { N }; }, you: youNM, at: [-0.8, 0.6, 0.6], pose: mode === 'no' ? 'angry' : (mode === 'yes' ? 'sad' : 'gasp'), upd: (t, d, c) => { if (mode === 'no') { c.P.head.rotation.y = sin(t * 10) * 0.4; } if (mode === 'yes') c.P.head.rotation.x = Math.abs(sin(t * 5)) * 0.35; c.N.rotation.y = -0.6 + sin(t) * 0.05; }, cam: [[0.2, 2.4, 6.6], [0.1, 1.2, -0.2], 0.4] }),
  stare: (lab) => SH({ set: W => { kitchenSN(W); const N = spider8({ s: 2.4 }); N.position.set(0, 0, -0.6); W.scene.add(N); if (lab) snLab(W, lab); }, cam: [[0, 0.75, 0.9], [0, 0.6, -0.6], 0.15] }),
  car: (mode) => SH({ w: mode === 'sleep' ? { sky: 0x2a3a6a, hemi: 1.6 } : {}, set: W => { W.scene.add(box(60, 0.2, 60, 0x6a6e74, 0, -0.1, 0)); const h = house(0xf2e2c2); h.position.set(-1, 0, -6); W.scene.add(h); const cr2 = openCar(0x8a8f99); cr2.rotation.y = 0.3; W.scene.add(cr2); const P = carP(cr2, youNM(), -0.4); if (mode === 'sleep') snLab(W, 'MODEL: 2006'); let bill = null; if (mode !== 'sleep' && mode !== 'final') { bill = new THREE.Group(); bill.add(box(0.5, 0.65, 0.02, 0xffffff)); bill.add(plane(0.45, 0.55, textTexture((c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9342b'; c.textAlign = 'center'; c.font = '110px Anton'; c.fillText('RENT', w / 2, 140); c.fillStyle = '#111'; c.font = '150px Anton'; c.fillText('$50', w / 2, 330); c.font = '50px Anton'; c.fillText('- NORMAN', w / 2, 440); }, 420, 512), 0, 0, 0.015, false)); bill.position.set(0.1, -0.2, 0.3); bill.rotation.x = -0.4; P.rArm.userData.end.add(bill); } if (mode === 'rent') snLab(W, 'RENT'); if (mode === 'bill') snLab(W, 'BILL FROM NORMAN'); if (mode === 'fifty') snLab(W, '$50'); if (mode === 'paid') snLab(W, 'PAID ON TIME'); return { P }; }, upd: (t, d, c) => { const P = c.P; if (mode === 'sleep') pose8(P, 'sleep', t); else if (mode === 'final') pose8(P, 'sad', t); else { P.rArm.rotation.x = -1.3; pose8(P, mode === 'paid' ? 'sad' : 'gasp', t); } }, cam: mode === 'final' ? (t, d, c, W) => camFace(W, c.P, t, d, { facing: 0.3, r0: 3.0, r1: 2.0 }) : (t, d, c, W) => { const h = headPos(c.P); look(W.camera, [h.x + 0.9, h.y + 0.6, h.z + 2.8], [h.x + 0.2, h.y - 0.4, h.z]); } }),
  pay: SH({ set: W => { bathSN(W); const N = spider8({ s: 1.4, tag: 'NORMAN' }); N.position.set(0.9, 0, -0.3); N.rotation.y = -0.6; W.scene.add(N); snLab(W, 'ON TIME'); }, you: youNM, at: [-0.6, 0.6, 0.6], props: (W, c) => { const m = plane(0.4, 0.2, chunkyText('$50', 400, 200, '#8ad48a', '#1a5a1a', 150), 0, -0.2, 0.2, false); c.P.rArm.userData.end.add(m); }, pose: 'sad', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; c.P.rArm.rotation.z = -0.3; }, cam: [[0.4, 2.6, 5.8], [0.2, 1.0, 0.0], 0.4] }),
};
videos.spider = [
  { at: 0, build: sn.tub() }, { at: 2, build: sn.tub({ coin: true }) }, { at: 4, build: sn.tub({ tag: true }) }, { at: 5, build: sn.you('kill') }, { at: 6, build: sn.you('name') },
  { at: 7, build: push8(W => bathSN(W), youNM) }, { at: 10, build: sn.door }, { at: 12, build: sn.gym('shower') }, { at: 14, build: sn.gym('member') },
  { at: 15, build: sn.crowd('friends') }, { at: 17, build: sn.crowd('cousins') }, { at: 18, build: sn.crowd('carol') }, { at: 19, build: sn.crowd('four') }, { at: 20, build: sn.crowd('club') }, { at: 22, build: sn.mail },
  { at: 23, build: sn.kitchen('want') }, { at: 25, build: sn.kitchen('no') }, { at: 26, build: sn.stare('') }, { at: 27, build: sn.stare('8 EYES') }, { at: 28, build: sn.kitchen('yes') },
  { at: 29, build: sn.car('sleep') }, { at: 32, build: sn.car('bill') }, { at: 34, build: sn.car('rent') }, { at: 35, build: sn.car('fifty') }, { at: 36, build: sn.pay }, { at: 38, build: sn.car('final') },
];

/* =========================== PIGEON KING / FRANK (batch 8, start at the ending) =========================== */
function youFK(crown = false) { const P = person({ shirt: 0xf28c28, pants: 0x3a5a8a, hair: 0x8a8a8a, skin: 0xe0ac69, shoe: 0x5a3a22, brow: 0x666666 }); P.head.add(box(0.5, 0.2, 0.05, 0x8a8a8a, 0, 0.12, 0.31)); if (crown) { const c = cyl(0.22, 0.22, 0.12, 0xffc21f, 14, 0, 0.75, 0); P.head.add(c); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; P.head.add(box(0.05, 0.06, 0.05, 0xffc21f, Math.cos(a) * 0.21, 0.84, sin(a) * 0.21)); } } return P; }
function pigeon8(o = {}) { const b = bird(0x8a8f99); b.children[1].material = mat(0x6a7a8a); b.add(box(0.03, 0.12, 0.03, 0xff8a7a, o.oneLeg ? 0 : -0.06, -0.04, 0)); if (!o.oneLeg) b.add(box(0.03, 0.12, 0.03, 0xff8a7a, 0.06, -0.04, 0)); b.position.y = 0.1; const g = new THREE.Group(); g.add(b); if (o.tag) { const t = nameTag('FRANK', 0.22, 0.14); t.position.set(0, 0.28, 0.2); b.add(t); } g.scale.setScalar(o.s || 1.4); g.userData.b = b; return g; }
function bagel8(s = 1) { const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.06, 6, 12), mat(0xd9943a)); r.rotation.x = PI / 2; g.add(r); for (let i = 0; i < 6; i++) { const a = i; g.add(box(0.015, 0.01, 0.02, 0xfff3c0, Math.cos(a) * 0.12, 0.06, sin(a) * 0.12)); } g.scale.setScalar(s); return g; }
function parkFK(W) { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); W.scene.add(box(60, 0.03, 3, 0xd8c8a0, 0, 0.015, 1.2)); for (const [x, z] of [[-4, -3], [4, -3.5], [-7, -6], [7, -6]]) W.scene.add(tree(x, z, 1.4)); const bn = new THREE.Group(); bn.position.set(0, 0, -0.6); W.scene.add(bn); bn.add(box(2.0, 0.1, 0.6, 0x8a5a2a, 0, 0.55, 0)); bn.add(box(2.0, 0.5, 0.08, 0x8a5a2a, 0, 0.95, -0.28)); for (const x of [-0.85, 0.85]) bn.add(box(0.1, 0.55, 0.5, 0x333333, x, 0.27, 0)); return bn; }
function flock(W, n, x0, x1, z0, z1, seed = 3) { return crowd(W, n, x0, x1, z0, z1, seed, () => pigeon8({ s: 1.2 })); }
const fkLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#6a7a8a' });
const benchYou = (crown) => () => { const P = youFK(crown); return P; };
const fk = {
  bench: (o = {}) => SH({ set: W => { parkFK(W); if (o.lab) fkLab(W, o.lab); const fl = o.flock ? flock(W, o.flock, -3, 3, 0.2, 2.6, 4) : []; return { fl }; }, you: benchYou(o.crown), at: [0, -0.45, 0, 0.12], props: (W, c) => { if (o.bagel) { const b = bagel8(1.2); b.position.set(0, -0.15, 0.15); b.rotation.x = PI / 2; c.P.rArm.userData.end.add(b); } }, pose: (o.pose || 'smug') + ' sit', upd: (t, d, c) => { waddle(c.fl, t); if (o.bagel) c.P.rArm.rotation.x = -1.6; }, cam: o.cam || [[0.4, 2.2, 5.0], [0, 1.2, 0], 0.4] }),
  frank: (o = {}) => SH({ set: W => { parkFK(W); const F = pigeon8({ oneLeg: true, tag: o.tag, s: 2.2 }); F.position.set(0, 0, 0.9); W.scene.add(F); if (o.lab) fkLab(W, o.lab); let w = null; if (o.word) { w = worldWord(W, o.word, { fg: '#6a7a8a', size: 0.25 }); w.position.set(0.45, 1.25, 0.9); } return { F, w }; }, upd: (t, d, c) => { c.F.userData.b.rotation.y = sin(t * 0.8) * 0.1; if (c.w) pulse(c.w, t, 1, 0.9); }, cam: [[0.3, 1.1, 3.8], [0, 0.65, 0.9], 0.3] }),
  crumb: SH({ set: W => { parkFK(W); const F = pigeon8({ oneLeg: true, s: 2.2 }); F.position.set(0.5, 0, 0.9); F.rotation.y = -0.6; W.scene.add(F); const cr2 = box(0.05, 0.04, 0.05, 0xd9943a); W.scene.add(cr2); fkLab(W, '1 CRUMB'); return { cr2 }; }, you: benchYou(false), at: [-0.4, -0.45, 0.3, 0.12], pose: 'smug sit', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; const k = clamp(t / (d * 0.6)); c.cr2.position.set(0.2, lerp(1.3, 0.03, k), 0.6); }, cam: [[1.6, 2.2, 4.8], [0.1, 1.2, 0.3], 0.3] }),
  whole: SH({ set: W => { parkFK(W); const F = pigeon8({ oneLeg: true, tag: true, s: 2.2 }); F.position.set(0, 0, 0.9); W.scene.add(F); const b = bagel8(2.0); b.position.set(0.45, 0.1, 1.1); W.scene.add(b); fkLab(W, 'WHOLE BAGEL'); const hs = floatHearts(W, 3, 0, 1.3, 0.9, 0.3); return { F, hs }; }, upd: (t, d, c) => { c.hs(t); c.F.userData.b.rotation.x = Math.abs(sin(t * 6)) * 0.3; }, cam: [[0.6, 1.2, 4.2], [0.15, 0.65, 0.9], 0.3] }),
  flockS: (n, lab, word) => SH({ set: W => { parkFK(W); const F = pigeon8({ oneLeg: true, tag: true, s: 2.0 }); F.position.set(0, 0, 1.4); W.scene.add(F); const fl = flock(W, n, -4, 4, -1.5, 3.5, 6); if (lab) fkLab(W, lab); let w = null; if (word) { w = worldWord(W, word, { fg: '#6a7a8a', size: 0.25 }); w.position.set(0.4, 1.3, 1.4); } return { fl, w }; }, upd: (t, d, c) => { waddle(c.fl, t); if (c.w) pulse(c.w, t, 1, 0.7); }, cam: [[0.6, 2.4, 5.6], [0, 0.6, 0.6], 0.4] }),
  bakery: (mode) => SH({ set: W => { W.scene.add(box(60, 0.2, 60, 0xb0b0b0, 0, -0.1, 0)); const b = new THREE.Group(); b.position.set(0, 0, -2.5); W.scene.add(b); b.add(box(6, 4, 2, 0xf2d6a2, 0, 2, 0)); b.add(plane(4, 0.8, chunkyText('BAGEL BARN', 1000, 200, '#7a4f2a', '#fff3c0', 140), 0, 3.3, 1.02, false)); b.add(box(1.2, 2.2, 0.05, 0x7a4f2a, 1.6, 1.1, 1.02)); W.scene.add(sunSprite()); if (mode === 'menu') { const m = plane(1.8, 1.0, textTexture((c, w, h) => { c.fillStyle = '#222'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd21f'; c.textAlign = 'center'; c.font = '70px Anton'; c.fillText('NEW!', w / 2, 90); c.fillStyle = '#fff'; c.font = '90px Anton'; c.fillText('THE PIGEON GUY', w / 2, 210); c.font = '60px Anton'; c.fillText('$9.50', w / 2, 290); }, 700, 320), -1.0, 1.6, -1.45, false); W.scene.add(m); } if (mode === 'six') fkLab(W, '600 BAGELS'); if (mode === 'cost') fkLab(W, '$2,000'); if (mode === 'out') fkLab(W, 'OUT OF BAGELS'); return {}; }, you: () => youFK(), at: mode === 'menu' ? [1.4, 0.4, -0.3] : [0, 0.6, 0], props: (W, c) => { if (mode === 'six' || mode === 'cost') { const st = new THREE.Group(); for (let i = 0; i < 14; i++) { const b = bagel8(1.6); b.position.set(((i % 3) - 1) * 0.12, i * 0.1, 0); st.add(b); } st.position.set(0, 0.75, 0.55); c.P.g.add(st); } if (mode === 'out') { const bg = box(0.3, 0.35, 0.15, 0xc8a06a); bg.position.set(0, -0.25, 0.1); c.P.rArm.userData.end.add(bg); } }, pose: mode === 'out' ? 'sad' : (mode === 'menu' ? 'happy' : 'hold gasp'), upd: (t, d, c) => { if (mode === 'out') c.P.rArm.rotation.x = -1.2; }, cam: mode === 'menu' ? [[-0.5, 2.0, 3.8], [-0.7, 1.5, -1.2], 0.3] : 'body', r0: 5.4, r1: 4.8 }),
  home: SH({ set: W => { W.scene.add(box(60, 0.2, 60, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(4, 0.04, 60, 0x9a9a9a, 0, 0.02, 0)); const h = house(0xc8e8c8); h.position.set(3.5, 0, -6); W.scene.add(h); W.scene.add(sunSprite()); const fl = flock(W, 40, -1.6, 1.6, 0.6, 6, 9); fl.forEach(g => g.rotation.y = PI + (g.rotation.y * 0.3)); return { fl }; }, you: () => youFK(), at: [0, 0, PI], pose: 'walk', upd: (t, d, c) => { c.P.g.position.z = -t * 0.6; c.fl.forEach(g => { g.position.z -= 0.01; }); waddle(c.fl, t); }, cam: [[2.2, 2.6, 6.8], [0, 0.8, 1.2], 0.4] }),
  car: SH({ w: { sky: 0x2a3a6a, hemi: 1.6 }, set: W => { W.scene.add(box(60, 0.2, 60, 0x6a6e74, 0, -0.1, 0)); moon8(W); const k = car(0xd9342b); W.scene.add(k); const r = rng(5); for (let i = 0; i < 26; i++) { const p = pigeon8({ s: 1.0 }); const onRoof = i < 10; p.position.set((r() - 0.5) * 1.4, onRoof ? 1.45 : 0.9, onRoof ? -0.25 + (r() - 0.5) * 1.4 : (r() > 0.5 ? 1.0 : -1.4) + (r() - 0.5) * 0.6); p.rotation.y = r() * 6; W.scene.add(p); } fkLab(W, 'Zzz'); }, cam: [[2.6, 2.6, 4.4], [0, 0.9, 0], 0.4] }),
  cap: (mode) => SH({ set: W => { parkFK(W); const F = pigeon8({ oneLeg: true, tag: true, s: 2.2 }); F.position.set(0.6, 0, 0.9); F.rotation.y = -0.5; W.scene.add(F); if (mode === 'cap') { const c = cyl(0.12, 0.12, 0.06, 0xffc21f, 14, 0, 0.0, 0.3); F.userData.b.add(c); c.position.set(0, 0.25, 0.25); } if (mode === 'crown') fkLab(W, "IT'S A CROWN"); return { F }; }, you: benchYou(mode === 'crown'), at: [-0.5, -0.45, 0.3, 0.12], pose: mode === 'crown' ? 'happy sit' : 'gasp sit', cam: [[1.6, 2.2, 4.8], [0.0, 1.2, 0.2], 0.3] }),
  final: SH({ set: W => { parkFK(W); flock(W, 20, -3, 3, 0.4, 2.6, 4); }, you: benchYou(true), at: [0, -0.45, 0, 0.12], pose: 'sad sit', cam: 'face', r0: 3.4, r1: 2.3 }),
};
videos.pigeon = [
  { at: 0, build: fk.bench({ crown: true, flock: 40, pose: 'smug' }) }, { at: 2, build: fk.bench({ crown: true, flock: 40, lab: 'EARLIER...' }) }, { at: 3, build: fk.bench({}) }, { at: 4, build: fk.bench({ bagel: true, pose: 'happy' }) }, { at: 5, build: fk.bench({ bagel: true, pose: 'happy', lab: 'SESAME' }) },
  { at: 6, build: fk.frank() }, { at: 7, build: fk.frank({ tag: true }) }, { at: 8, build: fk.frank({ tag: true, lab: '1 FOOT' }) }, { at: 9, build: fk.frank({ tag: true, word: '...' }) }, { at: 10, build: fk.crumb },
  { at: 12, build: push8(W => parkFK(W), () => youFK()) }, { at: 15, build: fk.whole }, { at: 17, build: fk.flockS(6, '', 'COO!') }, { at: 19, build: fk.flockS(90, '300 PIGEONS') },
  { at: 21, build: fk.bakery('out') }, { at: 22, build: fk.bakery('six') }, { at: 24, build: fk.bakery('cost') }, { at: 25, build: fk.bakery('menu') },
  { at: 28, build: fk.home }, { at: 30, build: fk.car }, { at: 32, build: fk.cap('cap') }, { at: 34, build: fk.cap('crown') }, { at: 35, build: fk.bench({ crown: true, flock: 40, pose: 'happy', lab: 'KING' }) }, { at: 36, build: fk.final },
];

/* =========================== TRUMPET DOLORES / WHALE BAND (batch 8, time skips) =========================== */
function youDL(o = {}) { const P = person({ shirt: 0x2ec4b6, pants: 0x3a3a5a, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0xffd21f, brow: 0x111111 }); P.head.add(box(0.62, 0.3, 0.62, 0x2b1a10, 0, 0.6, 0)); if (o.horn) { const T = trumpet8(); T.position.set(0, 0.22, 0.55); T.rotation.y = -PI / 2; P.head.add(T); P.lArm.rotation.x = P.rArm.rotation.x = -1.5; P.lArm.rotation.z = -0.4; P.rArm.rotation.z = 0.4; } if (o.goggles) { P.head.add(box(0.6, 0.18, 0.05, 0x3b6fd6, 0, 0.36, 0.31)); for (const x of [-0.13, 0.13]) { const l = box(0.16, 0.12, 0.02, 0x9fd8ff, x, 0.36, 0.34); l.material = new THREE.MeshBasicMaterial({ color: 0x9fd8ff }); P.head.add(l); } } return P; }
function trumpet8(o = {}) { const g = new THREE.Group(); const G = 0xffc21f; g.add(box(0.7, 0.06, 0.06, G, 0, 0, 0)); g.add(box(0.4, 0.06, 0.06, G, 0.05, -0.12, 0)); for (const x of [-0.05, 0.05, 0.15]) g.add(box(0.04, 0.14, 0.04, G, x, 0.08, 0)); const b = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 10, 1, true), mat(G)); b.rotation.z = PI / 2; b.position.set(-0.45, 0, 0); g.add(b); g.add(box(0.06, 0.04, 0.04, 0x9a7a1a, 0.38, 0, 0)); g.add(box(0.05, 0.08, 0.08, 0xb08a20, -0.1, 0.0, 0.035)); if (o.tag) { const t = nameTag('DOLORES', 0.3, 0.2); t.position.set(0, -0.2, 0.05); g.add(t); } g.scale.setScalar(o.s || 1); return g; }
function whale8(s = 1, col = 0x5a7a9a) { const g = new THREE.Group(); g.add(box(2.2, 1.0, 1.0, col, 0, 0, 0)); g.add(box(1.6, 0.3, 0.9, 0xd8e4ee, 0.1, -0.5, 0)); const tl = new THREE.Group(); tl.position.set(-1.1, 0.1, 0); g.add(tl); tl.add(box(0.8, 0.25, 0.3, col, -0.4, 0, 0)); tl.add(box(0.25, 0.15, 1.1, col, -0.85, 0.1, 0)); for (const z of [-0.51, 0.51]) g.add(box(0.12, 0.12, 0.02, 0x111111, 0.75, 0.1, z)); g.add(box(0.5, 0.05, 1.02, 0x2a3a4a, 0.85, -0.2, 0)); g.userData.tail = tl; g.scale.setScalar(s); return g; }
function yardDL(W) { outside(W.scene); const tb = new THREE.Group(); tb.position.set(0, 0, -0.8); W.scene.add(tb); tb.add(box(2.4, 0.08, 1.0, 0xc8a06a, 0, 0.9, 0)); for (const x of [-1.1, 1.1]) tb.add(box(0.08, 0.9, 0.9, 0x8a6a4a, x, 0.45, 0)); tb.add(box(0.4, 0.3, 0.3, 0xd9342b, -0.8, 1.09, 0)); tb.add(box(0.3, 0.5, 0.3, 0x3b6fd6, 0.8, 1.19, 0)); const s = signPost('YARD SALE', { pole: 1.4, w: 1.0, h: 0.4 }); s.position.set(-2, 0, -1.2); W.scene.add(s); return tb; }
function oceanDL(W) { W.scene.add(box(300, 0.1, 300, 0x2f7de1, 0, 0, 0)); W.scene.add(sunSprite()); }
function poolDL(W) { W.scene.add(box(60, 0.2, 60, 0xe8e0d0, 0, -0.1, 0)); const p = box(6, 0.05, 8, 0x3fb8f0, 0, 0.02, -2); W.scene.add(p); const ch = new THREE.Group(); ch.position.set(3.6, 0, -1.6); W.scene.add(ch); for (const x of [-0.4, 0.4]) ch.add(box(0.1, 2.4, 0.1, 0xffffff, x, 1.2, 0)); ch.add(box(0.9, 0.1, 0.7, 0xffffff, 0, 2.4, 0)); W.scene.add(sunSprite()); return ch; }
const dlLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#c89a10' });
const dl = {
  buy: (o = {}) => SH({ set: W => { yardDL(W); if (o.lab) dlLab(W, o.lab); if (o.price) { const p = priceSprite('$18', 0.3); p.position.set(0.7, 2.5, 0.6); W.scene.add(p); } }, you: youDL, at: [0, 0.6, 0], props: (W, c) => { const T = trumpet8({ tag: o.tag, s: 1.3 }); T.position.set(0, -0.25, 0.3); c.P.rArm.userData.end.add(T); }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; }, upd2: 0, cam: 'body' }),
  horn: (lab) => SH({ set: W => { yardDL(W); const T = trumpet8({ tag: true, s: 1.4 }); T.position.set(0, 1.55, 0.6); W.scene.add(T); if (lab) dlLab(W, lab); return { T }; }, upd: (t, d, c) => { c.T.rotation.y = sin(t) * 0.15; }, cam: [[0.2, 1.5, 4.0], [0, 1.0, 0.6], 0.3] }),
  play: SH({ set: W => { outside(W.scene); const w = worldWord(W, 'BWAAAMP!', { fg: '#c89a10', size: 0.3 }); w.position.set(0.6, 2.9, 0.5); return { w }; }, you: () => youDL({ horn: true }), at: [0, 0.5, 0.3], upd: (t, d, c) => { c.P.brow(-0.4); c.P.head.rotation.x = -0.1; pulse(c.w, t, 1, 0.6); }, cam: 'body', ang: 0.5 }),
  howl: SH({ set: W => { outside(W.scene); const D = dog(0xd9a066); D.scale.setScalar(1.6); D.position.set(0, 0, 0.4); W.scene.add(D); const w = worldWord(W, 'AWOOOOO!', { fg: '#7a4f2a', size: 0.3 }); w.position.set(0.3, 2.4, 0.6); return { D, w }; }, upd: (t, d, c) => { c.D.userData.head && (c.D.userData.head.rotation.x = -0.8); c.D.children.forEach(ch => { if (ch.isGroup && ch.position.z > 0.4) ch.rotation.x = -0.8; }); pulse(c.w, t, 1, 0.8); }, cam: [[2.0, 2.3, 5.6], [0.2, 1.3, 0.4], 0.3] }),
  tub: (lab) => SH({ set: W => { const tub = bathSN(W); const wt = box(2.1, 0.5, 0.9, 0x3fa8e8, 0, 0.45, 0); wt.material = new THREE.MeshLambertMaterial({ color: 0x3fa8e8, transparent: true, opacity: 0.85 }); tub.add(wt); if (lab) dlLab(W, lab); const bb = bubbles(W, 18, 0.5, 0, -1.9); return { bb }; }, you: () => youDL({ horn: true, goggles: true }), at: [0, -1.9, 0, -0.95], upd: (t, d, c) => { c.bb(t); c.P.g.rotation.x = -0.3; }, cam: [[0.3, 2.4, 1.2], [0, 0.8, -1.9], 0.2] }),
  pool: (mode) => SH({ set: W => { const ch = poolDL(W); const L = person({ shirt: 0xd9342b, pants: 0xd9342b, hair: 0xd9b84a, skin: 0xf1c27d }); L.torso.add(box(0.03, 0.35, 0.02, 0xffffff, 0, 0.65, 0.22)); L.sit(); L.g.position.set(0, 2.0, 0.05); L.g.rotation.y = -0.6; ch.add(L.g); if (mode === 'day4') dlLab(W, 'DAY 4'); let w = null; if (mode === 'whistle') { w = worldWord(W, 'TWEEEET!', { fg: '#d9342b', size: 0.3 }); w.position.set(3.0, 4.9, -1.2); } if (mode === 'blow') { w = worldWord(W, 'BWAAAMP!', { fg: '#c89a10', size: 0.35 }); w.position.set(0.5, 1.6, -1.2); } const bb = bubbles(W, 14, 0.4, 0, -1.6); return { L, w, ch, bb }; }, you: () => youDL({ horn: true, goggles: true }), at: [0, -1.6, -0.4, -1.4], upd: (t, d, c) => { c.bb(t); c.L.rArm.rotation.x = mode === 'whistle' ? -2.4 : -0.6; c.L.mouth.scale.set(1.4, mode === 'blow' ? 2.5 : 1, 1); if (c.w) pulse(c.w, t, 1, 0.6); if (mode === 'leave') { c.L.g.visible = false; } }, cam: [[1.4, 3.0, 7.0], [1.9, 2.2, -1.2], 0.4] }),
  ocean: (mode) => SH({ w: { sky: 0x8fd0ff, fogNear: 30, fogFar: 120 }, set: W => { oceanDL(W); const ws = []; const n = { ocean: 0, whale: 1, forty: 40, band: 40, tour: 12 }[mode] ?? 0; const r = rng(7); for (let i = 0; i < n; i++) { const wh = whale8(i === 0 ? 1.4 : 1.0 + r() * 0.4, [0x5a7a9a, 0x4a6a8a, 0x6a8aaa][i % 3]); wh.position.set(i === 0 ? 2.6 : (r() - 0.5) * 30, 0.2, i === 0 ? -2.5 : -4 - r() * 25); wh.rotation.y = i === 0 ? 2.4 : r() * 6; W.scene.add(wh); ws.push(wh); } if (mode === 'day9') dlLab(W, 'DAY 9'); if (mode === 'day12' || mode === 'forty') dlLab(W, mode === 'forty' ? '40 WHALES' : 'DAY 12'); if (mode === 'band') dlLab(W, 'THE BAND'); if (mode === 'day20') dlLab(W, 'DAY 20'); if (mode === 'tour') { dlLab(W, 'WORLD TOUR'); const T = trumpet8({ s: 2.5 }); T.position.set(2.6, 1.6, -2.5); W.scene.add(T); ws.push(T); } let w = null; if (mode === 'whale') { w = worldWord(W, 'WOOOOO!', { fg: '#3b6fd6', size: 0.35 }); w.position.set(2.2, 2.6, -2.5); } return { ws, w }; }, you: () => youDL({ horn: mode !== 'tour' && mode !== 'without', goggles: true }), at: [0, 1.2, 0.3, -1.35], pose: mode === 'without' || mode === 'tour' ? 'sad' : 'smug', upd: (t, d, c) => { c.ws.forEach((wh, i) => { wh.position.y = 0.15 + sin(t * 2 + i) * 0.12; if (wh.userData.tail) wh.userData.tail.rotation.z = sin(t * 3 + i) * 0.3; if (mode === 'tour' && i < 12) wh.position.x += 0.02; }); if (c.w) pulse(c.w, t, 1, 0.8); }, cam: [[0.7, 1.9, 6.0], [0.5, 0.8, -1.0], 0.4] }),
  famous: SH({ w: { sky: 0x1a0a2a, hemi: 1.4 }, set: W => { W.scene.add(box(60, 0.2, 60, 0x2a1a3a, 0, -0.1, 0)); W.scene.add(box(6, 0.6, 3, 0x5a3a22, 0, 0.3, 0)); const T = trumpet8({ tag: true, s: 2.4 }); T.position.set(0, 1.6, 0.4); W.scene.add(T); const sp2 = new THREE.SpotLight(0xffffff, 40, 20, 0.4); sp2.position.set(0, 6, 3); sp2.target = T; W.scene.add(sp2); dlLab(W, 'FAMOUS'); const cf = confetti(W, 60, 3, 4); return { T, cf }; }, upd: (t, d, c) => { c.T.rotation.y = sin(t) * 0.2; c.cf(t); }, cam: [[0.3, 2.2, 3.8], [0, 1.6, 0.4], 0.4] }),
  final: SH({ w: { sky: 0x8fd0ff }, set: W => { oceanDL(W); }, you: () => youDL({ goggles: true }), at: [0, 0.5, 0, -1.35], pose: 'sad', cam: 'face', r0: 3.2, r1: 2.2 }),
};
videos.trumpet = [
  { at: 0, build: dl.buy() }, { at: 1, build: dl.horn('') }, { at: 2, build: dl.buy({ tag: true }) }, { at: 3, build: dl.buy({ tag: true, price: true }) }, { at: 4, build: dl.horn('1 DENT') },
  { at: 5, build: dl.play }, { at: 6, build: dl.howl },
  { at: 8, build: push8(W => outside(W.scene), () => youDL()) }, { at: 11, build: dl.tub('') }, { at: 12, build: dl.tub('DAY 1') }, { at: 14, build: dl.tub('BUBBLES') },
  { at: 16, build: dl.pool('day4') }, { at: 18, build: dl.pool('whistle') }, { at: 20, build: dl.pool('blow') }, { at: 21, build: dl.pool('leave') },
  { at: 22, build: dl.ocean('day9') }, { at: 24, build: dl.ocean('whale') }, { at: 25, build: dl.ocean('day12') }, { at: 26, build: dl.ocean('forty') }, { at: 27, build: dl.ocean('band') },
  { at: 28, build: dl.ocean('day20') }, { at: 29, build: dl.ocean('tour') }, { at: 31, build: dl.ocean('without') }, { at: 32, build: dl.ocean('tour') }, { at: 34, build: dl.famous }, { at: 36, build: dl.final },
];

/* =========================== 88 CANDLES / GRANDPA LEONARD (batch 8, normal people vs you) =========================== */
function youCK() { const P = person({ shirt: 0x3b6fd6, pants: 0x2e2e2e, hair: 0xd9342b, skin: 0xf6dcc0, shoe: 0xd9342b, brow: 0xa02a1a }); P.head.add(box(0.5, 0.2, 0.2, 0xd9342b, 0.05, 0.52, 0.25)); return P; }
function partyHat(P, c = 0xff6f91) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.5, 8), mat(c)); h.position.set(0, 0.95, 0); P.head.add(h); return h; }
function leonard(o = {}) { const P = person({ shirt: 0xc8a06a, pants: 0x5a4a3a, hair: 0xeeeeee, skin: 0xf0c8a0, shoe: 0x5a3a22, brow: 0xffffff }); P.hairMesh.scale.set(1, 0.5, 1); P.head.add(box(0.5, 0.12, 0.04, 0x111111, 0, 0.36, 0.31)); P.head.add(box(0.44, 0.14, 0.05, 0xeeeeee, 0, 0.1, 0.31)); partyHat(P, 0x6ad36a); const t = nameTag('LEONARD', 0.34, 0.2); t.position.set(0, 0.6, 0.22); P.torso.add(t); if (o.caked) { for (let i = 0; i < 9; i++) P.head.add(blob(0.12, i % 2 ? 0xffffff : 0xff9ab8, (i % 3 - 1) * 0.2, 0.3 + Math.floor(i / 3) * 0.18, 0.3)); P.torso.add(blob(0.2, 0xff9ab8, 0.1, 0.6, 0.22)); } if (o.slice) { const s = new THREE.Group(); s.add(box(0.35, 0.22, 0.3, 0xf2d6a2)); s.add(box(0.36, 0.06, 0.31, 0xff9ab8, 0, 0.13, 0)); s.position.set(0, 0.78, 0); s.rotation.y = 0.4; P.head.add(s); } return P; }
function cake8(n = 3, s = 1) { const g = new THREE.Group(); g.add(cyl(0.6, 0.6, 0.35, 0xf2d6a2, 16, 0, 0.18, 0)); g.add(cyl(0.62, 0.62, 0.06, 0xff9ab8, 16, 0, 0.36, 0)); const fl = []; const r = rng(3); for (let i = 0; i < n; i++) { const a = i * 2.39996, rad = n < 6 ? 0.25 : 0.55 * Math.sqrt((i + 0.5) / n); const x = Math.cos(a) * rad, z = sin(a) * rad; g.add(cyl(0.015, 0.015, 0.16, [0x3b6fd6, 0xffd21f, 0x6ad36a, 0xffffff][i % 4], 5, x, 0.47, z)); const f = box(0.03, 0.06, 0.03, 0xffa21f, x, 0.58, z); f.material = new THREE.MeshBasicMaterial({ color: 0xffa21f }); g.add(f); fl.push(f); } g.userData.fl = fl; g.scale.setScalar(s); return g; }
function dining8(W, o = {}) { room(W.scene, 0xf2d6e8, 0x9a6a4a); const tb = new THREE.Group(); tb.position.set(0, 0, -0.8); W.scene.add(tb); tb.add(box(2.4, 0.1, 1.2, 0x7a4f2a, 0, 1.0, 0)); for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) tb.add(box(0.08, 1.0, 0.08, 0x6a4020, x, 0.5, z)); tb.add(box(2.5, 0.02, 1.3, 0xffffff, 0, 1.06, 0)); const C = cake8(o.candles ?? 3); C.position.set(0, 1.07, 0); if (o.cake !== false) tb.add(C); W.scene.add(plane(2.2, 0.5, chunkyText('HAPPY 88TH', 900, 200, '#ffd21f', '#d9342b', 140), 0, 3.0, -2.88, false)); if (o.splat) splats8(W); return { tb, C }; }
function splats8(W) { const r = rng(21); for (let i = 0; i < 40; i++) { const b = blob(0.12 + r() * 0.15, r() > 0.5 ? 0xff9ab8 : 0xffffff, (r() - 0.5) * 8, 0.5 + r() * 3.5, -2.86, 0); b.scale.z = 0.3; W.scene.add(b); } for (let i = 0; i < 30; i++) { const b = blob(0.12 + r() * 0.15, r() > 0.5 ? 0xff9ab8 : 0xffffff, (r() - 0.5) * 6, 4.0, (r() - 0.5) * 5, 0); b.scale.y = 0.3; W.scene.add(b); } W.scene.add(box(14, 0.2, 14, 0xf2f2f2, 0, 4.15, 0)); }
function blower8() { const g = new THREE.Group(); g.add(box(0.3, 0.3, 0.45, 0xf28c28, 0, 0, 0)); const tb = cyl(0.07, 0.09, 0.9, 0x333333, 8, 0, -0.1, 0.55); tb.rotation.x = PI / 2 + 0.3; g.add(tb); return g; }
const ckLab = (W, t) => camLabel(W, t, { bg: '#ffffff', fg: '#d9342b' });
const tableCam = [[-0.1, 2.4, 4.4], [-0.35, 1.5, -0.4], 0.4];
const ckS = {
  normal: (mode) => SH({ set: W => { dining8(W, { candles: 3, cake: mode !== 'eat' }); normalTag(W); if (mode === 'invite') { camLabel(W, 'INVITED', { bg: '#9aa0a6', fg: '#fff', y: 0.42 }); } }, you: normalGuy, at: [-0.8, 0.4, 0.3], props: (W, c) => { if (mode === 'eat') { const pl2 = new THREE.Group(); pl2.add(cyl(0.2, 0.2, 0.03, 0xffffff, 12)); pl2.add(box(0.15, 0.12, 0.12, 0xf2d6a2, 0, 0.07, 0)); pl2.position.set(0, -0.15, 0.2); c.P.rArm.userData.end.add(pl2); } if (mode === 'invite') { const cd = plane(0.35, 0.25, chunkyText('INVITE', 400, 280, '#fff7e0', '#d9342b', 110), 0, -0.2, 0.15, false); c.P.rArm.userData.end.add(cd); } }, pose: 'happy', upd: (t, d, c) => { if (mode === 'eat' || mode === 'invite') c.P.rArm.rotation.x = -1.3; }, cam: tableCam }),
  grandpa: (o = {}) => SH({ set: W => { dining8(W, { candles: o.candles ?? 1, splat: o.splat, cake: o.cake }); if (o.lab) ckLab(W, o.lab); let w = null; if (o.zzz) { w = worldWord(W, 'Zzz', { fg: '#3b6fd6', size: 0.25 }); } return { w }; }, you: () => leonard(o), at: [0, -1.7, 0, 0.1], pose: (o.pose || 'happy') + ' sit', upd: (t, d, c) => { if (o.zzz) { pose8(c.P, 'sleep', t); c.P.head.rotation.x = 0.3; const h = headPos(c.P); c.w.position.set(h.x + 0.4, h.y + 0.5, h.z); pulse(c.w, t, 1, 1.3); } if (o.lick) { c.P.mouth.scale.set(1.4, 2.2, 1); c.P.head.rotation.z = sin(t * 4) * 0.1; } }, cam: o.face ? 'face' : [[0.3, 2.4, 3.4], [0, 1.7, -1.2], 0.3], r0: 3.4, r1: 2.6 }),
  you: (lab, n = 88) => SH({ set: W => { dining8(W, { candles: n }); youTag(W); if (lab) ckLab(W, lab); }, you: youCK, at: [-0.9, 0.3, 0.3], pose: 'smug', cam: tableCam }),
  closeCake: SH({ set: W => { dining8(W, { candles: 88 }); ckLab(W, '88 CANDLES'); }, cam: [[0.3, 2.1, 0.7], [0, 1.3, -0.8], 0.15] }),
  light: SH({ set: W => { const o = dining8(W, { candles: 88 }); const L = dynLabel(W, '0 MIN', { bg: '#ffffff', fg: '#d9342b' }); o.C.userData.fl.forEach(f => f.visible = false); return { L, C: o.C }; }, you: youCK, at: [-0.7, 0.0, 0.6], props: (W, c) => { const l = box(0.06, 0.18, 0.06, 0xd9342b); l.position.set(0, -0.2, 0.1); c.P.rArm.userData.end.add(l); }, pose: 'smug', upd: (t, d, c) => { const k = clamp(t / (d * 0.9)); c.L.userData.set(Math.floor(40 * k) + ' MIN'); const fl = c.C.userData.fl; fl.forEach((f, i) => f.visible = i < fl.length * k); c.P.rArm.rotation.x = -1.4; c.P.head.rotation.x = 0.35; }, cam: [[0.8, 2.9, 3.6], [-0.2, 1.6, -0.4], 0.3] }),
  alarm: SH({ set: W => { dining8(W, { candles: 88 }); W.scene.add(box(14, 0.2, 14, 0xf2f2f2, 0, 4.15, 0)); const al = new THREE.Group(); al.position.set(0, 4.0, -0.4); W.scene.add(al); al.add(cyl(0.3, 0.3, 0.1, 0xffffff, 12)); const lt = box(0.1, 0.05, 0.1, 0xff2a2a, 0, -0.06, 0); lt.material = new THREE.MeshBasicMaterial({ color: 0xff2a2a }); al.add(lt); const sm = []; for (let i = 0; i < 10; i++) { const b = blob(0.25, 0x999999, 0, 0, 0); b.material = new THREE.MeshLambertMaterial({ color: 0x999999, transparent: true, opacity: 0.6 }); W.scene.add(b); sm.push(b); } const w = worldWord(W, 'BEEP BEEP', { fg: '#d9342b', size: 0.3 }); w.position.set(0, 3.3, -0.4); return { lt, sm, w }; }, upd: (t, d, c) => { c.lt.visible = (t * 4) % 2 < 1; pulse(c.w, t, 1, 0.5); c.sm.forEach((b, i) => { const ph = (t * 0.4 + i / 10) % 1; b.position.set(sin(i * 2) * 0.4, 1.7 + ph * 2.2, -0.8 + Math.cos(i * 2) * 0.3); b.scale.setScalar(0.5 + ph); }); }, cam: [[0.4, 2.0, 3.4], [0, 3.0, -0.6], 0.3] }),
  blow: SH({ set: W => { const o = dining8(W, { candles: 88 }); const r = rng(9); const bits = []; for (let i = 0; i < 40; i++) { const b = box(0.1, 0.1, 0.1, r() > 0.5 ? 0xff9ab8 : 0xf2d6a2); b.userData.s = [r(), r(), r()]; W.scene.add(b); bits.push(b); } const lines = []; for (let i = 0; i < 5; i++) { const l = box(0.6, 0.02, 0.02, 0xffffff); W.scene.add(l); lines.push(l); } return { bits, lines, C: o.C }; }, you: youCK, at: [-1.6, -0.3, 1.2], props: (W, c) => { const B = blower8(); B.position.set(0, -0.2, 0.15); B.rotation.y = 0; c.P.rArm.userData.end.add(B); }, pose: 'shock', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.2; const k = clamp((t - 0.3) / 0.4); c.C.userData.fl.forEach(f => f.visible = k < 0.5); c.C.scale.setScalar(1 - k * 0.6); c.bits.forEach(b => { const [a, e, f] = b.userData.s; const tt = Math.max(0, t - 0.3); b.position.set(lerp(0, (a - 0.2) * 6, clamp(tt)), 1.4 + tt * (1 + e * 3) - tt * tt * 0.8, -0.8 + (f - 0.5) * 3 * clamp(tt)); b.visible = t > 0.3; b.rotation.set(t * 5 * a, t * 4, 0); }); c.lines.forEach((l, i) => l.position.set(-1.0 + ((t * 3 + i / 5) % 1) * 1.0, 1.2 + i * 0.06, -0.6 + i * 0.08)); }, cam: [[1.4, 2.6, 4.6], [-0.4, 1.4, -0.4], 0.4] }),
  splat: (mode) => SH({ set: W => { dining8(W, { cake: false, splat: true }); if (mode === 'walls') ckLab(W, 'WALLS'); }, cam: mode === 'ceiling' ? [[0, 1.6, 2.0], [0, 4.0, -0.4], 0.2] : [[0.5, 2.2, 3.6], [0, 2.0, -2.8], 0.4] }),
  rosa: (lab) => SH({ set: W => { dining8(W, { cake: false, splat: true }); if (lab) ckLab(W, lab); }, you: () => { const P = person({ shirt: 0x2e9a4a, pants: 0x2e9a4a, dress: true, hair: 0x2b1a10, bun: true, skin: 0xc68642, brow: 0x111111 }); for (let i = 0; i < 10; i++) P.head.add(blob(0.1, i % 2 ? 0xffffff : 0xff9ab8, ((i * 37) % 5 - 2) * 0.12, 0.2 + (i % 3) * 0.18, 0.3)); P.torso.add(blob(0.18, 0xff9ab8, -0.1, 0.5, 0.22)); const t = nameTag('AUNT ROSA', 0.36, 0.2); t.position.set(0, 0.75, 0.24); P.torso.add(t); return P; }, at: [0.6, 0.5, -0.3], pose: 'shock', cam: 'body' }),
  outside: (lab) => SH({ w: { sky: 0x2a3a6a, hemi: 1.6 }, set: W => { outside(W.scene, 0x3a8a3a, false); moon8(W); const h = house(0xf2d6e8); h.position.set(0, 0, -3.5); W.scene.add(h); if (lab) ckLab(W, lab); }, you: youCK, at: [0.8, 0.4, -0.3], props: (W, c) => { const B = blower8(); B.position.set(0, -0.2, 0.15); c.P.rArm.userData.end.add(B); }, pose: 'sad', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.5; }, cam: [[0.4, 2.2, 5.0], [0.5, 1.6, -0.6], 0.4] }),
  final: SH({ w: { sky: 0x2a3a6a, hemi: 1.6 }, set: W => { outside(W.scene, 0x3a8a3a, false); moon8(W); const h = house(0xf2d6e8); h.position.set(0, 0, -3.5); W.scene.add(h); }, you: youCK, at: [0, 0.4, 0], pose: 'sad', cam: 'face', r0: 3.4, r1: 2.3 }),
};
videos.cake = [
  { at: 0, build: ckS.normal('cake') }, { at: 2, build: ckS.grandpa({ lab: 'TURNS 88' }) }, { at: 4, build: ckS.grandpa({ lab: 'WANTS: 1 CANDLE' }) }, { at: 5, build: ckS.normal('few') },
  { at: 7, build: ckS.you('') }, { at: 8, build: ckS.closeCake }, { at: 9, build: ckS.light }, { at: 12, build: ckS.alarm }, { at: 14, build: ckS.grandpa({ candles: 88, zzz: true, pose: 'flat' }) },
  { at: 15, build: push8(W => dining8(W, { candles: 88 }), youCK) }, { at: 18, build: ckS.blow }, { at: 20, build: ckS.splat('all') }, { at: 21, build: ckS.splat('walls') }, { at: 22, build: ckS.rosa('') }, { at: 23, build: ckS.rosa('6 HOURS') }, { at: 24, build: ckS.splat('ceiling') },
  { at: 25, build: ckS.normal('eat') }, { at: 27, build: ckS.grandpa({ caked: true, splat: true, cake: false, face: true }) }, { at: 29, build: ckS.grandpa({ caked: true, splat: true, cake: false, face: true, pose: 'happy' }) }, { at: 30, build: ckS.grandpa({ caked: true, splat: true, cake: false, face: true, lick: true, lab: 'YUM' }) },
  { at: 31, build: ckS.normal('invite') }, { at: 33, build: ckS.outside('') }, { at: 35, build: ckS.outside('LEAF BLOWER') }, { at: 36, build: ckS.grandpa({ slice: true, splat: true, cake: false, face: true }) }, { at: 38, build: ckS.grandpa({ slice: true, splat: true, cake: false, face: true, lab: 'ON HIS HEAD' }) }, { at: 39, build: ckS.final },
];

/* =========================== BATCH 9 KIT =========================== */
const basic9 = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
// name tag / sign whose text always fits
function fitTex9(text, w, h, bg, fg, o = {}) { return textTexture((c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); if (o.hello) { c.fillStyle = '#d9342b'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.fillRect(10, H * 0.36, W - 20, H * 0.58); c.font = `${H * 0.2}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MY NAME IS', W / 2, H * 0.19); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = text.split('\n'); const hh = (o.hello ? H * 0.56 : H * 0.94) / L.length; let f = hh * 0.82; c.font = `${f}px Anton`; const m = Math.max(...L.map(l => c.measureText(l).width)); if (m > W * 0.88) f *= W * 0.88 / m; c.font = `${f}px Anton`; const y0 = o.hello ? H * 0.37 : H * 0.03; L.forEach((l, i) => c.fillText(l, W / 2, y0 + hh * (i + 0.55))); }, w, h); }
function tag9(par, text, x, y, z, w = 0.36, h = 0.22) { const p = plane(w, h, fitTex9(text, 640, Math.round(640 * h / w), '#fff', '#111', { hello: true }), x, y, z, false); par.add(p); return p; }
function sign9(text, w, h, bg = '#ffffff', fg = '#111') { const k = 700 / Math.max(w, h); const g = new THREE.Group(); g.add(box(w + 0.08, h + 0.08, 0.05, 0x333333, 0, 0, -0.03)); g.add(plane(w, h, fitTex9(text, Math.round(w * k), Math.round(h * k), bg, fg), 0, 0, 0.005, false)); return g; }
function paper9(text, w = 0.5, h = 0.65, fg = '#111', bg = '#ffffff') { const g = new THREE.Group(); g.add(box(w + 0.02, h + 0.02, 0.015, 0xe8e8e8, 0, 0, -0.01)); g.add(plane(w, h, fitTex9(text, 420, Math.round(420 * h / w), bg, fg), 0, 0, 0.006, false)); return g; }
const lab9 = fg => (W, t) => t && camLabel(W, t, { bg: '#ffffff', fg });
// SH + ex: [[maker, [x,z,ry,y], pose], ...] extra people, lab: text label with lfg colour
function S9(o) { return SH({ ...o, set: W => { const c = (o.set && o.set(W)) || {}; c.ex = (o.ex || []).map(([mk, [x = 0, z = 0, ry = 0, y = 0], pose]) => { const P = mk(); P.g.position.set(x, y, z); P.g.rotation.y = ry; P.g.userData.y0 = y; W.scene.add(P.g); return { P, pose }; }); return c; }, upd: (t, d, c, W) => { c.ex.forEach(e => { e.P.g.position.y = e.P.g.userData.y0; pose8(e.P, e.pose, t); }); return o.upd && o.upd(t, d, c, W); } }); }
function bulbs9(par, n, place, s = 0.07, seed = 4) { // twinkling string lights: 4 instanced groups
  const cs = [0xff3b3b, 0xffe04d, 0x4dff7a, 0x5ab4ff]; const r = rng(seed); const ms = []; const M = new THREE.Matrix4();
  cs.forEach((c, i) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(s, s, s), basic9(c), Math.ceil(n / 4)); for (let j = 0; j < m.count; j++) { const [x, y, z] = place(r); M.makeTranslation(x, y, z); m.setMatrixAt(j, M); } m.frustumCulled = false; par.add(m); ms.push(m); });
  const C = cs.map(c => new THREE.Color(c)); const g = new THREE.Group(); g.userData.idle = t => ms.forEach((m, i) => m.material.color.copy(C[i]).multiplyScalar(0.65 + 0.35 * sin(t * 9 + i * 1.6))); par.add(g); return ms; }
const housePlace9 = r => { const k = r(); if (k < 0.45) return [(r() - 0.5) * 3.95, 0.1 + r() * 2.85, 1.55]; if (k < 0.6) return [(r() < 0.5 ? -1 : 1) * 2.04, r() * 2.9, (r() - 0.5) * 2.9]; const q = r(); return [(r() - 0.5) * 4.4 * (1 - q), 3.08 + 1.75 * q, 1.95 * (1 - q) + 0.08]; };

/* =========================== CHRISTMAS LIGHTS / GLENN + JUDITH THE LAMP (batch 9, classic) =========================== */
function youLT() { const P = person({ shirt: 0x7a2e8e, pants: 0x2e3a5e, hair: 0xb5651d, skin: 0xf0c8a0, shoe: 0x5a3a22, brow: 0x8a4a1a }); P.head.add(box(0.66, 0.22, 0.66, 0x2ec4b6, 0, 0.64, 0)); P.head.add(box(0.68, 0.09, 0.68, 0xffffff, 0, 0.55, 0)); P.head.add(blob(0.12, 0xffffff, 0, 0.83, 0)); P.torso.add(box(0.76, 0.12, 0.48, 0xffd21f, 0, 0.8, 0)); P.torso.add(box(0.16, 0.4, 0.06, 0xffd21f, 0.15, 0.6, 0.23)); eyeWhites(P); return P; }
function glenn9() { const P = person({ shirt: 0xd9342b, pants: 0x3a3a3a, hair: 0xe8e8e8, skin: 0xe0ac69, shoe: 0x222222, brow: 0xdddddd }); P.head.add(box(0.34, 0.08, 0.05, 0xe8e8e8, 0, 0.22, 0.31)); P.torso.add(box(0.2, 0.2, 0.02, 0x2e9a4a, -0.15, 0.35, 0.215)); tag9(P.torso, 'GLENN', 0.12, 0.62, 0.222); eyeWhites(P); return P; }
function uncle9() { const P = person({ shirt: 0x8a8f99, pants: 0x5a4a3a, hair: null, skin: 0xf1c27d, shoe: 0x222222, brow: 0x888888 }); P.torso.scale.set(1.2, 1, 1.3); eyeWhites(P); return P; }
function judith9(tag = true) { const g = new THREE.Group(); g.add(cyl(0.2, 0.24, 0.07, 0xd9b84a, 12, 0, 0.035, 0)); g.add(cyl(0.04, 0.04, 0.6, 0xd9b84a, 8, 0, 0.35, 0)); const sh = cyl(0.17, 0.34, 0.38, 0xfff0a8, 12, 0, 0.75, 0); sh.material = basic9(0xffe78a); g.add(sh); const pl = new THREE.PointLight(0xffd070, 3, 4); pl.position.y = 0.75; g.add(pl); if (tag) tag9(g, 'JUDITH', 0, 0.28, 0.2, 0.34, 0.2); g.userData = { sh, pl }; return g; }
function moth9(s = 1) { const g = new THREE.Group(); g.add(box(0.1, 0.1, 0.36, 0x7a6a52)); const ws = [-1, 1].map(k => { const w = new THREE.Group(); w.position.x = k * 0.04; w.add(box(0.34, 0.02, 0.3, 0xb8a482, k * 0.2, 0, 0)); w.add(box(0.1, 0.025, 0.1, 0x5a4a3a, k * 0.22, 0.005, 0)); g.add(w); return w; }); for (const k of [-1, 1]) g.add(box(0.05, 0.06, 0.03, 0xffffff, k * 0.04, 0.03, 0.19)); const o = Math.random() * 6; g.userData.idle = t => { const a = sin(t * 28 + o) * 0.8; ws[0].rotation.z = -a; ws[1].rotation.z = a; }; g.scale.setScalar(s); return g; }
const WN9 = { sky: 0x1c2748, hemi: 1.5, sun: 0.9, sunColor: 0xb0c0ff, fogNear: 22, fogFar: 70 };
const ltLab = lab9('#c0392b');
function ltStreet(W, o = {}) { W.scene.add(box(80, 0.2, 80, 0xdfe8f4, 0, -0.1, 0)); moon8(W); for (const [x, z] of [[-9, -7], [9, -8], [0.2, -9], [12, -5]]) W.scene.add(pine(x, z, 1.5, 0x2a5a4a)); const A = house(0xc8d8f0); A.position.set(3.4, 0, -3.5); W.scene.add(A); const B = house(0xe8d0b0); B.position.set(-3.4, 0, -3.5); W.scene.add(B); if (!o.noGlenn) bulbs9(A, 700, housePlace9); B.userData.wins.forEach(w => w.material.color.set(o.lit ? 0xfff3a0 : 0x2a3350)); if (o.mine) bulbs9(B, 2200, housePlace9, 0.09, 8); const r = rng(6); const fl = []; for (let i = 0; i < 60; i++) { const f = box(0.05, 0.05, 0.05, 0xffffff); f.castShadow = false; f.userData.s = [r(), r(), r()]; f.userData.idle = t => f.position.set((f.userData.s[0] - 0.5) * 14, 7 - ((t * 0.8 + f.userData.s[2] * 7) % 7), -7 + f.userData.s[1] * 7); W.scene.add(f); } return { A, B }; }
function ltTown(W, x0, z0, n = 5) { const hs = []; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const h = house([0xc8d8f0, 0xe8d0b0, 0xd8c8f0, 0xc8e8c8][(i + j) % 4]); h.scale.setScalar(0.42); h.position.set(x0 + i * 2.4, 0, z0 - j * 2.2); W.scene.add(h); hs.push(h); } return hs; }
function moths9(W, n, seed = 5, R = [5, 3, 3], c = [0, 2.5, 0], s = 1) { const r = rng(seed); const a = []; for (let i = 0; i < n; i++) { const m = moth9(s * (0.7 + r() * 0.7)); const b = [c[0] + (r() - 0.5) * 2 * R[0], c[1] + (r() - 0.5) * 2 * R[1], c[2] + (r() - 0.5) * 2 * R[2]]; m.userData.b = b; m.rotation.y = r() * 6; W.scene.add(m); a.push(m); } return t => a.forEach((m, i) => { const b = m.userData.b; m.position.set(b[0] + sin(t * 2 + i) * 0.25, b[1] + sin(t * 3 + i * 2) * 0.2, b[2] + Math.cos(t * 2.2 + i) * 0.25); }); }
const lt = {
  glenn: (lab) => S9({ w: WN9, set: W => { ltStreet(W); ltLab(W, lab); }, ex: [[glenn9, [1.6, 0.6, -0.2], 'happy wave']], cam: lab ? [[2.6, 2.4, 5.6], [3.0, 2.4, -3], 0.6] : [[0.9, 2.4, 6.2], [1.9, 1.75, 0], 0.5] }),
  one: S9({ w: WN9, set: W => { const s = ltStreet(W, { noGlenn: true }); const J = judith9(false); J.position.set(-1.9, 0, 0.6); J.scale.setScalar(1.3); W.scene.add(J); ltLab(W, '1 LIGHT'); }, you: youLT, at: [-3.0, 0.5, 0.2], pose: 'smug', cam: [[-2.2, 2.4, 5.8], [-2.5, 1.5, 0], 0.5] }),
  judith: S9({ w: WN9, set: W => { ltStreet(W, { noGlenn: true }); const J = judith9(); J.position.set(0, 0.5, 1.0); J.scale.setScalar(1.6); W.scene.add(J); W.scene.add(box(1, 0.5, 0.8, 0x7a4f2a, 0, 0.25, 1.0)); }, cam: [[0.2, 1.9, 4.2], [0, 1.25, 1], 0.4] }),
  nice: S9({ w: WN9, set: W => ltStreet(W), you: glenn9, at: [1.8, 0.6, 0], word: 'NICE LAMP.', wordAt: c => { const h = headPos(c.P); return [h.x, h.y + 0.75, h.z]; }, wsize: 0.28, pose: 'smug talk', cam: 'body' }),
  buy: S9({ w: WN9, set: W => { ltStreet(W, { noGlenn: true }); const r = rng(3); for (let i = 0; i < 26; i++) { const b = new THREE.Group(); b.add(box(0.8, 0.6, 0.6, 0xc08a50)); b.add(plane(0.6, 0.25, fitTex9('LIGHTS', 400, 160, '#ffd21f', '#d9342b'), 0, 0, 0.31, false)); const row = Math.floor(i / 7); b.position.set(-2.7 + (i % 7) * 0.9 + r() * 0.05, 0.3 + row * 0.62, -0.9); W.scene.add(b); } ltLab(W, '90,000 LIGHTS'); }, you: youLT, at: [0, 0.5, 0], pose: 'happy armsup', cam: 'body', r0: 5.6, r1: 5.0 }),
  mine: S9({ w: WN9, set: W => ltStreet(W, { mine: true }), you: youLT, at: [-1.45, 0.2, 0.1], pose: 'happy', cam: [[-1.9, 2.6, 7.2], [-2.3, 2.2, -2], 0.6] }),
  car: S9({ w: WN9, set: W => { ltStreet(W, { mine: true }); const c = car(0x3b6fd6); c.rotation.y = 0.6; c.position.set(-0.6, 0, 0.6); W.scene.add(c); bulbs9(c, 320, r => { const k = r(); if (k < 0.35) return [(r() - 0.5) * 1.8, 0.35 + r() * 0.5, 1.74]; if (k < 0.65) return [0.93, 0.35 + r() * 0.5, (r() - 0.5) * 3.3]; return [(r() - 0.5) * 1.6, 1.48, -0.25 + (r() - 0.5) * 1.8]; }, 0.08); }, cam: [[0.4, 2.8, 6.4], [-0.6, 1.1, 0.4], 0.6] }),
  uncle: S9({ w: WN9, set: W => ltStreet(W, { mine: true }), you: uncle9, at: [0, 0.6, 0], props: (W, c) => { bulbs9(c.P.torso, 160, r => [(r() - 0.5) * 0.8, r() * 0.85, 0.24 + r() * 0.02], 0.06); bulbs9(c.P.head, 60, r => r() < 0.6 ? [(r() - 0.5) * 0.6, 0.6 + r() * 0.1, (r() - 0.5) * 0.6] : [(r() - 0.5) * 0.58, 0.5 + r() * 0.1, 0.31], 0.06, 9); tag9(c.P.torso, 'UNCLE MORTY', 0, 0.5, 0.28, 0.44, 0.22); ltLab(W, ''); }, pose: 'sad flat', cam: 'body', r0: 4.0, r1: 3.5 }),
  plug: S9({ w: WN9, set: W => { ltStreet(W, { noGlenn: true }); const o = new THREE.Group(); o.position.set(0.75, 1.5, 1.0); W.scene.add(o); o.add(box(0.1, 1.6, 0.1, 0x7a4f2a, 0, -0.75, 0)); o.add(box(0.3, 0.4, 0.1, 0xffffff, 0, 0, 0)); for (const x of [-0.05, 0.05]) o.add(box(0.03, 0.1, 0.02, 0x111111, x, 0, 0.06)); return {}; }, you: youLT, at: [0, 0.8, 0.3], props: (W, c) => { const p = box(0.12, 0.12, 0.16, 0x2e9a4a, 0, -0.15, 0.12); c.P.rArm.userData.end.add(p); }, pose: 'happy', upd: (t, d, c) => { const k = ease(clamp(t / (d * 0.5))); c.P.rArm.rotation.x = lerp(-0.4, -1.25, k); if (k >= 1) { pose8(c.P, 'gasp', t); return { flash: Math.max(0, 0.9 - (t - d * 0.5) * 2.5) }; } }, cam: 'body', r0: 4.2, r1: 3.6 }),
  dark: (next) => S9({ w: { ...WN9, hemi: 1.1 }, set: W => { W.scene.add(box(80, 0.2, 80, 0xcfdcec, 0, -0.1, 0)); W.scene.add(box(80, 0.05, 1.0, 0x444a50, 0, 0.02, 2.4)); const hs = ltTown(W, -4.8, 0.5); const you = house(0xe8d0b0); you.scale.setScalar(0.42); you.position.set(0, 0, 4.4); if (!next) { W.scene.add(you); bulbs9(you, 1500, housePlace9, 0.16); } ltLab(W, next ? 'NEXT TOWN' : 'YOUR TOWN'); return { hs }; }, upd: (t, d, c) => c.hs.forEach((h, i) => { const on = t < d * 0.12 + i * d * 0.03; h.userData.wins.forEach(w => { if (!w.userData.m) { w.material = basic9(0xfff3a0); w.userData.m = 1; } w.material.color.set(on ? 0xfff3a0 : 0x141a2c); }); }), cam: [[0, 9.5, 12], [0, 0.4, 0.4], 0.6] }),
  space: S9({ w: { sky: 0x05060f, hemi: 1.0, fog: false }, set: W => { W.scene.background = new THREE.Color(0x05060f); starField(W); const E = earth(3); E.position.set(0, 1.0, -4); W.scene.add(E); const s = sprite(starTex('#fffbd0'), 1); s.position.set(0.5, 1.8, -0.9); W.scene.add(s); const w = worldWord(W, 'YOUR HOUSE', { fg: '#d9342b', size: 0.4 }); w.position.set(0.9, 3.0, -0.8); return { s }; }, upd: (t, d, c) => { c.s.scale.setScalar(1.0 + Math.abs(sin(t * 12)) * 0.7); c.s.material.rotation = t; }, cam: [[0, 1.4, 8.6], [0, 1.0, -4], 0.8] }),
  phil: (mode) => S9({ w: { sky: 0x05060f, hemi: 1.5, fog: false }, set: W => { W.scene.background = new THREE.Color(0x05060f); starField(W); const E = earth(3); E.position.set(3.2, -1.2, -7); W.scene.add(E); const s = sprite(starTex('#fffbd0'), 1.4); s.position.set(1.9, 0.6, -4.2); W.scene.add(s); return { s }; }, you: () => { const P = person({ shirt: 0xf2f2f2, pants: 0xf2f2f2, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0xbbbbbb, brow: 0x111111 }); fishbowl(P); tag9(P.torso, 'PHILLIP', 0.1, 0.6, 0.222); eyeWhites(P); return P; }, at: [-0.3, 0, 0.15], props: (W, c) => { if (mode) { const p = paper9('COMPLAINT\nTOO BRIGHT', 0.6, 0.45, '#d9342b'); p.position.set(0, -0.2, 0.3); p.rotation.x = 1.2; c.P.rArm.userData.end.add(p); } }, pose: mode ? 'angry' : 'sad', upd: (t, d, c) => { c.s.scale.setScalar(1.4 + Math.abs(sin(t * 12)) * 0.8); c.P.g.position.y = sin(t * 1.5) * 0.1; c.P.g.rotation.z = sin(t) * 0.1; if (mode) { c.P.rArm.rotation.x = -1.25; c.P.rArm.rotation.z = -0.25; } else { c.P.lArm.rotation.x = -2.0; c.P.lArm.rotation.z = 0.35; c.P.eyes.forEach(e => e.scale.y = 0.45); } }, cam: 'body', r0: 4.4, r1: 3.8 }),
  moth: S9({ w: WN9, set: W => { ltStreet(W, { mine: true }); const m = moth9(1.7); W.scene.add(m); const f = moths9(W, 8, 3, [2, 0.8, 1], [0, 3.0, -1.2], 1.0); return { m, f }; }, upd: (t, d, c) => { c.m.position.set(sin(t * 3) * 0.2, 2.1 + sin(t * 5) * 0.1, 1.0); c.m.rotation.set(0.5, 0.4 + sin(t * 2) * 0.3, 0); c.f(t); }, cam: [[0.2, 2.5, 4.6], [0, 1.9, 1], 0.4] }),
  swarm: S9({ w: WN9, set: W => { ltStreet(W, { mine: true }); ltLab(W, '11,000,000 MOTHS'); return { f: moths9(W, 130, 5, [4.5, 2.2, 2.4], [-1, 3.0, 0], 1.1) }; }, you: youLT, at: [-0.6, 2.0, 0], pose: 'shock', upd: (t, d, c) => c.f(t), cam: 'body', r0: 5.4, r1: 4.9 }),
  lift: S9({ w: WN9, set: W => { const s = ltStreet(W, { mine: true }); return { s, f: null, g: s.B }; }, props: (W, c) => { const ms = []; const r = rng(8); for (let i = 0; i < 46; i++) { const m = moth9(1.5); m.position.set((r() - 0.5) * 5, 2.2 + r() * 3.2, (r() - 0.3) * 4); m.rotation.y = r() * 6; c.g.add(m); ms.push(m); } W.scene.add(box(4, 0.04, 3, 0x7a5a3a, -3.4, 0.03, -3.5)); }, you: youLT, at: [-1.5, 0.8, -2.6], pose: 'armsup', upd: (t, d, c) => { c.g.position.y = ease(t / d) * 2.6; c.g.rotation.z = sin(t * 3) * 0.05; }, cam: [[-1.8, 2.8, 9.6], [-2.6, 2.9, -2], 0.4] }),
  fly: S9({ w: {}, set: W => { W.scene.add(box(90, 0.2, 90, 0xd8b84a, 0, -0.1, 0)); for (let x = -20; x <= 20; x += 1) for (let z = -14; z < 5; z += 2.2) { W.scene.add(box(0.5, 0.9, 0.5, (x + z) % 2 ? 0x6a9a3a : 0x7aa84a, x, 0.45, z)); } W.scene.add(sunSprite()); const g = new THREE.Group(); W.scene.add(g); const h = house(0xe8d0b0); g.add(h); bulbs9(h, 1400, housePlace9, 0.09, 8); const r = rng(8); for (let i = 0; i < 46; i++) { const m = moth9(1.5); m.position.set((r() - 0.5) * 6, 2.4 + r() * 3, (r() - 0.3) * 4); m.rotation.y = PI / 2; g.add(m); } const s = signPost('NEBRASKA', { w: 2.0, h: 0.6, pole: 1.6 }); s.position.set(0.45, 0, 4.4); W.scene.add(s); return { g }; }, upd: (t, d, c) => { c.g.position.set(lerp(-1.4, 0.8, t / d), 3.6 + sin(t * 3) * 0.2, -3); c.g.rotation.z = sin(t * 2.5) * 0.06; }, cam: [[0, 3.6, 12], [0, 3.9, -2], 0.6] }),
  wave: S9({ w: WN9, set: W => { const s = ltStreet(W); s.B.visible = false; W.scene.add(box(4, 0.04, 3, 0x7a5a3a, -3.4, 0.03, -3.5)); }, you: glenn9, at: [1.6, 0.8, -0.1], pose: 'smug wave', cam: 'body' }),
  bill: S9({ w: WN9, set: W => { const s = ltStreet(W); s.B.visible = false; W.scene.add(box(4, 0.04, 3, 0x7a5a3a, -3.4, 0.03, -3.5)); ltLab(W, '$900,000'); }, you: youLT, at: [-2.2, 0.8, 0.1], props: (W, c) => { const p = paper9('ELECTRIC\nBILL', 1.05, 0.6, '#d9342b'); p.position.set(0, 1.5, 0.7); p.rotation.x = -0.1; c.P.g.add(p); }, pose: 'shock', upd: (t, d, c) => { c.P.lArm.rotation.set(-1.35, 0, 0.25); c.P.rArm.rotation.set(-1.35, 0, -0.25); }, cam: 'body', r0: 4.6, r1: 4.0, dy: 0.3, ty: 0.3 }),
  still: (out) => S9({ w: { ...WN9, hemi: out ? 1.1 : 1.5 }, set: W => { const s = ltStreet(W, { noGlenn: out }); s.B.visible = false; W.scene.add(box(4, 0.04, 3, 0x7a5a3a, -3.4, 0.03, -3.5)); if (out) { const J = judith9(); J.position.set(-2.0, 0.4, 0.9); J.scale.setScalar(1.7); W.scene.add(J); return { J }; } }, you: out ? null : youLT, at: [-2.2, 0.8, 0.1], props: (W, c) => { if (!out) { const J = judith9(); J.position.set(0, 0.95, 0.55); c.P.g.add(J); } }, pose: 'happy hold', upd: (t, d, c) => { if (out) { const on = t < d * 0.25 || (t < d * 0.55 && sin(t * 40) > 0); c.J.userData.sh.material.color.set(on ? 0xffe78a : 0x4a4636); c.J.userData.pl.intensity = on ? 3 : 0; } }, cam: out ? [[-1.8, 1.8, 4.2], [-2.0, 1.2, 0.9], 0.3] : 'body', r0: 4.0, r1: 3.4 }),
  final: S9({ w: { ...WN9, hemi: 1.2 }, set: W => { const s = ltStreet(W, { noGlenn: true }); s.B.visible = false; }, you: youLT, at: [-2.2, 0.8, 0.1], props: (W, c) => { const J = judith9(false); J.userData.sh.material.color.set(0x4a4636); J.userData.pl.intensity = 0; J.position.set(0, 0.85, 0.5); c.P.g.add(J); }, pose: 'sad hold', cam: 'face', r0: 3.8, r1: 2.6 }),
};
videos.lights = [
  { at: 0, build: lt.glenn('') }, { at: 2, build: lt.glenn('9,000 LIGHTS') }, { at: 3, build: lt.one }, { at: 5, build: lt.judith }, { at: 6, build: lt.nice },
  { at: 8, build: push8(W => { ltStreet(W, { noGlenn: true }); W.scene.background = new THREE.Color(0x1c2748); W.scene.fog.color.set(0x2a3658); }, youLT, [0, 1.0, 0.2]) }, { at: 11, build: lt.buy }, { at: 12, build: lt.mine }, { at: 14, build: lt.car }, { at: 15, build: lt.uncle }, { at: 17, build: lt.plug },
  { at: 18, build: lt.dark(false) }, { at: 20, build: lt.dark(true) }, { at: 21, build: lt.space }, { at: 23, build: lt.phil(0) }, { at: 25, build: lt.phil(1) }, { at: 26, build: lt.moth }, { at: 27, build: lt.swarm },
  { at: 28, build: lt.lift }, { at: 30, build: lt.fly }, { at: 32, build: lt.wave }, { at: 33, build: lt.bill }, { at: 36, build: lt.still(false) }, { at: 38, build: lt.still(true) }, { at: 39, build: lt.final },
];

/* =========================== MOLE STANLEY (batch 9, classic) =========================== */
function youML(o = {}) { const P = person({ shirt: 0xf28c28, pants: 0x3a5a7a, hair: 0x2b1a10, skin: 0xe0ac69, shoe: 0x6b4a2e, brow: 0x111111, longHair: true }); P.head.add(box(0.64, 0.12, 0.2, 0x2b1a10, 0, 0.53, 0.24)); if (o.dirt) { const r = rng(4); for (let i = 0; i < 12; i++) P.torso.add(box(0.1 + r() * 0.1, 0.08, 0.02, 0x5a3a22, (r() - 0.5) * 0.6, 0.15 + r() * 0.6, 0.213)); for (const [x, y] of [[-0.2, 0.15], [0.21, 0.5], [0.2, 0.2]]) P.head.add(box(0.12, 0.08, 0.02, 0x5a3a22, x, y, 0.292)); } if (o.vest) { P.torso.add(box(0.76, 0.6, 0.46, 0xd8ff3a, 0, 0.5, 0)); P.torso.add(box(0.77, 0.08, 0.47, 0x888888, 0, 0.45, 0)); } return P; }
function spoon9(s = 1) { const g = new THREE.Group(); g.add(box(0.05, 0.45, 0.03, 0xc8ccd2, 0, 0, 0)); const b = blob(0.11, 0xd8dce2, 0, 0.3, 0, 1); b.scale.set(1, 1.3, 0.4); g.add(b); g.scale.setScalar(s); return g; }
function waffle9() { const g = new THREE.Group(); g.add(cyl(0.2, 0.2, 0.05, 0xd9963a, 12)); for (const k of [-0.08, 0, 0.08]) { g.add(box(0.36, 0.02, 0.025, 0xf0bb62, 0, 0.03, k)); g.add(box(0.025, 0.02, 0.36, 0xf0bb62, k, 0.03, 0)); } g.add(box(0.09, 0.05, 0.09, 0xfff3a0, 0, 0.06, 0)); return g; }
function holdIn(P, obj, arm = 'rArm', y = -0.15, z = 0.1) { obj.position.set(0, y, z); P[arm].userData.end.add(obj); return obj; }
function mole9(o = {}) { const g = new THREE.Group(); const C = 0x5a4636; const b = blob(0.4, C, 0, 0.42, 0, 1); b.scale.set(1, 1.12, 0.9); g.add(b);
  const head = new THREE.Group(); head.position.set(0, 0.85, 0.05); g.add(head); head.add(blob(0.3, C, 0, 0.05, 0, 1)); const sn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 8), mat(0x7a6250)); sn.rotation.x = PI / 2; sn.position.set(0, 0.0, 0.36); head.add(sn); head.add(blob(0.075, 0xff8fa8, 0, 0.0, 0.54, 1));
  for (const x of [-0.12, 0.12]) { head.add(box(0.05, 0.05, 0.03, 0x111111, x, 0.14, 0.26)); if (o.glasses) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 5, 12), mat(0xffd21f)); r.position.set(x, 0.14, 0.29); head.add(r); } }
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.34, 0.6, 0.1); a.add(box(0.16, 0.14, 0.34, C, 0, 0, 0.12)); a.add(box(0.26, 0.08, 0.2, 0xffb0a0, 0, 0, 0.36)); for (const k of [-0.08, 0, 0.08]) a.add(box(0.04, 0.04, 0.12, 0xfff0e0, k, 0, 0.5)); g.add(a); return a; });
  for (const x of [-0.18, 0.18]) g.add(box(0.2, 0.08, 0.3, 0xffb0a0, x, 0.04, 0.14));
  if (o.suit) { const s = blob(0.43, 0x2a3350, 0, 0.42, -0.01, 1); s.scale.set(1, 1.08, 0.9); g.add(s); g.add(box(0.16, 0.3, 0.04, 0xffffff, 0, 0.55, 0.37)); g.add(box(0.07, 0.28, 0.04, 0xd9342b, 0, 0.53, 0.395)); }
  if (o.tag) tag9(g, o.tag, 0, 0.36, 0.42, 0.44, 0.24);
  g.userData = { head, arms }; g.scale.setScalar(o.s || 1); return g; }
function moleIdle(m, t) { m.userData.head.rotation.y = sin(t * 2.2) * 0.25; m.userData.arms.forEach((a, i) => a.rotation.x = sin(t * 5 + i * 2) * 0.15); }
function hole9(W, x = 0, z = 0.6, s = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); W.scene.add(g); const d = cyl(0.6, 0.6, 0.02, 0x1a100a, 16, 0, 0.02, 0); d.material = basic9(0x140c07); g.add(d); const r = rng(5); for (let i = 0; i < 13; i++) { const a = i / 13 * PI * 2; g.add(blob(0.17 + r() * 0.1, i % 2 ? 0x6b4a2e : 0x7a5636, Math.cos(a) * 0.72, 0.06, sin(a) * 0.72)); } return g; }
function yardML(W) { outside(W.scene, 0x6ac85c, false); W.scene.add(sunSprite()); W.scene.add(fence(-5.5, -12, 12)); const h = house(0xf2e2c2); h.position.set(-2.4, 0, -9); W.scene.add(h); W.scene.add(flowers()); for (const [x, z] of [[4, -4], [-5, -3.5]]) W.scene.add(tree(x, z, 1.3)); }
function under9(W) { W.scene.background = new THREE.Color(0x3a2616); W.scene.add(box(30, 14, 0.4, 0x5a3c24, 0, 2, -1.6)); W.scene.add(box(30, 3, 3.2, 0x6b4a2e, 0, -1.5, 0)); W.scene.add(box(30, 3, 3.2, 0x6b4a2e, 0, 4.4, 0)); const r = rng(7); for (let i = 0; i < 40; i++) { const up = r() < 0.5; W.scene.add(blob(0.1 + r() * 0.2, [0x8a8a8e, 0x7a5636, 0x9a7a5a][i % 3], (r() - 0.5) * 16, up ? 3.1 + r() * 1.8 : -0.1 - r() * 1.6, 1.5)); } for (let i = 0; i < 4; i++) { const w = new THREE.Group(); for (let j = 0; j < 4; j++) w.add(blob(0.07, 0xff9ab0, j * 0.1, sin(j) * 0.05, 0)); w.position.set(-4 + i * 2.6, 3.2 + (i % 2) * 0.5, 1.62); W.scene.add(w); } }
function harold9() { const P = person({ shirt: 0x9fd8ff, pants: 0x9fd8ff, hair: 0xbbbbbb, skin: 0x8d5524, shoe: 0xff9ab8, brow: 0x888888 }); P.head.add(box(0.2, 0.06, 0.04, 0x888888, 0, 0.21, 0.31)); P.torso.add(box(0.6, 0.7, 0.03, 0xffffff, 0, 0.3, 0.22)); tag9(P.torso, 'HAROLD', 0, 0.52, 0.245); return P; }
function kitML(W, hole = true) { room(W.scene, 0xffe9a8, 0xd8b08a, 14, false); W.scene.add(box(3.4, 1.0, 0.9, 0x5a9a8a, 1.2, 0.5, -2.2)); W.scene.add(box(3.5, 0.08, 1.0, 0xf2f2f2, 1.2, 1.04, -2.2)); const ir = new THREE.Group(); ir.position.set(0.6, 1.08, -2.0); W.scene.add(ir); ir.add(box(0.6, 0.12, 0.5, 0x333333, 0, 0.06, 0)); const top = box(0.6, 0.1, 0.5, 0x444444, 0, 0.35, -0.22); top.rotation.x = -1.1; ir.add(top); const wf = waffle9(); wf.position.y = 0.15; ir.add(wf); for (let i = 0; i < 5; i++) { const w = waffle9(); w.position.set(1.7, 1.12 + i * 0.07, -2.0); W.scene.add(w); } W.scene.add(box(1.3, 1.0, 0.05, 0x9fd8ff, 1.0, 2.8, -2.88)); if (hole) hole9(W, -0.55, 0.8); }
function vaultML(W) { W.scene.add(box(14, 0.2, 14, 0x8a9098, 0, -0.1, 0)); W.scene.add(box(14, 8, 0.2, 0xa8b0ba, 0, 4, -3)); W.scene.add(box(0.2, 8, 14, 0x98a0aa, -5, 4, 0)); const d = cyl(1.4, 1.4, 0.3, 0xc8ccd2, 24, 0, 2.2, -2.8); d.rotation.x = PI / 2; W.scene.add(d); for (let i = 0; i < 4; i++) { const b = box(1.6, 0.1, 0.1, 0x7a8088, 0, 2.2, -2.58); b.rotation.z = i * PI / 4; W.scene.add(b); } for (const [X, n] of [[-2.0, 4], [2.0, 4]]) for (let r = 0; r < n; r++) for (let i = 0; i < n - r; i++) W.scene.add(box(0.45, 0.2, 0.7, 0xffc21f, X + (i - (n - r - 1) / 2) * 0.48, 0.1 + r * 0.21, -1.6)); for (let i = 0; i < 5; i++) { const m = money(1.4); m.position.set(0.9 + (i % 3) * 0.2, 0.03 + i * 0.04, 0.2); W.scene.add(m); } W.scene.add(sign9('FIRST LOAF BANK', 1.8, 0.4, '#1e3a8a', '#ffd21f').translateY(4.2).translateZ(-2.85)); hole9(W, 0, 0.6); }
function cop9(hat = 0x1e2a5a, skin = 0xc68642) { const P = person({ shirt: 0x2f4a9a, pants: 0x1e2a5a, hair: 0x2b1a10, skin, shoe: 0x111111, cap: hat, brow: 0x111111 }); P.torso.add(box(0.12, 0.14, 0.02, 0xffd21f, -0.18, 0.62, 0.22)); return P; }
function popUp9(P, t, d, x, z, y1 = -0.85) { P.g.position.set(x, lerp(-2.4, y1, ease(clamp(t / 0.35))), z); }
const mlLab = lab9('#6b4a2e');
const ml = {
  hole: S9({ set: W => { yardML(W); hole9(W, 0, 0.6, 1.2); }, you: youML, at: [-0.3, -1.1, 0.1], pose: 'gasp', upd: (t, d, c) => { c.P.head.rotation.x = 0.35; }, cam: [[0.3, 3.0, 5.2], [0, 1.0, -0.3], 0.5] }),
  it: (tag, lab) => S9({ set: W => { yardML(W); hole9(W, 0, 0.6, 1.1); const m = mole9({ tag, s: 1.35 }); W.scene.add(m); mlLab(W, lab); return { m }; }, upd: (t, d, c) => { c.m.position.set(0, lerp(tag || lab ? -0.1 : -1.4, -0.1, ease(clamp(t / 0.4))), 0.6); moleIdle(c.m, t); }, cam: [[0.3, 2.0, 4.4], [0, 1.0, 0.6], 0.5] }),
  yell: S9({ set: W => { yardML(W); hole9(W, 0.2, 1.0, 1.1); }, you: youML, at: [-0.6, 0.1, 0.5], word: 'HELLO?!', wordAt: () => [0.5, 2.4, 0.6], pose: 'talk', upd: (t, d, c) => { c.P.torso.rotation.x = 0; c.P.g.rotation.x = 0.35; c.P.mouth.scale.set(2, 3 + sin(t * 14), 1); c.P.lArm.rotation.x = -0.7; c.P.rArm.rotation.x = -0.7; }, cam: [[0.8, 2.2, 5.4], [0, 1.25, 0.6], 0.5] }),
  silent: S9({ set: W => { yardML(W); hole9(W, 0, 0.6, 1.3); const w = worldWord(W, '...', { fg: '#6b4a2e', size: 0.35 }); w.position.set(0, 1.25, 0.6); }, cam: [[0.2, 2.6, 3.8], [0, 0.7, 0.6], 0.4] }),
  digin: S9({ set: W => { yardML(W); hole9(W, 0, 0.6, 1.2); const r = rng(3); const ds = []; for (let i = 0; i < 14; i++) { const b = blob(0.07 + r() * 0.06, 0x6b4a2e); b.userData.s = [r(), r(), r()]; W.scene.add(b); ds.push(b); } return { ds }; }, you: () => youML(), at: [0, 0.6, 0, -0.95], props: (W, c) => holdIn(c.P, spoon9(1.2)), pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.6 + sin(t * 16) * 0.5; c.ds.forEach(b => { const [a, e, f] = b.userData.s; const k = (t * 1.6 + f) % 1; b.position.set((a - 0.5) * 3 * k, 0.3 + sin(k * PI) * (1.2 + e), 0.6 + (e - 0.3) * 1.6 * k); }); }, cam: [[0.3, 2.2, 4.6], [0, 1.0, 0.5], 0.4] }),
  spoon: S9({ set: W => { yardML(W); const s = spoon9(2.2); s.position.set(0, 1.25, 1.2); W.scene.add(s); mlLab(W, '1 SOUP SPOON'); return { s }; }, upd: (t, d, c) => { c.s.rotation.y = sin(t * 2) * 0.5; c.s.rotation.z = 0.2; }, cam: [[0, 1.9, 4.4], [0, 1.45, 1.2], 0.3] }),
  tunnel: (lab, dir = 1) => S9({ set: W => { under9(W); mlLab(W, lab); const f = box(1, 3, 3.2, 0x6b4a2e, 0, 1.4, 0); W.scene.add(f); f.scale.x = 16; return { f }; }, you: () => youML({ dirt: true }), at: [0, 0.3, dir * PI / 2 * 0.62], props: (W, c) => holdIn(c.P, spoon9(1.2)), pose: 'smug', upd: (t, d, c) => { const x = lerp(-0.7, 0.5, t / d) * dir; c.P.g.position.x = x; walkCycle(c.P, t, 7, 0.35); c.P.rArm.rotation.x = -1.5 + sin(t * 18) * 0.5; c.f.position.x = x + dir * 8.9; }, cam: [[0, 1.9, 6.0], [0, 1.55, 0], 0.5] }),
  kitchen: (mode) => S9({ set: W => { kitML(W); if (mode === 'har') mlLab(W, ''); }, ex: [[harold9, [0.8, -0.6, -0.5], mode === 'waf' ? 'happy' : 'shock']], you: () => youML({ dirt: true }), at: [-0.55, 0.8, 0.4, -0.85], pose: mode === 'take' ? 'happy' : 'smug', props: (W, c) => { if (mode === 'take') holdIn(c.P, waffle9(), 'rArm', -0.25, 0.1).rotation.x = PI / 2; if (mode === 'waf') { const p = waffle9(); p.scale.setScalar(1.3); holdIn(c.ex[0].P, p, 'rArm', -0.2, 0.2); } }, upd: (t, d, c) => { if (mode === 'pop') popUp9(c.P, t, d, -0.55, 0.8); if (mode === 'take') c.P.rArm.rotation.x = -2.4; if (mode === 'waf') c.ex[0].P.rArm.rotation.x = -1.4; }, cam: mode === 'waf' ? [[0.9, 2.2, 3.9], [0.6, 1.5, -0.6], 0.4] : [[0.15, 2.5, 6.6], [0.15, 0.95, 0], 0.5] }),
  vault: (mode) => S9({ w: { hemi: mode === 'am' ? 1.6 : 2.2 }, set: W => { vaultML(W); mlLab(W, mode === 'am' ? '2:00 AM' : ''); }, you: () => youML({ dirt: true }), at: [0, 0.6, 0, -0.9], props: (W, c) => holdIn(c.P, spoon9(1.2)), pose: mode === 'pop' ? 'shock' : 'gasp', upd: (t, d, c) => { if (mode === 'pop') popUp9(c.P, t, d, 0, 0.6, -0.9); c.P.head.rotation.y = mode === 'pop' ? 0 : sin(t * 3) * 0.5; if (mode === 'am') return { tint: `rgba(255,0,0,${0.12 + 0.12 * sin(t * 10)})` }; }, cam: mode === 'in' ? [[0.4, 3.0, 6.8], [0, 1.0, -0.3], 0.6] : [[0.2, 2.3, 5.4], [0, 0.85, 0.4], 0.5] }),
  cops: (mode) => S9({ w: { hemi: 1.7 }, set: W => vaultML(W), ex: [[() => cop9(), [-1.15, -0.3, 0.5], 'angry'], [() => cop9(0x1e2a5a, 0xf1c27d), [1.15, -0.3, -0.5], 'angry']], you: () => youML({ dirt: true }), at: [0, 0.6, 0, -0.85], props: (W, c) => { holdIn(c.P, spoon9(1.2)); holdIn(c.P, waffle9(), 'lArm', -0.25, 0.1).rotation.x = PI / 2; for (const e of c.ex) { const f = box(0.09, 0.09, 0.3, 0x222222); holdIn(e.P, f, 'rArm', -0.12, 0.15); } }, pose: mode === 'find' ? 'shock' : 'talk', upd: (t, d, c) => { c.P.lArm.rotation.set(0, 0, 0); c.P.rArm.rotation.set(0, 0, 0); if (mode === 'say') { c.P.lArm.rotation.x = -0.6; c.P.rArm.rotation.z = 1.4; c.P.brow(0.3); } else { c.P.lArm.rotation.x = c.P.rArm.rotation.x = -2.5; } c.ex.forEach(e => e.P.rArm.rotation.x = -1.4); return { tint: sin(t * 12) > 0 ? 'rgba(255,0,0,0.1)' : 'rgba(0,60,255,0.1)' }; }, cam: mode === 'say' ? (t, d, c, W) => look(W.camera, [0.2, 1.9, lerp(3.9, 3.5, t / d)], [0.05, 1.15, 0.5]) : [[0.1, 2.5, 6.4], [0, 1.05, 0], 0.5] }),
  court: (mode) => S9({ set: W => { const J = courtSet(W); const m = mole9({ glasses: true, tag: 'STANLEY', s: 1.1 }); m.position.set(0.15, 1.05, 0.35); W.scene.add(m); const L = mole9({ suit: true, s: 1.5 }); L.position.set(1.15, 0.2, 1.1); L.rotation.y = -0.2; W.scene.add(L); W.scene.add(box(0.5, 0.34, 0.16, 0x7a4f2a, 1.15, 0.17, 1.95)); mlLab(W, mode === 'lawyer' ? 'STANLEY + LAWYER' : mode === 'good' ? 'UNDEFEATED' : ''); return { J, m, L }; }, ex: [[() => youML({ dirt: true }), [-1.2, 1.2, 0.3], mode === 'good' ? 'sad' : 'gasp']], upd: (t, d, c) => { moleIdle(c.m, t); moleIdle(c.L, t * 1.4); c.L.userData.arms[1].rotation.x = -1.2 + sin(t * 8) * 0.3; c.J.rArm.rotation.x = -1.2 - Math.max(0, sin(t * 6)) * 0.6; }, cam: mode === 'lawyer' ? [[0.2, 2.7, 8.0], [0, 1.4, -0.3], 0.6] : mode === 'mole' ? [[1.2, 1.9, 4.6], [1.1, 1.3, 1.1], 0.4] : [[0.9, 2.3, 5.6], [0.6, 1.5, 0.4], 0.4] }),
  fill: S9({ set: W => { yardML(W); for (const [x, z] of [[-1.8, 0.2], [1.6, -0.4], [-0.9, -1.8], [1.9, 1.6], [0.5, 1.2]]) hole9(W, x, z, 0.75); mlLab(W, '40 HOURS'); }, you: () => youML({ vest: true, dirt: true }), at: [-0.2, 0.3, 0.2], props: (W, c) => holdIn(c.P, spoon9(1.2)), pose: 'sad', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.9 + sin(t * 6) * 0.5; c.P.head.rotation.x = 0.2; }, cam: [[0.3, 3.0, 5.8], [0, 1.2, 0], 0.5] }),
  win: (pool) => S9({ set: W => { outside(W.scene, 0x6ac85c, false); W.scene.add(sunSprite()); const h = house(0xf2e2c2); h.position.set(0, 0, -5); W.scene.add(h); if (pool) { W.scene.add(box(4.4, 0.12, 3.0, 0xe8e0d0, 0, 0.03, 0.2)); const p = box(3.8, 0.06, 2.4, 0x3fb8f0, 0, 0.09, 0.2); W.scene.add(p); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.18, 8, 16), mat(0xff6f91)); ring.rotation.x = PI / 2; ring.position.set(0, 0.28, 0.5); W.scene.add(ring); } const m = mole9({ glasses: !pool, tag: pool ? null : 'STANLEY', s: 1.4 }); m.position.set(0, pool ? 0.1 : 0, pool ? 0.5 : 0.8); W.scene.add(m); if (pool) { for (const x of [-0.12, 0.12]) m.userData.head.add(box(0.2, 0.12, 0.04, 0x111111, x, 0.15, 0.29)); const u = new THREE.Group(); u.position.set(1.6, 0, -1.4); u.add(box(0.06, 2.4, 0.06, 0xffffff, 0, 1.2, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.5, 8), mat(0xffd21f)); c.position.y = 2.5; u.add(c); W.scene.add(u); } else { const s = signPost('SOLD', { w: 0.9, h: 0.45, pole: 1.3 }); s.position.set(1.05, 0, -0.4); W.scene.add(s); } return { m }; }, upd: (t, d, c) => { moleIdle(c.m, t); if (pool) c.m.rotation.y = sin(t) * 0.3; }, cam: pool ? [[0.3, 2.6, 5.6], [0.05, 0.95, 0.4], 0.5] : [[0.3, 2.4, 5.6], [0.25, 0.95, 0.4], 0.5] }),
  final: S9({ set: W => { yardML(W); hole9(W, 0, 0.6, 1.15); }, you: () => youML({ dirt: true }), at: [0, 0.6, 0, -1.0], pose: 'sad', cam: 'face', r0: 3.8, r1: 2.6 }),
};
videos.mole = [
  { at: 0, build: ml.hole }, { at: 2, build: ml.it(null, '') }, { at: 3, build: ml.it('STANLEY', '') }, { at: 4, build: ml.it('STANLEY', 'SINCE MARCH') }, { at: 6, build: ml.yell }, { at: 8, build: ml.silent },
  { at: 9, build: push8(W => { yardML(W); hole9(W, 1.0, -0.4); }, () => youML(), [0, 1.2, 0.2]) }, { at: 12, build: ml.digin }, { at: 14, build: ml.spoon }, { at: 15, build: ml.tunnel('14 HOURS') },
  { at: 17, build: ml.kitchen('pop') }, { at: 19, build: ml.kitchen('har') }, { at: 20, build: ml.kitchen('waf') }, { at: 21, build: ml.kitchen('take') }, { at: 22, build: ml.tunnel('', -1) },
  { at: 24, build: ml.vault('pop') }, { at: 26, build: ml.vault('in') }, { at: 27, build: ml.vault('am') }, { at: 28, build: ml.cops('find') }, { at: 31, build: ml.cops('say') },
  { at: 33, build: ml.court('lawyer') }, { at: 34, build: ml.court('mole') }, { at: 35, build: ml.court('good') }, { at: 36, build: ml.fill }, { at: 38, build: ml.win(false) }, { at: 40, build: ml.win(true) }, { at: 41, build: ml.final },
];

/* =========================== POTATO FOR MAYOR / GORDON (batch 9, classic) =========================== */
function youPO() { const P = person({ shirt: 0x2e7a4a, pants: 0x3a3a4a, hair: null, skin: 0xf6dcc0, shoe: 0x8a5a2a, brow: 0xc85a1a }); P.head.add(box(0.6, 0.2, 0.12, 0xd9641a, 0, 0.06, 0.26)); P.head.add(box(0.1, 0.3, 0.3, 0xd9641a, -0.28, 0.14, 0.1)); P.head.add(box(0.1, 0.3, 0.3, 0xd9641a, 0.28, 0.14, 0.1)); P.mouth.position.z = 0.335; for (const x of [-0.18, 0, 0.18]) P.torso.add(box(0.05, 0.8, 0.01, 0x1a4a2a, x, 0.42, 0.212)); return P; }
function dennis9(o = {}) { const P = person({ shirt: 0x6a4a8a, pants: 0x4a3a5a, hair: 0x2b1a10, skin: 0xc68642, shoe: 0x111111, brow: 0x111111 }); P.torso.scale.set(1.15, 1, 1.25); P.torso.add(box(0.16, 0.6, 0.02, 0xffffff, 0, 0.5, 0.213)); P.torso.add(box(0.22, 0.1, 0.03, 0x2ec4b6, 0, 0.76, 0.225)); const s = box(0.14, 1.0, 0.02, 0xffd21f, 0.05, 0.42, 0.23); s.rotation.z = 0.6; P.torso.add(s); if (!o.noTag) tag9(P.torso, o.tag || 'DENNIS', -0.17, 0.62, 0.24, 0.3, 0.18); P.head.add(box(0.4, 0.09, 0.05, 0x2b1a10, 0, 0.215, 0.315)); P.head.add(cyl(0.48, 0.48, 0.04, 0x3a2a4a, 16, 0, 0.71, 0)); P.head.add(cyl(0.3, 0.3, 0.34, 0x3a2a4a, 16, 0, 0.88, 0)); P.head.add(cyl(0.31, 0.31, 0.07, 0x2ec4b6, 16, 0, 0.76, 0)); return P; }
function gordon9(o = {}) { const g = new THREE.Group(); const b = blob(0.4, o.gold ? 0xffc21f : 0xb58a52, 0, 0.5, 0, 1); b.scale.set(0.95, 1.2, 0.85); g.add(b); if (!o.gold) for (const [x, y, z] of [[0.2, 0.25, 0.28], [-0.25, 0.35, 0.2], [0.05, 0.18, 0.31], [-0.2, 0.78, 0.2]]) g.add(box(0.06, 0.04, 0.03, 0x8a6236, x, y, z)); googly(g, -0.12, 0.62, 0.32, 0.085); googly(g, 0.12, 0.62, 0.32, 0.085);
  if (o.hat !== false) { const h = new THREE.Group(); h.position.set(0, 0.95, 0); h.rotation.z = -0.12; const c = o.gold ? 0xffc21f : 0x1a1a1a; h.add(cyl(0.22, 0.22, 0.03, c, 12)); h.add(cyl(0.14, 0.15, 0.24, c, 12, 0, 0.13, 0)); if (!o.gold) h.add(cyl(0.155, 0.155, 0.05, 0xd9342b, 12, 0, 0.05, 0)); g.add(h); }
  if (o.sash) { const s = box(0.1, 0.62, 0.03, 0xffd21f, 0.0, 0.27, 0.325); s.rotation.z = 0.95; g.add(s); } if (o.tag) tag9(g, 'GORDON', 0, 0.28, 0.4, 0.4, 0.22); g.scale.setScalar(o.s || 1); return g; }
function pothole9(W, x, z, s = 1) { const h = cyl(0.5 * s, 0.5 * s, 0.02, 0x15161a, 9, x, 0.055, z); h.material = basic9(0x15161a); h.scale.z = 0.6; W.scene.add(h); const r = rng(Math.abs(Math.round(x * 7 + z * 13)) + 3); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; W.scene.add(blob(0.08 * s + r() * 0.05, 0x5a5e66, x + Math.cos(a) * 0.55 * s, 0.07, z + sin(a) * 0.36 * s)); } }
const holes11 = [[-1.5, 2.2], [0.5, 1.5], [1.7, 2.7], [-0.5, 3.3], [-2.6, 1.1], [2.8, 1.2], [-3.4, 2.8], [1.0, 3.8], [-1.0, 0.9], [3.8, 2.3], [-1.9, 4.0]];
function streetPT(W, n = 11) { W.scene.add(box(60, 0.2, 60, 0x5cc85c, 0, -0.1, 0)); W.scene.add(box(60, 0.06, 5.2, 0x53585f, 0, 0.02, 2.4)); W.scene.add(box(60, 0.12, 0.9, 0xc8ccd2, 0, 0.03, -0.7)); W.scene.add(sunSprite()); holes11.slice(0, n).forEach(([x, z]) => pothole9(W, x, z)); for (const [x, c] of [[-5, 0xd8c8f0], [0, 0xf2d6a2], [5, 0xc8e8c8]]) { const h = house(c); h.position.set(x, 0, -4.5); W.scene.add(h); } }
function boat9(s = 1) { const g = new THREE.Group(); g.add(box(3.4, 0.7, 1.4, 0xffffff, 0, 0.5, 0)); const n = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.2, 4), mat(0xffffff)); n.rotation.z = -PI / 2; n.position.set(2.2, 0.5, 0); g.add(n); g.add(box(3.5, 0.15, 1.45, 0xd9342b, 0, 0.2, 0)); g.add(box(1.5, 0.7, 1.1, 0xf2f2f2, -0.4, 1.2, 0)); g.add(box(1.52, 0.3, 1.12, 0x5ab4ff, -0.4, 1.25, 0)); g.add(box(0.05, 1.2, 0.05, 0x888888, -0.9, 2.0, 0)); const f = box(0.6, 0.35, 0.02, 0xffd21f, -0.6, 2.4, 0); g.add(f); g.scale.setScalar(s); return g; }
function marina9(W, two) { W.scene.add(box(80, 0.2, 80, 0x3fa0e0, 0, -0.1, 0)); W.scene.add(sunSprite()); W.scene.add(box(5, 0.3, 2.2, 0xa0703a, 0, 0.15, 1.0)); const a = boat9(); a.position.set(two ? -1.0 : -0.1, 0, -1.8); W.scene.add(a); const bs = [a]; if (two) { const b = boat9(); b.position.set(1.2, 0, -4.4); W.scene.add(b); bs.push(b); } return { bs }; }
function person9(i) { return person({ shirt: [0xff6f91, 0x3b6fd6, 0x6ad36a, 0xf28c28, 0xb05be0, 0x2ec4b6, 0xd9342b][i % 7], pants: [0x333333, 0x5a4a3a, 0x26355e][i % 3], hair: [0x2b1a10, 0xd9b84a, 0x8a4a2a, 0xcccccc, 0x111111][i % 5], skin: [0xf1c27d, 0x8d5524, 0xf6dcc0, 0xc68642][i % 4], dress: i % 4 === 1, longHair: i % 3 === 1 }); }
function crowd9(W, spots, back = false) { return spots.map(([x, z], i) => { const P = person9(i); P.g.position.set(x, 0, z); P.g.rotation.y = back ? PI : 0; W.scene.add(P.g); return P; }); }
function cheer9(ps, t) { ps.forEach((P, i) => { P.lArm.rotation.z = -2.5 + sin(t * 9 + i) * 0.3; P.rArm.rotation.z = 2.5 - sin(t * 9 + i) * 0.3; P.g.position.y = Math.abs(sin(t * 8 + i * 1.7)) * 0.2; P.mouth.scale.set(1.8, 3, 1); }); }
function podium9(W, x, z, txt, c = 0x7a4f2a) { W.scene.add(box(1.0, 1.1, 0.5, c, x, 0.85, z)); W.scene.add(box(1.1, 0.08, 0.6, 0x4a2a12, x, 1.42, z)); const s = sign9(txt, 0.8, 0.3, '#ffffff', '#1e3a8a'); s.position.set(x, 0.95, z + 0.28); W.scene.add(s); }
function debate9(W) { W.scene.add(box(16, 0.3, 4, 0xa0703a, 0, 0.15, -1.2)); W.scene.add(box(30, 0.2, 30, 0x6a7a8a, 0, -0.1, 0)); for (let x = -7; x < 7; x += 0.9) W.scene.add(box(0.85, 7, 0.2, (Math.round(x * 10) % 2) ? 0x9a1f2a : 0xb02a36, x, 3.5, -3.2)); const s = sign9('THE BIG DEBATE', 3.0, 0.6, '#ffffff', '#1e3a8a'); s.position.set(0, 4.1, -3.0); W.scene.add(s); podium9(W, -0.95, -0.6, 'DENNIS'); podium9(W, 0.95, -0.6, 'GORDON'); const G = gordon9({ s: 1.15 }); G.position.set(0.95, 1.44, -0.6); W.scene.add(G); return { G }; }
const denOn = [() => dennis9(), [-0.95, -1.2, 0, 0.3]];
const ptLab = lab9('#8a5a2a');
const pt = {
  street: (n, lab) => S9({ set: W => { streetPT(W); ptLab(W, lab); }, you: youPO, at: [-0.2, -0.6, 0], pose: 'sad', cam: [[0, 4.4, 9.2], [0, 0.9, 0.6], 0.7] }),
  den: (mode) => S9({ set: W => { const m = marina9(W, mode === 'two'); ptLab(W, mode === 'two' ? '2 BOATS' : mode === 'boat' ? '1 BOAT' : ''); return m; }, you: () => dennis9({ tag: 'MAYOR' }), at: [mode === 'two' ? 0.2 : 0.4, 1.0, -0.1, 0.3], pose: mode === 'no' ? 'sleep smug' : mode === 'two' ? 'happy armsup' : 'smug', upd: (t, d, c) => { c.bs.forEach((b, i) => { b.position.y = sin(t * 1.5 + i) * 0.06; b.rotation.x = sin(t * 1.2 + i) * 0.03; }); if (mode === 'boat') { c.P.lArm.rotation.z = -1.6; } }, cam: mode === 'no' ? 'body' : [[0.4, 2.9, 7.0], [0, 1.4, -0.4], 0.6], dy: 0.3, ty: 0.3 }),
  have: S9({ set: W => { streetPT(W); const g = gordon9({ hat: false, s: 0.8 }); W.scene.add(g); return { g }; }, you: youPO, at: [0, 0.2, 0, 0.05], pose: 'happy', upd: (t, d, c) => { c.P.lArm.rotation.set(-1.35, 0, 0.3); c.P.rArm.rotation.set(-1.35, 0, -0.3); c.g.position.set(0, 1.35, 0.85); }, cam: 'body', r0: 4.2, r1: 3.6 }),
  camp: (mode) => S9({ set: W => { streetPT(W); const g = gordon9({ s: 1.25, tag: mode !== 'run', hat: mode !== 'run' }); W.scene.add(box(1.1, 0.8, 0.8, 0x7a4f2a, 0.65, 0.4, 0.6)); g.position.set(0.65, 0.8, 0.6); W.scene.add(g); const s = sign9(mode === 'slogan' ? "I'M A POTATO" : 'POTATO FOR MAYOR', 2.0, 0.5, '#fff7e0', '#1e3a8a'); s.position.set(0.05, 2.85, -0.5); W.scene.add(s); W.scene.add(box(0.07, 2.7, 0.07, 0xc49a62, 0.05, 1.35, -0.55)); return { g }; }, you: youPO, at: [-0.65, 0.4, 0.2], pose: mode === 'run' ? 'happy armsup' : 'smug point', upd: (t, d, c) => { c.P.rArm.rotation.z = mode === 'run' ? c.P.rArm.rotation.z : -0.7; }, cam: [[0.1, 2.6, 6.2], [0, 1.65, 0.2], 0.5] }),
  gor: (mode) => S9({ set: W => { streetPT(W); W.scene.add(box(1.1, 0.8, 0.8, 0x7a4f2a, 0, 0.4, 0.6)); const g = gordon9({ s: 1.3, tag: true }); g.position.set(0, 0.8, 0.6); W.scene.add(g); return { g }; }, upd: (t, d, c) => { if (mode === 'hat') { const h = c.g.children.find(x => x.isGroup && Math.abs(x.position.y - (c.g.userData.hy ?? 0.95)) < 2 && x.children.length >= 2 && x.position.y > 0.9); if (h) h.position.y = 0.95 + (1 - ease(clamp(t / 0.35))) * 1.2; } }, cam: [[0.2, 2.2, 3.9], [0, 1.4, 0.6], 0.4] }),
  debate: (mode) => S9({ set: W => { const c = debate9(W); const ps = mode === 'wide' || mode === 'wild' ? crowd9(W, [[-1.7, 2.4], [-0.6, 2.7], [0.5, 2.5], [1.6, 2.7], [-1.1, 3.4], [1.1, 3.5]], true) : []; ps.forEach(P => P.g.position.y = -1.0); ptLab(W, mode === 'two' ? '2 HOURS LATER' : ''); return { ...c, ps }; }, ex: [[denOn[0], denOn[1], mode === 'two' ? 'talk point' : 'smug']], upd: (t, d, c) => { if (mode === 'two') { c.ex[0].P.lArm.rotation.z = -1.0 + sin(t * 9) * 0.6; c.ex[0].P.head.rotation.y = sin(t * 5) * 0.2; } }, cam: mode === 'wide' ? [[0, 3.4, 8.6], [0, 2.1, -0.6], 0.6] : mode === 'two' ? [[-0.5, 2.8, 3.8], [-0.8, 2.0, -1], 0.4] : [[1.0, 2.6, 2.7], [0.95, 2.0, -0.6], 0.5] }),
  crowd: (mode) => S9({ set: W => { W.scene.add(box(30, 0.2, 30, 0x6a7a8a, 0, -0.1, 0)); W.scene.add(box(30, 8, 0.2, 0x3a4a6a, 0, 4, -5)); const ps = crowd9(W, [[-1.6, 0], [-0.5, 0.4], [0.6, 0.1], [1.7, 0.3], [-1.1, -1.2], [0.1, -1.1], [1.2, -1.3], [-2.1, -1.5], [2.2, -1.2], [-0.4, -2.4], [0.8, -2.5]]); const O = person({ shirt: 0xb8a0d8, pants: 0xb8a0d8, dress: true, hair: 0xeeeeee, bun: true, skin: 0xf0c8a0, shoe: 0x444444, brow: 0xcccccc }); O.g.position.set(0, 0, 2.5); O.g.visible = mode === 'faint'; W.scene.add(O.g); const cf = confetti(W, 60, 3, 5); return { ps, O, cf }; }, upd: (t, d, c) => { cheer9(c.ps, t); c.cf(t); if (mode === 'faint') { const k = ease(clamp((t - 0.15) / 0.5)); c.O.g.rotation.x = -k * PI / 2 * 0.95; c.O.g.position.y = 0.15 * k; c.O.eyes.forEach(e => e.scale.y = k > 0.3 ? 0.15 : 1); c.O.mouth.scale.set(1.4, 2.4, 1); c.O.lArm.rotation.z = -1.6 * k; c.O.rArm.rotation.z = 1.6 * k; } }, cam: mode === 'faint' ? [[0.3, 3.8, 7.0], [0, 1.2, 1.0], 0.4] : [[0.2, 2.8, 6.6], [0, 1.5, 0], 0.6] }),
  wins: (lab) => S9({ set: W => { const c = debate9(W); const G2 = gordon9({ s: 1.6, sash: true }); G2.position.set(0, 0.3, 0.7); W.scene.add(G2); c.G.visible = false; const cf = confetti(W, 80, 3, 5); ptLab(W, lab); return { G2, cf }; }, ex: [[denOn[0], denOn[1], 'sad'], [youPO, [1.35, 0.1, -0.3, 0.3], 'happy armsup']], upd: (t, d, c) => { c.cf(t); c.G2.position.y = 0.3 + Math.abs(sin(t * 7)) * 0.15; }, cam: [[0.1, 2.7, 7.0], [0.1, 1.0, 0.2], 0.5] }),
  statue: (mode) => S9({ set: W => { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); for (const [x, z] of [[-4, -4], [4.2, -4]]) W.scene.add(tree(x, z, 1.5)); W.scene.add(box(1.8, 1.1, 1.4, 0xb8bcc4, 0, 0.55, 0)); W.scene.add(box(2.1, 0.2, 1.7, 0x9a9ea6, 0, 0.1, 0)); const s = sign9('MAYOR GORDON', 1.3, 0.36, '#8a6a2a', '#fff'); s.position.set(0, 0.65, 0.73); W.scene.add(s); const g = gordon9({ gold: true, s: 1.9 }); g.position.set(0, 1.0, 0); W.scene.add(g); let R = null; if (mode === 'also') { R = gordon9({ s: 0.9 }); R.position.set(1.45, 0, 1.1); R.rotation.y = -0.4; W.scene.add(R); } return { g, R }; }, upd: (t, d, c) => { }, cam: mode === 'also' ? [[0.7, 2.6, 7.8], [0.45, 1.5, 0.2], 0.4] : [[-0.4, 2.6, 6.6], [0, 1.7, 0], 0.6] }),
  night: (mode) => S9({ w: { sky: 0x1a2340, hemi: 1.35, sun: 0.6, sunColor: 0x9fb0ff }, set: W => { room(W.scene, 0x6a7a9a, 0x5a4a4a, 14, false); W.scene.add(box(3.0, 0.1, 1.4, 0x8a5a2a, 0, 1.05, 0.9)); for (const x of [-1.3, 1.3]) W.scene.add(box(0.1, 1.0, 0.1, 0x6a3a1a, x, 0.5, 0.9)); W.scene.add(cyl(0.45, 0.4, 0.05, 0xffffff, 16, 0, 1.13, 1.0)); const G = gordon9({ s: 0.62, hat: true, sash: true }); G.position.set(0, 1.14, 1.0); if (mode !== 'hungry') W.scene.add(G); const top = G.children.find(x => x.isGroup && x.position.y > 0.9); if (mode === 'cream' || mode === 'chives') { const cr = blob(0.16, 0xffffff, 0, 1.0, 0.02, 1); cr.scale.set(1.5, 0.6, 1.3); G.add(cr); if (top) top.visible = false; } if (mode === 'chives') { const r = rng(6); for (let i = 0; i < 18; i++) { const a = r() * 6.28, q = r() * 0.2; G.add(box(0.03, 0.03, 0.07, 0x2e9a3a, Math.cos(a) * q, 1.09, 0.02 + sin(a) * q)); } } if (mode === 'eat') { G.position.y = 1.45; } const L = new THREE.PointLight(0xffd9a0, 12, 7); L.position.set(0.4, 3.2, 1.8); W.scene.add(L); ptLab(W, mode === 'three' ? '3:00 AM' : ''); return { G }; }, you: youPO, at: [0, 0.0, 0], props: (W, c) => { if (mode !== 'hungry' && mode !== 'three') { const f = new THREE.Group(); f.add(box(0.04, 0.4, 0.03, 0xd0d4da)); for (const x of [-0.05, 0, 0.05]) f.add(box(0.02, 0.14, 0.02, 0xd0d4da, x, 0.26, 0)); holdIn(c.P, f); } }, pose: mode === 'eat' ? 'shock' : mode === 'three' ? 'sleep' : 'smug', upd: (t, d, c) => { c.P.lArm.rotation.set(-0.9, 0, 0); c.P.rArm.rotation.set(-1.3, 0, -0.1); if (mode === 'hungry') { c.P.lArm.rotation.set(-0.6, 0, 0.5); c.P.rArm.rotation.set(-0.6, 0, -0.5); c.P.mouth.scale.set(1.2, 0.6, 1); } if (mode === 'forget') c.P.head.rotation.z = sin(t * 4) * 0.12; if (mode === 'eat') { const k = ease(clamp(t / (d * 0.8))); c.G.position.set(0, lerp(1.2, 1.75, k), lerp(1.0, 0.62, k)); c.G.scale.setScalar(lerp(0.62, 0.3, k)); c.P.mouth.scale.set(2.2, 4 + sin(t * 18) * 1.5, 1); c.P.lArm.rotation.set(-1.6, 0, 0.4); c.P.rArm.rotation.set(-1.6, 0, -0.4); } }, cam: mode === 'cream' || mode === 'chives' ? [[0.3, 2.7, 4.2], [0, 1.35, 0.8], 0.3] : [[0.3, 2.6, 4.7], [0, 1.3, 0.5], 0.4] }),
  twelve: S9({ set: W => { streetPT(W); pothole9(W, -0.1, 2.35, 1.5); ptLab(W, '12 POTHOLES'); }, you: youPO, at: [-0.1, 2.3, 0, -0.9], pose: 'shock', cam: [[0, 4.0, 8.6], [0, 0.7, 1.2], 0.7] }),
  final: S9({ set: W => { streetPT(W); const h = new THREE.Group(); h.position.set(0.95, 0.25, 0.75); h.add(cyl(0.22, 0.22, 0.03, 0x1a1a1a, 12)); h.add(cyl(0.14, 0.15, 0.24, 0x1a1a1a, 12, 0, 0.13, 0)); W.scene.add(h); }, you: youPO, at: [0, 0.2, 0, 0.05], props: (W, c) => { const cr = box(0.14, 0.06, 0.03, 0xffffff, 0.18, 0.12, 0.35); c.P.head.add(cr); const h = new THREE.Group(); h.add(cyl(0.22, 0.22, 0.03, 0x1a1a1a, 12)); h.add(cyl(0.14, 0.15, 0.24, 0x1a1a1a, 12, 0, 0.13, 0)); h.add(cyl(0.155, 0.155, 0.05, 0xd9342b, 12, 0, 0.05, 0)); h.position.set(0, 0.62, 0); c.P.head.add(h); }, pose: 'sad', cam: 'face', r0: 3.8, r1: 2.5 }),
};
videos.potato = [
  { at: 0, build: pt.street(11, '') }, { at: 1, build: pt.street(11, '11 POTHOLES') }, { at: 2, build: pt.den('no') }, { at: 4, build: pt.den('boat') }, { at: 5, build: pt.have },
  { at: 6, build: push8(W => streetPT(W), youPO, [0, 0.4, 0.2]) }, { at: 9, build: pt.camp('run') }, { at: 11, build: pt.gor('name') }, { at: 12, build: pt.gor('hat') }, { at: 13, build: pt.camp('slogan') },
  { at: 15, build: pt.debate('wide') }, { at: 16, build: pt.debate('two') }, { at: 18, build: pt.debate('quiet') }, { at: 19, build: pt.crowd('wild') }, { at: 20, build: pt.crowd('faint') }, { at: 21, build: pt.wins('GORDON WINS') }, { at: 22, build: pt.wins('+4,000 VOTES') },
  { at: 23, build: pt.statue('') }, { at: 25, build: pt.statue('also') }, { at: 26, build: pt.night('hungry') }, { at: 28, build: pt.night('three') }, { at: 29, build: pt.night('forget') }, { at: 30, build: pt.night('eat') }, { at: 32, build: pt.night('cream') }, { at: 33, build: pt.night('chives') },
  { at: 34, build: pt.den('back') }, { at: 35, build: pt.den('two') }, { at: 36, build: pt.twelve }, { at: 38, build: pt.final },
];

/* =========================== ROUNDABOUT / JANET'S LASAGNA (batch 9, start at the ending) =========================== */
function youRB(o = {}) { const P = person({ shirt: 0xffffff, pants: 0x5a6a3a, hair: 0x111111, skin: 0x8d5524, shoe: 0xd9342b, brow: 0x111111 }); for (const y of [0.15, 0.35, 0.55, 0.75]) P.torso.add(box(0.735, 0.09, 0.435, 0x2f7de1, 0, y, 0)); P.head.add(blob(0.3, 0x111111, 0, 0.72, -0.05, 1)); P.head.add(blob(0.2, 0x111111, 0.22, 0.66, 0, 1)); P.head.add(blob(0.2, 0x111111, -0.22, 0.66, 0, 1)); if (o.beard) { P.head.add(box(0.5, 0.2, 0.1, 0x111111, 0, 0.04, 0.28)); } return P; }
function janet9() { const P = person({ shirt: 0xff9ab8, pants: 0x3a3a5a, hair: 0x111111, skin: 0x8d5524, shoe: 0x333333, brow: 0x111111, bun: true, longHair: true }); tag9(P.torso, 'JANET', 0.1, 0.6, 0.222); return P; }
function llama9(c = 0x9aa58e, man = true) { const g = new THREE.Group(); const f = 0.0; g.add(box(0.7, 0.65, 1.3, c, 0, 1.15, 0)); for (const [x, z] of [[-0.22, 0.45], [0.22, 0.45], [-0.22, -0.45], [0.22, -0.45]]) g.add(box(0.18, 0.9, 0.18, c, x, 0.45, z)); g.add(box(0.28, 1.0, 0.3, c, 0, 1.75, 0.62)); g.add(box(0.34, 0.32, 0.5, c, 0, 2.3, 0.74)); for (const x of [-0.1, 0.1]) { g.add(box(0.08, 0.26, 0.08, c, x, 2.55, 0.62)); } const d = new THREE.Color(c).offsetHSL(0, 0, -0.3).getHex(); for (const x of [-0.18, 0.18]) g.add(box(0.02, 0.07, 0.07, d, x, 2.36, 0.8)); g.add(box(0.2, 0.04, 0.02, d, 0, 2.2, 1.0)); g.add(box(0.14, 0.3, 0.14, c, 0, 1.4, -0.7)); if (man) { const P = person({ shirt: c, pants: c, skin: c, hair: c, shoe: c, brow: d }); P.eyes.forEach(e => e.material = mat(d)); P.mouth.material = mat(d); P.lLeg.rotation.z = -0.5; P.rLeg.rotation.z = 0.5; P.lLeg.rotation.x = P.rLeg.rotation.x = -0.3; P.rArm.rotation.x = -2.6; P.g.position.set(0, 0.6, -0.15); g.add(P.g); P.head.add(box(0.8, 0.06, 0.6, c, 0, 0.72, 0)); P.head.add(box(0.5, 0.2, 0.4, c, 0, 0.82, 0)); } return g; }
function duck9(s = 1) { const g = new THREE.Group(); g.add(box(0.28, 0.24, 0.44, 0xffffff, 0, 0.24, 0)); g.add(box(0.2, 0.22, 0.2, 0x2e7a4a, 0, 0.48, 0.16)); g.add(box(0.14, 0.05, 0.14, 0xffb21f, 0, 0.45, 0.31)); for (const x of [-0.07, 0.07]) { g.add(box(0.03, 0.04, 0.02, 0x111111, x, 0.52, 0.265)); g.add(box(0.08, 0.1, 0.1, 0xffb21f, x, 0.05, 0.03)); } g.scale.setScalar(s); return g; }
function lasagna9(s = 1) { const g = new THREE.Group(); g.add(box(0.9, 0.16, 0.6, 0xc0c4ca, 0, 0.08, 0)); g.add(box(0.82, 0.08, 0.52, 0xd9542b, 0, 0.17, 0)); for (let i = 0; i < 3; i++) g.add(box(0.8, 0.03, 0.1, 0xffe08a, 0, 0.215, (i - 1) * 0.16)); g.scale.setScalar(s); return g; }
function island9(W, o = {}) { W.scene.add(box(90, 0.2, 90, 0x6ac85c, 0, -0.1, 0)); const rd = cyl(6.2, 6.2, 0.04, 0x565b62, 40, 0, 0.02, 0); W.scene.add(rd); for (const a of [0, 1, 2, 3]) { const r = box(2.6, 0.04, 30, 0x565b62, 0, 0.01, 0); const g = new THREE.Group(); g.rotation.y = a * PI / 2; r.position.z = 18; g.add(r); if (a % 4 !== 0 || o.allSigns) { const s = signPost('EXIT ' + (a + 1), { w: 1.1, h: 0.45, pole: 1.6, bg: '#2e7a4a', fg: '#ffffff' }); s.position.set(2.1, 0, 7.0); s.rotation.y = -a * PI / 2; g.add(s); } W.scene.add(g); } for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; const d = box(0.1, 0.02, 0.6, 0xffffff, Math.cos(a) * 4.5, 0.05, sin(a) * 4.5); d.rotation.y = -a; W.scene.add(d); } W.scene.add(cyl(2.7, 2.8, 0.25, 0xd8d8d8, 32, 0, 0.1, 0)); W.scene.add(cyl(2.55, 2.55, 0.1, 0x5ab84c, 32, 0, 0.2, 0)); let L = null; if (!o.noStatue) { W.scene.add(box(1.5, 0.8, 2.0, 0xb8bcc4, 0, 0.6, -0.5)); L = llama9(); L.position.set(0, 1.0, -0.5); L.rotation.y = 0.5; W.scene.add(L); } if (!o.noSun) W.scene.add(sunSprite()); for (const [x, z] of [[-9, -9], [9, -10], [-12, 3], [13, 2], [4.5, -13], [-5, -14]]) W.scene.add(tree(x, z, 1.8)); return { L }; }
function carRB(o = {}) { const cr = openCar(0xf28c28); const P = carP(cr, youRB(o), -0.4); if (o.ph) cr.add(lasagna9(0.9).translateY(1.55).translateZ(-0.3)); return { cr, P }; }
function orbit9(cr, a, R = 4.4) { cr.position.set(Math.cos(a) * R, 0, sin(a) * R); cr.rotation.y = -a; } // drives clockwise seen from above when a decreases
const rbLab = lab9('#2e7a4a');
const rbCarCam = (dx = 0.7, dz = 3.4) => (t, d, c, W) => { const h = headPos(c.P); const ry = c.cr.rotation.y; const ca = Math.cos(ry), sa = sin(ry); const r = lerp(dz, dz - 0.4, t / d); look(W.camera, [h.x + sa * r + ca * dx, h.y + 0.55, h.z + ca * r - sa * dx], [h.x + ca * 0.2, h.y - 0.35, h.z - sa * 0.2]); };
const rb = {
  live: (mode) => S9({ set: W => { island9(W); const T = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.3, 4), mat(0xffd21f)); T.position.set(-1.5, 0.9, 0.9); T.rotation.y = PI / 4; W.scene.add(T); const m = mailbox(1.5, 1.6); m.position.y = 0.25; W.scene.add(m); if (mode) rbLab(W, mode); }, you: () => youRB({ beard: true }), at: [0.1, 1.5, 0.1, 0.25], pose: mode ? 'flat' : 'happy wave', cam: [[0.2, 3.0, 7.4], [0, 1.8, 0.4], 0.5] }),
  drive: (mode) => S9({ set: W => { W.scene.add(box(80, 0.2, 80, 0x6ac85c, 0, -0.1, 0)); W.scene.add(box(5, 0.05, 80, 0x565b62, 0, 0.02, 0)); W.scene.add(sunSprite()); const ds = []; for (let i = 0; i < 14; i++) { const k = box(0.14, 0.03, 1.2, 0xffffff, 1.3, 0.05, 0); W.scene.add(k); ds.push(k); } const ts = []; for (let i = 0; i < 10; i++) { const tr = tree(i % 2 ? -4.5 : 5, 0, 1.6); W.scene.add(tr); ts.push(tr); } const c = carRB(); W.scene.add(c.cr); let b = null; if (mode === 'janet' || mode === 'las') { const J = mode === 'janet' ? janet9() : null; if (J) { J.head.add(box(0.01, 0.01, 0.01, 0xffffff)); } const bb = new THREE.Group(); const disc = new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), basic9(0xffffff)); bb.add(disc); if (J) { J.g.scale.setScalar(0.62); J.g.position.set(0, -1.15, 0.2); bb.add(J.g); J.lLeg.visible = J.rLeg.visible = false; } else { const l = lasagna9(1.1); l.rotation.x = 0.7; l.position.set(0, -0.1, 0.3); bb.add(l); } for (const [x, y, r] of [[-0.55, -0.85, 0.14], [-0.7, -1.1, 0.08]]) { const q = new THREE.Mesh(new THREE.CircleGeometry(r, 16), basic9(0xffffff)); q.position.set(x, y, 0); bb.add(q); } bb.position.set(0.75, 3.35, 0); W.scene.add(bb); } if (mode === '12') rbLab(W, '12 MINUTES'); return { ...c, ds, ts }; }, upd: (t, d, c) => { c.ds.forEach((k, i) => k.position.z = 6 - ((t * 9 + i * 3) % 42) * 1 + 0); c.ds.forEach((k, i) => k.position.z = -((42 - ((t * 9 + i * 3) % 42))) + 8); c.ts.forEach((k, i) => k.position.z = -((45 - ((t * 9 + i * 4.5) % 45))) + 6); c.cr.position.y = Math.abs(sin(t * 12)) * 0.03; pose8(c.P, 'happy', t); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.3 + sin(t * 4) * 0.1; }, cam: mode === 'janet' || mode === 'las' ? [[0.6, 2.8, 6.4], [0.15, 2.1, 0], 0.4] : [[0.6, 2.9, 6.2], [0, 1.35, 0], 0.5] }),
  top: (mode) => S9({ set: W => { const i = island9(W, { allSigns: mode === 'exits' }); rbLab(W, { exits: '4 EXITS', miss: 'MISSED ALL 4', six: 'DAY 6' }[mode]); const c = carRB({ beard: mode === 'six' }); W.scene.add(c.cr); return c; }, upd: (t, d, c) => { orbit9(c.cr, PI * 0.75 - t * (mode === 'arrive' ? 0.8 : mode === 'miss' ? 2.6 : 1.8)); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.3; }, cam: [[0, 13, 16.5], [0, 0.8, -2.6], 0.8] }),
  ride: (mode) => S9({ set: W => { island9(W); if (mode === 'never') rbLab(W, 'FEELS WRONG'); if (mode === 'day') rbLab(W, ''); const c = carRB({ beard: mode === 'day' || mode === 'never' }); W.scene.add(c.cr); const lab = mode === 'day' ? dynLabel(W, 'DAY 1', { bg: '#ffffff', fg: '#2e7a4a' }) : null; return { ...c, lab }; }, upd: (t, d, c) => { orbit9(c.cr, PI * 0.6 - t * 1.3); pose8(c.P, mode === 'never' ? 'sad' : mode === 'go' ? 'smug' : 'sad', t); if (mode === 'day') c.lab.userData.set('DAY ' + (1 + Math.min(5, Math.floor(t / d * 6.2)))); c.P.lArm.rotation.set(-1.2, 0, 0.3 + sin(t * 6) * 0.15); c.P.rArm.rotation.set(-1.2, 0, -0.3 + sin(t * 6) * 0.15); c.P.head.rotation.y = sin(t * 2.5) * 0.35; }, cam: rbCarCam(0.9, 4.0) }),
  statue: (mode) => S9({ set: W => { island9(W, { noSun: true }); W.scene.add(sunSprite()); if (mode === 'why') { const w = worldWord(W, '?', { fg: '#2e7a4a', size: 0.7 }); w.position.set(1.2, 4.6, 0.3); } if (mode === 'in') rbLab(W, ''); }, cam: mode === 'man' ? [[1.5, 3.6, 4.6], [0.1, 3.0, -0.5], 0.5] : [[0.8, 3.4, 8.4], [0.1, 2.3, -0.5], 0.8] }),
  ducks: (mode) => S9({ set: W => { island9(W); const c = carRB({ beard: true }); W.scene.add(c.cr); const ds = []; for (let i = 0; i < 9; i++) { const k = duck9(1.25); W.scene.add(k); ds.push(k); if (mode === 'parade') { const h = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 8), mat([0xff6f91, 0xffd21f, 0x5ab4ff][i % 3])); h.position.set(0, 0.7, 0.14); k.add(h); } } const cf = mode === 'parade' ? confetti(W, 90, 5, 6) : null; rbLab(W, mode === 'parade' ? 'PARADE' : '9 DUCKS'); return { ...c, ds, cf }; }, upd: (t, d, c) => { const a = PI * 0.5 - t * 0.2; orbit9(c.cr, a); c.ds.forEach((k, i) => { const b = a + 0.62 + i * 0.2; k.position.set(Math.cos(b) * 4.4, Math.abs(sin(t * 9 + i)) * 0.1, sin(b) * 4.4); k.rotation.y = -b; k.rotation.z = sin(t * 9 + i) * 0.1; }); if (c.cf) c.cf(t); c.P.lArm.rotation.x = -1.2; c.P.rArm.rotation.z = 2.6 + sin(t * 8) * 0.3; }, cam: [[0.2, 5.2, 15.2], [0.0, 1.3, 2.6], 0.7] }),
  janet: (mode) => S9({ set: W => { island9(W); const c = carRB({ beard: true }); W.scene.add(c.cr); const j = openCar(0x8e6bbf); const J = carP(j, janet9(), -0.4); c.P.g.position.x = 0.4; W.scene.add(j); const l = lasagna9(0.9); W.scene.add(l); return { ...c, j, J, l }; }, upd: (t, d, c) => { c.cr.position.set(-1.3, 0, 4.6); c.cr.rotation.y = 0.2; pose8(c.P, mode === 'throw' ? 'shock' : 'gasp', t); const k = ease(clamp(t / (d * 0.5))); c.j.position.set(1.35, 0, mode === 'by' ? lerp(0.5, 4.4, k) : 4.4); c.j.rotation.y = -0.1; pose8(c.J, 'angry', t); if (mode === 'throw') { const q = clamp((t - 0.15) / (d * 0.75)); c.J.lArm.rotation.x = -2.9 + q * 1.6; c.l.position.set(lerp(0.8, -0.75, q), lerp(2.4, 1.75, q) + sin(q * PI) * 0.9, lerp(4.6, 5.0, q)); c.l.rotation.set(q * 5, q * 3, 0.4); } else { c.l.position.set(1.75, 1.65, 4.1); } }, cam: [[0.05, 3.4, 12.6], [0, 1.25, 4.4], 0.4] }),
  good: S9({ set: W => { island9(W); const c = carRB({ beard: true }); W.scene.add(c.cr); orbit9(c.cr, PI * 0.5); c.cr.rotation.y = 0.1; const sp = box(0.5, 0.1, 0.1, 0xd9542b, 0, 0.58, 0.32); c.P.head.add(sp); c.P.head.add(box(0.12, 0.3, 0.06, 0xffe08a, 0.16, 0.45, 0.33)); const f = lasagna9(0.5); holdIn(c.P, f, 'rArm', -0.15, 0.15); return c; }, upd: (t, d, c) => { c.P.mouth.scale.set(1.6, 1 + Math.abs(sin(t * 10)) * 2, 1); c.P.rArm.rotation.x = -1.25; c.P.rArm.rotation.z = -0.2; c.P.brow(-0.2); }, cam: rbCarCam(0.5, 3.6) }),
  gas: S9({ set: W => { island9(W); const c = carRB({ beard: true }); W.scene.add(c.cr); rbLab(W, 'GAS: 0'); const sm = []; for (let i = 0; i < 5; i++) { const b = blob(0.2, 0x888888); W.scene.add(b); sm.push(b); } return { ...c, sm }; }, upd: (t, d, c) => { c.cr.position.set(lerp(-0.3, 0.2, ease(clamp(t / 0.5))), 0, 4.2); c.cr.rotation.y = 0.35; c.cr.position.y = t < 0.6 ? Math.abs(sin(t * 30)) * 0.06 : 0; pose8(c.P, 'sad', t); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.0; c.sm.forEach((b, i) => { const k = (t * 0.7 + i / 5) % 1; b.position.set(c.cr.position.x + 1.0 + sin(i * 3) * 0.2, 1.0 + k * 1.6, c.cr.position.z + 1.1); b.scale.setScalar(0.5 + k); }); }, cam: [[0.6, 3.2, 11.2], [0.2, 1.25, 4.4], 0.5] }),
  home: (mode) => S9({ set: W => { island9(W); const T = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.3, 4), mat(0xffd21f)); T.position.set(-1.6, 0.9, 0.9); T.rotation.y = PI / 4; W.scene.add(T); const m = mailbox(0.95, 1.7); m.position.y = 0.25; m.scale.setScalar(1.15); W.scene.add(m); const t = sign9('YOU\nLLAMA', 0.36, 0.3, '#ffffff', '#2e7a4a'); t.position.set(0.95, 1.65, 2.1); if (mode === 'mail') W.scene.add(t); else m.visible = false; }, you: () => youRB({ beard: true }), at: mode === 'mail' ? [-0.2, 1.6, 0.4, 0.25] : [-0.7, 1.7, 0.4, 0.25], pose: mode === 'mail' ? 'happy point' : 'smug', props: (W, c) => { if (mode === 'in') { const s = suitcase(); s.position.set(0.45, 0.25, 1.9); W.scene.add(s); } }, cam: mode === 'mail' ? [[0.5, 2.5, 6.6], [0.3, 1.5, 1.2], 0.4] : [[0.4, 3.2, 7.8], [0, 2.1, 0.4], 0.5] }),
  rent: (mode) => S9({ set: W => { island9(W); const ds = []; for (let i = 0; i < 5; i++) { const k = duck9(1.3); k.position.set(-0.1 + i * 0.5, 0.25, 1.9 - (i % 2) * 0.35); k.rotation.y = -0.5; W.scene.add(k); ds.push(k); if (mode === 'bread') { const b = bread(); b.position.set(0, 0.36, 0.42); k.add(b); } } rbLab(W, mode === 'bread' ? '9 BREADS' : 'RENT DAY'); return { ds }; }, you: () => youRB({ beard: true }), at: [-0.95, 1.3, 0.5, 0.25], pose: 'happy', props: (W, c) => { if (mode === 'bread') { const b = bread(); b.scale.setScalar(1.4); holdIn(c.P, b, 'rArm', -0.2, 0.1); } }, upd: (t, d, c) => { c.ds.forEach((k, i) => k.rotation.z = sin(t * 8 + i) * 0.08); if (mode === 'bread') c.P.rArm.rotation.x = -1.7; }, cam: [[0.2, 2.9, 8.4], [0.0, 1.3, 1.2], 0.4] }),
  exit1: (mode) => S9({ set: W => { W.scene.add(box(80, 0.2, 80, 0x6ac85c, 0, -0.1, 0)); W.scene.add(box(3.2, 0.05, 40, 0x565b62, -1.0, 0.02, 8)); W.scene.add(box(40, 0.05, 3.0, 0x565b62, 0, 0.02, 3.4)); W.scene.add(sunSprite()); const h = house(0xff9ab8); h.position.set(1.0, 0, -3.2); W.scene.add(h); const s = sign9("JANET'S HOUSE", 2.0, 0.45, '#ffffff', '#d9342b'); s.position.set(1.0, 2.75, -1.55); W.scene.add(s); const e = signPost('EXIT 1', { w: 1.3, h: 0.5, pole: 1.7, bg: '#2e7a4a', fg: '#ffffff' }); e.position.set(-0.75, 0, 0.3); W.scene.add(e); }, ex: [[janet9, [1.0, 0.3, -0.1], 'angry']], upd: (t, d, c) => { c.ex[0].P.lArm.rotation.z = -0.9; c.ex[0].P.rArm.rotation.z = 0.9; }, cam: [[0.1, 2.7, 8.0], [0.2, 1.6, -0.4], 0.5] }),
  final: S9({ set: W => { island9(W); }, you: () => youRB({ beard: true }), at: [0.0, 1.6, 0, 0.25], pose: 'sad', cam: 'face', r0: 3.8, r1: 2.5 }),
};
videos.roundabout = [
  { at: 0, build: rb.live('') }, { at: 2, build: rb.live('EARLIER...') }, { at: 3, build: rb.drive('go') }, { at: 5, build: rb.drive('janet') }, { at: 6, build: rb.drive('las') }, { at: 7, build: rb.drive('12') },
  { at: 8, build: rb.top('arrive') }, { at: 9, build: rb.top('exits') }, { at: 10, build: rb.top('miss') }, { at: 11, build: push8(W => island9(W, { noStatue: true }), youRB, [0, 3.4, 0.2]) },
  { at: 14, build: rb.ride('go') }, { at: 16, build: rb.ride('never') }, { at: 18, build: rb.ride('day') }, { at: 20, build: rb.statue('in') }, { at: 22, build: rb.statue('man') }, { at: 24, build: rb.statue('why') },
  { at: 25, build: rb.ducks('') }, { at: 26, build: rb.ducks('parade') }, { at: 28, build: rb.janet('by') }, { at: 29, build: rb.janet('throw') }, { at: 31, build: rb.good }, { at: 32, build: rb.gas }, { at: 33, build: rb.home('in') },
  { at: 35, build: rb.home('mail') }, { at: 36, build: rb.rent('') }, { at: 37, build: rb.rent('bread') }, { at: 38, build: rb.exit1('') }, { at: 40, build: rb.final },
];

/* =========================== TOAST CHEF / SEBASTIAN + BEATRICE (batch 9, start at the ending) =========================== */
function youCH(o = {}) { const P = person({ shirt: o.chef ? 0xffffff : 0xe85a9a, pants: 0x3a3a4a, hair: 0xe8c060, skin: 0xf6dcc0, shoe: 0x333333, brow: 0xb89030, longHair: true }); P.head.add(box(0.64, 0.14, 0.14, 0xe8c060, 0, 0.55, 0.27)); for (const x of [-0.32, 0.32]) P.head.add(box(0.06, 0.4, 0.2, 0xe8c060, x, 0.35, -0.12)); for (const x of [-0.14, 0.14]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 5, 14), mat(0xd9342b)); r.position.set(x * 0.9, 0.36, 0.32); P.head.add(r); } if (o.chef) { for (const y of [0.3, 0.45, 0.6]) for (const x of [-0.1, 0.1]) P.torso.add(box(0.05, 0.05, 0.02, 0x222222, x, y, 0.215)); P.torso.add(box(0.46, 0.12, 0.46, 0xd9342b, 0, 0.82, 0)); } if (o.apron) P.torso.add(box(0.6, 0.75, 0.03, 0xffffff, 0, 0.35, 0.22)); if (o.hat || o.chef) { P.head.add(cyl(0.34, 0.34, 0.24, 0xffffff, 14, 0, 0.78, 0)); P.head.add(blob(0.4, 0xffffff, 0, 1.0, 0, 1)); } return P; }
function seb9(o = {}) { const P = person({ shirt: 0x1a1a1e, pants: 0x1a1a1e, hair: 0x111111, skin: 0xe0ac69, shoe: 0x111111, brow: 0x111111 }); P.torso.add(box(0.24, 0.6, 0.02, 0xffffff, 0, 0.5, 0.213)); P.torso.add(box(0.22, 0.09, 0.04, 0xd9342b, 0, 0.74, 0.23)); P.head.add(box(0.34, 0.035, 0.03, 0x111111, 0, 0.215, 0.315)); for (const s of [-1, 1]) P.head.add(box(0.03, 0.07, 0.03, 0x111111, s * 0.17, 0.24, 0.315)); if (o.tag) tag9(P.torso, 'SEBASTIAN', 0, 0.42, 0.232, 0.44, 0.22); if (o.tattoo) { const t = toast9(); t.scale.setScalar(0.36); t.rotation.x = PI / 2; t.position.set(0.18, 0.17, 0.285); P.head.add(t); } return P; }
function bea9() { const P = person({ shirt: 0x4a2a6a, pants: 0x4a2a6a, dress: true, hair: 0xc8c8d0, bun: true, skin: 0xf0c8a0, shoe: 0x222222, brow: 0x888890 }); for (let i = 0; i < 7; i++) P.torso.add(blob(0.045, 0xffffff, (i - 3) * 0.09, 0.74 - (3 - Math.abs(i - 3)) * 0.03, 0.23)); P.head.add(box(0.9, 0.05, 0.6, 0x4a2a6a, 0, 0.7, 0)); P.head.add(box(0.4, 0.15, 0.4, 0x4a2a6a, 0, 0.78, 0)); return P; }
function toast9(burnt = false) { const g = new THREE.Group(); const c = burnt ? 0x1e1612 : 0xd9a35a, e = burnt ? 0x0c0806 : 0x9a6a2a; g.add(box(0.46, 0.08, 0.42, e, 0, 0, 0)); g.add(box(0.5, 0.08, 0.2, e, 0, 0, -0.17)); g.add(box(0.38, 0.09, 0.36, c, 0, 0.005, 0)); g.add(box(0.42, 0.09, 0.14, c, 0, 0.005, -0.16)); if (!burnt) g.add(box(0.12, 0.05, 0.12, 0xfff3a0, 0, 0.06, 0)); return g; }
function toaster9() { const g = new THREE.Group(); g.add(box(0.7, 0.5, 0.4, 0xc8ccd2, 0, 0.25, 0)); g.add(box(0.72, 0.06, 0.42, 0x333333, 0, 0.03, 0)); for (const z of [-0.08, 0.08]) g.add(box(0.52, 0.02, 0.07, 0x111111, 0, 0.5, z)); g.add(box(0.05, 0.12, 0.1, 0x333333, 0.37, 0.32, 0)); return g; }
function rest9(W, o = {}) { room(W.scene, 0x3a1f3a, 0x2a1a1a, 16, false); for (let x = -6; x < 7; x += 2) W.scene.add(box(0.08, 8, 0.06, 0xc8a04a, x, 4, -2.86)); const ch = new THREE.Group(); ch.position.set(0.3, 4.6, -1.0); W.scene.add(ch); ch.add(box(0.05, 1.4, 0.05, 0xc8a04a, 0, 0.8, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; const b = blob(0.12, 0xfff0b0, Math.cos(a) * 0.7, 0, sin(a) * 0.7, 1); b.material = basic9(0xfff0b0); ch.add(b); ch.add(box(0.05, 0.2, 0.05, 0xc8a04a, Math.cos(a) * 0.7, -0.15, sin(a) * 0.7)); } if (!o.noTable) { const T = new THREE.Group(); T.position.set(0, 0, o.tz ?? 1.1); W.scene.add(T); T.add(cyl(1.15, 1.15, 0.06, 0xffffff, 24, 0, 0.98, 0)); T.add(cyl(1.16, 1.25, 0.6, 0xf4f0ea, 24, 0, 0.68, 0)); T.add(cyl(0.12, 0.3, 0.95, 0x333333, 8, 0, 0.47, 0)); if (o.forks !== false) { T.add(cyl(0.34, 0.3, 0.025, 0xc8a04a, 18, 0, 1.025, 0.45)); T.add(cyl(0.28, 0.26, 0.03, 0xf8f8ff, 18, 0, 1.035, 0.45)); for (let i = 0; i < 9; i++) { const f = new THREE.Group(); f.add(box(0.03, 0.02, 0.36, 0x8a909a)); for (const x of [-0.035, 0, 0.035]) f.add(box(0.016, 0.02, 0.12, 0x8a909a, x, 0, -0.22)); f.position.set((i < 5 ? -0.95 + i * 0.12 : 0.47 + (i - 5) * 0.13), 1.03, 0.4); T.add(f); } } T.add(cyl(0.03, 0.03, 0.3, 0xffffff, 8, 0, 1.15, -0.45)); const fl = blob(0.05, 0xffb030, 0, 1.36, -0.45); fl.material = basic9(0xffb030); T.add(fl); } }
function kitCH(W) { room(W.scene, 0xdfe6ea, 0xb8bec4, 14, false); for (let y = 0.5; y < 5; y += 0.5) W.scene.add(box(14, 0.02, 0.02, 0xc4ccd2, 0, y, -2.88)); W.scene.add(box(5, 1.0, 0.9, 0xb0b6bc, 0, 0.5, -0.3)); W.scene.add(box(5.1, 0.07, 1.0, 0xd8dce0, 0, 1.03, -0.3)); W.scene.add(box(4, 0.08, 0.4, 0x9aa0a6, 0, 3.6, -2.5)); for (let i = 0; i < 6; i++) { W.scene.add(cyl(0.22, 0.2, 0.2, [0xc87a3a, 0x9aa0a6][i % 2], 12, -1.6 + i * 0.65, 3.75, -2.5)); } }
function menuTex9() { return textTexture((c, w, h) => { c.fillStyle = '#fffdf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a2a'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#222'; c.textAlign = 'center'; c.font = '76px Anton'; c.fillText('LE MENU', w / 2, 110); c.font = '44px Anton'; ['LE FROMAGE', 'LA SOUPE', 'LE POISSON', 'LA CUISINE', 'LE QUOI?', '???'].forEach((s, i) => c.fillText(s, w / 2, 200 + i * 78)); }, 500, 700); }
const chLab = lab9('#8a2a5a');
const ch9 = {
  star: (mode) => S9({ set: W => { rest9(W, { noTable: true }); const cf = confetti(W, 60, 3, 5); if (mode) chLab(W, mode); return { cf }; }, you: () => youCH({ chef: true }), at: [0, 0.6, 0], props: (W, c) => { const p = new THREE.Group(); p.add(cyl(0.34, 0.3, 0.03, 0xffffff, 16)); const t = toast9(); t.position.y = 0.06; p.add(t); holdIn(c.P, p, 'rArm', -0.16, 0.15); return {}; }, pose: mode ? 'flat' : 'smug', upd: (t, d, c) => { c.P.rArm.rotation.set(-1.5, 0, 0.2); c.P.rArm.userData.end.children.at(-1).rotation.x = 1.5; if (!mode) { c.cf(t); c.P.lArm.rotation.z = -0.7; } else c.cf(99); }, cam: 'body', r0: 5.0, r1: 4.4, dy: 0.3, ty: 0.25 }),
  sit: (mode) => S9({ set: W => { rest9(W); if (mode === 'one') chLab(W, 'KNOWS: 1'); if (mode === 'fancy') chLab(W, 'FANCY'); }, you: () => youCH(), at: [0, -0.15, 0], pose: mode === 'fancy' ? 'happy' : 'gasp', upd: (t, d, c) => { c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.75; if (mode === 'one') { c.P.rArm.rotation.x = -1.2; c.P.head.rotation.x = 0.2; } }, cam: [[0.3, 2.7, 5.6], [0, 1.5, 0.2], 0.5] }),
  forks: S9({ set: W => { rest9(W, { forks: false }); for (let i = 0; i < 9; i++) { const f = new THREE.Group(); f.add(box(0.06, 0.03, 0.7, 0x8a909a)); f.add(box(0.15, 0.03, 0.06, 0x8a909a, 0, 0, -0.32)); for (const x of [-0.06, 0, 0.06]) f.add(box(0.028, 0.03, 0.24, 0x8a909a, x, 0, -0.44)); f.scale.setScalar(0.8); f.position.set((i - 4) * 0.15, 1.04, 1.4); W.scene.add(f); } chLab(W, '9 FORKS'); }, cam: [[0, 2.7, 3.6], [0, 0.9, 1.2], 0.3] }),
  seb: S9({ set: W => rest9(W, { noTable: true }), you: () => seb9({ tag: true }), at: [0, 0.6, 0], pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.1; c.P.rArm.rotation.z = -0.4; }, cam: 'body', r0: 4.4, r1: 3.8 }),
  menu: (mode) => S9({ set: W => { rest9(W, { tz: 1.5 }); const m = plane(0.95, 1.3, menuTex9(), 0.55, 1.95, 1.2, false); m.rotation.y = -0.25; W.scene.add(m); if (mode === 'no') { const b = bubble('?'); b.position.set(-0.45, 3.05, 0.2); b.scale.setScalar(0.8); W.scene.add(b); } return { m }; }, you: () => youCH(), at: [-0.45, 0.1, 0.25], pose: mode === 'no' ? 'sad' : 'gasp', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.3; c.P.head.rotation.y = mode === 'no' ? sin(t * 6) * 0.25 : 0.25; }, cam: [[0.2, 2.5, 5.2], [0.05, 1.65, 0.6], 0.4] }),
  point: S9({ set: W => { rest9(W, { tz: 1.6 }); const m = plane(0.8, 1.1, menuTex9(), 0.35, 1.6, 1.35, false); m.rotation.x = -0.5; W.scene.add(m); }, ex: [[() => seb9(), [1.05, 0.0, -0.5], 'smug']], you: () => youCH(), at: [-0.35, 0.1, 0.35], pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.2 + Math.abs(sin(t * 5)) * 0.1; c.P.head.rotation.x = Math.max(0, sin(t * 8)) * 0.35; c.ex[0].P.lArm.rotation.x = -1.1; }, cam: [[0.3, 2.6, 5.8], [0.3, 1.55, 0.3], 0.4] }),
  job: (mode) => S9({ set: W => { if (mode === 'hired') { rest9(W, { noTable: true }); chLab(W, 'HIRED'); } else { kitCH(W); } return {}; }, ex: [[() => seb9(), [0.75, 0.9, -0.4], 'smug']], you: () => youCH({ apron: mode !== 'hired', hat: mode === 'apron2' }), at: [-0.6, 0.8, 0.25], pose: mode === 'hired' ? 'shock' : 'gasp', upd: (t, d, c) => { c.ex[0].P.lArm.rotation.set(-0.95, 0, -0.35); }, props: (W, c) => { if (mode === 'hired') { const p = paper9('JOB\nCONTRACT', 0.45, 0.55, '#8a2a5a'); p.rotation.x = 1.3; holdIn(c.ex[0].P, p, 'lArm', -0.2, 0.3); } else { const a = new THREE.Group(); a.add(cyl(0.24, 0.24, 0.18, 0xffffff, 14)); a.add(blob(0.28, 0xffffff, 0, 0.16, 0, 1)); holdIn(c.ex[0].P, a, 'lArm', -0.15, 0.3).rotation.x = 1.3; } }, cam: [[0.1, 2.5, 6.0], [0.05, 1.5, 0.6], 0.5] }),
  cook: (mode) => S9({ set: W => { kitCH(W); const T = toaster9(); T.scale.setScalar(1.3); T.position.set(mode === 'know' ? 0.7 : 0, 1.07, -0.1); W.scene.add(T); const ts = []; for (const z of [-0.1, 0.1]) { const k = toast9(mode === 'burn'); k.rotation.x = PI / 2; k.position.set(T.position.x, 1.7, z - 0.1); W.scene.add(k); ts.push(k); } const sm = []; if (mode === 'burn') for (let i = 0; i < 8; i++) { const b = blob(0.22, 0x555555); W.scene.add(b); sm.push(b); } if (mode === 'know') chLab(W, 'SKILLS: TOAST'); if (mode === 'burn') chLab(W, ''); return { T, ts, sm }; }, you: () => youCH({ apron: true, hat: true }), at: [mode === 'know' ? -0.5 : 0, -1.15, mode === 'know' ? 0.2 : 0], pose: mode === 'burn' ? 'shock' : 'smug', upd: (t, d, c) => { const k = clamp((t - 0.25) / 0.35); c.ts.forEach((x, i) => { x.position.y = mode === 'know' ? 1.62 : 1.45 + (mode === 'burn' ? 0.28 : sin(k * PI) * 0.9 + 0.2 * k); }); c.sm.forEach((b, i) => { const q = (t * 0.6 + i / 8) % 1; b.position.set((i % 2 ? 1 : -1) * (0.5 + q * 0.35), 1.6 + q * 1.8, -0.4); b.scale.setScalar(0.4 + q * 0.8); }); if (mode !== 'burn') { c.P.rArm.rotation.x = -1.0; } if (mode === 'burn') return { tint: 'rgba(60,40,30,0.15)' }; }, cam: [[0.2, 2.6, 5.0], [0.05, 1.65, -0.5], 0.4], dy: 0.2 }),
  bea: (mode) => S9({ set: W => { rest9(W, { forks: false, tz: 1.3 }); const p = new THREE.Group(); p.add(cyl(0.34, 0.3, 0.03, 0xffffff, 16)); const b = toast9(true); b.position.y = 0.06; p.add(b); p.position.set(0, 1.03, 1.45); if (mode === 'bite') p.children[1].visible = true; W.scene.add(p); if (mode === 'years') chLab(W, 'SINCE 1991'); if (mode === 'name') chLab(W, 'FOOD CRITIC'); const ds = mode === 'cry' ? [0, 1, 2, 3, 4, 5].map(i => { const x = box(0.05, 0.1, 0.03, 0x5ab4ff); x.material = basic9(0x7ac8ff); W.scene.add(x); return x; }) : []; return { p, ds }; }, you: bea9, at: [0, 0.0, 0], props: (W, c) => { if (mode === 'name') tag9(c.P.torso, 'BEATRICE', 0, 0.48, 0.24, 0.42, 0.22); if (mode === 'bite') { const t = toast9(true); t.scale.setScalar(0.5); holdIn(c.P, t, 'rArm', -0.16, 0.05); } }, pose: mode === 'cry' ? 'sad' : mode === 'bite' ? '' : 'angry', upd: (t, d, c) => { const P = c.P; P.lArm.rotation.x = -0.7; P.rArm.rotation.x = -0.7; if (mode === 'bite') { P.rArm.rotation.set(-1.78, 0, -0.5); P.mouth.scale.set(1.6, 1 + Math.abs(sin(t * 9)) * 2.5, 1); } if (mode === 'cry') { P.brow(-0.3); P.mouth.scale.set(1.8, 1.8 + sin(t * 8) * 0.4, 1); P.head.rotation.x = -0.1; const h = headPos(P); c.ds.forEach((x, i) => { const k = (t * 1.1 + i / 6) % 1; x.position.set(h.x + (i % 2 ? 0.13 : -0.13), h.y + 0.0 - k * 0.8, h.z + 0.34 + k * 0.1); }); } }, cam: mode === 'cry' ? [[0.1, 2.5, 3.7], [0, 1.95, 0], 0.3] : [[0.2, 2.6, 5.2], [0, 1.55, 0.2], 0.4] }),
  stars: (mode) => S9({ set: W => { rest9(W, { noTable: true }); const ss = []; for (let i = 0; i < 11; i++) { const s = sprite(starTex('#ffd21f'), 0.5); const row = i < 6 ? 0 : 1; s.position.set(row ? -1.0 + (i - 6) * 0.5 : -1.25 + i * 0.5, 3.45 - row * 0.5, -0.4); W.scene.add(s); ss.push(s); } chLab(W, mode === 'five' ? 'MAX: 5' : '11 STARS'); return { ss }; }, ex: [[bea9, [0.75, 0.6, -0.2], 'happy']], you: () => youCH({ apron: true, hat: true }), at: [-0.65, 0.6, 0.1], pose: mode === 'five' ? 'gasp' : 'happy armsup', upd: (t, d, c) => { c.ss.forEach((s, i) => { const k = mode === 'five' ? 1 : clamp((t - i * 0.06) / 0.15); s.scale.setScalar(0.001 + 0.5 * k + (mode === 'five' && i > 4 ? Math.abs(sin(t * 8)) * 0.12 : 0)); }); c.ex[0].P.rArm.rotation.z = 2.3; }, cam: [[0.1, 2.6, 7.2], [0, 1.85, 0], 0.5] }),
  price: S9({ set: W => { rest9(W, { forks: false, tz: 1.0 }); const d = dome(); d.scale.setScalar(1.15); d.position.set(0, 1.01, 1.1); W.scene.add(d); W.scene.add(cyl(0.5, 0.46, 0.05, 0xffffff, 20, 0, 1.1, 1.1)); const t = toast9(true); t.position.set(0, 1.28, 1.1); t.rotation.x = 0.4; W.scene.add(t); const p = priceSprite('$90', 0.36); p.position.set(0.3, 2.05, 1.2); W.scene.add(p); return { t }; }, upd: (t, d, c) => { c.t.rotation.y = t * 1.2; }, cam: [[0.2, 2.3, 4.3], [0.1, 1.25, 1.1], 0.4] }),
  tat: (mode) => S9({ set: W => rest9(W, { noTable: true }), you: () => seb9({ tattoo: true }), at: [0, 0.6, 0], pose: 'smug', cam: mode === 'face' ? 'face' : 'body', r0: mode === 'face' ? 2.6 : 4.2, r1: mode === 'face' ? 2.0 : 3.5 }),
  hungry: S9({ set: W => { rest9(W); const w = worldWord(W, 'GRRRUMBLE', { fg: '#8a2a5a', size: 0.24 }); w.position.set(0.72, 2.15, 0.3); chLab(W, 'STILL HUNGRY'); return { w }; }, you: () => youCH({ chef: true }), at: [0, -0.15, 0], pose: 'sad', upd: (t, d, c) => { pulse(c.w, t, 1, 0.8); c.P.lArm.rotation.set(-0.6, 0, 0.5); c.P.rArm.rotation.set(-0.6, 0, -0.5); }, cam: [[0.3, 2.9, 6.0], [0, 1.75, 0.2], 0.5] }),
  final: S9({ set: W => rest9(W), you: () => youCH({ chef: true }), at: [0, -0.1, 0], pose: 'sad', cam: (t, d, c, W) => camFace(W, c.P, t, d, { ang: 0.2, r0: 4.2, r1: 3.1, drop: 0.1 }) }),
};
videos.chef = [
  { at: 0, build: ch9.star('') }, { at: 2, build: ch9.star('EARLIER...') }, { at: 3, build: ch9.sit('fancy') }, { at: 5, build: ch9.forks }, { at: 6, build: ch9.sit('one') }, { at: 7, build: ch9.seb }, { at: 9, build: ch9.menu('') }, { at: 10, build: ch9.menu('no') },
  { at: 11, build: push8(W => rest9(W, { noTable: true }), () => youCH()) }, { at: 14, build: ch9.point }, { at: 16, build: ch9.job('hired') }, { at: 18, build: ch9.job('apron') }, { at: 20, build: ch9.cook('know') }, { at: 22, build: ch9.cook('make') }, { at: 24, build: ch9.cook('burn') },
  { at: 25, build: ch9.bea('bite') }, { at: 27, build: ch9.bea('name') }, { at: 28, build: ch9.bea('years') }, { at: 30, build: ch9.bea('cry') }, { at: 31, build: ch9.stars('') }, { at: 33, build: ch9.stars('five') },
  { at: 34, build: ch9.price }, { at: 36, build: ch9.tat('') }, { at: 38, build: ch9.tat('face') }, { at: 39, build: ch9.hungry }, { at: 41, build: ch9.final },
];

/* =========================== PIRATE ACCOUNTANT / ROSEMARY + STEVEN (batch 9, start at the ending) =========================== */
function strawHat9() { const g = new THREE.Group(); g.add(cyl(0.55, 0.55, 0.04, 0xf0d080, 16)); g.add(cyl(0.3, 0.33, 0.26, 0xf0d080, 14, 0, 0.14, 0)); g.add(cyl(0.34, 0.34, 0.07, 0xff6f91, 14, 0, 0.05, 0)); g.position.y = 0.66; return g; }
function tricorn9(c = 0x1a1a1e) { const g = new THREE.Group(); g.add(box(0.95, 0.06, 0.8, c, 0, 0, 0)); g.add(box(0.6, 0.28, 0.5, c, 0, 0.15, 0)); g.add(box(0.95, 0.24, 0.06, c, 0, 0.12, 0.38)); g.add(box(0.14, 0.12, 0.02, 0xffffff, 0, 0.13, 0.42)); g.add(box(0.24, 0.03, 0.02, 0xffffff, 0, 0.05, 0.42)); g.position.y = 0.7; return g; }
function youPI(o = {}) { const P = person({ shirt: o.pirate ? 0xffffff : 0x2ec4b6, pants: o.pirate ? 0x5a2a2a : 0xf2c230, hair: 0x5a2a1a, skin: 0xe0ac69, shoe: o.pirate ? 0x1a1a1a : 0xf2f2f2, brow: 0x3a1a10 }); if (!o.pirate) for (const [x, y] of [[-0.2, 0.2], [0.15, 0.35], [-0.1, 0.6], [0.22, 0.65], [0.0, 0.12]]) P.torso.add(box(0.12, 0.1, 0.02, 0xff8fb1, x, y, 0.213)); P.head.add(box(0.08, 0.2, 0.2, 0x5a2a1a, -0.3, 0.42, 0.05)); P.head.add(box(0.08, 0.2, 0.2, 0x5a2a1a, 0.3, 0.42, 0.05)); if (o.hat) P.head.add(strawHat9()); if (o.pirate) { for (const y of [0.2, 0.42, 0.64]) P.torso.add(box(0.735, 0.09, 0.435, 0xd9342b, 0, y, 0)); P.torso.add(box(0.2, 0.86, 0.46, 0x4a3020, -0.3, 0.42, 0)); P.torso.add(box(0.2, 0.86, 0.46, 0x4a3020, 0.3, 0.42, 0)); P.head.add(tricorn9(0x3a2418)); } if (o.steven) { const s = chicken9(); s.scale.setScalar(0.62); s.position.set(0.48, 0.86, 0); P.torso.add(s); P.steven = s; } return P; }
function chicken9() { const g = new THREE.Group(); g.add(box(0.4, 0.36, 0.5, 0xfff6e8, 0, 0.36, 0)); g.add(box(0.24, 0.3, 0.12, 0xffe8c8, 0, 0.5, -0.28)); const h = new THREE.Group(); h.position.set(0, 0.6, 0.2); g.add(h); h.add(box(0.22, 0.26, 0.22, 0xfff6e8, 0, 0.06, 0)); h.add(box(0.06, 0.1, 0.16, 0xd9342b, 0, 0.23, 0)); h.add(box(0.1, 0.06, 0.12, 0xffb21f, 0, 0.05, 0.16)); h.add(box(0.05, 0.08, 0.04, 0xd9342b, 0, -0.03, 0.14)); for (const x of [-0.08, 0.08]) h.add(box(0.045, 0.05, 0.02, 0x111111, x, 0.11, 0.115)); for (const x of [-0.09, 0.09]) { g.add(box(0.04, 0.2, 0.04, 0xffb21f, x, 0.1, 0)); g.add(box(0.1, 0.03, 0.14, 0xffb21f, x, 0.015, 0.04)); } g.userData = { h }; g.userData.idle = t => { h.rotation.y = Math.round(sin(t * 2.3) * 1.5) * 0.3; h.rotation.x = Math.max(0, sin(t * 3.1)) * 0.25; }; return g; }
function tammy9() { const P = person({ shirt: 0xff6f91, pants: 0xff6f91, dress: true, hair: 0xd94a1a, skin: 0xf6dcc0, shoe: 0xffd21f, brow: 0xa83a10, longHair: true }); P.head.add(box(0.2, 0.12, 0.03, 0x111111, -0.12, 0.36, 0.31)); P.head.add(box(0.2, 0.12, 0.03, 0x111111, 0.12, 0.36, 0.31)); P.head.add(box(0.5, 0.03, 0.03, 0x111111, 0, 0.4, 0.31)); P.head.add(blob(0.1, 0xffd21f, 0.3, 0.6, 0.15, 1)); return P; }
function rose9(o = {}) { const P = person({ shirt: 0x8a1a2a, pants: 0x1a1a1e, hair: 0xd8d8d8, skin: 0xc68642, shoe: 0x1a1a1a, brow: 0x999999, longHair: true }); P.torso.add(box(0.3, 0.6, 0.02, 0xfff6e0, 0, 0.5, 0.213)); for (const x of [-0.22, 0.22]) for (const y of [0.25, 0.45, 0.65]) P.torso.add(box(0.06, 0.06, 0.02, 0xffc21f, x, y, 0.22)); P.head.add(tricorn9()); P.head.add(box(0.17, 0.17, 0.03, 0x111111, 0.12, 0.36, 0.31)); const st = box(0.64, 0.035, 0.02, 0x111111, 0, 0.44, 0.305); st.rotation.z = -0.25; P.head.add(st); if (o.tag) tag9(P.torso, 'ROSEMARY', 0, 0.42, 0.23, 0.42, 0.22); return P; }
function cruise9(s = 1) { const g = new THREE.Group(); g.add(box(7, 1.2, 1.8, 0xffffff, 0, 0.6, 0)); const n = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.6, 4), mat(0xffffff)); n.rotation.z = -PI / 2; n.position.set(4.2, 0.6, 0); g.add(n); g.add(box(7.05, 0.2, 1.85, 0x2f7de1, 0, 0.15, 0)); [[5.6, 1.5], [5.0, 2.1], [4.0, 2.7]].forEach(([w, y]) => { g.add(box(w, 0.55, 1.5, 0xf6f6f6, -0.3, y, 0)); for (let x = -w / 2 + 0.3; x < w / 2; x += 0.42) g.add(box(0.2, 0.2, 0.02, 0x5ab4ff, x - 0.3, y, 0.76)); }); g.add(cyl(0.35, 0.4, 0.9, 0xd9342b, 10, -0.8, 3.4, 0)); g.add(box(0.8, 0.15, 0.8, 0x1a1a1a, -0.8, 3.75, 0)); for (let x = -3; x < 3.4; x += 0.6) { const p = cyl(0.11, 0.11, 0.02, 0x2a5a9a, 10, x, 0.75, 0.91); p.rotation.x = PI / 2; g.add(p); } g.scale.setScalar(s); return g; }
function seaPI(W, o = {}) { const s = new THREE.Mesh(new THREE.PlaneGeometry(140, 140, 30, 30), mat(0x2f9ad8)); s.rotation.x = -PI / 2; s.position.y = o.y || 0; W.scene.add(s); if (!o.noSun) W.scene.add(sunSprite()); const ws = []; const r = rng(5); for (let i = 0; i < 26; i++) { const w = box(0.9, 0.03, 0.1, 0xffffff, (r() - 0.5) * 24, 0.02 + (o.y || 0), -r() * 20 + 5); w.castShadow = false; w.userData.x0 = w.position.x; W.scene.add(w); ws.push(w); } return { wave: t => ws.forEach((w, i) => { w.position.x = w.userData.x0 + sin(t * 1.5 + i) * 0.3; }) }; }
function islandPI(W) { const s = seaPI(W); const b = cyl(7, 8, 0.4, 0xf0d89a, 24, 0, 0.0, 1); W.scene.add(b); for (const [x, z, k] of [[-3.6, -1.6, 1], [3.8, -1.2, 1.2]]) { const p = new THREE.Group(); for (let i = 0; i < 5; i++) p.add(cyl(0.12, 0.15, 0.6, 0x9a6a3a, 7, i * 0.06, 0.3 + i * 0.55, 0)); for (let i = 0; i < 6; i++) { const l = box(1.4, 0.06, 0.35, 0x3fae4a, 0.7, 0, 0); const g = new THREE.Group(); g.add(l); g.position.set(0.3, 2.9, 0); g.rotation.y = i * PI / 3; g.rotation.z = -0.35; p.add(g); } p.position.set(x, 0.2, z); p.scale.setScalar(k); W.scene.add(p); } return s; }
function deck9(W, o = {}) { const s = seaPI(W, { y: -0.9, ...o }); W.scene.add(box(9, 0.3, 7, 0x9a6234, 0, -0.15, 0)); for (let x = -4.2; x < 4.4; x += 0.5) W.scene.add(box(0.03, 0.01, 7, 0x6a4020, x, 0.005, 0)); W.scene.add(box(9, 0.12, 0.14, 0x6a4020, 0, 0.95, -3.2)); for (let x = -4; x < 4.5; x += 0.8) W.scene.add(box(0.1, 0.95, 0.1, 0x7a4a26, x, 0.47, -3.2)); W.scene.add(cyl(0.18, 0.22, 9, 0x7a4a26, 10, -1.9, 4.5, -2.4)); const sl = box(4.4, 3.0, 0.08, 0xf4ecd8, -1.9, 5.4, -2.2); W.scene.add(sl); W.scene.add(box(4.8, 0.14, 0.14, 0x6a4020, -1.9, 6.95, -2.2)); const fl = plane(1.1, 0.7, textTexture((c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h * 0.42, 70, 0, 7); c.fill(); c.fillRect(w / 2 - 35, h * 0.55, 70, 60); c.fillStyle = '#111'; c.beginPath(); c.arc(w / 2 - 28, h * 0.42, 17, 0, 7); c.arc(w / 2 + 28, h * 0.42, 17, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 20; c.beginPath(); c.moveTo(w * 0.2, h * 0.9); c.lineTo(w * 0.8, h * 0.72); c.moveTo(w * 0.8, h * 0.9); c.lineTo(w * 0.2, h * 0.72); c.stroke(); }, 400, 260), 1.9, 3.3, -3.1, false); W.scene.add(fl); W.scene.add(cyl(0.05, 0.05, 3.7, 0x7a4a26, 8, 1.32, 1.85, -3.1)); for (const [x, z] of [[3.2, -2.2], [-3.5, -1.2]]) { W.scene.add(cyl(0.4, 0.36, 0.95, 0x8a5a2a, 12, x, 0.47, z)); for (const y of [0.2, 0.75]) W.scene.add(cyl(0.42, 0.42, 0.07, 0x444444, 12, x, y, z)); } return s; }
function chest9(open = true) { const g = new THREE.Group(); g.add(box(1.0, 0.5, 0.65, 0x7a4a26, 0, 0.25, 0)); for (const x of [-0.4, 0.4]) g.add(box(0.1, 0.52, 0.67, 0xffc21f, x, 0.25, 0)); const l = box(1.0, 0.2, 0.65, 0x8a5a2e, 0, 0.75, -0.42); l.rotation.x = -1.1; g.add(l); const r = rng(3); for (let i = 0; i < 30; i++) g.add(cyl(0.07, 0.07, 0.03, 0xffd21f, 8, (r() - 0.5) * 0.8, 0.5 + r() * 0.14, (r() - 0.5) * 0.45)); return g; }
function suit9(c) { const g = new THREE.Group(); g.add(box(0.3, 0.14, 0.04, c, 0, 0.18, 0)); g.add(box(0.2, 0.2, 0.04, c, 0, 0.04, 0)); g.add(box(0.28, 0.12, 0.04, c, 0, -0.1, 0)); for (const x of [-0.1, 0.1]) g.add(box(0.03, 0.14, 0.03, c, x, 0.3, 0)); return g; }
const SUITC = [0xff3b6b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xb05be0, 0xf28c28, 0x2ec4b6, 0xff9ab8, 0xd9342b, 0x8ad4ff, 0x1a1a2e];
const piLab = lab9('#8a1a2a');
const pi9 = {
  now: (mode) => S9({ set: W => { const s = deck9(W); if (mode) piLab(W, mode); return s; }, you: () => youPI({ pirate: true, steven: true }), at: [0, 0.6, 0], props: (W, c) => { const s = new THREE.Group(); s.add(box(0.07, 0.8, 0.03, 0xd8dce2, 0, -0.42, 0)); s.add(box(0.3, 0.06, 0.08, 0xffc21f, 0, 0, 0)); if (!mode) holdIn(c.P, s, 'lArm', -0.15, 0); }, pose: mode ? 'flat' : 'smug', upd: (t, d, c) => { c.wave(t); if (!mode) { c.P.lArm.rotation.x = -2.7; c.P.lArm.rotation.z = -0.3; } }, cam: 'body', r0: 5.0, r1: 4.4, dy: 0.2, ty: 0.2 }),
  board: (mode) => S9({ set: W => { const s = seaPI(W); const C = cruise9(1.15); C.position.set(0.6, 0, -8); W.scene.add(C); W.scene.add(box(9, 0.4, 3, 0xb8bcc4, 0, 0.1, 1.0)); if (mode === 'suits') { for (let i = 0; i < 11; i++) { const k = suit9(SUITC[i]); k.scale.setScalar(0.95); k.position.set(-1.1 + (i % 6) * 0.44 + (i > 5 ? 0.22 : 0), 3.3 - (i > 5 ? 0.55 : 0), 0.6); W.scene.add(k); } piLab(W, ''); } return { ...s, C }; }, ex: [[tammy9, [0.65, 0.9, -0.2, 0.3], mode === 'suits' ? 'smug wave' : 'happy wave']], you: () => youPI(), at: [-0.6, 0.9, 0.2, 0.3], pose: mode === 'suits' ? 'gasp' : 'happy', upd: (t, d, c) => { c.wave(t); if (mode === 'suits') { c.ex[0].P.rArm.rotation.z = 0.3; } }, cam: [[0, 3.0, 7.2], [0, 1.95, 0], 0.5] }),
  stop: S9({ set: W => { const s = islandPI(W); const C = cruise9(0.9); C.position.set(1.0, 0, -13); W.scene.add(C); return { ...s, C }; }, you: () => youPI(), at: [0, 1.6, 0.2, 0.2], pose: 'happy armsup', upd: (t, d, c) => { c.wave(t); c.C.position.x = lerp(5, 1.0, ease(clamp(t / d))); }, cam: [[0.4, 2.9, 7.4], [0, 1.6, 0.6], 0.5] }),
  shop: (mode) => S9({ set: W => { const s = islandPI(W); const g = new THREE.Group(); g.position.set(0.3, 0.2, -0.8); W.scene.add(g); g.add(box(2.8, 0.9, 0.7, 0xb87a3a, 0, 0.45, 0)); for (const x of [-1.4, 1.4]) g.add(box(0.1, 2.9, 0.1, 0x7a4a26, x, 1.45, 0)); for (let i = 0; i < 7; i++) g.add(box(0.44, 0.08, 1.2, i % 2 ? 0xffffff : 0xff6f91, -1.32 + i * 0.44, 2.95, 0.2)); for (let i = 0; i < 3; i++) { const h = strawHat9(); h.position.set(-0.9 + i * 0.9, 0.95, 0); g.add(h); } const sg = sign9('HATS', 1.0, 0.36, '#fff7e0', '#8a1a2a'); sg.position.set(0.45, 2.5, 0.5); g.add(sg); if (mode === 'long') piLab(W, '3 HOURS LATER'); return s; }, you: () => youPI({ hat: true }), at: [-0.5, 1.2, 0.1, 0.2], pose: 'happy', upd: (t, d, c) => { c.wave(t); if (mode === 'long') { c.P.g.rotation.y = sin(t * 2.2) * 0.7; c.P.lArm.rotation.z = -2.3; c.P.rArm.rotation.z = 2.3; } else { c.P.rArm.rotation.z = 2.4; } }, cam: [[0.3, 2.7, 6.6], [0, 1.65, 0.4], 0.5] }),
  leave: S9({ set: W => { const s = seaPI(W); const C = cruise9(1.0); W.scene.add(C); W.scene.add(cyl(5, 6, 0.4, 0xf0d89a, 24, -0.5, 0.0, 5)); const w = worldWord(W, 'TOOT!', { fg: '#2f7de1', size: 1.2 }); return { ...s, C, w }; }, you: () => youPI({ hat: true }), at: [-0.3, 2.6, 0.2, 0.2], pose: 'shock', upd: (t, d, c) => { c.wave(t); c.C.position.set(lerp(0.5, 3.0, t / d), 0, -8); c.w.position.set(c.C.position.x - 2.2, 4.9, -7.5); pulse(c.w, t, 1, 0.8); }, cam: [[0.2, 2.9, 7.8], [0, 1.9, 0], 0.5] }),
  swim: (mode) => S9({ set: W => { const s = seaPI(W); const C = cruise9(mode === 'after' ? 0.8 : 0.55); C.position.set(mode === 'after' ? 1.6 : -1.6, 0, mode === 'after' ? -12 : -18); W.scene.add(C); if (mode === 'wrong') piLab(W, 'WRONG WAY'); let f = null; if (mode === 'nine') { piLab(W, '9 HOURS'); f = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 4), mat(0x5a6a78)); W.scene.add(f); } return { ...s, C, f }; }, you: () => youPI({ hat: true }), at: [0, 0.8, mode === 'after' ? -0.5 : 0.6, -1.15], pose: mode === 'nine' ? 'sad' : 'happy', upd: (t, d, c) => { c.wave(t * 2); c.P.g.position.y = -1.15 + sin(t * 5) * 0.07; c.P.lArm.rotation.x = -t * 7; c.P.rArm.rotation.x = -t * 7 + PI; if (mode === 'after') c.C.position.x = 1.6 + t * 0.3; if (c.f) { c.f.position.set(lerp(-1.6, 1.4, t / d), 0.25, -0.4); } }, cam: [[0.2, 2.2, 5.3], [0, 0.6, 0.6], 0.4] }),
  ship: (mode) => S9({ set: W => { const s = seaPI(W); const g = new THREE.Group(); g.position.set(0.5, 0, -4.5); W.scene.add(g); g.add(box(6.5, 1.7, 2.2, 0x6a3a1a, 0, 0.75, 0)); g.add(box(6.6, 0.16, 2.3, 0xffc21f, 0, 1.6, 0)); g.add(box(1.8, 1.0, 2.2, 0x7a4a26, -2.6, 2.1, 0)); g.add(cyl(0.12, 0.16, 5.5, 0x7a4a26, 8, 0.4, 4, 0)); g.add(box(3.0, 2.2, 0.1, 0x1a1a1e, 0.4, 4.9, 0.2)); g.add(plane(1.5, 1.2, fitTex9('☠', 400, 320, '#1a1a1e', '#ffffff'), 0.4, 4.9, 0.27, false)); for (let i = 0; i < 4; i++) { const c = cyl(0.16, 0.16, 0.5, 0x222222, 10, -1.2 + i * 0.9, 0.95, 1.2); c.rotation.x = PI / 2; g.add(c); } const ps = [0, 1, 2].map(i => { const P = i === 1 ? rose9() : person9(i + 2); if (i !== 1) P.head.add(box(0.66, 0.16, 0.66, 0xd9342b, 0, 0.62, 0)); P.g.position.set(-0.9 + i * 1.1, 1.2, 0.7); g.add(P.g); return P; }); if (mode === 'pir') piLab(W, 'PIRATES'); return { ...s, g, ps }; }, you: () => youPI({ hat: true }), at: [-0.2, 1.4, 0.3, -1.1], pose: mode === 'pir' ? 'shock' : 'happy armsup', upd: (t, d, c) => { c.wave(t); c.g.position.y = sin(t * 1.5) * 0.06; c.ps.forEach((P, i) => { P.rArm.rotation.z = i === 1 ? 0.6 : 2.5 + sin(t * 8 + i) * 0.2; P.mouth.scale.set(1.5, 1.8, 1); }); }, cam: [[0.2, 3.0, 8.6], [0.1, 2.15, -1.5], 0.6] }),
  rose: (mode) => S9({ set: W => { const s = deck9(W); piLab(W, { eye: '1 EYE', acc: '0 ACCOUNTANTS' }[mode]); return s; }, you: () => rose9({ tag: true }), at: [0, 0.6, 0], pose: mode === 'cry' ? '' : mode === 'acc' ? 'sad' : 'smug', props: (W, c) => { if (mode === 'cry') return { ds: [0, 1, 2, 3].map(i => { const x = box(0.06, 0.12, 0.03, 0x7ac8ff); x.material = basic9(0x7ac8ff); W.scene.add(x); return x; }) }; }, upd: (t, d, c) => { c.wave(t); if (mode === 'eye') { c.P.rArm.rotation.x = -2.3; c.P.rArm.rotation.z = 0.2; } if (mode === 'acc') { c.P.lArm.rotation.z = -1.0; c.P.rArm.rotation.z = 1.0; } if (mode === 'cry') { c.P.mouth.scale.set(1.8, 2 + sin(t * 8) * 0.5, 1); c.P.brow(-0.3); c.P.lArm.rotation.x = -2.0; c.P.lArm.rotation.z = 0.2; const h = headPos(c.P); c.ds.forEach((x, i) => { const k = (t * 1.1 + i / 4) % 1; x.position.set(h.x - 0.12, h.y - 0.02 - k * 0.9, h.z + 0.36); }); } }, cam: 'body', r0: mode === 'cry' ? 4.2 : 4.8, r1: mode === 'cry' ? 3.6 : 4.3, dy: 0.25, ty: 0.3 }),
  sheet: S9({ set: W => { room(W.scene, 0xc8d0dc, 0x8a8f99); W.scene.add(box(2.4, 0.08, 1.0, 0x9a6a3a, 0, 1.0, 0.9)); const m = new THREE.Group(); m.position.set(0.35, 1.04, 0.75); m.rotation.y = -0.2; W.scene.add(m); piLab(W, 'IN 2014'); const s = sign9('A   B   C\n1   ?   2\n?   3   ?', 1.0, 0.7, '#ffffff', '#1a7a3a'); s.position.set(0.6, 2.3, -0.1); W.scene.add(s); m.add(box(0.6, 0.04, 0.4, 0x333333, 0, 0.02, 0)); const b = box(0.6, 0.4, 0.03, 0x333333, 0, 0.22, 0.2); m.add(b); }, you: () => youPI(), at: [-0.35, 0.1, 0.15], pose: 'gasp', upd: (t, d, c) => { c.P.lArm.rotation.x = -1.1 + sin(t * 20) * 0.06; c.P.rArm.rotation.x = -1.1 - sin(t * 20) * 0.06; }, cam: [[0.2, 2.5, 5.2], [0.1, 1.6, 0.3], 0.4] }),
  tax: S9({ set: W => { const s = deck9(W); W.scene.add(box(2.2, 0.1, 1.0, 0x7a4a26, 0, 1.0, 1.1)); for (const x of [-1, 1]) W.scene.add(box(0.1, 1.0, 0.1, 0x5a3a1a, x, 0.5, 1.1)); const cl = calculator(); cl.scale.setScalar(1.5); cl.rotation.x = -0.9; cl.position.set(0.55, 1.2, 1.3); W.scene.add(cl); const p = sign9('PIRATE TAXES', 1.5, 0.36, '#fff7e0', '#8a1a2a'); p.position.set(0, 0.72, 1.64); W.scene.add(p); for (let i = 0; i < 6; i++) W.scene.add(box(0.5, 0.02, 0.36, 0xfff7e0, -0.6 + (i % 2) * 0.03, 1.07 + i * 0.025, 1.15)); return s; }, ex: [[() => rose9(), [1.15, -0.4, -0.4], 'happy']], you: () => youPI({ pirate: true }), at: [-0.15, 0.3, 0.1], pose: 'smug', upd: (t, d, c) => { c.wave(t); c.P.lArm.rotation.x = -0.9 + sin(t * 14) * 0.1; c.P.rArm.rotation.x = -1.0 - sin(t * 14) * 0.15; }, cam: [[0.3, 2.8, 6.2], [0.2, 1.55, 0.3], 0.5] }),
  sort: S9({ set: W => { const s = deck9(W); const C = chest9(); C.position.set(-0.1, 0, -0.2); W.scene.add(C); [0xffd21f, 0xd9342b, 0x3b6fd6, 0x3fae4a, 0xb05be0].forEach((c, i) => { for (let j = 0; j < 4 + (i % 3); j++) { const b = i === 0 ? cyl(0.14, 0.14, 0.06, c, 10) : blob(0.11, c); b.position.set(-0.8 + i * 0.42, 0.06 + j * (i === 0 ? 0.065 : 0.17), 1.5); W.scene.add(b); } }); piLab(W, 'BY COLOR'); return s; }, you: () => youPI({ pirate: true }), at: [0, 0.6, 0], pose: 'happy', upd: (t, d, c) => { c.wave(t); c.P.lArm.rotation.z = -0.9; c.P.rArm.rotation.z = 0.9; }, cam: [[0.3, 3.0, 6.6], [0, 1.5, 0.6], 0.5] }),
  gift: (mode) => S9({ set: W => { const s = deck9(W); if (mode === 'dental') piLab(W, 'DENTAL PLAN'); return s; }, ex: [[() => rose9(), [0.75, 0.5, -0.45], 'happy']], you: () => youPI({ pirate: true, steven: mode === 'chick' }), at: [-0.6, 0.6, 0.2], props: (W, c) => { if (mode === 'dental') { const b = new THREE.Group(); b.add(box(0.07, 0.6, 0.06, 0x2ec4b6)); b.add(box(0.09, 0.16, 0.1, 0xffffff, 0, 0.26, 0.05)); holdIn(c.ex[0].P, b, 'lArm', -0.15, 0.1);  } }, pose: 'happy', upd: (t, d, c) => { c.wave(t); if (mode === 'dental') c.ex[0].P.lArm.rotation.x = -1.4; else { c.ex[0].P.lArm.rotation.x = -1.5; c.ex[0].P.lArm.rotation.z = -0.3; c.P.head.rotation.y = 0.4; } }, cam: [[0.05, 2.7, 5.8], [0.05, 1.65, 0.5], 0.5] }),
  steven: S9({ set: W => { const s = deck9(W); const k = chicken9(); k.scale.setScalar(1.6); k.position.set(0, 0.95, 1.2); W.scene.add(k); W.scene.add(cyl(0.45, 0.42, 0.95, 0x8a5a2a, 12, 0, 0.47, 1.2)); tag9(k, 'STEVEN', 0, 0.32, 0.27, 0.34, 0.2); return s; }, upd: (t, d, c) => c.wave(t), cam: [[0.3, 2.3, 4.4], [0, 1.65, 1.2], 0.4] }),
  see: S9({ set: W => { const s = deck9(W); const C = cruise9(1.0); C.position.set(0.8, 0, -13); W.scene.add(C); return { ...s, C }; }, you: () => youPI({ pirate: true, steven: true }), at: [-0.7, 0.2, 0.9], props: (W, c) => { const s = cyl(0.07, 0.1, 0.6, 0xffc21f, 10); holdIn(c.P, s, 'rArm', -0.1, 0.15); s.rotation.x = 0.6; }, pose: 'gasp', upd: (t, d, c) => { c.wave(t); c.C.position.x = lerp(-0.5, 1.6, t / d); c.P.rArm.rotation.x = -1.7; c.P.rArm.rotation.z = -0.2; }, cam: [[0.2, 2.8, 6.2], [0.1, 1.75, 0], 0.5] }),
  tam: (mode) => S9({ set: W => { const s = seaPI(W, { y: -0.9 }); W.scene.add(box(8, 0.3, 4, 0xf2f2f2, 0, -0.15, 0)); for (let x = -3.6; x < 4; x += 0.6) W.scene.add(box(0.05, 0.9, 0.05, 0xffffff, x, 0.45, -1.7)); W.scene.add(box(8, 0.07, 0.07, 0x2f7de1, 0, 0.92, -1.7)); for (const x of [-2.4, 2.2]) { const c = box(0.7, 0.1, 1.6, 0x5ab4ff, x, 0.35, -0.6); W.scene.add(c); } return s; }, ex: mode === 'rob' ? [[() => youPI({ pirate: true, steven: true }), [-0.75, 0.5, 0.5], 'smug']] : [], you: tammy9, at: mode === 'rob' ? [0.75, 0.5, -0.4] : [0, 0.6, 0], pose: mode === 'rob' ? 'shock' : 'happy wave', props: (W, c) => { if (mode === 'rob') { const s = new THREE.Group(); s.add(box(0.07, 0.9, 0.03, 0xd8dce2, 0, -0.45, 0)); s.add(box(0.3, 0.06, 0.08, 0xffc21f, 0, 0, 0)); holdIn(c.ex[0].P, s, 'rArm', -0.15, 0); } else if (mode === 'wave') tag9(c.P.torso, 'TAMMY', 0, 0.5, 0.225); }, upd: (t, d, c) => { c.wave(t); if (mode === 'rob') { c.ex[0].P.rArm.rotation.x = -1.5; c.ex[0].P.rArm.rotation.z = 0.1; c.P.lArm.rotation.z = -2.6; c.P.rArm.rotation.z = 2.6; } }, cam: mode === 'rob' ? [[0.0, 2.6, 6.9], [0, 1.6, 0.4], 0.5] : 'body' }),
  loot: S9({ set: W => { const s = deck9(W); const ss = []; for (let i = 0; i < 11; i++) { const k = suit9(SUITC[i]); k.scale.setScalar(0.8); k.position.set(-1.15 + i * 0.23, 3.05 - sin(i / 10 * PI) * 0.1, 1.0 + (i % 2) * 0.04); W.scene.add(k); ss.push(k); } W.scene.add(box(3.6, 0.02, 0.02, 0xffffff, 0, 3.28, 0.98)); piLab(W, '11 OF 11'); return { ...s, ss }; }, you: () => youPI({ pirate: true, steven: true }), at: [0, 0.4, 0], pose: 'happy armsup', upd: (t, d, c) => { c.wave(t); c.ss.forEach((k, i) => k.rotation.z = sin(t * 4 + i) * 0.12); c.P.lArm.rotation.z = -1.2; c.P.rArm.rotation.z = 1.2; }, cam: [[0.1, 2.8, 7.6], [0, 1.85, 0.4], 0.5] }),
  final: S9({ set: W => deck9(W), you: () => youPI({ pirate: true, steven: true }), at: [0, 0.6, 0], props: (W, c) => { const k = suit9(0xff3b6b); k.position.set(0, 0.45, 0.25); k.scale.setScalar(1.3); c.P.torso.add(k); }, pose: 'smug', upd: (t, d, c) => c.wave(t), cam: 'face', r0: 4.0, r1: 2.9 }),
};
videos.pirate = [
  { at: 0, build: pi9.now('') }, { at: 2, build: pi9.now('EARLIER...') }, { at: 3, build: pi9.board('') }, { at: 5, build: pi9.board('suits') }, { at: 7, build: pi9.stop }, { at: 9, build: pi9.shop('') }, { at: 10, build: pi9.shop('long') }, { at: 11, build: pi9.leave },
  { at: 12, build: push8(W => islandPI(W), () => youPI({ hat: true }), [0, 1.4, 0.2]) }, { at: 15, build: pi9.swim('after') }, { at: 16, build: pi9.swim('wrong') }, { at: 18, build: pi9.swim('nine') }, { at: 20, build: pi9.ship('') }, { at: 21, build: pi9.ship('pir') },
  { at: 22, build: pi9.rose('eye') }, { at: 24, build: pi9.rose('acc') }, { at: 25, build: pi9.sheet }, { at: 27, build: pi9.tax }, { at: 29, build: pi9.sort }, { at: 31, build: pi9.rose('cry') }, { at: 33, build: pi9.gift('dental') }, { at: 35, build: pi9.gift('chick') }, { at: 37, build: pi9.steven },
  { at: 38, build: pi9.see }, { at: 40, build: pi9.tam('wave') }, { at: 41, build: pi9.tam('rob') }, { at: 42, build: pi9.loot }, { at: 44, build: pi9.final },
];

/* =========================== THE EGG / THEODORE (batch 9, time skips) =========================== */
function youEG(o = {}) { const P = person({ shirt: 0xb8452e, pants: 0x6a5a3a, hair: 0x111111, skin: 0xf0c8a0, shoe: 0x3a2a1a, brow: 0x111111 }); P.head.add(box(0.64, 0.1, 0.3, 0x111111, 0, 0.56, 0.18)); P.torso.add(box(0.74, 0.3, 0.44, 0xe8c060, 0, 0.35, 0)); for (const x of [-0.24, 0, 0.24]) { const z = box(0.14, 0.14, 0.02, 0xb8452e, x, 0.35, 0.225); z.rotation.z = PI / 4; P.torso.add(z); } if (o.tie) { P.torso.add(box(0.1, 0.5, 0.02, 0x1e3a8a, 0, 0.5, 0.235)); } return P; }
function theo9(o = {}) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshLambertMaterial({ color: 0xffffff })); m.castShadow = true; m.position.y = 0.2; g.add(m); const N = 70; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; const d = new THREE.Mesh(new THREE.CircleGeometry(0.017, 7), basic9(0xc2c8d0)); d.position.set(Math.cos(a) * r * 0.2015, 0.2 + y * 0.2015, sin(a) * r * 0.2015); d.lookAt(Math.cos(a) * r * 2, 0.2 + y * 2, sin(a) * r * 2); g.add(d); }
  if (o.sweater) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.212, 20, 10, 0, PI * 2, PI * 0.42, PI * 0.45), mat(0x3b6fd6)); s.position.y = 0.2; g.add(s); const t = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.022, 6, 20), mat(0xffd21f)); t.rotation.x = PI / 2; t.position.y = 0.25; g.add(t); for (const k of [-1, 1]) { const a = cyl(0.04, 0.05, 0.14, 0x3b6fd6, 8, k * 0.26, 0.16, 0); a.rotation.z = k * 1.0; g.add(a); } } if (o.cap) { g.add(box(0.34, 0.025, 0.34, 0x1a1a2e, 0, 0.45, 0)); g.add(cyl(0.12, 0.13, 0.08, 0x1a1a2e, 10, 0, 0.4, 0)); g.add(box(0.015, 0.14, 0.015, 0xffd21f, 0.15, 0.38, 0.15)); } if (o.tag) tag9(g, 'THEODORE', 0, 0.12, 0.26, 0.34, 0.17); g.scale.setScalar(o.s || 1); return g; }
function nest9() { const g = new THREE.Group(); const r = rng(5); for (let i = 0; i < 34; i++) { const a = i / 34 * PI * 2 * 2; const b = box(0.4, 0.05, 0.05, [0x9a7a3a, 0xb8944a, 0x7a5a2a][i % 3], Math.cos(a) * 0.42, 0.05 + (i % 4) * 0.05, sin(a) * 0.42); b.rotation.y = -a + PI / 2 + (r() - 0.5) * 0.5; b.rotation.z = (r() - 0.5) * 0.3; g.add(b); } return g; }
function parkEG(W, o = {}) { outside(W.scene, 0x6ac85c, false); if (!o.noSun) W.scene.add(sunSprite()); W.scene.add(flowers()); for (const [x, z, k] of [[-4, -4.5, 1.6], [4.2, -5, 1.8], [0.5, -9, 1.7], [-7, -8, 2]]) W.scene.add(tree(x, z, k)); W.scene.add(fence(-12)); }
function roomEG(W, wall = 0xc8dce8) { room(W.scene, wall, 0x9a7a5a, 14, true); }
function sitOn(P, y = 0) { P.sit(); P.g.position.y = -0.42 + y; P.lLeg.rotation.z = -0.35; P.rLeg.rotation.z = 0.35; P.lArm.rotation.x = P.rArm.rotation.x = -0.5; }
function cher9() { const P = person({ shirt: 0x2a3a6a, pants: 0x2a3a6a, hair: 0x8a2a1a, skin: 0xf1c27d, shoe: 0x111111, brow: 0x5a1a10, longHair: true }); for (const x of [-0.12, 0.12]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 5, 14), mat(0x111111)); r.position.set(x, 0.36, 0.31); P.head.add(r); } P.torso.add(box(0.2, 0.4, 0.02, 0xffffff, 0, 0.62, 0.213)); return P; }
function vet9() { const P = person({ shirt: 0xffffff, pants: 0x3a7a8a, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0xffffff, brow: 0x111111, bun: true }); P.torso.add(box(0.3, 0.6, 0.02, 0x5ab8a8, 0, 0.55, 0.213)); const s = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 6, 14, PI), mat(0x333333)); s.rotation.z = PI; s.position.set(0, 0.78, 0.23); P.torso.add(s); tag9(P.torso, 'DR PAT', -0.2, 0.35, 0.225, 0.24, 0.15); return P; }
function roger9() { const P = person({ shirt: 0xffe04d, pants: 0x3fae4a, hair: 0xcccccc, skin: 0xf1b890, shoe: 0xffffff, brow: 0x999999, cap: 0xffffff }); for (const [x, y] of [[-0.2, 0.2], [0.2, 0.2], [0, 0.35], [-0.2, 0.5], [0.2, 0.5]]) P.torso.add(box(0.12, 0.12, 0.01, 0x3fae4a, x, y, 0.213)); P.head.add(box(0.24, 0.06, 0.03, 0xcccccc, 0, 0.21, 0.31)); return P; }
function golfSet(W) { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); for (const [x, z, k] of [[-5, -8, 2], [5.5, -9, 2.2], [-9, -11, 2], [9, -6, 1.8]]) W.scene.add(tree(x, z, k)); const gr = cyl(3, 3, 0.04, 0x8ae87a, 24, 1.4, 0.02, -8); W.scene.add(gr); W.scene.add(cyl(0.04, 0.04, 2.4, 0xffffff, 8, 1.6, 1.2, -8)); W.scene.add(box(0.8, 0.5, 0.04, 0xd9342b, 2.0, 2.15, -8)); const s = cyl(1.6, 1.6, 0.04, 0xf0dca0, 14, -3.2, 0.03, -5); s.scale.z = 0.6; W.scene.add(s); }
function vetSet(W) { room(W.scene, 0xd8f0ea, 0xc8ccd2, 14, false); W.scene.add(box(2.2, 0.95, 0.9, 0xb8c0c8, 0, 0.47, 0.5)); W.scene.add(box(2.3, 0.07, 1.0, 0xe8ecf0, 0, 0.98, 0.5)); W.scene.add(sign9('VET', 1.0, 0.45, '#3a7a8a', '#ffffff').translateX(-1.6).translateY(3.6).translateZ(-2.8)); const p = plane(0.9, 1.1, fitTex9('CAT\nDOG\nEGG?', 400, 490, '#ffffff', '#3a7a8a'), 1.5, 2.8, -2.8, false); W.scene.add(p); }
const egLab = lab9('#b8452e');
const day9 = (W, n) => camLabel(W, 'DAY ' + n, { bg: '#ffd21f', fg: '#111' });
const eg = {
  find: S9({ set: W => { parkEG(W); const T = theo9({ s: 1.0 }); T.position.set(0.55, 0.0, 1.3); W.scene.add(T); for (let i = 0; i < 14; i++) W.scene.add(box(0.04, 0.2, 0.04, 0x3f9e3f, 0.55 + sin(i * 2.4) * 0.35, 0.1, 1.2 + Math.cos(i * 2.4) * 0.2)); }, you: () => youEG(), at: [-0.35, 0.5, 0.5], pose: 'gasp', upd: (t, d, c) => { c.P.head.rotation.x = 0.35; c.P.rArm.rotation.x = -1.0; }, cam: [[0.3, 2.8, 5.8], [0, 1.2, 0.6], 0.5] }),
  small: (mode) => S9({ set: W => { parkEG(W); const T = theo9({ s: 2.6 }); T.position.set(0, 0.35, 1.0); W.scene.add(T); for (let i = 0; i < 24; i++) W.scene.add(box(0.07, 0.4, 0.07, i % 2 ? 0x3f9e3f : 0x4fb84f, sin(i * 2.4) * 0.8, 0.2, 1.0 + Math.cos(i * 2.4) * 0.5 - 0.1)); egLab(W, mode === 'dim' ? 'DIMPLES' : 'SMALL'); return { T }; }, upd: (t, d, c) => { c.T.rotation.y = t * 0.8; }, cam: [[0.2, 1.7, 3.8], [0, 0.75, 1.0], 0.4] }),
  ask: S9({ set: W => { parkEG(W); const b = bubble('?'); b.position.set(0.45, 2.85, 0.4); b.scale.setScalar(0.65); W.scene.add(b); const x = wordSprite('X', { bg: null, fg: '#ff2a2a', size: 0.6, w: 300, h: 300, font: 280 }); x.position.set(0.46, 2.88, 0.6); W.scene.add(x); }, you: () => youEG(), at: [-0.1, 0.5, 0], props: (W, c) => { const T = theo9({ s: 0.9 }); holdIn(c.P, T, 'rArm', -0.35, 0.1); }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; }, cam: 'body' }),
  sit: (mode) => S9({ set: W => { if (mode === 'park') parkEG(W); else roomEG(W); const n = nest9(); n.position.set(0, 0, 0.6); W.scene.add(n); const T = theo9({ s: 1.1, tag: mode === 'name' }); T.position.set(0, 0.05, mode === 'name' ? 1.3 : 0.62); W.scene.add(T); if (mode === 'd1') day9(W, 1); if (mode === 'nothing') { const w = worldWord(W, 'NOTHING.', { fg: '#b8452e', size: 0.3 }); w.position.set(0, 2.95, 0.4); } if (mode === 'd30') day9(W, 30); return { T }; }, you: () => youEG(), at: [0, 0.35, 0], pose: mode === 'nothing' || mode === 'd30' ? 'sad' : 'smug', upd: (t, d, c) => { sitOn(c.P, 0.02 + Math.abs(sin(t * 2)) * 0.01); }, cam: [[0.3, 2.2, 4.8], [0, 1.0, 0.4], 0.4] }),
  call: (mode) => S9({ set: W => { roomEG(W); const n = nest9(); n.position.set(0, 0, 0.3); W.scene.add(n); const T = theo9({ s: 1.1 }); T.position.set(0, 0.05, 0.32); W.scene.add(T); const L = new THREE.Group(); L.position.set(0.75, 0.55, 1.05); L.rotation.y = -0.5 + PI; W.scene.add(L); L.add(box(0.8, 0.05, 0.5, 0x444444, 0, 0, 0)); L.add(box(0.8, 0.55, 0.04, 0x444444, 0, 0.28, 0.26)); W.scene.add(box(0.9, 0.5, 0.6, 0x8a5a3a, 0.75, 0.27, 1.05)); day9(W, 3); }, you: () => youEG({ tie: true }), at: [-0.1, 0.05, 0.25], pose: mode === 'still' ? 'smug' : 'talk', upd: (t, d, c) => { sitOn(c.P, 0.03); c.P.rArm.rotation.x = -1.1 + sin(t * 6) * 0.2; }, cam: [[0.2, 2.2, 5.0], [0.15, 1.05, 0.4], 0.4] }),
  boss: (mode) => S9({ set: W => { W.scene.background = new THREE.Color(0x222833); W.scene.add(box(4.4, 5.4, 0.2, 0x111418, 0, 1.9, -0.8)); W.scene.add(box(4.0, 5.0, 0.1, 0xb8c8d8, 0, 1.9, -0.7)); const y = new THREE.Group(); y.position.set(0.72, 2.6, 0.5); W.scene.add(y); y.add(box(0.86, 0.98, 0.04, 0x9ac0d8)); y.add(box(0.92, 1.04, 0.03, 0xffffff, 0, 0, -0.02)); const p = youEG({ tie: true }); p.g.scale.setScalar(0.42); p.g.position.set(0, -0.72, 0.1); sitOn(p); p.g.position.y = -0.62; y.add(p.g); const T = theo9({ s: 0.5 }); T.position.set(0.0, -0.5, 0.25); y.add(T); const tg = sign9('CHERYL (BOSS)', 1.2, 0.22, '#111111', '#ffffff'); tg.position.set(-0.35, 0.55, 0.8); W.scene.add(tg); const b = []; if (mode === 'q') for (let i = 0; i < 3; i++) { const w = bubble('?'); w.scale.setScalar(0.55); w.position.set(-0.95 + i * 0.5, 2.95 + (i % 2) * 0.12, 0.3); W.scene.add(w); b.push(w); } return { b }; }, you: cher9, at: [-0.4, 0, 0.1], pose: mode === 'q' ? 'angry' : 'sad', upd: (t, d, c) => { c.b.forEach((w, i) => w.scale.setScalar(0.5 + Math.abs(sin(t * 5 + i)) * 0.12)); }, cam: [[0.1, 2.0, 5.9], [0.08, 1.7, 0], 0.4] }),
  knit: (mode) => S9({ set: W => { roomEG(W); if (mode === 'sw') { W.scene.add(cyl(0.5, 0.5, 0.9, 0x8a5a3a, 14, 0, 0.45, 1.2)); const T = theo9({ s: 1.9, sweater: true, tag: false }); T.position.set(0, 0.9, 1.2); W.scene.add(T); egLab(W, 'SIZE: XXXXXS'); return { T }; } day9(W, 8); const n = nest9(); n.position.set(0, 0, 0.6); W.scene.add(n); const T = theo9({ s: 1.1 }); T.position.set(0, 0.05, 0.62); W.scene.add(T); const y = blob(0.22, 0x3b6fd6, 0.75, 0.2, 1.2, 1); W.scene.add(y); return { T }; }, you: mode === 'sw' ? null : () => youEG(), at: [0, 0.35, 0], props: (W, c) => { if (mode !== 'sw') { for (const a of ['lArm', 'rArm']) { const k = box(0.03, 0.5, 0.03, 0xd9a35a); holdIn(c.P, k, a, -0.15, 0.1); k.rotation.x = 1.2; } const s = box(0.34, 0.26, 0.06, 0x3b6fd6, 0, 0.5, 0.62); c.P.torso.add(s); } }, pose: 'happy', upd: (t, d, c) => { if (mode === 'sw') { c.T.rotation.y = sin(t * 1.5) * 0.5; return; } sitOn(c.P, 0.02); c.P.lArm.rotation.set(-1.15 + sin(t * 14) * 0.12, 0, 0.3); c.P.rArm.rotation.set(-1.15 - sin(t * 14) * 0.12, 0, -0.3); }, cam: mode === 'sw' ? [[0.2, 2.0, 4.0], [0, 1.2, 1.2], 0.3] : [[0.3, 2.2, 4.8], [0, 1.05, 0.4], 0.4] }),
  nurs: (mode) => S9({ set: W => { roomEG(W, 0xffe04d); const c = new THREE.Group(); c.position.set(0.75, 0, -0.2); W.scene.add(c); for (let i = 0; i < 7; i++) for (const z of [-0.4, 0.4]) c.add(box(0.05, 0.9, 0.05, 0xffffff, -0.6 + i * 0.2, 0.6, z)); for (const z of [-0.4, 0.4]) c.add(box(1.3, 0.07, 0.07, 0xffffff, 0, 1.07, z)); c.add(box(1.25, 0.2, 0.75, 0xdff0ff, 0, 0.45, 0)); const T = theo9({ s: 1.3, sweater: true }); T.position.set(0, 0.95, 0.05); c.add(T); const t = signPost('THEODORE', { w: 1.1, h: 0.3, pole: 0.1 }); t.position.set(0.75, 2.6, -2.7); W.scene.add(t); if (mode === 'd15') day9(W, 15); else egLab(W, 'YELLOW'); const b = cyl(0.2, 0.17, 0.35, 0xc8ccd2, 12, -1.1, 0.17, 0.9); W.scene.add(b); W.scene.add(cyl(0.18, 0.18, 0.02, 0xffe04d, 12, -1.1, 0.35, 0.9)); }, you: () => youEG(), at: [-0.6, 0.2, 0.2], props: (W, c) => { const r = new THREE.Group(); r.add(box(0.04, 0.35, 0.04, 0x7a4a26)); const k = cyl(0.08, 0.08, 0.34, 0xffe04d, 10, 0, -0.22, 0); k.rotation.z = PI / 2; r.add(k); holdIn(c.P, r, 'lArm', -0.15, 0.0); for (const [x, y] of [[0.15, 0.5], [-0.2, 0.2]]) c.P.head.add(box(0.12, 0.08, 0.02, 0xffe04d, x, y, 0.295)); }, pose: 'happy', upd: (t, d, c) => { c.P.lArm.rotation.z = -2.5 + sin(t * 5) * 0.4; }, cam: [[0.1, 2.6, 6.2], [0.05, 1.4, 0], 0.5] }),
  vet: (mode) => S9({ set: W => { vetSet(W); const T = theo9({ s: 1.2, sweater: true }); T.position.set(0, 1.0, 0.75); W.scene.add(T); return { T }; }, ex: [[vet9, [0.7, -0.4, mode === 'you' ? -0.7 : -0.25], mode === 'in' ? 'happy' : mode === 'theo' ? 'sad' : 'angry']], you: () => youEG(), at: [-0.75, -0.4, 0.35], pose: mode === 'you' ? 'smug' : 'gasp', upd: (t, d, c) => { const V = c.ex[0].P; if (mode === 'theo') { V.head.rotation.x = 0.45; V.rArm.rotation.x = -1.0; } if (mode === 'you') { V.head.rotation.y = -0.5; } if (mode === 'in') c.P.rArm.rotation.x = -1.2; }, cam: mode === 'theo' ? [[0.5, 2.6, 5.2], [0.15, 1.15, 0.2], 0.4] : [[0.05, 2.6, 6.0], [0, 1.05, 0.3], 0.5] }),
  ball: S9({ set: W => { vetSet(W); const T = theo9({ s: 3.4 }); T.position.set(0, 1.0, 0.9); W.scene.add(T); egLab(W, 'GOLF BALL'); return { T }; }, upd: (t, d, c) => { c.T.rotation.y = t * 0.7; return { flash: Math.max(0, 0.6 - t * 3) }; }, cam: [[0.1, 2.1, 4.4], [0, 1.55, 0.9], 0.6] }),
  hug: (mode) => S9({ set: W => { if (mode === 'raised') { roomEG(W, 0xffe04d); } else vetSet(W); if (mode === 'raised') { const hs = floatHearts(W, 6, 0, 2.6, 0.6, 0.5); egLab(W, "DAD OF THE YEAR"); return { hs }; } return {}; }, you: () => youEG(), at: [0, mode === 'raised' ? 0.5 : 1.3, 0], props: (W, c) => { const T = theo9({ s: 1.3, sweater: true }); T.position.set(0, 1.2, 0.5); c.P.g.add(T); }, pose: 'smug hold', upd: (t, d, c) => { if (c.hs) c.hs(t, 0, 2.6, 0.5); if (mode !== 'raised') c.P.head.rotation.y = sin(t * 9) * 0.25; else c.P.head.rotation.z = 0.12; }, cam: 'body', r0: 4.4, r1: 3.8, dy: 0.3, ty: 0.3 }),
  coll: (mode) => S9({ set: W => { if (mode === 'go') { outside(W.scene, 0x6ac85c, false); W.scene.add(sunSprite()); const b = new THREE.Group(); b.position.set(0, 0, -5); W.scene.add(b); b.add(box(7, 3, 2, 0xb8603a, 0, 1.5, 0)); b.add(box(2.4, 3.8, 2.2, 0xc8704a, 0, 1.9, 0.1)); for (const x of [-0.8, -0.3, 0.3, 0.8]) b.add(cyl(0.12, 0.12, 2.6, 0xffffff, 10, x, 1.3, 1.5)); b.add(box(2.4, 0.3, 0.7, 0xffffff, 0, 2.75, 1.4)); const s = sign9('COLLEGE', 1.9, 0.42, '#1a1a2e', '#ffd21f'); s.position.set(0, 3.35, 1.3); b.add(s); } else golfSet(W); const T = theo9({ s: 1.9, cap: true, sweater: mode === 'go' }); if (mode === 'course') W.scene.add(cyl(0.06, 0.03, 0.3, 0xff6f91, 8, 0.45, 0.15, 1.4)); T.position.set(0.45, mode === 'course' ? 0.3 : 0.0, 1.4); W.scene.add(T); if (mode === 'go') day9(W, 40); else egLab(W, 'GOLF COURSE'); }, you: () => youEG(), at: [-0.5, 0.4, 0.2], pose: 'wave happy', cam: mode === 'go' ? [[0.2, 3.0, 8.0], [0, 1.95, 0], 0.5] : [[0.2, 2.7, 6.4], [0, 1.4, 0], 0.5] }),
  roger: (mode) => S9({ set: W => { golfSet(W); const T = theo9({ s: 1.0 }); W.scene.add(T); W.scene.add(cyl(0.05, 0.02, 0.22, 0xff6f91, 8, -0.25, 0.11, 1.25)); if (mode === '300') egLab(W, '300 YARDS'); return { T }; }, you: mode === '300' ? null : roger9, at: [0.2, 0.2, -0.15], props: (W, c) => { if (c.P) { const k = new THREE.Group(); k.add(box(0.04, 1.2, 0.04, 0x888888, 0, -0.6, 0)); k.add(box(0.3, 0.14, 0.14, 0x222222, -0.1, -1.2, 0.04)); holdIn(c.P, k, 'rArm', -0.1, 0.05); tag9(c.P.torso, 'ROGER', 0, 0.62, 0.23, 0.32, 0.18); } }, pose: 'smug', upd: (t, d, c) => { if (mode === '300') { c.T.position.set(lerp(-0.7, 0.9, t / d), 1.4 + sin(t / d * PI) * 1.6, lerp(2.4, -5, t / d)); c.T.rotation.x = t * 18; return; } const h = mode === 'hit'; const k = h ? clamp((t - 0.12) / 0.22) : 0; const a = h ? lerp(1.9, -2.2, k) : 0.25 + sin(t * 3) * 0.15; c.P.lArm.rotation.set(-0.75, 0, 0.55 + a * 0.55); c.P.rArm.rotation.set(-0.75, 0, -0.1 + a * 0.75); c.P.torso.rotation.y = -a * 0.25; const q = h ? clamp((t - 0.26) / 0.8) : 0; c.T.position.set(-0.25 - q * 3.5, 0.22 + q * 5, 1.25 + q * 1.0); if (h && q > 0 && q < 0.12) return { flash: 0.35 }; }, cam: mode === '300' ? [[0, 3.0, 7.0], [0.2, 2.0, -2], 0.4] : [[-0.4, 2.4, 6.0], [-0.1, 1.4, 0.3], 0.5] }),
  proud: (mode) => S9({ set: W => { golfSet(W); const ds = [0, 1, 2, 3, 4, 5].map(() => { const x = box(0.05, 0.1, 0.03, 0x7ac8ff); x.material = basic9(0x7ac8ff); W.scene.add(x); return x; }); return { ds }; }, you: () => youEG(), at: [0, 0.6, 0], pose: 'happy', props: (W, c) => { const s = plane(0.6, 0.3, fitTex9('PROUD DAD', 500, 250, '#ffffff', '#b8452e'), 0, 0.62, 0.228, false); c.P.torso.add(s); }, upd: (t, d, c) => { c.P.mouth.scale.set(2.0, 2.2, 1); c.P.brow(-0.3); if (mode !== 'close') { c.P.lArm.rotation.z = -2.6; c.P.rArm.rotation.z = 2.6; } const h = headPos(c.P); c.ds.forEach((x, i) => { const k = (t * 1.1 + i / 6) % 1; x.position.set(h.x + (i % 2 ? 0.13 : -0.13), h.y - k * 0.8, h.z + 0.34 + k * 0.08); }); }, cam: mode === 'close' ? 'face' : 'body', r0: mode === 'close' ? 3.0 : 4.8, r1: mode === 'close' ? 2.3 : 4.2 }),
  lake: S9({ set: W => { golfSet(W); const l = cyl(3.6, 3.6, 0.04, 0x3fa8e8, 24, 0, 0.05, 0.5); W.scene.add(l); const T = theo9({ s: 1.4, cap: true }); W.scene.add(T); const ds = []; const r = rng(4); for (let i = 0; i < 20; i++) { const b = blob(0.07, 0xbfe8ff); b.userData.s = [r(), r()]; W.scene.add(b); ds.push(b); } const w = worldWord(W, 'PLOP', { fg: '#2f7de1', size: 0.4 }); w.position.set(0, 2.5, 0.5); return { T, ds, w }; }, upd: (t, d, c) => { const k = clamp(t / 0.35); c.T.position.set(0, k < 1 ? lerp(3.2, 0.1, k) : lerp(0.1, -0.35, clamp((t - 0.35) / 1.0)), 0.8); const q = clamp((t - 0.33) / 0.8); c.w.visible = q > 0; pulse(c.w, t, 1, 1.0); c.ds.forEach((b, i) => { b.visible = q > 0 && q < 1; const a = b.userData.s[0] * 6.28; b.position.set(Math.cos(a) * q * 1.2, 0.1 + sin(q * PI) * (0.7 + b.userData.s[1]), 0.8 + sin(a) * q * 0.8); }); }, cam: [[0.2, 2.4, 5.4], [0, 1.1, 0.7], 0.4] }),
  final: S9({ set: W => { golfSet(W); W.scene.add(cyl(5, 5, 0.04, 0x3fa8e8, 24, 0, 0.05, 1.5)); }, you: () => youEG(), at: [0, 0.6, 0, -0.75], props: (W, c) => { const T = theo9({ s: 1.2 }); T.position.set(0, 0.64, 0); c.P.head.add(T); }, pose: 'sad', cam: 'face', r0: 3.8, r1: 2.6 }),
};
videos.egg = [
  { at: 0, build: eg.find }, { at: 2, build: eg.small('') }, { at: 3, build: eg.small('dim') }, { at: 4, build: eg.ask }, { at: 6, build: push8(W => parkEG(W), () => youEG()) }, { at: 9, build: eg.sit('park') }, { at: 10, build: eg.sit('d1') }, { at: 11, build: eg.sit('name') },
  { at: 12, build: eg.call('') }, { at: 14, build: eg.call('still') }, { at: 15, build: eg.boss('') }, { at: 16, build: eg.boss('q') }, { at: 17, build: eg.knit('') }, { at: 19, build: eg.knit('sw') }, { at: 20, build: eg.nurs('d15') }, { at: 22, build: eg.nurs('y') },
  { at: 23, build: eg.sit('d30') }, { at: 24, build: eg.sit('nothing') }, { at: 25, build: eg.vet('in') }, { at: 27, build: eg.vet('theo') }, { at: 28, build: eg.vet('you') }, { at: 29, build: eg.ball }, { at: 31, build: eg.hug('') }, { at: 32, build: eg.hug('raised') },
  { at: 33, build: eg.coll('go') }, { at: 35, build: eg.coll('course') }, { at: 36, build: eg.roger('') }, { at: 37, build: eg.roger('hit') }, { at: 38, build: eg.roger('300') }, { at: 39, build: eg.proud('') }, { at: 40, build: eg.proud('close') }, { at: 41, build: eg.lake }, { at: 42, build: eg.final },
];

/* =========================== ROBOT VACUUM PRISCILLA (batch 9, time skips) =========================== */
function youVC(o = {}) { const P = person({ shirt: 0x9ad84a, pants: 0x8a8f99, hair: 0xc85a2a, skin: 0xf6dcc0, shoe: 0xff9ab8, brow: 0x9a3a1a, longHair: true }); P.head.add(blob(0.2, 0xc85a2a, 0, 0.78, 0, 1)); P.head.add(box(0.3, 0.08, 0.1, 0xc85a2a, -0.15, 0.53, 0.28)); P.torso.add(box(0.3, 0.2, 0.02, 0xffffff, 0, 0.55, 0.213)); if (o.apron) { P.torso.add(box(0.6, 0.65, 0.03, 0xff9ab8, 0, 0.32, 0.22)); } return P; }
function pris9(o = {}) { const g = new THREE.Group(); const c = 0x2e3440; g.add(cyl(0.5, 0.5, 0.16, c, 28, 0, 0.13, 0)); g.add(cyl(0.46, 0.5, 0.05, 0x4a5262, 28, 0, 0.23, 0)); g.add(cyl(0.14, 0.14, 0.05, 0xff6f91, 18, 0, 0.27, -0.12)); const b = box(0.06, 0.02, 0.06, 0x39ff6a, 0.28, 0.265, -0.1); b.material = basic9(0x39ff6a); g.add(b); const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.16, 0.3, 0.3); e.add(blob(0.11, 0xffffff, 0, 0, 0, 2)); const p = blob(0.055, 0x111111, 0, 0.01, 0.075, 1); e.add(p); g.add(e); return e; }); g.add(box(0.1, 0.05, 0.04, 0xff3b6b, 0, 0.52 - 0.2, 0.14)); const bow = new THREE.Group(); bow.position.set(0.0, 0.36, 0.05); for (const s of [-1, 1]) { const w = box(0.16, 0.12, 0.05, 0xff3b6b, s * 0.1, 0, 0); w.rotation.z = s * 0.3; bow.add(w); } bow.add(box(0.06, 0.07, 0.07, 0xffd21f)); g.add(bow); const mouth = box(0.22, 0.05, 0.04, 0xffffff, 0, 0.12, 0.49); mouth.material = basic9(0xffffff); g.add(mouth); for (const s of [-1, 1]) g.add(cyl(0.07, 0.07, 0.05, 0x111111, 10, s * 0.35, 0.06, 0.2).rotateZ(PI / 2)); if (o.tag) tag9(g, 'PRISCILLA', 0, 0.62, 0, 0.7, 0.34); g.userData = { eyes, mouth }; g.userData.idle = t => { const k = (t % 3.1) < 0.12 ? 0.15 : 1; eyes.forEach(e => e.scale.y = k); }; g.scale.setScalar(o.s || 1); return g; }
function chips9(W, n, cx = 0, cz = 0.8, rx = 1.2, rz = 0.8, seed = 4) { const r = rng(seed); const cs = []; for (let i = 0; i < n; i++) { const c = box(0.13, 0.025, 0.11, [0xffc83a, 0xf2a82a, 0xffd86a][i % 3]); c.position.set(cx + (r() - 0.5) * 2 * rx, 0.05, cz + (r() - 0.5) * 2 * rz); c.rotation.y = r() * 6; c.rotation.x = (r() - 0.5) * 0.6; W.scene.add(c); cs.push(c); } return cs; }
function bag9(s = 1) { const g = new THREE.Group(); g.add(box(0.4, 0.56, 0.16, 0xd9342b, 0, 0.28, 0)); g.add(box(0.44, 0.06, 0.1, 0xffd21f, 0, 0.58, 0)); g.add(plane(0.34, 0.24, fitTex9('CHIPS', 400, 280, '#ffd21f', '#d9342b'), 0, 0.3, 0.085, false)); g.scale.setScalar(s); return g; }
function roomVC(W, o = {}) { room(W.scene, 0xe0d0f0, 0xc09060, 14, false); W.scene.add(box(1.5, 1.2, 0.06, 0xffffff, 1.2, 3.3, -2.88)); const w = box(1.3, 1.0, 0.05, 0x9fd8ff, 1.2, 3.3, -2.85); w.material = basic9(0x9fd8ff); W.scene.add(w); if (o.couch !== false) { const C = couch(0x3a8a9a); C.position.set(-1.3, 0, -2.1); W.scene.add(C); } if (o.rug) { W.scene.add(box(3.0, 0.05, 2.0, 0x9c4a5a, 0, 0.025, 0.8)); W.scene.add(box(2.6, 0.06, 1.6, 0xe8b040, 0, 0.025, 0.8)); } }
const vcLab = lab9('#6a3a9a');
const vc = {
  buy: (tag) => S9({ set: W => { roomVC(W); const p = pris9({ s: tag ? 1.9 : 1.1, tag }); p.position.set(tag ? 0 : 0.45, tag ? 0 : 0, tag ? 0.8 : 1.3); W.scene.add(p); return { p }; }, you: tag ? null : () => youVC(), at: [-0.45, 0.4, 0.2], pose: 'happy', upd: (t, d, c) => { if (c.P) { c.P.rArm.rotation.x = -0.8; c.P.lArm.rotation.z = -0.5; } c.p.rotation.y = sin(t * 2) * 0.2; }, cam: tag ? [[0.2, 2.4, 5.2], [0, 0.35, 0.8], 0.4] : [[0.3, 2.7, 5.8], [0, 1.3, 0.5], 0.5] }),
  clean: S9({ set: W => { roomVC(W); const cs = chips9(W, 14, 0.5, 0.9, 1.2, 0.2); cs.forEach(c => c.material = mat(0x8a7a6a)); const p = pris9({ s: 1.3 }); W.scene.add(p); return { p, cs }; }, upd: (t, d, c) => { const x = lerp(-1.4, 1.3, t / d); c.p.position.set(x, 0, 0.9); c.p.rotation.y = 0.9; c.cs.forEach(k => { if (k.position.x < x + 0.3) k.visible = false; }); }, cam: [[0.1, 2.6, 5.2], [0, 0.2, 0.7], 0.4] }),
  bored: (mode) => S9({ set: W => { roomVC(W); const p = pris9({ s: 1.8 }); p.position.set(0, 0, 0.8); W.scene.add(p); p.userData.mouth.scale.set(0.7, 0.6, 1); const w = worldWord(W, mode === 'sit' ? '...' : 'SIGH', { fg: '#6a3a9a', size: 0.34 }); w.position.set(0.1, 1.45, 0.6); return { p, w }; }, upd: (t, d, c) => { c.p.userData.eyes.forEach(e => e.rotation.set(0.35, sin(t * 1.2) * 0.6, 0)); if (mode !== 'sit') { c.p.scale.y = 1.8 * (1 - 0.12 * Math.abs(sin(t * 3))); } }, cam: [[0.2, 2.1, mode === 'sit' ? 5.0 : 4.5], [0, 0.3, 0.8], 0.4] }),
  throw: (mode) => S9({ set: W => { roomVC(W); const cs = chips9(W, mode === 'one' ? 60 : 34, 0.3, 1.2, 1.3, 0.6); const p = pris9({ s: 1.05 }); p.position.set(0.5, 0, 1.4); W.scene.add(p); const fl = chips9(W, 12, 0, 0, 0, 0, 9); if (mode === 'one') { day9(W, 1); for (let i = 0; i < 4; i++) { const b = bag9(1.0); b.position.set(-1.35 + i * 0.12, 0, 1.6 - i * 0.28); b.rotation.y = 0.3; W.scene.add(b); } } return { p, fl }; }, you: () => youVC(), at: [-0.5, 0.2, 0.3], props: (W, c) => holdIn(c.P, bag9(0.9), 'lArm', -0.45, 0.1), pose: 'happy', upd: (t, d, c) => { c.P.lArm.rotation.x = -1.1; c.P.rArm.rotation.x = -1.6 + sin(t * 9) * 0.8; c.fl.forEach((k, i) => { const q = (t * 1.1 + i / 12) % 1; k.position.set(-0.1 + q * (0.5 + (i % 5) * 0.2), 1.7 - q * 1.7 + sin(q * PI) * 0.8, 0.6 + q * 0.9); k.rotation.set(t * 8 + i, t * 5, 0); }); c.p.rotation.y = sin(t * 7) * 0.4; c.p.position.y = Math.abs(sin(t * 9)) * 0.08; }, cam: [[0.2, 2.7, 6.0], [0, 1.25, 0.6], 0.5] }),
  bags: S9({ set: W => { roomVC(W); for (let i = 0; i < 4; i++) { const b = bag9(1.7); b.position.set(-1.05 + i * 0.7, 0.35, 0.8); W.scene.add(b); } vcLab(W, '4 BAGS'); chips9(W, 40, 0, 1.4, 1.6, 0.4); }, cam: [[0.1, 1.9, 4.8], [0, 0.85, 0.8], 0.4] }),
  happy: S9({ set: W => { roomVC(W); chips9(W, 40, 0, 1.0, 1.6, 0.9); const p = pris9({ s: 1.6 }); W.scene.add(p); const hs = floatHearts(W, 7, 0, 1.1, 0.9, 0.5); return { p, hs }; }, upd: (t, d, c) => { c.p.position.set(0, Math.abs(sin(t * 8)) * 0.15, 0.9); c.p.rotation.y = sin(t * 5) * 0.5; c.p.userData.mouth.scale.set(1.5, 2.2, 1); c.hs(t, 0, 1.0, 1.0); }, cam: [[0.2, 2.1, 5.0], [0, 0.35, 0.9], 0.4] }),
  eat: (what) => S9({ set: W => { roomVC(W, { rug: what === 'rug' || what === 'rug2' }); const s = { sock: 1.4, remote: 1.6, rug: 1.9, rug2: 1.9 }[what]; const p = pris9({ s }); W.scene.add(p); let it; if (what === 'sock') { it = new THREE.Group(); it.add(box(0.22, 0.5, 0.2, 0xffffff, 0, 0.25, 0)); it.add(box(0.22, 0.18, 0.42, 0xffffff, 0, 0.06, 0.12)); it.add(box(0.23, 0.07, 0.21, 0xd9342b, 0, 0.42, 0)); day9(W, 3); } else if (what === 'remote') { it = new THREE.Group(); it.add(box(0.2, 0.08, 0.6, 0x222222, 0, 0.05, 0)); for (let i = 0; i < 9; i++) it.add(box(0.04, 0.03, 0.04, i === 0 ? 0xff2a2a : 0xcccccc, (i % 3 - 1) * 0.055, 0.1, -0.2 + Math.floor(i / 3) * 0.1)); } else { it = new THREE.Group(); day9(W, 6); } W.scene.add(it); return { p, it }; }, ex: what === 'rug2' ? [[() => youVC(), [1.0, -0.7, -0.4], 'shock']] : [], upd: (t, d, c, W) => { const k = clamp(t / d); if (what === 'sock' || what === 'remote') { const q = ease(clamp((t - 0.1) / (d * 0.7))); const z = 0.85 + 0.5 * c.p.scale.x; c.p.position.set(-0.1, 0, 0.6); c.p.userData.mouth.scale.set(2, 3 + sin(t * 16) * 1.5, 1); c.it.position.set(-0.1 + (1 - q) * 0.5, 0.05 + (1 - q) * 0.1, 1.55 + (1 - q) * 0.5); c.it.rotation.set(what === 'sock' ? (1 - q) * 0.2 : 0.2, q * 1.5, 0); c.it.scale.setScalar(1.5 * (1 - q * 0.6)); } else { c.p.position.set(lerp(-0.6, 0.2, k), 0.06, 1.1); c.p.rotation.y = 0.6; c.p.userData.mouth.scale.set(2, 3 + sin(t * 16) * 1.5, 1); c.p.position.y = 0.06 + Math.abs(sin(t * 12)) * 0.04; } }, cam: what === 'rug2' ? [[0.2, 2.9, 6.6], [0.2, 0.75, 0.3], 0.5] : [[0.2, 2.2, 5.2], [0, 0.15, 1.0], 0.4] }),
  big: (mode) => S9({ set: W => { roomVC(W, { couch: false }); const p = pris9({ s: 3.0 }); p.position.set(0.35, 0, -0.8); W.scene.add(p); day9(W, 9); return { p }; }, you: () => youVC(), at: [-1.05, 1.3, 0.4], pose: 'shock', upd: (t, d, c) => { c.p.position.y = Math.abs(sin(t * 6)) * 0.05; c.p.userData.eyes.forEach(e => e.rotation.y = -0.4); }, cam: [[0.0, 3.1, 8.2], [-0.05, 0.75, 0.2], 0.5] }),
  out: (mode) => S9({ set: W => { roomVC(W, { couch: false }); const p = pris9({ s: 3.0 }); p.position.set(0.5, 0, -0.9); W.scene.add(p); day9(W, 14); const w = worldWord(W, 'BEEP!', { fg: '#d9342b', size: 0.36 }); w.position.set(0.7, 2.6, -0.5); return { p, w }; }, you: () => youVC(), at: [-0.75, 1.0, 0.3], props: (W, c) => { const b = bag9(0.9); holdIn(c.P, b, 'lArm', -0.1, 0.1); b.rotation.x = PI; }, pose: 'sad', upd: (t, d, c) => { c.P.lArm.rotation.x = -1.3; c.P.lArm.rotation.z = sin(t * 20) * 0.1; pulse(c.w, t, 1, 0.5); c.p.position.y = Math.abs(sin(t * 10)) * 0.08; }, cam: [[0.1, 2.9, 7.2], [0, 0.95, 0.2], 0.5] }),
  bed: (mode) => S9({ set: W => { const bd = new THREE.Group(); outside(W.scene, 0x6ac85c, false); W.scene.add(sunSprite()); const h = house(0xe0d0f0); h.position.set(-1.2, 0, -6.5); W.scene.add(h); bd.position.set(-0.75, 0, -0.5); W.scene.add(bd); bd.add(box(1.6, 0.5, 2.4, 0x7a4f2a, 0, 0.25, 0)); bd.add(box(1.5, 0.2, 2.3, 0xffffff, 0, 0.6, 0)); bd.add(box(1.5, 0.12, 1.4, 0x3a8a9a, 0, 0.72, 0.4)); bd.add(box(1.7, 1.2, 0.12, 0x7a4f2a, 0, 0.6, -1.2)); if (mode === 'sell') { const sg = sign9('FOR SALE', 1.1, 0.4, '#ffffff', '#d9342b'); sg.position.set(-0.72, 2.0, -0.4); W.scene.add(box(0.06, 2.0, 0.06, 0xc49a62, -0.72, 1.0, -0.45)); W.scene.add(sg); } else { const r = rng(6); for (let i = 0; i < 12; i++) { const b = bag9(1.0); b.position.set(-1.3 + (i % 4) * 0.38, 0.72 + Math.floor(i / 4) * 0.5, 0.2 - Math.floor(i / 4) * 0.25); W.scene.add(b); } bd.visible = false; W.scene.add(box(1.7, 0.7, 0.9, 0xb0784a, -0.73, 0.35, 0.0)); } }, you: () => youVC(), at: [0.65, 0.5, -0.2], pose: mode === 'sell' ? 'sad' : 'happy armsup', cam: [[0.1, 2.8, 6.2], [-0.05, 1.35, 0.2], 0.5] }),
  you: (mode) => S9({ set: W => { roomVC(W, { couch: false }); chips9(W, 20, -0.5, 1.6, 0.9, 0.4); const p = pris9({ s: 2.6 }); p.position.set(0.7, 0.35, -1.2); W.scene.add(p); W.scene.add(box(2.6, 0.35, 2.2, 0x3a8a9a, 0.7, 0.17, -1.2)); day9(W, 20); return { p }; }, you: () => youVC({ apron: true }), at: [-0.65, 0.9, 0.2], props: (W, c) => { const b = new THREE.Group(); b.add(box(0.05, 1.5, 0.05, 0xd9a35a, 0, -0.2, 0)); b.add(box(0.45, 0.3, 0.16, 0xffd21f, 0, -0.95, 0)); holdIn(c.P, b, 'rArm', -0.1, 0.1); }, pose: 'sad', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.5 + sin(t * 7) * 0.3; c.P.lArm.rotation.x = -0.6 + sin(t * 7) * 0.3; c.p.userData.eyes.forEach(e => e.rotation.y = -0.6 + sin(t * 2) * 0.1); }, cam: mode === 'watch' ? [[1.1, 2.5, 4.4], [0.95, 1.0, -0.8], 0.4] : [[0.0, 2.8, 6.4], [0, 1.3, 0.2], 0.5] }),
  rate: (mode) => S9({ set: W => { roomVC(W, { couch: false }); const p = pris9({ s: 2.4 }); p.position.set(0, 0, -0.2); W.scene.add(p); const ss = []; for (let i = 0; i < 5; i++) { const on = i < 2; const s = sprite(starTex(on ? '#ffd21f' : '#8a8a96'), 0.55); s.position.set(-1.0 + i * 0.5, 2.75, 0); W.scene.add(s); ss.push(s); } if (mode === 'two') { const r = sign9('"SLOW. CRIES."', 1.9, 0.4, '#ffffff', '#111111'); r.position.set(0, 2.15, 0.1); W.scene.add(r); } return { p, ss }; }, upd: (t, d, c) => { c.ss.forEach((s, i) => s.scale.setScalar(0.55 * (i < 2 ? 1 + Math.abs(sin(t * 6)) * 0.15 : 1))); c.p.userData.eyes.forEach(e => e.rotation.x = 0.1); }, cam: [[0.1, 2.5, 5.6], [0, 1.5, 0], 0.4] }),
  trev: (mode) => S9({ set: W => { roomVC(W, { couch: false }); const p = pris9({ s: 2.0 }); p.position.set(0.95, 0, -0.8); p.rotation.y = -0.5; W.scene.add(p); const hs = mode === 'new' ? floatHearts(W, 5, 0.9, 1.4, -0.4, 0.4) : null; if (mode === 'new') day9(W, 30); if (mode === 'cord') vcLab(W, 'CORDLESS'); return { p, hs }; }, you: () => { const P = person({ shirt: 0x2a2a34, pants: 0x2a2a34, hair: 0x1a1a1a, skin: 0xc68642, shoe: 0xffffff, brow: 0x111111 }); P.torso.scale.set(1.15, 1, 1.1); P.head.add(box(0.5, 0.2, 0.3, 0x1a1a1a, 0, 0.76, 0.08)); P.torso.add(box(0.3, 0.05, 0.02, 0x39ff6a, 0, 0.35, 0.22)); if (mode !== 'new') tag9(P.torso, 'TREVOR', 0, 0.62, 0.225, 0.36, 0.2); return P; }, at: [-0.4, 0.6, 0.1], pose: 'smug', upd: (t, d, c) => { if (c.hs) c.hs(t, 0.9, 1.5, -0.3); if (mode === 'cord') { c.P.lArm.rotation.z = -1.4; c.P.rArm.rotation.z = 1.4; c.P.g.rotation.y = t * 3; } else { c.P.lArm.rotation.z = -0.5; } }, cam: [[0.1, 2.7, 6.4], [0.15, 0.95, 0.2], 0.5] }),
  closet: (mode) => S9({ w: { hemi: 1.6, sun: 1.2 }, set: W => { W.scene.add(box(6, 0.2, 6, 0x7a5a4a, 0, -0.1, 0)); W.scene.add(box(6, 6, 0.2, 0xb8a8c8, 0, 3, -0.9)); for (const x of [-1.6, 1.6]) W.scene.add(box(0.25, 6, 2.6, 0xe8e0f0, x, 3, 0.3)); W.scene.add(box(3.2, 0.08, 0.6, 0x8a6a4a, 0, 3.3, -0.5)); for (let i = 0; i < 4; i++) W.scene.add(box(0.5, 0.35, 0.4, [0xd9342b, 0x3b6fd6, 0xffd21f, 0x6ad36a][i], -1.0 + i * 0.65, 3.52, -0.5)); const m = new THREE.Group(); m.position.set(0.72, 0, 0.1); W.scene.add(m); m.add(box(0.08, 1.9, 0.08, 0xd9a35a, 0, 1.0, 0)); const r = rng(4); for (let i = 0; i < 16; i++) m.add(box(0.09, 0.55, 0.09, i % 2 ? 0xf2f2f2 : 0xdddde4, (r() - 0.5) * 0.5, 2.0 + (r() - 0.5) * 0.1, (r() - 0.5) * 0.4)); m.add(blob(0.28, 0xf2f2f2, 0, 2.2, 0, 1)); googly(m, -0.1, 2.1, 0.28, 0.075); googly(m, 0.1, 2.1, 0.28, 0.075); m.rotation.z = 0.0; if (mode === 'nice') { vcLab(W, 'THE MOP'); const hs = floatHearts(W, 4, 0.7, 2.6, 0.3, 0.4); return { m, hs }; } let dr = null; if (mode === 'put') { dr = box(3.0, 6, 0.1, 0xe0d0f0, 0, 3, 1.7); W.scene.add(dr); } return { m, dr }; }, you: () => youVC({ apron: true }), at: [-0.5, 0.2, 0.15], pose: mode === 'nice' ? 'smug' : 'sad', upd: (t, d, c) => { c.m.rotation.z = sin(t * 2) * 0.04 + (mode === 'nice' ? 0.12 : 0); if (c.hs) c.hs(t, 0.65, 2.5, 0.5); if (c.dr) c.dr.position.x = lerp(3.2, 2.2, t / d); if (mode === 'nice') c.P.head.rotation.y = 0.35; }, cam: [[0.1, 2.5, 5.4], [0.05, 1.55, 0.1], 0.4] }),
  final: S9({ w: { hemi: 1.6, sun: 1.2 }, set: W => { W.scene.add(box(6, 0.2, 6, 0x7a5a4a, 0, -0.1, 0)); W.scene.add(box(6, 6, 0.2, 0xb8a8c8, 0, 3, -0.9)); for (const x of [-1.6, 1.6]) W.scene.add(box(0.25, 6, 2.6, 0xe8e0f0, x, 3, 0.3)); }, you: () => youVC({ apron: true }), at: [0, 0.2, 0], props: (W, c) => { for (let i = 0; i < 2; i++) c.P.head.add(box(0.13, 0.03, 0.11, 0xffc83a, -0.15 + i * 0.3, 0.64, 0.2)); }, pose: 'sad', cam: 'face', r0: 3.8, r1: 2.5 }),
};
videos.vacuum = [
  { at: 0, build: vc.buy(false) }, { at: 1, build: vc.buy(true) }, { at: 2, build: vc.clean }, { at: 3, build: vc.bored('sit') }, { at: 5, build: vc.bored('bored') }, { at: 6, build: push8(W => roomVC(W), () => youVC()) }, { at: 9, build: vc.throw('') },
  { at: 12, build: vc.throw('one') }, { at: 13, build: vc.bags }, { at: 14, build: vc.happy }, { at: 15, build: vc.eat('sock') }, { at: 17, build: vc.eat('remote') }, { at: 18, build: vc.eat('rug') }, { at: 19, build: vc.eat('rug2') },
  { at: 21, build: vc.big('nine') }, { at: 24, build: vc.out('') }, { at: 26, build: vc.bed('sell') }, { at: 27, build: vc.bed('chips') }, { at: 28, build: vc.you('') }, { at: 30, build: vc.you('watch') }, { at: 31, build: vc.rate('') }, { at: 32, build: vc.rate('two') },
  { at: 33, build: vc.trev('new') }, { at: 36, build: vc.trev('name') }, { at: 37, build: vc.trev('cord') }, { at: 38, build: vc.closet('put') }, { at: 40, build: vc.closet('mop') }, { at: 41, build: vc.closet('nice') }, { at: 42, build: vc.final },
];

/* =========================== DOG DOOR / WAFFLES (batch 9, time skips) =========================== */
const DDZ = -1.0; // z of the door wall
function youDD(o = {}) { const P = person({ shirt: 0xf2c230, pants: 0x2e6a5a, hair: 0x6a4a3a, skin: 0xe0ac69, shoe: 0xd94a2a, brow: 0x4a2a1a }); P.head.add(box(0.5, 0.16, 0.12, 0x6a4a3a, 0, 0.1, 0.27)); P.mouth.position.z = 0.34; P.head.add(box(0.64, 0.14, 0.14, 0x3a6ad9, 0, 0.52, 0.26)); P.head.add(box(0.66, 0.2, 0.66, 0x3a6ad9, 0, 0.64, 0)); P.head.add(box(0.1, 0.3, 0.3, 0x3a6ad9, -0.32, 0.4, 0)); P.head.add(box(0.1, 0.3, 0.3, 0x3a6ad9, 0.32, 0.4, 0)); return P; }
function waffles9(o = {}) { const d = dog(0xe8b060); d.scale.setScalar(o.s || 0.62); if (o.tag) tag9(d, 'WAFFLES', 0, 0.58, 0.5, 0.56, 0.28); d.userData.idle = t => { d.userData.tail.rotation.y = sin(t * 14) * 0.5; }; return d; }
function porch9(W, o = {}) { W.scene.add(box(60, 0.2, 60, 0xe6eef8, 0, -0.1, 0)); moon8(W, 7, 10, -25); const g = new THREE.Group(); g.position.set(0, 0, DDZ); W.scene.add(g); g.add(box(9, 4.6, 0.3, 0x8ab0c8, 0, 2.3, -0.16)); for (let y = 0.3; y < 4.6; y += 0.35) g.add(box(9, 0.03, 0.02, 0x7a9ab0, 0, y, 0.0)); const rf = box(10, 0.25, 2.2, 0x6a3a3a, 0, 4.75, 0.5); rf.rotation.x = 0.25; g.add(rf); g.add(box(9, 0.14, 1.2, 0xffffff, 0, 4.72, 0.9)); g.add(box(1.5, 3.0, 0.08, 0xffffff, 0, 1.5, 0.02)); g.add(box(1.25, 2.8, 0.1, 0xb0413e, 0, 1.45, 0.04)); g.add(blob(0.08, 0xffd21f, 0.45, 1.75, 0.14, 1)); g.add(box(0.78, 0.82, 0.04, 0x333333, 0, 0.48, 0.1)); const fl = box(0.64, 0.68, 0.04, 0x8a8f99, 0, 0.48, 0.13); g.add(fl); if (o.stuck) fl.visible = false; for (const x of [-2.6, 2.6]) { g.add(box(1.4, 1.3, 0.08, 0xffffff, x, 2.2, 0.02)); const w = box(1.2, 1.1, 0.06, 0xffe9a0, x, 2.2, 0.05); w.material = basic9(0xffe9a0); g.add(w); } g.add(box(3.0, 0.12, 2.0, 0xa8784a, 0, 0.0, 1.1)); if (o.wreath) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 6, 14), mat(0x2e7a3a)); t.position.set(0, 2.2, 0.14); g.add(t); g.add(box(0.2, 0.12, 0.06, 0xd9342b, 0, 1.92, 0.24)); } if (!o.noSnow) { const r = rng(6); for (let i = 0; i < 45; i++) { const f = box(0.05, 0.05, 0.05, 0xffffff); f.castShadow = false; const s = [r(), r(), r()]; f.userData.idle = t => f.position.set((s[0] - 0.5) * 12, 6.5 - ((t * 0.8 + s[2] * 6.5) % 6.5), DDZ + 1.2 + s[1] * 3); W.scene.add(f); } } return g; }
// the part of you that is outside: legs and butt sticking out of the dog door
function butt9(W, o = {}) { const g = new THREE.Group(); g.position.set(0, 0.5, DDZ + 0.1); W.scene.add(g); const C = 0x2e6a5a; g.add(box(0.74, 0.62, 0.8, C, 0, 0.05, 0.42)); g.add(box(0.36, 0.5, 0.3, C, -0.185, 0.08, 0.82)); g.add(box(0.36, 0.5, 0.3, C, 0.185, 0.08, 0.82)); g.add(box(0.24, 0.24, 0.04, 0x1f4a3e, 0.19, 0.16, 0.985)); g.add(box(0.76, 0.1, 0.06, 0x3a2a1a, 0, 0.36, 0.3)); const L = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 0.2, -0.05, 0.75); l.add(box(0.27, 0.28, 0.85, C, 0, -0.18, 0.42)); l.add(box(0.28, 0.34, 0.16, 0xd94a2a, 0, -0.2, 0.9)); g.add(l); return l; }); g.userData = { L, kick: (t, a = 1) => L.forEach((l, i) => { l.rotation.x = -Math.max(0, sin(t * 9 + i * PI)) * 0.5 * a; l.rotation.y = (i ? 1 : -1) * (0.1 + 0.05 * sin(t * 5)); }) }; const mail = new THREE.Group(); for (let i = 0; i < 4; i++) { const e = box(0.3, 0.34, 0.015, [0xffffff, 0xfff0c8, 0xffffff, 0xd8ecff][i], 0.19 + (i - 1.5) * 0.02, 0.36 + i * 0.03, 1.0 + i * 0.02); e.rotation.z = (i - 1.5) * 0.12; mail.add(e); } mail.visible = !!o.mail; g.add(mail); g.userData.mail = mail; if (o.lights) bulbs9(g, 220, r => { const k = r(); if (k < 0.4) return [(r() - 0.5) * 0.74, -0.16 + r() * 0.5, 0.99]; if (k < 0.65) return [(r() - 0.5) * 0.74, 0.37, 0.15 + r() * 0.8]; if (k < 0.82) return [(r() < 0.5 ? -1 : 1) * 0.385, -0.2 + r() * 0.5, 0.1 + r() * 0.8]; return [(r() < 0.5 ? -0.2 : 0.2) + (r() - 0.5) * 0.28, -0.08, 0.9 + r() * 0.7]; }, 0.05); if (o.star) { const s = sprite(starTex('#ffe04d'), 0.6); s.position.set(0, 0.72, 0.6); g.add(s); s.userData.idle = t => s.material.rotation = sin(t * 2) * 0.2; } return g; }
// the part of you that is inside
function hallDD(W) { room(W.scene, 0xf0d8b0, 0xa8744a, 14, false); const g = new THREE.Group(); g.position.set(0, 0, -2.85); W.scene.add(g); g.add(box(1.5, 3.0, 0.06, 0xffffff, 0, 1.5, 0)); g.add(box(1.25, 2.8, 0.08, 0xb0413e, 0, 1.45, 0.02)); g.add(blob(0.08, 0xffd21f, -0.45, 1.75, 0.12, 1)); g.add(box(0.95, 0.98, 0.05, 0x333333, 0, 0.55, 0.06)); W.scene.add(box(0.9, 1.2, 0.5, 0x7a4f2a, 2.0, 0.6, -2.5)); W.scene.add(cyl(0.12, 0.18, 0.4, 0x3a8a9a, 10, 2.0, 1.4, -2.5)); W.scene.add(box(1.8, 0.03, 1.2, 0x3a6a8a, 0, 0.015, -1.3)); const bowl = cyl(0.26, 0.3, 0.14, 0xd9342b, 14, -1.3, 0.07, -1.4); W.scene.add(bowl); }
function frontDD(W) { const P = youDD(); const g = new THREE.Group(); g.position.set(0, 0, -2.75); W.scene.add(g); P.g.rotation.order = 'YXZ'; P.g.rotation.x = PI / 2; P.g.position.set(0, 0.62, -0.95); P.head.rotation.x = -PI / 2; P.head.position.y = 1.9; P.lLeg.visible = P.rLeg.visible = false; P.lArm.rotation.x = -PI / 2 + 0.2; P.rArm.rotation.x = -PI / 2 + 0.2; P.lArm.rotation.z = -0.25; P.rArm.rotation.z = 0.25; g.add(P.g); return P; }
const ddLab = lab9('#b0413e');
const WD = { sky: 0x2a3a66, hemi: 1.7, sun: 1.1, sunColor: 0xc8d4ff };
const buttCam = (z = 4.6, y = 1.9, ty = 0.35) => [[0.9, y, z], [0, ty, 0.1], 0.5];
const faceDD = (z = 1.7) => [[0.35, 1.5, z], [0, 0.55, -1.8], 0.4];
const dd = {
  lock: (mode) => S9({ w: WD, set: W => { porch9(W); if (mode === 'cold') ddLab(W, '9°'); const pf = [0, 1, 2].map(() => { const b = blob(0.08, 0xffffff); W.scene.add(b); return b; }); return { pf }; }, you: () => youDD(), at: [mode === 'cold' ? 0 : -0.4, 0.9, mode === 'cold' ? 0 : 0.2], pose: mode === 'cold' ? 'sad' : 'shock', upd: (t, d, c) => { const P = c.P; if (mode === 'cold') { P.g.position.x = sin(t * 45) * 0.025; P.lArm.rotation.set(-1.1, 0, 0.6); P.rArm.rotation.set(-1.1, 0, -0.6); } else { P.rArm.rotation.x = -2.0; P.rArm.rotation.z = 0.3; } const h = headPos(P); c.pf.forEach((b, i) => { const k = (t * 0.8 + i / 3) % 1; b.position.set(h.x + 0.1 + k * 0.5, h.y - 0.08 + k * 0.3, h.z + 0.4 + k * 0.3); b.scale.setScalar(0.5 + k * 1.2); }); }, cam: [[0.2, 2.5, 5.8], [0, 1.6, 0.2], 0.5] }),
  door: (mode) => S9({ w: WD, set: W => { porch9(W); const w = waffles9({ tag: mode === 'tag' || mode === 'lb', s: 0.8 }); w.position.set(mode === 'door' ? 0.8 : 0.1, 0.06, 0.4); w.rotation.y = mode === 'door' ? -0.4 : 0.1; W.scene.add(w); if (mode === 'lb') ddLab(W, '11 LBS'); if (mode === 'door') ddLab(W, 'DOG DOOR'); return { w }; }, cam: mode === 'door' ? [[0.5, 1.9, 4.9], [0.3, 0.6, -0.6], 0.4] : [[0.3, 1.6, 3.6], [0.05, 0.35, 0.4], 0.3] }),
  not: S9({ w: WD, set: W => { porch9(W); ddLab(W, '194 LBS'); const w = waffles9({ s: 0.62 }); w.position.set(0.85, 0.06, 0.7); w.rotation.y = -0.6; W.scene.add(w); }, you: () => youDD(), at: [-0.25, 0.6, 0.1], pose: 'smug', cam: 'body', r0: 5.2, r1: 4.6, dy: 0.35, ty: 0.35, dx: 0.15 }),
  climb: S9({ w: WD, set: W => { porch9(W, { stuck: true }); const w = waffles9({ s: 0.62 }); w.position.set(1.0, 0.06, 0.1); w.rotation.y = -0.9; W.scene.add(w); const b = butt9(W); return { b }; }, upd: (t, d, c) => { c.b.position.z = DDZ + lerp(0.9, 0.1, ease(clamp(t / d))); c.b.userData.kick(t * 1.4); }, cam: buttCam(5.0) }),
  stuck: S9({ w: WD, set: W => { porch9(W, { stuck: true }); const b = butt9(W); const w = worldWord(W, 'STUCK!', { fg: '#b0413e', size: 0.34 }); w.position.set(0, 1.7, 0.2); return { b, w }; }, upd: (t, d, c) => { c.b.userData.kick(t * 2, 1.4); c.b.position.x = sin(t * 30) * 0.02; pulse(c.w, t, 1, 0.8); }, cam: buttCam(4.4) }),
  inside: (n) => S9({ set: W => { hallDD(W); const P = frontDD(W); if (n) day9(W, n); return { P }; }, upd: (t, d, c) => { c.P.mouth.scale.set(1.6, 2, 1); c.P.brow(0.3); c.P.lArm.rotation.z = -0.4 + sin(t * 6) * 0.3; c.P.rArm.rotation.z = 0.4 - sin(t * 6) * 0.3; c.P.head.rotation.z = sin(t * 3) * 0.15; }, cam: faceDD(1.6) }),
  out1: S9({ w: WD, set: W => { porch9(W, { stuck: true }); day9(W, 1); return { b: butt9(W) }; }, upd: (t, d, c) => c.b.userData.kick(t, 0.6), cam: buttCam(4.2) }),
  face: (mode) => S9({ set: W => { hallDD(W); const P = frontDD(W); const w = waffles9({ s: 0.62 }); w.position.set(0.0, 1.16, -1.0); w.rotation.y = mode === 'sit' ? 0.5 : 0.2; W.scene.add(w); day9(W, 2); let z = null; if (mode === 'comfy') { z = worldWord(W, 'ZZZ', { fg: '#3a6ad9', size: 0.26 }); z.position.set(0.42, 2.12, -0.8); } return { P, w, z }; }, upd: (t, d, c) => { c.P.brow(0.4); c.P.mouth.scale.set(1.4, 0.7, 1); c.P.eyes.forEach(e => e.scale.y = 0.6); c.P.noBlink = true; c.w.position.y = 1.16 + Math.abs(sin(t * 3)) * 0.02; if (c.z) { pulse(c.z, t, 1, 1.3); c.w.userData.head.rotation.x = 0.3; c.w.userData.head.rotation.z = 0.2; } }, cam: [[0.35, 1.9, 2.6], [0, 1.05, -1.3], 0.35] }),
  mail: (mode) => S9({ w: {}, set: W => { porch9(W, { stuck: true, noSnow: true }); W.scene.add(sunSprite()); day9(W, 3); const b = butt9(W, { mail: true }); return { b }; }, ex: [[() => { const P = person({ shirt: 0x7ab0e0, pants: 0x3a4a6a, hair: 0x888888, skin: 0x8d5524, shoe: 0x111111, brow: 0x666666, cap: 0x3a4a6a }); P.torso.add(box(0.12, 0.95, 0.46, 0x6a4a2a, 0.1, 0.42, 0)); P.torso.add(box(0.4, 0.4, 0.16, 0x8a5a2a, 0.45, 0.1, 0.1)); return P; }, [1.05, 0.35, -0.9], 'smug']], upd: (t, d, c) => { c.b.userData.kick(t, 0.25); const P = c.ex[0].P; P.lArm.rotation.x = 0; P.rArm.rotation.x = -0.95 + sin(t * 5) * 0.12; P.head.rotation.x = 0.25; const k = clamp(t / (d * 0.6)); c.b.userData.mail.position.y = mode === 'in' ? (1 - k) * 0.5 : 0; }, cam: [[0.5, 2.6, 6.4], [0.45, 0.8, 0], 0.4] }),
  deco: (mode) => S9({ w: WD, set: W => { porch9(W, { stuck: true, wreath: true }); day9(W, 5); const b = butt9(W, { mail: true, lights: mode !== 'start' }); return { b }; }, ex: [[() => person9(3), [-1.1, 0.3, 0.8], 'happy'], [() => person9(5), [1.1, 0.3, -0.8], 'happy']], upd: (t, d, c) => { c.b.userData.kick(t, 0.2); c.ex.forEach((e, i) => { const A = i ? e.P.lArm : e.P.rArm; A.rotation.x = -1.2 + sin(t * 7 + i) * 0.25; }); }, cam: [[0.2, 2.7, 7.2], [0, 0.75, 0], 0.4] }),
  lit: S9({ w: WD, set: W => { porch9(W, { stuck: true, wreath: true }); day9(W, 5); const b = butt9(W, { mail: true, lights: true, star: true }); return { b }; }, upd: (t, d, c) => c.b.userData.kick(t, 0.2), cam: buttCam(4.4, 1.9, 0.4) }),
  photo: (mode) => S9({ w: WD, set: W => { porch9(W, { stuck: true, wreath: true }); day9(W, 7); const b = butt9(W, { mail: true, lights: true, star: true }); b.scale.setScalar(1.0); let cr = null; if (mode === 'drive') { W.scene.add(box(40, 0.04, 2.4, 0x4a4e56, 0, 0.03, 3.0)); cr = openCar(0xff6f91); cr.rotation.y = PI / 2; W.scene.add(cr); const A = carP(cr, person9(1), -0.4), B = carP(cr, person9(4), 0.4); cr.userData.ps = [A, B]; } const ps = mode === 'pics' ? [[-1.25, 2.1], [-0.1, 2.7], [1.15, 2.2]].map(([x, z], i) => { const P = person9(i + 1); P.g.position.set(x, -0.25, z); P.g.rotation.y = PI + (x > 0 ? 0.3 : x < -0.5 ? -0.3 : 0); W.scene.add(P.g); const cam2 = new THREE.Group(); cam2.add(box(0.3, 0.2, 0.12, 0x222222)); holdIn(P, cam2, 'rArm', -0.15, 0.05); return P; }) : []; return { b, cr, ps }; }, upd: (t, d, c) => { c.b.userData.kick(t, 0.2); if (c.cr) { c.cr.position.set(lerp(-2.4, 1.2, t / d), 0, 2.6); c.cr.userData.ps.forEach(P => { P.mouth.scale.set(1.8, 2.4, 1); P.rArm.rotation.z = 2.4; P.head.rotation.y = PI / 2 * 0.0; }); } c.ps.forEach((P, i) => { P.rArm.rotation.x = -1.9; P.lArm.rotation.x = -1.7; }); if (c.ps.length && (t % 0.5) < 0.07) return { flash: 0.45 }; }, cam: mode === 'drive' ? [[0.2, 4.9, 9.4], [0, 1.1, 0.8], 0.5] : [[0.2, 3.6, 8.0], [0, 1.0, 0.3], 0.5] }),
  win: (mode) => S9({ w: WD, set: W => { porch9(W, { stuck: true, wreath: true }); if (mode !== 'cash') day9(W, 10); else ddLab(W, '$80 PRIZE'); const b = butt9(W, { mail: true, lights: true, star: mode !== 'first' }); if (mode === 'first' || mode === 'cash') { const r = rosette('1ST', 0x2f7de1, 0.42); r.position.set(-0.2, 0.18, 1.06); b.add(r); } const cf = confetti(W, 60, 3, 5); return { b, cf }; }, ex: mode === 'win' ? [[() => { const P = person({ shirt: 0x2e7a4a, pants: 0x1a1a1e, hair: 0xdddddd, skin: 0xf1c27d, shoe: 0x111111, brow: 0xcccccc, bun: true, dress: true }); const t = trophy8(); t.scale.setScalar(1.1); holdIn(P, t, 'rArm', -0.1, 0.15).rotation.x = 1.3; return P; }, [1.05, 0.5, -0.5], 'happy']] : [], props: (W, c) => { if (mode === 'cash') { const ms = []; for (let i = 0; i < 4; i++) { const m = money(1.5); m.position.set(0.6 + i * 0.1, 0.15 + i * 0.06, 0.9); W.scene.add(m); } } }, upd: (t, d, c) => { c.b.userData.kick(t, 0.5); c.cf(t); if (c.ex[0]) { c.ex[0].P.rArm.rotation.x = -0.85; c.ex[0].P.rArm.rotation.z = -0.3; } }, cam: mode === 'first' ? buttCam(4.3, 1.9, 0.35) : [[0.5, 2.6, 6.2], [0.35, 0.75, 0], 0.4] }),
  steak: S9({ set: W => { hallDD(W); const P = frontDD(W); const w = waffles9({ s: 1.0 }); w.position.set(0.75, 0, -0.2); w.rotation.y = -0.35; W.scene.add(w); const s = new THREE.Group(); const m = blob(0.34, 0xb84a3a, 0, 0.08, 0, 1); m.scale.set(1.2, 0.25, 0.9); s.add(m); const f = blob(0.14, 0xffe8d8, 0.1, 0.12, 0, 1); f.scale.set(1, 0.3, 1); s.add(f); s.add(cyl(0.5, 0.45, 0.04, 0xffffff, 16, 0, 0.0, 0)); s.position.set(0.3, 0.04, 0.5); W.scene.add(s); ddLab(W, 'STEAK: $80'); return { P, w }; }, upd: (t, d, c) => { c.P.brow(0.4); c.P.mouth.scale.set(1.6, 2.4, 1); c.P.lArm.rotation.z = -0.3 + sin(t * 8) * 0.2; c.w.userData.head.rotation.x = 0.35 + sin(t * 12) * 0.2; }, cam: [[0.3, 2.2, 4.6], [0.25, 0.5, -0.9], 0.4] }),
  check: (mode) => S9({ w: {}, set: W => { porch9(W, { stuck: true, noSnow: true, wreath: true }); W.scene.add(sunSprite()); day9(W, 12); const b = butt9(W, { mail: mode !== 'keys', lights: true }); return { b }; }, ex: [[() => harold9b(), [1.05, 0.4, -0.9], mode === 'keys' ? 'shock' : 'smug']], upd: (t, d, c) => { c.b.userData.kick(t, 0.3); const P = c.ex[0].P; P.rArm.rotation.set(-0.95 + sin(t * 6) * 0.15, 0, 0); P.head.rotation.x = 0.25; }, cam: [[0.5, 2.6, 6.4], [0.45, 0.8, 0], 0.4] }),
  keys: S9({ w: {}, set: W => { porch9(W, { stuck: true, noSnow: true, wreath: true }); const b = butt9(W, { lights: true }); const k = keys(); k.scale.setScalar(3.2); k.position.set(0.1, 2.05, 1.2); W.scene.add(k); const rs = rays(W, 0.1, 1.75, 0.6); ddLab(W, 'YOUR KEYS'); return { b, k, rs }; }, upd: (t, d, c) => { c.b.userData.kick(t, 0.3); c.k.rotation.y = sin(t * 2.5) * 0.6; if (typeof c.rs === 'function') c.rs(t); }, cam: [[0.3, 1.9, 4.9], [0.05, 1.35, 0.4], 0.4] }),
  final: S9({ set: W => { hallDD(W); const P = frontDD(W); const w = waffles9({ s: 0.62 }); w.position.set(0.68, 0, -1.5); w.rotation.y = -0.3; W.scene.add(w); return { P }; }, upd: (t, d, c) => { c.P.brow(0.35); c.P.mouth.scale.set(1.2, 0.6, 1); }, cam: (t, d, c, W) => look(W.camera, [0.3, 1.5, lerp(1.9, 0.7, ease(t / d))], [0.02, 0.6, -1.9]) }),
};
function harold9b() { return person({ shirt: 0x8a4a9a, pants: 0x3a3a3a, hair: 0x111111, skin: 0xc68642, shoe: 0xffffff, brow: 0x111111, longHair: true }); }
videos.dogdoor = [
  { at: 0, build: dd.lock('') }, { at: 1, build: dd.lock('cold') }, { at: 2, build: dd.door('tag') }, { at: 3, build: dd.door('door') }, { at: 4, build: dd.door('lb') }, { at: 5, build: dd.not }, { at: 6, build: push8(W => { porch9(W, { noSnow: true }); W.scene.background = new THREE.Color(0x2a3a66); }, () => youDD(), [0, 1.0, 0.2]) },
  { at: 9, build: dd.climb }, { at: 11, build: dd.stuck }, { at: 12, build: dd.inside(1) }, { at: 14, build: dd.out1 }, { at: 15, build: dd.face('sit') }, { at: 18, build: dd.face('comfy') }, { at: 20, build: dd.mail('in') }, { at: 22, build: dd.mail('') },
  { at: 23, build: dd.deco('start') }, { at: 25, build: dd.deco('on') }, { at: 26, build: dd.lit }, { at: 27, build: dd.photo('drive') }, { at: 29, build: dd.photo('pics') }, { at: 30, build: dd.win('win') }, { at: 33, build: dd.win('first') }, { at: 34, build: dd.win('cash') }, { at: 35, build: dd.steak },
  { at: 36, build: dd.check('') }, { at: 39, build: dd.keys }, { at: 41, build: dd.final },
];

/* =========================== NAMED TABLE (batch 9, normal people vs you) =========================== */
function youTB(o = {}) { const P = person({ shirt: 0x8a5a2a, pants: 0x3a3a4a, hair: 0x2b1a10, skin: 0xc68642, shoe: 0xffffff, brow: 0x111111 }); P.head.add(box(0.2, 0.06, 0.04, 0x2b1a10, 0, 0.06, 0.3)); P.head.add(box(0.5, 0.06, 0.64, 0x2b1a10, 0, 0.72, 0)); P.torso.add(box(0.3, 0.07, 0.02, 0xf2e0c0, 0, 0.72, 0.213)); if (o.tag !== false && o.tag) tag9(P.torso, o.tag, 0, 0.5, 0.222, 0.44, 0.26); return P; }
const tN = W => normalTag(W), tY = W => youTag(W);
function barista9() { const P = person({ shirt: 0x2a2a2e, pants: 0x3a4a6a, hair: 0x8a2a8a, skin: 0xf0c8a0, shoe: 0x111111, brow: 0x5a1a5a, longHair: true }); P.torso.add(box(0.6, 0.75, 0.03, 0x2e7a5a, 0, 0.35, 0.22)); P.head.add(box(0.04, 0.04, 0.04, 0xffd21f, 0.07, 0.24, 0.32)); return P; }
function cup9(name, s = 1, steam = false) { const g = new THREE.Group(); g.add(cyl(0.19, 0.14, 0.46, 0xfdfdfd, 16, 0, 0.23, 0)); g.add(cyl(0.185, 0.165, 0.2, 0xb8804a, 16, 0, 0.22, 0)); g.add(cyl(0.2, 0.2, 0.06, 0x3a2a22, 16, 0, 0.49, 0)); if (name) { const p = plane(0.3, 0.13, fitTex9(name, 460, 200, '#ffffff', '#111'), 0, 0.24, 0.186, false); g.add(p); } if (steam) { const ss = [0, 1, 2].map(i => { const b = blob(0.05, 0xffffff); g.add(b); return b; }); g.userData.idle = t => ss.forEach((b, i) => { const k = (t * 0.5 + i / 3) % 1; b.position.set(sin(t * 2 + i * 2) * 0.05, 0.55 + k * 0.45, 0); b.scale.setScalar(1 - k * 0.6); }); } g.scale.setScalar(s); return g; }
function cafe9(W) { room(W.scene, 0xd8e8d8, 0x8a6a4a, 14, false); W.scene.add(box(5, 1.15, 0.9, 0x6a4a32, 0, 0.57, -0.4)); W.scene.add(box(5.1, 0.08, 1.0, 0xe8dcc6, 0, 1.18, -0.4)); const m = sign9('COFFEE  $6\nBIG COFFEE  $9\nSAD COFFEE  $4', 2.2, 1.2, '#22302a', '#ffffff'); m.position.set(-0.3, 3.9, -2.8); W.scene.add(m); const e = new THREE.Group(); e.position.set(1.5, 1.22, -0.5); W.scene.add(e); e.add(box(0.9, 0.7, 0.5, 0xc0c4ca, 0, 0.35, 0)); e.add(box(0.9, 0.12, 0.52, 0xb0413e, 0, 0.72, 0)); e.add(cyl(0.05, 0.05, 0.2, 0x333333, 8, -0.2, 0.3, 0.3)); W.scene.add(box(4, 0.06, 0.4, 0x8a6a4a, 0, 2.6, -2.7)); for (let i = 0; i < 9; i++) W.scene.add(cyl(0.11, 0.08, 0.22, [0xffffff, 0xff9ab8, 0x9fd8ff][i % 3], 12, -1.6 + i * 0.4, 2.75, -2.7)); }
function tableObj9(c = 0x9a6a3a, s = 1) { const g = new THREE.Group(); g.add(box(1.6, 0.1, 1.0, c, 0, 0.95, 0)); for (const x of [-0.7, 0.7]) for (const z of [-0.4, 0.4]) g.add(box(0.1, 0.92, 0.1, c, x, 0.46, z)); g.scale.setScalar(s); return g; }
function chair9(c = 0xb0413e, face = true) { const g = new THREE.Group(); g.add(box(0.6, 0.1, 0.6, c, 0, 0.6, 0)); for (const x of [-0.24, 0.24]) for (const z of [-0.24, 0.24]) g.add(box(0.08, 0.6, 0.08, c, x, 0.3, z)); g.add(box(0.6, 0.8, 0.1, c, 0, 1.05, -0.26)); if (face) { googly(g, -0.13, 1.2, -0.2, 0.08); googly(g, 0.13, 1.2, -0.2, 0.08); for (const s of [-1, 1]) { const b = box(0.18, 0.05, 0.04, 0x1a1a1a, s * 0.13, 1.35, -0.17); b.rotation.z = -s * -0.4; g.add(b); } g.add(box(0.2, 0.04, 0.03, 0x1a1a1a, 0, 0.98, -0.2)); } return g; }
// you on all fours, being a table. face toward +z (camera) when ry = 0
function tableYou9(W, o = {}) { const P = youTB({ tag: null }); P.g.rotation.order = 'YXZ'; P.g.rotation.x = PI / 2; P.g.rotation.y = o.ry ?? 0.5; const g = new THREE.Group(); g.position.set(o.x ?? 0, 0, o.z ?? 0.3); W.scene.add(g); P.g.position.set(0, 0.95, 0); const off = new THREE.Group(); off.add(P.g); g.add(off); P.g.position.x = -sin(P.g.rotation.y) * 1.3; P.g.position.z = -Math.cos(P.g.rotation.y) * 1.3; for (const L of [P.lLeg, P.rLeg, P.lArm, P.rArm]) { L.rotation.x = -PI / 2; } P.head.rotation.x = -PI / 2 + 0.15; P.head.position.y = 1.88; P.par = g; return P; }
function onBack9(P, obj, along = 0.45) { const g = P.par; const ry = P.g.rotation.y; obj.position.set(P.g.position.x + sin(ry) * (0.95 + along), 1.17, P.g.position.z + Math.cos(ry) * (0.95 + along)); g.add(obj); return obj; }
function office9(W) { room(W.scene, 0xc8d4e0, 0x7a828c, 14, false); for (const [x, z] of [[-2.6, -2.0], [2.6, -2.0]]) { W.scene.add(box(1.8, 0.08, 0.9, 0xb89a6a, x, 1.0, z)); W.scene.add(box(0.1, 1.0, 0.8, 0x888888, x - 0.8, 0.5, z)); W.scene.add(box(0.1, 1.0, 0.8, 0x888888, x + 0.8, 0.5, z)); W.scene.add(box(0.8, 0.5, 0.06, 0x222222, x, 1.4, z)); } W.scene.add(sign9('SYNERGY', 1.6, 0.5, '#3b6fd6', '#ffffff').translateY(3.9).translateZ(-2.85)); W.scene.add(cyl(0.2, 0.18, 1.2, 0xdfe9f0, 12, 0.2, 0.6, -2.4)); W.scene.add(cyl(0.22, 0.2, 0.5, 0x9fd8ff, 12, 0.2, 1.45, -2.4)); }
function greg9() { const P = person({ shirt: 0x9ac0e0, pants: 0x6a6a5a, hair: 0xb8804a, skin: 0xf6dcc0, shoe: 0x5a3a22, brow: 0x8a5a2a }); P.torso.add(box(0.1, 0.5, 0.02, 0x2e7a4a, 0, 0.52, 0.215)); tag9(P.torso, 'GREG', -0.2, 0.3, 0.225, 0.26, 0.16); return P; }
function storeTB(W) { room(W.scene, 0xf2e8d0, 0xc8a878, 16, false); W.scene.add(sign9('SOFA SO GOOD', 3.0, 0.6, '#d9342b', '#ffffff').translateY(4.0).translateZ(-2.85)); const c = couch(0x5a7ab0); c.position.set(-2.4, 0, -2.0); W.scene.add(c); const t = tableObj9(0xc8935a); t.position.set(2.4, 0, -1.9); W.scene.add(t); const l = judith9(false); l.position.set(2.4, 1.0, -1.9); W.scene.add(l); }
function diningTB(W) { room(W.scene, 0xf0c8a0, 0x8a5a3a, 14, false); W.scene.add(box(1.6, 1.1, 0.06, 0xffffff, 0, 3.6, -2.88)); const w = box(1.4, 0.9, 0.05, 0x9fd8ff, 0, 3.6, -2.85); w.material = basic9(0x9fd8ff); W.scene.add(w); W.scene.add(box(1.0, 1.9, 0.5, 0x6a4a2a, -2.8, 0.95, -2.5)); }
function spag9() { const g = new THREE.Group(); g.add(cyl(0.24, 0.2, 0.04, 0xffffff, 16)); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.1 + (i % 2) * 0.03, 0.025, 5, 12), mat(0xffe08a)); t.rotation.x = PI / 2 + (i - 2) * 0.12; t.position.y = 0.05 + i * 0.02; g.add(t); } g.add(blob(0.09, 0xd9342b, 0, 0.17, 0, 1)); return g; }
const fam = [0, 1, 2, 3];
const tbLab = lab9('#8a5a2a');
const tb = {
  order: (who) => S9({ set: W => { cafe9(W); if (who === 'you') { tY(W); } else tN(W); }, ex: [[barista9, [0.55, -1.2, -0.2], 'talk']], you: who === 'you' ? () => youTB() : normalGuy, at: [-0.55, 0.9, 0.6], pose: who === 'you' ? 'shock' : 'talk', cam: [[0.5, 2.6, 6.2], [-0.05, 1.55, 0], 0.5] }),
  ask: S9({ set: W => cafe9(W), you: barista9, at: [0, -1.2, 0], props: (W, c) => { const k = cup9('', 1.0); holdIn(c.P, k, 'lArm', -0.3, 0.1); const p = box(0.04, 0.3, 0.04, 0x111111); holdIn(c.P, p, 'rArm', -0.1, 0.1); }, word: 'NAME?', wfg: '#2e7a5a', wordAt: c => { const h = headPos(c.P); return [h.x + 0.1, h.y + 0.7, h.z + 0.3]; }, pose: 'talk', upd: (t, d, c) => { c.P.lArm.rotation.x = -1.4; c.P.rArm.rotation.x = -1.3; c.P.lArm.rotation.z = 0.2; }, cam: [[0.3, 2.5, 3.6], [0, 1.9, -1.0], 0.4] }),
  say: S9({ set: W => { cafe9(W); tN(W); }, ex: [[barista9, [0.6, -1.2, -0.2], 'happy']], you: normalGuy, at: [-0.5, 0.9, 0.4], pose: 'talk', word: 'MIKE.', wfg: '#6b6b6b', wsize: 0.26, wordAt: c => { const h = headPos(c.P); return [h.x + 0.1, h.y + 0.6, h.z]; }, cam: [[0.5, 2.6, 6.0], [-0.05, 1.6, 0], 0.5] }),
  panic: (mode) => S9({ set: W => { cafe9(W); const T = tableObj9(); T.scale.setScalar(0.8); T.position.set(1.35, 0, 1.0); T.visible = mode !== 'p'; W.scene.add(T); if (mode === 'p') tY(W); if (mode === 'table') { const r = rays(W, 1.0, 0.8, 0.0, 10, 3); r.visible = false; } return { T }; }, you: () => youTB(), at: [-0.3, 0.9, mode === 'p' ? 0.1 : 0.3], props: (W, c) => { const ds = [0, 1, 2, 3].map(() => { const x = box(0.05, 0.1, 0.03, 0x7ac8ff); x.material = basic9(0x7ac8ff); W.scene.add(x); return x; }); return { ds }; }, word: mode === 'table' ? '"TABLE."' : null, wfg: '#8a5a2a', wsize: 0.34, wordAt: c => { const h = headPos(c.P); return [h.x + 0.15, h.y + 0.7, h.z]; }, pose: 'gasp', upd: (t, d, c) => { if (mode === 'look') { c.P.head.rotation.y = sin(t * 6) * 0.9; c.P.mouth.scale.set(1, 0.6, 1); } if (mode === 'p') { c.P.g.position.x = -0.3 + sin(t * 45) * 0.02; } const h = headPos(c.P); c.ds.forEach((x, i) => { const k = (t * 1.4 + i / 4) % 1; x.position.set(h.x + (i % 2 ? 0.36 : -0.36) + (i % 2 ? k : -k) * 0.25, h.y + 0.2 - k * 0.6, h.z + 0.2); }); }, cam: mode === 'p' ? 'body' : [[0.4, 2.6, 5.8], [0.15, 1.6, 0.4], 0.4], r0: 4.0, r1: 3.3, dy: 0.25, ty: 0.35 }),
  legal: (mode) => S9({ set: W => { room(W.scene, 0xd0d4c8, 0x8a8278, 14, false); W.scene.add(box(5, 1.15, 0.8, 0x6a5a4a, 0, 0.57, -0.9)); W.scene.add(sign9('NAME CHANGES', 2.6, 0.5, '#1e3a8a', '#ffffff').translateY(3.9).translateZ(-2.85)); if (mode === 'law') tbLab(W, 'LEGALLY'); }, ex: [[() => person({ shirt: 0x7a8a6a, pants: 0x444444, hair: 0xaaaaaa, skin: 0xf1c27d, shoe: 0x111111 }), [0.8, -1.7, -0.3], 'sad']], you: () => youTB({ tag: mode === 'law' ? 'TABLE' : null }), at: [-0.35, 0.6, 0.15], props: (W, c) => { const p = paper9('NEW NAME:\nTABLE', 0.7, 0.55, '#8a5a2a'); holdIn(c.P, p, 'rArm', -0.2, 0.25); p.rotation.x = 1.35; }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.35; c.P.rArm.rotation.z = mode === 'law' ? 0.35 : -0.1; }, cam: [[0.3, 2.6, 5.4], [0.05, 1.55, 0], 0.5] }),
  latte: S9({ set: W => { cafe9(W); tN(W); }, you: normalGuy, at: [0, 0.8, 0], props: (W, c) => { const k = cup9('MIKE', 0.95, true); holdIn(c.P, k, 'rArm', -0.25, 0.1); k.rotation.x = 0.95; }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.95; c.P.rArm.rotation.z = -0.25; }, cam: 'body' }),
  court: (mode) => S9({ set: W => { const J = courtSet(W); if (mode === 'cost') tbLab(W, '$206'); else tY(W); return { J }; }, you: () => youTB({ tag: 'TABLE' }), at: [0, 1.2, 0.2], pose: mode === 'cost' ? 'sad' : 'gasp', props: (W, c) => { if (mode === 'cost') { const m = new THREE.Group(); for (let i = 0; i < 3; i++) { const k = money(1.1); k.position.set(0, i * 0.04, 0); m.add(k); } holdIn(c.P, m, 'rArm', -0.15, 0.1); } }, upd: (t, d, c) => { c.J.rArm.rotation.x = -1.2 - Math.max(0, sin(t * 7)) * 0.7; c.J.mouth.scale.set(1.4, 1 + Math.abs(sin(t * 9)) * 2, 1); if (mode === 'cost') c.P.rArm.rotation.x = -1.2; }, cam: [[0.3, 2.8, 6.8], [0, 1.65, 0], 0.5] }),
  work: (who) => S9({ set: W => { office9(W); (who === 'you' ? tY : tN)(W); if (who !== 'you') { W.scene.add(box(1.8, 0.08, 0.9, 0xb89a6a, 0, 1.0, 1.0)); W.scene.add(box(0.7, 0.45, 0.05, 0x222222, 0.45, 1.3, 1.1)); } }, you: who === 'you' ? () => youTB({ tag: 'TABLE' }) : normalGuy, at: [who === 'you' ? 0 : -0.2, who === 'you' ? 0.6 : 0.2, 0.1], pose: who === 'you' ? 'happy wave' : 'flat', upd: (t, d, c) => { if (who !== 'you') { c.P.lArm.rotation.x = -0.9 + sin(t * 18) * 0.06; c.P.rArm.rotation.x = -0.9 - sin(t * 18) * 0.06; } }, cam: 'body' }),
  on: (mode) => S9({ set: W => { office9(W); const P2 = tableYou9(W, { ry: 0.55, z: 0.4 }); const L = judith9(false); L.scale.setScalar(0.85); onBack9(P2, L, 0.15); let s = null; if (mode === 'soup') { s = soupBowl(); s.scale.setScalar(1.3); onBack9(P2, s, 0.62); tbLab(W, "GREG'S SOUP"); } return { P2, L, s }; }, ex: [[greg9, [1.05, -0.6, -0.5], 'smug']], upd: (t, d, c) => { const k = ease(clamp(t / (d * 0.5))); const it = mode === 'lamp' ? c.L : c.s; it.position.y = 1.17 + (1 - k) * 0.9; c.P2.mouth.scale.set(1.4, mode === 'soup' ? 0.7 : 2.0, 1); c.P2.brow(mode === 'soup' ? 0.35 : -0.3); c.ex[0].P.lArm.rotation.x = -1.2; }, cam: [[0.7, 3.0, 6.2], [0.15, 0.75, 0.2], 0.5] }),
  homeN: S9({ set: W => { lawn(W); tN(W); }, you: normalGuy, at: [0, 1.0, 0], pose: 'walk', upd: (t, d, c) => { c.P.g.position.z = lerp(1.8, 0.4, t / d); c.P.g.rotation.y = PI * 0.85; c.P.head.rotation.y = 0.6; }, cam: [[0.5, 2.6, 7.0], [0, 1.5, 0], 0.3] }),
  store: (mode) => S9({ set: W => { storeTB(W); const P2 = tableYou9(W, { ry: 0.5, z: 0.4, x: -0.1 }); const t = priceSprite(mode === 'sale' ? 'SALE' : '$89', 0.34); if (mode !== 'go') { t.position.set(0.75, 2.1, 0.6); W.scene.add(t); } if (mode === 'go') tY(W); if (mode === '89') tbLab(W, 'WAS $90'); return { P2, t }; }, upd: (t, d, c) => { c.P2.mouth.scale.set(1.2, 0.6, 1); c.P2.brow(0.35); c.P2.head.rotation.y = sin(t * 2) * 0.2; c.t.material.rotation = sin(t * 3) * 0.12; }, cam: [[0.5, 2.4, 5.4], [0.05, 0.85, 0.3], 0.5] }),
  buy: S9({ set: W => { storeTB(W); const P2 = tableYou9(W, { ry: 0.3, z: 1.0, x: 0 }); return { P2 }; }, ex: [[() => person9(0), [-1.05, -0.7, 0.2], 'happy'], [() => person9(1), [-0.35, -1.0, 0], 'happy'], [() => { const P = person9(6); P.g.scale.setScalar(0.65); return P; }, [0.4, -0.8, 0], 'happy armsup'], [() => { const P = person9(5); P.g.scale.setScalar(0.6); return P; }, [1.0, -0.6, -0.3], 'happy']], upd: (t, d, c) => { c.P2.brow(0.3); }, cam: [[0.2, 2.9, 7.4], [0, 0.75, 0.2], 0.5] }),
  chairs: (mode) => S9({ set: W => { diningTB(W); const P2 = tableYou9(W, { ry: 0.0, z: 0.9 }); const cs = [[-1.05, 0.5, 1.0], [1.05, 0.5, -1.0], [-0.75, -1.5, 0.45], [0.75, -1.5, -0.45]].map(([x, z, r], i) => { const c = chair9([0xb0413e, 0x3b6fd6, 0x2e7a4a, 0xd9a02a][i]); c.position.set(x, 0, z); c.rotation.y = r; W.scene.add(c); return c; }); if (mode === 'four') tbLab(W, '4 CHAIRS'); const w = mode === 'hate' ? worldWord(W, 'HMPH.', { fg: '#b0413e', size: 0.4 }) : null; if (w) w.position.set(0.7, 2.1, -1.2); return { P2, cs, w }; }, upd: (t, d, c) => { c.P2.brow(0.3); if (mode === 'hate') { c.cs.forEach((k, i) => k.rotation.z = sin(t * 8 + i) * 0.04); pulse(c.w, t, 1, 0.9); c.P2.head.rotation.y = sin(t * 3) * 0.5; } }, cam: [[0.3, 3.0, 6.8], [0, 0.4, 0.2], 0.5] }),
  spag: (mode) => S9({ set: W => { diningTB(W); const P2 = tableYou9(W, { ry: 0.72, z: 1.0, x: 0.12 }); [-0.55, 0.0, 0.5].forEach(a => { const s = spag9(); s.scale.setScalar(1.15); onBack9(P2, s, a); }); if (mode === 'tue') tbLab(W, 'EVERY TUESDAY'); return { P2 }; }, ex: [[() => person9(0), [-1.12, -0.7, 0.4], ''], [() => person9(1), [1.1, -0.9, -0.5], ''], [() => { const P = person9(6); P.g.scale.setScalar(0.75); return P; }, [-0.45, -0.75, 0.2], ''], [() => { const P = person9(5); P.g.scale.setScalar(0.75); return P; }, [0.35, -0.75, -0.1], '']], upd: (t, d, c) => { c.ex.forEach((e, i) => { e.P.rArm.rotation.x = -1.3 + sin(t * 7 + i) * 0.5; e.P.mouth.scale.set(1.5, 1 + Math.abs(sin(t * 9 + i)) * 2, 1); }); c.P2.brow(0.35); c.P2.mouth.scale.set(1.2, 0.6, 1); }, cam: [[0.1, 3.2, 7.0], [0, 0.65, 0.2], 0.5] }),
  cup: (mode) => S9({ set: W => { cafe9(W); const k = cup9(mode === 'gable' ? 'GABLE' : '', mode === 'gable' ? 2.2 : 1.3, false); k.position.set(0, 1.22, 0); if (mode === 'wait') k.rotation.y = 0.6; W.scene.add(k); if (mode === 'wait') { tbLab(W, '3 MONTHS LATER'); const wb = new THREE.Group(); for (let i = 0; i < 8; i++) { const l = box(0.01, 0.6, 0.01, 0xffffff); l.rotation.z = i * PI / 8; wb.add(l); } wb.position.set(0.28, 1.75, 0.1); W.scene.add(wb); } return { k }; }, ex: mode === 'wait' ? [[barista9, [-0.75, -1.3, 0.4], 'sad']] : [], upd: (t, d, c) => { if (mode === 'gable') c.k.rotation.y = lerp(-0.7, 0.05, ease(clamp(t / 0.5))); }, cam: mode === 'gable' ? [[0.1, 2.3, 3.6], [0, 1.6, 0], 0.4] : [[0.4, 2.3, 4.4], [-0.15, 1.6, -0.3], 0.4] }),
  final: S9({ set: W => { diningTB(W); const P2 = tableYou9(W, { ry: 0.0, z: 1.0 }); const s = spag9(); onBack9(P2, s, 0.35); return { P2 }; }, upd: (t, d, c) => { c.P2.brow(0.35); c.P2.mouth.scale.set(1.2, 0.6, 1); }, cam: (t, d, c, W) => { const h = headPos(c.P2); look(W.camera, [0.4, 1.9, lerp(5.2, 3.7, ease(t / d))], [0, 0.75, 1.5]); } }),
};
videos.table = [
  { at: 0, build: tb.order('n') }, { at: 2, build: tb.ask }, { at: 4, build: tb.say }, { at: 6, build: tb.panic('p') }, { at: 7, build: tb.panic('look') }, { at: 8, build: tb.panic('table') }, { at: 9, build: push8(W => cafe9(W), () => youTB(), [0, 1.2, 0.2]) },
  { at: 12, build: tb.legal('') }, { at: 14, build: tb.legal('law') }, { at: 15, build: tb.latte }, { at: 17, build: tb.court('') }, { at: 18, build: tb.court('cost') }, { at: 20, build: tb.work('n') }, { at: 22, build: tb.work('you') }, { at: 23, build: tb.on('lamp') }, { at: 25, build: tb.on('soup') },
  { at: 27, build: tb.homeN }, { at: 29, build: tb.store('go') }, { at: 31, build: tb.store('sale') }, { at: 32, build: tb.store('89') }, { at: 33, build: tb.buy }, { at: 34, build: tb.chairs('four') }, { at: 35, build: tb.chairs('hate') }, { at: 37, build: tb.spag('') }, { at: 39, build: tb.spag('tue') },
  { at: 40, build: tb.cup('wait') }, { at: 42, build: tb.cup('gable') }, { at: 44, build: tb.final },
];

/* =========================== WET PAINT BENCH / EUGENE (batch 9, normal people vs you) =========================== */
const GRN9 = 0x2e9a4a;
function youWP(lv = 0) { // 0 clean, 1 left hand, 2 both hands, 3 pants + back, 4 all green
  const all = lv >= 4; const P = person(all ? { shirt: GRN9, pants: GRN9, hair: GRN9, skin: 0x3fb05c, shoe: GRN9, brow: 0x1a5a2a } : { shirt: 0xe8608a, pants: lv >= 3 ? GRN9 : 0xd8c8a0, hair: 0xd9b84a, skin: 0xf1c27d, shoe: 0x7a4f2a, brow: 0xa8882a }); P.head.add(box(0.1, 0.26, 0.5, all ? GRN9 : 0xd9b84a, -0.3, 0.46, -0.02)); P.head.add(box(0.1, 0.26, 0.5, all ? GRN9 : 0xd9b84a, 0.3, 0.46, -0.02)); P.head.add(box(0.2, 0.12, 0.62, all ? GRN9 : 0xd9b84a, 0.1, 0.74, 0)); if (!all) for (const y of [0.25, 0.5]) P.torso.add(box(0.735, 0.07, 0.435, 0xffffff, 0, y, 0)); const g = mat(GRN9); if (lv >= 1) P.rArm.userData.end.material = g; if (lv >= 2) P.lArm.userData.end.material = g; if (lv >= 3 && !all) P.torso.add(box(0.7, 0.8, 0.04, GRN9, 0, 0.42, -0.22)); return P; }
function bench9(W, o = {}) { const g = new THREE.Group(); const C = o.c ?? GRN9; for (let i = 0; i < 4; i++) g.add(box(2.6, 0.08, 0.16, C, 0, 0.62, -0.28 + i * 0.19)); for (let i = 0; i < 3; i++) g.add(box(2.6, 0.18, 0.07, C, 0, 0.9 + i * 0.24, -0.42)); for (const x of [-1.1, 1.1]) { g.add(box(0.1, 0.62, 0.1, 0x333333, x, 0.31, 0.22)); g.add(box(0.1, 1.5, 0.1, 0x333333, x, 0.75, -0.46)); } g.position.set(o.x ?? 0, 0, o.z ?? 0); g.rotation.y = o.ry ?? 0; W.scene.add(g); return g; }
function wetSign9(W, x = 0.9, z = 0.75, s = 1) { const g = new THREE.Group(); g.add(box(0.05, 1.35, 0.05, 0xc49a62, 0, 0.67, 0)); const p = sign9('WET\nPAINT', 0.62, 0.46, '#ffffff', '#d9342b'); p.position.set(0, 1.45, 0.04); g.add(p); g.position.set(x, 0, z); g.scale.setScalar(s); W.scene.add(g); return g; }
function parkWP(W, o = {}) { outside(W.scene, 0x7ac86a, false); W.scene.add(sunSprite()); W.scene.add(box(60, 0.04, 2.6, 0xd8c8a0, 0, 0.01, 1.2)); for (const [x, z, k] of [[-4.2, -4, 1.7], [4.4, -4.6, 1.8], [0.8, -8, 1.8], [-8, -8, 2]]) W.scene.add(tree(x, z, k)); W.scene.add(flowers()); if (o.spring) for (let i = 0; i < 22; i++) W.scene.add(box(0.1, 0.02, 0.1, 0xff9ab8, sin(i * 5) * 4, 0.05, Math.cos(i * 3) * 2 + 0.5)); const l = new THREE.Group(); l.add(cyl(0.06, 0.08, 3, 0x333333, 8, 0, 1.5, 0)); const b = blob(0.2, 0xfff6c8, 0, 3.1, 0, 1); b.material = basic9(0xfff6c8); l.add(b); l.position.set(-2.2, 0, -0.8); W.scene.add(l); }
function drip9(W, P, n = 8, col = GRN9) { const ds = []; for (let i = 0; i < n; i++) { const b = blob(0.035, col); W.scene.add(b); ds.push(b); } return (t, x, y, z) => ds.forEach((b, i) => { const k = (t * 1.3 + i / n) % 1; b.position.set(x + sin(i * 5) * 0.08, y - k * k * 1.2, z + Math.cos(i * 3) * 0.06); }); }
// you as the bench: sitting on it, all green
function sitBench(P, x = 0) { P.sit(); P.g.position.set(x, -0.24, -0.1); P.g.userData.y0 = -0.24; P.lArm.rotation.set(-0.35, 0, -0.25); P.rArm.rotation.set(-0.35, 0, 0.25); return P; }
function eugene9() { const P = person({ shirt: 0xc8b088, pants: 0x6a5a4a, hair: 0xf2f2f2, skin: 0xf0d0b0, shoe: 0x4a3a2a, brow: 0xe8e8e8 }); P.torso.add(box(0.5, 0.75, 0.03, 0x8a3a3a, 0, 0.42, 0.21)); P.torso.add(box(0.16, 0.1, 0.03, 0x2a2a6a, 0, 0.76, 0.23)); P.head.add(box(0.66, 0.1, 0.72, 0x7a6a52, 0, 0.7, 0.04)); P.head.add(box(0.54, 0.12, 0.54, 0x7a6a52, 0, 0.78, 0)); for (const x of [-0.12, 0.12]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 5, 12), mat(0x8a7a3a)); r.position.set(x, 0.36, 0.31); P.head.add(r); } P.head.add(box(0.34, 0.1, 0.06, 0xf2f2f2, 0, 0.215, 0.32)); return P; }
function cane9() { const g = new THREE.Group(); g.add(box(0.05, 1.1, 0.05, 0x7a4a26, 0, -0.45, 0)); g.add(box(0.05, 0.06, 0.22, 0x7a4a26, 0, 0.1, 0.06)); return g; }
function lorenzo9(o = {}) { const P = person({ shirt: 0xf6f6f6, pants: 0xf6f6f6, hair: 0x1a1a1a, skin: 0xd9a066, shoe: 0xdddddd, brow: 0x111111 }); P.head.add(box(0.66, 0.12, 0.66, 0xf6f6f6, 0, 0.7, 0)); P.head.add(box(0.4, 0.09, 0.05, 0x1a1a1a, 0, 0.2, 0.315)); const r = rng(6); for (let i = 0; i < 12; i++) P.torso.add(box(0.08, 0.06, 0.02, [GRN9, 0x3b6fd6, 0xffd21f][i % 3], (r() - 0.5) * 0.6, 0.1 + r() * 0.65, 0.213)); if (o.tag) tag9(P.torso, 'LORENZO', 0, 0.55, 0.228, 0.42, 0.22); if (o.squint) P.eyes.forEach(e => e.scale.set(1.2, 0.25, 1)); P.noBlink = true; return P; }
function brush9(c = GRN9) { const g = new THREE.Group(); g.add(box(0.07, 0.3, 0.05, 0xc49a62, 0, 0, 0)); g.add(box(0.18, 0.1, 0.07, 0x999999, 0, -0.18, 0)); g.add(box(0.18, 0.16, 0.06, c, 0, -0.3, 0)); return g; }
function bucket9(W, x, z) { const g = new THREE.Group(); g.add(cyl(0.22, 0.18, 0.36, 0xc8ccd2, 14, 0, 0.18, 0)); g.add(cyl(0.2, 0.2, 0.02, GRN9, 14, 0, 0.36, 0)); g.position.set(x, 0, z); W.scene.add(g); return g; }
const wpLab = lab9('#2e7a3a');
const wp = {
  norm: (mode) => S9({ set: W => { parkWP(W); bench9(W, { z: -0.4 }); wetSign9(W, 0.75, 0.55, 1.2); tN(W); }, you: normalGuy, at: [-0.55, 0.9, 0.5], pose: mode === 'see' ? 'gasp' : 'smug', upd: (t, d, c) => { if (mode !== 'see') { c.P.g.rotation.y = -0.6; c.P.g.position.x = lerp(-0.35, -0.85, t / d); walkCycle(c.P, t, 9, 0.5); } else { c.P.mouth.scale.set(1, 0.6, 1); c.P.head.rotation.y = 0.4; } }, cam: [[0.2, 2.6, 6.0], [0, 1.35, 0], 0.5] }),
  touch: (mode) => S9({ set: W => { parkWP(W); bench9(W, { z: -0.5 }); wetSign9(W, 1.0, 0.2, 1.1); if (mode === 'touch') tY(W); const r = mode === 'wet' ? null : null; return {}; }, you: () => youWP(mode === 'touch' ? 0 : 1), at: [-0.3, 0.35, 0.1], props: (W, c) => ({ dr: mode === 'wet' ? drip9(W, c.P) : null }), pose: mode === 'touch' ? 'smug' : 'gasp', word: mode === 'wet' ? 'WET.' : null, wfg: '#2e7a3a', wordAt: c => { const h = headPos(c.P); return [h.x - 0.1, h.y + 0.65, h.z]; }, upd: (t, d, c) => { if (mode === 'touch') { c.P.g.rotation.y = 0.5; const k = ease(clamp(t / (d * 0.6))); c.P.rArm.rotation.x = lerp(0, 0.55, k); c.P.rArm.rotation.z = 0.35 * k; c.P.head.rotation.y = 0.6; } else { c.P.rArm.rotation.x = -2.0; c.P.rArm.rotation.z = 0.15; const h = c.P.rArm.userData.end.getWorldPosition(new THREE.Vector3()); c.dr(t, h.x, h.y, h.z); } }, cam: 'body' }),
  two: (mode) => S9({ set: W => { parkWP(W); bench9(W, { z: -0.5 }); wetSign9(W, 1.05, 0.2, 1.1); if (mode === 'also') wpLab(W, 'ALSO WET'); }, you: () => youWP(mode === 'also' ? 2 : 1), at: [-0.15, 0.35, 0], props: (W, c) => ({ d1: drip9(W, c.P), d2: drip9(W, c.P) }), pose: mode === 'also' ? 'shock' : 'smug', upd: (t, d, c) => { const P = c.P; if (mode === 'also') { P.lArm.rotation.set(-2.2, 0, -0.2); P.rArm.rotation.set(-2.2, 0, 0.2); } else { P.rArm.rotation.set(-1.9, 0, 0.3); P.lArm.rotation.set(0.5 * ease(clamp(t / d * 1.5)), 0, -0.4); } const a = P.rArm.userData.end.getWorldPosition(new THREE.Vector3()), b = P.lArm.userData.end.getWorldPosition(new THREE.Vector3()); c.d1(t, a.x, a.y, a.z); if (mode === 'also') c.d2(t, b.x, b.y, b.z); else c.d2(0, 99, 0, 0); }, cam: 'body' }),
  stuck: S9({ set: W => { parkWP(W); bench9(W, { z: -0.1 }); wetSign9(W, 1.15, 0.5, 1.0); wpLab(W, 'STUCK'); }, you: () => youWP(2), at: [0, 0.75, 0], pose: 'shock', upd: (t, d, c) => { const P = c.P; P.g.rotation.x = 0; P.lArm.rotation.set(0.75, 0, -0.35); P.rArm.rotation.set(0.75, 0, 0.35); P.g.position.z = 0.75 + Math.abs(sin(t * 12)) * 0.06; P.g.position.x = sin(t * 24) * 0.03; P.brow(-0.4); }, cam: [[0.2, 2.5, 5.8], [0, 1.4, 0.2], 0.5] }),
  help: S9({ set: W => { parkWP(W); bench9(W, { z: -0.4 }); tN(W); const w = worldWord(W, 'HELP?', { fg: '#6b6b6b', size: 0.3 }); return { w }; }, you: normalGuy, at: [0, 0.6, 0], props: (W, c) => { const p = box(0.14, 0.26, 0.04, 0x222222); holdIn(c.P, p, 'rArm', -0.1, 0.08); }, pose: 'talk', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.5; c.P.rArm.rotation.z = 0.05; const h = headPos(c.P); c.w.position.set(h.x - 0.58, h.y + 0.14, h.z + 0.1); pulse(c.w, t, 1, 1); }, cam: 'body' }),
  sit: (mode) => S9({ set: W => { parkWP(W); bench9(W); wetSign9(W, 1.1, 0.65, 0.95); if (mode === 'sit') tY(W); if (mode === 'think') { const b = bubble('...'); b.position.set(0.6, 2.6, 0); b.scale.setScalar(0.7); W.scene.add(b); } if (mode === 'pants') wpLab(W, 'PANTS: STUCK'); if (mode === 'back') wpLab(W, 'BACK: STUCK'); }, you: () => youWP(mode === 'sit' || mode === 'think' ? 2 : 3), at: [-0.1, 0, 0], pose: mode === 'pants' || mode === 'back' ? 'shock' : 'smug', upd: (t, d, c) => { sitBench(c.P, -0.1); if (mode === 'think') { c.P.rArm.rotation.set(-2.0, 0, -0.35); c.P.head.rotation.z = 0.12; } if (mode === 'pants') { c.P.g.position.y += Math.abs(sin(t * 14)) * 0.05; } if (mode === 'back') { c.P.torso.rotation.x = Math.abs(sin(t * 10)) * 0.12; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.2; } }, cam: [[0.3, 2.3, 5.8], [0, 1.25, 0.1], 0.4] }),
  dinner: S9({ set: W => { room(W.scene, 0xf0d8b8, 0x8a5a3a, 14, false); const T = tableObj9(); T.position.set(0, 0, 0.9); W.scene.add(T); const s = spag9(); s.scale.setScalar(1.3); s.position.set(0, 1.0, 1.0); W.scene.add(s); tN(W); W.scene.add(sign9('HOME', 1.0, 0.4, '#ffffff', '#b0413e').translateY(3.6).translateZ(-2.8)); }, you: normalGuy, at: [0, 0, 0], pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.3 + sin(t * 7) * 0.5; c.P.rArm.rotation.z = -0.3; c.P.mouth.scale.set(1.4, 1 + Math.abs(sin(t * 8)) * 2, 1); }, cam: [[0.2, 2.7, 5.6], [0, 1.5, 0.2], 0.4] }),
  lor: (mode) => S9({ set: W => { parkWP(W); bucket9(W, -0.95, 1.0); if (mode !== 'glasses') bench9(W, { z: -0.9, x: 1.0 }); if (mode === 'glasses') { wpLab(W, 'GLASSES: LOST'); } }, you: () => lorenzo9({ tag: mode === 'name', squint: mode === 'glasses' }), at: [0, 0.6, 0], props: (W, c) => holdIn(c.P, brush9(), 'rArm', -0.15, 0.1), pose: mode === 'glasses' ? '' : 'happy', upd: (t, d, c) => { if (mode === 'back') { c.P.g.position.x = lerp(-0.9, 0, ease(clamp(t / (d * 0.8)))); walkCycle(c.P, t, 9, 0.5); } c.P.rArm.rotation.x = -1.1; if (mode === 'glasses') { c.P.lArm.rotation.x = -1.5 + sin(t * 4) * 0.2; c.P.lArm.rotation.z = 0.3 * sin(t * 3); c.P.head.rotation.y = sin(t * 2.5) * 0.5; c.P.mouth.scale.set(1.2, 0.6, 1); } }, cam: 'body' }),
  coat: (n) => S9({ set: W => { parkWP(W); bench9(W); bucket9(W, 1.3, 1.1); wpLab(W, n === 1 ? 'COAT 1' : 'COAT 2'); }, ex: [[() => lorenzo9({ squint: true }), [0.95, 0.5, -0.9], 'happy']], you: () => youWP(n === 1 ? 3 : 4), at: [-0.35, 0, 0], pose: 'shock', props: (W, c) => { holdIn(c.ex[0].P, brush9(), 'rArm', -0.15, 0.1); return { dr: drip9(W, c.P, 10) }; }, upd: (t, d, c) => { sitBench(c.P, -0.35); const L = c.ex[0].P; L.rArm.rotation.x = -1.5 + sin(t * 9) * 0.45; L.rArm.rotation.z = sin(t * 5) * 0.2; const h = L.rArm.userData.end.getWorldPosition(new THREE.Vector3()); c.dr(t, h.x, h.y - 0.3, h.z); c.P.brow(-0.4); }, cam: [[0.2, 2.6, 6.0], [0.15, 1.2, 0.1], 0.4] }),
  bench: (mode) => S9({ set: W => { parkWP(W, { spring: mode === 'spring' }); bench9(W); if (mode === 'bench') tY(W); }, you: () => youWP(4), at: [0, 0, 0], pose: 'sad', upd: (t, d, c) => { sitBench(c.P, 0); }, cam: [[0.3, 2.3, 5.8], [0, 1.25, 0.1], 0.5] }),
  hobby: S9({ set: W => { W.scene.add(box(60, 0.2, 60, 0x7ac86a, 0, -0.1, 0)); W.scene.add(sunSprite()); const l = cyl(9, 9, 0.04, 0x3fa8e8, 30, 0, 0.02, -9); W.scene.add(l); for (const [x, z] of [[-5, -2], [5, -3]]) W.scene.add(tree(x, z, 1.6)); tN(W); const f = new THREE.Group(); f.add(box(0.5, 0.26, 0.12, 0xf28c28)); f.add(box(0.14, 0.3, 0.06, 0xf28c28, -0.32, 0, 0)); f.add(box(0.05, 0.05, 0.14, 0x111111, 0.15, 0.05, 0)); W.scene.add(f); const ln = box(0.015, 1, 0.015, 0xffffff); W.scene.add(ln); return { f, ln }; }, you: normalGuy, at: [-0.4, 0.6, 0.4], props: (W, c) => { const r = box(0.04, 1.8, 0.04, 0x7a4a26, 0, 0, 0); holdIn(c.P, r, 'rArm', -0.5, 0.2); r.rotation.x = 1.1; r.position.set(0, 0.0, 0.75); }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.6; c.f.position.set(0.75, 1.5 + sin(t * 6) * 0.08, 1.2); c.f.rotation.z = PI / 2 + sin(t * 12) * 0.2; c.ln.position.set(0.75, 2.2, 1.2); }, cam: [[0.3, 2.6, 6.0], [0.1, 1.5, 0], 0.5] }),
  eug: (mode) => S9({ set: W => { parkWP(W); if (mode === 'ninety') wpLab(W, 'AGE 94'); bench9(W, { z: -1.2, x: 0.6 }); }, you: eugene9, at: [0, 0.6, 0], props: (W, c) => { holdIn(c.P, cane9(), 'rArm', -0.1, 0.05); if (mode === 'have') tag9(c.P.torso, 'EUGENE', 0, 0.45, 0.235, 0.42, 0.22); }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.3; c.P.rArm.userData.end.children.at(-1).rotation.x = 0.3; if (mode === 'ninety') { c.P.g.position.y = Math.abs(sin(t * 3)) * 0.03; c.P.g.rotation.z = sin(t * 3) * 0.04; } }, cam: 'body' }),
  on: (mode) => S9({ set: W => { parkWP(W); bench9(W); if (mode === 'day') wpLab(W, 'EVERY MORNING'); let w = null; if (mode === 'talk') { w = sign9('"MY KNEES..."', 1.5, 0.36, '#ffffff', '#7a6a52'); } if (mode === 'both') { w = sign9('"BOTH OF THEM"', 1.6, 0.36, '#ffffff', '#7a6a52'); } if (w) { w.position.set(0.05, 2.75, 0.4); W.scene.add(w); } return { P2: null }; }, ex: [[eugene9, [0.12, 0.72, 0], mode === 'sit' || mode === 'day' ? 'smug' : 'talk']], you: () => youWP(4), at: [0, 0, 0], props: (W, c) => holdIn(c.ex[0].P, cane9(), 'rArm', -0.1, 0.05), pose: 'sad', upd: (t, d, c) => { sitBench(c.P, 0); const E = c.ex[0].P; E.sit(); const k = mode === 'sit' ? ease(clamp(t / 0.35)) : 1; E.g.position.set(0.42, lerp(0.9, -0.02, k), 0.42); E.g.rotation.y = 0.25; E.rArm.rotation.x = -0.9; E.lArm.rotation.x = mode === 'sit' || mode === 'day' ? -0.4 : -0.9 + sin(t * 6) * 0.4; c.P.head.rotation.z = 0.12; c.P.head.position.x = -0.12; }, cam: [[-0.2, 2.6, 5.4], [0.1, 1.45, 0.2], 0.4] }),
  sees: (mode) => S9({ set: W => { parkWP(W); bench9(W, { z: -0.6, x: -0.2 }); const s = wetSign9(W, 0.85, 0.5, 1.3); const P2 = youWP(4); sitBench(P2, -0.6); P2.g.position.z = -0.7; P2.g.position.x = -0.75; W.scene.add(P2.g); if (mode === 'touch') { const w = worldWord(W, 'WET.', { fg: '#2e7a3a', size: 0.32 }); w.position.set(0.55, 2.95, 0.5); } return { P2 }; }, you: eugene9, at: [0.1, 0.5, mode === 'touch' ? 0 : 0.5], props: (W, c) => { if (mode === 'touch') c.P.lArm.userData.end.material = mat(GRN9); }, pose: 'gasp', upd: (t, d, c) => { if (mode === 'touch') { c.P.lArm.rotation.x = -2.1; c.P.lArm.rotation.z = -0.15; } else { c.P.head.rotation.y = 0.35; c.P.head.rotation.x = 0.1; c.P.mouth.scale.set(1, 0.7, 1); } c.P2.brow(-0.3); }, cam: [[0.2, 2.6, 5.8], [0.05, 1.4, 0], 0.5] }),
  twob: (mode) => S9({ set: W => { parkWP(W); bench9(W, { x: 0 }); const s = wetSign9(W, 1.15, 0.8, 0.9); const E = person({ shirt: GRN9, pants: GRN9, hair: GRN9, skin: 0x3fb05c, shoe: GRN9, brow: 0x1a5a2a }); E.head.add(box(0.66, 0.1, 0.72, 0x2a8a42, 0, 0.7, 0.04)); E.head.add(box(0.54, 0.12, 0.54, 0x2a8a42, 0, 0.78, 0)); for (const x of [-0.12, 0.12]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 5, 12), mat(0x1a5a2a)); r.position.set(x, 0.36, 0.31); E.head.add(r); } E.head.add(box(0.34, 0.1, 0.06, 0x2a8a42, 0, 0.215, 0.32)); sitBench(E, 0.55); W.scene.add(E.g); if (mode !== 'final') wpLab(W, '2 BENCHES'); return { E }; }, you: () => youWP(4), at: [-0.55, 0, 0], pose: 'sad', upd: (t, d, c) => { sitBench(c.P, -0.55); c.E.mouth.scale.set(1.4, 0.8, 1); if (mode === 'final') c.E.head.rotation.y = -0.4; }, cam: mode === 'final' ? (t, d, c, W) => look(W.camera, [0.1, 2.1, lerp(5.4, 4.7, ease(t / d))], [0.0, 1.2, 0.1]) : [[0.2, 2.3, 5.6], [0, 1.05, 0.1], 0.4] }),
};
videos.wetpaint = [
  { at: 0, build: wp.norm('see') }, { at: 2, build: wp.norm('go') }, { at: 3, build: wp.touch('touch') }, { at: 4, build: wp.touch('wet') }, { at: 5, build: push8(W => { parkWP(W); bench9(W, { z: -1.0 }); }, () => youWP(1), [0, 0.9, 0.2]) }, { at: 8, build: wp.two('') }, { at: 10, build: wp.two('also') }, { at: 11, build: wp.stuck },
  { at: 13, build: wp.help }, { at: 15, build: wp.sit('sit') }, { at: 16, build: wp.sit('think') }, { at: 17, build: wp.sit('pants') }, { at: 19, build: wp.sit('back') }, { at: 21, build: wp.dinner }, { at: 23, build: wp.lor('back') }, { at: 25, build: wp.lor('name') }, { at: 26, build: wp.lor('glasses') },
  { at: 27, build: wp.coat(1) }, { at: 28, build: wp.coat(2) }, { at: 29, build: wp.bench('bench') }, { at: 31, build: wp.hobby }, { at: 33, build: wp.eug('have') }, { at: 34, build: wp.eug('ninety') }, { at: 35, build: wp.on('sit') }, { at: 36, build: wp.on('day') }, { at: 37, build: wp.on('talk') }, { at: 39, build: wp.on('both') },
  { at: 40, build: wp.bench('spring') }, { at: 41, build: wp.sees('') }, { at: 42, build: wp.sees('touch') }, { at: 43, build: wp.twob('') }, { at: 45, build: wp.twob('final') },
];

/* =========================== STUCK ON THE ESCALATOR / DOUG THE PRETZEL (batch 9, normal people vs you) =========================== */
const ESH = 0.2, ESD = 0.34, ESN = 22; // step height, depth, count
function youES(o = {}) { const P = person({ shirt: 0x3a8ad9, pants: 0x4a4a52, hair: 0x3a2414, skin: 0xe8b890, shoe: 0xffd21f, brow: 0x2a1a10 }); P.torso.add(box(0.2, 0.86, 0.45, 0xd94a2a, -0.28, 0.43, 0)); P.torso.add(box(0.2, 0.86, 0.45, 0xd94a2a, 0.28, 0.43, 0)); P.head.add(box(0.66, 0.1, 0.5, 0x3a2414, 0, 0.72, -0.05)); P.head.add(box(0.68, 0.07, 0.68, 0xd94a2a, 0, 0.56, 0)); if (o.beard) { P.head.add(box(0.5, 0.14, 0.1, 0x3a2414, 0, 0.05, 0.28)); for (const x of [-0.27, 0.27]) P.head.add(box(0.07, 0.24, 0.3, 0x3a2414, x, 0.14, 0.13)); } if (o.oneShoe) { P.lLeg.userData.end.material = mat(0xffffff); } return P; }
function pretzel9(s = 1, bite = false) { const g = new THREE.Group(); const C = mat(0xb8702a); const tor = (r, x, y, a = PI * 2) => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.055, 7, 18, a), C); t.position.set(x, y, 0); t.castShadow = true; g.add(t); return t; }; tor(0.17, -0.13, 0.05); if (!bite) tor(0.17, 0.13, 0.05); else { const t = tor(0.17, 0.13, 0.05, PI * 1.1); t.rotation.z = PI * 0.7; } tor(0.13, 0, -0.13); const r = rng(5); for (let i = 0; i < 14; i++) { const a = i * 2.4; const c = i % 3; const [cx, cy, R] = [[-0.13, 0.05, 0.17], [0.13, 0.05, 0.17], [0, -0.13, 0.13]][c]; if (bite && c === 1) continue; g.add(box(0.03, 0.03, 0.03, 0xffffff, cx + Math.cos(a) * R, cy + sin(a) * R, 0.055)); } googly(g, -0.07, 0.06, 0.07, 0.05); googly(g, 0.07, 0.06, 0.07, 0.05); g.scale.setScalar(s); return g; }
function mallES(W, o = {}) { W.scene.background = new THREE.Color(0xe8e0d4); const zT = -ESN * ESD, yT = ESN * ESH; W.scene.add(box(40, 0.2, 24, 0xe2dccf, 0, -0.1, 8)); for (let x = -8; x <= 8; x += 1) W.scene.add(box(0.02, 0.01, 22, 0xcfc8ba, x, 0.004, 8)); W.scene.add(box(40, 0.4, 14, 0xe2dccf, 0, yT - 0.2, zT - 7)); W.scene.add(box(40, 9, 0.2, 0xf0e8da, 0, yT + 3.5, zT - 7)); W.scene.add(box(40, yT, 0.2, 0xd8cfc0, 0, yT / 2 - 0.2, zT - 0.5)); [['SHOE-TOPIA', '#d9342b', -4.2], ['PANTS?', '#3b6fd6', 0], ['CANDLE BARN', '#2e7a4a', 4.2]].forEach(([s, c, x]) => { W.scene.add(box(3.4, 2.4, 0.2, 0x4a4a52, x, yT + 1.2, zT - 6.85)); const g = sign9(s, 3.0, 0.6, c, '#ffffff'); g.position.set(x, yT + 2.9, zT - 6.7); W.scene.add(g); }); for (const x of [-2.6, 2.6]) { W.scene.add(cyl(0.35, 0.3, 0.6, 0xb0603a, 10, x, 0.3, 1.6)); W.scene.add(blob(0.55, 0x3f9e3f, x, 1.1, 1.6)); W.scene.add(box(0.08, 1.0, 14, 0x9fd8ff, x * 3, yT + 0.5, zT - 7.5)); }
  const st = []; const E = new THREE.Group(); W.scene.add(E); for (let i = 0; i < ESN; i++) { const s = new THREE.Group(); s.add(box(1.5, ESH * 2.2, ESD + 0.02, 0x8a9098, 0, -ESH * 1.1, 0)); s.add(box(1.5, 0.02, 0.05, 0xffd21f, 0, 0.005, ESD / 2 - 0.03)); s.add(box(1.44, 0.015, ESD - 0.1, 0x6a7078, 0, 0.004, -0.03)); E.add(s); st.push(s); } const L = Math.hypot(ESN * ESH, ESN * ESD), th = Math.atan2(ESH, ESD); for (const x of [-0.9, 0.9]) { const b = box(0.16, 0.55, L + 0.6, 0xb8bec6, x, yT / 2 - 0.05, zT / 2 + 0.1); b.rotation.x = th; E.add(b); const gl = box(0.05, 0.7, L, 0xbfe4ff, x, yT / 2 + 0.5, zT / 2 + 0.1, new THREE.MeshLambertMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.35 })); gl.rotation.x = th; gl.castShadow = false; E.add(gl); const h = box(0.14, 0.1, L + 0.5, 0x1a1a1e, x, yT / 2 + 0.95, zT / 2 + 0.1); h.rotation.x = th; E.add(h); } const set = off => st.forEach((s, i) => { const k = ((i + off) % ESN + ESN) % ESN; s.position.set(0, (k + 1) * ESH, -k * ESD); }); set(0); return { E, set, yT, zT }; }
function onStep(P, k, x = 0, ry = 0) { P.g.position.set(x, (k + 1) * ESH, -k * ESD); P.g.userData.y0 = (k + 1) * ESH; P.g.rotation.y = ry; }
const stepES = (k, z = 5.0, y = 2.2, ty = 1.3, dx = 0.3) => (t, d, c, W) => { const Y = (k + 1) * ESH, Z = -k * ESD; look(W.camera, [dx, Y + y, Z + lerp(z, z - 0.5, ease(t / d))], [0, Y + ty, Z]); };
const sideES = (k, x = 7.5, ty = 1.0) => (t, d, c, W) => { const Y = (k + 1) * ESH, Z = -k * ESD; look(W.camera, [lerp(x, x - 0.5, ease(t / d)), Y + 2.2, Z + 3.4], [0, Y + ty, Z]); };
function momES() { const P = person({ shirt: 0xb05bb0, pants: 0xb05bb0, dress: true, hair: 0xcfcfd4, skin: 0xe8b890, shoe: 0x5a3a22, brow: 0xaaaaaa, bun: true }); P.torso.add(box(0.12, 0.4, 0.3, 0x8a5a2a, 0.5, 0.05, 0.1)); return P; }
function fire9(o = {}) { const P = person({ shirt: 0x2a2a30, pants: 0x2a2a30, hair: 0x5a2a1a, skin: o.skin ?? 0xc68642, shoe: 0x111111, brow: 0x3a1a10 }); P.torso.add(box(0.74, 0.09, 0.45, 0xd8ff3a, 0, 0.25, 0)); P.torso.add(box(0.74, 0.09, 0.45, 0xd8ff3a, 0, 0.6, 0)); P.head.add(box(0.72, 0.1, 0.9, 0xd9342b, 0, 0.62, -0.06)); P.head.add(box(0.6, 0.22, 0.6, 0xd9342b, 0, 0.76, 0)); P.head.add(box(0.2, 0.2, 0.04, 0xffd21f, 0, 0.78, 0.31)); if (o.tag) { tag9(P.torso, 'BARBARA', 0, 0.43, 0.235, 0.42, 0.2); P.head.add(box(0.66, 0.4, 0.14, 0x5a2a1a, 0, 0.3, -0.27)); } return P; }
function camp9(W, k) { const g = new THREE.Group(); g.position.set(0.0, (k + 1) * ESH, -k * ESD + 0.02); W.scene.add(g); for (const a of [0.5, -0.5]) { const l = cyl(0.04, 0.04, 0.4, 0x7a4a26, 6, 0, 0.05, 0); l.rotation.z = PI / 2; l.rotation.y = a; g.add(l); } const fl = [0, 1, 2].map(i => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.11 - i * 0.02, 0.34 - i * 0.06, 6), basic9([0xff6a1a, 0xffa01a, 0xffe04d][i])); f.position.set((i - 1) * 0.06, 0.2, 0.02 * i); g.add(f); return f; }); const pl = new THREE.PointLight(0xff8a2a, 6, 4); pl.position.y = 0.5; g.add(pl); g.userData.idle = t => fl.forEach((f, i) => { f.scale.set(1, 1 + 0.35 * sin(t * 14 + i * 2), 1); f.rotation.z = sin(t * 9 + i) * 0.15; }); return g; }
const esLab = lab9('#3a6ab0');
const K = 13; // you live on step fourteen
const es = {
  ride: (mode) => S9({ set: W => { const m = mallES(W); tN(W); return m; }, ex: [[() => person9(0), [0, 0], 'flat'], [() => person9(4), [0, 0], 'flat']], you: normalGuy, pose: mode === 'stop' ? 'gasp' : 'smug', upd: (t, d, c) => { const o = mode === 'stop' ? 0 : t * 1.6; c.set(o); const b = mode === 'stop' ? 6 : 4; onStep(c.P, b + o, 0.25); onStep(c.ex[0].P, b + 3 + o, -0.3); onStep(c.ex[1].P, b + 6 + o, 0.2); if (mode === 'stop') [c.P, c.ex[0].P, c.ex[1].P].forEach(P => { P.g.rotation.x = Math.max(0, 0.18 - t * 0.5); }); }, cam: stepES(7, 6.2, 2.2, 1.2) }),
  walk: S9({ set: W => { const m = mallES(W); tN(W); return m; }, ex: [[() => person9(0), [0, 0], ''], [() => person9(4), [0, 0], '']], you: normalGuy, pose: '', upd: (t, d, c) => { c.set(0); [c.P, c.ex[0].P, c.ex[1].P].forEach((P, i) => { const k = 5 + i * 3 + t * 3; onStep(P, Math.floor(k) + Math.min(1, (k % 1) * 1.5), (i % 2 ? -0.25 : 0.25), PI); walkCycle(P, t, 12, 0.6); P.g.position.y = (Math.floor(k) + 1 + Math.min(1, (k % 1) * 1.5)) * ESH; }); }, cam: sideES(9, 7.5, 0.9) }),
  trap: S9({ set: W => { const m = mallES(W); tY(W); return m; }, you: () => youES(), pose: 'shock', upd: (t, d, c) => { c.set(0); onStep(c.P, K); c.P.lArm.rotation.set(0.1, 0, -1.2); c.P.rArm.rotation.set(0.1, 0, 1.2); c.P.g.position.x = sin(t * 30) * 0.02; }, cam: stepES(K, 5.4, 2.0, 1.35) }),
  wait: (mode) => S9({ set: W => { const m = mallES(W); if (mode === 'step') { esLab(W, 'STEP 14'); } return m; }, you: () => youES(), pose: mode === 'step' ? 'sad' : 'smug', upd: (t, d, c) => { c.set(0); onStep(c.P, K); c.P.sit(); c.P.g.position.y -= 0.42; c.P.g.position.z -= 0.1; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.6; if (mode === 'help') { c.P.rArm.rotation.set(0, 0, 2.5 + sin(t * 7) * 0.3); } }, cam: stepES(K, 5.2, 1.9, 1.05) }),
  shop: S9({ set: W => { const m = mallES(W); tN(W); return m; }, you: normalGuy, at: [0, 4.6, 0.1], props: (W, c) => { for (const a of ['lArm', 'rArm']) { const b = new THREE.Group(); b.add(box(0.36, 0.42, 0.18, a === 'lArm' ? 0xff6f91 : 0xffd21f, 0, -0.35, 0)); b.add(box(0.2, 0.16, 0.02, 0xffffff, 0, -0.08, 0)); holdIn(c.P, b, a, -0.05, 0.02); } }, pose: 'walk', upd: (t, d, c) => { c.set(0); c.P.g.position.z = lerp(3.4, 4.8, t / d); c.P.lArm.rotation.x = c.P.rArm.rotation.x = 0; c.P.lArm.rotation.z = -0.25; c.P.rArm.rotation.z = 0.25; }, cam: [[0.3, 2.5, 9.6], [0, 1.4, 4.2], 0.3] }),
  pret: (mode) => S9({ set: W => { const m = mallES(W); if (mode === 'doug') { const p = pretzel9(2.6); p.position.set(0, (K + 1) * ESH + 1.45, -K * ESD + 1.3); W.scene.add(p); tag9(p, 'DOUG', 0, -0.42, 0.02, 0.34, 0.19); return { ...m, p }; } esLab(W, 'SUPPLIES: 1'); return m; }, you: mode === 'doug' ? null : () => youES(), props: (W, c) => { if (c.P) holdIn(c.P, pretzel9(1.1), 'rArm', -0.3, 0.12); }, pose: 'happy', upd: (t, d, c) => { c.set(0); if (c.p) { c.p.rotation.y = sin(t * 2) * 0.35; return; } onStep(c.P, K); c.P.sit(); c.P.g.position.y -= 0.42; c.P.lArm.rotation.x = -0.6; c.P.rArm.rotation.set(-1.35, 0, 0.3); c.P.rArm.userData.end.children.at(-1).rotation.x = 1.3; }, cam: mode === 'doug' ? stepES(K, 5.4, 1.9, 1.0) : stepES(K, 5.2, 1.9, 1.05) }),
  letter: (mode) => S9({ w: { hemi: 1.9 }, set: W => { const m = mallES(W); if (mode === 'six') esLab(W, 'HOUR 6'); return m; }, ex: mode === 'mom' || mode === 'top' ? [[momES, [0, 0], 'happy wave']] : [], you: () => youES(), props: (W, c) => { const p = paper9('DEAR MOM,\nGOODBYE.', 0.62, 0.5, '#1a1a1a'); p.position.set(0, 1.28, 0.62); p.rotation.x = -0.35; c.P.g.add(p); c.pp = p; }, pose: 'sad', upd: (t, d, c) => { c.set(0); onStep(c.P, K); c.P.sit(); c.P.g.position.y -= 0.42; c.P.lArm.rotation.set(-1.0, 0, 0.25); c.P.rArm.rotation.set(-1.05 + sin(t * 16) * 0.06, 0, -0.3); if (c.ex[0]) { const M = c.ex[0].P; M.g.position.set(mode === 'top' ? 0 : 0.35, c.yT + 0.0, c.zT - 0.5); if (mode === 'top') c.P.head.rotation.x = 0.35; } }, cam: mode === 'top' ? (t, d, c, W) => look(W.camera, [0.4, c.yT + 2.3, c.zT + lerp(4.6, 4.0, t / d)], [0, c.yT + 1.35, c.zT - 0.5]) : mode === 'mom' ? stepES(K, 5.6, 1.6, 1.6) : stepES(K, 5.2, 2.0, 1.05) }),
  homeN: S9({ w: { sky: 0x2a3a66, hemi: 1.6 }, set: W => { outside(W.scene, 0x3a7a4a, false); moon8(W); const h = house(0xe8d0b0); h.position.set(0.3, 0, -5); W.scene.add(h); tN(W); }, you: normalGuy, at: [0, 1.2, 0.3], pose: 'walk', upd: (t, d, c) => { c.P.g.position.z = lerp(0.2, 1.2, t / d); }, cam: [[0.4, 2.6, 6.6], [0, 1.5, 0.4], 0.2] }),
  fire: (mode) => S9({ w: { hemi: 1.5, sun: 1.4 }, set: W => { const m = mallES(W); camp9(W, K - 2); if (mode === 'shoe') { const s = new THREE.Group(); s.add(box(0.29, 0.14, 0.36, 0xffd21f)); W.scene.add(s); esLab(W, 'SHOES: 1'); return { ...m, s }; } return m; }, you: () => youES({ oneShoe: mode === 'shoe', beard: true }), props: (W, c) => holdIn(c.P, pretzel9(0.9), 'rArm', -0.3, 0.12), pose: mode === 'shoe' ? 'sad' : 'happy', upd: (t, d, c) => { c.set(0); onStep(c.P, K + 1); c.P.sit(); c.P.g.position.y -= 0.42; c.P.lLeg.rotation.z = -0.4; c.P.rLeg.rotation.z = 0.4; c.P.lArm.rotation.set(-1.2, 0, 0.1); c.P.rArm.rotation.set(-1.5, 0, 0.35); c.P.rArm.userData.end.children.at(-1).rotation.x = 1.4; if (c.s) { const k = clamp(t / (d * 0.6)); c.s.position.set(lerp(-0.55, 0, k), (K) * ESH + lerp(1.3, 0.25, k) + sin(k * PI) * 0.4, -(K - 2) * ESD + 0.05); c.s.rotation.set(t * 4, t * 3, 0); } }, cam: stepES(K, 6.0, 2.2, 1.05) }),
  men: (mode) => S9({ set: W => { const m = mallES(W); if (mode === 'eleven') esLab(W, '11 FIREFIGHTERS'); const fs = []; const n = mode === 'eleven' ? 11 : 7; for (let i = 0; i < n; i++) { const f = fire9({ skin: [0xc68642, 0xf1c27d, 0x8d5524, 0xf6dcc0][i % 4] }); W.scene.add(f.g); fs.push(f); } return { ...m, fs }; }, you: mode === 'eleven' ? null : () => youES({ beard: true, oneShoe: true }), pose: 'shock', upd: (t, d, c) => { c.set(0); if (mode === 'eleven') { c.fs.forEach((f, i) => { const r = Math.floor(i / 4); f.g.position.set(-1.35 + (i % 4) * 0.9 + (r % 2) * 0.35, 0, 5.6 - r * 1.3 + t * 0.3); f.g.userData.y0 = 0; walkCycle(f, t + i * 0.3, 10, 0.5); }); return; } onStep(c.P, K); c.P.sit(); c.P.g.position.y -= 0.42; c.P.g.position.x = -0.35; c.fs.forEach((f, i) => { const k = -4 + i * 2.2 + t * 2.4; const kk = Math.max(0, k); onStep(f, kk, 0.35, PI); if (k < 0) { f.g.position.y = 0; f.g.position.z = -k * 0.6; } walkCycle(f, t + i * 0.4, 11, 0.6); f.g.position.y = k < 0 ? 0 : (Math.floor(kk) + 1 + Math.min(1, (kk % 1) * 1.5)) * ESH; }); }, cam: mode === 'eleven' ? [[0.2, 3.0, 11.6], [0, 1.4, 4.4], 0.5] : sideES(10, 8.6, 0.9) }),
  barb: (mode) => S9({ set: W => { const m = mallES(W); return m; }, you: () => fire9({ tag: true }), pose: mode === 'walk' ? 'talk' : 'smug', word: mode === 'walk' ? 'JUST WALK.' : null, wfg: '#d9342b', wsize: 0.26, wordAt: c => { const h = headPos(c.P); return [h.x + 0.1, h.y + 0.78, h.z]; }, upd: (t, d, c) => { c.set(0); onStep(c.P, K + 3); c.P.rArm.rotation.x = mode === 'walk' ? -1.4 : 0; if (mode !== 'walk') { c.P.lArm.rotation.set(-0.9, 0, 0.7); c.P.rArm.rotation.set(-0.9, 0, -0.7); } }, cam: stepES(K + 3, 5.0, 2.2, 1.35) }),
  trust: (mode) => S9({ set: W => { const m = mallES(W); if (mode === 'four') esLab(W, 'DAY 4'); return m; }, ex: mode === 'four' ? [] : [[() => fire9({ tag: true }), [0, 0], 'sad']], you: () => youES({ beard: true, oneShoe: true }), props: (W, c) => { if (mode === 'four') holdIn(c.P, pretzel9(0.9), 'rArm', -0.3, 0.12); }, pose: mode === 'four' ? 'sad' : 'angry', upd: (t, d, c) => { c.set(0); onStep(c.P, K, mode === 'four' ? 0 : -0.38); c.P.sit(); c.P.g.position.y -= 0.42; c.P.lArm.rotation.set(-1.1, 0, 0.6); c.P.rArm.rotation.set(-1.1, 0, -0.6); if (mode === 'four') { c.P.rArm.rotation.set(-1.4, 0, 0.1); c.P.rArm.userData.end.children.at(-1).rotation.x = 1.3; } c.P.head.rotation.y = mode === 'four' ? 0 : -0.3 + sin(t * 6) * 0.15; if (c.ex[0]) { onStep(c.ex[0].P, K + 1, 0.42, -0.3); c.ex[0].P.lArm.rotation.z = -0.9; c.ex[0].P.rArm.rotation.z = 0.9; } }, cam: mode === 'four' ? stepES(K, 5.2, 1.9, 1.05) : stepES(K, 5.6, 2.1, 1.15) }),
  on: (mode) => S9({ set: W => { const m = mallES(W); let sw = null; if (mode === 'on') { esLab(W, 'ON'); } const cf = mode === 'cheer' ? confetti(W, 70, 3, 5) : null; if (cf) W.scene.children.slice(-70).forEach(p => { p.userData.up = 1; }); return { ...m, cf }; }, ex: mode === 'cheer' ? [[() => fire9({ tag: true }), [0, 0], ''], [momES, [0, 0], ''], [() => fire9({ skin: 0xf1c27d }), [0, 0], ''], [() => person9(2), [0, 0], '']] : [], you: () => youES({ beard: true, oneShoe: true }), pose: mode === 'cheer' ? 'happy' : 'gasp', upd: (t, d, c, W) => { c.set(-t * 1.2); const b = K + 1; onStep(c.P, b, mode === 'cheer' ? -0.35 : 0); c.P.lArm.rotation.z = -2.5 + sin(t * 8) * 0.2; c.P.rArm.rotation.z = 2.5 - sin(t * 8) * 0.2; if (mode !== 'cheer') { c.P.lArm.rotation.z = -0.8; c.P.rArm.rotation.z = 0.8; } c.ex.forEach((e, i) => { onStep(e.P, b + [0, 3, 3, 6][i], [0.4, -0.4, 0.4, 0][i]); cheer9([e.P], t + i); e.P.g.position.y = e.P.g.userData.y0 + Math.abs(sin(t * 8 + i)) * 0.12; }); if (c.cf) { c.cf(t); W.scene.children.forEach(p => { if (p.userData.up) { p.position.y += b * ESH - 0.5; p.position.z -= b * ESD; } }); } }, cam: stepES(K + 1, mode === 'cheer' ? 6.4 : 5.2, 2.3, 1.4) }),
  hug: S9({ set: W => { const m = mallES(W); const hs = floatHearts(W, 6, 0, 2, 0, 0.5); return { ...m, hs }; }, ex: [[() => fire9({ tag: false }), [0, 0], 'smug']], you: () => youES({ beard: true, oneShoe: true }), pose: 'happy', upd: (t, d, c) => { c.set(-t * 1.2); const b = K; onStep(c.P, b, -0.28, 0.9); const B = c.ex[0].P; onStep(B, b, 0.32, -0.9); B.g.position.z -= 0.0; c.P.lArm.rotation.set(-1.4, 0, 0.1); c.P.rArm.rotation.set(-1.4, 0, -0.1); B.lArm.rotation.set(-1.2, 0, 0); B.rArm.rotation.set(-1.2, 0, 0); c.P.head.rotation.y = -0.4; B.head.rotation.y = 0.5; c.P.head.rotation.z = -0.12; c.hs(t, 0, (b + 1) * ESH + 2.3, -b * ESD + 0.3); }, cam: stepES(K, 5.0, 2.1, 1.35) }),
  eat: (mode) => S9({ set: W => mallES(W), you: () => youES({ beard: true, oneShoe: true }), props: (W, c) => { const p = pretzel9(mode === 'bite' ? 0.62 : 1.0, mode === 'bite'); holdIn(c.P, p, 'rArm', -0.28, 0.05); }, pose: 'happy', upd: (t, d, c) => { c.set(-t * 1.2); onStep(c.P, K); c.P.rArm.rotation.set(mode === 'bite' ? -1.72 : -1.5, 0, mode === 'bite' ? -0.42 : 0.1); c.P.rArm.userData.end.children.at(-1).rotation.x = mode === 'bite' ? 1.7 : 1.5; c.P.mouth.scale.set(1.8, 1 + Math.abs(sin(t * 12)) * 2.5, 1); if (mode === 'bite') c.P.brow(0.2); }, cam: stepES(K, mode === 'bite' ? 3.9 : 4.8, 2.1, 1.45) }),
  down: (mode) => S9({ set: W => { const m = mallES(W); const a = worldWord(W, mode === 'up' ? 'YOU NEEDED UP' : 'DOWN', { fg: '#d9342b', size: 0.34 }); esLab(W, ''); return { ...m, a }; }, you: () => youES({ beard: true, oneShoe: true }), pose: 'gasp', upd: (t, d, c) => { const k = (mode === 'up' ? 6 : 12) - t * 2.2; c.set(-t * 2.2); onStep(c.P, Math.max(0, k)); c.P.mouth.scale.set(1.2, mode === 'up' ? 0.6 : 1.8, 1); if (mode === 'up') { c.P.rArm.rotation.set(0, 0, 2.9); c.P.brow(0.35); } c.a.position.set(0, c.P.g.position.y + 2.95, c.P.g.position.z); }, cam: (t, d, c, W) => { const p = c.P.g.position; look(W.camera, [0.3, p.y + 2.3, p.z + 5.4], [0, p.y + 1.5, p.z]); } }),
  final: S9({ set: W => { const m = mallES(W); return m; }, you: () => youES({ beard: true, oneShoe: true }), at: [0, 1.6, 0], props: (W, c) => { for (let i = 0; i < 4; i++) c.P.head.add(box(0.04, 0.04, 0.03, 0xffffff, -0.12 + i * 0.08, 0.08 + (i % 2) * 0.05, 0.335)); }, pose: 'sad', upd: (t, d, c) => c.set(-t * 1.2), cam: 'face', r0: 3.8, r1: 2.6 }),
};
videos.escalator = [
  { at: 0, build: es.ride('') }, { at: 2, build: es.ride('stop') }, { at: 3, build: es.walk }, { at: 5, build: es.trap }, { at: 6, build: push8(W => { mallES(W); }, () => youES(), [0, 2.6, 0.2]) }, { at: 9, build: es.wait('help') }, { at: 10, build: es.shop }, { at: 12, build: es.wait('step') },
  { at: 14, build: es.pret('') }, { at: 16, build: es.pret('doug') }, { at: 17, build: es.letter('six') }, { at: 18, build: es.letter('') }, { at: 20, build: es.letter('mom') }, { at: 21, build: es.letter('top') }, { at: 23, build: es.homeN }, { at: 25, build: es.fire('') }, { at: 26, build: es.fire('shoe') },
  { at: 28, build: es.men('eleven') }, { at: 29, build: es.men('up') }, { at: 30, build: es.barb('') }, { at: 31, build: es.barb('walk') }, { at: 32, build: es.trust('') }, { at: 34, build: es.trust('four') }, { at: 35, build: es.on('on') }, { at: 37, build: es.on('cheer') }, { at: 38, build: es.hug },
  { at: 39, build: es.eat('') }, { at: 40, build: es.eat('bite') }, { at: 41, build: es.down('') }, { at: 43, build: es.down('up') }, { at: 45, build: es.final },
];

/* =========================== BATCH 10 KIT =========================== */
const L10 = (W, t, fg = '#d9342b') => t && camLabel(W, t, { bg: '#ffffff', fg });
function kid10(i, o = {}) { const P = person9(i + 2); P.g.scale.setScalar(o.s ?? 0.6); if (o.hat) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 8), mat([0xff6f91, 0xffd21f, 0x3b6fd6, 0x6ad36a][i % 4])); h.position.y = 0.85; P.head.add(h); } return P; }
// falling bits (candy, money, leaves): returns update(t)
function rain10(W, n, { area = 3, top = 5, cx = 0, cz = 0, cols = [0xff3b6b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xb05be0, 0xff8a2a], s = 0.12, speed = 1.4, depth = 2 } = {}) {
  const r = rng(13); const ps = []; for (let i = 0; i < n; i++) { const p = box(s, s * 0.6, s * 1.4, cols[i % cols.length]); p.castShadow = false; p.userData.s = [r(), r(), r()]; W.scene.add(p); ps.push(p); }
  return t => ps.forEach(p => { const [a, b, c] = p.userData.s; p.position.set(cx + (a - 0.5) * area * 2, top - ((t * speed * (1 + b) + c * top) % top), cz + (b - 0.5) * depth * 2); p.rotation.set(t * 5 * a, t * 4 * b, 0); });
}
function scatter10(W, n, { area = 3, cx = 0, cz = 0, cols = [0xff3b6b, 0xffd21f, 0x3b6fd6, 0x6ad36a, 0xb05be0], s = 0.12, y = 0.04, seed = 3, depth } = {}) { const r = rng(seed); for (let i = 0; i < n; i++) { const p = box(s, s * 0.6, s * 1.4, cols[i % cols.length], cx + (r() - 0.5) * area * 2, y, cz + (r() - 0.5) * (depth ?? area) * 2); p.rotation.y = r() * 6; W.scene.add(p); } }
const cam10 = (p, q, dz = 0.5) => [p, q, dz];

/* =========================== PINATA RAUL / HARPER (batch 10, classic) =========================== */
function youPN(o = {}) { const P = person({ shirt: 0x4caf50, pants: 0xc8b27a, hair: 0x1a1a1a, skin: 0xd9a066, shoe: 0x3a2a1a, brow: 0x111111 }); P.head.add(box(0.5, 0.03, 0.03, 0x111111, 0, 0.37, 0.31)); for (const x of [-0.12, 0.12]) { const g = box(0.17, 0.15, 0.02, 0x111111, x, 0.36, 0.305); g.material = new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.55 }); P.head.add(g); } if (o.worms) { const r = rng(8); const cs = [0xff3b6b, 0xffd21f, 0x6ad36a, 0xff8a2a, 0x3b6fd6]; const parts = [[P.torso, 0.72, 0.85, 0.42, 0.42], [P.head, 0.58, 0.58, 0.58, 0.3], [P.lArm, 0.2, 0.72, 0.22, -0.36], [P.rArm, 0.2, 0.72, 0.22, -0.36], [P.lLeg, 0.27, 0.85, 0.3, -0.42], [P.rLeg, 0.27, 0.85, 0.3, -0.42]]; parts.forEach(([par, w, h, d, cy], k) => { for (let i = 0; i < (k < 2 ? 26 : 9); i++) { const wm = box(0.05, 0.05, 0.22, cs[i % 5]); const f = r(); wm.position.set((r() - 0.5) * w, cy + (r() - 0.5) * h, f < 0.7 ? d / 2 + 0.02 : (r() - 0.5) * d); if (f >= 0.7) wm.position.x = (r() < 0.5 ? -1 : 1) * (w / 2 + 0.02); wm.rotation.set(r() * 3, r() * 3, r() * 3); par.add(wm); } }); } return P; }
function harper10(o = {}) { const P = person({ shirt: 0xff6fb5, pants: 0xff6fb5, dress: true, hair: 0x8a4a1a, skin: 0xf1c27d, shoe: 0xffffff, brow: 0x6a3a1a, longHair: true }); P.g.scale.setScalar(0.62); const h = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 8), mat(0xffd21f)); h.position.y = 0.88; P.head.add(h); P.head.add(blob(0.08, 0xff3b6b, 0, 1.15, 0)); if (o.tag) tag9(P.torso, 'HARPER', 0, 0.45, 0.22, 0.5, 0.28); return P; }
function raul10(o = {}) { const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); const cs = [0xff6fb5, 0xffd21f, 0x6ad36a, 0x3bb0ff, 0xff8a2a]; for (let i = 0; i < 7; i++) body.add(box(0.15, 0.55, 0.48, cs[i % 5], -0.45 + i * 0.15, 0, 0)); const nk = new THREE.Group(); nk.position.set(0.5, 0.2, 0); body.add(nk); for (let i = 0; i < 3; i++) nk.add(box(0.26, 0.14, 0.34, cs[(i + 2) % 5], 0.05, 0.05 + i * 0.13, 0)); const hd = new THREE.Group(); hd.position.set(0.22, 0.45, 0); nk.add(hd); hd.add(box(0.46, 0.28, 0.32, 0xff6fb5, 0.1, 0, 0)); hd.add(box(0.2, 0.2, 0.3, 0xffd21f, 0.36, -0.04, 0)); for (const z of [-0.1, 0.1]) { const e = box(0.08, 0.3, 0.06, 0x6ad36a, -0.05, 0.25, z); e.rotation.z = 0.25; hd.add(e); googly(hd, 0.18, 0.06, z > 0 ? 0.17 : -0.17, 0.05); } hd.children.filter(c => c.position.z < -0.16).forEach(c => { c.rotation.x = PI; }); for (const [x, z] of [[-0.35, -0.15], [-0.35, 0.15], [0.35, -0.15], [0.35, 0.15]]) body.add(box(0.12, 0.42, 0.12, cs[(x > 0 ? 1 : 3)], x, -0.46, z)); const tl = box(0.06, 0.3, 0.06, 0xff8a2a, -0.58, 0.05, 0); tl.rotation.z = 0.6; body.add(tl); if (o.tag) { const t = nameTag('RAUL', 0.36, 0.23); t.position.set(0, 0, 0.25); body.add(t); } g.scale.setScalar(o.s ?? 1); g.userData.body = body; return g; }
function swingSet10(W, x = 0, z = -0.6) { const g = new THREE.Group(); g.position.set(x, 0, z); for (const sx of [-2.0, 2.0]) { for (const dz of [-0.4, 0.4]) { const p = box(0.12, 3.9, 0.12, 0x7a4f2a, sx, 1.9, dz); p.rotation.x = dz > 0 ? -0.1 : 0.1; g.add(p); } } g.add(box(4.3, 0.14, 0.14, 0x7a4f2a, 0, 3.8, 0)); W.scene.add(g); return g; }
function partyYard(W, o = {}) { outside(W.scene); swingSet10(W); const r = rng(2); for (let i = 0; i < 9; i++) { const b = blob(0.28, [0xff6fb5, 0xffd21f, 0x6ad36a, 0x3bb0ff][i % 4], -5 + i * 1.25, 3.2 + r() * 0.6, -4.5, 1); W.scene.add(b); W.scene.add(box(0.01, 1.2, 0.01, 0xffffff, -5 + i * 1.25, 2.4, -4.5)); } const bn = sign9('HAPPY 7TH HARPER', 3.6, 0.6, '#ff6fb5', '#ffffff'); bn.position.set(0, 4.6, -3.2); W.scene.add(bn); W.scene.add(box(1.6, 0.9, 0.9, 0xffffff, 3.4, 0.45, -1.8)); W.scene.add(cyl(0.3, 0.3, 0.35, 0xff6fb5, 12, 3.4, 1.07, -1.8)); }
// hang raul from the swing set: returns update(t, swing)
function hangRaul(W, R, y = 2.3, x = 0, z = -0.6) { const piv = new THREE.Group(); piv.position.set(x, 3.75, z); W.scene.add(piv); const rope = box(0.03, 3.75 - y - 0.25 * R.scale.y, 0.03, 0xeeeeee, 0, -(3.75 - y - 0.25 * R.scale.y) / 2, 0); piv.add(rope); R.position.set(0, y - 3.75, 0); piv.add(R); return (t, a = 0.1, sp = 3) => { piv.rotation.z = sin(t * sp) * a; piv.rotation.x = sin(t * sp * 0.7) * a * 0.5; }; }
const stick10 = (len = 1.0) => { const s = box(0.06, len, 0.06, 0x9a6a3a); s.position.y = -len / 2; const g = new THREE.Group(); g.add(s); return g; };
const bat10 = () => { const g = new THREE.Group(); const c = cyl(0.07, 0.04, 1.0, 0xc8945a, 8, 0, -0.55, 0); g.add(c); return g; };
const pnLab = (W, t) => L10(W, t, '#c2185b');
const pn = {
  intro: (mode) => S9({ set: W => { partyYard(W); pnLab(W, mode === 'seven' ? 'AGE 7' : ''); }, ex: [[() => youPN(), [1.0, 0.6, -0.3], 'smug']], you: () => harper10({ tag: true }), at: [-0.3, 1.0, 0.25], pose: 'happy', upd: (t, d, c) => { if (mode === 'seven') cheer9([c.P], t); }, cam: cam10([0.4, 2.3, 6.6], [0.35, 1.45, 0.4], 0.5) }),
  carry: S9({ set: W => { partyYard(W); }, you: () => youPN(), at: [-2, 1.2, 0.9], props: (W, c) => { const R = raul10({ s: 0.9 }); R.position.set(0, 2.9, 0.1); c.P.g.add(R); c.R = R; }, pose: 'walk happy', upd: (t, d, c) => { c.P.g.position.x = lerp(-2.2, 0.2, t / d); c.P.lArm.rotation.set(0, 0, -2.9); c.P.rArm.rotation.set(0, 0, 2.9); }, cam: (t, d, c, W) => { const x = c.P.g.position.x; look(W.camera, [x + 0.6, 2.4, 7.2], [x, 2.1, 1.2]); } }),
  raul: (mode) => S9({ set: W => { partyYard(W); const R = raul10({ tag: mode === 'name' }); const sw = hangRaul(W, R); if (mode === 'donkey') pnLab(W, 'DONKEY'); return { R, sw }; }, upd: (t, d, c) => c.sw(t, 0.08, 2), cam: cam10([1.0, 2.6, 4.4], [0.3, 2.45, -0.6], 0.5) }),
  kids: (mode) => S9({ set: W => { partyYard(W); const R = raul10(); const sw = hangRaul(W, R); const ks = []; const r = rng(4); for (let i = 0; i < 41; i++) { const K = kid10(i, { hat: true }); const a = (i / 41) * PI * 2, rr = 1.6 + (i % 3) * 0.55; K.g.position.set(Math.cos(a) * rr * 1.3, 0, -0.6 + sin(a) * rr); K.g.rotation.y = Math.atan2(-Math.cos(a), -sin(a)); if (i % 3 === 0) holdIn(K, stick10(), 'rArm', -0.1, 0.05); W.scene.add(K.g); ks.push(K); } if (mode === 'n') pnLab(W, '41 KIDS'); if (mode === 'hours') pnLab(W, '2 HOURS'); return { R, sw, ks }; }, upd: (t, d, c) => { c.sw(t, mode === 'n' ? 0.05 : 0.35, 7); c.ks.forEach((K, i) => { if (i % 3 === 0) { K.rArm.rotation.x = -2.6 + Math.abs(sin(t * 9 + i)) * 2.0; } else cheer9([K], t + i); K.g.position.y = 0; }); }, cam: mode === 'n' ? cam10([0, 5.6, 9.0], [0, 1.0, -0.6], 0.6) : cam10([1.6, 3.0, 5.0], [0, 1.8, -0.6], 0.5) }),
  safe: S9({ set: W => { partyYard(W); const R = raul10(); const sw = hangRaul(W, R); const r = rng(5); for (let i = 0; i < 14; i++) { const s = box(0.06, 0.4 + r() * 0.3, 0.06, 0x9a6a3a, (r() - 0.5) * 3, 0.04, 0.4 + (r() - 0.5) * 1.6); s.rotation.set(PI / 2, r() * 6, 0); W.scene.add(s); } pnLab(W, 'NOT A SCRATCH'); return { R, sw }; }, ex: [[() => kid10(1), [-0.9, 0.9, 0.3], 'sad sit'], [() => kid10(2), [0.9, 1.0, -0.3], 'sad sit'], [() => kid10(5), [0.1, 1.5, 0], 'sad sit']], upd: (t, d, c) => { c.sw(t, 0.03, 2); c.ex.forEach(e => { e.P.g.position.y = -0.3; }); }, cam: cam10([0.4, 2.4, 5.2], [0, 1.6, -0.2], 0.5) }),
  climb: S9({ set: W => { partyYard(W); const R = raul10({ s: 2.2 }); R.position.set(0, 1.25, -0.6); R.rotation.y = PI / 2; W.scene.add(R); pnLab(W, 'GOING IN'); return { R }; }, you: () => youPN(), at: [0, 1.4, 0, 1.0], pose: '', upd: (t, d, c) => { c.P.g.rotation.x = -PI / 2; c.P.g.position.z = lerp(1.6, 1.3, clamp(t / d)); c.P.lLeg.rotation.x = sin(t * 14) * 0.5; c.P.rLeg.rotation.x = -sin(t * 14) * 0.5; c.R.userData.body.rotation.z = sin(t * 12) * 0.03; }, cam: cam10([3.2, 2.6, 4.6], [0, 1.1, 0.2], 0.5) }),
  hang: (mode) => S9({ set: W => { partyYard(W); const R = raul10({ s: 2.0 }); const sw = hangRaul(W, R, 2.0); if (mode === 'inside') pnLab(W, 'FROM THE INSIDE'); return { R, sw }; }, upd: (t, d, c) => { c.sw(t, 0.06, 2); c.R.userData.body.position.set(sin(t * 23) * 0.03, sin(t * 19) * 0.03, 0); c.R.userData.body.scale.set(1 + sin(t * 17) * 0.03, 1 - sin(t * 17) * 0.03, 1); }, cam: cam10([0.6, 2.2, 7.0], [0, 2.0, -0.6], 0.6) }),
  dark: (mode) => S9({ w: { sky: 0x110a18, hemi: 0.35, sun: 0.0, fog: false }, set: W => { W.scene.background = new THREE.Color(mode === 'grape' ? 0x2a0a3a : 0x0a0a10); const l = new THREE.PointLight(mode === 'grape' ? 0xb05be0 : 0x8888ff, 6, 6); l.position.set(0.4, 2.8, 1.6); W.scene.add(l); if (mode === 'grape') pnLab(W, 'GRAPE', '#7b1fa2'); }, you: () => { const P = youPN(); eyeWhites(P); return P; }, at: [0, 0, 0], pose: mode === 'grape' ? 'sad' : 'gasp', upd: (t, d, c) => { c.P.g.rotation.z = sin(t * 2) * 0.05; c.P.lArm.rotation.z = -0.3; c.P.rArm.rotation.z = 0.3; }, cam: 'face', r0: 2.8, r1: 2.2 }),
  unaware: S9({ set: W => { partyYard(W); const R = raul10({ s: 2.0 }); const sw = hangRaul(W, R, 2.0); const ks = []; for (let i = 0; i < 9; i++) { const K = kid10(i, { hat: true }); K.g.position.set(-2.4 + (i % 5) * 1.2, 0, 1.4 + Math.floor(i / 5) * 0.9); K.g.rotation.y = PI; holdIn(K, stick10(), 'rArm', -0.1, 0.05); W.scene.add(K.g); ks.push(K); } pnLab(W, '?'); return { R, sw, ks }; }, upd: (t, d, c) => { c.sw(t, 0.06, 2); c.R.userData.body.position.set(sin(t * 23) * 0.03, 0, 0); c.ks.forEach((K, i) => { K.rArm.rotation.x = -0.6 + sin(t * 3 + i) * 0.2; K.g.position.y = 0; }); }, cam: cam10([0.6, 2.6, 7.6], [0, 1.7, -0.4], 0.5) }),
  harper: (mode) => S9({ set: W => { partyYard(W); const R = raul10({ s: 2.0 }); const sw = hangRaul(W, R, 2.0); if (mode === 'bat') pnLab(W, 'BASEBALL BAT'); return { R, sw }; }, you: () => harper10(), at: [0.1, 1.4, PI * 0.85], props: (W, c) => { if (mode !== 'turn') c.bat = holdIn(c.P, bat10(), 'rArm', -0.1, 0.05); }, pose: mode === 'turn' ? 'angry' : 'angry', upd: (t, d, c) => { c.sw(t, 0.05, 2); if (c.bat) { c.P.rArm.rotation.x = -2.9; c.bat.rotation.x = 0.3; } else { c.P.lArm.rotation.z = -0.4; c.P.rArm.rotation.z = 0.4; } }, cam: (t, d, c, W) => { if (mode === 'turn') camFace(W, c.P, t, d, { r0: 2.4, r1: 1.9, ang: 0.3 }); else look(W.camera, [1.4, 1.9, 4.8], [0.1, 1.6, 0.4]); } }),
  smash: S9({ set: W => { partyYard(W); const R = raul10({ s: 2.0 }); const sw = hangRaul(W, R, 2.0); const cr = rain10(W, 120, { area: 2.4, top: 3.2, cz: -0.6, speed: 1.2 }); return { R, sw, cr }; }, you: () => harper10(), at: [0.1, 1.2, PI * 0.85], props: (W, c) => { c.bat = holdIn(c.P, bat10(), 'rArm', -0.1, 0.05); }, pose: 'angry', upd: (t, d, c) => { c.P.rArm.rotation.x = lerp(-2.9, -0.6, clamp(t / 0.25)); c.bat.rotation.x = 0.3; const k = clamp((t - 0.25) / 0.5); c.R.userData.body.children.forEach((p, i) => { p.position.y += (i % 2 ? 1 : -1) * k * 0.004; p.rotation.z += (i % 3 - 1) * k * 0.01; }); c.R.userData.body.position.y = -k * 1.5; c.R.userData.body.rotation.z = k * 0.8; c.cr(t); return { flash: Math.max(0, 0.8 - t * 3) }; }, cam: cam10([1.6, 2.2, 5.6], [0, 1.7, -0.2], 0.4) }),
  candy: S9({ set: W => { partyYard(W); swingSet10(W); scatter10(W, 140, { area: 2.5, cz: 0.2 }); const cr = rain10(W, 90, { area: 2.6, top: 4.5, cz: 0.2 }); const ks = []; for (let i = 0; i < 8; i++) { const K = kid10(i, { hat: true }); K.g.position.set(-2.6 + i * 0.75, 0, 1.2 + (i % 2) * 0.6); K.g.rotation.y = (i % 2 ? 0.3 : -0.3); W.scene.add(K.g); ks.push(K); } pnLab(W, 'CANDY!'); return { cr, ks }; }, upd: (t, d, c) => { c.cr(t); cheer9(c.ks, t); }, cam: cam10([0.3, 2.6, 7.0], [0, 1.4, 0.4], 0.5) }),
  fall: (mode) => S9({ set: W => { partyYard(W); scatter10(W, 160, { area: 2.5, cz: 0.2 }); if (mode === 'worms') pnLab(W, '400 GUMMY WORMS'); }, you: () => youPN({ worms: mode === 'worms' }), at: [0, 0.4, 0, 0.25], pose: mode === 'worms' ? 'sad' : 'shock', upd: (t, d, c) => { c.P.g.rotation.x = -PI / 2; c.P.g.position.y = mode === 'out' ? Math.max(0.25, 2.2 - t * 6) : 0.25; c.P.lArm.rotation.z = -0.6; c.P.rArm.rotation.z = 0.6; }, cam: cam10([0.7, 4.6, 2.6], [0, 0.3, -0.5], 0.4) }),
  prize: (mode) => S9({ set: W => { partyYard(W); scatter10(W, 120, { area: 2.5, cz: 0.2 }); const ks = []; for (let i = 0; i < 10; i++) { const K = kid10(i, { hat: true }); const a = (i / 10) * PI * 2; K.g.position.set(Math.cos(a) * 1.25, 0, 0.5 + sin(a) * 0.9); K.g.rotation.y = Math.atan2(-Math.cos(a), -sin(a) * 0.9); W.scene.add(K.g); ks.push(K); } if (mode === 'prize') pnLab(W, 'THE PRIZE'); return { ks }; }, you: () => youPN({ worms: true }), at: [0, 0.5, 0], pose: 'shock', upd: (t, d, c) => { if (mode === 'prize') cheer9(c.ks, t); else c.ks.forEach((K, i) => { K.lArm.rotation.x = K.rArm.rotation.x = -1.5 + sin(t * 12 + i) * 0.3; K.g.position.y = 0; c.P.g.position.x = sin(t * 9) * 0.06; }); }, cam: cam10([0.4, 3.0, 5.0], [0, 1.4, 0.4], 0.5) }),
  happy: (mode) => S9({ set: W => { partyYard(W); scatter10(W, 120, { area: 2.5, cz: 0.2 }); const hs = floatHearts(W, 5, 0, 1.6, 0.8, 0.5); const cf = mode === 'best' ? confetti(W, 70, 3, 5) : null; if (mode === 'best') pnLab(W, 'BEST BIRTHDAY EVER'); return { hs, cf }; }, ex: mode === 'best' ? [[() => youPN({ worms: true }), [1.0, 0.2, -0.3], 'sad']] : [], you: () => harper10(), at: [-0.1, 0.8, 0.15], pose: 'happy', upd: (t, d, c) => { cheer9([c.P], t); c.hs(t); if (c.cf) c.cf(t); }, cam: mode === 'best' ? cam10([0.4, 2.0, 5.6], [0.4, 1.3, 0.4], 0.5) : cam10([0.1, 1.5, 3.4], [-0.1, 1.1, 0.8], 0.4) }),
  two: (mode) => S9({ set: W => { partyYard(W); scatter10(W, 120, { area: 2.5, cz: 0.2 }); const b = bubble('2'); b.position.set(0.5, 1.62, 0.8); b.scale.setScalar(0.45); W.scene.add(b); if (mode === 'two') pnLab(W, 'NEXT YEAR: 2 OF YOU'); else pnLab(W, 'NEXT YEAR'); }, you: () => harper10(), at: [-0.1, 0.8, 0.15], pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.set(0, 0, 2.7); }, cam: cam10([0.3, 1.6, 3.6], [0.1, 1.3, 0.8], 0.4) }),
  final: S9({ set: W => { partyYard(W); scatter10(W, 120, { area: 2.5, cz: 0.2 }); }, you: () => youPN({ worms: true }), at: [0, 0.8, 0], pose: 'sad', cam: 'face', r0: 3.6, r1: 2.6 }),
};
videos.pinata = [
  { at: 0, build: pn.intro('') }, { at: 1, build: pn.intro('seven') }, { at: 2, build: pn.carry }, { at: 3, build: pn.raul('donkey') }, { at: 4, build: pn.raul('name') },
  { at: 5, build: pn.kids('n') }, { at: 6, build: pn.kids('hit') }, { at: 7, build: pn.kids('hours') }, { at: 8, build: pn.safe },
  { at: 11, build: push8(W => partyYard(W), () => youPN(), [0, 2.2, 0.2]) }, { at: 14, build: pn.climb }, { at: 15, build: pn.hang('') }, { at: 16, build: pn.hang('inside') },
  { at: 17, build: pn.dark('') }, { at: 18, build: pn.dark('grape') }, { at: 19, build: pn.unaware }, { at: 21, build: pn.harper('turn') }, { at: 22, build: pn.harper('bat') },
  { at: 24, build: pn.smash }, { at: 25, build: pn.candy }, { at: 26, build: pn.fall('out') }, { at: 27, build: pn.fall('worms') }, { at: 29, build: pn.prize('prize') }, { at: 31, build: pn.prize('pull') },
  { at: 33, build: pn.happy('') }, { at: 34, build: pn.happy('best') }, { at: 35, build: pn.two('next') }, { at: 36, build: pn.two('two') }, { at: 37, build: pn.final },
];

/* =========================== CLAW MACHINE / LORRAINE + MARVIN (batch 10, start at the ending) =========================== */
function youCL() { const P = person({ shirt: 0xd9342b, pants: 0x2a3a5a, hair: 0xe8c84a, skin: 0xf6dcc0, shoe: 0xffffff, brow: 0xc8a83a }); P.head.add(box(0.36, 0.07, 0.05, 0xc8a83a, 0, 0.2, 0.31)); P.torso.add(box(0.5, 0.25, 0.1, 0xb02a22, 0, 0.25, 0.21)); P.head.add(box(0.66, 0.12, 0.3, 0xe8c84a, 0, 0.55, 0.18)); return P; }
function marvin10() { const P = person({ shirt: 0xf2f2f2, pants: 0x333333, hair: 0x888888, skin: 0xe0ac69, shoe: 0x222222, brow: 0x666666 }); P.torso.add(box(0.74, 0.6, 0.44, 0x2a6a4a, 0, 0.5, 0)); P.torso.add(box(0.22, 0.1, 0.05, 0xd9342b, 0, 0.78, 0.23)); P.head.add(box(0.36, 0.08, 0.05, 0x777777, 0, 0.21, 0.31)); tag9(P.torso, 'MARVIN', 0.15, 0.45, 0.225, 0.34, 0.2); return P; }
function lorraine10(o = {}) { const g = new THREE.Group(); const C = 0x9b59d0, D = 0x6a2a9a; g.add(box(0.5, 0.32, 0.3, C, 0, 0.36, 0)); for (const [x, z] of [[-0.18, -0.1], [-0.18, 0.1], [0.18, -0.1], [0.18, 0.1]]) g.add(box(0.08, 0.22, 0.08, C, x, 0.11, z)); const nk = box(0.12, 0.55, 0.12, C, 0.2, 0.75, 0); nk.rotation.z = -0.2; g.add(nk); const hd = new THREE.Group(); hd.position.set(0.28, 1.05, 0); g.add(hd); hd.add(box(0.3, 0.18, 0.18, C, 0.05, 0, 0)); for (const z of [-0.05, 0.05]) hd.add(box(0.03, 0.1, 0.03, D, -0.04, 0.13, z)); for (const z of [-0.09, 0.09]) { const e = box(0.04, 0.05, 0.01, 0x111111, 0.1, 0.04, z > 0 ? 0.095 : -0.095); hd.add(e); } const r = rng(3); for (let i = 0; i < 10; i++) g.add(box(0.08, 0.08, 0.01, D, -0.2 + r() * 0.4, 0.26 + r() * 0.18, 0.155)); if (o.tag) { const t = nameTag('LORRAINE', 0.34, 0.2); t.position.set(-0.05, 0.36, 0.16); g.add(t); } g.scale.setScalar(o.s ?? 1); g.rotation.y = -0.5; return g; }
function arcade10(W) { W.scene.background = new THREE.Color(0x1e1236); W.scene.add(box(30, 0.2, 30, 0x2a1a4a, 0, -0.1, 0)); for (let x = -8; x <= 8; x += 1) W.scene.add(box(0.5, 0.01, 0.5, 0x3a2a6a, x, 0.005, (x % 2) * 0.5)); W.scene.add(box(30, 9, 0.2, 0x2a1a4a, 0, 4.5, -5)); const cs = [0xff3b6b, 0x3bb0ff, 0x6ad36a, 0xffd21f]; for (let i = 0; i < 6; i++) { const x = -6 + i * 2.4; if (Math.abs(x) < 1.6) continue; const c = new THREE.Group(); c.position.set(x, 0, -3.8); c.add(box(1.4, 2.8, 1.0, 0x1a1a2a, 0, 1.4, 0)); const s = box(1.1, 0.8, 0.05, cs[i % 4], 0, 2.0, 0.51); s.material = basic9(cs[i % 4]); c.add(s); W.scene.add(c); } const sg = sign9('PRIZE ZONE', 3.4, 0.6, '#ff3b6b', '#ffffff'); sg.position.set(0, 4.6, -4.85); W.scene.add(sg); }
function clawMachine10(W, o = {}) { const g = new THREE.Group(); W.scene.add(g); g.add(box(2.4, 1.0, 2.0, 0xff3b6b, 0, 0.5, 0)); g.add(box(2.5, 0.5, 2.1, 0xff3b6b, 0, 3.85, 0)); for (const x of [-1.17, 1.17]) for (const z of [-0.97, 0.97]) g.add(box(0.08, 2.6, 0.08, 0xffd21f, x, 2.3, z)); const gm = new THREE.MeshLambertMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.14, depthWrite: false }); for (const [w, d, x, z] of [[2.36, 0.02, 0, 1.0], [2.36, 0.02, 0, -1.0], [0.02, 1.96, 1.2, 0], [0.02, 1.96, -1.2, 0]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 2.6, d), gm); p.position.set(x, 2.3, z); g.add(p); } const sg = sign9('CLAW-O-RAMA', 2.0, 0.36, '#ffd21f', '#d9342b'); sg.position.set(0, 3.85, 1.07); g.add(sg); g.add(box(0.6, 0.45, 0.05, 0x111111, 0.6, 0.35, 1.01)); g.add(box(0.1, 0.3, 0.1, 0x111111, -0.5, 1.15, 1.2)); g.add(blob(0.1, 0xd9342b, -0.5, 1.32, 1.2)); g.add(box(0.8, 0.08, 0.35, 0x222222, -0.4, 1.0, 1.15)); if (!o.empty) { const r = rng(7); for (let i = 0; i < 26; i++) { const x = -1.0 + r() * 2.0, z = -0.8 + r() * 1.6; if (o.room && x < 0.3 && z > -0.5) continue; W.scene.add(blob(0.22, [0xff6fb5, 0x3bb0ff, 0x6ad36a, 0xffd21f, 0xff8a2a][i % 5], x, 1.15 + r() * 0.15, z, 1)); } } const cl = new THREE.Group(); W.scene.add(cl); const rod = box(0.05, 1, 0.05, 0xcccccc); cl.add(rod); const hd = new THREE.Group(); cl.add(hd); hd.add(box(0.26, 0.18, 0.26, 0xdddddd, 0, 0, 0)); const pr = [0, 1, 2].map(i => { const p = new THREE.Group(); p.rotation.y = i * PI * 2 / 3; hd.add(p); const a = new THREE.Group(); a.position.set(0, -0.08, 0.1); p.add(a); a.add(box(0.04, 0.32, 0.04, 0xbbbbbb, 0, -0.16, 0)); return a; }); const set = (x, y, z, open = 0.5) => { hd.position.set(x, y, z); rod.position.set(x, (3.6 + y) / 2, z); rod.scale.y = Math.max(0.01, 3.6 - y); pr.forEach(a => a.rotation.x = -open); }; set(0, 3.2, 0); return { g, set, hd }; }
function quarters10(W, n, x, z, y = 1.04) { for (let i = 0; i < n; i++) { const q = cyl(0.06, 0.06, 0.02, 0xd8d8d8, 10, x + (i % 3) * 0.13 + ((i / 3 | 0) % 2) * 0.06, y + 0.02 * Math.floor(i / 9), z + ((i / 3 | 0) % 3) * 0.13); W.scene.add(q); } }
const clLab = (W, t) => L10(W, t, '#7b1fa2');
const inMachineAt = [-0.35, 0.05, 0.1, 1.0];
const sitIn = (P) => { P.sit(); P.g.position.y = 1.0 - 0.8; P.lArm.rotation.x = P.rArm.rotation.x = -0.6; };
const cl = {
  home: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W, { room: true }); const L = lorraine10({ tag: true }); L.position.set(0.45, 1.0, 0.1); W.scene.add(L); const lp = new THREE.Group(); lp.position.set(-0.95, 1.0, -0.7); lp.add(cyl(0.08, 0.1, 0.05, 0xd9b84a, 8, 0, 0.03, 0)); lp.add(cyl(0.02, 0.02, 0.45, 0xd9b84a, 6, 0, 0.25, 0)); const sh = cyl(0.1, 0.18, 0.2, 0xfff0a8, 8, 0, 0.55, 0); sh.material = basic9(0xffe78a); lp.add(sh); W.scene.add(lp); if (mode === 'home') clLab(W, 'HOME SWEET HOME'); const hs = mode === 'love' ? floatHearts(W, 5, 0.1, 2.9, 0.2, 0.5) : null; return { M, hs }; }, you: youCL, at: inMachineAt, pose: mode === 'love' ? 'happy' : 'smug', upd: (t, d, c) => { sitIn(c.P); if (mode === 'love') { c.P.rArm.rotation.set(-0.9, 0, -0.9); c.P.head.rotation.z = -0.15; c.hs(t); } c.M.set(0.6, 3.3, -0.3); }, cam: cam10([0.3, 2.4, 5.2], [0, 1.9, 0], 0.5) }),
  rewind: S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); clawMachine10(W); }, you: youCL, at: [0, 3, PI], pose: 'walk', upd: (t, d, c) => { c.P.g.position.z = lerp(1.6, 4.2, t / d); walkCycle(c.P, -t * 2, 9, 0.6); return { rewind: true, tint: 'rgba(40,60,120,0.2)' }; }, cam: cam10([1.2, 2.8, 8.2], [0, 1.6, 1.2], 0.3) }),
  enter: S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); clawMachine10(W); clLab(W, 'ARCADE'); }, you: youCL, at: [1.5, 4.5, PI + 0.3], pose: 'walk happy', upd: (t, d, c) => { c.P.g.rotation.y = PI * 0.9; c.P.g.position.z = lerp(4.6, 2.8, t / d); c.P.g.position.x = lerp(1.8, 0.9, t / d); }, cam: cam10([2.6, 2.8, 8.4], [0.4, 1.8, 1.0], 0.4) }),
  giraffe: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W); const L = lorraine10({ tag: mode === 'name' }); L.position.set(0.1, 1.3, 0.35); W.scene.add(L); if (mode === 'purple') clLab(W, 'PURPLE'); return { M, L }; }, upd: (t, d, c) => { c.M.set(-0.6, 3.2, -0.3); c.L.rotation.y = -0.5 + sin(t * 1.5) * 0.08; }, cam: mode === 'wide' ? cam10([0.6, 2.8, 6.0], [0, 2.0, 0], 0.5) : cam10([0.5, 2.3, 3.1], [0.2, 2.0, 0.3], 0.4) }),
  spend: S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W); const L = lorraine10(); L.position.set(0.1, 1.3, 0.35); W.scene.add(L); quarters10(W, 54, 0.3, 1.25, 1.0); clLab(W, '$86 IN QUARTERS'); return { M }; }, you: youCL, at: [-0.4, 1.75, PI], pose: 'angry', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.2 + sin(t * 10) * 0.15; c.M.set(sin(t * 2) * 0.6, 3.2, 0); }, cam: cam10([2.2, 2.9, 4.4], [-0.1, 1.8, 1.1], 0.4) }),
  touch: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W); const L = lorraine10(); L.position.set(0.1, 1.3, 0.35); W.scene.add(L); if (mode === 'gently') clLab(W, 'GENTLY'); return { M }; }, upd: (t, d, c) => { const k = mode === 'down' ? ease(clamp(t / (d * 0.8))) : 1 - ease(clamp(t / (d * 0.8))); c.M.set(0.2, lerp(3.2, 2.35, k), 0.3, mode === 'down' ? 0.6 : 0.05); }, cam: cam10([0.5, 2.5, 3.4], [0.15, 2.2, 0.3], 0.4) }),
  grandma: S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W); quarters10(W, 27, 0.3, 1.25, 1.0); clLab(W, 'LIKE A GRANDMA'); return { M }; }, you: youCL, at: [-0.4, 1.9, PI * 0.85], pose: 'angry', upd: (t, d, c) => { c.P.g.rotation.y = 0.2; c.P.lArm.rotation.z = -0.5; c.P.rArm.rotation.z = 0.5 + sin(t * 9) * 0.2; c.P.g.position.y = Math.abs(sin(t * 7)) * 0.1; }, cam: 'face', r0: 3.2, r1: 2.5 }),
  crawl: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); clawMachine10(W); clLab(W, mode === 'door' ? 'PRIZE DOOR' : ''); }, you: youCL, at: [0.6, 2.9, 0, 0.3], pose: '', upd: (t, d, c) => { c.P.g.rotation.x = -PI / 2; c.P.g.position.z = lerp(3.4, 2.9, clamp(t / d)); c.P.lLeg.rotation.x = sin(t * 12) * 0.4; c.P.rLeg.rotation.x = -sin(t * 12) * 0.4; c.P.g.position.y = 0.32 + sin(t * 12) * 0.02; }, cam: cam10([3.0, 2.0, 4.8], [0.4, 0.6, 1.8], 0.4) }),
  got: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W, { room: true }); M.set(0.8, 3.3, -0.5); if (mode === 'stuck') clLab(W, 'NO WAY OUT'); }, you: youCL, at: [-0.1, 0.3, 0, 1.0], props: (W, c) => { if (mode === 'hug') { const L = lorraine10({ s: 1.0 }); L.rotation.y = -0.3; L.position.set(0.42, 0.85, 0.35); c.P.g.add(L); c.P.g.userData.L = L; } }, pose: mode === 'hug' ? 'happy' : 'shock', upd: (t, d, c) => { if (mode === 'hug') { c.P.lArm.rotation.set(-1.2, 0, 0.3); c.P.rArm.rotation.set(-1.2, 0, -0.3); } else { c.P.lArm.rotation.set(-1.6, 0, 0.3); c.P.rArm.rotation.set(-1.6, 0, -0.3); c.P.g.position.z = 0.55; } }, cam: cam10([0.3, 2.6, 4.6], [0, 2.3, 0.4], 0.4) }),
  marvin: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); W.scene.add(box(2.6, 1.1, 0.7, 0x3a2a1a, 0, 0.55, 0.6)); W.scene.add(sign9('NO REFUNDS', 1.4, 0.35, '#ffffff', '#d9342b').translateX(0).translateY(2.8).translateZ(-0.3)); if (mode === 'no') clLab(W, "DOESN'T HELP"); }, you: marvin10, at: [0, 0, 0], pose: mode === 'no' ? 'smug' : 'talk', upd: (t, d, c) => { c.P.lArm.rotation.set(-0.9, 0, 0.7); c.P.rArm.rotation.set(-0.9, 0, -0.7); if (mode === 'no') c.P.head.rotation.y = sin(t * 5) * 0.3; }, cam: cam10([0.4, 2.4, 3.8], [0, 2.0, 0], 0.4) }),
  kids: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W, { room: true }); const s = sign9('GRAB A GUY 50¢', 1.8, 0.4, '#ffffff', '#d9342b'); s.position.set(0, 4.45, 1.0); W.scene.add(s); quarters10(W, 6, 0.3, 1.25, 1.0); const ks = [0, 1, 2].map(i => { const K = kid10(i); K.g.position.set(-0.8 + i * 0.6, 0, 1.7 + (i % 2) * 0.3); K.g.rotation.y = PI; W.scene.add(K.g); return K; }); if (mode === 'two') clLab(W, '2 QUARTERS'); return { M, ks }; }, you: youCL, at: inMachineAt, pose: 'gasp', upd: (t, d, c) => { sitIn(c.P); c.M.set(-0.35 + sin(t * 2) * 0.4, 3.2, 0.1); cheer9(c.ks, t); }, cam: cam10([0.6, 2.8, 6.0], [0, 1.8, 0.6], 0.5) }),
  ear: (mode) => S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); const M = clawMachine10(W, { room: true }); if (mode === 'gently') clLab(W, 'GENTLY'); return { M }; }, you: youCL, at: inMachineAt, pose: mode === 'drop' ? 'shock' : 'gasp', upd: (t, d, c) => { sitIn(c.P); const h = headPos(c.P); if (mode === 'down') c.M.set(h.x + 0.33, lerp(3.3, h.y + 0.1, ease(clamp(t / (d * 0.8)))), h.z, 0.6); else if (mode === 'gently') { c.P.g.position.y += ease(clamp(t / d)) * 0.25; c.P.head.rotation.z = -0.2; const h2 = headPos(c.P); c.M.set(h2.x + 0.33, h2.y + 0.1, h2.z, 0.1); } else { const f = clamp((t - 0.25) / 0.4); c.P.g.position.y += 0.25 * (1 - f); c.M.set(h.x + 0.33, h.y + 0.35 + 0.25, h.z, 0.7); } }, cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.4, r1: 2.8, ang: 0.15 }) }),
  money: S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); W.scene.add(box(2.6, 1.1, 0.7, 0x3a2a1a, 0, 0.55, 0.6)); quarters10(W, 90, -0.8, 0.4, 1.1); const cr = rain10(W, 60, { area: 1.4, top: 4, cz: 0.4, cols: [0xd8d8d8, 0xcfcfcf], s: 0.12 }); clLab(W, '$900'); return { cr }; }, you: marvin10, at: [0, 0, 0], pose: 'happy armsup', upd: (t, d, c) => c.cr(t), cam: cam10([0.4, 2.5, 4.4], [0, 2.0, 0], 0.4) }),
  jetski: S9({ w: { sky: 0x8fd0ff }, set: W => { const wa = box(60, 0.2, 60, 0x2a8ad9, 0, -0.1, 0); W.scene.add(wa); W.scene.add(sunSprite()); const js = new THREE.Group(); js.add(box(0.9, 0.45, 2.2, 0xffd21f, 0, 0.25, 0)); js.add(box(0.7, 0.2, 0.9, 0x222222, 0, 0.55, -0.2)); js.add(box(0.8, 0.1, 0.1, 0x222222, 0, 0.95, 0.6)); js.add(box(0.1, 0.4, 0.1, 0x222222, 0, 0.75, 0.6)); W.scene.add(js); const r = rng(2); const sp = []; for (let i = 0; i < 20; i++) { const s = box(0.1, 0.1, 0.1, 0xffffff); s.userData.s = [r(), r()]; W.scene.add(s); sp.push(s); } clLab(W, 'JET SKI'); return { js, sp }; }, you: marvin10, at: [0, -0.1, 0, 0.25], pose: 'happy', upd: (t, d, c) => { c.P.sit(); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.3; c.js.position.y = sin(t * 6) * 0.06; c.P.g.position.y = -0.3 + c.js.position.y; c.js.rotation.z = c.P.g.rotation.z = sin(t * 3) * 0.06; c.sp.forEach(s => { const [a, b] = s.userData.s; const k = (t * 1.5 + a) % 1; s.position.set((b - 0.5) * 1.6, k * 1.2 - k * k * 1.2 + 0.1, -1.2 - k * 2); }); }, cam: cam10([1.6, 2.4, 4.8], [0, 1.4, 0], 0.4) }),
  final: S9({ w: { hemi: 1.7 }, set: W => { arcade10(W); clawMachine10(W, { room: true }); const L = lorraine10(); L.position.set(0.45, 1.0, 0.1); W.scene.add(L); }, you: youCL, at: inMachineAt, pose: 'smug', upd: (t, d, c) => sitIn(c.P), cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.6, r1: 2.4, ang: 0.1 }) }),
};
videos.claw = [
  { at: 0, build: cl.home('home') }, { at: 2, build: cl.rewind }, { at: 3, build: cl.enter }, { at: 4, build: cl.giraffe('wide') }, { at: 6, build: cl.giraffe('name') }, { at: 7, build: cl.giraffe('purple') },
  { at: 8, build: cl.spend }, { at: 10, build: cl.touch('down') }, { at: 12, build: cl.touch('gently') }, { at: 13, build: cl.grandma },
  { at: 14, build: push8(W => { arcade10(W); clawMachine10(W).g.position.z = -2.5; }, youCL, [0, 1.6, 0]) }, { at: 17, build: cl.crawl('') }, { at: 18, build: cl.crawl('door') }, { at: 19, build: cl.got('hug') }, { at: 20, build: cl.got('stuck') },
  { at: 21, build: cl.marvin('') }, { at: 22, build: cl.marvin('no') }, { at: 23, build: cl.kids('') }, { at: 24, build: cl.kids('two') }, { at: 26, build: cl.ear('down') }, { at: 28, build: cl.ear('gently') }, { at: 29, build: cl.ear('drop') },
  { at: 30, build: cl.money }, { at: 32, build: cl.jetski }, { at: 33, build: cl.home('home') }, { at: 35, build: cl.home('love') }, { at: 37, build: cl.final },
];

/* =========================== TREADMILL GUSTAVO / MUFFIN THE CAT (batch 10, time skips) =========================== */
function youTM() { const P = person({ shirt: 0xf28c28, pants: 0x8a8f99, hair: 0x2b1a10, skin: 0x8d5524, shoe: 0x3bb0ff, brow: 0x1a0a05 }); P.head.add(box(0.64, 0.1, 0.64, 0xffffff, 0, 0.5, 0)); for (let i = 0; i < 6; i++) P.head.add(box(0.2, 0.18, 0.2, 0x2b1a10, -0.22 + (i % 3) * 0.22, 0.68, -0.15 + (i / 3 | 0) * 0.3)); return P; }
function pam10() { const P = person({ shirt: 0x6ad36a, pants: 0x222222, hair: 0xd9b84a, skin: 0xf1c27d, shoe: 0xff3b6b, brow: 0xb8983a, bun: true }); P.torso.add(plane(0.4, 0.3, fitTex9('PAM\n#611', 300, 220, '#ffffff', '#111'), 0, 0.45, 0.215, false)); return P; }
// treadmill along x, console at +x; runner stands at local x 0 facing +x
function gustavo10(o = {}) { const g = new THREE.Group(); g.add(box(2.4, 0.22, 1.0, 0x333338, 0, 0.11, 0)); const belt = new THREE.Group(); g.add(belt); const ss = []; for (let i = 0; i < 12; i++) { const s = box(0.08, 0.02, 0.8, 0x55555c, 0, 0.235, 0); belt.add(s); ss.push(s); } g.add(box(2.2, 0.01, 0.84, 0x1a1a1e, 0, 0.226, 0)); for (const z of [-0.45, 0.45]) { const u = box(0.08, 1.3, 0.08, 0xc8c8d0, 1.0, 0.85, z); u.rotation.z = -0.15; g.add(u); g.add(box(0.7, 0.07, 0.07, 0xc8c8d0, 0.75, 1.35, z)); } g.add(box(0.3, 0.5, 1.0, 0x2a2a30, 1.12, 1.55, 0)); const scr = plane(0.42, 0.26, fitTex9(o.speed ?? '14', 300, 190, '#0a2a0a', '#5aff5a'), 1.268, 1.6, 0, false); scr.rotation.y = -PI / 2; scr.position.x = 0.965; g.add(scr); const tg = nameTag('GUSTAVO', 0.42, 0.26); tg.rotation.y = -PI / 2; tg.position.set(0.965, 1.3, 0); g.add(tg); g.userData.run = (t, sp = 6) => ss.forEach((s, i) => { s.position.x = ((i * 0.2 - t * sp) % 2.4 + 2.4) % 2.4 - 1.2; }); g.userData.run(0); if (o.shirts) { const cs = [0xff3b6b, 0x3bb0ff, 0x6ad36a, 0xffd21f, 0xb05be0, 0xffffff, 0xff8a2a]; for (let i = 0; i < o.shirts; i++) { const z = (i % 2 ? 0.45 : -0.45); const sh = new THREE.Group(); sh.position.set(0.55 + (i % 4) * 0.12, 1.32 - (i / 8 | 0) * 0.03, z + (z > 0 ? 0.04 : -0.04)); sh.add(box(0.36, 0.5, 0.04, cs[i % 7], 0, -0.25, 0)); sh.add(box(0.6, 0.16, 0.04, cs[i % 7], 0, -0.05, 0)); sh.rotation.y = PI / 2 + (i % 3 - 1) * 0.15; g.add(sh); } const pile = new THREE.Group(); pile.position.set(1.12, 1.8, 0); for (let i = 0; i < 7; i++) pile.add(box(0.5, 0.06, 0.6, cs[(i + 3) % 7], (i % 2) * 0.03, i * 0.065, 0)); g.add(pile); } if (o.lamp) { const lp = new THREE.Group(); lp.position.set(1.12, o.shirts ? 2.26 : 1.8, 0); lp.add(cyl(0.1, 0.12, 0.05, 0xd9b84a, 8, 0, 0.03, 0)); lp.add(cyl(0.02, 0.02, 0.45, 0xd9b84a, 6, 0, 0.25, 0)); const sh = cyl(0.12, 0.22, 0.24, 0xfff0a8, 8, 0, 0.55, 0); sh.material = basic9(0xffe78a); lp.add(sh); g.add(lp); } return g; }
function gymRoom(W, o = {}) { room(W.scene, 0xd8e8d0, 0xb98a5e); const G = gustavo10(o); G.position.set(o.gx ?? 0, 0, o.gz ?? 0); W.scene.add(G); return { G }; }
const tmLab = (W, t) => L10(W, t, '#1b5e20');
const BIG = (W, t) => t && camLabel(W, t, { bg: '#ffd21f', fg: '#111', size: 0.24, y: 0.55 });
const sideTM = (x = 0.2, y = 2.2, z = 5.0, ty = 1.4, tx = 0.1) => cam10([x, y, z], [tx, ty, 0], 0.5);
const tm = {
  buy: (mode) => S9({ set: W => { const c = gymRoom(W, { speed: mode === 'speeds' ? '1-14' : '0' }); if (mode === 'cost') tmLab(W, '$611'); if (mode === 'speeds') tmLab(W, '14 SPEEDS'); return c; }, you: youTM, at: mode === 'speeds' ? [-1.8, 1.6, 0.3] : [-0.4, 1.1, 0.3], pose: mode === 'name' ? 'happy' : 'smug', upd: (t, d, c) => { if (mode === '') c.P.rArm.rotation.set(0, 0, 2.6); if (mode === 'name') c.P.rArm.rotation.x = -1.4; }, cam: mode === 'speeds' ? cam10([-0.4, 1.9, 1.1], [1.0, 1.55, 0], 0.2) : mode === 'name' ? cam10([-0.3, 2.2, 4.2], [0.3, 1.5, 0], 0.3) : sideTM(0.2, 2.4, 5.6, 1.4) }),
  start: S9({ set: W => { const c = gymRoom(W, { speed: '14' }); tmLab(W, 'SPEED 14'); return c; }, you: youTM, at: [0, 0, PI / 2, 0.22], pose: 'shock', upd: (t, d, c) => { c.G.userData.run(t, 9); runCycle(c.P, t, 30); c.P.g.position.y += 0.22; c.P.g.position.x = -ease(clamp((t - 0.3) / d)) * 1.2; }, cam: sideTM(0.0, 2.0, 4.8, 1.4) }),
  wall: S9({ set: W => { const c = gymRoom(W, { speed: '14', gx: -1.6 }); BIG(W, 'DAY 1'); return c; }, you: youTM, at: [-4.85, 0.6, PI / 2, 0.2], pose: 'shock', upd: (t, d, c, W) => { c.G.userData.run(t, 9); c.P.lArm.rotation.z = -1.4; c.P.rArm.rotation.z = 1.4; c.P.lLeg.rotation.z = -0.3; c.P.rLeg.rotation.z = 0.3; c.P.eyes.forEach(e => e.scale.y = 0.3); if (!c.st) c.st = dizzyStars(W, c.P); c.st(t); }, cam: cam10([-2.6, 2.3, 4.4], [-4.1, 1.6, 0.6], 0.4) }),
  going: S9({ set: W => { const c = gymRoom(W, { speed: '14' }); return c; }, ex: [[youTM, [-2.0, 1.7, 0, 0.2], 'sad']], upd: (t, d, c) => { c.G.userData.run(t, 9); const P = c.ex[0].P; P.g.rotation.x = -PI / 2; P.g.position.y = 0.3; }, cam: cam10([-0.4, 3.0, 4.2], [-1.2, 0.5, 0.2], 0.4) }),
  shirt: (n, mode) => S9({ set: W => { const c = gymRoom(W, { speed: '0', shirts: n, lamp: mode === 'lamp' }); BIG(W, mode === 'day2' ? 'DAY 2' : mode === 'day9' ? 'DAY 9' : ''); if (mode === '31') tmLab(W, '31 SHIRTS'); if (mode === 'lamp') tmLab(W, '+ 1 LAMP'); return c; }, you: n < 3 ? youTM : null, at: [-0.4, 1.2, PI * 0.6], props: (W, c) => { if (c.P && mode !== 'day2') { const sh = new THREE.Group(); sh.add(box(0.36, 0.5, 0.04, 0xffd21f, 0, -0.25, 0)); sh.add(box(0.6, 0.16, 0.04, 0xffd21f, 0, -0.05, 0)); holdIn(c.P, sh, 'rArm', -0.05, 0.1); } }, pose: 'smug', upd: (t, d, c) => { if (c.P) c.P.rArm.rotation.x = mode === 'day2' ? 0 : -1.5; }, cam: n > 2 ? cam10([-1.2, 2.2, 3.6], [0.7, 1.5, 0], 0.4) : sideTM(-0.2, 2.6, 6.0, 1.5) }),
  muffin: (mode) => S9({ set: W => { const c = gymRoom(W, { speed: mode === 'shape' ? '14' : '6', shirts: 31, lamp: true }); const M = cat(0xf2a24a); M.rotation.y = PI / 2; M.position.set(0, 0.24, 0); if (mode === 'name' || mode === 'day40') { M.position.set(-0.5, 0, 1.4); M.rotation.y = 0.4; } c.G.add(M); if (mode === 'shape') { M.scale.set(1.5, 1.5, 1.3); M.add(box(0.28, 0.05, 0.05, 0xff3b6b, 0, 0.47, 0.33)); } if (mode === 'name') { const tg = nameTag('MUFFIN', 0.34, 0.2); tg.position.set(0, 0.3, 0.42); M.add(tg); } if (mode === 'day40') BIG(W, 'DAY 40'); if (mode === 'miles') tmLab(W, '4 MILES A DAY'); if (mode === 'shape') tmLab(W, 'GREAT SHAPE'); c.M = M; return c; }, upd: (t, d, c) => { if (mode === 'name' || mode === 'day40') return; c.G.userData.run(t, mode === 'shape' ? 9 : 4); c.M.position.y = 0.24 + Math.abs(sin(t * (mode === 'shape' ? 22 : 14))) * 0.08; }, cam: mode === 'name' || mode === 'day40' ? cam10([0.2, 1.4, 3.6], [-0.3, 0.5, 0.6], 0.3) : cam10([0.7, 1.6, 3.2], [0.1, 0.6, 0], 0.3) }),
  sell: (mode) => S9({ w: { sky: 0x8fd0ff }, set: W => { outside(W.scene); const h = house(0xe8d0b0); h.position.set(0, 0, -5); W.scene.add(h); const G = gustavo10({ speed: '0' }); G.position.set(0.2, 0, -0.3); W.scene.add(G); const s = sign9(mode === 'day90' ? 'FOR SALE' : '$4', 0.9, 0.5, '#ffffff', '#d9342b'); s.position.set(1.4, 2.3, -0.3); s.rotation.y = -0.3; W.scene.add(s); if (mode === 'day90') BIG(W, 'DAY 90'); if (mode === 'four') tmLab(W, '$4'); return { G }; }, ex: mode === 'pam' ? [[pam10, [1.4, 1.3, -0.6], 'happy']] : [], you: youTM, at: [-0.9, 1.4, 0.4], pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.set(0, 0, 1.2); if (c.ex[0]) { c.ex[0].P.rArm.rotation.x = -1.3; } }, cam: cam10([0.2, 2.7, 8.2], [0.2, 1.4, 0], 0.5) }),
  marathon: S9({ w: { sky: 0x8fd0ff }, set: W => { outside(W.scene, 0x5cc85c, false); W.scene.add(box(4, 0.02, 40, 0x555555, 0, 0.01, 0)); const f = new THREE.Group(); f.position.set(0, 0, -2); for (const x of [-1.9, 1.9]) f.add(box(0.15, 3.4, 0.15, 0xdddddd, x, 1.7, 0)); const bn = sign9('FINISH', 3.6, 0.6, '#d9342b', '#ffffff'); bn.position.y = 3.2; f.add(bn); W.scene.add(f); const cf = confetti(W, 60, 3, 5); const ks = [0, 1, 2, 3].map(i => { const K = person9(i); K.g.position.set(i < 2 ? -2.6 - i * 0.7 : 2.6 + (i - 2) * 0.7, 0, -1.4 + (i % 2) * 0.8); W.scene.add(K.g); return K; }); tmLab(W, 'MARATHON'); return { cf, ks }; }, you: pam10, at: [0, 1.0, 0], pose: 'run happy', upd: (t, d, c) => { c.P.g.position.z = lerp(1.0, -1.5, t / d); c.cf(t); cheer9(c.ks, t); }, cam: cam10([0.6, 2.4, 6.4], [0, 1.6, -0.6], 0.6) }),
  floor: (mode) => S9({ set: W => { room(W.scene, 0xd8e8d0, 0xb98a5e); const r = rng(9); const cs = [0xff3b6b, 0x3bb0ff, 0x6ad36a, 0xffd21f, 0xb05be0, 0xffffff, 0xff8a2a]; for (let i = 0; i < 31; i++) { const s = box(0.5, 0.06, 0.6, cs[i % 7], (r() - 0.5) * 1.4, 0.03 + i * 0.05, -0.6 + (r() - 0.5) * 0.4); s.rotation.y = (r() - 0.5) * 0.6; W.scene.add(s); } W.scene.add(box(0.35, 0.02, 0.35, 0x666666, 0.9, 0.01, -0.6)); if (mode === 'n') tmLab(W, '31 SHIRTS'); if (mode === 'floor') tmLab(W, 'ON THE FLOOR'); }, you: youTM, at: [-1.1, 0.6, 0.4], pose: 'sad', cam: cam10([0.0, 2.6, 5.4], [-0.3, 1.3, -0.2], 0.5) }),
  final: S9({ set: W => { room(W.scene, 0xd8e8d0, 0xb98a5e); }, you: youTM, at: [0, 0.6, 0], pose: 'sad', cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.treadmill = [
  { at: 0, build: tm.buy('') }, { at: 1, build: tm.buy('name') }, { at: 2, build: tm.buy('cost') }, { at: 4, build: tm.buy('speeds') },
  { at: 6, build: push8(W => gymRoom(W), youTM, [-0.8, 1.6, 0.3]) }, { at: 9, build: tm.start }, { at: 10, build: tm.wall }, { at: 12, build: tm.going },
  { at: 13, build: tm.shirt(0, 'day2') }, { at: 14, build: tm.shirt(1, 'hang') }, { at: 15, build: tm.shirt(31, 'day9') }, { at: 17, build: tm.shirt(31, '31') }, { at: 18, build: tm.shirt(31, 'lamp') },
  { at: 19, build: tm.muffin('day40') }, { at: 20, build: tm.muffin('name') }, { at: 21, build: tm.muffin('run') }, { at: 23, build: tm.muffin('miles') }, { at: 24, build: tm.muffin('shape') },
  { at: 26, build: tm.sell('day90') }, { at: 28, build: tm.sell('four') }, { at: 29, build: tm.sell('pam') }, { at: 30, build: tm.marathon },
  { at: 31, build: tm.floor('n') }, { at: 33, build: tm.floor('floor') }, { at: 34, build: tm.final },
];

/* =========================== SELF-CHECKOUT / LANE FOUR (batch 10, normal people vs you) =========================== */
function youCO(o = {}) { const P = person({ shirt: 0x5a3a8a, pants: 0x3a3a3a, hair: 0xb03a1a, skin: 0xf6dcc0, shoe: 0x222222, brow: 0x902a10, longHair: true }); P.head.add(box(0.2, 0.2, 0.2, 0xb03a1a, 0, 0.78, -0.1)); P.torso.add(box(0.1, 0.6, 0.02, 0xffd21f, -0.2, 0.45, 0.215)); if (o.sold) { const s = plane(0.36, 0.2, fitTex9('SOLD', 300, 170, '#ffd21f', '#d9342b'), 0.1, 0.6, 0.216, false); P.torso.add(s); } return P; }
function banana10(s = 1) { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const b = box(0.07, 0.07, 0.09, 0xffe14d, 0, sin(i / 4 * PI) * 0.06, (i - 2) * 0.08); g.add(b); } g.add(box(0.03, 0.03, 0.05, 0x5a3a1a, 0, 0.0, 0.22)); g.scale.setScalar(s); return g; }
function kiosk10(W, screen = 'SCAN ITEM', o = {}) { const g = new THREE.Group(); g.position.set(-0.7, 0, 0); g.rotation.y = PI / 2; W.scene.add(g); g.add(box(0.9, 1.0, 0.6, 0xe8e8ee, 0, 0.5, 0)); g.add(box(0.92, 0.06, 0.62, 0x3b6fd6, 0, 1.0, 0)); const sc = box(0.3, 0.02, 0.3, 0x222222, 0, 1.04, 0.12); g.add(sc); const gl = box(0.24, 0.01, 0.24, 0xff3b3b, 0, 1.055, 0.12); gl.material = basic9(0xff5a5a); g.add(gl); const sb = new THREE.Group(); sb.position.set(0, 1.35, 0.0); g.add(sb); sb.add(box(0.7, 0.55, 0.08, 0x222222, 0, 0, -0.04)); const red = screen.includes('!') || o.red; const tx = fitTex9(screen.replace('!', ''), 420, 330, red ? '#d9342b' : '#1a3a6a', '#ffffff'); const sp = plane(0.62, 0.47, tx, 0, 0, 0.005, false); sb.add(sp); sb.rotation.x = -0.25; g.add(box(0.85, 0.06, 0.75, 0xc8c8d0, 0.0, 0.85, -0.75)); g.add(box(0.06, 0.85, 0.06, 0x888888, 0, 0.42, -0.75)); g.add(box(0.05, 1.2, 0.05, 0x888888, -0.38, 1.6, -0.2)); const lt = box(0.3, 0.3, 0.3, 0xffffff, -0.38, 2.3, -0.2); g.add(lt); const nm = plane(0.26, 0.26, fitTex9('4', 200, 200, red ? '#ff3b3b' : '#6ad36a', '#ffffff'), -0.38, 2.3, -0.045, false); g.add(nm); const nm2 = nm.clone(); nm2.rotation.y = -PI / 2; nm2.position.set(-0.535, 2.3, -0.2); g.add(nm2); if (o.tag) { const t = nameTag('LANE 4', 0.4, 0.25); t.position.set(0, 0.7, 0.305); g.add(t); } g.userData = { lt, sb }; return g; }
// world spot of the bagging scale
const SCALE10 = [-0.7 + 0.75 * 1, 0.88, 0];
function storeFront10(W) { W.scene.add(box(20, 0.2, 20, 0xeeeeee, 0, -0.1, 0)); for (let x = -6; x <= 6; x += 0.8) W.scene.add(box(0.02, 0.01, 20, 0xd6d6d6, x, 0.003, 0)); W.scene.add(box(20, 8, 0.2, 0xdfe9f0, 0, 4, -4)); W.scene.add(shelfUnit(-3.2, -3.6, 0, 1, 3)); W.scene.add(shelfUnit(3.8, -3.6, 0, -1, 9)); const s = sign9('SELF CHECKOUT', 2.6, 0.5, '#3b6fd6', '#ffffff'); s.position.set(0, 3.6, -3.85); W.scene.add(s); }
const coLab = (W, t) => L10(W, t, '#3b6fd6');
const atKiosk = [0.25, 0.15, -0.75];
const coCam = cam10([0.9, 2.4, 4.8], [-0.2, 1.45, 0], 0.5);
const co = {
  scan: (who, mode) => S9({ set: W => { storeFront10(W); const K = kiosk10(W, mode === 'beep' ? 'UNEXPECTED ITEM!' : '$0.29'); who === 'n' ? tN(W) : tY(W); return { K }; }, you: who === 'n' ? normalGuy : youCO, at: atKiosk, props: (W, c) => { c.b = holdIn(c.P, banana10(1.2), 'rArm', -0.1, 0.1); }, pose: mode === 'beep' ? 'gasp' : 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.0 + sin(t * 4) * 0.15; }, cam: coCam }),
  screen: (mode) => S9({ set: W => { storeFront10(W); const K = kiosk10(W, mode === 'beep' ? 'UNEXPECTED ITEM!' : mode === 'lb' ? '180 LB' : mode === 'ham' ? 'HAM\n180 LB!' : mode === 'cost' ? 'HAM\n$900.00!' : 'BEEP!'); if (mode === 'beep') coLab(W, '"UNEXPECTED ITEM"'); return { K }; }, upd: (t, d, c) => { c.K.userData.lt.material = basic9(Math.floor(t * 4) % 2 ? 0xff3b3b : 0xffffff); }, cam: cam10([0.6, 1.75, 1.0], [-0.7, 1.4, 0], 0.2) }),
  help: S9({ set: W => { storeFront10(W); const K = kiosk10(W, 'HELP IS\nON THE WAY'); tN(W); return { K }; }, ex: [[() => { const P = person({ shirt: 0x2e7a4a, pants: 0x333333, hair: 0x666666, skin: 0xe0ac69 }); return P; }, [1.8, -1.2, -0.9], 'walk']], you: normalGuy, at: atKiosk, pose: 'wave', upd: (t, d, c) => { const A = c.ex[0].P; A.g.position.x = lerp(2.4, 1.4, t / d); }, cam: coCam }),
  argue: (mode) => S9({ set: W => { storeFront10(W); const K = kiosk10(W, mode === 'beep' ? 'BEEP!' : 'UNEXPECTED ITEM!', { tag: mode === 'name' }); if (mode === 'name') coLab(W, 'LANE FOUR'); if (mode === 'beep') coLab(W, 'BEEP.'); return { K }; }, you: youCO, at: atKiosk, word: mode === 'yell' || mode === '' ? (mode === 'yell' ? 'IT IS A BANANA!' : 'NO IT ISN\'T') : null, wfg: '#d9342b', wsize: 0.22, wordAt: c => { const h = headPos(c.P); return [h.x - 0.1, h.y + 0.75, h.z]; }, pose: mode === 'beep' ? 'shock' : 'angry talk', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.6 + sin(t * 9) * 0.3; if (mode === 'beep') c.K.userData.lt.material = basic9(Math.floor(t * 6) % 2 ? 0xff3b3b : 0xffffff); }, cam: mode === 'name' ? cam10([0.9, 1.4, 1.8], [-0.7, 0.9, 0], 0.3) : cam10([1.0, 2.5, 4.4], [-0.2, 1.8, 0], 0.4) }),
  leave: S9({ set: W => { storeFront10(W); kiosk10(W, 'THANK YOU'); tN(W); }, you: normalGuy, at: [0.6, 1.0, 0.3], props: (W, c) => { const b = new THREE.Group(); b.add(box(0.36, 0.42, 0.2, 0xd8b07a, 0, -0.3, 0)); holdIn(c.P, b, 'rArm', -0.05, 0.02); }, pose: 'walk happy', upd: (t, d, c) => { c.P.g.position.x = lerp(0.2, 1.2, t / d); c.P.g.rotation.y = PI / 2; c.P.rArm.rotation.x = 0; }, cam: cam10([1.2, 2.4, 5.6], [0.6, 1.4, 0], 0.4) }),
  stand: (mode) => S9({ set: W => { storeFront10(W); const K = kiosk10(W, mode === 'cost' ? 'HAM\n$900.00!' : mode === 'ham' ? 'HAM!' : mode === 'lb' ? '180 LB' : 'PLEASE WAIT', { red: mode !== 'climb' }); if (mode === 'climb') coLab(W, 'TO PROVE A POINT'); if (mode === 'lb') coLab(W, '180 LB'); if (mode === 'ham') coLab(W, 'HAM?'); if (mode === 'cost') coLab(W, '$900'); return { K }; }, you: youCO, at: [-0.7, -0.75, PI / 2 - 0.5, 0.88], pose: mode === 'climb' ? 'smug' : mode === 'ham' ? 'shock' : 'gasp', upd: (t, d, c) => { if (mode === 'climb') { c.P.lArm.rotation.z = -2.6; c.P.rArm.rotation.z = 2.6; } }, cam: cam10([2.2, 2.8, 4.6], [-0.4, 1.9, -0.4], 0.5) }),
  home: S9({ w: { hemi: 2.0 }, set: W => { room(W.scene, 0xf0dcc0, 0xb98a5e); const C = couch(); C.position.set(0, 0, -1.6); W.scene.add(C); tN(W); }, you: normalGuy, at: [0, -1.4, 0, 0.0], props: (W, c) => { c.b = holdIn(c.P, banana10(1.3), 'rArm', -0.1, 0.1); }, pose: 'sit happy', upd: (t, d, c) => { c.P.g.position.y = -0.25; c.P.rArm.rotation.x = -1.6; }, cam: cam10([0.4, 2.2, 3.4], [0, 1.2, -1.2], 0.3) }),
  nickels: (mode) => S9({ set: W => { storeFront10(W); kiosk10(W, mode === 'six' ? '$899.15\nLEFT' : '$900.00'); const r = rng(4); const n = mode === 'six' ? 260 : 90; for (let i = 0; i < n; i++) { const q = cyl(0.06, 0.06, 0.025, 0xc0c0c8, 10, 0.4 + (r() - 0.5) * (mode === 'six' ? 1.8 : 0.8), 0.015 + r() * (mode === 'six' ? 0.6 : 0.15) * r(), 0.4 + (r() - 0.5) * (mode === 'six' ? 1.8 : 0.8)); q.rotation.set(r() * 0.6, 0, r() * 0.6); W.scene.add(q); } if (mode === 'nick') coLab(W, 'IN NICKELS'); if (mode === 'six') coLab(W, 'HOUR 6'); }, you: youCO, at: atKiosk, props: (W, c) => { const cup = cyl(0.1, 0.08, 0.2, 0xc0c0c8, 10, 0, -0.1, 0.05); holdIn(c.P, cup, 'rArm', -0.05, 0.05); }, pose: mode === 'six' ? 'sad sleep' : 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.3 + sin(t * 8) * 0.1; }, cam: cam10([1.0, 2.6, 4.8], [-0.1, 1.3, 0], 0.4) }),
  own: S9({ set: W => { storeFront10(W); kiosk10(W, 'THANK YOU!'); coLab(W, 'YOU: PAID IN FULL'); const cf = confetti(W, 50, 2.5, 4.5); return { cf }; }, you: () => youCO({ sold: true }), at: [0.5, 1.0, -0.2], props: (W, c) => { holdIn(c.P, paper9('RECEIPT\n1 HAM', 0.3, 0.6), 'rArm', -0.3, 0.1); }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.6; c.cf(t); }, cam: cam10([0.9, 2.2, 4.6], [0.4, 1.6, 0], 0.4) }),
  banana: S9({ set: W => { storeFront10(W); kiosk10(W, 'BANANA\n$0.29\nNOT PAID!'); const b = banana10(1.6); b.position.set(-0.58, 1.12, 0); b.rotation.y = 0.4; W.scene.add(b); coLab(W, 'STILL NOT PAID'); }, cam: cam10([0.5, 1.8, 1.3], [-0.6, 1.2, 0], 0.3) }),
  final: S9({ set: W => { storeFront10(W); kiosk10(W, 'HAVE A\nNICE DAY'); }, you: () => youCO({ sold: true }), at: [0.4, 0.9, -0.2], pose: 'sad', cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.checkout = [
  { at: 0, build: co.scan('n', '') }, { at: 3, build: co.scan('y', '') }, { at: 4, build: co.scan('y', 'beep') }, { at: 5, build: co.screen('beep') }, { at: 6, build: co.help },
  { at: 8, build: push8(W => { storeFront10(W); kiosk10(W, 'UNEXPECTED ITEM!'); }, youCO, [0.6, 1.4, 0.2]) }, { at: 11, build: co.argue('') }, { at: 12, build: co.argue('name') }, { at: 14, build: co.argue('yell') }, { at: 15, build: co.argue('beep') },
  { at: 16, build: co.leave }, { at: 18, build: co.stand('climb') }, { at: 21, build: co.stand('lb') }, { at: 22, build: co.screen('lb') }, { at: 23, build: co.stand('ham') }, { at: 24, build: co.screen('ham') }, { at: 25, build: co.stand('cost') }, { at: 26, build: co.screen('cost') },
  { at: 27, build: co.home }, { at: 29, build: co.nickels('') }, { at: 30, build: co.nickels('nick') }, { at: 31, build: co.nickels('six') }, { at: 33, build: co.own }, { at: 34, build: co.banana }, { at: 36, build: co.final },
];

/* =========================== ICE CREAM TRUCK PATRICIA / TOBIAS (batch 10, classic) =========================== */
function youIC() { const P = person({ shirt: 0xffd21f, pants: 0x2ec4b6, hair: null, skin: 0xc68642, shoe: 0xffffff, brow: 0x3a2414 }); P.head.add(box(0.4, 0.09, 0.05, 0x3a2414, 0, 0.2, 0.31)); P.head.add(box(0.08, 0.14, 0.05, 0x3a2414, -0.18, 0.14, 0.31)); P.head.add(box(0.08, 0.14, 0.05, 0x3a2414, 0.18, 0.14, 0.31)); return P; }
function tobias10(o = {}) { const P = person({ shirt: 0xff8a2a, pants: 0x3b6fd6, hair: 0x2b1a10, skin: 0xf6dcc0, shoe: 0x6ad36a, cap: 0x3b6fd6 }); P.g.scale.setScalar(0.6); if (o.tag) tag9(P.torso, 'TOBIAS', 0, 0.45, 0.22, 0.5, 0.28); return P; }
function note10(s = 0.35, c = '#ff3b6b') { return wordSprite('♪', { bg: null, fg: c, size: s, w: 260, h: 260, font: 220 }); }
function truck10(o = {}) { const g = new THREE.Group(); const Wc = 0xf6f6f6; g.add(box(3.2, 2.4, 1.7, Wc, -0.3, 1.7, 0)); g.add(box(3.22, 0.3, 1.72, 0xff6fb5, -0.3, 0.8, 0)); g.add(box(1.1, 0.7, 1.7, Wc, 1.85, 0.85, 0)); g.add(box(1.1, 0.12, 1.7, Wc, 1.85, 2.85, 0)); g.add(box(0.1, 2.3, 1.7, Wc, 1.3, 1.75, 0)); const ws = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 1.6), new THREE.MeshLambertMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.35 })); ws.position.set(2.38, 1.95, 0); g.add(ws); g.add(box(0.12, 1.6, 0.1, Wc, 2.38, 1.95, 0.8)); g.add(box(0.12, 1.6, 0.1, Wc, 2.38, 1.95, -0.8)); g.add(box(0.15, 0.2, 1.4, 0xcccccc, 2.45, 0.65, 0)); for (const z of [-0.5, 0.5]) { const hl = box(0.05, 0.18, 0.28, 0xffffaa, 2.43, 0.95, z); hl.material = basic9(0xffffcc); g.add(hl); } for (const x of [-1.2, 1.7]) for (const z of [-0.86, 0.86]) { const w = cyl(0.42, 0.42, 0.25, 0x222222, 12, x, 0.42, z); w.rotation.x = PI / 2; g.add(w); g.add(cyl(0.2, 0.2, 0.27, 0xcccccc, 8, x, 0.42, z).rotateX(PI / 2)); } g.add(box(1.4, 0.9, 0.05, 0x3a2a2a, -0.4, 1.95, 0.86)); for (let i = 0; i < 6; i++) { const a = box(0.26, 0.06, 0.5, i % 2 ? 0xffffff : 0xff6fb5, -1.05 + i * 0.26, 2.55, 1.05); a.rotation.x = 0.35; g.add(a); } g.add(box(1.5, 0.08, 0.25, 0xd8d8d8, -0.4, 1.5, 0.98)); const sg = plane(2.4, 0.5, fitTex9(o.sign ?? 'ICE CREAM', 800, 166, '#ff6fb5', '#ffffff'), -0.3, 1.15, 0.856, false); g.add(sg); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.1, 8), mat(0xd8a050)); cone.rotation.x = PI; cone.position.set(-0.6, 3.5, 0); g.add(cone); g.add(blob(0.48, 0xff6fb5, -0.6, 4.15, 0, 1)); g.add(blob(0.35, 0xfff0c8, -0.6, 4.6, 0, 1)); if (o.tag) { const t = nameTag('PATRICIA', 0.9, 0.55); t.position.set(-1.45, 1.95, 0.87); g.add(t); } return g; }
function streetIC(W) { outside(W.scene, 0x5cc85c, false); W.scene.add(sunSprite()); W.scene.add(box(400, 0.03, 3.6, 0x55565c, 0, 0.015, 0)); for (let x = -200; x < 200; x += 2.5) W.scene.add(box(1.2, 0.035, 0.12, 0xffffff, x, 0.02, 0)); W.scene.add(box(400, 0.06, 1.2, 0xcfcfcf, 0, 0.03, -2.6)); const cs = [0xe8d0b0, 0xc8d8f0, 0xd8c8f0, 0xf2c8a8, 0xc8e8c8]; for (let i = -10; i <= 30; i++) { const h = house(cs[(i + 20) % 5]); h.position.set(i * 9, 0, -6.5); W.scene.add(h); W.scene.add(tree(i * 9 + 4.5, -4.5, 1.1)); } }
// music notes that follow a point
function notes10(W, n = 5, c = '#ff3b6b', flip = false) { const ns = []; for (let i = 0; i < n; i++) { const s = note10(0.4, ['#ff3b6b', '#3b6fd6', '#6ad36a', '#ffb21f'][i % 4]); if (flip) s.material.rotation = PI; W.scene.add(s); ns.push(s); } return (t, x, y, z) => ns.forEach((s, i) => { const ph = (t * 0.7 + i / n) % 1; s.position.set(x + (i - n / 2) * 0.35 + sin(t * 3 + i) * 0.2, y + ph * 1.6, z); s.material.opacity = 1 - ph; }); }
const icLab = (W, t) => L10(W, t, '#c2185b');
const ic = {
  by: (mode) => S9({ set: W => { streetIC(W); const T = truck10(); T.position.z = 0.9; W.scene.add(T); const nt = notes10(W, 5); if (mode === 'song') icLab(W, '♪ THE SONG ♪'); return { T, nt }; }, upd: (t, d, c) => { c.T.position.x = mode === 'song' ? 1 : lerp(-6, 2, t / d); c.nt(t, c.T.position.x - 0.6, 4.8, 0.9); }, cam: mode === 'song' ? cam10([2.2, 3.6, 7.6], [0.5, 3.0, 0.5], 0.4) : (t, d, c, W) => { const x = c.T.position.x; look(W.camera, [x + 0.8, 2.6, 10.5], [x, 2.0, 0]); } }),
  run: (mode) => S9({ set: W => { streetIC(W); if (mode === 'money') icLab(W, '$11'); }, you: youIC, at: [0.0, -2.0, 0], props: (W, c) => { if (mode === 'money') { const m = money(0.9); m.rotation.x = PI / 2; holdIn(c.P, m, 'rArm', -0.12, 0.1); } }, pose: mode === 'money' ? 'happy' : 'run happy', upd: (t, d, c) => { if (mode === 'money') { c.P.rArm.rotation.x = -2.6; c.P.g.position.z = -1.2; hop(c.P, t); return; } c.P.g.position.z = lerp(-3.2, -1.0, t / d); }, cam: cam10([0.6, 2.4, 4.0], [0, 1.6, -1.6], 0.3) }),
  away: S9({ set: W => { streetIC(W); const T = truck10(); T.position.z = 0.9; W.scene.add(T); const nt = notes10(W, 4); return { T, nt }; }, you: youIC, at: [-2, 0.2, PI / 2], pose: 'run shock', upd: (t, d, c) => { c.T.position.x = 1.2 + t * 3; c.P.g.position.x = -1.5 + t * 1.5; c.P.lArm.rotation.z = -0.4; c.nt(t, c.T.position.x - 0.6, 4.8, 0.9); }, cam: (t, d, c, W) => look(W.camera, [c.P.g.position.x + 0.6, 2.6, 9.5], [c.P.g.position.x + 0.9, 1.8, 0.4]) }),
  chase: (mode) => S9({ set: W => { streetIC(W); const T = truck10(); T.position.z = 0.9; W.scene.add(T); if (mode === 'miles') icLab(W, '9 MILES'); const nt = notes10(W, 4); return { T, nt }; }, you: youIC, at: [0, 0.6, PI / 2], pose: 'run sad', upd: (t, d, c) => { const x = t * 6; c.P.g.position.x = x; c.T.position.x = x + 4.2; runCycle(c.P, t, 18); c.P.mouth.scale.set(1.5, 2.5, 1); c.nt(t, c.T.position.x - 0.6, 4.8, 0.9); }, cam: (t, d, c, W) => { const x = c.P.g.position.x; look(W.camera, [x + 0.6, 2.6, 9.6], [x + 1.1, 1.8, 0.4]); } }),
  own: (mode) => S9({ set: W => { streetIC(W); const T = truck10({ tag: mode === 'name' }); T.position.set(0, 0, -0.3); W.scene.add(T); if (mode === 'cost') icLab(W, '$38,000'); return { T }; }, you: youIC, at: [1.9, 1.9, -0.3], pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.set(0, 0, 2.6); }, cam: mode === 'name' ? cam10([-1.0, 2.2, 4.6], [-1.2, 1.8, 0.8], 0.4) : cam10([0.8, 2.8, 9.8], [0.6, 2.0, 0], 0.5) }),
  song: (mode) => S9({ set: W => { streetIC(W); const T = truck10({ tag: true }); T.position.set(0, 0, -0.3); W.scene.add(T); const nt = notes10(W, 6, '#ff3b6b', mode === 'back'); if (mode === 'one') icLab(W, 'ONE SONG'); if (mode === 'back') icLab(W, 'BACKWARDS'); return { T, nt }; }, upd: (t, d, c) => { c.nt(mode === 'back' ? -t : t, -0.6, 4.6, -0.3); }, cam: cam10([1.2, 3.6, 8.4], [-0.3, 3.0, 0], 0.4) }),
  drive: (mode) => S9({ set: W => { streetIC(W); const T = truck10({ tag: true }); T.position.z = 0.9; W.scene.add(T); const ks = mode === 'kids' ? [0, 1, 2, 3, 4, 5].map(i => { const K = kid10(i); K.g.rotation.y = PI / 2; W.scene.add(K.g); return K; }) : []; if (mode === 'brakes') icLab(W, 'BRAKES???'); const nt = notes10(W, 4, '#ff3b6b', true); return { T, ks, nt }; }, you: youIC, at: [0, 0, PI / 2], pose: mode === 'kids' ? 'happy' : 'shock', upd: (t, d, c) => { const x = t * 5; c.T.position.x = x; c.P.g.position.set(x + 1.75, 0.3, 0.9 + 0.1); c.P.sit(); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.3; if (mode !== 'kids') { c.P.lArm.rotation.z = -0.4 + sin(t * 12) * 0.3; c.P.rArm.rotation.z = 0.4 - sin(t * 12) * 0.3; } c.ks.forEach((K, i) => { K.g.position.set(x - 3.5 - i * 0.9, 0, 0.3 + (i % 3) * 0.7); runCycle(K, t + i, 16); }); c.nt(-t, x - 0.6, 4.8, 0.9); }, cam: (t, d, c, W) => { const x = c.T.position.x; if (mode === 'kids') look(W.camera, [x - 3.0, 3.2, 10.0], [x - 2.4, 1.6, 0.6]); else look(W.camera, [x + 4.6, 3.0, 5.4], [x + 1.75, 2.0, 0.9]); } }),
  tobias: (mode) => S9({ set: W => { streetIC(W); const T = truck10({ tag: true }); T.position.z = 0.9; W.scene.add(T); if (mode === 'miles') icLab(W, '9 MILES'); return { T }; }, you: () => tobias10({ tag: true }), at: [0, 0.4, PI / 2], pose: 'run angry', upd: (t, d, c) => { const x = t * 5; c.P.g.position.x = x; c.T.position.x = x + 4.5; runCycle(c.P, t, 20); }, cam: (t, d, c, W) => { const x = c.P.g.position.x; look(W.camera, [x + 1.2, 1.4, 3.6], [x, 0.9, 0.4]); } }),
  window: (mode) => S9({ set: W => { streetIC(W); const T = truck10({ tag: true }); T.position.set(0, 0, -0.6); W.scene.add(T); if (mode === 'mint') { const b = bubble('MINT'); b.scale.set(0.9, 0.9, 1); b.position.set(-0.1, 2.1, 1.4); W.scene.add(b); } if (mode === 'dollar') icLab(W, '$1'); if (mode === 'pity') icLab(W, 'OUT OF PITY'); return { T }; }, ex: [[youIC, [0.9, 1.0, -1.0, 0], mode === 'catch' ? 'shock' : mode === 'pity' ? 'sad' : 'smug']], you: () => tobias10({ tag: true }), at: [-0.4, 1.3, PI], props: (W, c) => { if (mode === 'dollar' || mode === 'pity') { const m = money(0.9); m.rotation.x = PI / 2; holdIn(c.P, m, 'rArm', -0.15, 0.1); } }, pose: mode === 'catch' ? 'angry' : 'smug', upd: (t, d, c) => { const Y = c.ex[0].P; if (mode === 'dollar' || mode === 'pity') c.P.rArm.rotation.x = -2.5; if (mode === 'pity') Y.rArm.rotation.x = -1.6; }, cam: cam10([0.9, 2.6, 6.6], [0.35, 1.7, 0.6], 0.4) }),
  freezer: (mode) => S9({ w: { hemi: 1.8 }, set: W => { room(W.scene, 0xf6f6f6, 0xbbbbbb, 14, false); const F = new THREE.Group(); W.scene.add(F); F.add(box(1.6, 0.9, 0.9, 0xffffff, 0, 0.45, 0)); F.add(box(1.4, 0.02, 0.7, 0x9fd8ff, 0, 0.91, 0)); const lid = box(1.6, 0.08, 0.9, 0xe8e8e8, 0, 1.3, -0.6); lid.rotation.x = -1.2; F.add(lid); if (mode === 'empty') { icLab(W, 'EMPTY'); W.scene.add(flyBug(0.2, 1.4, 0, 0.4)); } }, you: youIC, at: [0, 0.9, PI], pose: mode === 'empty' ? 'shock' : 'happy', upd: (t, d, c) => { c.P.g.rotation.y = PI * 0.95; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.9; c.P.head.rotation.x = 0.4; }, cam: cam10([0.8, 3.4, -2.6], [0, 1.2, 0.3], 0.3) }),
  shock: S9({ set: W => { streetIC(W); const T = truck10({ tag: true }); T.position.set(-0.5, 0, -1.6); W.scene.add(T); icLab(W, 'NO ICE CREAM'); }, you: youIC, at: [0.3, 1.0, 0], pose: 'shock', upd: (t, d, c) => { c.P.lArm.rotation.z = -2.6; c.P.rArm.rotation.z = 2.6; }, cam: 'face', r0: 3.4, r1: 2.6 }),
  final: S9({ set: W => { streetIC(W); const T = truck10({ tag: true }); T.position.set(-0.5, 0, -1.6); W.scene.add(T); }, you: youIC, at: [0.3, 1.0, 0], props: (W, c) => { const m = money(0.9); m.rotation.x = PI / 2; holdIn(c.P, m, 'rArm', -0.12, 0.1); }, pose: 'sad', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.8; }, cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.icecream = [
  { at: 0, build: ic.by('') }, { at: 2, build: ic.by('song') }, { at: 3, build: ic.run('') }, { at: 4, build: ic.run('money') }, { at: 5, build: ic.away }, { at: 6, build: ic.chase('') }, { at: 7, build: ic.chase('miles') },
  { at: 8, build: push8(W => streetIC(W), youIC, [0, 2.4, 0.2]) }, { at: 11, build: ic.own('') }, { at: 13, build: ic.own('cost') }, { at: 14, build: ic.own('name') }, { at: 15, build: ic.song('one') }, { at: 17, build: ic.song('back') },
  { at: 18, build: ic.drive('kids') }, { at: 19, build: ic.drive('') }, { at: 21, build: ic.drive('brakes') }, { at: 22, build: ic.tobias('') }, { at: 24, build: ic.tobias('miles') }, { at: 25, build: ic.window('catch') }, { at: 26, build: ic.window('mint') },
  { at: 27, build: ic.freezer('') }, { at: 28, build: ic.freezer('empty') }, { at: 29, build: ic.shock }, { at: 31, build: ic.window('dollar') }, { at: 33, build: ic.window('pity') }, { at: 34, build: ic.final },
];

/* =========================== SCARECROW / DUNCAN THE CORN + BERNICE (batch 10, start at the ending) =========================== */
function youSC(o = {}) { const P = person({ shirt: o.crow ? 0xc0392b : 0x3b6fd6, pants: o.crow ? 0x3a5a9a : 0x5a4a3a, hair: 0x5a3a22, skin: 0xf1c27d, shoe: 0x5a3a22, brow: 0x3a2414 }); P.head.add(box(0.12, 0.04, 0.03, 0x3a2414, 0.1, 0.12, 0.3)); if (o.crow) { for (let i = 0; i < 3; i++) { P.torso.add(box(0.74, 0.04, 0.44, 0x111111, 0, 0.2 + i * 0.25, 0)); P.torso.add(box(0.04, 0.86, 0.44, 0x111111, -0.2 + i * 0.2, 0.43, 0.005)); } P.torso.add(box(0.2, 0.2, 0.02, 0xd8b07a, 0.15, 0.3, 0.215)); const st = (par, y) => { for (let i = 0; i < 5; i++) { const s = box(0.03, 0.2, 0.03, 0xf2d06a, -0.08 + i * 0.04, y, (i % 2) * 0.05); s.rotation.z = (i - 2) * 0.25; par.add(s); } }; st(P.lArm.userData.end, -0.15); st(P.rArm.userData.end, -0.15); for (let i = 0; i < 7; i++) { const s = box(0.03, 0.2, 0.03, 0xf2d06a, -0.25 + i * 0.08, 0.9, 0.2); s.rotation.z = (i - 3) * 0.2; P.torso.add(s); } } if (o.hat !== false && o.crow) { P.head.add(cyl(0.62, 0.62, 0.05, 0xe8c860, 12, 0, 0.62, 0)); P.head.add(cyl(0.3, 0.34, 0.3, 0xe8c860, 10, 0, 0.78, 0)); P.head.add(cyl(0.345, 0.345, 0.07, 0xc0392b, 10, 0, 0.68, 0)); } return P; }
function edna10() { const P = person({ shirt: 0xf2f2f2, pants: 0x3b6fd6, hair: 0xcccccc, skin: 0xe0ac69, shoe: 0x5a3a22, brow: 0xaaaaaa, bun: true }); P.torso.add(box(0.6, 0.6, 0.45, 0x3b6fd6, 0, 0.3, 0)); for (const x of [-0.2, 0.2]) P.torso.add(box(0.1, 0.4, 0.45, 0x3b6fd6, x, 0.7, 0)); tag9(P.torso, 'EDNA', 0, 0.35, 0.23, 0.34, 0.2); return P; }
function duncan10(h = 1) { const g = new THREE.Group(); if (h <= 0) { g.add(blob(0.25, 0x6a4a2a, 0, 0.02, 0)); return g; } g.add(box(0.08, h, 0.08, 0x3f9e3f, 0, h / 2, 0)); const n = Math.max(1, Math.round(h * 3)); for (let i = 0; i < n; i++) { const l = box(0.04, 0.05, Math.min(0.6, 0.15 + h * 0.15), 0x4fb84f, 0, h * (0.2 + 0.75 * i / n), 0.15); l.rotation.y = i * 2.1; l.rotation.x = -0.6; const p = new THREE.Group(); p.rotation.y = i * 2.1; p.position.y = 0; p.add(l); g.add(p); } if (h > 1.5) { for (const y of [0.55, 0.7]) { const c = box(0.16, 0.42, 0.16, 0xffd21f, 0.1, h * y, 0.05); c.rotation.z = -0.3; g.add(c); } g.add(box(0.05, 0.3, 0.05, 0xe8c860, 0, h + 0.15, 0)); } return g; }
function farmSC(W, o = {}) { W.scene.add(box(60, 0.2, 60, 0x6ab04a, 0, -0.1, 0)); W.scene.add(sunSprite()); for (let z = -4; z <= 3; z += 1.0) W.scene.add(box(12, 0.12, 0.4, 0x7a5a3a, 0, 0.06, z)); W.scene.add(fence(-6, -12, 12)); const barn = new THREE.Group(); barn.position.set(-5.5, 0, -10); barn.add(box(5, 4, 4, 0xb0302a, 0, 2, 0)); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.6, 2, 4), mat(0x5a2a1a)); rf.position.y = 5; rf.rotation.y = PI / 4; rf.scale.set(1, 1, 0.8); barn.add(rf); barn.add(box(1.8, 2.4, 0.06, 0xffffff, 0, 1.2, 2.02)); W.scene.add(barn); for (const [x, z] of [[6, -9], [8, -11]]) W.scene.add(tree(x, z, 1.4)); }
function crows10(W, n, place, o = {}) { const r = rng(o.seed ?? 3); const cs = []; for (let i = 0; i < n; i++) { const b = bird(0x2a2a30); b.scale.setScalar(o.s ?? 1.3); const [x, y, z] = place(r, i); b.position.set(x, y, z); if (o.look) b.rotation.y = Math.atan2(o.look[0] - x, o.look[2] - z); W.scene.add(b); cs.push(b); } return cs; }
const ringPlace = (cx, cz, R) => (r, i) => { const a = i * 2.4 + r(); const rr = R * (0.6 + r() * 0.5); return [cx + Math.cos(a) * rr, 0, cz + sin(a) * rr]; };
const flap = (cs, t) => cs.forEach((b, i) => { const a = sin(t * 20 + i) * 0.6; b.userData.wings[0].rotation.z = a; b.userData.wings[1].rotation.z = -a; });
function postSC(W, x = 0, z = 0) { W.scene.add(box(0.14, 2.4, 0.14, 0x7a4f2a, x, 1.2, z - 0.25)); W.scene.add(box(1.9, 0.1, 0.1, 0x7a4f2a, x, 2.25, z - 0.25)); }
const tPose = P => { P.lArm.rotation.z = -PI / 2 + 0.05; P.rArm.rotation.z = PI / 2 - 0.05; };
const scLab = (W, t) => L10(W, t, '#8d4a12');
function bernice10(W, P, babies = 0, tag = true) { const b = bird(0x2a2a30); b.scale.setScalar(1.1); b.position.set(0, 0.92, 0); P.head.add(b); if (tag) { const t = nameTag('BERNICE', 0.3, 0.18); t.position.set(0, 0.36, 0.3); b.add(t); } const bs = []; for (let i = 0; i < babies; i++) { const k = bird(0x3a3a40); k.scale.setScalar(0.55); k.position.set(-0.22 + i * 0.22, 0.9, 0.3); P.head.add(k); bs.push(k); } return { b, bs }; }
const sc = {
  end: (mode) => S9({ set: W => { farmSC(W); postSC(W, 0, 0.3); const D = duncan10(4.0); D.position.set(1.3, 0, -0.4); W.scene.add(D); const cs = crows10(W, 8, ringPlace(0, 1.5, 2.4), { look: [0, 0, 0.3] }); return { cs }; }, you: () => youSC({ crow: true }), at: [0, 0.3, 0, 0.35], pose: 'smug', upd: (t, d, c) => { tPose(c.P); if (mode === 'rew') { c.cs.forEach((b, i) => { b.position.y = Math.max(0, 2 - t * 2 + i * 0.1); }); flap(c.cs, t); return { rewind: true, tint: 'rgba(40,60,120,0.2)' }; } }, cam: cam10([0.4, 2.8, 7.4], [0.2, 2.1, 0.3], 0.5) }),
  plant: (mode) => S9({ set: W => { farmSC(W); const D = duncan10(mode === 'sprout' || mode === 'proud' ? 0.5 : 0); D.position.set(0.3, 0.12, 1.0); W.scene.add(D); if (mode === 'name') { const s = sign9('DUNCAN', 0.6, 0.25, '#fff7e0', '#3f7e3f'); s.position.set(-0.2, 0.55, 1.1); W.scene.add(s); W.scene.add(box(0.04, 0.45, 0.04, 0x7a4f2a, -0.2, 0.22, 1.08)); } if (mode === 'seed') scLab(W, '1 SEED'); const hs = mode === 'proud' ? floatHearts(W, 5, -0.6, 2.9, 0.4, 0.5) : null; return { hs }; }, you: () => youSC(), at: [-0.6, 0.4, 0.4], pose: mode === 'proud' ? 'happy' : 'smug', upd: (t, d, c) => { if (mode === 'seed') { c.P.torso.rotation.x = 0.5; c.P.head.position.z = 0.35; c.P.head.position.y = 1.7; c.P.rArm.rotation.x = -0.8; c.P.lArm.rotation.x = -0.6; } if (mode === 'proud') { c.P.lArm.rotation.z = -0.6; c.P.rArm.rotation.z = 0.6; c.hs(t); } }, cam: mode === 'sprout' ? cam10([0.5, 1.0, 2.6], [0.3, 0.4, 1.0], 0.3) : cam10([0.3, 2.2, 5.2], [-0.2, 1.2, 0.6], 0.4) }),
  crows: (mode) => S9({ set: W => { farmSC(W); const D = duncan10(0.5); D.position.set(0, 0.12, 0.6); W.scene.add(D); const cs = crows10(W, 19, mode === 'stare' ? ringPlace(0, 0.6, 1.4) : (r) => [(r() - 0.5) * 6, 2 + r() * 3, -2 + (r() - 0.5) * 4], { look: [0, 0, 0.6] }); if (mode === 'n') scLab(W, '19 CROWS'); if (mode === 'stare') scLab(W, '👀'); return { cs }; }, upd: (t, d, c) => { if (mode !== 'stare') { flap(c.cs, t); c.cs.forEach((b, i) => { b.position.y = Math.max(0.0, 3.5 - t * 1.6 + (i % 5) * 0.4); }); } else c.cs.forEach((b, i) => b.rotation.z = sin(t * 3 + i) * 0.05); }, cam: mode === 'stare' ? cam10([0.5, 3.0, 4.4], [0, 0.3, 0.6], 0.4) : cam10([0.4, 2.6, 7.4], [0, 1.6, 0], 0.4) }),
  stand: (mode) => S9({ w: mode === 'weeks' ? { sky: 0xf2b27a } : {}, set: W => { farmSC(W); postSC(W, 0, 0.3); const D = duncan10(mode === 'weeks' ? 1.4 : 0.5); D.position.set(0.9, 0.12, 0.8); W.scene.add(D); if (mode === 'suit') scLab(W, 'SCARECROW'); if (mode === 'weeks') scLab(W, '6 WEEKS'); const cs = crows10(W, 5, (r, i) => [-2.6 + i * 1.3, 0, -2.5], { look: [0, 0, 0.3] }); return { cs }; }, you: () => youSC({ crow: true }), at: [0, 0.3, 0, 0.35], pose: mode === 'weeks' ? 'sad' : 'smug', upd: (t, d, c) => { tPose(c.P); }, cam: cam10([0.4, 2.6, 5.6], [0.1, 2.0, 0.3], 0.4) }),
  bernice: (mode) => S9({ set: W => { farmSC(W); postSC(W, 0, 0.3); if (mode === 'babies') scLab(W, '3 BABIES'); return {}; }, you: () => youSC({ crow: true }), at: [0, 0.3, 0, 0.35], props: (W, c) => { Object.assign(c, bernice10(W, c.P, mode === 'babies' || mode === 'mom' ? 3 : 0)); if (mode === 'mom') { c.w = worldWord(W, 'MOM!', { fg: '#d9342b', size: 0.32 }); } }, pose: mode === 'mom' ? 'shock' : 'gasp', upd: (t, d, c) => { tPose(c.P); c.b.userData.wings.forEach((w, i) => w.rotation.z = sin(t * 8) * 0.2 * (i ? -1 : 1)); c.bs.forEach((k, i) => { k.position.y = 0.9 + Math.abs(sin(t * 10 + i)) * 0.06; }); if (c.w) { const h = headPos(c.P); c.w.position.set(h.x + 0.1, h.y + 1.35, h.z); pulse(c.w, t, 1, 0.8); } }, cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 4.2, r1: 3.6, up: 0.75, drop: 0.05, ang: 0.15 }) }),
  edna: (mode) => S9({ set: W => { farmSC(W); postSC(W, 0, -1.2); const S2 = youSC({ crow: true }); S2.g.position.set(0, 0.35, -1.2); tPose(S2); W.scene.add(S2.g); const tr = new THREE.Group(); W.scene.add(tr); tr.add(box(1.6, 0.8, 1.0, 0x2e9a4a, 0, 0.9, 0)); tr.add(box(0.7, 0.7, 0.9, 0x2e9a4a, 0.9, 0.75, 0)); for (const z of [-0.6, 0.6]) { const w = cyl(0.55, 0.55, 0.25, 0x222222, 12, -0.4, 0.55, z); w.rotation.x = PI / 2; tr.add(w); const w2 = cyl(0.3, 0.3, 0.2, 0x222222, 10, 1.0, 0.3, z); w2.rotation.x = PI / 2; tr.add(w2); } tr.add(box(0.1, 0.6, 0.1, 0x555555, 1.1, 1.4, 0)); if (mode === 'wow') scLab(W, 'IMPRESSED'); return { tr, S2 }; }, you: edna10, at: [0, 1.4, PI / 2, 0.5], pose: mode === 'wow' ? 'happy' : 'smug', upd: (t, d, c) => { const x = mode === 'by' ? lerp(-3.5, 0.5, t / d) : 0.3; c.tr.position.set(x, 0, 1.4); c.P.g.position.set(x - 0.3, 0.5, 1.4); c.P.sit(); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.2; if (mode === 'wow') { c.P.g.rotation.y = 0.2; c.P.rArm.rotation.set(0, 0, 2.6); } }, cam: cam10([0.6, 2.9, 7.6], [0, 1.6, 0.4], 0.4) }),
  hire: (mode) => S9({ set: W => { farmSC(W); postSC(W, 0.6, 0.3); if (mode === 'pay') scLab(W, '$2 / HOUR'); }, ex: [[() => youSC({ crow: true }), [0.6, 0.3, -0.2, 0.35], 'happy']], you: edna10, at: [-0.8, 0.9, 0.5], props: (W, c) => { holdIn(c.P, paper9("YOU'RE\nHIRED", 0.4, 0.5), 'rArm', -0.3, 0.1); }, pose: 'happy', upd: (t, d, c) => { tPose(c.ex[0].P); c.P.rArm.rotation.x = -1.5; }, cam: cam10([0.0, 2.4, 5.6], [-0.1, 1.8, 0.4], 0.4) }),
  tall: S9({ set: W => { farmSC(W); postSC(W, 0, 0.3); const D = duncan10(4.0); D.position.set(1.0, 0, 0.6); W.scene.add(D); scLab(W, '11 FEET'); }, you: () => youSC({ crow: true }), at: [0, 0.3, 0, 0.35], pose: 'gasp', upd: (t, d, c) => { tPose(c.P); c.P.head.rotation.x = -0.4; c.P.head.rotation.y = 0.4; }, cam: cam10([0.3, 2.8, 8.4], [0.4, 2.3, 0.3], 0.4) }),
  factory: (mode) => S9({ set: W => { W.scene.add(box(60, 0.2, 60, 0x9a9aa0, 0, -0.1, 0)); W.scene.add(sunSprite()); const f = new THREE.Group(); f.position.set(0, 0, -4); f.add(box(7, 4, 3, 0xd8d0c0, 0, 2, 0)); for (const x of [-2.5, 2.2]) f.add(cyl(0.4, 0.5, 3, 0x8a8a90, 8, x, 5.5, -0.5)); const s = sign9('POPCORN FACTORY', 5, 0.8, '#d9342b', '#ffffff'); s.position.set(0, 3.2, 1.55); f.add(s); W.scene.add(f); const pc = rain10(W, 50, { area: 3, top: 7, cz: -3.5, cols: [0xfff8e0, 0xffe9a0], s: 0.2, speed: 0.6 }); const tk = new THREE.Group(); tk.position.set(0, 0, 0.6); tk.add(box(3.4, 0.4, 1.4, 0x3b6fd6, 0, 0.6, 0)); for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) { const w = cyl(0.35, 0.35, 0.2, 0x222222, 10, x, 0.35, z); w.rotation.x = PI / 2; tk.add(w); } const D = duncan10(4.0); D.rotation.z = PI / 2; D.position.set(2.0, 0.9, 0); tk.add(D); const tg = nameTag('DUNCAN', 0.5, 0.3); tg.position.set(0, 1.2, 0.72); tk.add(tg); W.scene.add(tk); if (mode === 'pop') scLab(W, 'SOLD!'); return { pc, tk }; }, upd: (t, d, c) => { c.pc(t); c.tk.position.x = mode === 'pop' ? lerp(0, -1.5, t / d) : lerp(2.0, 0, t / d); }, cam: cam10([0.4, 3.0, 9.4], [0, 2.4, -1], 0.5) }),
  work: (mode) => S9({ set: W => { farmSC(W); postSC(W, 0, 0.3); const D = duncan10(0.5); D.position.set(0.9, 0.12, 0.8); W.scene.add(D); const r = rng(5); const n = mode === 'nine' ? 9 : 1; for (let i = 0; i < n; i++) { const p = new THREE.Group(); p.position.set(-2.4 + (i % 5) * 1.2 - (n === 1 ? -1.2 : 0), 3.4 - Math.floor(i / 5) * 1.1, -0.6); p.add(box(0.9, 1.0, 0.06, 0xd9b84a, 0, 0, 0)); p.add(plane(0.75, 0.85, fitTex9('EMPLOYEE\nOF THE\nMONTH', 300, 340, '#ffffff', '#8d4a12'), 0, 0, 0.035, false)); W.scene.add(p); } if (mode === 'still') scLab(W, 'STILL THERE'); if (mode === 'nine') scLab(W, '9 IN A ROW'); const cs = crows10(W, 4, (r2, i) => [-2.6 + i * 1.6, 0, 1.6], { look: [0, 0, 0.3] }); return {}; }, you: () => youSC({ crow: true }), at: [0, 0.3, 0, 0.35], pose: 'smug', upd: (t, d, c) => tPose(c.P), cam: cam10([0.3, 2.8, 7.0], [0, 2.4, 0.3], 0.4) }),
  final: S9({ set: W => { farmSC(W); postSC(W, 0, 0.3); }, you: () => youSC({ crow: true }), at: [0, 0.3, 0, 0.35], props: (W, c) => Object.assign(c, bernice10(W, c.P, 3, false)), pose: 'sad', upd: (t, d, c) => tPose(c.P), cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.8, r1: 3.0, up: 0.5, drop: 0.15 }) }),
};
videos.scarecrow = [
  { at: 0, build: sc.end('') }, { at: 2, build: sc.end('rew') }, { at: 3, build: sc.plant('seed') }, { at: 5, build: sc.plant('name') }, { at: 6, build: sc.plant('sprout') }, { at: 7, build: sc.plant('proud') },
  { at: 8, build: sc.crows('') }, { at: 9, build: sc.crows('n') }, { at: 10, build: sc.crows('stare') }, { at: 12, build: push8(W => farmSC(W), () => youSC(), [0, 2.0, 0.2]) },
  { at: 15, build: sc.stand('suit') }, { at: 17, build: sc.stand('') }, { at: 18, build: sc.stand('weeks') }, { at: 19, build: sc.bernice('') }, { at: 21, build: sc.bernice('babies') }, { at: 22, build: sc.bernice('mom') },
  { at: 23, build: sc.edna('by') }, { at: 25, build: sc.edna('wow') }, { at: 26, build: sc.hire('') }, { at: 27, build: sc.hire('pay') }, { at: 28, build: sc.tall }, { at: 30, build: sc.factory('') }, { at: 31, build: sc.factory('pop') },
  { at: 32, build: sc.work('still') }, { at: 33, build: sc.work('') }, { at: 34, build: sc.work('nine') }, { at: 35, build: sc.final },
];

/* =========================== WEDDING TOAST / BETHANY + TREVOR + PICKLES (batch 10, normal people vs you) =========================== */
function youWT() { const P = person({ shirt: 0x2ec4b6, pants: 0x2ec4b6, hair: 0x111111, skin: 0xf1c27d, shoe: 0x111111, brow: 0x111111 }); P.torso.add(box(0.2, 0.7, 0.02, 0xffffff, 0, 0.45, 0.215)); P.torso.add(box(0.24, 0.1, 0.05, 0xff6fb5, 0, 0.78, 0.23)); P.head.add(box(0.3, 0.04, 0.04, 0x111111, 0, 0.2, 0.31)); P.head.add(box(0.66, 0.08, 0.66, 0x111111, 0, 0.6, 0.02)); return P; }
function bride10() { const P = person({ shirt: 0xffffff, pants: 0xffffff, dress: true, hair: 0xd9b84a, skin: 0xf6dcc0, shoe: 0xffffff, brow: 0xb8983a, longHair: true }); P.head.add(box(0.7, 0.6, 0.06, 0xf0f0ff, 0, 0.35, -0.34)); tag9(P.torso, 'BETHANY', 0, 0.5, 0.215, 0.42, 0.22); return P; }
function groom10() { const P = person({ shirt: 0x222228, pants: 0x222228, hair: 0x8a4a1a, skin: 0xe0ac69, shoe: 0x111111, brow: 0x5a2a10 }); P.torso.add(box(0.18, 0.6, 0.02, 0xffffff, 0, 0.5, 0.215)); P.torso.add(box(0.2, 0.08, 0.05, 0x111111, 0, 0.78, 0.23)); tag9(P.torso, 'TREVOR', 0.2, 0.35, 0.225, 0.34, 0.18); return P; }
function ruth10() { const P = person({ shirt: 0xb05be0, pants: 0xb05be0, dress: true, hair: 0xe8e8e8, skin: 0xf1c27d, shoe: 0x5a3a22, brow: 0xcccccc, bun: true }); tag9(P.torso, 'RUTH', 0, 0.45, 0.215, 0.3, 0.18); return P; }
function mic10(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(cyl(0.18, 0.2, 0.04, 0x222222, 10, 0, 0.02, 0)); g.add(box(0.04, 1.6, 0.04, 0x333333, 0, 0.8, 0)); g.add(box(0.07, 0.16, 0.07, 0x111111, 0, 1.65, 0.04)); return g; }
function pages10(n = 41) { const g = new THREE.Group(); g.add(box(0.36, 0.01 * n, 0.46, 0xffffff, 0, 0, 0)); g.add(box(0.37, 0.01, 0.47, 0xdddddd, 0, -0.005 * n + 0.1, 0)); return g; }
function hall10(W, o = {}) { room(W.scene, 0xf0d8e0, 0x8a5a3a, 16, false); W.scene.background = new THREE.Color(0xf0d8e0); const bn = sign9('BETHANY ♥ TREVOR', 3.4, 0.55, '#ff6fb5', '#ffffff'); bn.position.set(0, 4.2, -2.85); W.scene.add(bn); for (let i = 0; i < 7; i++) { const l = blob(0.12, 0xfff3a0, -3 + i, 4.9, -2.6); l.material = basic9(0xfff3a0); W.scene.add(l); } const ht = new THREE.Group(); ht.position.set(0, 0, -2.0); W.scene.add(ht); ht.add(box(3.2, 0.9, 0.8, 0xffffff, 0, 0.45, 0)); const C = new THREE.Group(); C.position.set(2.6, 0, -1.8); W.scene.add(C); C.add(box(0.8, 0.9, 0.8, 0xffffff, 0, 0.45, 0)); const tiers = [0.4, 0.3, 0.2].map((r, i) => { const t = cyl(r, r, 0.3, 0xfff6e8, 14, 0, 1.05 + i * 0.3, 0); C.add(t); return t; }); C.add(blob(0.06, 0xff3b6b, 0, 1.92, 0)); W.userData = { tiers, C }; for (const [x, z] of [[-3.0, 0.6], [3.2, 0.9]]) { W.scene.add(cyl(0.8, 0.8, 0.06, 0xffffff, 14, x, 0.8, z)); W.scene.add(cyl(0.82, 0.82, 0.7, 0xffffff, 14, x, 0.45, z)); } if (!o.noBand) { const st = box(2.2, 0.3, 1.2, 0x5a3a2a, -3.2, 0.15, -2.0); W.scene.add(st); } return { tiers, C }; }
function couple10(W, x = 0, z = -1.6, mode = '') { const B = bride10(), G = groom10(); B.g.position.set(x - 0.55, 0, z); G.g.position.set(x + 0.55, 0, z); W.scene.add(B.g, G.g); return { B, G }; }
const wtLab = (W, t) => L10(W, t, '#c2185b');
const talker = (who, o = {}) => S9({ set: W => { const h = hall10(W); W.scene.add(mic10(0.35, 1.5)); if (!o.lab && !o.word) { who === 'n' ? tN(W) : tY(W); } if (o.lab) wtLab(W, o.lab); return h; }, ex: o.couple ? [[bride10, [-1.0, -1.4, 0.3], o.cpose || 'happy'], [groom10, [0.1, -1.4, 0], o.cpose || 'happy']] : [], you: who === 'n' ? normalGuy : youWT, at: [0, 1.3, 0.15], props: (W, c) => { if (who === 'y') holdIn(c.P, pages10(o.pages ?? 41), 'lArm', -0.05, 0.15).rotation.x = PI / 2; else holdIn(c.P, paper9('', 0.2, 0.26), 'lArm', -0.05, 0.12); if (o.ferret) { const f = new THREE.Group(); f.add(box(0.5, 0.5, 0.04, 0xd9b84a, 0, 0, 0)); f.add(plane(0.42, 0.42, fitTex9('PICKLES', 300, 300, '#fff3d6', '#8a5a2a'), 0, 0, 0.025, false)); const fe = box(0.3, 0.07, 0.03, 0x8a5a2a, 0, 0.08, 0.035); f.add(fe); holdIn(c.P, f, 'rArm', -0.25, 0.1); } if (o.word) c.w = worldWord(W, o.word, { fg: '#d9342b', size: 0.24 }); }, pose: o.pose || 'talk', upd: (t, d, c) => { c.P.lArm.rotation.x = -1.2; c.P.rArm.rotation.x = o.ferret ? -1.6 : -0.3; if (c.w) { const h = headPos(c.P); c.w.position.set(h.x - 0.1, h.y + 0.6, h.z); pulse(c.w, t, 1, 0.9); } }, cam: o.wide ? cam10([0.4, 2.6, 7.6], [0, 1.6, -0.3], 0.5) : cam10([0.4, 2.3, 5.0], [0, 1.65, 0.8], 0.4) });
const wt = {
  couple: (mode) => S9({ set: W => { const h = hall10(W); if (mode === 'div') wtLab(W, 'DIVORCED'); const hs = mode === 'back' ? floatHearts(W, 6, 0, 2.9, -1.4, 0.6) : null; return { ...h, hs }; }, ex: [[bride10, [-0.55, -1.4, mode === 'div' ? PI : 0.3], mode === 'div' ? 'angry' : 'happy'], [groom10, [0.55, -1.4, mode === 'div' ? PI : -0.3], mode === 'div' ? 'angry' : 'happy']], upd: (t, d, c) => { if (mode === 'div') { c.ex[0].P.g.position.x = -0.55 - ease(clamp(t / d)) * 0.6; c.ex[1].P.g.position.x = 0.55 + ease(clamp(t / d)) * 0.6; c.ex[0].P.g.rotation.y = -1.2; c.ex[1].P.g.rotation.y = 1.2; } if (mode === 'back') { c.ex[0].P.rArm.rotation.set(-1.3, 0, -0.6); c.ex[1].P.lArm.rotation.set(-1.3, 0, 0.6); c.ex[0].P.g.position.x = -0.35; c.ex[1].P.g.position.x = 0.35; c.hs(t); } }, cam: cam10([0.2, 2.4, 3.6], [0, 1.9, -1.4], 0.4) }),
  grab: S9({ set: W => { const h = hall10(W); W.scene.add(mic10(0.35, 1.5)); return h; }, you: youWT, at: [-0.4, 1.3, 0.3], pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.0; c.P.g.position.x = lerp(-1.0, -0.2, ease(t / d)); }, cam: cam10([0.4, 2.3, 5.0], [0, 1.65, 0.8], 0.4) }),
  bored: (mode) => S9({ set: W => { const h = hall10(W); const r = rng(6); for (let i = 0; i < 7; i++) { const G = person9(i); G.g.position.set(-2.4 + i * 0.8, 0, 1.0 + (i % 2) * 0.8); G.g.rotation.y = PI; W.scene.add(G.g); G.sit(); G.g.position.y = -0.4; } if (mode === 'hour') wtLab(W, '1 HOUR'); if (mode === 'laugh') { tN(W); wtLab(W, 'HA HA HA'); } return h; }, you: mode === 'laugh' ? normalGuy : youWT, at: [0, -0.4, 0.15], props: (W, c) => { if (mode !== 'laugh') holdIn(c.P, pages10(), 'lArm', -0.05, 0.15).rotation.x = PI / 2; }, pose: 'talk', upd: (t, d, c, W) => { c.P.lArm.rotation.x = -1.2; W.scene.children.forEach(o => { }); }, cam: cam10([0.3, 2.4, 6.4], [0, 1.4, 0.2], 0.4) }),
  guests: (mode) => S9({ set: W => { const h = hall10(W); const gs = []; for (let i = 0; i < 6; i++) { const G = person9(i); G.g.position.set(-1.9 + i * 0.75, 0, 0.6 + (i % 2) * 0.5); W.scene.add(G.g); gs.push(G); } if (mode === 'laugh') { tN(W); } if (mode === 'hour') wtLab(W, '1 HOUR'); if (mode === 'empty') wtLab(W, 'NOBODY'); return { ...h, gs }; }, upd: (t, d, c) => { c.gs.forEach((G, i) => { G.sit(); G.g.position.y = -0.4; if (mode === 'laugh') { G.mouth.scale.set(2, 2 + sin(t * 18 + i), 1); G.g.rotation.x = -0.1 + sin(t * 14 + i) * 0.08; } else { G.mouth.scale.set(1, 0.4, 1); G.eyes.forEach(e => e.scale.y = 0.3); G.noBlink = true; G.head.rotation.x = 0.3; } }); }, cam: cam10([0.0, 2.6, 6.6], [0, 1.0, 0.6], 0.3) }),
  cake: S9({ set: W => { const h = hall10(W); wtLab(W, 'THE CAKE MELTS'); return h; }, upd: (t, d, c) => { const k = clamp(t / d); c.tiers.forEach((tr, i) => { tr.scale.set(1 + k * 0.5 * (i + 1) * 0.4, 1 - k * 0.6, 1 + k * 0.5 * (i + 1) * 0.4); tr.position.y = 1.05 - k * 0.1 + i * 0.3 * (1 - k * 0.6); tr.position.x = sin(i) * k * 0.15; }); }, cam: cam10([2.8, 1.9, 0.4], [2.6, 1.2, -1.8], 0.3) }),
  band: S9({ set: W => { const h = hall10(W, { noBand: true }); const bs = [0, 1, 2].map(i => { const P = person({ shirt: 0x111111, pants: 0x111111, hair: [0x2b1a10, 0xd9b84a, 0x111111][i], skin: [0xf1c27d, 0x8d5524, 0xe0ac69][i] }); W.scene.add(P.g); const ins = i === 0 ? box(0.3, 0.7, 0.08, 0xd9342b) : i === 1 ? cyl(0.3, 0.3, 0.4, 0xeeeeee, 12) : box(0.15, 0.9, 0.15, 0x8a5a2a); holdIn(P, ins, 'rArm', -0.2, 0.2); return P; }); wtLab(W, 'BYE'); return { ...h, bs }; }, upd: (t, d, c) => c.bs.forEach((P, i) => { P.g.position.set(lerp(-1.5, 2.5, t / d) - i * 1.1, 0, 0.5 + i * 0.3); P.g.rotation.y = PI / 2; walkCycle(P, t + i, 9, 0.6); P.rArm.rotation.x = -0.6; }), cam: cam10([0.3, 2.4, 6.8], [0.3, 1.4, 0.3], 0.4) }),
  ruth: (mode) => S9({ set: W => { const h = hall10(W); W.scene.add(cyl(0.8, 0.8, 0.06, 0xffffff, 14, 0, 0.8, 0)); W.scene.add(cyl(0.82, 0.82, 0.7, 0xffffff, 14, 0, 0.45, 0)); const sb = soupBowl(); sb.scale.setScalar(1.6); sb.position.set(0, 0.83, 0.35); W.scene.add(sb); if (mode === 'soup') { wtLab(W, 'IN THE SOUP'); const z = worldWord(W, 'Z z z', { fg: '#3b6fd6', size: 0.22 }); z.position.set(0.5, 2.0, 0.6); } return h; }, you: ruth10, at: [0, 0.95, PI, 0], pose: mode === '' ? 'happy' : 'sleep', upd: (t, d, c) => { c.P.sit(); c.P.g.position.y = -0.35; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -1.0; if (mode !== '') { const k = mode === 'soup' ? 1 : ease(clamp(t / d)); c.P.torso.rotation.x = 0; c.P.head.rotation.x = 0.4 * k; c.P.g.rotation.x = 0.55 * k; } c.P.g.rotation.y = PI; }, cam: cam10([1.3, 2.2, -2.2], [0, 1.1, 0.4], 0.3) }),
  final: S9({ set: W => hall10(W), you: youWT, at: [0, 1.3, 0.15], props: (W, c) => { holdIn(c.P, pages10(), 'lArm', -0.05, 0.15).rotation.x = PI / 2; }, pose: 'smug', upd: (t, d, c) => { c.P.lArm.rotation.x = -1.2; }, cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.toast = [
  { at: 0, build: talker('n', {}) }, { at: 2, build: talker('n', { lab: '2 MINUTES' }) }, { at: 3, build: wt.couple('') }, { at: 5, build: wt.grab },
  { at: 6, build: push8(W => hall10(W), youWT, [0, 1.8, 0.2]) }, { at: 9, build: talker('y', { lab: '41 PAGES', pose: 'smug' }) }, { at: 11, build: talker('n', { couple: true, wide: true }) },
  { at: 13, build: talker('y', { ferret: true, lab: 'PICKLES' }) }, { at: 15, build: wt.guests('hour') }, { at: 16, build: wt.guests('laugh') }, { at: 18, build: talker('y', { word: 'AND THEN...' }) }, { at: 20, build: talker('y', { word: 'THE END?', lab: 'THE WHOLE MOVIE' }) },
  { at: 21, build: wt.cake }, { at: 22, build: wt.band }, { at: 23, build: wt.ruth('') }, { at: 24, build: wt.ruth('fall') }, { at: 25, build: wt.ruth('soup') },
  { at: 26, build: talker('y', { lab: 'PAGE 30', pages: 15 }) }, { at: 27, build: wt.couple('div') }, { at: 29, build: talker('y', { lab: 'PAGE 40', pages: 4 }) }, { at: 30, build: wt.couple('back') },
  { at: 31, build: talker('n', { lab: 'CHEERS!', pose: 'happy' }) }, { at: 33, build: wt.guests('empty') }, { at: 34, build: talker('y', { word: 'ANY QUESTIONS?', pages: 1, pose: 'smug' }) }, { at: 35, build: wt.final },
];

/* =========================== GARAGE SALE / WALT + RICARDO THE FLAMINGO (batch 10, classic) =========================== */
function youYS() { const P = person({ shirt: 0x2e7a4a, pants: 0xd8c08a, hair: 0xf2d06a, skin: 0xf1c27d, shoe: 0x5a3a22, brow: 0xd8b04a }); for (let i = 0; i < 5; i++) { const s = box(0.12, 0.22, 0.12, 0xf2d06a, -0.24 + i * 0.12, 0.72, 0.05); s.rotation.z = (i - 2) * 0.2; P.head.add(s); } P.head.add(box(0.5, 0.12, 0.08, 0xd8b04a, 0, 0.06, 0.28)); return P; }
function walt10(o = {}) { const P = person({ shirt: 0xb8860b, pants: 0x5a5a5a, hair: 0xdddddd, skin: 0xe0ac69, shoe: 0x3a2a1a, brow: 0xcccccc }); P.torso.add(box(0.3, 0.86, 0.44, 0xf2e8d0, 0, 0.43, 0.01)); P.head.add(cyl(0.42, 0.42, 0.05, 0x5a4a3a, 10, 0, 0.62, 0)); P.head.add(cyl(0.3, 0.3, 0.2, 0x5a4a3a, 10, 0, 0.72, 0)); P.head.add(box(0.5, 0.03, 0.03, 0x111111, 0, 0.37, 0.31)); if (o.tag !== false) tag9(P.torso, 'WALT', 0, 0.5, 0.225, 0.3, 0.18); return P; }
function ricardo10(o = {}) { const g = new THREE.Group(); const C = 0xff6fb5; for (const x of [-0.06, 0.06]) g.add(box(0.03, 0.6, 0.03, 0xff3b8b, x, 0.3, 0)); g.add(box(0.3, 0.26, 0.48, C, 0, 0.72, 0)); g.add(box(0.06, 0.55, 0.06, C, 0, 1.05, 0.2)); g.add(box(0.14, 0.14, 0.18, C, 0, 1.35, 0.24)); const bk = box(0.07, 0.07, 0.16, 0x222222, 0, 1.3, 0.38); bk.rotation.x = 0.5; g.add(bk); for (const x of [-0.071, 0.071]) g.add(box(0.01, 0.04, 0.04, 0x111111, x, 1.38, 0.27)); if (o.shades) { g.add(box(0.2, 0.05, 0.03, 0x111111, 0, 1.38, 0.33)); } if (o.tag) { const t = nameTag('RICARDO', 0.3, 0.18); t.position.set(0, 0.72, 0.25); g.add(t); } g.scale.setScalar(o.s ?? 1.2); return g; }
function tag10(text, s = 0.32) { const g = new THREE.Group(); g.add(plane(s, s * 0.6, fitTex9(text, 300, 180, '#ffffff', '#d9342b'), 0, 0, 0, false)); return g; }
function car10(c = 0x3b6fd6) { const g = new THREE.Group(); g.add(box(3.0, 0.7, 1.5, c, 0, 0.6, 0)); g.add(box(1.6, 0.6, 1.4, c, -0.2, 1.2, 0)); g.add(box(1.5, 0.45, 1.42, 0x9fd8ff, -0.2, 1.2, 0)); for (const x of [-1.0, 1.0]) for (const z of [-0.75, 0.75]) { const w = cyl(0.32, 0.32, 0.2, 0x222222, 10, x, 0.32, z); w.rotation.x = PI / 2; g.add(w); } return g; }
function fridge10() { const g = new THREE.Group(); g.add(box(0.8, 1.9, 0.7, 0xf2f2f2, 0, 0.95, 0)); g.add(box(0.05, 0.4, 0.05, 0x999999, 0.3, 1.3, 0.37)); g.add(box(0.78, 0.02, 0.02, 0xbbbbbb, 0, 1.2, 0.36)); return g; }
function lamp10() { const lp = new THREE.Group(); lp.add(cyl(0.1, 0.12, 0.05, 0xd9b84a, 8, 0, 0.03, 0)); lp.add(cyl(0.02, 0.02, 0.45, 0xd9b84a, 6, 0, 0.25, 0)); lp.add(cyl(0.12, 0.22, 0.24, 0x7ad9c8, 8, 0, 0.55, 0)); return lp; }
function yardYS(W, o = {}) { outside(W.scene); const H = house(o.walt ? 0xd8c8f0 : 0xf2d6a2); H.position.set(-1.2, 0, -4.8); W.scene.add(H); const G = new THREE.Group(); G.position.set(2.6, 0, -4.8); W.scene.add(G); G.add(box(2.6, 2.4, 3, 0xe8c8a0, 0, 1.2, 0)); const gd = box(2.0, 1.8, 0.05, o.open ? 0x2a2a2a : 0xffffff, 0, 0.9, 1.51); G.add(gd); const T = new THREE.Group(); T.position.set(0.3, 0, -1.2); W.scene.add(T); T.add(box(2.4, 0.06, 0.8, 0xdddddd, 0, 0.8, 0)); for (const x of [-1.1, 1.1]) T.add(box(0.05, 0.8, 0.7, 0x888888, x, 0.4, 0)); const r = rng(4); for (let i = 0; i < 6; i++) { const it = box(0.25, 0.2 + r() * 0.2, 0.25, [0xd9342b, 0x3b6fd6, 0xffd21f, 0x6ad36a, 0xb05be0, 0xff8a2a][i], -0.95 + i * 0.38, 0.95, 0.05); T.add(it); const tg = tag10('$' + [1, 2, 5, 1, 3, 4][i], 0.18); tg.position.set(-0.95 + i * 0.38, 0.88, 0.42); T.add(tg); } if (!o.noSign) { const s = sign9(o.walt ? "WALT'S GARAGE SALE" : 'GARAGE SALE', 2.2, 0.5, '#ffd21f', '#d9342b'); s.position.set(-2.6, 1.4, 0.4); s.rotation.y = 0.4; W.scene.add(s); W.scene.add(box(0.06, 1.2, 0.06, 0x7a4f2a, -2.6, 0.6, 0.35)); } return { H, T, G }; }
const ysLab = (W, t) => L10(W, t, '#d9342b');
const ys = {
  sale: (mode) => S9({ set: W => { const c = yardYS(W); if (mode === 'three') ysLab(W, '$3'); return c; }, you: youYS, at: [0.2, -1.9, 0, 0], props: (W, c) => { if (mode !== '') holdIn(c.P, lamp10(), 'rArm', -0.1, 0.12); }, pose: 'happy', upd: (t, d, c) => { if (mode !== '') c.P.rArm.rotation.x = -1.4; }, cam: cam10([0.4, 2.6, 6.6], [0.2, 1.4, -1.2], 0.5) }),
  nobody: S9({ set: W => { yardYS(W); ysLab(W, 'NOBODY'); const tw = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = box(0.5, 0.04, 0.04, 0xb8945a); b.rotation.set(i, i * 2, i * 0.7); tw.add(b); } W.scene.add(tw); return { tw }; }, upd: (t, d, c) => { c.tw.position.set(lerp(-3, 3, t / d), 0.3 + Math.abs(sin(t * 6)) * 0.3, 1.2); c.tw.rotation.z = -t * 6; }, cam: cam10([0.0, 2.0, 7.0], [0, 1.0, 0], 0.3) }),
  walt: (mode) => S9({ w: mode === 'hours' ? { sky: 0xf2a26a, sun: 1.6, sunColor: 0xffb070 } : {}, set: W => { const c = yardYS(W); if (mode === 'buys') ysLab(W, 'BOUGHT: 0'); if (mode === 'hours') ysLab(W, '5 HOURS'); return c; }, ex: [[youYS, [-1.6, -1.6, 0.4], mode === 'hours' ? 'sad' : 'smug']], you: walt10, at: [0.4, -0.5, PI], pose: mode === 'buys' ? 'smug' : '', upd: (t, d, c) => { if (mode === 'arrive') { c.P.g.position.x = lerp(1.2, 0.5, t / d); c.P.g.rotation.y = -PI / 2; walkCycle(c.P, t, 9, 0.6); } if (mode === 'touch') { c.P.rArm.rotation.x = -1.4 + sin(t * 4) * 0.3; c.P.g.position.x = 0.4 + sin(t * 1.5) * 0.6; c.P.head.rotation.x = 0.4; } if (mode === 'buys') { c.P.g.rotation.y = 0.3; c.P.lArm.rotation.z = -0.8; c.P.rArm.rotation.z = 0.8; } if (mode === 'hours') { c.P.head.rotation.x = 0.4; c.P.rArm.rotation.x = -1.3; } }, cam: cam10([0.6, 2.6, 5.8], [0, 1.5, -1.0], 0.4) }),
  tags: (mode) => S9({ set: W => { const c = yardYS(W); const r = rng(7); for (let i = 0; i < 14; i++) { const tg = tag10('$' + (1 + Math.floor(r() * 9)), 0.4); tg.position.set(-3 + r() * 6.2, 0.6 + r() * 2.6, -3.25); W.scene.add(tg); } if (mode === 'every') ysLab(W, 'EVERYTHING'); return c; }, you: youYS, at: [0.6, 0.6, PI], props: (W, c) => holdIn(c.P, tag10('$1', 0.26), 'rArm', -0.1, 0.1), pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.0 + Math.abs(sin(t * 8)) * 0.8; c.P.g.position.x = 0.6 + sin(t * 2) * 0.5; }, cam: cam10([0.4, 2.8, 7.6], [0.2, 1.8, -2.4], 0.5) }),
  item: (what) => S9({ set: W => { yardYS(W, { noSign: true }); const o = what === 'car' ? car10() : what === 'fridge' ? fridge10() : ricardo10({ tag: what === 'name' }); o.position.set(0, 0, 0.8); if (what === 'car') o.rotation.y = 0.3; W.scene.add(o); const tg = tag10(what === 'car' ? '$5' : what === 'fridge' ? '$2' : '$1', 0.5); tg.position.set(what === 'car' ? 0.3 : what === 'fridge' ? 0.25 : 0.75, what === 'car' ? 1.75 : what === 'fridge' ? 1.6 : 1.1, what === 'car' ? 1.6 : 1.25); W.scene.add(tg); return { o }; }, cam: what === 'car' ? cam10([1.2, 2.4, 6.0], [0.1, 1.0, 0.8], 0.4) : what === 'fridge' ? cam10([0.4, 1.8, 4.4], [0, 1.1, 0.8], 0.4) : cam10([0.4, 1.9, 4.6], [0.1, 1.2, 0.8], 0.3) }),
  buy: (mode) => S9({ set: W => { const c = yardYS(W); const tg = tag10('$42', 1.0); tg.position.set(-1.2, 2.4, -3.2); W.scene.add(tg); if (mode === 'sold') ysLab(W, 'SOLD!'); if (mode === 'house') ysLab(W, 'EVEN THE HOUSE'); if (mode === 'price') ysLab(W, '$42'); const R = ricardo10(); R.position.set(2.2, 0, 0.6); W.scene.add(R); return c; }, ex: [[youYS, [-1.0, 0.4, 0.5], mode === 'sold' ? 'happy' : 'shock']], you: walt10, at: [0.7, 0.6, -0.5], props: (W, c) => { const m = money(1.0); m.rotation.x = PI / 2; holdIn(c.P, m, 'rArm', -0.12, 0.1); }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; }, cam: mode === 'sold' ? cam10([0.2, 2.4, 5.6], [0, 1.6, 0.4], 0.4) : cam10([0.0, 3.2, 9.4], [-0.4, 2.2, -1.6], 0.5) }),
  movein: S9({ set: W => { yardYS(W, { noSign: true }); ysLab(W, 'NEW OWNER'); }, you: walt10, at: [-1.2, -3.0, 0], pose: 'happy wave', cam: cam10([-0.4, 2.6, 4.8], [-1.2, 1.9, -3.0], 0.4) }),
  garage: (mode) => S9({ w: { hemi: 1.6 }, set: W => { room(W.scene, 0xb8b0a0, 0x8a8a8a, 14, false); W.scene.add(box(0.9, 0.12, 2.0, 0x3b6fd6, 0.6, 0.06, -0.4)); W.scene.add(box(0.5, 0.15, 0.3, 0xffffff, 0.6, 0.15, -1.2)); W.scene.add(box(3, 0.5, 0.5, 0x7a4f2a, -2.2, 1.6, -2.7)); for (let i = 0; i < 5; i++) W.scene.add(box(0.4, 0.4, 0.4, 0xc8a06a, -3.2 + i * 0.5, 2.05, -2.7)); W.scene.add(cyl(0.3, 0.3, 0.8, 0x555555, 10, 2.2, 0.4, -2.2)); if (mode === 'garage') ysLab(W, 'THE GARAGE'); }, you: youYS, at: [-0.6, 0.3, 0.3], pose: 'sad', cam: cam10([0.3, 2.4, 5.0], [-0.2, 1.3, -0.6], 0.4) }),
  waltsale: (mode) => S9({ set: W => { const c = yardYS(W, { walt: true }); if (mode === 'all') ysLab(W, 'ALL OF IT'); if (mode === 'nine') ysLab(W, '$9,000'); const R = ricardo10(); R.position.set(1.8, 0, -0.4); W.scene.add(R); const tg = tag10('NOT FOR SALE', 0.5); tg.position.set(1.8, 1.9, -0.2); W.scene.add(tg); return c; }, ex: [[() => walt10(), [0.1, -2.0, 0], 'happy']], you: youYS, at: [-0.4, 0.4, PI * 0.72], props: (W, c) => { if (mode !== '') { const st = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = money(0.9); m.position.y = i * 0.04; st.add(m); } holdIn(c.P, st, 'rArm', -0.1, 0.15); } }, pose: mode === '' ? 'shock' : 'sad', upd: (t, d, c) => { if (mode !== '') c.P.rArm.rotation.x = -1.5; }, cam: cam10([1.4, 2.6, 5.4], [0.2, 1.5, -1.0], 0.4) }),
  ricardo: (mode) => S9({ set: W => { yardYS(W, { walt: true, noSign: true }); const R = ricardo10({ shades: mode === 'happy', tag: true }); R.position.set(0.5, 0, 0.6); W.scene.add(R); const hs = floatHearts(W, 5, 0.3, 2.2, 0.8, 0.5); if (mode === 'happy') ysLab(W, 'HAPPIER'); return { hs, R }; }, ex: mode === 'keep' ? [[() => walt10(), [-0.2, 0.4, 0.6], 'happy']] : [], upd: (t, d, c) => { c.hs(t); c.R.rotation.y = sin(t * 2) * 0.2; if (c.ex[0]) c.ex[0].P.rArm.rotation.set(-1.0, 0, -0.8); }, cam: cam10([0.3, 2.2, 5.4], [0.1, 1.4, 0.6], 0.4) }),
  final: S9({ w: { hemi: 1.6 }, set: W => { room(W.scene, 0xb8b0a0, 0x8a8a8a, 14, false); }, you: youYS, at: [0, 0.3, 0], pose: 'sad', cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.yardsale = [
  { at: 0, build: ys.sale('') }, { at: 1, build: ys.sale('lamp') }, { at: 2, build: ys.sale('three') }, { at: 3, build: ys.nobody }, { at: 4, build: ys.walt('arrive') }, { at: 5, build: ys.walt('touch') }, { at: 6, build: ys.walt('buys') }, { at: 7, build: ys.walt('hours') },
  { at: 9, build: push8(W => yardYS(W), youYS, [0, 1.6, 0.2]) }, { at: 12, build: ys.tags('') }, { at: 13, build: ys.tags('every') }, { at: 14, build: ys.item('car') }, { at: 15, build: ys.item('fridge') }, { at: 16, build: ys.item('flamingo') }, { at: 17, build: ys.item('name') },
  { at: 18, build: ys.buy('sold') }, { at: 19, build: ys.buy('house') }, { at: 20, build: ys.buy('price') }, { at: 21, build: ys.movein }, { at: 22, build: ys.garage('') }, { at: 23, build: ys.garage('garage') },
  { at: 24, build: ys.waltsale('') }, { at: 26, build: ys.waltsale('all') }, { at: 28, build: ys.waltsale('nine') }, { at: 29, build: ys.ricardo('keep') }, { at: 30, build: ys.ricardo('happy') }, { at: 32, build: ys.final },
];

/* =========================== MESSAGE IN A BOTTLE / CLARENCE + MORRIS (batch 10, time skips) =========================== */
function youMB(o = {}) { const P = person({ shirt: 0xff6f91, pants: 0x3bb0ff, hair: 0x2b1a10, skin: 0xc68642, shoe: 0xffd21f, brow: 0x1a0a05 }); P.head.add(box(0.66, 0.24, 0.66, 0x2b1a10, 0, 0.62, -0.05)); P.torso.add(box(0.15, 0.15, 0.02, 0xffffff, -0.15, 0.6, 0.215)); P.torso.add(box(0.15, 0.15, 0.02, 0xffffff, 0.15, 0.3, 0.215)); if (o.beard) P.head.add(box(0.5, 0.2, 0.1, 0x2b1a10, 0, 0.05, 0.28)); return P; }
function mom10() { const P = person({ shirt: 0x6ad36a, pants: 0x6ad36a, dress: true, hair: 0xbbbbbb, skin: 0xc68642, shoe: 0x5a3a22, brow: 0x888888, bun: true }); return P; }
function bottle10(s = 1) { const g = new THREE.Group(); const gm = new THREE.MeshLambertMaterial({ color: 0x5ac85a, transparent: true, opacity: 0.55 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 10), gm); b.position.y = 0.18; g.add(b); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.14, 10), gm); n.position.y = 0.43; g.add(n); g.add(cyl(0.035, 0.035, 0.06, 0xb8864a, 8, 0, 0.52, 0)); g.add(box(0.1, 0.25, 0.02, 0xfff3d6, 0, 0.18, 0)); g.scale.setScalar(s); return g; }
function beachMB(W, o = {}) { W.scene.add(sunSprite()); W.scene.add(box(80, 0.2, 14, 0xf2d6a0, 0, -0.1, 6)); const wa = box(160, 0.2, 120, 0x2a8ad9, 0, -0.05, -61); W.scene.add(wa); const r = rng(3); for (let i = 0; i < 30; i++) { const f = box(0.6 + r(), 0.02, 0.06, 0xffffff, (r() - 0.5) * 20, 0.06, -1 - r() * 20); W.scene.add(f); } if (o.house) { const h = house(0xf2c8a8); h.position.set(2.5, 0, 6); W.scene.add(h); } for (const x of [-4, 5]) { W.scene.add(cyl(0.08, 0.12, 2.6, 0x8a5a2a, 6, x, 1.3, 3)); for (let k = 0; k < 5; k++) { const l = box(1.2, 0.05, 0.3, 0x3f9e3f, x + Math.cos(k * 1.3) * 0.5, 2.6, 3 + sin(k * 1.3) * 0.5); l.rotation.y = -k * 1.3; l.rotation.z = -0.3; W.scene.add(l); } } }
function seaMB(W, o = {}) { W.scene.add(sunSprite()); W.scene.add(box(200, 0.2, 200, 0x2a8ad9, 0, -0.1, 0)); const r = rng(o.seed ?? 5); const ws = []; for (let i = 0; i < 40; i++) { const f = box(0.6 + r(), 0.03, 0.08, 0xffffff, (r() - 0.5) * 16, 0.02, 4 - r() * 30); W.scene.add(f); ws.push(f); } return { ws }; }
const swimMB = (P, t) => { P.g.position.y = -1.75 + sin(t * 4) * 0.05; P.lArm.rotation.x = -2.6 + sin(t * 8) * 0.9; P.rArm.rotation.x = -2.6 - sin(t * 8) * 0.9; P.lArm.rotation.z = -0.3; P.rArm.rotation.z = 0.3; };
function morris10(o = {}) { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 6, 0, PI * 2, 0, PI / 2), mat(0x3a6a3a)); sh.scale.set(1.2, 0.6, 1.5); sh.position.y = 0.05; sh.castShadow = true; g.add(sh); for (let i = 0; i < 5; i++) g.add(box(0.5, 0.05, 0.5, 0x5a8a4a, (i % 3 - 1) * 0.55, 0.62 - Math.abs(i % 3 - 1) * 0.1, -0.5 + Math.floor(i / 3) * 0.9)); const hd = new THREE.Group(); hd.position.set(0, 0.15, 1.6); g.add(hd); hd.add(box(0.45, 0.38, 0.55, 0x8ab05a, 0, 0, 0)); for (const x of [-0.12, 0.12]) { hd.add(box(0.08, 0.08, 0.02, 0x111111, x, 0.07, 0.28)); hd.add(box(0.12, 0.04, 0.03, 0xeeeeee, x, 0.15, 0.28)); } if (o.glasses) { hd.add(box(0.4, 0.03, 0.03, 0x111111, 0, 0.07, 0.3)); for (const x of [-0.12, 0.12]) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 4, 10), mat(0x111111)); gl.position.set(x, 0.07, 0.3); hd.add(gl); } } const fl = []; for (const [x, z] of [[-1.1, 0.8], [1.1, 0.8], [-1.0, -0.9], [1.0, -0.9]]) { const f = box(0.7, 0.08, 0.3, 0x8ab05a, x, 0.05, z); g.add(f); fl.push(f); } if (o.tag) { const t = nameTag('MORRIS', 0.5, 0.3); t.position.set(0, 0.3, 1.35); g.add(t); } g.userData = { hd, fl }; return g; }
function gull10(o = {}) { const b = bird(0xffffff); b.scale.setScalar(o.s ?? 2.2); b.userData.wings.forEach(w => w.material = mat(0xbbbbbb)); if (o.tag) { const t = nameTag('CLARENCE', 0.2, 0.12); t.position.set(0, 0.15, 0.18); b.add(t); } if (o.bottle) { const bq = bottle10(0.3); bq.rotation.x = PI / 2; bq.position.set(0, 0.26, 0.3); b.add(bq); } return b; }
function islandMB(W) { seaMB(W); W.scene.add(blob(3.5, 0xf2d6a0, 0, -2.8, -1.0, 1)); W.scene.add(cyl(0.1, 0.14, 3.0, 0x8a5a2a, 6, -1.0, 1.9, -1.8)); for (let k = 0; k < 6; k++) { const l = box(1.4, 0.05, 0.35, 0x3f9e3f, -1.0 + Math.cos(k * 1.05) * 0.6, 3.35, -1.8 + sin(k * 1.05) * 0.6); l.rotation.y = -k * 1.05; l.rotation.z = -0.3; W.scene.add(l); } }
const mbLab = (W, t) => L10(W, t, '#1565c0');
const DAYMB = (W, t) => camLabel(W, t, { bg: '#ffd21f', fg: '#111', size: 0.24, y: 0.55 });
const mb = {
  write: (mode) => S9({ set: W => { beachMB(W); W.scene.add(box(1.2, 0.06, 0.7, 0xc8945a, 0, 0.75, 0.6)); for (const x of [-0.5, 0.5]) W.scene.add(box(0.06, 0.75, 0.6, 0xa8743a, x, 0.37, 0.6)); W.scene.add(box(0.3, 0.01, 0.4, 0xfff3d6, 0.1, 0.79, 0.65)); }, you: youMB, at: [0, 1.4, PI], props: (W, c) => { if (mode === 'bottle') holdIn(c.P, bottle10(1.2), 'rArm', -0.1, 0.1); else holdIn(c.P, box(0.03, 0.25, 0.03, 0xffd21f), 'rArm', -0.1, 0.1); }, pose: 'happy', upd: (t, d, c) => { c.P.sit(); c.P.g.position.y = -0.45; c.P.lArm.rotation.x = -1.0; c.P.rArm.rotation.x = -1.2 + sin(t * 10) * 0.1; c.P.g.rotation.y = PI; }, cam: cam10([0.6, 2.3, -2.2], [0, 1.3, 1.0], 0.4) }),
  note: S9({ set: W => { beachMB(W); const p = paper9('HELLO.', 1.0, 1.3, '#1a1a1a', '#fff3d6'); p.position.set(0, 1.4, 0); W.scene.add(p); }, upd: (t, d, c, W) => { }, cam: cam10([0, 1.4, 2.4], [0, 1.4, 0], 0.4) }),
  throw: (mode) => S9({ set: W => { beachMB(W); const b = bottle10(1.2); W.scene.add(b); return { b }; }, you: youMB, at: [0, 2.0, PI], pose: 'happy', upd: (t, d, c) => { const k = clamp(t / (d * 0.9)); c.P.rArm.rotation.x = -2.8 + k * 2.4; if (mode === 'ocean') { c.b.position.set(0.3, 0.05 + sin(t * 3) * 0.04, -6); c.b.rotation.z = 1.3; } else { c.b.position.set(0.4, 2.6 + sin(k * PI) * 2.5 - k * 2.5, 2.0 - k * 7); c.b.rotation.x = t * 8; } }, cam: mode === 'ocean' ? cam10([0.6, 1.4, -3.0], [0.3, 0.2, -6], 0.4) : cam10([0.8, 2.8, 6.0], [0, 1.4, -1.5], 0.4) }),
  wait: (mode) => S9({ set: W => { beachMB(W); if (mode === 'four') mbLab(W, '4 MINUTES'); }, you: youMB, at: [0, 1.6, PI], pose: mode === 'four' ? 'sad' : 'smug', upd: (t, d, c) => { c.P.sit(); c.P.g.position.y = -0.8; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.6; c.P.g.rotation.y = PI; c.P.head.rotation.y = sin(t * 2) * 0.3; }, cam: cam10([1.8, 2.5, -2.4], [0, 1.0, 1.6], 0.3) }),
  swim: (mode) => S9({ set: W => { if (mode === 'dive') beachMB(W); else seaMB(W, { seed: mode.length }); if (mode === 'day1') DAYMB(W, 'DAY 1'); let b = null; if (mode === 'day1' || mode === 'see') { b = bottle10(1.4); b.rotation.z = 1.3; b.position.set(0.3, 0.1, -2.4); W.scene.add(b); } if (mode === 'day40') { DAYMB(W, 'DAY 40'); } if (mode === 'home') { W.scene.add(box(80, 0.4, 14, 0xf2d6a0, 0, 0.0, -16)); const h = house(0xf2c8a8); h.position.set(1.5, 0, -14); W.scene.add(h); } return { b }; }, you: () => youMB({ beard: mode === 'day40' || mode === 'home' }), at: [0, 0, PI], pose: mode === 'see' ? 'gasp' : mode === 'dive' ? 'happy' : 'smug', upd: (t, d, c) => { if (mode === 'dive') { c.P.g.position.z = lerp(1.0, -3.0, t / d); runCycle(c.P, t, 16); c.P.g.position.y -= clamp((-c.P.g.position.z + 0.5) / 3.5) * 1.6; } else swimMB(c.P, t); if (c.b) c.b.position.y = 0.08 + sin(t * 3) * 0.05; }, cam: mode === 'dive' ? cam10([0.8, 2.6, 5.4], [0, 1.0, -1.0], 0.4) : cam10([1.4, 1.7, -4.4], [-0.2, 0.4, 0], 0.3) }),
  gull: (mode) => S9({ set: W => { seaMB(W); const G = gull10({ tag: mode !== 'swoop', bottle: mode === 'steal' }); W.scene.add(G); let b = null; if (mode === 'swoop') { b = bottle10(1.4); b.rotation.z = 1.3; b.position.set(0.4, 0.1, -2.2); W.scene.add(b); } if (mode === 'steal') mbLab(W, 'STOLEN'); return { G, b }; }, ex: [[youMB, [0, 1.2, PI], 'shock']], upd: (t, d, c) => { swimMB(c.ex[0].P, t); c.ex[0].P.g.position.y = -1.75; const a = sin(t * 18) * 0.7; c.G.userData.wings[0].rotation.z = a; c.G.userData.wings[1].rotation.z = -a; if (mode === 'swoop') c.G.position.set(lerp(-3, 0.4, clamp(t / d)), lerp(3.5, 0.6, clamp(t / d)), -2.2); else if (mode === 'name') { c.G.position.set(0.2, 1.4 + sin(t * 3) * 0.1, -0.6); c.G.rotation.y = PI * 0.0; } else { c.G.position.set(lerp(0.4, 3.5, t / d), lerp(0.8, 3.6, t / d), -2.2); c.G.rotation.y = PI / 2; } }, cam: mode === 'name' ? cam10([0.3, 1.5, 1.8], [0.2, 1.4, -0.6], 0.3) : cam10([0.4, 1.8, 3.6], [0.4, 1.2, -1.6], 0.3) }),
  turtle: (mode) => S9({ set: W => { seaMB(W, { seed: 9 }); const M = morris10({ tag: mode === 'name', glasses: mode === 'old' || mode === 'slow' }); W.scene.add(M); if (mode === 'day6') DAYMB(W, 'DAY 6'); if (mode === 'old') mbLab(W, 'AGE 90'); if (mode === 'slow') mbLab(W, '0.2 MPH'); return { M }; }, you: () => youMB({ beard: mode !== 'day6' }), at: [0, 0, 0, 0.3], pose: mode === 'slow' ? 'sad' : 'happy', upd: (t, d, c) => { c.M.position.y = sin(t * 2) * 0.05; c.M.userData.fl.forEach((f, i) => f.rotation.y = sin(t * (mode === 'slow' ? 1 : 3) + i) * 0.3); c.P.sit(); c.P.g.position.set(0, 0.05 + c.M.position.y, -0.3); c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.8; }, cam: mode === 'name' || mode === 'old' ? cam10([0.6, 1.2, 4.0], [0, 0.6, 1.2], 0.3) : cam10([2.4, 2.6, 4.8], [0, 1.2, 0.2], 0.4) }),
  island: (mode) => S9({ set: W => { islandMB(W); if (mode === 'day19') DAYMB(W, 'DAY 19'); let b = null; if (mode !== 'day19') { b = bottle10(1.6); b.rotation.z = 1.4; b.position.set(0.8, 0.78, 1.0); W.scene.add(b); } return { b }; }, you: () => youMB({ beard: true }), at: [-0.5, 1.4, 0.3, 0.6], pose: mode === 'see' ? 'gasp' : 'happy', upd: (t, d, c) => { if (mode === 'day19') { c.P.g.rotation.x = -1.2; c.P.g.position.y = 0.1; c.P.g.position.z = 1.8; } }, cam: cam10([0.6, 2.7, 7.2], [0, 1.4, 0], 0.4) }),
  open: (mode) => S9({ set: W => { islandMB(W); if (mode === 'yours') mbLab(W, "IT'S YOURS"); }, you: () => youMB({ beard: true }), at: [0, 0.6, 0, 0.6], props: (W, c) => { if (mode === 'open') { const b = bottle10(1.3); holdIn(c.P, b, 'rArm', -0.1, 0.1); } else holdIn(c.P, paper9('HELLO.', 0.4, 0.5, '#1a1a1a', '#fff3d6'), 'rArm', -0.3, 0.1); }, pose: mode === 'yours' ? 'shock' : 'gasp', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; }, cam: 'face', r0: 3.4, r1: 2.7 }),
  mom: (mode) => S9({ set: W => { beachMB(W, { house: true }); }, ex: [[() => youMB({ beard: true }), [0.6, 0.6, -0.5], mode === 'hello' ? 'happy wave' : 'smug']], you: mom10, at: [-0.5, 1.0, 0.6], word: mode === 'where' ? 'WHERE WERE YOU?' : mode === 'hello' ? null : null, wfg: '#d9342b', wsize: 0.24, wordAt: c => { const h = headPos(c.P); return [h.x + 0.2, h.y + 0.65, h.z]; }, props: (W, c) => { if (mode === 'hello') { c.w2 = worldWord(W, 'HELLO.', { fg: '#1565c0', size: 0.26 }); } }, pose: 'angry', upd: (t, d, c) => { c.P.lArm.rotation.set(0, 0, -0.9); c.P.rArm.rotation.set(0, 0, 0.9); c.P.lArm.rotation.x = 0.4; c.P.rArm.rotation.x = 0.4; if (c.w2) { const h = headPos(c.ex[0].P); c.w2.position.set(h.x, h.y + 0.6, h.z); pulse(c.w2, t, 1, 0.9); } }, cam: cam10([0.2, 2.3, 5.0], [0, 1.7, 0.6], 0.4) }),
  final: S9({ set: W => beachMB(W, { house: true }), you: () => youMB({ beard: true }), at: [0, 0.8, 0], pose: 'happy', cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.bottle = [
  { at: 0, build: mb.write('') }, { at: 1, build: mb.write('bottle') }, { at: 2, build: mb.note }, { at: 4, build: mb.throw('') }, { at: 5, build: mb.throw('ocean') }, { at: 6, build: mb.wait('') }, { at: 7, build: mb.wait('four') },
  { at: 8, build: push8(W => beachMB(W), youMB, [0, 1.8, 0.2]) }, { at: 11, build: mb.swim('dive') }, { at: 12, build: mb.swim('day1') }, { at: 13, build: mb.swim('see') }, { at: 14, build: mb.gull('swoop') }, { at: 15, build: mb.gull('name') }, { at: 16, build: mb.gull('steal') },
  { at: 17, build: mb.turtle('day6') }, { at: 18, build: mb.turtle('ride') }, { at: 20, build: mb.turtle('name') }, { at: 21, build: mb.turtle('old') }, { at: 22, build: mb.turtle('slow') },
  { at: 23, build: mb.island('day19') }, { at: 25, build: mb.island('see') }, { at: 26, build: mb.open('open') }, { at: 27, build: mb.note }, { at: 29, build: mb.open('yours') },
  { at: 30, build: mb.swim('day40') }, { at: 31, build: mb.swim('home') }, { at: 32, build: mb.mom('') }, { at: 33, build: mb.mom('where') }, { at: 34, build: mb.mom('hello') }, { at: 36, build: mb.final },
];

/* =========================== BILLBOARD / HANK THE MOWER (batch 10, start at the ending) =========================== */
function youBL() { const P = person({ shirt: 0x9ad33a, pants: 0x3a3a5a, hair: 0x6a3a1a, skin: 0xf6dcc0, shoe: 0x5a3a22, brow: 0x4a2a10, cap: 0xff8a2a }); P.torso.add(box(0.2, 0.2, 0.02, 0xffffff, 0.16, 0.6, 0.215)); return P; }
function hank10(o = {}) { const g = new THREE.Group(); g.add(box(0.8, 0.35, 0.6, 0xd9342b, 0, 0.35, 0)); g.add(box(0.5, 0.15, 0.45, 0x333333, 0, 0.6, 0)); for (const x of [-0.3, 0.3]) for (const z of [-0.32, 0.32]) { const w = cyl(0.13, 0.13, 0.08, 0x222222, 10, x, 0.13, z); w.rotation.x = PI / 2; g.add(w); } const h = box(0.05, 0.9, 0.05, 0xaaaaaa, -0.6, 0.75, 0.2); h.rotation.z = 0.7; g.add(h); const h2 = h.clone(); h2.position.z = -0.2; g.add(h2); g.add(box(0.05, 0.05, 0.45, 0xaaaaaa, -0.92, 1.1, 0)); googly(g, 0.41, 0.42, 0, 0.06).parent.children.slice(-2).forEach(m => { m.rotation.set(0, PI / 2, PI / 2); m.position.x = 0.41; m.position.z = -0.12; }); googly(g, 0.41, 0.42, 0, 0.06).parent.children.slice(-2).forEach(m => { m.rotation.set(0, PI / 2, PI / 2); m.position.x = 0.41; m.position.z = 0.12; }); if (o.tag) { const t = nameTag('HANK', 0.36, 0.22); t.position.set(0, 0.36, 0.305); g.add(t); } g.scale.setScalar(o.s ?? 1); return g; }
function billboard10(W, text = '', o = {}) { const g = new THREE.Group(); g.position.set(0, 0, -2); W.scene.add(g); for (const x of [-2.2, 2.2]) g.add(box(0.3, 4.2, 0.3, 0x777777, x, 2.1, -0.3)); g.add(box(6.4, 3.2, 0.2, 0x333333, 0, 5.8, -0.3)); const bg = text ? (o.bg || '#ffffff') : '#f2f2f2'; g.add(plane(6.1, 2.9, fitTex9(text || ' ', 900, 428, bg, o.fg || '#2e7a4a'), 0, 5.8, -0.19, false)); g.add(box(6.4, 0.08, 0.8, 0x888888, 0, 4.2, 0.1)); for (let x = -3.1; x <= 3.1; x += 0.4) g.add(box(0.03, 0.5, 0.03, 0x888888, x, 4.45, 0.48)); g.add(box(6.4, 0.04, 0.04, 0x888888, 0, 4.7, 0.48)); if (o.lights) for (const x of [-1.8, 0, 1.8]) { const l = new THREE.SpotLight(0xfff0c0, 30, 8, 0.6); l.position.set(x, 4.3, 0.6); l.target.position.set(x, 6, -0.3); g.add(l, l.target); } return g; }
function highway10(W, o = {}) { W.scene.add(box(80, 0.2, 60, o.night ? 0x2a4a2a : 0x6ab04a, 0, -0.1, 0)); W.scene.add(box(80, 0.03, 4.4, 0x4a4a50, 0, 0.015, 4.0)); for (let x = -40; x < 40; x += 3) W.scene.add(box(1.4, 0.035, 0.12, 0xffffff, x, 0.02, 4.0)); if (o.night) moon8(W, -6, 10, -25); else W.scene.add(sunSprite(o.dawn ? 6 : -9, o.dawn ? 4 : 15, -32)); }
const NIGHT10 = { sky: 0x1a2340, hemi: 1.2, sun: 0.7, sunColor: 0x9fb0ff, fogNear: 25, fogFar: 70 };
const DAWN10 = { sky: 0xf2b27a, sunColor: 0xffc890 };
const MOOOW = 'MOOOW\nYOUR LAWN';
const blLab = (W, t) => L10(W, t, '#2e7a4a');
// you hanging from the catwalk railing: world catwalk at y 4.2, z -1.9
const hangBL = (P, t) => { P.g.position.set(0.3, 2.05 + sin(t * 3) * 0.03, -1.45); P.lArm.rotation.set(0, 0, -2.9); P.rArm.rotation.set(-1.1, 0, 0.1); P.lLeg.rotation.x = sin(t * 5) * 0.4; P.rLeg.rotation.x = -sin(t * 5) * 0.4; };
const bl = {
  stuck: (mode) => S9({ w: DAWN10, set: W => { highway10(W, { dawn: true }); billboard10(W, MOOOW); const H = hank10({ s: 0.6 }); W.scene.add(H); if (mode === 'stuck') blLab(W, 'STUCK'); return { H }; }, you: youBL, at: [0.3, -1.45, 0, 2.05], pose: mode === 'rew' ? 'gasp' : 'sad', upd: (t, d, c) => { hangBL(c.P, t); c.H.position.set(0.85, 3.05, -1.1); c.H.rotation.z = -0.3; if (mode === 'rew') return { rewind: true, tint: 'rgba(40,60,120,0.2)' }; }, cam: mode === 'close' || mode === 'stuck' ? cam10([0.6, 3.6, 2.6], [0.4, 3.4, -1.5], 0.4) : cam10([0.6, 4.0, 9.0], [0.3, 3.8, -1.5], 0.5) }),
  lawn: (mode) => S9({ set: W => { outside(W.scene); const h = house(0xe8d0b0); h.position.set(0, 0, -5); W.scene.add(h); const H = hank10({ tag: mode !== 'biz' }); H.position.set(0.9, 0, 0.6); H.rotation.y = -0.4; W.scene.add(H); if (mode === 'biz') blLab(W, 'LAWN BUSINESS'); if (mode === 'one') blLab(W, '1 MOWER'); return { H }; }, you: youBL, at: [-0.6, 0.4, 0.4], pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.set(0, 0, 2.6); }, cam: mode === 'name' ? cam10([1.0, 1.3, 2.6], [0.9, 0.5, 0.6], 0.3) : cam10([0.3, 2.3, 5.6], [0.1, 1.3, 0.4], 0.4) }),
  ad: S9({ set: W => { highway10(W); billboard10(W, 'YOUR AD HERE\n$4,000', { fg: '#d9342b' }); blLab(W, '$4,000'); }, cam: cam10([0.4, 3.8, 10.0], [0, 4.4, -2], 0.5) }),
  sixty: S9({ set: W => { outside(W.scene); blLab(W, '$60'); }, you: youBL, at: [0, 0.6, 0], props: (W, c) => { const m = money(0.9); m.rotation.x = PI / 2; holdIn(c.P, m, 'rArm', -0.12, 0.1); }, pose: 'sad', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; }, cam: 'face', r0: 3.2, r1: 2.6 }),
  diy: S9({ set: W => { outside(W.scene); blLab(W, 'DIY'); }, you: youBL, at: [0, 0.6, 0], props: (W, c) => { const r = new THREE.Group(); r.add(box(0.04, 0.6, 0.04, 0x888888, 0, -0.3, 0)); r.add(cyl(0.08, 0.08, 0.4, 0x2e7a4a, 8, 0, -0.6, 0).rotateZ(PI / 2)); holdIn(c.P, r, 'rArm', -0.05, 0.05); const bk = cyl(0.18, 0.15, 0.3, 0xcccccc, 10, 0, -0.3, 0); holdIn(c.P, bk, 'lArm', -0.05, 0.05); }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -2.6 + sin(t * 8) * 0.3; }, cam: cam10([0.4, 2.2, 4.4], [0, 1.6, 0], 0.4) }),
  night: (mode) => S9({ w: NIGHT10, set: W => { highway10(W, { night: true }); billboard10(W, mode === 'paint' ? 'MOOO' : ''); const cs = []; for (let i = 0; i < 3; i++) { const c = car10([0xd9342b, 0x3b6fd6, 0xffd21f][i]); c.position.set(-8 + i * 7, 0, 3.0 + (i % 2) * 1.6); c.rotation.y = 0; W.scene.add(c); const hl = box(0.06, 0.2, 1.0, 0xffffcc, 1.5, 0.7, 0); hl.material = basic9(0xffffcc); c.add(hl); cs.push(c); } if (mode === 'night') blLab(W, 'AT NIGHT'); if (mode === 'hwy') blLab(W, 'ON THE HIGHWAY'); const H = hank10({ s: 0.6 }); W.scene.add(H); const L = new THREE.Group(); for (const x of [-0.3, 0.3]) L.add(box(0.06, 4.4, 0.06, 0xd9b84a, x, 2.2, 0)); for (let y = 0.3; y < 4.4; y += 0.4) L.add(box(0.6, 0.05, 0.05, 0xd9b84a, 0, y, 0)); L.position.set(-1.2, 0, -1.2); L.rotation.x = -0.12; W.scene.add(L); return { cs, H, L }; }, you: youBL, at: [-1.2, -0.4, PI], pose: '', upd: (t, d, c) => { c.cs.forEach((k, i) => k.position.x = -8 + i * 7 + t * 8); if (mode === 'climb' || mode === 'hank') { const y = Math.min(2.6, t * 1.5); c.P.g.position.set(-1.2, y, -0.75); c.P.lArm.rotation.x = -2.6 + sin(t * 8) * 0.3; c.P.rArm.rotation.x = -2.6 - sin(t * 8) * 0.3; c.H.position.set(-0.75, y + 1.3, -0.55); } else if (mode === 'why') { c.P.g.position.set(-0.4, 4.2, -1.6); c.P.g.rotation.y = 0; c.H.position.set(0.4, 4.2, -1.6); c.P.lArm.rotation.z = -0.5; c.P.rArm.rotation.z = 0.5; } else if (mode === 'fall') { c.P.g.position.set(-0.4, 4.2, -1.6); c.P.g.rotation.y = 0; c.H.position.set(0.4, 4.2, -1.6); const k = ease(clamp(t / (d * 0.8))); c.L.rotation.x = -0.12 + k * 1.45; c.P.mouth.scale.set(1.8, 3, 1); } else if (mode === 'paint') { c.P.g.position.set(-0.4, 4.2, -1.6); c.P.g.rotation.y = PI; c.H.position.set(0.6, 4.2, -1.6); c.L.visible = false; c.P.rArm.rotation.x = -2.6 + sin(t * 8) * 0.4; } else { c.P.g.position.set(-1.2, 0, 0.2); c.H.position.set(-0.4, 0, 0.3); } }, cam: mode === 'climb' || mode === 'hank' ? cam10([1.0, 3.0, 4.8], [-1.0, 2.4, -0.8], 0.4) : mode === 'why' || mode === 'fall' || mode === 'paint' ? cam10([0.6, 4.6, 5.4], [0, 4.6, -1.6], 0.4) : cam10([0.4, 3.4, 11.0], [0, 3.2, -1.6], 0.5) }),
  why: S9({ w: NIGHT10, set: W => { highway10(W, { night: true }); billboard10(W, ''); const H = hank10({ s: 0.6 }); H.position.set(0.5, 4.2, -1.6); W.scene.add(H); const b = bubble('?'); b.position.set(-0.4, 7.0, -1.4); b.scale.setScalar(0.8); W.scene.add(b); }, you: youBL, at: [-0.4, -1.6, 0, 4.2], pose: 'smug', cam: cam10([0.6, 5.0, 5.4], [0, 5.2, -1.6], 0.4) }),
  panel: S9({ w: DAWN10, set: W => { highway10(W, { dawn: true }); billboard10(W, MOOOW); blLab(W, "3 O'S"); }, cam: cam10([0.2, 5.2, 5.2], [0, 5.8, -2], 0.3) }),
  morning: (mode) => S9({ w: DAWN10, set: W => { highway10(W, { dawn: true }); billboard10(W, MOOOW); const H = hank10({ s: 0.6 }); H.position.set(0.85, 3.05, -1.1); W.scene.add(H); const cs = []; if (mode !== 'morning') for (let i = 0; i < 6; i++) { const c = car10([0xd9342b, 0x3b6fd6, 0xffd21f, 0x6ad36a, 0xffffff, 0xb05be0][i]); c.position.set(-7.5 + i * 3.4, 0, 3.0 + (i % 2) * 1.8); W.scene.add(c); cs.push(c); } const ps = []; if (mode === 'see') for (let i = 0; i < 5; i++) { const P = person9(i); P.g.position.set(-4 + i * 2, 0, 5.8); P.g.rotation.y = PI; P.rArm.rotation.x = -2.4; W.scene.add(P.g); ps.push(P); } if (mode === 'traffic') blLab(W, 'TRAFFIC: STOPPED'); return { cs }; }, you: youBL, at: [0.3, -1.45, 0, 2.05], pose: 'sad', upd: (t, d, c) => hangBL(c.P, t), cam: mode === 'see' ? cam10([0.8, 4.0, 13.0], [0.3, 3.0, -1.0], 0.5) : cam10([0.6, 4.0, 10.0], [0.3, 3.6, -1.5], 0.5) }),
  calls: (mode) => S9({ w: DAWN10, set: W => { highway10(W, { dawn: true }); billboard10(W, MOOOW); const H = hank10({ s: 0.6 }); H.position.set(0.85, 3.05, -1.1); W.scene.add(H); if (mode === 'n') blLab(W, '94 CALLS'); if (mode === 'zero') blLab(W, 'LAWNS MOWED: 0'); if (mode === 'ok') { const w = worldWord(W, 'ARE YOU OK?', { fg: '#d9342b', size: 0.26 }); w.position.set(0.3, 4.9, -1.2); } }, you: youBL, at: [0.3, -1.45, 0, 2.05], props: (W, c) => { const ph = box(0.12, 0.22, 0.03, 0x111111); holdIn(c.P, ph, 'rArm', -0.1, 0.08); c.ph = ph; }, pose: mode === 'zero' ? 'sad' : 'gasp', upd: (t, d, c) => { hangBL(c.P, t); c.P.rArm.rotation.set(-2.6, 0, -0.4); c.ph.rotation.z = sin(t * 40) * 0.15; }, cam: cam10([0.6, 3.6, 3.0], [0.3, 3.6, -1.5], 0.4) }),
  final: S9({ w: DAWN10, set: W => { highway10(W, { dawn: true }); billboard10(W, MOOOW); }, you: youBL, at: [0.3, -1.45, 0, 2.05], pose: 'sad', upd: (t, d, c) => hangBL(c.P, t), cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.4, r1: 2.5, ang: 0.1 }) }),
};
videos.billboard = [
  { at: 0, build: bl.stuck('') }, { at: 1, build: bl.stuck('close') }, { at: 2, build: bl.stuck('rew') }, { at: 3, build: bl.lawn('biz') }, { at: 5, build: bl.lawn('one') }, { at: 7, build: bl.lawn('name') }, { at: 8, build: bl.ad }, { at: 10, build: bl.sixty },
  { at: 11, build: push8(W => outside(W.scene), youBL, [0, 1.6, 0.2]) }, { at: 14, build: bl.diy }, { at: 15, build: bl.night('night') }, { at: 16, build: bl.night('hwy') }, { at: 17, build: bl.night('climb') }, { at: 18, build: bl.night('hank') }, { at: 19, build: bl.why },
  { at: 20, build: bl.night('fall') }, { at: 21, build: bl.night('paint') }, { at: 22, build: bl.panel }, { at: 24, build: bl.morning('morning') }, { at: 25, build: bl.morning('traffic') }, { at: 26, build: bl.morning('see') }, { at: 27, build: bl.stuck('stuck') },
  { at: 29, build: bl.calls('n') }, { at: 31, build: bl.calls('ok') }, { at: 33, build: bl.calls('zero') }, { at: 35, build: bl.final },
];

/* =========================== ANT FARM / QUEEN PHILIPPA (batch 10, time skips) =========================== */
function youAF() { const P = person({ shirt: 0x3bb0ff, pants: 0x7a5a3a, hair: 0xd96a1a, skin: 0xf1c27d, shoe: 0x222222, brow: 0xb8501a }); for (const [x, y] of [[-0.18, 0.26], [-0.12, 0.22], [0.14, 0.25], [0.2, 0.21]]) P.head.add(box(0.03, 0.03, 0.01, 0xc8783a, x, y, 0.296)); return P; }
// ants as one InstancedMesh (static)
function antsAF(par, n, place, s = 1, seed = 2) { const r = rng(seed); const geo = new THREE.BoxGeometry(0.05 * s, 0.03 * s, 0.11 * s); const m = new THREE.InstancedMesh(geo, mat(0x1a1a1a), n); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); for (let i = 0; i < n; i++) { const [x, y, z, ry = r() * 6] = place(r, i); E.set(0, ry, 0); Q.setFromEuler(E); M.compose(new THREE.Vector3(x, y, z), Q, new THREE.Vector3(1, 1, 1)); m.setMatrixAt(i, M); } m.castShadow = true; par.add(m); return m; }
function bigAnt(o = {}) { const g = new THREE.Group(); const C = 0x2a1a1a; g.add(blob(0.18, C, 0, 0.2, -0.3)); g.add(blob(0.12, C, 0, 0.2, 0)); const hd = blob(0.13, C, 0, 0.25, 0.22); g.add(hd); for (const x of [-0.06, 0.06]) { g.add(box(0.05, 0.05, 0.02, 0xffffff, x, 0.3, 0.34)); g.add(box(0.025, 0.03, 0.02, 0x111111, x, 0.3, 0.355)); const an = box(0.015, 0.25, 0.015, C, x * 1.6, 0.45, 0.28); an.rotation.x = 0.5; an.rotation.z = x * 4; g.add(an); } for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const l = box(0.25, 0.02, 0.02, C, k * 0.14, 0.1, -0.08 + i * 0.08); l.rotation.z = k * -0.5; g.add(l); } if (o.crown) { const cr = new THREE.Group(); cr.position.set(0, 0.38, 0.22); cr.add(cyl(0.08, 0.08, 0.06, 0xffd21f, 8, 0, 0, 0)); for (let i = 0; i < 5; i++) cr.add(box(0.025, 0.06, 0.025, 0xffd21f, Math.cos(i * 1.26) * 0.07, 0.05, sin(i * 1.26) * 0.07)); g.add(cr); } if (o.tag) { const t = nameTag('PHILIPPA', 0.22, 0.13); t.position.set(0, 0.2, 0.15); t.rotation.x = -0.3; g.add(t); } g.scale.setScalar(o.s ?? 1); return g; }
function farmBox(o = {}) { const g = new THREE.Group(); const w = o.w ?? 1.2, h = o.h ?? 0.9, d = o.d ?? 0.16; g.add(box(w + 0.08, 0.08, d + 0.04, 0x3bb06a, 0, 0.04, 0)); const sf = o.sand ?? 0.65; g.add(box(w, h * sf, d - 0.02, 0xd8b07a, 0, 0.08 + h * sf / 2, 0)); const gm = new THREE.MeshLambertMaterial({ color: 0xcfeeff, transparent: true, opacity: 0.2, depthWrite: false }); const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), gm); gl.position.y = 0.08 + h / 2; g.add(gl); for (const x of [-w / 2, w / 2]) g.add(box(0.04, h, d + 0.02, 0x3bb06a, x, 0.08 + h / 2, 0)); const lid = new THREE.Group(); lid.position.set(0, 0.08 + h, 0); g.add(lid); lid.add(box(w + 0.08, 0.06, d + 0.06, 0x3bb06a, 0, 0.03, 0)); const lab = plane(Math.min(0.9, w * 0.7), 0.16 * (o.lab ?? 1), fitTex9('DO NOT OPEN', 600, 107, '#ffffff', '#d9342b'), 0, -0.02, d / 2 + 0.035, false); lid.add(lab); if (!o.noAnts) { const r = rng(4); for (let i = 0; i < 6; i++) { const t = box(0.3 + r() * 0.4, 0.04, d - 0.01, 0x7a5030, (r() - 0.5) * w * 0.7, 0.15 + r() * h * 0.5, 0); t.rotation.z = (r() - 0.5) * 1.2; g.add(t); } antsAF(g, 80, (r2) => [(r2() - 0.5) * w * 0.9, 0.12 + r2() * h * 0.6, d / 2 - 0.015, r2() * 6], o.antS ?? 1); } g.userData.lid = lid; g.scale.setScalar(o.s ?? 1); return g; }
function roomAF(W) { room(W.scene, 0xe0e8c8, 0xb98a5e); W.scene.add(box(1.8, 0.08, 0.9, 0xa8743a, 0, 0.9, -0.6)); for (const x of [-0.8, 0.8]) W.scene.add(box(0.08, 0.9, 0.8, 0x8a5a2a, x, 0.45, -0.6)); }
const afLab = (W, t) => L10(W, t, '#6a3a1a');
const DAYA = (W, t) => camLabel(W, t, { bg: '#ffd21f', fg: '#111', size: 0.24, y: 0.55 });
const af = {
  buy: S9({ set: W => roomAF(W), you: youAF, at: [0, 0.6, 0], props: (W, c) => { const F = farmBox({ s: 0.55 }); F.rotation.y = 0; holdIn(c.P, F, 'rArm', -0.1, 0.25); c.F = F; }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.75; c.F.rotation.x = 0.75; }, cam: cam10([0.4, 2.3, 4.4], [0.1, 1.6, 0.3], 0.4) }),
  farm: (mode) => S9({ set: W => { roomAF(W); const F = farmBox({}); F.position.set(0, 0.94, -0.6); W.scene.add(F); if (mode === 'n') afLab(W, '400 ANTS'); if (mode === 'lid') afLab(W, 'DO NOT OPEN'); return { F }; }, cam: mode === 'lid' ? cam10([0.0, 2.1, 0.8], [0, 1.9, -0.6], 0.2) : cam10([0.2, 1.6, 1.4], [0, 1.3, -0.6], 0.3) }),
  queen: S9({ set: W => { W.scene.background = new THREE.Color(0xd8b07a); W.scene.add(box(10, 0.1, 10, 0xc8a06a, 0, -0.05, 0)); const Q = bigAnt({ crown: true, tag: true, s: 2.2 }); W.scene.add(Q); antsAF(W.scene, 30, (r) => [(r() - 0.5) * 3, 0.03, -0.6 - r() * 2], 3); return { Q }; }, upd: (t, d, c) => { c.Q.rotation.y = sin(t * 1.5) * 0.2; }, cam: cam10([0.4, 1.4, 3.0], [0, 0.55, 0], 0.3) }),
  open: (mode) => S9({ set: W => { roomAF(W); const F = farmBox({}); F.position.set(0, 0.94, -0.6); W.scene.add(F); if (mode === 'hi') { const w = worldWord(W, 'HI!', { fg: '#d9342b', size: 0.3 }); w.position.set(0.3, 2.9, -0.2); } return { F }; }, you: youAF, at: [0.2, 0.35, PI * 0.9], pose: 'happy', upd: (t, d, c) => { const k = ease(clamp(t / 0.6)); c.F.userData.lid.position.y = 0.98 + k * 0.6; c.F.userData.lid.rotation.z = k * 0.6; c.P.rArm.rotation.set(-2.6, 0, mode === 'hi' ? sin(t * 10) * 0.4 : 0); c.P.g.rotation.y = PI * 0.8; }, cam: cam10([1.6, 2.4, -2.6], [0, 1.6, -0.2], 0.4) }),
  sugar: S9({ set: W => { roomAF(W); DAYA(W, 'DAY 1'); const b = new THREE.Group(); b.position.set(0, 0.94, -0.6); W.scene.add(b); b.add(cyl(0.3, 0.22, 0.3, 0xffffff, 12, 0, 0.15, 0)); b.add(cyl(0.28, 0.28, 0.02, 0xf8f8f8, 12, 0, 0.29, 0)); antsAF(b, 60, (r) => { const a = r() * 6; return [Math.cos(a) * r() * 0.26, 0.31, sin(a) * r() * 0.26]; }, 1.2); antsAF(W.scene, 60, (r, i) => [-0.9 + i * 0.015, 0.98, -0.6 + sin(i * 0.3) * 0.05, PI / 2], 1.0); }, cam: cam10([0.3, 1.9, 0.8], [0, 1.1, -0.6], 0.2) }),
  shoes: (mode) => S9({ set: W => { roomAF(W); DAYA(W, 'DAY 4'); for (const x of [0.5, 0.9]) { const s = new THREE.Group(); s.position.set(x, 0, 0.6); s.add(box(0.3, 0.2, 0.55, 0xd9342b, 0, 0.1, 0)); antsAF(s, 40, (r) => [(r() - 0.5) * 0.25, 0.21, (r() - 0.5) * 0.5], 1.2); W.scene.add(s); } }, you: youAF, at: [-0.4, 0.5, 0.4], props: (W, c) => { const s = new THREE.Group(); s.add(box(0.3, 0.2, 0.55, 0xd9342b, 0, -0.1, 0)); antsAF(s, 30, (r) => [(r() - 0.5) * 0.25, 0.01, (r() - 0.5) * 0.5], 1.2); holdIn(c.P, s, 'rArm', -0.1, 0.1); }, pose: 'shock', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.6; c.P.g.position.x = -0.4 + sin(t * 25) * 0.02; }, cam: cam10([0.6, 2.2, 4.0], [0.1, 1.3, 0.4], 0.4) }),
  tunnel: (mode) => S9({ set: W => { roomAF(W); if (mode !== 'n') DAYA(W, 'DAY 9'); const h = new THREE.Mesh(new THREE.CircleGeometry(0.18, 10), basic9(0x1a1a1a)); h.position.set(-4.88, 0.18, 0.4); h.rotation.y = PI / 2; W.scene.add(h); antsAF(W.scene, 160, (r, i) => { const k = i / 160; return [lerp(-0.6, -4.85, k), 0.01, lerp(-0.6, 0.4, k) + sin(k * 20) * 0.08, -PI / 2]; }, 1.3); if (mode === 'n') afLab(W, "TO THE NEIGHBOR'S"); const F = farmBox({}); F.position.set(0, 0.94, -0.6); W.scene.add(F); }, cam: cam10([-1.0, 2.2, 3.6], [-2.6, 0.5, -0.2], 0.4) }),
  tv: S9({ set: W => { W.scene.background = new THREE.Color(0xd8b07a); W.scene.add(box(10, 0.1, 10, 0xc8a06a, 0, -0.05, 0)); DAYA(W, 'DAY 16'); const T = tvObj(); T.rotation.y = 0; T.scale.setScalar(0.5); T.position.set(0, 0, -1.0); W.scene.add(T); const as = []; for (let i = 0; i < 9; i++) { const a = bigAnt({ s: 0.9 }); a.position.set(-0.8 + (i % 3) * 0.8, 0, 0.3 + Math.floor(i / 3) * 0.6); a.rotation.y = PI; W.scene.add(a); as.push(a); } return { as }; }, upd: (t, d, c) => c.as.forEach((a, i) => a.position.y = Math.abs(sin(t * 3 + i)) * 0.02), cam: cam10([0.6, 1.4, 3.6], [0, 0.4, -0.4], 0.4) }),
  vote: (mode) => S9({ set: W => { W.scene.background = new THREE.Color(0xd8b07a); W.scene.add(box(10, 0.1, 10, 0xc8a06a, 0, -0.05, 0)); if (mode === 'day') DAYA(W, 'DAY 30'); if (mode === 'n') afLab(W, '400 TO 1'); const s = sign9('VOTE:\nWHO GETS\nTHE HOUSE?', 1.6, 1.0, '#ffffff', '#6a3a1a'); s.position.set(0, 1.4, -1.6); W.scene.add(s); const as = []; for (let i = 0; i < 15; i++) { const a = bigAnt({ s: 0.8 }); a.position.set(-1.6 + (i % 5) * 0.8, 0, -0.6 + Math.floor(i / 5) * 0.6); W.scene.add(a); const p = box(0.02, 0.4, 0.02, 0x8a5a2a, 0.12, 0.45, 0.2); a.add(p); a.add(box(0.2, 0.15, 0.02, 0xffffff, 0.12, 0.7, 0.2)); as.push(a); } return { as }; }, upd: (t, d, c) => c.as.forEach((a, i) => { a.position.y = Math.abs(sin(t * 6 + i)) * 0.06; }), cam: cam10([0.4, 1.8, 3.6], [0, 0.8, -0.6], 0.4) }),
  lose: S9({ set: W => { roomAF(W); afLab(W, 'YOU LOSE'); }, you: youAF, at: [0, 0.8, 0], pose: 'sad', cam: 'face', r0: 3.2, r1: 2.6 }),
  bed: (mode) => S9({ w: { hemi: 2.0 }, set: W => { const bd = bedroom8(W); const Q = bigAnt({ crown: true, tag: true, s: 1.7 }); Q.position.set(0, 0.85, 0.3); Q.rotation.y = 0; bd.add(Q); if (mode === 'bed') afLab(W, 'THE BEDROOM'); }, cam: cam10([0.6, 2.4, 2.8], [0, 1.0, -0.2], 0.3) }),
  live: (mode) => S9({ set: W => { roomAF(W); const F = farmBox({ w: 2.4, h: 2.9, d: 1.4, noAnts: true, lab: 1.6, sand: 0.15 }); F.position.set(0, 0, 0); W.scene.add(F); antsAF(W.scene, 40, (r) => [(r() - 0.5) * 2.2, 0.1 + r() * 1.6, 0.71, r() * 6], 1.4); if (mode === 'day') DAYA(W, 'DAY 50'); if (mode === 'nobody') afLab(W, 'NOBODY OPENS IT'); return { F }; }, you: youAF, at: [0, 0.1, 0, 0.0], pose: mode === 'nobody' ? 'sad' : 'smug', upd: (t, d, c) => { c.P.sit(); c.P.g.position.y = 0.52 - 0.8; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.6; }, cam: mode === 'lid' ? cam10([0.2, 3.2, 3.0], [0, 2.9, 0.5], 0.3) : cam10([0.3, 2.2, 5.8], [0, 1.5, 0.2], 0.4) }),
  final: S9({ set: W => { roomAF(W); const F = farmBox({ w: 2.4, h: 2.9, d: 1.4, noAnts: true, lab: 1.6, sand: 0.15 }); W.scene.add(F); }, you: youAF, at: [0, 0.1, 0, 0.0], pose: 'sad', upd: (t, d, c) => { c.P.sit(); c.P.g.position.y = 0.52 - 0.8; c.P.lArm.rotation.x = c.P.rArm.rotation.x = -0.6; }, cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.4, r1: 2.6, ang: 0.1 }) }),
};
videos.antfarm = [
  { at: 0, build: af.buy }, { at: 1, build: af.farm('n') }, { at: 2, build: af.queen }, { at: 4, build: af.farm('lid') },
  { at: 6, build: push8(W => roomAF(W), youAF, [0, 1.6, 0.2]) }, { at: 9, build: af.open('') }, { at: 10, build: af.open('hi') }, { at: 11, build: af.sugar }, { at: 13, build: af.shoes('') },
  { at: 16, build: af.tunnel('') }, { at: 18, build: af.tunnel('n') }, { at: 20, build: af.tv }, { at: 23, build: af.vote('day') }, { at: 25, build: af.vote('n') }, { at: 26, build: af.lose },
  { at: 27, build: af.bed('') }, { at: 28, build: af.bed('bed') }, { at: 29, build: af.live('day') }, { at: 30, build: af.live('') }, { at: 32, build: af.live('lid') }, { at: 34, build: af.live('nobody') }, { at: 35, build: af.final },
];

/* =========================== HOTEL BUFFET / FELIPE + THE PLASTIC GRAPES (batch 10, normal people vs you) =========================== */
function youHB(o = {}) { const P = person({ shirt: 0xf6f6f6, pants: 0xf6f6f6, hair: 0x3a2414, skin: 0x8d5524, shoe: 0xffffff, brow: 0x1a0a05 }); P.torso.add(box(0.76, 0.08, 0.46, 0xdddddd, 0, 0.3, 0)); P.torso.add(box(0.3, 0.6, 0.02, 0xe8e8e8, 0.08, 0.5, 0.215)); for (let i = 0; i < 4; i++) P.head.add(box(0.16, 0.18, 0.16, 0x3a2414, -0.24 + i * 0.16, 0.7, (i % 2) * 0.1)); if (o.pockets) for (const x of [-0.42, 0.42]) { P.torso.add(box(0.22, 0.3, 0.5, 0xf0f0f0, x, 0.15, 0)); for (let k = 0; k < 3; k++) P.torso.add(blob(0.07, k % 2 ? 0xffffff : 0xffe14d, x + (k - 1) * 0.05, 0.33, 0.1 + k * 0.04)); } return P; }
function felipe10() { const P = person({ shirt: 0x26355e, pants: 0x26355e, hair: 0x111111, skin: 0xe0ac69, shoe: 0x111111, brow: 0x111111 }); P.torso.add(box(0.18, 0.6, 0.02, 0xffffff, 0, 0.5, 0.215)); P.torso.add(box(0.08, 0.4, 0.03, 0xd9342b, 0, 0.55, 0.23)); P.head.add(box(0.36, 0.08, 0.05, 0x111111, 0, 0.21, 0.31)); tag9(P.torso, 'FELIPE', -0.2, 0.62, 0.225, 0.3, 0.17); return P; }
function waffle10() { const g = new THREE.Group(); g.add(box(0.3, 0.05, 0.3, 0xd8a050, 0, 0, 0)); for (let i = 0; i < 3; i++) g.add(box(0.3, 0.01, 0.02, 0xb07830, 0, 0.03, -0.1 + i * 0.1)); return g; }
function plate10(n = 0) { const g = new THREE.Group(); g.add(cyl(0.24, 0.2, 0.03, 0xffffff, 12, 0, 0, 0)); for (let i = 0; i < n; i++) { const w = waffle10(); w.position.y = 0.04 + i * 0.055; w.rotation.y = i * 0.3; g.add(w); } return g; }
function grapes10(s = 1) { const g = new THREE.Group(); const r = rng(5); for (let i = 0; i < 14; i++) g.add(blob(0.06, 0x7b2fa0, (r() - 0.5) * 0.2, 0.3 - i * 0.02 + r() * 0.04, (r() - 0.5) * 0.15, 1)); g.add(box(0.02, 0.1, 0.02, 0x3a6a2a, 0, 0.36, 0)); g.scale.setScalar(s); return g; }
function buffetHB(W, o = {}) { room(W.scene, 0xf2e6c8, 0x9a6a4a, 14, false); const s = sign9('FREE BREAKFAST 6-10 AM', 2.8, 0.45, '#26355e', '#ffd21f'); s.position.set(0, 3.2, -2.85); W.scene.add(s); const C = new THREE.Group(); C.position.set(0, 0, -1.8); W.scene.add(C); C.add(box(4.4, 0.95, 0.9, 0xffffff, 0, 0.475, 0)); C.add(box(4.4, 0.05, 0.9, 0xd8c8a8, 0, 0.97, 0)); const tr = (x, c, k) => { C.add(box(0.7, 0.08, 0.5, 0xc0c0c8, x, 1.03, 0)); const r = rng(k); for (let i = 0; i < 10; i++) C.add(box(0.12, 0.06, 0.12, c, x + (r() - 0.5) * 0.5, 1.09, (r() - 0.5) * 0.35)); }; for (let i = 0; i < (o.waffles ?? 8); i++) { const w = waffle10(); w.position.set(-1.7, 1.03 + i * 0.055, 0); C.add(w); } tr(-0.8, 0xffe14d, 2); tr(0.0, 0xa0502a, 3); const bw = cyl(0.3, 0.2, 0.18, 0xd8b07a, 12, 1.0, 1.08, 0); C.add(bw); if (!o.noGrapes) { const gr = grapes10(1.4); gr.position.set(1.0, 1.05, 0); C.add(gr); } C.add(blob(0.12, 0xff8a2a, 0.85, 1.25, 0.1)); C.add(blob(0.12, 0xd9342b, 1.15, 1.25, -0.05)); const ds = sign9('DECORATIVE', 0.6, 0.16, '#ffffff', '#7b1fa2'); ds.position.set(1.0, 1.15, 0.46); C.add(ds); C.add(box(0.4, 0.6, 0.4, 0x333333, 1.8, 1.3, 0)); for (const [x, z] of [[-2.6, 1.6], [2.6, 1.8]]) { W.scene.add(cyl(0.5, 0.5, 0.05, 0xffffff, 12, x, 0.75, z)); W.scene.add(cyl(0.06, 0.06, 0.75, 0x888888, 6, x, 0.37, z)); } return { C }; }
function deskHB(W) { room(W.scene, 0xe8dcc0, 0x7a5a4a, 14, false); W.scene.add(box(3.2, 1.1, 0.8, 0x6a4a2a, 0, 0.55, -1.2)); W.scene.add(box(3.3, 0.06, 0.9, 0xd8c8a8, 0, 1.12, -1.2)); W.scene.add(cyl(0.08, 0.1, 0.06, 0xd9b84a, 10, 0.8, 1.18, -1.1)); const s = sign9('FRONT DESK', 1.8, 0.4, '#26355e', '#ffffff'); s.position.set(0, 3.0, -2.85); W.scene.add(s); const ck = new THREE.Group(); ck.position.set(1.6, 2.7, -2.85); W.scene.add(ck); const f = cyl(0.4, 0.4, 0.06, 0xffffff, 16); f.rotation.x = PI / 2; ck.add(f); ck.add(box(0.04, 0.32, 0.02, 0x111111, 0, -0.14, 0.05)); const hh = box(0.05, 0.24, 0.02, 0x111111, 0.1, 0, 0.06); hh.rotation.z = -PI / 2 + 0.0; hh.position.set(0.11, 0, 0.06); ck.add(hh); }
const hbLab = (W, t) => L10(W, t, '#26355e');
const hbCam = cam10([0.6, 2.3, 4.6], [0, 1.6, 0.2], 0.4);
const hb = {
  normal: (mode) => S9({ set: W => { const c = buffetHB(W); if (mode === 'one') hbLab(W, '1 PLATE'); else tN(W); return c; }, you: normalGuy, at: [0.2, 0.2, 0.2], props: (W, c) => { const p = plate10(mode === 'waffle' ? 1 : 0); if (mode === 'eggs') for (let i = 0; i < 2; i++) p.add(blob(0.07, i ? 0xffffff : 0xffe14d, -0.05 + i * 0.1, 0.04, 0)); holdIn(c.P, p, 'rArm', -0.12, 0.15).rotation.x = 1.4; }, pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; }, cam: hbCam }),
  paid: S9({ set: W => { room(W.scene, 0xd8c8e8, 0x7a5a4a, 14, false); const bd = bedroom8(W, 0xd8c8e8); hbLab(W, '$112 / NIGHT'); }, you: youHB, at: [0.8, 1.6, -0.3], props: (W, c) => holdIn(c.P, paper9('ROOM 112\n$112.00', 0.36, 0.46), 'rArm', -0.3, 0.1), pose: 'angry', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.6; }, cam: cam10([0.9, 2.6, 5.8], [0.7, 1.9, 1.2], 0.4) }),
  tower: (n, mode) => S9({ set: W => { const c = buffetHB(W, { waffles: mode === 'nineteen' ? 1 : 8 }); if (mode === 'goal') hbLab(W, '$112 OF BREAKFAST'); if (mode === 'nineteen') hbLab(W, '19 WAFFLES'); return c; }, you: youHB, at: [0.2, 0.2, 0.2], props: (W, c) => { const p = plate10(n); holdIn(c.P, p, 'rArm', -0.12, 0.15).rotation.x = 1.4; }, pose: 'happy', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.4; c.P.rArm.userData.end.children.at(-1).rotation.z = sin(t * 3) * 0.05; c.P.lArm.rotation.x = n > 5 ? -1.4 : 0; }, cam: n > 5 ? cam10([0.6, 2.6, 5.2], [0, 1.9, 0.2], 0.4) : hbCam }),
  pockets: S9({ set: W => { const c = buffetHB(W); hbLab(W, 'POCKETS: FULL'); return c; }, you: () => youHB({ pockets: true }), at: [0.2, 0.2, 0.2], props: (W, c) => holdIn(c.P, blob(0.08, 0xffe14d), 'rArm', -0.05, 0.1), pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -0.6 + sin(t * 6) * 0.3; c.P.rArm.rotation.z = 0.5; }, cam: hbCam }),
  grapes: (mode) => S9({ set: W => { const c = buffetHB(W, { noGrapes: true }); if (mode === 'plastic') hbLab(W, 'PLASTIC'); if (mode === 'anyway') hbLab(W, 'CRUNCH'); return c; }, you: () => youHB({ pockets: true }), at: [0.9, -0.85, 0.3], props: (W, c) => { c.g = holdIn(c.P, grapes10(1.0), 'rArm', -0.25, 0.1); }, pose: mode === 'plastic' ? 'gasp' : 'happy', upd: (t, d, c) => { c.P.rArm.rotation.set(-1.85, 0, -0.5); c.P.mouth.scale.set(1.6, 1 + Math.abs(sin(t * 12)) * 2, 1); }, cam: (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.2, r1: 2.6, ang: 0.2 }) }),
  felipe: (mode) => S9({ set: W => { const c = buffetHB(W); return c; }, ex: [[() => youHB({ pockets: true }), [1.0, -0.6, -0.4], 'happy']], you: felipe10, at: [-1.4, 1.2, 0.6], pose: 'angry', upd: (t, d, c) => { c.P.lArm.rotation.set(-1.3, 0, 0.6); c.P.rArm.rotation.set(-1.3, 0, -0.6); c.P.head.rotation.y = 0.3; }, cam: mode === 'close' ? (t, d, c, W) => camFace(W, c.P, t, d, { r0: 3.0, r1: 2.4, ang: 0.4 }) : cam10([-0.9, 2.4, 5.6], [-0.8, 1.6, 0.2], 0.4) }),
  checkout: (who, mode) => S9({ set: W => { deskHB(W); if (who === 'n') tN(W); if (mode === 'four') hbLab(W, '4:00 PM'); }, ex: [[felipe10, [0.2, -2.0, 0], who === 'n' ? 'happy' : 'angry']], you: who === 'n' ? normalGuy : () => youHB({ pockets: true }), at: [0.2, -0.1, PI], props: (W, c) => { if (who === 'n') { const s = new THREE.Group(); s.add(box(0.5, 0.65, 0.25, 0x2ec4b6, 0, -0.45, 0)); holdIn(c.P, s, 'rArm', -0.05, 0.02); } }, pose: who === 'n' ? 'happy' : 'smug', upd: (t, d, c) => { c.P.g.rotation.y = who === 'n' ? PI * 0.85 : PI * 0.55; }, cam: cam10([1.4, 2.6, 3.6], [0, 1.6, -1.0], 0.4) }),
  bill: (mode) => S9({ set: W => { deskHB(W); if (mode === 'each') hbLab(W, '$200 EACH'); if (mode === 'two') hbLab(W, '$200'); }, ex: [[() => youHB({ pockets: true }), [0.9, 0.2, -0.6], mode === 'each' ? 'shock' : 'gasp']], you: felipe10, at: [-0.5, -0.4, 0.4], props: (W, c) => holdIn(c.P, paper9('GRAPES\n14 x $200', 0.42, 0.52), 'rArm', -0.3, 0.1), pose: 'smug', upd: (t, d, c) => { c.P.rArm.rotation.x = -1.6; }, cam: cam10([0.3, 2.3, 4.6], [0.2, 1.7, -0.2], 0.4) }),
  final: S9({ set: W => deskHB(W), you: () => youHB({ pockets: true }), at: [0, 0.4, 0], pose: 'sad', cam: 'face', r0: 3.6, r1: 2.5 }),
};
videos.buffet = [
  { at: 0, build: hb.normal('') }, { at: 3, build: hb.normal('one') }, { at: 4, build: hb.paid }, { at: 7, build: push8(W => buffetHB(W), youHB, [0, 1.6, 0.2]) },
  { at: 10, build: hb.tower(0, 'goal') }, { at: 13, build: hb.normal('waffle') }, { at: 15, build: hb.tower(19, 'nineteen') }, { at: 16, build: hb.normal('eggs') }, { at: 18, build: hb.pockets },
  { at: 20, build: hb.grapes('') }, { at: 22, build: hb.grapes('plastic') }, { at: 23, build: hb.grapes('anyway') }, { at: 24, build: hb.felipe('') }, { at: 25, build: hb.felipe('close') },
  { at: 26, build: hb.checkout('n', '') }, { at: 28, build: hb.checkout('y', 'four') }, { at: 30, build: hb.bill('') }, { at: 33, build: hb.bill('two') }, { at: 34, build: hb.bill('each') }, { at: 35, build: hb.final },
];
