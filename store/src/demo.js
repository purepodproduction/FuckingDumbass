/** Simulated eBay and suppliers, so the whole loop can be watched without keys or money. */
const KINDS = [
  ['Desk Organizer', 'Office', ['Bamboo', 'Mesh', 'Rotating', 'Stackable', 'Acrylic', 'Drawer'], 9], ['LED Strip Light', 'Lighting', ['USB', 'Motion Sensor', 'Warm White', 'Under Cabinet', 'Bedroom', 'Battery'], 6],
  ['Pet Grooming Brush', 'Pets', ['Self Cleaning', 'Steam', 'Double Sided', 'Deshedding', 'Silicone', 'Bath'], 5], ['Phone Stand', 'Electronics', ['Foldable', 'Magnetic', 'Aluminum', 'Adjustable', 'Bedside', 'Rotating'], 4],
  ['Kitchen Gadget Set', 'Kitchen', ['Silicone', 'Chopper', 'Peeler', 'Stainless', 'Garlic Press', 'Measuring'], 11], ['Car Accessories Seat Gap Organizer', 'Auto', ['Leather', 'Folding', 'Storage', 'Dual', 'Slim', 'Cup Holder'], 7],
  ['Garden Tools Set', 'Garden', ['Ergonomic', 'Pruning', 'Succulent', 'Weeding', 'Kneeler', 'Transplant'], 12], ['Storage Bins', 'Home', ['Folding', 'Clear', 'Under Bed', 'Fabric', 'Stackable', 'Lidded'], 10],
];
const CATALOG = KINDS.flatMap(([kind, category, styles, cost], k) => styles.flatMap((style, i) => ['Compact', 'Large Capacity', 'Premium'].map((size, j) => ({
  title: `${style} ${kind} ${size}`, category, cost: Math.round((cost + i * 0.7 + j * 2.3) * 100) / 100, shipping: 2.5 + ((k + i + j) % 4) * 0.6, sold: ((k * 97 + i * 53 + j * 211) * 37) % 4800 + 40,
}))));
const CITIES = [['Austin', 'TX', '78701'], ['Columbus', 'OH', '43215'], ['Tampa', 'FL', '33602'], ['Boise', 'ID', '83702']];
/** A made-up product picture on an off-white backdrop, different for every item. */
const swatch = (i) => {
  const h = (i * 47) % 360, bit = (n) => ((i * 7919 + 104729 * n) >> (n % 9)) % 97 / 97;
  const parts = Array.from({ length: 6 }, (_, n) => `<rect x="${170 + (n % 3) * 160}" y="${190 + Math.floor(n / 3) * 210}" width="${70 + bit(n) * 85}" height="${60 + bit(n + 6) * 145}" rx="${bit(n + 12) * 28}" fill="hsl(${h} ${25 + bit(n + 3) * 30}% ${28 + bit(n + 1) * 45}%)"/>`).join('');
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="#f4f4f4"/>${parts}</svg>`);
};

export function createDemoSupplier({ store, id, name, offset = 0, random = Math.random }) {
  const key = `demo-${id}`;
  const load = () => store.secret(key) ?? { stock: {}, cost: {}, orders: {}, n: 1000 };
  const save = (d) => store.secret(key, d);
  const mine = CATALOG.map((c, i) => ({ ...c, i })).filter((c) => c.i % 2 === offset);
  const item = (pid) => {
    const c = { ...CATALOG[Number(pid)], i: Number(pid) }, d = load();
    return {
      ...c, pid, vid: pid, images: [swatch(c.i)], cost: d.cost[pid] ?? c.cost, shippingMethod: 'Demo Ground', stock: d.stock[pid] ?? 60 + c.i * 3, shipFrom: c.i % 3 ? 'US' : 'CN',
      description: `${c.title}\nDurable everyday design\nEasy to clean`, aspects: {},
    };
  };
  return {
    name, canOrder: true, configured: true, ready: () => true,
    async search(phrase, s, { page = 1, size = 50 } = {}) {
      const w = phrase.toLowerCase().split(/\s+/).map((x) => x.replace(/s$/, ''));
      return mine.filter((c) => w.filter((x) => c.title.toLowerCase().includes(x)).length >= Math.min(2, w.length)).slice((page - 1) * size, page * size)
        .map((c) => ({ pid: String(c.i), title: c.title, cost: c.cost, image: swatch(c.i), sold: c.sold }));
    },
    details: async (pid) => item(pid),
    async refresh(row) {
      const p = item(row.supplier_pid), d = load();
      if (random() < 0.08) d.cost[p.pid] = Math.round(p.cost * (0.94 + random() * 0.13) * 100) / 100;
      if (random() < 0.02) d.stock[p.pid] = random() < 0.5 ? 0 : 60;
      save(d);
      const q = item(p.pid);
      return { cost: q.cost, shipping: q.shipping, stock: q.stock };
    },
    async quote(line) { const p = item(line.pid); return { total: p.cost * line.qty + p.shipping, method: 'Demo Ground' }; },
    async order() { const d = load(), oid = `${id.toUpperCase()}-${++d.n}`; d.orders[oid] = 0; save(d); return { id: oid }; },
    async track(oid) {
      const d = load(); d.orders[oid] = (d.orders[oid] ?? 0) + 1; save(d);
      return { tracking: d.orders[oid] >= 2 ? `9400${oid.replace(/\D/g, '')}DEMO` : null, carrier: 'USPS', cancelled: false };
    },
  };
}

const SAY = ['Hi, where is my order?', 'The item arrived broken, I want a refund', 'Does this come in a bigger size?', 'Thank you!', 'Please cancel my order'];
export function createDemoEbay({ store, random = Math.random }) {
  const load = () => store.secret('demoEbay') ?? { orders: {}, n: 100, messages: [], returns: [] };
  const save = (d) => store.secret('demoEbay', d);
  const pick = (a) => a[Math.floor(random() * a.length)];
  return {
    demo: true, connected: () => true, disconnect() {}, consentUrl: () => { throw new Error('Demo mode does not use an eBay account.'); },
    setup: async () => ({ policyShipUS: 'demo-1', policyShipCN: 'demo-2', policyPayment: 'demo-3', policyReturn: 'demo-4' }),
    async bestSellers(niche) {
      const w = niche.toLowerCase().split(/\s+/).map((x) => x.replace(/s$/, ''));
      return CATALOG.filter((c) => w.every((x) => c.title.toLowerCase().includes(x))).map((c) => ({ title: c.title, price: Math.round((c.cost + c.shipping) * 2.1 * 100) / 100, sold: c.sold, url: '' })).sort((a, b) => b.sold - a.sold).slice(0, 8);
    },
    async publish() { const d = load(); d.n++; save(d); return { offerId: `offer-${d.n}`, listingId: `demo-${d.n}` }; },
    update: async (rows) => new Map(rows.map((r) => [r.sku, null])),
    end: async () => {}, activeListings: async () => [],
    async openOrders() {
      const d = load();
      const live = store.all("SELECT * FROM products WHERE status='listed' AND listed_qty > 0");
      if (live.length && random() < 0.7) {
        const p = pick(live), n = ++d.n, id = `DEMO-${n}`, [city, state, zip] = CITIES[n % 4];
        d.orders[id] = {
          id, legacyId: id, buyer: `demo_buyer_${n}`, createdAt: new Date().toISOString(), shipBy: new Date(Date.now() + 3 * 864e5).toISOString(), paid: true, cancel: null,
          shipTo: { name: `Sample Buyer ${n}`, line1: `${n} Example St`, line2: '', city, state, zip, country: 'US', phone: '' },
          lines: [{ lineId: `L${n}`, sku: p.sku, title: p.title, qty: 1, fulfilled: false, revenue: p.listed_price }],
        };
        save(d);
      }
      return Object.values(d.orders).filter((o) => o.cancel !== 'done' && !o.lines.every((l) => l.fulfilled));
    },
    order: async (id) => load().orders[id],
    async addTracking(id) { const d = load(); d.orders[id].lines.forEach((l) => { l.fulfilled = true; }); save(d); },
    async messages() {
      const d = load(), o = pick(Object.values(d.orders));
      if (o && random() < 0.5) { const n = ++d.n; d.messages.push({ ref: `C-${o.id}`, messageId: `M${n}`, buyer: o.buyer, text: pick(SAY), at: new Date().toISOString(), listingId: null }); save(d); }
      return d.messages;
    },
    async reply(ref) { const d = load(); d.messages = d.messages.filter((m) => m.ref !== ref); save(d); },
    async returns() {
      const d = load(), shipped = Object.values(d.orders).filter((o) => o.lines.every((l) => l.fulfilled) && !o.returned);
      if (shipped.length > 3 && random() < 0.25) { const o = pick(shipped), n = ++d.n; o.returned = true; d.returns.push({ ref: String(n), orderId: o.id, buyer: o.buyer, state: 'RETURN_REQUESTED', reason: pick(['ARRIVED_DAMAGED', 'NO_LONGER_NEED_ITEM', 'MISSING_PARTS']), text: '', at: new Date().toISOString(), amount: o.lines[0].revenue }); save(d); }
      return d.returns;
    },
    async refundReturn(ref) { const d = load(), r = d.returns.find((x) => x.ref === ref); d.returns = d.returns.filter((x) => x !== r); save(d); return r?.amount ?? 0; },
    async acceptReturn(ref) { const d = load(); d.returns = d.returns.filter((x) => x.ref !== ref); save(d); },
    missing: async () => [], sendProof: async () => {}, refundMissing: async () => {},
    cancellations: async () => [], approveCancel: async () => {}, rejectCancel: async () => {},
    async cancelOrder(id) { const d = load(); d.orders[id].cancel = 'done'; save(d); },
    verifyNotice: async () => false,
  };
}
