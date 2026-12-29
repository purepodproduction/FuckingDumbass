import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { openStore, DEFAULTS } from '../src/db.js';
import { createEngine, carrierCode } from '../src/engine.js';
import { targetPrice, profit } from '../src/pricing.js';
import { makeTitle, makeDescription, blockedWord } from '../src/content.js';
import { parseCsv, createFeed } from '../src/suppliers/feed.js';
import { createAliExpress } from '../src/suppliers/aliexpress.js';
import { createAlibaba } from '../src/suppliers/alibaba.js';
import { sign } from '../src/suppliers/iop.js';
import { OutOfStock } from '../src/http.js';
import { intentOf } from '../src/customers.js';
import { ebayPolicies, policyPage, PAGE_NAMES } from '../src/policies.js';
import { shopBestSellers } from '../src/research.js';
import { createPhotos, distance } from '../src/photos.js';
import { sameProduct } from '../src/content.js';
import sharp from 'sharp';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import { createEbay } from '../src/ebay/live.js';
import { createApp } from '../src/server.js';
import { loadConfig } from '../src/config.js';

const reply = (data, status = 200) => new Response(data === null ? null : JSON.stringify(data), { status });

const DETAIL = { vid: 'V', description: '', category: '', images: ['https://x/y.jpg'], cost: 10, shipping: 4, shippingMethod: 'M', stock: 50, shipFrom: 'US', aspects: {} };
const uniq = (a, b) => `${String.fromCharCode(97 + a, 97 + b % 26, 97 + Math.floor(b / 26))}oo ${String.fromCharCode(107 + a, 98 + b % 26, 104 + Math.floor(b / 26))}ax lamp`;

function rig(over = {}) {
  const store = openStore(':memory:');
  const calls = { order: [], update: [], tracking: [], publish: [], cancel: [], reply: [], refund: [], accept: [], proof: [], reject: [], approve: [], setup: 0 };
  const item = { pid: 'A1', vid: 'V1', title: 'Desk Lamp', description: 'Nice', category: 'Home', images: ['https://x/y.jpg'], cost: 10, shipping: 4, shippingMethod: 'USPS', stock: 50, shipFrom: 'US', aspects: {} };
  const inbox = { messages: [], returns: [], missing: [], cancellations: [] };
  const supplier = {
    name: 'Fake', canOrder: true, ready: () => true,
    search: async (q, s, { page = 1 } = {}) => (page === 1 ? [{ pid: 'A1', title: 'Desk Lamp', cost: item.cost, image: '', sold: 9 }] : []),
    details: async (pid) => ({ ...item, pid }),
    refresh: async () => ({ cost: item.cost, stock: item.stock, shipping: item.shipping }),
    quote: async (l) => ({ total: item.cost * l.qty + item.shipping, method: 'USPS' }),
    order: async (...a) => { calls.order.push(a); return { id: 'S1' }; },
    track: async () => ({ tracking: '9400', carrier: 'USPS Ground', cancelled: false }),
    ...over.supplier,
  };
  const orders = [];
  const ebay = {
    connected: () => true, bestSellers: async () => [{ title: 'Desk Lamp', price: 40, sold: 500, url: '' }],
    setup: async () => { calls.setup++; return { policyShipUS: '1', policyShipCN: '2', policyPayment: '3', policyReturn: '4' }; },
    publish: async (...a) => { calls.publish.push(a); return { offerId: 'O1', listingId: 'L1' }; },
    update: async (rows) => { calls.update.push(rows); return new Map(rows.map((r) => [r.sku, null])); },
    end: async () => {}, activeListings: async () => [], openOrders: async () => orders, order: async (id) => orders.find((o) => o.id === id),
    addTracking: async (...a) => { calls.tracking.push(a); },
    messages: async () => inbox.messages, returns: async () => inbox.returns, missing: async () => inbox.missing, cancellations: async () => inbox.cancellations,
    reply: async (...a) => { calls.reply.push(a); }, refundReturn: async (id) => { calls.refund.push(id); return 26.99; }, refundMissing: async (id) => { calls.refund.push(id); },
    acceptReturn: async (id) => { calls.accept.push(id); }, sendProof: async (id) => { calls.proof.push(id); },
    cancelOrder: async (...a) => { calls.cancel.push(a); }, approveCancel: async (id) => { calls.approve.push(id); }, rejectCancel: async (id) => { calls.reject.push(id); },
    ...over.ebay,
  };
  const engine = createEngine({ store, ebay, suppliers: { fake: supplier } });
  store.saveSettings({ niches: 'lamp', requireApproval: false, autoRefundMax: 30 });
  const sell = (id = '1', o = {}) => orders.push({
    id, legacyId: `L${id}`, buyer: 'bob', createdAt: new Date().toISOString(), shipBy: null, paid: true, cancel: null,
    shipTo: { name: 'B', line1: '1 St', line2: '', city: 'X', state: 'TX', zip: '1', country: 'US', phone: '' },
    lines: [{ lineId: `l${id}`, sku: 'fake-A1', title: 'Desk Lamp', qty: 1, fulfilled: false, revenue: 26.99 }], ...o,
  });
  const stock = async () => { await engine.run('research'); await engine.run('source'); await engine.run('list'); };
  const sold = async () => { await stock(); sell(); await engine.run('orders'); };
  const shipped = async () => { await sold(); await engine.run('buy'); await engine.run('tracking'); };
  const purchase = () => store.get('SELECT * FROM purchases');
  const cases = () => store.all('SELECT * FROM cases ORDER BY rowid');
  return { store, engine, calls, item, orders, sell, stock, sold, shipped, purchase, inbox, cases };
}

test('price always meets margin and minimum profit after fees', () => {
  for (let c = 0.5; c < 300; c += 0.37) {
    const p = targetPrice(c, DEFAULTS);
    const net = profit(p, c, DEFAULTS);
    assert.ok(net >= DEFAULTS.minProfit - 0.011, `cost ${c}`);
    assert.ok(net >= p * DEFAULTS.marginPct / 100 - 0.011, `cost ${c}`);
    assert.match(p.toFixed(2), /\.99$/);
  }
});

test('listing text is safe for eBay', () => {
  assert.ok(makeTitle('word '.repeat(3) + 'Extremely Long Product Name With Many Descriptive Words That Go Past The Permitted Limit Today').length <= 80);
  const d = makeDescription('T', '<script>x()</script><p>Good</p><p>visit https://evil.com</p><p>mail me@x.com</p><img src=x onerror=1>', DEFAULTS);
  assert.doesNotMatch(d, /script|evil|me@x|onerror/);
  assert.match(d, /Good/);
  assert.equal(blockedWord('NIKE style shoes', 'nike'), 'nike');
  assert.equal(blockedWord('Pineapple slicer', 'apple'), null);
});

test('full loop: research, source, list, sell, buy, track', async () => {
  const r = rig();
  await r.stock();
  assert.equal(r.store.get('SELECT status FROM products').status, 'listed');
  r.sell();
  await r.engine.run('orders'); await r.engine.run('orders');
  await r.engine.run('buy'); await r.engine.run('buy');
  assert.equal(r.calls.order.length, 1, 'bought exactly once');
  assert.equal(r.calls.setup, 1, 'policies made themselves');
  await r.engine.run('tracking'); await r.engine.run('tracking');
  assert.equal(r.calls.tracking.length, 1);
  assert.deepEqual(r.calls.tracking[0].slice(2), ['USPS', '9400']);
  assert.equal(r.purchase().status, 'shipped');
});

test('reprices when cost rises and zeroes stock when supplier runs out', async () => {
  const r = rig();
  await r.stock();
  const before = r.store.get('SELECT listed_price p FROM products').p;
  r.item.cost = 20; await r.engine.run('sync');
  assert.ok(r.calls.update[0][0].price > before);
  r.item.stock = 0; await r.engine.run('sync');
  assert.equal(r.calls.update[1][0].qty, 0);
  await r.engine.run('sync');
  assert.equal(r.calls.update.length, 2, 'no change, no call');
});

test('unreachable supplier takes the listing out of stock after three misses', async () => {
  const r = rig();
  await r.stock();
  r.item.cost = NaN;
  await r.engine.run('sync'); await r.engine.run('sync');
  assert.equal(r.calls.update.length, 0);
  await r.engine.run('sync');
  assert.equal(r.calls.update[0][0].qty, 0);
});

test('an uncertain purchase is held, never repeated', async () => {
  let n = 0;
  const r = rig({ supplier: { order: async () => { n++; throw new Error('timeout'); } } });
  await r.stock(); r.sell(); await r.engine.run('orders');
  await r.engine.run('buy'); await r.engine.run('buy');
  assert.equal(n, 1);
  assert.equal(r.purchase().status, 'review');
  await r.engine.approveOrder(r.purchase().id);
  assert.equal(n, 2, 'only the owner can retry');
});

test('a crash while buying goes to review', async () => {
  const r = rig();
  await r.stock(); r.sell(); await r.engine.run('orders');
  r.store.run("UPDATE purchases SET status='placing'");
  r.engine.recover(); await r.engine.run('buy');
  assert.equal(r.purchase().status, 'review');
  assert.equal(r.calls.order.length, 0);
});

test('guard rails hold losing, oversized, over-budget and foreign orders', async () => {
  for (const [setup, why] of [
    [(r) => { r.item.cost = 25; }, /Profit would be/],
    [(r) => r.store.saveSettings({ maxOrderCost: 5 }), /per-order limit/],
    [(r) => r.store.saveSettings({ maxDailySpend: 5 }), /daily limit/],
    [(r) => { r.orders[0].shipTo.country = 'DE'; }, /not on your list/],
  ]) {
    const r = rig();
    await r.stock(); r.sell(); await r.engine.run('orders');
    setup(r); await r.engine.run('buy');
    assert.equal(r.calls.order.length, 0);
    assert.match(r.purchase().note, why);
  }
});

test('cancelled and unpaid orders are never bought; foreign SKUs are ignored', async () => {
  const r = rig();
  await r.stock();
  r.sell('1'); r.sell('2', { paid: false });
  r.sell('3', { lines: [{ lineId: 'z', sku: 'mine', title: 'Other', qty: 1, revenue: 5 }] });
  await r.engine.run('orders');
  assert.equal(r.store.get('SELECT COUNT(*) n FROM orders').n, 1);
  r.orders[0].cancel = 'done';
  await r.engine.run('buy');
  assert.equal(r.calls.order.length, 0);
  assert.equal(r.purchase().status, 'cancelled');
});

test('blocked brands never get in', async () => {
  const r = rig({ supplier: { search: async () => [{ pid: 'A1', title: 'Nike desk lamp', cost: 10, image: '' }] } });
  await r.engine.run('research');
  assert.equal((await r.engine.run('source')).added, 0);
});

test('bulk pull stops at the number asked for and one approval lists them all', async () => {
  const r = rig({ supplier: { search: async (q, s, { page }) => (page > 5 ? [] : Array.from({ length: 50 }, (_, i) => ({ pid: `P${page}-${i}`, title: uniq(page, i), cost: 10, sold: i }))), details: async (pid) => ({ ...DETAIL, pid, title: uniq(...pid.slice(1).split('-').map(Number)) }) } });
  r.store.saveSettings({ requireApproval: true });
  const out = await r.engine.run('pull', { phrase: 'lamp', count: 120 });
  assert.equal(out.added, 120);
  const skus = r.store.all("SELECT sku FROM products WHERE status='draft'").map((p) => p.sku);
  assert.equal(skus.length, 120);
  await r.engine.run('list');
  assert.equal(r.calls.publish.length, 0, 'nothing is listed before approval');
  assert.equal(r.engine.approve(skus), 120);
  assert.deepEqual(await r.engine.run('list'), { listed: 120, failed: 0 });
});

test('reaching the eBay selling limit keeps the rest queued', async () => {
  const r = rig({ ebay: { publish: async () => { throw new Error('You have exceeded your selling limit'); } } });
  await r.stock();
  assert.equal(r.store.get('SELECT status FROM products').status, 'ready');
});

test('products dearer than the market are skipped', async () => {
  const r = rig({ ebay: { bestSellers: async () => [{ title: 'Desk Lamp', price: 12, sold: 5, url: '' }] } });
  await r.engine.run('research');
  assert.equal((await r.engine.run('source')).added, 0);
});

test('out of stock after the sale cancels and refunds, once', async () => {
  const r = rig({ supplier: { quote: async () => { throw new OutOfStock('gone'); } } });
  await r.stock(); r.sell('1', { paidAt: '2026-01-02T00:00:00.000Z' }); await r.engine.run('orders'); await r.engine.run('buy'); await r.engine.run('buy');
  assert.deepEqual(r.calls.cancel, [['L1', 'OUT_OF_STOCK_OR_CANNOT_FULFILL', '2026-01-02T00:00:00.000Z']]);
  assert.equal(r.purchase().status, 'cancelled');
});

const msg = (text, n = 1) => ({ ref: 'c1', messageId: `m${n}`, buyer: 'bob', text, at: new Date().toISOString(), listingId: null });
test('messages: tracking answered once, a second one goes to the owner', async () => {
  const r = rig(); await r.shipped();
  r.inbox.messages = [msg('Where is my order?')];
  await r.engine.run('customers'); await r.engine.run('customers');
  assert.equal(r.calls.reply.length, 1);
  assert.match(r.calls.reply[0][1], /USPS, tracking number 9400/);
  r.inbox.messages = [msg('Where is it??', 2)];
  await r.engine.run('customers');
  assert.equal(r.calls.reply.length, 1);
  assert.equal(r.cases()[1].status, 'review');
});

test('messages: cancel works before buying and is refused after', async () => {
  const a = rig(); await a.sold();
  a.inbox.messages = [msg('please cancel')];
  await a.engine.run('customers'); await a.engine.run('buy');
  assert.equal(a.calls.cancel.length, 1); assert.equal(a.calls.order.length, 0);
  const b = rig(); await b.sold(); await b.engine.run('buy');
  b.inbox.messages = [msg('please cancel')];
  await b.engine.run('customers');
  assert.equal(b.calls.cancel.length, 0); assert.equal(b.cases()[0].status, 'review');
});

test('messages: intents', () => {
  for (const [text, want] of [['Hi where is my package', 'tracking'], ['It arrived broken', 'problem'], ['cancel this', 'cancel'], ['I need to change my shipping address', 'address'],
    ['Thank you so much!', 'thanks'], ['Is it dishwasher safe?', 'other'], ['It burned my hand, I will call my lawyer', 'legal']]) assert.equal(intentOf(text), want, text);
});

const ret = (reason, over = {}) => ({ ref: '7', orderId: '1', buyer: 'bob', state: 'RETURN_REQUESTED', reason, text: '', at: null, amount: 26.99, ...over });
test('returns: faults refunded once within limits, change of mind accepted, big ones held', async () => {
  const a = rig(); await a.shipped(); a.inbox.returns = [ret('ARRIVED_DAMAGED')];
  await a.engine.run('customers'); await a.engine.run('customers');
  assert.deepEqual(a.calls.refund, ['7']);
  assert.equal(a.store.get('SELECT refunded r FROM orders').r, 26.99);
  const b = rig(); await b.shipped(); b.inbox.returns = [ret('NO_LONGER_NEED_ITEM')];
  await b.engine.run('customers');
  assert.deepEqual(b.calls.accept, ['7']); assert.equal(b.calls.refund.length, 0);
  b.inbox.returns = [ret('NO_LONGER_NEED_ITEM', { state: 'ITEM_DELIVERED' })];
  await b.engine.run('customers');
  assert.deepEqual(b.calls.refund, ['7']);
  for (const patch of [{ autoRefundMax: 5 }, { maxDailyRefunds: 5 }]) {
    const c = rig(); await c.shipped(); c.store.saveSettings(patch); c.inbox.returns = [ret('ARRIVED_DAMAGED')];
    await c.engine.run('customers');
    assert.equal(c.calls.refund.length, 0); assert.equal(c.cases()[0].status, 'review');
    await c.engine.refundCase(c.cases()[0].id);
    assert.equal(c.calls.refund.length, 1, 'owner can still refund');
  }
});

test('a refund that fails half way is never sent again on its own', async () => {
  let n = 0;
  const r = rig({ ebay: { refundReturn: async () => { n++; throw new Error('timeout'); } } });
  await r.shipped(); r.inbox.returns = [ret('DEFECTIVE_ITEM')];
  await r.engine.run('customers'); await r.engine.run('customers');
  assert.equal(n, 1); assert.equal(r.cases()[0].status, 'review');
});

test('missing parcels: tracking first, refund once lost', async () => {
  const r = rig(); await r.shipped();
  r.inbox.missing = [{ ref: '9', listingId: 'L1', buyer: 'bob', at: null, amount: 26.99, text: '' }];
  await r.engine.run('customers');
  assert.deepEqual(r.calls.proof, ['9']); assert.equal(r.calls.refund.length, 0);
  r.store.run('UPDATE purchases SET shipped_at=?', new Date(Date.now() - 50 * 864e5).toISOString());
  await r.engine.run('customers'); await r.engine.run('customers');
  assert.deepEqual(r.calls.refund, ['9']);
});

test('formal cancellations: approved before buying, declined with tracking after', async () => {
  const a = rig(); await a.sold(); a.inbox.cancellations = [{ ref: '5', legacyId: 'L1', text: '' }];
  await a.engine.run('customers');
  assert.deepEqual(a.calls.approve, ['5']); assert.equal(a.calls.cancel.length, 0);
  const b = rig(); await b.shipped(); b.inbox.cancellations = [{ ref: '5', legacyId: 'L1', text: '' }];
  await b.engine.run('customers');
  assert.deepEqual(b.calls.reject, ['5']);
});

test('policies: honest origin, and every page renders', () => {
  const p = ebayPolicies(DEFAULTS, 'EBAY_US');
  assert.equal(p.policyShipCN.body.shippingOptions[0].shippingServices[0].shippingServiceCode, 'EconomyShippingFromOutsideUS');
  assert.equal(p.policyReturn.body.returnPeriod.value, 30);
  for (const k of Object.keys(PAGE_NAMES)) assert.match(policyPage(k, { ...DEFAULTS, storeName: '<b>' }), /&lt;b&gt;/);
});

test('reference stores: reads best sellers and strips the shop brand', async () => {
  const rows = await shopBestSellers('shop.example', async (u) => reply(u.includes('best-sellers') ? { products: [{ title: 'Acme Bamboo Tray', vendor: 'Acme', handle: 'tray', variants: [{ price: '19.00' }] }] } : {}, 200));
  assert.equal(rows[0].title, 'Bamboo Tray'); assert.equal(rows[0].price, 19);
  await assert.rejects(shopBestSellers('127.0.0.1'), /not a store address/);
  await assert.rejects(shopBestSellers('a.com/x'), /not a store address/);
});

test('buyer data is erased on request', async () => {
  const r = rig();
  await r.stock(); r.sell(); await r.engine.run('orders');
  r.engine.forgetBuyer('bob');
  const o = r.store.get('SELECT * FROM orders');
  assert.equal(o.buyer, null); assert.equal(o.ship_to, null);
});

test('csv feed parses quotes, rejects bad rows, and drops missing items', async () => {
  assert.deepEqual(parseCsv('\uFEFFa,b\r\n"x, ""y""\nz",2\r\n'), [{ a: 'x, "y"\nz', b: '2' }]);
  const store = openStore(':memory:'); const feed = createFeed({ store });
  feed.load('sku,title,cost,stock\nA,Lamp,5,9');
  assert.throws(() => feed.load('sku,title,cost,stock\nA,Lamp,free,9'), /Row 2: "cost"/);
  assert.equal((await feed.refresh({ supplier_vid: 'A' })).stock, 9);
  assert.equal((await feed.refresh({ supplier_vid: 'GONE', cost: 3 })).stock, 0);
});

test('AliExpress: signs, keeps buyer data out of the URL, prefers US stock, orders and tracks', async () => {
  // Same algorithm as the published ae_sdk client: sorted key+value pairs, HMAC-SHA256, upper-case hex
  assert.equal(sign('s', { b: '2', a: '1' }), crypto.createHmac('sha256', 's').update('a1b2').digest('hex').toUpperCase());
  assert.equal(sign('s', { a: '1' }, '/auth/x'), crypto.createHmac('sha256', 's').update('/auth/xa1').digest('hex').toUpperCase());
  const store = openStore(':memory:'); store.secret('aliexpressToken', { access: 'T', refresh: 'R', until: Date.now() + 9e8 });
  const from = (v) => ({ ae_sku_property_d_t_o: [{ sku_property_name: 'Ships From', sku_property_value: v }, { sku_property_name: 'Color', sku_property_value: 'Black' }] });
  const sent = [];
  const fetchFn = async (url, o) => {
    const u = new URL(url), m = u.searchParams.get('method'), b = Object.fromEntries(new URLSearchParams(o.body)); sent.push({ url, m, b });
    if (m === 'aliexpress.ds.product.get') return reply({ aliexpress_ds_product_get_response: { result: {
      ae_item_base_info_dto: { subject: 'Lamp', detail: '<p>Hi</p>' }, ae_multimedia_info_dto: { image_urls: 'https://a/1.jpg;https://a/2.jpg' },
      ae_item_properties: { ae_item_property: [{ attr_name: 'Brand Name', attr_value: 'NoEnName_Null' }, { attr_name: 'Material', attr_value: 'Steel' }] },
      ae_item_sku_info_dtos: { ae_item_sku_info_d_t_o: [
        { sku_id: '1', sku_attr: '14:1#Black;x', offer_sale_price: '5.00', sku_available_stock: 900, ae_sku_property_dtos: from('CHINA') },
        { sku_id: '2', sku_attr: '14:1#Black;y', offer_sale_price: '6.50', sku_available_stock: 40, ae_sku_property_dtos: from('United States') }] } } } });
    if (m === 'aliexpress.ds.freight.query') return reply({ aliexpress_ds_freight_query_response: { result: { success: true, delivery_options: { delivery_option_d_t_o: [{ code: 'SLOW', shipping_fee_cent: '0.50', tracking: false }, { code: 'STD', shipping_fee_cent: '1.99', tracking: true }] } } } });
    if (m === 'aliexpress.ds.order.create') return reply({ aliexpress_ds_order_create_response: { result: { is_success: true, order_list: { number: [812345] } } } });
    if (m === 'aliexpress.trade.ds.order.get') return reply({ aliexpress_trade_ds_order_get_response: { result: { order_status: 'WAIT_BUYER_ACCEPT_GOODS', logistics_info_list: { ae_order_logistics_info: [{ logistics_no: 'LP1', logistics_service: 'AliExpress Std' }] } } } });
    return reply({ error_response: { code: 'x', msg: 'nope' } });
  };
  const ae = createAliExpress({ cfg: { aliexpress: { appKey: 'k', appSecret: 's' }, publicUrl: '' }, store, fetchFn, gap: 0 });
  const d = await ae.details('99', DEFAULTS);
  assert.equal(d.shipFrom, 'US'); assert.equal(d.cost, 6.5); assert.equal(d.shipping, 1.99); assert.equal(d.shippingMethod, 'STD');
  assert.deepEqual(d.aspects, { Material: 'Steel', Color: 'Black' });
  const line = { pid: '99', vid: d.vid, qty: 2, title: 'Lamp' };
  const to = { name: 'Jo Secret', line1: '1 St', line2: '', city: 'c', state: 's', zip: 'z', country: 'US', phone: '+1 555 123 4567' };
  assert.deepEqual(await ae.quote(line, to), { total: 14.99, method: 'STD' });
  await assert.rejects(ae.quote({ ...line, qty: 500 }, to), OutOfStock);
  assert.deepEqual(await ae.order('r', line, to, { method: 'STD' }), { id: '812345' });
  const o = sent.find((x) => x.m === 'aliexpress.ds.order.create');
  assert.doesNotMatch(decodeURIComponent(o.url), /Secret/);
  const body = JSON.parse(o.b.param_place_order_request4_open_api_d_t_o);
  assert.equal(body.product_items[0].sku_attr, '14:1#Black;y'); assert.equal(body.logistics_address.mobile_no, '5551234567');
  assert.equal((await ae.track('812345')).tracking, 'LP1');
  await assert.rejects(ae.search('x', DEFAULTS), /nope/);
});

const liveCfg = { ebay: { sandbox: false, clientId: 'c', clientSecret: 's', ruName: 'r' } };
test('eBay: publish reuses an existing offer and names missing item specifics', async () => {
  const store = openStore(':memory:'); store.secret('ebayRefreshToken', 'R');
  let required = 'Brand'; const hits = [];
  const fetchFn = async (url, o) => {
    const path = new URL(url).pathname; hits.push(`${o.method} ${path}`);
    if (path.endsWith('/token')) return reply({ access_token: 'A', expires_in: 7200 });
    if (path.includes('default_category')) return reply({ categoryTreeId: '0' });
    if (path.includes('suggestions')) return reply({ categorySuggestions: [{ category: { categoryId: '9' } }] });
    if (path.includes('aspects')) return reply({ aspects: [{ localizedAspectName: required, aspectConstraint: { aspectRequired: true, aspectMode: 'SELECTION_ONLY' }, aspectValues: [{ localizedValue: 'Red' }] }] });
    if (path.endsWith('/offer')) return reply({ offers: [{ offerId: 'OLD', status: 'UNPUBLISHED' }] });
    if (path.endsWith('/publish')) return reply({ listingId: '555' });
    return o.method === 'GET' ? reply({}) : reply(null, 204);
  };
  const ebay = createEbay({ cfg: liveCfg, store, fetchFn });
  const s = { ...DEFAULTS, policyShipUS: '1', policyPayment: '2', policyReturn: '3', locationPostalCode: '1' };
  const p = { sku: 'a', ship_from: 'US', title: 'T', description: 'D', images: ['https://x/1.jpg'], aspects: {} };
  assert.deepEqual(await ebay.publish(p, 9.99, 1, s), { offerId: 'OLD', listingId: '555' });
  assert.ok(!hits.includes('POST /sell/inventory/v1/offer'));
  required = 'Color';
  const other = createEbay({ cfg: liveCfg, store, fetchFn });
  await assert.rejects(other.publish(p, 9.99, 1, s), /item specifics: Color/);
  assert.ok(await other.publish({ ...p, title: 'Red lamp' }, 9.99, 1, s), 'filled in from the title');
});

test('eBay: deletion notices need a valid signature', async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const key = publicKey.export({ type: 'spki', format: 'pem' }).replace(/\n/g, '');
  const ebay = createEbay({ cfg: liveCfg, store: openStore(':memory:'), fetchFn: async (u) => reply(u.includes('token') ? { access_token: 'A', expires_in: 7200 } : { key }) });
  const body = '{"a":1}';
  const header = Buffer.from(JSON.stringify({ kid: 'k1', signature: crypto.sign('sha1', Buffer.from(body), privateKey).toString('base64') })).toString('base64');
  assert.equal(await ebay.verifyNotice(body, header), true);
  assert.equal(await ebay.verifyNotice('{"a":2}', header), false);
  assert.equal(await ebay.verifyNotice(body, 'junk'), false);
});

test('server: password, forged requests, traversal, eBay challenge', async (t) => {
  assert.throws(() => loadConfig({ MODE: 'live' }), /ADMIN_PASSWORD/);
  assert.throws(() => loadConfig({ HOST: '0.0.0.0' }), /ADMIN_PASSWORD/);
  const cfg = loadConfig({ MODE: 'demo', ADMIN_PASSWORD: 'correct-horse-battery', PUBLIC_URL: 'https://s.example/', EBAY_VERIFICATION_TOKEN: 'v'.repeat(32) });
  const { server } = createApp(cfg, openStore(':memory:'));
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (p, b, h = {}) => fetch(base + p, { method: 'POST', body: JSON.stringify(b), headers: { 'Content-Type': 'application/json', ...h } });
  assert.equal((await fetch(`${base}/api/overview`)).status, 401);
  assert.equal((await post('/api/login', { password: 'no' })).status, 401);
  const cookie = (await post('/api/login', { password: 'correct-horse-battery' })).headers.get('set-cookie').split(';')[0];
  assert.equal((await fetch(`${base}/api/overview`, { headers: { cookie } })).status, 200);
  assert.equal((await fetch(`${base}/api/settings`, { method: 'POST', body: '{}', headers: { cookie, 'Content-Type': 'text/plain' } })).status, 415);
  assert.equal((await post('/api/settings', { marginPct: 'x' }, { cookie })).status, 422);
  assert.equal((await fetch(`${base}/..%2f.env.example`)).status, 404);
  assert.equal((await post('/ebay/account-deletion', {})).status, 412);
  const ch = await (await fetch(`${base}/ebay/account-deletion?challenge_code=abc`)).json();
  assert.equal(ch.challengeResponse, crypto.createHash('sha256').update('abc' + 'v'.repeat(32) + 'https://s.example/ebay/account-deletion').digest('hex'));
});

test('carrier names map to eBay codes', () => {
  assert.equal(carrierCode('USPS+'), 'USPS'); assert.equal(carrierCode('CJPacket Ordinary'), 'CJPacket Ordinary'); assert.equal(carrierCode(''), 'Other');
});

test('a product the database refuses is reported as skipped, never as added', async () => {
  const r = rig(); r.item.stock = NaN;
  const out = await r.engine.run('pull', { phrase: 'lamp', count: 5 });
  assert.equal(out.added, 0); assert.equal(out.skipped, 1);
});

test('on first start, supplier matching waits for research', async (t) => {
  let finish; const r = rig({ ebay: { bestSellers: () => new Promise((ok) => { finish = () => ok([{ title: 'Desk Lamp', price: 40, sold: 5, url: '' }]); }) } });
  const stop = r.engine.startSchedule(); t.after(stop);
  assert.ok(r.engine.running().includes('research')); assert.ok(!r.engine.running().includes('source'));
  finish();
});

test('the demo simulators run the whole loop', async () => {
  const st = openStore(':memory:');
  const { engine } = createApp({ mode: 'demo', adminPassword: '', publicUrl: '', dataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'store-')), ebay: {} }, st);
  await engine.run('research'); await engine.run('source');
  const n = st.get("SELECT COUNT(*) n FROM products WHERE status='draft'").n;
  assert.ok(n > 5, `matched ${n}`);
  engine.approve(st.all('SELECT sku FROM products').map((p) => p.sku));
  await engine.run('list');
  for (let i = 0; i < 25; i++) for (const j of ['orders', 'customers', 'buy', 'tracking']) await engine.run(j);
  assert.ok(st.get("SELECT COUNT(*) n FROM purchases WHERE status='shipped'").n > 3);
  assert.equal(st.get("SELECT COUNT(*) n FROM events WHERE level='error'").n, 0);
});

test('duplicates: reworded, recoloured or same-photo products never get in or go live', async () => {
  assert.ok(sameProduct('Bamboo Desk Organizer with Drawers, Black', 'NEW 2 Pcs Desk Organizer Bamboo Drawers White'));
  assert.ok(!sameProduct('Bamboo Desk Organizer with Drawers', 'Mesh Desk Organizer Pen Holder'));
  const titles = { A: 'Bamboo Desk Organizer Drawers Black', B: 'White Desk Organizer Bamboo Drawers', C: 'Pet Hair Remover Roller' };
  const r = rig({ supplier: { search: async (q, s, { page }) => (page > 1 ? [] : Object.entries(titles).map(([pid, title], i) => ({ pid, title, cost: 10, sold: 9 - i }))), details: async (pid) => ({ ...DETAIL, pid, title: titles[pid] }) } });
  assert.equal((await r.engine.run('pull', { phrase: 'x', count: 9 })).added, 2);
  // a title that became a twin later is still caught when listing
  r.store.run("UPDATE products SET title='Bamboo Desk Organizer Drawers Grey' WHERE sku='fake-C'");
  assert.deepEqual(await r.engine.run('list'), { listed: 1, failed: 1 });
  assert.match(r.store.get("SELECT note FROM products WHERE status='error'").note, /Duplicate of/);
});

test('duplicates: listings made by hand on eBay count, and an unreadable account lists nothing', async () => {
  const a = rig({ ebay: { activeListings: async () => [{ id: '77', title: 'Desk lamp (blue)' }] } });
  await a.stock(); assert.equal(a.calls.publish.length, 0);
  const b = rig({ ebay: { activeListings: async () => { throw new Error('down'); } } });
  await assert.rejects(b.stock(), /down/); assert.equal(b.calls.publish.length, 0);
});

test('stock follows the supplier, and a sell-out at purchase time shows on eBay at once', async () => {
  const r = rig(); r.store.saveSettings({ maxShownQty: 0 });
  await r.stock(); assert.equal(r.calls.publish[0][2], 50);
  r.item.stock = 7; await r.engine.run('sync'); assert.equal(r.calls.update.at(-1)[0].qty, 7);
  r.item.stock = 0; await r.engine.run('sync'); assert.equal(r.calls.update.at(-1)[0].qty, 0);
  r.item.stock = 30; await r.engine.run('sync'); assert.equal(r.calls.update.at(-1)[0].qty, 30, 'comes back when restocked');
  const q = rig({ supplier: { quote: async () => { throw new OutOfStock('gone'); } } });
  await q.sold(); await q.engine.run('buy');
  assert.equal(q.calls.update.at(-1)[0].qty, 0);
});

test('photos: plain ones become square on pure white, cluttered or tiny ones are refused', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ph-')); t.after(() => fs.rmSync(dir, { recursive: true }));
  const make = (bg, w = 900, h = 700) => sharp({ create: { width: w, height: h, channels: 3, background: bg } }).composite([{ input: { create: { width: Math.round(w / 3), height: Math.round(h / 4), channels: 3, background: '#7a3020' } }, left: 40, top: 60 }]).jpeg({ quality: 95 }).toBuffer();
  const files = { 'https://p/clean.jpg': await make('#f2f2f2'), 'https://p/busy.jpg': await make('#3366cc'), 'https://p/tiny.jpg': await make('#ffffff', 300, 300) };
  const ph = createPhotos({ dir, fetchFn: async (u) => new Response(files[u]) });
  const out = await ph.prepare('sku', ['https://p/busy.jpg', 'https://p/clean.jpg', 'https://p/tiny.jpg', 'https://p/clean.jpg']);
  assert.equal(out.files.length, 1);
  const img = sharp(path.join(dir, out.files[0])), meta = await img.metadata();
  assert.deepEqual([meta.width, meta.height], [1600, 1600]);
  const { data } = await img.raw().toBuffer({ resolveWithObject: true });
  assert.deepEqual([...data.subarray(0, 3)], [255, 255, 255]);
  const mid = (800 * 1600 + 800) * 3; assert.ok(data[mid] > 90 && data[mid + 1] < 80, 'product keeps its colour and is centred');
  await assert.rejects(ph.prepare('sku', ['https://p/busy.jpg', 'https://p/tiny.jpg']), /no clean product photo/);
  assert.equal(distance('ff00000000000000', 'fe00000000000000'), 1);
});

test('eBay: reads listings made outside the app', async () => {
  const store = openStore(':memory:'); store.secret('ebayRefreshToken', 'R');
  const ebay = createEbay({ cfg: liveCfg, store, fetchFn: async (u) => (u.includes('token') ? reply({ access_token: 'A', expires_in: 7200 }) : new Response('<R><Ack>Success</Ack><ActiveList><ItemArray><Item><ItemID>12</ItemID><Title>Cup &amp; Lid</Title></Item></ItemArray><PaginationResult><TotalNumberOfPages>1</TotalNumberOfPages></PaginationResult></ActiveList></R>')) });
  assert.deepEqual(await ebay.activeListings(), [{ id: '12', title: 'Cup & Lid' }]);
});

test('supplier signing matches the worked example in the official guide', () => {
  assert.equal(sign('helloworld', { app_key: '12345678', code: '3_500102_JxZ05Ux3cnnSSUm6dCxYg6Q26', sign_method: 'sha256', simplify: 'true', timestamp: '1517820392000' }, '/auth/token/create'),
    '0B409A354C6FB222EE2C8095002ACDB2D30566151D1A2361AEE7D2627B9BCBEA');
});

function alibabaRig(over = {}) {
  const store = openStore(':memory:'); store.secret('alibabaToken', { access: 'T', refresh: 'R', until: Date.now() + 9e8 });
  const sent = [];
  const sku = (id, price, own) => ({ sku_id: id, status: 'NORMAL', image: `https://x/${id}.jpg_100x100.jpg`, ladder_price: [{ min_quantity: '1', max_quantity: '9', price, currency: 'USD' }, { min_quantity: '10', max_quantity: '-1', price: '1.00', currency: 'USD' }], cost_price_currency: 'USD', cost_discount_price: own, sku_attr_list: [{ attr_name_desc: 'Color', attr_value_desc: `C${id}` }] });
  const data = {
    '/eco/buyer/product/search': { result: { code: '200', data: { products: [{ product_id: '16', price: '5', title: 'Mug', image: { main_image: 'https://x/m.jpg' } }] } } },
    '/eco/buyer/product/description': { result: { result_code: '200', result_data: { status: 'PRODUCT_ONLINE', title: 'Mug', min_order_quantity: '1', eCompanyId: 'E1', images: ['https://x/a.jpg'], main_image: 'https://x/m.jpg', is_country_risk: 'false', is_inquiry: 'false', skus: [sku('11', '3.00', '4.50'), sku('12', '3.00', '3.00')], ...over.product } } },
    '/eco/buyer/product/inventory': { result: { result_code: '200', result_data: [{ shipping_from: 'CN', inventory_list: [{ sku_id: '12', inventory_count: '900' }] }, { shipping_from: 'US', inventory_list: [{ sku_id: '11', inventory_count: '40' }] }] } },
    '/shipping/freight/calculate': { value: [{ vendor_code: 'LABEL', fee: { amount: '0', currency: 'USD' }, solution_biz_type: 'distributionWaybill' }, { vendor_code: 'EST', fee: { amount: '2.50', currency: 'USD' }, delivery_time: '3-9', solution_biz_type: 'common' }] },
    '/order/freight/calculate': { value: [{ vendor_code: 'EXACT', fee: { amount: '3.00', currency: 'USD' }, delivery_time: '3-9' }] },
    '/buynow/order/create': { value: { trade_id: '234193410001028893' } },
    '/alibaba/order/get': { value: { trade_status: 'delivering', total_amount: { amount: '7.50', currency: 'USD' } } },
    '/alibaba/dropshipping/order/pay': { value: { status: 'PAY_SUCCESS' } },
    '/order/logistics/tracking/get': { tracking_list: [{ carrier: 'FEDEX', tracking_number: '776705370628' }] },
    ...over.data,
  };
  const fetchFn = async (url, o) => {
    const u = new URL(url), path = u.pathname.replace('/rest', ''), body = Object.fromEntries(new URLSearchParams(o.body ?? ''));
    const all = { ...Object.fromEntries(u.searchParams), ...body }, given = all.sign; delete all.sign;
    assert.equal(given, sign('s', all, path));
    sent.push({ path, url, method: o.method, all });
    return reply({ code: '0', ...data[path] });
  };
  const ali = createAlibaba({ cfg: { alibaba: { appKey: 'k', appSecret: 's', payment: 'CREDIT_CARD' }, publicUrl: 'https://me' }, store, fetchFn, gap: 0 });
  return { ali, sent, data };
}
const TO = { name: 'Bob Buyer', line1: '1 Oak St', line2: '', city: 'Austin', state: 'TX', zip: '78701', country: 'US', phone: '+1 512 555 0100' };
const LINE = { pid: '16', vid: '11|US', qty: 1, title: 'Mug' };

test('Alibaba: US stock first, true cost, pays only what was quoted, keeps buyer data out of URLs', async () => {
  const { ali, sent } = alibabaRig();
  const go = new URL(ali.consentUrl('st'));
  assert.deepEqual([go.origin + go.pathname, go.searchParams.get('redirect_uri'), go.searchParams.get('state')], ['https://openapi-auth.alibaba.com/oauth/authorize', 'https://me/connect/alibaba', 'st']);
  assert.equal((await ali.search('mug', DEFAULTS))[0].pid, '16');
  const d = await ali.details('16', { ...DEFAULTS, allowOverseas: true });
  assert.deepEqual([d.vid, d.cost, d.shipping, d.shippingMethod, d.stock, d.shipFrom, d.images[0]], ['11|US', 4.5, 2.5, 'EST', 40, 'US', 'https://x/11.jpg']);
  const q = await ali.quote(LINE, TO);
  assert.deepEqual(q, { total: 7.5, method: 'EXACT' });
  assert.deepEqual(await ali.order('O-1', LINE, TO, q), { id: '234193410001028893' });
  const made = sent.find((x) => x.path === '/buynow/order/create');
  const ship = JSON.parse(made.all.logistics_detail);
  assert.deepEqual([ship.carrier_code, ship.dispatch_location, ship.shipment_address.province, ship.shipment_address.telephone.number], ['EXACT', 'US', 'Texas', '5125550100']);
  for (const x of sent) assert.ok(!/Oak|Bob|78701|512555/.test(x.url));
  assert.deepEqual(await ali.track('234193410001028893'), { tracking: '776705370628', carrier: 'FEDEX', cancelled: false });
});

test('Alibaba: a dearer total or refused payment leaves a known, unpaid order', async () => {
  const dear = alibabaRig({ data: { '/alibaba/order/get': { value: { trade_status: 'unpay', total_amount: { amount: '19.00', currency: 'USD' } } } } });
  const r = await dear.ali.order('O-1', LINE, TO, { total: 7.5, method: 'EXACT' });
  assert.equal(r.id, '234193410001028893'); assert.match(r.warning, /19\.00/);
  assert.ok(!dear.sent.some((x) => x.path === '/alibaba/dropshipping/order/pay'));
  assert.equal((await dear.ali.track('1')).unpaid, true);
  const no = alibabaRig({ data: { '/alibaba/dropshipping/order/pay': { value: { status: 'PAY_FAILED', reason_message: 'First order must be paid on the site' } } } });
  assert.match((await no.ali.order('O-1', LINE, TO, { total: 7.5, method: 'EXACT' })).warning, /First order/);
});

test('Alibaba: bulk-only products are refused and offline ones read as out of stock', async () => {
  await assert.rejects(alibabaRig({ product: { min_order_quantity: '50' } }).ali.details('16', DEFAULTS), /bulk only/);
  const off = alibabaRig({ product: { status: 'PRODUCT_OFFLINE' } }).ali;
  assert.deepEqual(await off.refresh({ supplier_pid: '16', supplier_vid: '11|US', cost: 4 }), { cost: 4, stock: 0 });
  await assert.rejects(off.quote(LINE, TO), OutOfStock);
});

test('an order without a readable price is never bought', async () => {
  const r = rig({ supplier: { quote: async () => ({ total: NaN, method: 'X' }) } });
  await r.sold(); await r.engine.run('buy');
  assert.equal(r.calls.order.length, 0); assert.equal(r.purchase().status, 'review');
});

test('an unpaid supplier order is kept, explained to the owner and not bought again', async () => {
  const r = rig({ supplier: { order: async () => ({ id: 'S9', warning: 'Pay it there' }), track: async () => ({ tracking: null, cancelled: false, unpaid: true }) } });
  await r.sold(); await r.engine.run('buy'); await r.engine.run('buy'); await r.engine.run('tracking');
  const p = r.purchase();
  assert.deepEqual([p.status, p.supplier_order_id, p.note], ['placed', 'S9', 'Pay it there']);
});

test('bulk pull shares places between suppliers and fills the gap when one runs short', async () => {
  const store = openStore(':memory:');
  const make = (id, a, n) => ({ name: id, canOrder: true, ready: () => true, search: async (q, s, { page }) => (page > 1 ? [] : Array.from({ length: n }, (_, i) => ({ pid: `${i}`, title: uniq(a, i), cost: 10, sold: 0 }))), details: async (pid) => ({ ...DETAIL, title: uniq(a, Number(pid)) }) });
  const engine = createEngine({ store, ebay: { connected: () => true, activeListings: async () => [] }, suppliers: { one: make('one', 0, 40), two: make('two', 9, 5) } });
  await engine.run('pull', { phrase: 'lamp', count: 20 });
  const n = (x) => store.get('SELECT COUNT(*) n FROM products WHERE supplier=?', x).n;
  assert.deepEqual([n('one'), n('two')], [15, 5]);
});

test('eBay: searches ask for buyer requests one state at a time, and cancelling sends the paid date', async () => {
  const store = openStore(':memory:'); store.secret('ebayRefreshToken', 'R');
  const sent = [];
  const ebay = createEbay({ cfg: liveCfg, store, fetchFn: async (url, o) => {
    sent.push({ url: String(url), body: o.body && String(o.body) });
    if (/oauth2\/token/.test(url)) return reply({ access_token: 'T', expires_in: 7200, refresh_token: 'R' });
    if (/return\/search/.test(url)) return reply({ members: [{ returnId: 5, state: 'RETURN_REQUESTED' }] });
    if (/cancellation\/search/.test(url)) return reply({ cancellations: [{ cancelId: 7, requestorType: 'BUYER', legacyOrderId: 'L1' }] });
    return reply({});
  } });
  assert.equal((await ebay.returns()).length, 1);
  assert.deepEqual(sent.filter((x) => /return\/search/.test(x.url)).map((x) => new URL(x.url).searchParams.get('states')), ['RETURN_REQUESTED', 'ITEM_DELIVERED']);
  assert.equal((await ebay.cancellations())[0].legacyId, 'L1');
  assert.match(sent.at(-1).url, /role=BUYER/);
  await ebay.cancelOrder('L1', 'BUYER_ASKED_CANCEL', '2026-01-02T00:00:00.000Z');
  assert.deepEqual(JSON.parse(sent.at(-1).body).buyerPaidDate, { value: '2026-01-02T00:00:00.000Z' });
});

test('missing parcels are matched by sale number when eBay hides the username, else shown to the owner', async () => {
  const r = rig(); await r.shipped();
  r.inbox.missing.push({ ref: '1', buyer: 'immutable-id', listingId: 'L1', saleId: 'l1', amount: 5 });
  await r.engine.run('customers');
  assert.deepEqual(r.calls.proof, ['1']);
  r.inbox.missing.splice(0, 1, { ref: '2', buyer: 'immutable-id', listingId: 'L1', saleId: '999', amount: 5 });
  await r.engine.run('customers');
  assert.equal(r.cases().at(-1).status, 'review'); assert.equal(r.calls.refund.length, 0);
});
