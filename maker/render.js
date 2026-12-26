// usage: node render.js <name> [preview]
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = __dirname;
const name = process.argv[2], preview = process.argv[3] === 'preview';
const FPS = 30;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); } });
}).listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  pg.on('console', m => console.log('[page]', m.text()));
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto(`http://localhost:${port}/index.html?v=${name}`);
  await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const dur = await pg.evaluate(() => window.DURATION);
  if (preview) {
    const meta = JSON.parse(fs.readFileSync(path.join(ROOT, name + '.json')));
    const times = meta.captions.map(c => (c.start + c.end) / 2);
    fs.mkdirSync(path.join(ROOT, 'prev'), { recursive: true });
    for (let i = 0; i < times.length; i++) {
      const url = await pg.evaluate(t => window.renderFrame(t), times[i]);
      fs.writeFileSync(path.join(ROOT, `prev/${name}_${String(i).padStart(2, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
  } else {
    const out = path.join(ROOT, `${name}_silent.mp4`);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.ceil(dur * FPS); const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      const url = await pg.evaluate(t => window.renderFrame(t), i / FPS);
      const buf = Buffer.from(url.split(',')[1], 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 60 === 0) console.log(name, i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close(); srv.close();
});
