import { now } from './db.js';
import { targetPrice, profit, fees, round2 } from './pricing.js';
import { makeTitle, makeDescription, blockedWord, searchPhrase, similarity, sameProduct } from './content.js';
import { shopBestSellers, usable } from './research.js';
import { intentOf, replyFor, FAULT_REASONS } from './customers.js';
import { OutOfStock } from './http.js';
import { distance } from './photos.js';

/** Minutes between runs, and the setting that switches each job off. */
export const JOBS = {
  research: { every: 720, flag: 'autoResearch' },
  source: { every: 360, flag: 'autoSource' },
  list: { every: 60, flag: 'autoList' },
  sync: { every: 15, flag: 'autoReprice' },
  orders: { every: 5, flag: null },
  buy: { every: 5, flag: 'autoOrder' },
  tracking: { every: 60, flag: 'autoTracking' },
  customers: { every: 10, flag: 'autoCustomers' },
};
const CARRIERS = [[/usps/i, 'USPS'], [/\bups\b/i, 'UPS'], [/fed ?ex/i, 'FedEx'], [/dhl/i, 'DHL']];
export const carrierCode = (name) => CARRIERS.find(([re]) => re.test(name))?.[1] ?? (name.replace(/[^a-z0-9 ]/gi, '').trim() || 'Other');
const today = () => now().slice(0, 10);
const plain = (p) => ({ ...p, images: JSON.parse(p.images), aspects: JSON.parse(p.aspects) });
const words = (list) => list.split(',').map((w) => w.trim()).filter(Boolean);
/** Runs fn over items, a few at a time. */
async function pool(items, n, fn) {
  const it = items[Symbol.iterator]();
  await Promise.all(Array.from({ length: n }, async () => { for (const x of it) await fn(x); }));
}

export function createEngine({ store, ebay, suppliers, photos = null, photoUrl = (f) => f, fetchFn = fetch }) {
  const running = new Map();
  const last = {};
  const progress = {};

  /** One copy of a job at a time; a second request joins the one in progress. */
  function run(name, ...args) {
    if (running.has(name)) return running.get(name);
    const p = (async () => {
      try { const r = await tasks[name](store.settings(), ...args); last[name] = { at: now(), ok: true, result: r }; return r; }
      catch (e) { last[name] = { at: now(), ok: false, error: e.message }; store.log('error', name, e.message); throw e; }
      finally { running.delete(name); delete progress[name]; }
    })();
    running.set(name, p);
    return p;
  }

  const landed = (cost, shipping, from, s) => round2(cost * (from === 'US' ? 1 : 1 + s.importCostPct / 100) + shipping);
  const landedOf = (p, s) => landed(p.cost, p.shipping, p.ship_from, s);
  const known = (supplier, pid) => store.get('SELECT 1 FROM products WHERE supplier=? AND supplier_pid=?', supplier, pid);

  // ---------- duplicates ----------

  let elsewhere = []; // titles already on the eBay account that this app did not list
  const publishing = new Map();
  /** The product this one would duplicate, or null. */
  function duplicateOf({ sku, title, print }, onlyLive = false) {
    const own = onlyLive
      ? [...store.all("SELECT sku, title, print FROM products WHERE status='listed'"), ...publishing.values()]
      : store.all('SELECT sku, title, print FROM products');
    const hit = own.find((p) => p.sku !== sku && (sameProduct(p.title, title) || distance(p.print, print) <= 4 || (distance(p.print, print) <= 10 && similarity(p.title, title) >= 0.5)));
    return hit?.title ?? elsewhere.find((t) => sameProduct(t, title)) ?? null;
  }

  // ---------- finding products ----------

  async function addProduct(supplierId, hit, s, { approve = false, ref = null, foundBy = '' } = {}) {
    if (duplicateOf({ title: hit.title })) throw new Error('duplicate of a product you already have');
    const d = await suppliers[supplierId].details(hit.pid, s);
    const title = makeTitle(`${d.title}`);
    if (!title) throw new Error('no usable title');
    if (!(d.cost >= s.minCost && d.cost <= s.maxCost) || !(d.shipping >= 0)) throw new Error(`cost $${d.cost} is outside your range`);
    if (!(d.stock >= s.minStock)) throw new Error(`only ${d.stock} in stock`);
    if (!d.images.length) throw new Error('no pictures');
    const blocked = blockedWord(`${d.title} ${d.category} ${Object.values(d.aspects).join(' ')}`, s.blockedWords);
    if (blocked) throw new Error(`contains the blocked word "${blocked}"`);
    const price = targetPrice(landed(d.cost, d.shipping, d.shipFrom, s), s);
    if (ref?.price && price > ref.price * (1 + s.maxOverMarketPct / 100)) throw new Error(`would cost $${price}, others sell it at $${ref.price}`);
    const sku = `${supplierId}-${hit.pid}`.replace(/[^\w-]/g, '').slice(0, 50);
    if (duplicateOf({ title })) throw new Error('duplicate of a product you already have');
    const shots = photos ? await photos.prepare(sku, d.images, (print) => { if (duplicateOf({ title, print })) throw new Error('duplicate of a product you already have'); }) : { files: [], print: null };
    // Checked again right before saving, because other products were being added meanwhile.
    if (known(supplierId, hit.pid) || duplicateOf({ title, print: shots.print })) { await photos?.remove(shots.files); throw new Error('duplicate of a product you already have'); }
    store.run(
      `INSERT INTO products (sku, supplier, supplier_pid, supplier_vid, title, description, category, images, photos, print, aspects, cost, shipping, shipping_method, shipping_checked, ship_from, stock, status, popularity, ref_price, found_by, created_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      sku, supplierId, hit.pid, d.vid, title, makeDescription(title, d.description, s), d.category, JSON.stringify(d.images), JSON.stringify(shots.files), shots.print, JSON.stringify(d.aspects),
      d.cost, d.shipping, d.shippingMethod, now(), d.shipFrom, d.stock, approve ? 'ready' : 'draft', Math.max(hit.sold || 0, ref?.sold || 0), ref?.price ?? null, foundBy, now());
    return sku;
  }

  /** Adds up to `want` products for a search phrase from the ready suppliers, most popular first. */
  async function gather(phrase, want, s, { ids = Object.keys(suppliers), pages = 1, ref = null, foundBy = phrase, minMatch = 0, onAdd = () => {} } = {}) {
    let added = 0, looked = 0;
    const skipped = {};
    const take = (id, hits, limit) => pool(hits, 4, async (hit) => {
      if (added >= limit) return;
      hit.tried = true;
      added++; // reserve a place before the await so four workers cannot overshoot
      try { await addProduct(id, hit, s, { approve: !s.requireApproval, ref, foundBy }); onAdd(); }
      catch (e) { added--; const why = e.message.replace(/[\d.$"]+/g, '#'); skipped[why] = (skipped[why] || 0) + 1; }
    });
    let open = ids.filter((id) => suppliers[id]?.ready());
    for (let page = 1; page <= pages && open.length && added < want; page++) {
      const found = [];
      for (const id of [...open]) {
        const done = () => { open = open.filter((x) => x !== id); };
        let hits;
        try { hits = await suppliers[id].search(phrase, s, { page, size: 50 }); } catch (e) { store.log('error', 'source', `${suppliers[id].name}, "${phrase}": ${e.message}`); done(); continue; }
        if (!hits.length) { done(); continue; }
        looked += hits.length;
        const good = hits.filter((h) => !known(id, h.pid) && !(h.cost < s.minCost || h.cost > s.maxCost) && !blockedWord(h.title, s.blockedWords) && (!ref || similarity(ref.title, h.title) >= minMatch))
          .sort((a, b) => (b.sold || 0) - (a.sold || 0));
        found.push({ id, good });
      }
      // Every supplier gets a fair share first, then whoever has more fills what is left.
      for (const [i, f] of found.entries()) await take(f.id, f.good, added + Math.ceil((want - added) / (found.length - i)));
      for (const f of found) await take(f.id, f.good.filter((h) => !h.tried), want);
    }
    const why = Object.entries(skipped).sort((a, b) => b[1] - a[1])[0]?.[0];
    return { added, looked, skipped: Object.values(skipped).reduce((a, b) => a + b, 0), why };
  }

  // ---------- listing ----------

  /** Units sold on eBay but not yet bought from the supplier. */
  const reserved = (sku) =>
    store.get(`SELECT COALESCE(SUM(l.qty), 0) n FROM order_lines l JOIN purchases p ON p.id = l.purchase_id WHERE l.sku=? AND p.status IN ('pending','placing','review')`, sku).n;
  /** eBay shows what the supplier has. A cap only hides how large a big stock is; it never shows more than there is. */
  const targetQty = (p, s) => Math.max(0, Math.min(s.maxShownQty || Infinity, p.stock - s.stockBuffer - reserved(p.sku)));

  async function setup() {
    const s = store.settings();
    const ids = await ebay.setup(s);
    store.saveSettings(ids);
    store.log('info', 'store', 'eBay shipping, payment and return policies are in place');
    return ids;
  }
  const policiesMissing = (s) => ['policyShipUS', 'policyShipCN', 'policyPayment', 'policyReturn'].some((k) => !s[k]);

  async function publish(p, s) {
    const price = targetPrice(landedOf(p, s), s);
    const qty = targetQty(p, s);
    if (qty < 1) throw new Error('Not enough supplier stock to list');
    const blocked = blockedWord(p.title, s.blockedWords);
    if (blocked) throw new Error(`Contains the blocked word "${blocked}"`);
    const twin = duplicateOf(p, true);
    if (twin) throw new Error(`Duplicate of "${twin}", which is already on eBay`);
    publishing.set(p.sku, p);
    let offerId, listingId;
    try {
      const item = plain(p);
      ({ offerId, listingId } = await ebay.publish({ ...item, images: photos ? JSON.parse(p.photos).map(photoUrl) : item.images }, price, qty, s));
    } catch (e) { publishing.delete(p.sku); throw e; }
    store.run("UPDATE products SET status='listed', note='', offer_id=?, listing_id=?, listed_price=?, listed_qty=?, listed_at=?, sync_failures=0 WHERE sku=?", offerId, listingId, price, qty, now(), p.sku);
    publishing.delete(p.sku);
  }

  // ---------- buying ----------

  function hold(id, note, uncertain = false) {
    store.run("UPDATE purchases SET status='review', approved=0, uncertain=?, note=? WHERE id=?", uncertain ? 1 : 0, note, id);
    store.log('warn', 'buy', `Order ${store.get('SELECT order_id FROM purchases WHERE id=?', id).order_id} needs you: ${note}`);
    return 'review';
  }

  /** Cancels on eBay with a full refund. Refuses if anything in the order was, or may have been, bought. */
  async function cancelOrder(orderId, reason, note, viaRequest = null) {
    const stopped = store.tx(() => {
      const all = store.all('SELECT * FROM purchases WHERE order_id=?', orderId);
      if (!all.length || all.some((p) => !['pending', 'review'].includes(p.status) || p.uncertain || p.supplier_order_id)) return false;
      store.run("UPDATE purchases SET status='cancelled', note=? WHERE order_id=?", note, orderId);
      return true;
    });
    if (!stopped) return false;
    const o = store.get('SELECT * FROM orders WHERE id=?', orderId);
    try {
      if (viaRequest) await ebay.approveCancel(viaRequest); else await ebay.cancelOrder(o.legacy_id, reason, o.paid_at);
    } catch (e) {
      store.run("UPDATE purchases SET status='review', note=? WHERE order_id=?", `Could not cancel on eBay: ${e.message}`, orderId);
      throw e;
    }
    store.run("UPDATE orders SET state='cancelled' WHERE id=?", orderId);
    store.log('warn', 'customers', `Order ${orderId} cancelled and refunded: ${note}`);
    return true;
  }

  /** Take a listing to zero at once instead of waiting for the next stock check. */
  async function soldOut(sku) {
    store.run('UPDATE products SET stock=0 WHERE sku=?', sku);
    const p = store.get("SELECT * FROM products WHERE sku=? AND status='listed' AND listed_qty > 0", sku);
    if (!p) return;
    try {
      const err = (await ebay.update([{ sku, offerId: p.offer_id, price: p.listed_price, qty: 0 }])).get(sku);
      if (err) throw new Error(err);
      store.run('UPDATE products SET listed_qty=0 WHERE sku=?', sku);
      store.log('warn', 'sync', `"${p.title}" sold out at the supplier, now out of stock on eBay`);
    } catch (e) { store.log('error', 'sync', `"${p.title}": ${e.message}`); }
  }

  /** Spends money, so every doubt ends in "review" and nothing here is ever retried on its own. */
  async function buyOne(id, s) {
    const p = store.get('SELECT * FROM purchases WHERE id=?', id);
    const supplier = suppliers[p.supplier];
    if (!supplier?.canOrder) return hold(id, `Order this from ${supplier?.name ?? 'the supplier'} yourself, then enter the tracking number.`, true);
    let fresh;
    try { fresh = await ebay.order(p.order_id); } catch (e) { store.log('error', 'buy', `Order ${p.order_id}: ${e.message}`); return 'wait'; }
    if (fresh.cancel === 'done') { store.run("UPDATE orders SET state='cancelled' WHERE id=?", p.order_id); store.run("UPDATE purchases SET status='cancelled', note='Cancelled on eBay' WHERE id=?", id); return 'cancelled'; }
    if (fresh.cancel) return 'wait'; // the customers job answers the request
    if (!fresh.paid) return hold(id, 'eBay no longer shows this order as paid.');
    const line = store.get('SELECT l.*, pr.supplier_vid AS vid, pr.supplier_pid AS pid, pr.ship_from AS shipFrom FROM order_lines l JOIN products pr ON pr.sku=l.sku WHERE l.purchase_id=?', id);
    if (fresh.lines.find((x) => x.lineId === line.line_id)?.fulfilled) return hold(id, 'eBay shows this as already shipped.');
    const to = fresh.shipTo;
    if (!to.name || !to.line1 || !to.city || !to.zip) return hold(id, 'The delivery address is incomplete.');
    if (!words(s.shipToCountries.toUpperCase()).includes(to.country)) return hold(id, `Ships to ${to.country}, which is not on your list.`);

    let quote;
    try { quote = await supplier.quote(line, to); } catch (e) {
      if (e instanceof OutOfStock) await soldOut(line.sku);
      if (e instanceof OutOfStock && s.autoCancelUnfillable) {
        try { if (await cancelOrder(p.order_id, 'OUT_OF_STOCK_OR_CANNOT_FULFILL', 'Supplier ran out of stock')) return 'cancelled'; } catch { return 'review'; }
      }
      return hold(id, e.message);
    }
    const cost = round2(quote.total + (line.shipFrom === 'US' ? 0 : quote.total * s.importCostPct / 100));
    if (!(cost > 0)) return hold(id, `${supplier.name} gave no usable price.`); // a missing price would slip past every limit below
    const net = profit(line.revenue, cost, s);
    if (!p.approved) {
      if (net < s.minOrderProfit) return hold(id, `Profit would be $${net.toFixed(2)} (costs $${cost.toFixed(2)} now).`);
      if (cost > s.maxOrderCost) return hold(id, `Costs $${cost.toFixed(2)}, over your $${s.maxOrderCost} per-order limit.`);
      const spent = store.get('SELECT COALESCE(SUM(cost), 0) n FROM purchases WHERE placed_at >= ?', today()).n;
      if (spent + cost > s.maxDailySpend) return hold(id, `Would pass your $${s.maxDailySpend} daily limit ($${spent.toFixed(2)} spent today).`);
    }
    // Claim it first: if we crash mid-call it is found as "placing" and goes to review, never bought twice.
    const claimed = store.run("UPDATE purchases SET status='placing', cost=?, fees=?, placed_at=?, note='' WHERE id=? AND status='pending'", cost, fees(line.revenue, s), now(), id).changes;
    if (!claimed) return 'wait';
    try {
      const { id: supplierOrder, warning = '' } = await supplier.order(`${p.order_id}-${id}`, line, to, quote);
      store.run("UPDATE purchases SET status='placed', supplier_order_id=?, note=? WHERE id=?", supplierOrder, warning, id);
      if (warning) { store.log('warn', 'buy', `Order ${p.order_id}: ${warning}`); return 'placed'; }
      store.log('info', 'buy', `Bought order ${p.order_id} from ${supplier.name} for $${cost.toFixed(2)} (profit $${net.toFixed(2)})`);
      return 'placed';
    } catch (e) {
      return hold(id, `${e.message}. Check your ${supplier.name} account before retrying: the order may have gone through.`, true);
    }
  }

  // ---------- customers ----------

  const refundedToday = () => store.get("SELECT COALESCE(SUM(amount), 0) n FROM cases WHERE acted_at >= ? AND status IN ('done','acting')", today()).n;
  const orderBy = { buyerListing: (buyer, listing) => store.get(`SELECT o.* FROM orders o JOIN order_lines l ON l.order_id=o.id JOIN products p ON p.sku=l.sku WHERE o.buyer=? AND (? IS NULL OR p.listing_id=?) ORDER BY o.created_at DESC LIMIT 1`, buyer, listing || null, listing || null) };
  const purchaseOf = (order, listing) => order && store.get('SELECT pu.* FROM purchases pu JOIN order_lines l ON l.purchase_id=pu.id JOIN products p ON p.sku=l.sku WHERE pu.order_id=? ORDER BY p.listing_id=? DESC, pu.id LIMIT 1', order.id, listing || '');

  /** Opens a case once. Returns false if this exact thing was already handled. */
  function openCase(id, kind, c, order) {
    return Boolean(store.run('INSERT OR IGNORE INTO cases (id, kind, ref, order_id, buyer, text, status, created_at) VALUES (?,?,?,?,?,?,?,?)',
      id, kind, c.ref, order?.id ?? null, c.buyer || order?.buyer || '', String(c.text ?? '').slice(0, 2000), 'review', c.at ?? now()).changes);
  }
  const settle = (id, outcome) => { store.run("UPDATE cases SET status='done', outcome=?, acted_at=? WHERE id=?", outcome, now(), id); store.log('info', 'customers', outcome); };
  const ask = (id, outcome) => { store.run("UPDATE cases SET status='review', amount=0, outcome=? WHERE id=?", outcome, id); store.log('warn', 'customers', `Needs you: ${outcome}`); };

  /** Refund with the owner's limits. The case is claimed first so a crash can never pay twice. */
  async function refund(id, amount, orderId, send, why, { force = false } = {}) {
    const s = store.settings();
    if (!force) {
      if (!(amount > 0)) return ask(id, `${why}. eBay gave no refund amount.`);
      if (amount > s.autoRefundMax) return ask(id, `${why}. $${amount.toFixed(2)} is over your $${s.autoRefundMax} automatic refund limit.`);
      if (refundedToday() + amount > s.maxDailyRefunds) return ask(id, `${why}. Refunding would pass your $${s.maxDailyRefunds} daily limit.`);
    }
    if (!store.run("UPDATE cases SET status='acting', amount=?, acted_at=? WHERE id=? AND status='review'", amount || 0, now(), id).changes) return;
    try {
      const paid = await send();
      const final = typeof paid === 'number' ? paid : amount || 0;
      store.tx(() => {
        store.run('UPDATE cases SET amount=? WHERE id=?', final, id);
        if (orderId) store.run('UPDATE orders SET refunded = refunded + ? WHERE id=?', final, orderId);
      });
      settle(id, `${why}. Refunded $${final.toFixed(2)}${orderId ? ` on order ${orderId}` : ''}`);
    } catch (e) { ask(id, `Refund not confirmed: ${e.message}. Check the case on eBay before retrying.`); if (force) throw e; }
  }

  async function handleMessage(m, s) {
    const order = m.buyer ? orderBy.buyerListing(m.buyer, m.listingId) ?? orderBy.buyerListing(m.buyer, null) : null;
    const id = `message:${m.messageId ?? `${m.ref}:${m.at}`}`;
    if (!openCase(id, 'message', m, order)) return;
    const purchase = purchaseOf(order, m.listingId);
    const intent = intentOf(m.text);
    if (intent === 'thanks') return settle(id, `${m.buyer} said thanks, no reply needed`);
    // Two automatic answers in a row would mean the first one did not help.
    const repeat = store.get("SELECT 1 FROM cases WHERE kind='message' AND ref=? AND id<>? AND status='done' AND outcome LIKE 'Answered%' AND acted_at > ?", m.ref, id, new Date(Date.now() - 3 * 864e5).toISOString());
    if (repeat) return ask(id, `${m.buyer} wrote again after an automatic answer`);
    if (intent === 'cancel' && order) {
      if (await cancelOrder(order.id, 'BUYER_ASKED_CANCEL', 'Buyer asked to cancel')) {
        await ebay.reply(m.ref, `Hi, your order is cancelled and eBay is sending your full refund.\n\n${s.storeName}`);
        return settle(id, `Answered ${m.buyer}: cancelled order ${order.id} and refunded it`);
      }
      return ask(id, `${m.buyer} wants to cancel order ${order.id}, but it is already bought`);
    }
    if (intent === 'address' && purchase && ['pending', 'review'].includes(purchase.status)) {
      hold(purchase.id, 'Buyer says the address is wrong. eBay only protects deliveries to the address on the order; cancelling and re-ordering is safest.', Boolean(purchase.uncertain));
      return ask(id, `${m.buyer} says the address on order ${order.id} is wrong. Buying is paused`);
    }
    const answer = replyFor(intent, { purchase, order, s });
    if (!answer) return ask(id, `${m.buyer} asked something that needs your answer`);
    await ebay.reply(m.ref, answer);
    settle(id, `Answered ${m.buyer} (${intent === 'tracking' ? 'where is my order' : 'problem with an item'})`);
  }

  async function handleReturn(r) {
    const order = r.orderId && store.get('SELECT * FROM orders WHERE id=? OR legacy_id=?', r.orderId, r.orderId);
    if (!order) return; // sold outside this app
    const id = `return:${r.ref}:${r.state}`;
    if (!openCase(id, 'return', { ...r, text: `${r.reason.replaceAll('_', ' ').toLowerCase()}${r.text ? `: ${r.text}` : ''}` }, order)) return;
    if (r.state === 'ITEM_DELIVERED') return refund(id, r.amount, order.id, () => ebay.refundReturn(r.ref), 'Returned item arrived');
    if (FAULT_REASONS.has(r.reason)) return refund(id, r.amount, order.id, () => ebay.refundReturn(r.ref), 'Item was faulty or wrong, buyer keeps it');
    await ebay.acceptReturn(r.ref);
    settle(id, `Accepted a change-of-mind return on order ${order.id}`);
  }

  async function handleMissing(q, s) {
    // eBay may name the buyer differently here than on the order, so the sale number decides first.
    const order = store.get('SELECT o.* FROM orders o JOIN order_lines l ON l.order_id=o.id WHERE l.line_id=? OR o.legacy_id=?', q.saleId ?? '', `${q.listingId}-${q.saleId}`) ?? orderBy.buyerListing(q.buyer, q.listingId);
    if (!order) {
      if (store.get('SELECT 1 FROM products WHERE listing_id=?', q.listingId) && openCase(`missing:${q.ref}:unknown`, 'missing', q)) ask(`missing:${q.ref}:unknown`, `${q.buyer || 'A buyer'} says a parcel is missing, but no order here matches. Answer it on eBay`);
      return;
    }
    const p = purchaseOf(order, q.listingId);
    const age = (Date.now() - Date.parse(p.shipped_at ?? order.created_at)) / 864e5;
    const lost = Boolean(p.tracking) && age >= s.refundLostAfterDays;
    const id = `missing:${q.ref}:${lost ? 'lost' : 'open'}`;
    if (!openCase(id, 'missing', q, order)) return;
    if (p.tracking && !lost) { await ebay.sendProof(q.ref, p); return settle(id, `Sent tracking for the missing-parcel claim on order ${order.id}`); }
    if (['placed', 'placing'].includes(p.status) || p.uncertain) return ask(id, `Order ${order.id} is claimed as missing and the supplier has not given tracking yet`);
    return refund(id, q.amount, order.id, () => ebay.refundMissing(q.ref), lost ? `Parcel lost after ${Math.floor(age)} days` : 'Parcel never shipped');
  }

  async function handleCancel(c) {
    const order = store.get('SELECT * FROM orders WHERE legacy_id=? OR id=?', c.legacyId, c.legacyId);
    if (!order || !openCase(`cancel:${c.ref}`, 'cancel', c, order)) return;
    const id = `cancel:${c.ref}`;
    if (await cancelOrder(order.id, null, 'Buyer asked to cancel', c.ref)) return settle(id, `Approved the cancellation of order ${order.id}`);
    const shipped = store.get("SELECT * FROM purchases WHERE order_id=? AND status='shipped'", order.id);
    if (shipped) { await ebay.rejectCancel(c.ref, shipped); return settle(id, `Order ${order.id} had already shipped, so the cancellation was declined with tracking`); }
    ask(id, `Cancellation requested on order ${order.id}, already bought from the supplier. Cancel it there first if you can`);
  }

  // ---------- jobs ----------

  const tasks = {
    /** Notes what is selling on eBay and on the shops you follow. */
    async research(s) {
      let found = 0;
      const save = (rows, source, niche) => {
        for (const r of usable(rows, s)) {
          const key = searchPhrase(r.title);
          if (key.split(' ').length < 2) continue;
          store.run(`INSERT INTO trends (key, title, price, sold, source, url, niche, seen_at) VALUES (?,?,?,?,?,?,?,?)
            ON CONFLICT(key) DO UPDATE SET price=excluded.price, sold=MAX(sold, excluded.sold), seen_at=excluded.seen_at`, key, r.title.slice(0, 200), r.price, r.sold, source, r.url, niche, now());
          found++;
        }
      };
      for (const niche of words(s.niches)) {
        try { save(await ebay.bestSellers(niche, s), 'eBay', niche); } catch (e) { store.log('error', 'research', `eBay, "${niche}": ${e.message}`); }
      }
      for (const domain of words(s.referenceStores)) {
        try { save(await shopBestSellers(domain, fetchFn), domain, domain); } catch (e) { store.log('error', 'research', e.message); }
      }
      store.run('DELETE FROM trends WHERE seen_at < ?', new Date(Date.now() - 30 * 864e5).toISOString());
      store.log('info', 'research', `Found ${found} products selling well`);
      return { found };
    },

    /** Finds supplier matches for the best sellers seen by research. */
    async source(s) {
      if (!Object.values(suppliers).some((x) => x.ready())) throw new Error('No supplier is connected yet');
      const waiting = store.get("SELECT COUNT(*) n FROM products WHERE status IN ('draft','ready')").n;
      if (waiting >= 500) return { added: 0, note: 'Plenty waiting for approval' };
      let added = 0;
      const week = new Date(Date.now() - 7 * 864e5).toISOString();
      for (const t of store.all('SELECT * FROM trends WHERE used_at IS NULL OR used_at < ? ORDER BY used_at IS NOT NULL, sold DESC LIMIT 60', week)) {
        if (added >= s.sourcePerRun) break;
        const r = await gather(t.key, Math.min(2, s.sourcePerRun - added), s, { ref: t, minMatch: 0.6, foundBy: `Selling on ${t.source}` });
        store.run('UPDATE trends SET used_at=? WHERE key=?', now(), t.key);
        added += r.added;
      }
      store.log('info', 'source', `Matched ${added} best sellers with a supplier`);
      return { added };
    },

    /** One search, many products. */
    async pull(s, { phrase, count, supplier }) {
      progress.pull = { done: 0, total: count, phrase };
      const r = await gather(phrase, count, s, { ids: supplier ? [supplier] : undefined, pages: 20, onAdd: () => { progress.pull.done++; } });
      store.log('info', 'source', `"${phrase}": added ${r.added} of ${r.looked} found${r.why ? `. Most common reason to skip: ${r.why}` : ''}`);
      return r;
    },

    async list(s) {
      const live = store.get("SELECT COUNT(*) n FROM products WHERE status='listed'").n;
      const newToday = store.get('SELECT COUNT(*) n FROM products WHERE listed_at >= ?', today()).n;
      const room = Math.max(0, Math.min(s.maxListings - live, s.listPerDay - newToday));
      const queue = store.all("SELECT * FROM products WHERE status='ready' AND stock > ? ORDER BY popularity DESC, created_at LIMIT ?", s.stockBuffer, room);
      if (!queue.length) return { listed: 0, failed: 0 };
      const ours = new Set(store.all('SELECT listing_id FROM products WHERE listing_id IS NOT NULL').map((p) => p.listing_id));
      elsewhere = (await ebay.activeListings()).filter((l) => !ours.has(l.id)).map((l) => l.title); // if this fails, nothing is listed blind
      if (policiesMissing(s)) { await setup(); s = store.settings(); }
      let listed = 0, failed = 0, stop = null;
      progress.list = { done: 0, total: queue.length };
      await pool(queue, 4, async (p) => {
        if (stop) return;
        try { await publish(p, s); listed++; } catch (e) {
          if (/selling limit|(reached|exceed\w*).{0,60}(limit|number of items|amount)/i.test(e.message)) stop = e.message; // eBay's selling limit: keep the rest for tomorrow
          else { failed++; store.run("UPDATE products SET status='error', note=? WHERE sku=?", e.message, p.sku); }
        }
        progress.list.done++;
      });
      if (stop) store.log('warn', 'list', `eBay selling limit reached; the rest stay queued. ${stop}`);
      store.log(failed ? 'warn' : 'info', 'list', `Listed ${listed} products${failed ? `, ${failed} need a fix` : ''}`);
      return { listed, failed };
    },

    /** Re-reads supplier cost and stock, then moves eBay price and quantity to match. */
    async sync(s) {
      if (s.feedUrl && suppliers.feed) { try { await suppliers.feed.pull(s.feedUrl); } catch (e) { store.log('error', 'sync', e.message); } }
      const changes = [];
      await pool(store.all("SELECT * FROM products WHERE status IN ('listed','ready')"), 4, async (p) => {
        let offline = false;
        try {
          const r = await suppliers[p.supplier].refresh(p);
          if (!(r.cost > 0) || !(r.stock >= 0)) throw new Error('Supplier returned no usable price or stock');
          store.run('UPDATE products SET cost=?, stock=?, sync_failures=0, synced_at=? WHERE sku=?', r.cost, r.stock, now(), p.sku);
          if (r.shipping !== undefined) store.run('UPDATE products SET shipping=?, shipping_method=COALESCE(?, shipping_method), shipping_checked=? WHERE sku=?', r.shipping, r.shippingMethod ?? null, now(), p.sku);
        } catch (e) {
          store.run('UPDATE products SET sync_failures = sync_failures + 1 WHERE sku=?', p.sku);
          offline = p.sync_failures + 1 >= 3;
          if (offline && p.listed_qty > 0) store.log('warn', 'sync', `"${p.title}": ${e.message}. Three misses, taking it out of stock`);
          if (!offline) return;
        }
        const f = store.get('SELECT * FROM products WHERE sku=?', p.sku);
        if (f.status !== 'listed') return;
        const price = targetPrice(landedOf(f, s), s);
        const qty = offline ? 0 : targetQty(f, s);
        if (price !== f.listed_price || qty !== f.listed_qty) changes.push({ sku: f.sku, offerId: f.offer_id, price, qty, title: f.title, was: f });
      });
      let updated = 0;
      const res = changes.length ? await ebay.update(changes) : new Map();
      for (const c of changes) {
        const err = res.get(c.sku);
        if (err) { store.log('error', 'sync', `"${c.title}": ${err}`); continue; }
        store.run('UPDATE products SET listed_price=?, listed_qty=? WHERE sku=?', c.price, c.qty, c.sku);
        updated++;
        const bits = [];
        if (c.price !== c.was.listed_price) bits.push(`$${c.was.listed_price.toFixed(2)} to $${c.price.toFixed(2)}`);
        if (c.qty !== c.was.listed_qty) bits.push(`quantity ${c.was.listed_qty} to ${c.qty}`);
        store.log('info', 'sync', `"${c.title}": ${bits.join(', ')}`);
      }
      return { updated };
    },

    async orders() {
      let added = 0;
      for (const o of await ebay.openOrders()) {
        if (!o.paid || o.cancel === 'done' || store.get('SELECT 1 FROM orders WHERE id=?', o.id)) continue;
        const mine = o.lines.filter((l) => !l.fulfilled && store.get('SELECT 1 FROM products WHERE sku=?', l.sku));
        if (!mine.length) continue; // something you sell outside this app
        store.tx(() => {
          store.run('INSERT INTO orders (id, legacy_id, paid_at, buyer, ship_to, created_at, ship_by) VALUES (?,?,?,?,?,?,?)', o.id, o.legacyId, o.paidAt ?? null, o.buyer, JSON.stringify(o.shipTo), o.createdAt, o.shipBy);
          for (const l of mine) {
            const { supplier } = store.get('SELECT supplier FROM products WHERE sku=?', l.sku);
            const { lastInsertRowid } = store.run('INSERT INTO purchases (order_id, supplier) VALUES (?,?)', o.id, supplier);
            store.run('INSERT INTO order_lines (line_id, order_id, purchase_id, sku, title, qty, revenue) VALUES (?,?,?,?,?,?,?)', l.lineId, o.id, lastInsertRowid, l.sku, l.title, l.qty, l.revenue);
            store.run('UPDATE products SET listed_qty = MAX(0, listed_qty - ?) WHERE sku=?', l.qty, l.sku); // eBay already took these off
          }
        });
        added++;
        store.log('info', 'orders', `New order ${o.id}: ${mine.map((l) => `${l.qty} × ${l.title}`).join(', ')}`);
        if (mine.length < o.lines.filter((l) => !l.fulfilled).length) store.log('warn', 'orders', `Order ${o.id} also has items this app does not manage. Ship those yourself.`);
      }
      return { added };
    },

    async buy(s) {
      let placed = 0, held = 0;
      for (const { id } of store.all("SELECT id FROM purchases WHERE status='pending' ORDER BY id")) {
        const r = await buyOne(id, s);
        if (r === 'placed') placed++; else if (r === 'review') held++;
      }
      return { placed, held };
    },

    async tracking(s) {
      let shipped = 0;
      for (const p of store.all("SELECT * FROM purchases WHERE status='placed'")) {
        try {
          let { tracking, carrier } = p;
          if (!tracking) {
            const t = await suppliers[p.supplier].track(p.supplier_order_id);
            if (t.cancelled) {
              store.run('UPDATE purchases SET supplier_order_id=NULL, cost=NULL, fees=NULL, placed_at=NULL WHERE id=?', p.id);
              hold(p.id, 'The supplier cancelled this order. Buy it again or refund the buyer.');
              if (s.autoCancelUnfillable) await cancelOrder(p.order_id, 'OUT_OF_STOCK_OR_CANNOT_FULFILL', 'Supplier cancelled');
              continue;
            }
            const note = t.unpaid ? p.note || 'Waiting for payment on the supplier site. Pay it there.' : '';
            if (note !== p.note) { store.run('UPDATE purchases SET note=? WHERE id=?', note, p.id); if (note) store.log('warn', 'tracking', `Order ${p.order_id}: ${note}`); }
            if (!t.tracking) continue;
            tracking = t.tracking; carrier = carrierCode(t.carrier);
            store.run('UPDATE purchases SET tracking=?, carrier=? WHERE id=?', tracking, carrier, p.id);
          }
          await ebay.addTracking(p.order_id, store.all('SELECT line_id, qty FROM order_lines WHERE purchase_id=?', p.id), carrier, tracking);
          store.run("UPDATE purchases SET status='shipped', shipped_at=?, note='' WHERE id=?", now(), p.id);
          shipped++;
          store.log('info', 'tracking', `Order ${p.order_id} shipped: ${carrier} ${tracking}`);
        } catch (e) { store.log('error', 'tracking', `Order ${p.order_id}: ${e.message}`); }
      }
      return { shipped };
    },

    async customers(s) {
      let handled = 0;
      // Cancellations first, so nothing is bought for an order the buyer no longer wants.
      for (const [kind, fetchAll, handle] of [['cancel', 'cancellations', handleCancel], ['return', 'returns', handleReturn], ['missing', 'missing', handleMissing], ['message', 'messages', handleMessage]]) {
        let items;
        try { items = await ebay[fetchAll](); } catch (e) { store.log('error', 'customers', `${fetchAll}: ${e.message}`); continue; }
        for (const item of items) {
          try { await handle(item, s); handled++; } catch (e) {
            // the case row stays in "review", so the owner sees it
            store.run("UPDATE cases SET outcome=? WHERE kind=? AND ref=? AND status='review'", `Could not finish: ${e.message}`, kind, item.ref);
            store.log('error', 'customers', `${kind} ${item.ref}: ${e.message}`);
          }
        }
      }
      return { handled };
    },
  };

  return {
    run, last, progress, setup, landedOf, duplicateOf,
    running: () => [...running.keys()],
    approve(skus) {
      const mark = (sku) => Number(store.run("UPDATE products SET status='ready', note='' WHERE sku=? AND status IN ('draft','error','ended')", sku).changes);
      return store.tx(() => skus.reduce((n, sku) => n + mark(String(sku)), 0));
    },
    async endListing(sku) {
      const p = store.get('SELECT * FROM products WHERE sku=?', sku);
      if (p?.status !== 'listed') throw new Error('Not listed');
      await ebay.end(p.offer_id);
      store.run("UPDATE products SET status='ended', listed_qty=0, note='Ended by you' WHERE sku=?", sku);
      store.log('info', 'list', `Ended "${p.title}"`);
    },
    /** Owner has looked at a held order and wants it bought; spending limits are waived for it. */
    async approveOrder(id) {
      if (!store.run("UPDATE purchases SET status='pending', approved=1, uncertain=0, supplier_order_id=NULL, placed_at=NULL, cost=NULL, fees=NULL WHERE id=? AND status='review'", id).changes) throw new Error('This order is not waiting for you');
      return run('buy');
    },
    /** Owner has checked with the supplier and wants the buyer refunded instead. */
    async cancelByOwner(id) {
      const p = store.get("SELECT * FROM purchases WHERE id=? AND status='review'", id);
      if (!p) throw new Error('This order is not waiting for you');
      store.run('UPDATE purchases SET uncertain=0, supplier_order_id=NULL, cost=NULL, fees=NULL, placed_at=NULL WHERE id=?', id);
      if (!(await cancelOrder(p.order_id, 'OUT_OF_STOCK_OR_CANNOT_FULFILL', 'Cancelled by you'))) throw new Error('Part of this order was already bought. Refund it on eBay instead.');
    },
    /** Owner bought it by hand. */
    markBought(id, { supplierOrderId = '', cost, tracking = '', carrier = '' }) {
      if (!store.get("SELECT 1 FROM purchases WHERE id=? AND status IN ('pending','review','placed')", id)) throw new Error('This order cannot be changed');
      if (!(cost >= 0)) throw new Error('Enter what you paid');
      if (!tracking) throw new Error('Enter the tracking number');
      const { revenue } = store.get('SELECT revenue FROM order_lines WHERE purchase_id=?', id);
      store.run("UPDATE purchases SET status='placed', uncertain=0, supplier_order_id=?, cost=?, fees=?, placed_at=COALESCE(placed_at, ?), tracking=?, carrier=?, note='' WHERE id=?",
        supplierOrderId || 'manual', round2(cost), fees(revenue, store.settings()), now(), tracking.replace(/[^a-z0-9]/gi, ''), carrierCode(carrier), id);
      return run('tracking');
    },
    async replyToCase(id, message) {
      const c = store.get("SELECT * FROM cases WHERE id=? AND kind='message' AND status='review'", id);
      if (!c) throw new Error('Nothing to reply to');
      await ebay.reply(c.ref, message);
      settle(id, `You replied to ${c.buyer}`);
    },
    async refundCase(id) {
      const c = store.get("SELECT * FROM cases WHERE id=? AND kind IN ('return','missing') AND status='review'", id);
      if (!c) throw new Error('This case cannot be refunded here');
      await refund(id, 0, c.order_id, () => (c.kind === 'return' ? ebay.refundReturn(c.ref) : ebay.refundMissing(c.ref)), 'Refunded by you', { force: true });
    },
    closeCase(id) {
      if (!store.run("UPDATE cases SET status='done', outcome='Handled by you', acted_at=? WHERE id=? AND status='review'", now(), id).changes) throw new Error('Already closed');
    },
    /** eBay requires personal data to go when a buyer closes their account. */
    forgetBuyer(username) {
      const n = store.run('UPDATE orders SET buyer=NULL, ship_to=NULL WHERE buyer=?', username).changes;
      store.run("UPDATE cases SET buyer=NULL, text='', outcome='Erased' WHERE buyer=?", username);
      store.run('DELETE FROM events WHERE instr(message, ?) > 0', username);
      store.log('info', 'privacy', `Account-closure notice handled (${n} orders cleared)`);
    },
    recover() {
      for (const p of store.all("SELECT id FROM purchases WHERE status='placing'")) hold(p.id, 'The app stopped while buying this. Check your supplier account before retrying.', true);
      for (const c of store.all("SELECT id FROM cases WHERE status='acting'")) ask(c.id, 'The app stopped while refunding this. Check the case on eBay before retrying.');
    },
    startSchedule() {
      const due = {};
      const tick = () => {
        const s = store.settings();
        if (!s.autopilot || !ebay.connected()) return;
        for (const [name, job] of Object.entries(JOBS)) {
          if ((job.flag && !s[job.flag]) || Date.now() < (due[name] ?? 0)) continue;
          if (name === 'source' && running.has('research')) continue; // it needs research's results; picked up next tick
          due[name] = Date.now() + job.every * 60000 * (ebay.demo ? 0.02 : 1); // demo runs 50x faster
          run(name).catch(() => {});
        }
      };
      tick();
      const timer = setInterval(tick, ebay.demo ? 2000 : 20000);
      return () => clearInterval(timer);
    },
  };
}
