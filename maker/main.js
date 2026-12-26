import { THREE, W, H } from './engine.js';
import { videos as videos1 } from './videos.js';
import { videos2 } from './videos2.js';
const videos = { ...videos1, ...videos2 };

const name = new URLSearchParams(location.search).get('v');
const meta = await (await fetch(`./${name}.json`)).json();
await document.fonts.load('90px Anton'); await document.fonts.load('900 60px Mont');
const def = videos[name];
const V2 = def.look === 'v2';  // style v2: softer light + word-by-word captions (videos2.js)

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; if (V2) { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; } renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const out = document.createElement('canvas'); out.width = W; out.height = H;
const ctx = out.getContext('2d');
document.body.append(out);

const caps = meta.captions;
// ?clean=1 (YouTube version): censor swears in the on-screen captions
if (new URLSearchParams(location.search).get('clean')) caps.forEach(c => c.text = c.text.replace(/FUCK/g, 'F***'));
const shots = def.map((s, i) => ({ ...s, start: i === 0 ? 0 : caps[s.at].start - 0.05 }));
shots.forEach((s, i) => s.end = i < shots.length - 1 ? shots[i + 1].start : meta.duration);
let cur = -1, live = null;

function disposeScene(sc) {
  sc.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}

function wrap(text) {
  const words = text.split(' '); const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (t.length > 15 && line) { lines.push(line); line = w; } else line = t;
  }
  lines.push(line); return lines;
}
// v2 captions: 2-4 words, the word being spoken is yellow and the rest white (word times are
// spread across the chunk by word length, since the narration only gives chunk times)
function drawCaption2(t) {
  const c = caps.find(c => t >= c.start && t < (c.next ?? c.end + 0.25));
  if (!c) return;
  const words = c.text.split(' ');
  const lens = words.map(w => w.replace(/[^A-Z0-9*']/gi, '').length + 1), tot = lens.reduce((a, b) => a + b, 0);
  let acc = c.start, cur = words.length - 1;
  for (let i = 0; i < words.length; i++) { acc += (c.end - c.start) * lens[i] / tot; if (t < acc) { cur = i; break; } }
  const lines = wrap(c.text); const age = t - c.start;
  const s = 1 + 0.12 * Math.max(0, 1 - age / 0.08);
  ctx.save(); ctx.translate(W / 2, H * 0.62); ctx.scale(s, s);
  ctx.font = '900 64px Mont'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  let wi = 0;
  lines.forEach((l, li) => {
    const y = (li - (lines.length - 1) / 2) * 74; const ws = l.split(' ');
    const space = ctx.measureText(' ').width, total = ws.reduce((a, w) => a + ctx.measureText(w).width, 0) + space * (ws.length - 1);
    let x = -total / 2;
    for (const w of ws) {
      const wd = ctx.measureText(w).width;
      ctx.textAlign = 'left';
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
      ctx.lineWidth = 12; ctx.strokeStyle = '#000'; ctx.strokeText(w, x, y);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = wi === cur ? '#ffd21f' : '#ffffff'; ctx.fillText(w, x, y);
      x += wd + space; wi++;
    }
  });
  ctx.restore();
}
function drawCaption(t) {
  if (V2) return drawCaption2(t);
  const c = caps.find(c => t >= c.start && t < (c.next ?? c.end + 0.25));
  if (!c) return;
  const age = t - c.start;
  const s = 1 + 0.18 * Math.max(0, 1 - age / 0.1) - 0.04 * Math.sin(Math.min(1, age / 0.18) * Math.PI);
  const lines = wrap(c.text);
  ctx.save(); ctx.translate(W / 2, H * 0.6); ctx.scale(s, s);
  ctx.font = '900 60px Mont'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((l, i) => {
    const y = (i - (lines.length - 1) / 2) * 70;
    ctx.lineWidth = 13; ctx.strokeStyle = '#000'; ctx.strokeText(l, 3, y + 5);
    ctx.strokeText(l, 0, y);
    ctx.fillStyle = '#ffe135'; ctx.fillText(l, 0, y);
  });
  ctx.restore();
}
caps.forEach((c, i) => c.next = i < caps.length - 1 ? caps[i + 1].start : c.end + 0.6);

window.DURATION = meta.duration;
window.renderFrame = (t) => {
  let idx = shots.findIndex(s => t >= s.start && t < s.end); if (idx < 0) idx = shots.length - 1;
  if (idx !== cur) {
    if (live) disposeScene(live.scene);
    cur = idx; live = shots[idx].build();
  }
  const sh = shots[idx];
  live.scene.traverse(o => o.userData.preIdle && o.userData.preIdle(t));
  const lt = t - sh.start;
  const fx = live.update(lt, sh.end - sh.start) || {};
  live.scene.traverse(o => o.userData.idle && o.userData.idle(t));
  // handheld drift + punch-in on every cut
  const cam = live.camera;
  if (!live.noShake) {
    cam.position.x += Math.sin(t * 1.7) * 0.025 + Math.sin(t * 3.1) * 0.01;
    cam.position.y += Math.sin(t * 1.3 + 1) * 0.02;
    cam.rotation.z += Math.sin(t * 0.9) * 0.006;
  }
  cam.fov = 45 - 4 * (1 - Math.min(1, lt / 0.3)) ** 2; cam.updateProjectionMatrix();
  renderer.render(live.scene, live.camera);
  ctx.drawImage(renderer.domElement, 0, 0);
  if (fx.flash) { ctx.fillStyle = `rgba(255,255,255,${fx.flash})`; ctx.fillRect(0, 0, W, H); }
  if (fx.tint) { ctx.fillStyle = fx.tint; ctx.fillRect(0, 0, W, H); }
  if (fx.rewind) {
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
    ctx.fillStyle = '#fff'; for (const x0 of [40, 85]) { ctx.beginPath(); ctx.moveTo(x0 + 45, 60); ctx.lineTo(x0, 90); ctx.lineTo(x0 + 45, 120); ctx.fill(); }
    ctx.font = '900 46px Mont'; ctx.textBaseline = 'middle'; ctx.fillText('REWIND', 150, 92);
  }
  drawCaption(t);
  return out.toDataURL(new URLSearchParams(location.search).get('png') ? 'image/png' : 'image/jpeg', 0.95);
};
window.READY = true;
