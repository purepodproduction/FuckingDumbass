import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, ROOT } from './config.js';
import { openStore, now } from './db.js';
import { createEbay } from './ebay/live.js';
import { createDemoEbay, createDemoSupplier } from './demo.js';
import { createAliExpress } from './suppliers/aliexpress.js';
import { createAlibaba } from './suppliers/alibaba.js';
import { createFeed } from './suppliers/feed.js';
import { createEngine, JOBS } from './engine.js';
import { targetPrice, profit, round2 } from './pricing.js';
import { makeTitle } from './content.js';
import { createPhotos } from './photos.js';
import { policyPage, PAGE_NAMES } from './policies.js';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const hash = (s) => crypto.createHash('sha256').update(s).digest();
class Bad extends Error { constructor(m, status = 400) { super(m); this.status = status; } }

export function createApp(cfg, store = openStore(path.join(cfg.dataDir, `${cfg.mode}.db`))) {
  const demo = cfg.mode === 'demo';
  const ebay = demo ? createDemoEbay({ store }) : createEbay({ cfg, store });
  const feed = createFeed({ store });
  const suppliers = demo
    ? { aliexpress: createDemoSupplier({ store, id: 'aliexpress', name: 'AliExpress (demo)' }), alibaba: createDemoSupplier({ store, id: 'alibaba', name: 'Alibaba (demo)', offset: 1 }), feed }
    : { aliexpress: createAliExpress({ cfg, store }), alibaba: createAlibaba({ cfg, store }), feed };
  const photos = createPhotos({ dir: path.join(cfg.dataDir, `${cfg.mode}-photos`) });
  const photoUrl = (f) => {
    // eBay collects the pictures from here when a listing goes live
    if (!demo && !cfg.publicUrl.startsWith('https://')) throw new Bad('Set PUBLIC_URL in .env to your https address so eBay can collect the photos.');
    return `${cfg.publicUrl}/photos/${f}`;
  };
  const engine = createEngine({ store, ebay, suppliers, photos, photoUrl });
  engine.recover();

  const sessions = new Map();
  const failures = { n: 0, until: 0 };
  const signedIn = (req) => {
    if (!cfg.adminPassword) return true; // only possible in demo on localhost
    const id = /(?:^|; )sid=([\w-]+)/.exec(req.headers.cookie ?? '')?.[1];
    return id ? (sessions.get(id) ?? 0) > Date.now() : false;
  };

  const product = (p, s) => {
    const landed = engine.landedOf(p, s);
    const price = p.status === 'listed' ? p.listed_price : targetPrice(landed, s);
    const { description, supplier_vid, images, print, ...row } = p;
    return { ...row, photos: JSON.parse(p.photos).map((f) => `/photos/${f}`), aspects: JSON.parse(p.aspects), landed, price, profit: profit(price, landed, s), supplierName: suppliers[p.supplier]?.name ?? p.supplier };
  };

  function overview() {
    const s = store.settings();
    const since = new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
    const rows = store.all(`SELECT substr(o.created_at,1,10) day, p.cost, p.fees, l.revenue FROM purchases p JOIN orders o ON o.id=p.order_id
      JOIN order_lines l ON l.purchase_id=p.id WHERE o.created_at >= ? AND p.status IN ('placed','shipped')`, since);
    const refunds = store.all('SELECT substr(created_at,1,10) day, refunded FROM orders WHERE created_at >= ? AND refunded > 0', since);
    const days = Array.from({ length: 30 }, (_, i) => ({ day: new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10), revenue: 0, profit: 0 }));
    const byDay = new Map(days.map((d) => [d.day, d]));
    for (const r of rows) { const d = byDay.get(r.day); if (d) { d.revenue = round2(d.revenue + r.revenue); d.profit = round2(d.profit + r.revenue - r.cost - r.fees); } }
    for (const r of refunds) { const d = byDay.get(r.day); if (d) d.profit = round2(d.profit - r.refunded); }
    const count = (sql, ...a) => store.get(sql, ...a).n;
    return {
      mode: cfg.mode, connected: ebay.connected(), storeName: s.storeName, autopilot: s.autopilot, days,
      revenue: round2(days.reduce((n, d) => n + d.revenue, 0)), profit: round2(days.reduce((n, d) => n + d.profit, 0)), sold: rows.length,
      listed: count("SELECT COUNT(*) n FROM products WHERE status='listed'"),
      outOfStock: count("SELECT COUNT(*) n FROM products WHERE status='listed' AND listed_qty=0"),
      drafts: count("SELECT COUNT(*) n FROM products WHERE status='draft'"),
      errors: count("SELECT COUNT(*) n FROM products WHERE status='error'"),
      review: count("SELECT COUNT(*) n FROM purchases WHERE status='review'"),
      ready: count("SELECT COUNT(*) n FROM products WHERE status='ready'"),
      cases: count("SELECT COUNT(*) n FROM cases WHERE status='review'"), trends: count('SELECT COUNT(*) n FROM trends'),
      refunded: round2(refunds.reduce((n, r) => n + r.refunded, 0)), progress: engine.progress,
      suppliersReady: Object.values(suppliers).filter((x) => x.ready()).length,
      policiesReady: Boolean(s.policyShipUS && s.policyShipCN && s.policyPayment && s.policyReturn),
      spentToday: round2(count('SELECT COALESCE(SUM(cost),0) n FROM purchases WHERE placed_at >= ?', now().slice(0, 10))), maxDailySpend: s.maxDailySpend,
      jobs: Object.entries(JOBS).map(([name, j]) => ({ name, every: j.every, flag: j.flag, on: s.autopilot && (!j.flag || s[j.flag]), running: engine.running().includes(name), last: engine.last[name] ?? null })),
      events: store.all('SELECT * FROM events ORDER BY id DESC LIMIT 12'),
    };
  }

  const one = (sku) => store.get('SELECT * FROM products WHERE sku=?', String(sku)) ?? (() => { throw new Bad('Product not found', 404); })();
  const str = (v, name, max = 500) => { if (typeof v !== 'string' || v.length > max) throw new Bad(`${name} is invalid`); return v.trim(); };

  const routes = {
    'GET overview': overview,
    'GET products': () => { const s = store.settings(); return store.all('SELECT * FROM products ORDER BY created_at DESC, sku').map((p) => product(p, s)); },
    'GET orders': () => store.all(`SELECT p.*, o.buyer, o.ship_to, o.created_at, o.ship_by, o.state FROM purchases p JOIN orders o ON o.id=p.order_id ORDER BY o.created_at DESC LIMIT 500`)
      .map((p) => {
        const lines = store.all('SELECT sku, title, qty, revenue FROM order_lines WHERE purchase_id=?', p.id);
        const revenue = lines[0].revenue;
        return { ...p, ship_to: p.ship_to && JSON.parse(p.ship_to), lines, revenue, profit: p.cost == null ? null : round2(revenue - p.cost - (p.fees ?? 0)), supplierName: suppliers[p.supplier]?.name ?? p.supplier, canOrder: Boolean(suppliers[p.supplier]?.canOrder) };
      }),
    'GET events': () => store.all('SELECT * FROM events ORDER BY id DESC LIMIT 300'),
    'GET settings': () => ({
      settings: store.settings(), mode: cfg.mode, connected: ebay.connected(),
      suppliers: Object.entries(suppliers).map(([id, x]) => ({ id, name: x.name, ready: x.ready(), configured: x.configured ?? true, connects: Boolean(x.consentUrl) })),
      pages: Object.entries(PAGE_NAMES).map(([id, title]) => ({ title, url: `${cfg.publicUrl}/policies/${id}` })),
      deletionUrl: cfg.publicUrl ? `${cfg.publicUrl}/ebay/account-deletion` : '', keys: { ebay: Boolean(cfg.ebay.clientId && cfg.ebay.clientSecret && cfg.ebay.ruName), deletion: Boolean(cfg.ebay.verificationToken && cfg.publicUrl) },
    }),
    'POST settings': (b) => {
      const before = store.settings();
      const after = store.saveSettings(b);
      // eBay's copies follow the store's terms
      if (ebay.connected() && ['handlingDays', 'returnDays', 'locationPostalCode'].some((k) => before[k] !== after[k])) engine.setup().catch((e) => store.log('error', 'store', e.message));
      return after;
    },
    'GET trends': () => store.all('SELECT * FROM trends ORDER BY sold DESC, seen_at DESC LIMIT 200'),
    'GET cases': () => store.all("SELECT * FROM cases ORDER BY status='review' DESC, created_at DESC LIMIT 200"),
    'POST pull': (b) => {
      const phrase = str(b.phrase, 'Search', 100);
      const count = Math.floor(Number(b.count));
      if (!phrase) throw new Bad('Type what to search for');
      if (!(count >= 1 && count <= 500)) throw new Bad('Choose between 1 and 500 products');
      if (b.supplier && !Object.hasOwn(suppliers, b.supplier)) throw new Bad('Unknown supplier');
      if (engine.running().includes('pull')) throw new Bad('A search is already running');
      if (!(b.supplier ? suppliers[b.supplier].ready() : Object.values(suppliers).some((x) => x.ready()))) throw new Bad('Connect that supplier in Settings first');
      engine.run('pull', { phrase, count, supplier: b.supplier || null }).catch(() => {});
      return { started: true };
    },
    /** One approval for any number of products; listing starts straight away. */
    'POST products/approve': (b) => {
      if (!Array.isArray(b.skus) || !b.skus.length) throw new Bad('Choose at least one product');
      const approved = engine.approve(b.skus);
      if (approved && ebay.connected()) engine.run('list').catch(() => {});
      return { approved };
    },
    'POST products/edit': (b) => {
      const p = one(b.sku);
      const title = makeTitle(str(b.title, 'Title', 300));
      if (!title) throw new Bad('Enter a title');
      if (!b.aspects || typeof b.aspects !== 'object' || Array.isArray(b.aspects)) throw new Bad('Item specifics are invalid');
      const aspects = Object.fromEntries(Object.entries(b.aspects).map(([k, v]) => [str(k, 'Item specific', 65), str(v, k, 65)]).filter(([k, v]) => k && v));
      if (p.status === 'listed') throw new Bad('End the listing before editing it');
      const twin = engine.duplicateOf({ ...p, title });
      if (twin) throw new Bad(`That title would duplicate "${twin}"`);
      store.run('UPDATE products SET title=?, aspects=? WHERE sku=?', title, JSON.stringify(aspects), p.sku);
      return { ok: true };
    },
    'POST products/end': async (b) => { await engine.endListing(one(b.sku).sku); return { ok: true }; },
    'POST products/remove': (b) => {
      if (!Array.isArray(b.skus)) throw new Bad('Choose at least one product');
      // products with orders stay for your records; listed ones must be ended first
      let removed = 0;
      for (const sku of b.skus) {
        const p = store.get("SELECT photos FROM products WHERE sku=? AND status<>'listed' AND sku NOT IN (SELECT sku FROM order_lines)", String(sku));
        if (!p) continue;
        store.run('DELETE FROM products WHERE sku=?', String(sku));
        photos.remove(JSON.parse(p.photos)).catch(() => {});
        removed++;
      }
      return { removed };
    },
    'POST orders/approve': (b) => engine.approveOrder(Number(b.id)),
    'POST orders/cancel': async (b) => { await engine.cancelByOwner(Number(b.id)); return { ok: true }; },
    'POST orders/bought': (b) => engine.markBought(Number(b.id), { cost: Number(b.cost), tracking: str(b.tracking, 'Tracking', 60), carrier: str(b.carrier, 'Carrier', 40), supplierOrderId: str(b.supplierOrderId ?? '', 'Supplier order', 80) }),
    'POST cases/reply': async (b) => { const m = str(b.message, 'Message', 2000); if (!m) throw new Bad('Write a reply'); await engine.replyToCase(str(b.id, 'Case'), m); return { ok: true }; },
    'POST cases/refund': async (b) => { await engine.refundCase(str(b.id, 'Case')); return { ok: true }; },
    'POST cases/close': (b) => { engine.closeCase(str(b.id, 'Case')); return { ok: true }; },
    'POST setup': () => engine.setup(),
    'POST jobs/run': (b) => { if (!Object.hasOwn(JOBS, b.name)) throw new Bad('Unknown job'); return engine.run(b.name); },
    'POST feed': (b) => { const n = feed.load(str(b.csv, 'File', 8e6)); store.log('info', 'source', `Loaded ${n} products from a wholesaler file`); return { loaded: n }; },
    'POST connect/start': (b) => {
      const target = b.target === 'ebay' ? ebay : suppliers[b.target];
      if (!target?.consentUrl) throw new Bad('Nothing to connect');
      if (b.target !== 'ebay' && !cfg.publicUrl) throw new Bad('Set PUBLIC_URL in .env first');
      const state = crypto.randomBytes(24).toString('base64url');
      const url = target.consentUrl(state);
      store.secret(`oauth-${b.target}`, { state, until: Date.now() + 9e5 });
      return { url };
    },
    'POST connect/finish': async (b) => { await finishOauth(str(b.target, 'Account'), new URL(str(b.url, 'Address', 6000)).searchParams); return { ok: true }; },
    'POST ebay/disconnect': () => { ebay.disconnect(); store.log('warn', 'store', 'eBay account disconnected'); return { ok: true }; },
  };

  async function finishOauth(target, q) {
    const account = target === 'ebay' ? ebay : suppliers[target];
    const want = store.secret(`oauth-${target}`);
    if (!account?.connect || !want || want.until < Date.now() || q.get('state') !== want.state || !q.get('code')) throw new Bad('That sign-in link has expired. Start again from Settings.');
    store.secret(`oauth-${target}`, null);
    await account.connect(q.get('code'));
    store.log('info', 'store', `${target === 'ebay' ? 'eBay' : account.name} account connected`);
    if (target === 'ebay') engine.setup().catch((e) => store.log('error', 'store', e.message)); // policies create themselves
  }

  const readBody = (req, max) => new Promise((resolve, reject) => {
    const parts = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > max) { reject(new Bad('Too large', 413)); req.destroy(); } else parts.push(c); });
    req.on('end', () => resolve(Buffer.concat(parts).toString()));
    req.on('error', reject);
  });
  const json = (res, status, data, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(data)); };

  async function handle(req, res) {
    const url = new URL(req.url, 'http://x');
    const p = url.pathname;
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'");

    if (p === '/ebay/account-deletion') {
      if (req.method === 'GET') {
        const code = url.searchParams.get('challenge_code');
        if (!code || !cfg.ebay.verificationToken) throw new Bad('Not configured');
        return json(res, 200, { challengeResponse: hash(code + cfg.ebay.verificationToken + `${cfg.publicUrl}/ebay/account-deletion`).toString('hex') });
      }
      const raw = await readBody(req, 1e5);
      if (!(await ebay.verifyNotice(raw, String(req.headers['x-ebay-signature'] ?? '')))) throw new Bad('Signature check failed', 412);
      const who = JSON.parse(raw)?.notification?.data ?? {};
      for (const name of new Set([who.username, who.userId])) if (name) engine.forgetBuyer(name); // eBay may have used either on the order
      return json(res, 200, {});
    }
    const connect = /^\/connect\/(\w+)$/.exec(p);
    if (connect) {
      await finishOauth(connect[1], url.searchParams);
      res.writeHead(200, { 'Content-Type': TYPES['.html'] });
      return res.end('<!doctype html><meta http-equiv="refresh" content="1;url=/#settings"><p>Connected. Returning to your store…</p>');
    }
    const page = /^\/policies\/(\w+)$/.exec(p)?.[1];
    if (page && Object.hasOwn(PAGE_NAMES, page)) { res.writeHead(200, { 'Content-Type': TYPES['.html'] }); return res.end(policyPage(page, store.settings())); }
    if (p.startsWith('/api/')) {
      const name = `${req.method} ${p.slice(5)}`;
      let body = {};
      if (req.method === 'POST') {
        // A cross-site form cannot send this type, which blocks forged requests.
        if (!/^application\/json/.test(req.headers['content-type'] ?? '')) throw new Bad('Send JSON', 415);
        try { body = JSON.parse((await readBody(req, 1e7)) || '{}'); } catch (e) { throw e instanceof Bad ? e : new Bad('Invalid JSON'); }
        if (!body || typeof body !== 'object') throw new Bad('Invalid JSON');
      }
      if (name === 'POST login') {
        if (failures.until > Date.now()) throw new Bad('Too many tries. Wait a minute.', 429);
        if (!crypto.timingSafeEqual(hash(String(body.password ?? '')), hash(cfg.adminPassword))) {
          if (++failures.n >= 5) { failures.n = 0; failures.until = Date.now() + 60000; }
          throw new Bad('Wrong password', 401);
        }
        failures.n = 0;
        const id = crypto.randomBytes(32).toString('base64url');
        sessions.set(id, Date.now() + 7 * 864e5);
        return json(res, 200, { ok: true }, { 'Set-Cookie': `sid=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${cfg.publicUrl.startsWith('https') ? '; Secure' : ''}` });
      }
      if (!signedIn(req)) throw new Bad('Sign in', 401);
      if (!Object.hasOwn(routes, name)) throw new Bad('Not found', 404);
      return json(res, 200, (await routes[name](body)) ?? {});
    }
    const shot = /^\/photos\/([\w-]+\.jpg)$/.exec(p)?.[1];
    if (shot) {
      const at = path.join(photos.dir, shot);
      if (!fs.existsSync(at)) throw new Bad('Not found', 404);
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' });
      return res.end(fs.readFileSync(at));
    }
    const file = path.join(ROOT, 'public', path.normalize(p === '/' ? 'index.html' : decodeURIComponent(p)));
    if (!file.startsWith(path.join(ROOT, 'public') + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Bad('Not found', 404);
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(fs.readFileSync(file));
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((e) => {
      // Rule and supplier/eBay messages are written for the owner; anything unexpected is only logged.
      if (e instanceof TypeError || e instanceof ReferenceError) console.error(e);
      if (!res.headersSent) json(res, e.status >= 400 && e instanceof Bad ? e.status : 422, { error: e.message });
      else res.end();
    });
  });
  return { server, engine, store, ebay, suppliers };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cfg = loadConfig();
  const app = createApp(cfg);
  app.engine.startSchedule();
  app.server.listen(cfg.port, cfg.host, () => console.log(`Store running in ${cfg.mode.toUpperCase()} mode at http://${cfg.host}:${cfg.port}`));
}
