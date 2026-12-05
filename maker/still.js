const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = __dirname; const [, , name, out] = process.argv;
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); } }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage(); pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto(`http://localhost:${srv.address().port}/index.html?v=${name}&w=1080&h=1080`);
  await pg.waitForFunction(() => window.READY, null, { timeout: 60000 });
  const url = await pg.evaluate(() => window.renderFrame(1.2));
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); srv.close();
});
