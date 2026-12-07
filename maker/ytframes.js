// usage: node ytframes.js <name> <outdir> <f0-f1,f0-f1,...>
// Renders the given frame ranges (30 fps) with censored captions (?clean=1), as JPEGs <outdir>/<frame>.jpg.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = __dirname, FPS = 30;
const [name, outdir, spec] = process.argv.slice(2);
const ranges = spec.split(',').map(r => r.split('-').map(Number));
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); } });
}).listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto(`http://localhost:${port}/index.html?v=${name}&clean=1`);
  await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
  fs.mkdirSync(outdir, { recursive: true });
  for (const [a, z] of ranges) for (let i = a; i <= z; i++) {
    const url = await pg.evaluate(t => window.renderFrame(t), i / FPS);
    fs.writeFileSync(path.join(outdir, `${i}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close(); srv.close();
});
