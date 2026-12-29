import { now } from '../db.js';
import { request, ApiError, OutOfStock } from '../http.js';

export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (quoted) throw new Error('The file ends inside a quoted value.');
  row.push(cell);
  if (row.some((x) => x.trim())) rows.push(row);
  const head = (rows.shift() ?? []).map((h) => h.trim().toLowerCase());
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

/** Any wholesaler that can give you a CSV: sku,title,cost,stock[,shipping,description,category,brand,images]. */
export function createFeed({ store, fetchFn = fetch }) {
  const fromRow = (r) => ({
    pid: r.sku, vid: r.sku, title: r.title, description: r.description ?? '', category: r.category ?? '',
    images: (r.images ?? '').split(/[|\s]+/).filter((u) => /^https:\/\//.test(u)),
    cost: Number(r.cost), shipping: Number(r.shipping || 0), shippingMethod: 'Supplier', stock: Math.floor(Number(r.stock)), shipFrom: 'US',
    aspects: r.brand ? { Brand: r.brand } : {},
  });
  const find = (sku) => {
    const row = store.get('SELECT * FROM feed_items WHERE sku = ?', sku);
    return row && { ...fromRow(JSON.parse(row.data)), updatedAt: row.updated_at };
  };
  const live = (sku) => {
    const item = find(sku);
    if (!item) return null;
    const s = store.settings();
    if (Date.now() - Date.parse(item.updatedAt) > s.feedMaxAgeHours * 36e5) throw new ApiError(`Wholesaler file is over ${s.feedMaxAgeHours} hours old. Upload a new one.`);
    return item;
  };
  return {
    name: 'Wholesaler file',
    canOrder: false,
    ready: () => store.get('SELECT COUNT(*) n FROM feed_items').n > 0,
    /** Replaces the whole feed; a product missing from the new file goes out of stock. */
    load(text) {
      const rows = parseCsv(text);
      if (!rows.length) throw new Error('The file has no products.');
      rows.forEach((r, i) => {
        const bad = !r.sku ? 'sku' : !r.title ? 'title' : !(Number(r.cost) > 0) ? 'cost' : !(r.stock !== '' && Number(r.stock) >= 0) ? 'stock' : Number(r.shipping || 0) >= 0 ? null : 'shipping';
        if (bad) throw new Error(`Row ${i + 2}: "${bad}" is missing or invalid.`);
      });
      store.tx(() => {
        store.run('DELETE FROM feed_items');
        for (const r of rows) store.run('INSERT OR REPLACE INTO feed_items VALUES (?, ?, ?)', r.sku, JSON.stringify(r), now());
      });
      return rows.length;
    },
    async pull(url) {
      const text = await request('Wholesaler file', url, { fetchFn });
      if (typeof text !== 'string') throw new ApiError('Wholesaler file is not CSV');
      return this.load(text);
    },
    async search(keyword, s, { page = 1, size = 50 } = {}) {
      const words = keyword.toLowerCase().split(/\s+/).filter(Boolean);
      return store.all('SELECT data FROM feed_items').map((r) => fromRow(JSON.parse(r.data)))
        .filter((p) => words.every((w) => `${p.title} ${p.category}`.toLowerCase().includes(w)))
        .slice((page - 1) * size, page * size).map((p) => ({ pid: p.pid, title: p.title, cost: p.cost, image: p.images[0] ?? '', sold: 0 }));
    },
    async details(pid) { const p = live(pid); if (!p) throw new ApiError('Not in the current wholesaler file'); return p; },
    async refresh(product) { const p = live(product.supplier_vid); return p ? { cost: p.cost, shipping: p.shipping, stock: p.stock } : { cost: product.cost, stock: 0 }; },
    async track() { return { tracking: null, carrier: '', cancelled: false }; },
  };
}
