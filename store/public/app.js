const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (n) => (n == null ? '–' : `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const when = (iso) => { const m = Math.floor((Date.now() - Date.parse(iso)) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} hr` : new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
const pic = (u) => (u ? `<img class="pic" src="${esc(u)}" alt="" loading="lazy">` : '<span class="pic"></span>');

let toastTimer;
const toast = (m) => { $('#toast').textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 5000); };
async function api(name, body) {
  const res = await fetch(`/api/${name}`, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && name !== 'login') { login(); throw new Error('Sign in to continue'); }
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}
/** Runs a button's action with the button disabled, then redraws. */
async function act(btn, fn, done) {
  if (btn) btn.disabled = true;
  try { const r = await fn(); if (done) toast(typeof done === 'function' ? done(r) : done); await draw(); return r; } catch (e) { toast(e.message); } finally { if (btn) btn.disabled = false; }
}
function login() {
  app.innerHTML = `<form class="login"><h1>Sign in</h1><label><span>Password</span><input type="password" name="password" autocomplete="current-password" required autofocus></label><button class="main">Sign in</button></form>`;
  $('form').onsubmit = async (e) => { e.preventDefault(); try { await api('login', { password: e.target.password.value }); draw(); } catch (x) { toast(x.message); } };
}
function ask(html, onsubmit) {
  const d = $('#dialog'); d.innerHTML = `<form method="dialog">${html}</form>`; d.showModal();
  $('[data-close]', d).onclick = () => d.close();
  $('form', d).onsubmit = async (e) => { e.preventDefault(); const b = $('button.main', d); b.disabled = true; try { await onsubmit(Object.fromEntries(new FormData(e.target))); d.close(); await draw(); } catch (x) { toast(x.message); b.disabled = false; } };
}
const buttons = (label) => `<div class="row"><button class="main">${label}</button><button type="button" data-close>Back</button></div>`;

const PAGES = { home: 'Home', products: 'Products', trends: 'Selling now', orders: 'Orders', customers: 'Customers', settings: 'Settings' };
let view = 'home', filter = 'draft', picked = null, unticked = new Set(), shown = 100, overview, dirty = false;

function chart(days) {
  const W = Math.min(720, Math.max(300, innerWidth - 80)), H = 170, L = 44, B = 22, T = 8, max = Math.max(10, ...days.map((d) => d.profit)), min = Math.min(0, ...days.map((d) => d.profit));
  const step = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000].find((s) => (max - min) / s <= 4) ?? 25000;
  const top = Math.ceil(max / step) * step, low = Math.floor(min / step) * step, y = (v) => T + ((top - v) / (top - low)) * (H - B - T), w = (W - L) / days.length;
  let g = '';
  for (let v = low; v <= top; v += step) g += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="${v ? 0.7 : 1.4}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">$${v}</text>`;
  days.forEach((d, i) => {
    const x = L + i * w + 2, bw = w - 4, h = Math.abs(y(d.profit) - y(0)), r = Math.min(4, h), up = d.profit >= 0, y0 = y(0), y1 = y(d.profit), k = up ? r : -r;
    if (h > 0.3) g += `<path fill="var(--bar)" d="M${x} ${y0}V${y1 + k}Q${x} ${y1} ${x + r} ${y1}H${x + bw - r}Q${x + bw} ${y1} ${x + bw} ${y1 + k}V${y0}Z"/>`;
    if (i % 7 === 1) g += `<text x="${i > 27 ? W : x + bw / 2}" y="${H - 5}" text-anchor="${i > 27 ? 'end' : 'middle'}">${new Date(`${d.day}T12:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</text>`;
    g += `<rect data-i="${i}" x="${L + i * w}" y="0" width="${w}" height="${H - B}" fill="transparent"/>`;
  });
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Daily profit, last 30 days">${g}</svg><div class="tip" hidden></div></div>`;
}
const feed = (rows) => (rows.length ? `<ul class="feed">${rows.map((e) => `<li><time datetime="${e.at}">${when(e.at)}</time><span class="${e.level}">${esc(e.message)}</span></li>`).join('')}</ul>` : '<p class="empty">Nothing has happened yet.</p>');

const views = {
  async home() {
    const o = overview;
    const steps = [
      [o.connected, 'Connect your eBay account', '#settings'], [o.suppliersReady > 0, 'Connect AliExpress or Alibaba', '#settings'], [o.policiesReady, 'Create eBay policies (happens by itself once connected)', '#settings'],
    ];
    const todo = o.mode === 'live' && steps.some(([ok]) => !ok);
    const waiting = [[o.drafts, 'products to approve', '#products'], [o.review, 'orders that need you', '#orders'], [o.cases, 'buyers waiting for you', '#customers'], [o.errors, 'listings that need a fix', '#products']].filter(([n]) => n);
    return `<div class="head"><h1>${waiting.length ? 'A few things need you' : 'Everything is running'}</h1></div>
    ${o.mode === 'demo' ? '<p class="note">Demo: eBay, AliExpress and Alibaba are simulated here and sped up. No real listings, orders or money.</p>' : ''}
    ${todo ? `<section class="card"><h2>Get started</h2><ul class="steps">${steps.map(([ok, t, h]) => `<li><span>${esc(t)}</span>${ok ? '<span class="tag done">Done</span>' : `<a href="${h}">Set up</a>`}</li>`).join('')}</ul></section>` : ''}
    <div class="belt">
      <a href="#trends"><b>${o.trends}</b><span>best sellers found</span></a>
      <a href="#products" class="${o.drafts ? 'wait' : ''}"><b>${o.drafts}</b><span>to approve</span></a>
      <a href="#products" data-filter="listed"><b>${o.listed}</b><span>live on eBay</span></a>
      <a href="#orders"><b>${o.sold}</b><span>sold, 30 days</span></a>
      <a href="#orders" class="${o.review ? 'wait' : ''}"><b>${o.review}</b><span>orders need you</span></a>
      <a href="#customers" class="${o.cases ? 'wait' : ''}"><b>${o.cases}</b><span>buyers need you</span></a>
    </div>
    <div class="two"><section class="card"><h2>Profit per day, last 30 days</h2>
      <div class="sum"><div><b>${money(o.profit)}</b><span class="soft">profit after fees and refunds</span></div><div><b>${money(o.revenue)}</b><span class="soft">sales</span></div><div><b>${money(o.refunded)}</b><span class="soft">refunded</span></div><div><b>${money(o.spentToday)}</b><span class="soft">spent today of ${money(o.maxDailySpend)} limit</span></div></div>
      ${chart(o.days)}
      <details><summary>Show as a table</summary><table><tr><th>Day</th><th class="num">Sales</th><th class="num">Profit</th></tr>${o.days.filter((d) => d.revenue).map((d) => `<tr><td>${d.day}</td><td class="num">${money(d.revenue)}</td><td class="num">${money(d.profit)}</td></tr>`).join('')}</table></details>
    </section>
    <section class="card"><h2>What the store just did</h2>${feed(o.events)}</section></div>`;
  },

  async products() {
    const all = await api('products');
    const tabs = [['draft', 'To approve'], ['ready', 'Listing soon'], ['listed', 'Live'], ['error', 'Need a fix'], ['ended', 'Ended']];
    const rows = all.filter((p) => p.status === filter);
    // Approvals are ticked unless you untick them, including ones that arrive while you look.
    if (filter === 'draft') picked = new Set(rows.map((p) => p.sku).filter((x) => !unticked.has(x)));
    picked ??= new Set();
    const keep = new Set(rows.map((p) => p.sku)); for (const s of picked) if (!keep.has(s)) picked.delete(s);
    const st = await api('settings');
    const job = overview.progress.pull || overview.progress.list, word = overview.progress.pull ? `Finding "${esc(overview.progress.pull.phrase)}"` : 'Listing on eBay';
    return `<div class="head"><h1>Products</h1></div>
    <section class="card"><form id="pull" class="pull"><label><span>Find products in bulk</span><input name="phrase" placeholder="e.g. desk organizer" required maxlength="100"></label>
      <label><span>How many</span><select name="count">${[25, 50, 100, 250, 500].map((n) => `<option ${n === 100 ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label><span>From</span><select name="supplier"><option value="">All suppliers</option>${st.suppliers.filter((s) => s.ready).map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label><button class="main">Find products</button></form>
      ${job ? `<p style="margin:1rem 0 .25rem">${word}: ${job.done} of ${job.total}</p><progress max="${job.total}" value="${job.done}"></progress>` : ''}
      <details style="margin-top:.75rem"><summary>Use a wholesaler's CSV file</summary><p class="soft" style="margin:.5rem 0">Columns: sku, title, cost, stock. Optional: shipping, description, category, brand, images. Orders from a file are placed by you.</p><input type="file" id="csv" accept=".csv,text/csv" aria-label="Wholesaler CSV file"></details></section>
    <div class="tabs">${tabs.map(([k, t]) => `<button data-tab="${k}" aria-pressed="${k === filter}">${t} ${all.filter((p) => p.status === k).length}</button>`).join('')}</div>
    <section class="card">${rows.length ? `<div class="scroll"><table><tr><th><input type="checkbox" id="all" aria-label="Select all" ${picked.size === rows.length ? 'checked' : ''}></th><th>Product</th><th>Why</th><th class="num">Cost</th><th class="num">Price</th><th class="num">Profit</th><th class="num">Stock</th></tr>
      ${rows.slice(0, shown).map((p) => `<tr><td><input type="checkbox" data-pick="${esc(p.sku)}" aria-label="Select ${esc(p.title)}" ${picked.has(p.sku) ? 'checked' : ''}></td>
        <td class="item"><div>${p.photos[0] ? `<button class="shot" data-photos="${esc(p.photos.join(' '))}" aria-label="See photos">${pic(p.photos[0])}</button>` : pic()}<div>${p.listing_id && overview.mode === 'live' ? `<a href="https://www.ebay.com/itm/${esc(p.listing_id)}" target="_blank" rel="noreferrer">${esc(p.title)}</a>` : esc(p.title)}<div class="soft">${esc(p.supplierName)}, ships from ${p.ship_from === 'US' ? 'US' : 'overseas'}</div>${p.note ? `<div class="bad">${esc(p.note)}</div>` : ''}${p.status === 'listed' && !p.listed_qty ? '<div class="bad">Out of stock on eBay</div>' : ''}${p.status !== 'listed' ? `<button class="link" data-edit="${esc(p.sku)}">Edit</button>` : ''}</div></div></td>
        <td>${esc(p.found_by)}${p.popularity ? `<div class="soft">${p.popularity.toLocaleString()} sold</div>` : ''}</td><td class="num">${money(p.landed)}</td><td class="num">${money(p.price)}${p.ref_price ? `<div class="soft">others ${money(p.ref_price)}</div>` : ''}</td><td class="num">${money(p.profit)}</td><td class="num">${p.stock}</td></tr>`).join('')}</table></div>
      ${rows.length > shown ? `<div class="row" style="margin-top:1rem"><button id="more">Show more</button><span class="soft">Showing ${shown} of ${rows.length}. Ticked products include the ones not shown.</span></div>` : ''}`
    : `<p class="empty">${filter === 'draft' ? 'Nothing waiting. Search above, or let the store match best sellers by itself.' : 'Nothing here.'}</p>`}</section>
    <div id="bar"></div>`;
  },

  async trends() {
    const rows = await api('trends');
    return `<div class="head"><h1>Selling now</h1><button data-job="research">Look again now</button></div>
    <p class="soft">What sells on eBay and on the stores you follow. The store looks for the same kind of product at your suppliers. Set niches and stores in <a href="#settings">Settings</a>.</p>
    <section class="card">${rows.length ? `<div class="scroll"><table><tr><th>Product</th><th>Seen on</th><th class="num">Sold</th><th class="num">Price</th><th>Matched</th></tr>${rows.map((t) => `<tr><td class="item">${t.url ? `<a href="${esc(t.url)}" target="_blank" rel="noreferrer">${esc(t.title)}</a>` : esc(t.title)}</td><td>${esc(t.source)}</td><td class="num">${t.sold ? t.sold.toLocaleString() : '–'}</td><td class="num">${money(t.price)}</td><td>${t.used_at ? 'Searched' : 'Next up'}</td></tr>`).join('')}</table></div>` : '<p class="empty">Nothing yet. The first look runs when eBay is connected.</p>'}</section>`;
  },

  async orders() {
    const rows = await api('orders'); const label = { pending: 'Buying next', placing: 'Buying', review: 'Needs you', placed: 'Bought', shipped: 'Shipped', cancelled: 'Cancelled' };
    rows.sort((a, b) => (b.status === 'review') - (a.status === 'review'));
    return `<div class="head"><h1>Orders</h1><button data-job="orders">Check for orders</button></div>
    <section class="card">${rows.length ? `<div class="scroll"><table><tr><th>Order</th><th>Item</th><th>Status</th><th class="num">Sold for</th><th class="num">Cost</th><th class="num">Profit</th></tr>${rows.map((p) => `<tr><td>${esc(p.order_id)}<div class="soft">${when(p.created_at)}</div></td>
      <td class="item">${p.lines.map((l) => `${l.qty} × ${esc(l.title)}`).join('')}<div class="soft">${p.ship_to ? `${esc(p.ship_to.name)}, ${esc(p.ship_to.city)} ${esc(p.ship_to.state)}` : 'Buyer details erased'}</div></td>
      <td><span class="tag ${p.status}">${label[p.status]}</span>${p.tracking ? `<div class="soft">${esc(p.carrier)} ${esc(p.tracking)}</div>` : ''}${p.note ? `<div>${esc(p.note)}</div>` : ''}${p.status === 'review' ? `<div class="row" style="margin-top:.4rem">${p.canOrder ? `<button class="main" data-buy="${p.id}" data-unsure="${p.uncertain}">Buy it</button>` : ''}<button data-bought="${p.id}">I bought it</button><button data-cancel="${p.id}">Cancel and refund</button></div>` : ''}</td>
      <td class="num">${money(p.revenue)}</td><td class="num">${money(p.cost)}</td><td class="num">${money(p.profit)}</td></tr>`).join('')}</table></div>` : '<p class="empty">No orders yet. New sales appear here within five minutes.</p>'}</section>`;
  },

  async customers() {
    const rows = await api('cases'); const open = rows.filter((c) => c.status !== 'done'), done = rows.filter((c) => c.status === 'done');
    const kind = { message: 'Message', return: 'Return', missing: 'Missing parcel', cancel: 'Cancellation' };
    return `<div class="head"><h1>Customers</h1><button data-job="customers">Check now</button></div>
    <section class="card"><h2>Waiting for you</h2>${open.map((c) => `<div class="case"><div class="row"><span class="tag review">${kind[c.kind]}</span><b>${esc(c.buyer)}</b><span class="soft">${c.order_id ? `order ${esc(c.order_id)}, ` : ''}${when(c.created_at)}</span></div>${c.text ? `<blockquote>${esc(c.text)}</blockquote>` : ''}<p class="soft">${esc(c.outcome)}</p><div class="row">${c.kind === 'message' ? `<button class="main" data-reply="${esc(c.id)}">Reply</button>` : ''}${['return', 'missing'].includes(c.kind) ? `<button class="main" data-refund="${esc(c.id)}">Refund buyer</button>` : ''}<button data-done="${esc(c.id)}">Mark as handled</button></div></div>`).join('') || '<p class="empty">No one is waiting.</p>'}</section>
    <section class="card"><h2>Handled</h2>${done.length ? `<div class="scroll"><table><tr><th>When</th><th>Type</th><th>What happened</th><th class="num">Refunded</th></tr>${done.map((c) => `<tr><td>${when(c.acted_at)}</td><td>${kind[c.kind]}</td><td class="item">${esc(c.outcome)}</td><td class="num">${c.amount ? money(c.amount) : '–'}</td></tr>`).join('')}</table></div>` : '<p class="empty">Nothing yet.</p>'}</section>`;
  },

  async settings() {
    const d = await api('settings'); const s = d.settings;
    const num = (k, t, h = '') => `<label><span>${t}</span><input type="number" step="any" min="0" name="${k}" value="${s[k]}">${h ? `<small>${h}</small>` : ''}</label>`;
    const txt = (k, t, h = '', c = '') => `<label class="${c}"><span>${t}</span><input name="${k}" value="${esc(s[k])}">${h ? `<small>${h}</small>` : ''}</label>`;
    const chk = (k, t) => `<label class="check"><input type="checkbox" name="${k}" ${s[k] ? 'checked' : ''}><span>${t}</span></label>`;
    const conn = (id, name, ready, configured, what) => `<li><span><b>${name}</b><br><span class="soft">${ready ? 'Connected' : configured ? 'Not connected' : what}</span></span>${d.mode === 'demo' ? '<span class="tag done">Simulated</span>' : `<span class="row"><button type="button" data-connect="${id}" ${configured ? '' : 'disabled'}>${ready ? 'Reconnect' : 'Connect'}</button></span>`}</li>`;
    return `<div class="head"><h1>Settings</h1></div>
    <section class="card"><h2>Accounts</h2><ul class="steps">${conn('ebay', 'eBay', d.connected, d.keys.ebay, 'Add your eBay developer keys to the .env file first')}
      ${d.suppliers.filter((x) => x.connects || d.mode === 'demo').filter((x) => x.id !== 'feed').map((x) => conn(x.id, esc(x.name), x.ready, x.configured, 'Add its app key and secret to the .env file first')).join('')}</ul>
      <p class="note" style="margin:.75rem 0 0">eBay does not allow buying an item from another retailer or marketplace after it sells and shipping it to the buyer. AliExpress falls under that rule, and it can get an account suspended. Alibaba suppliers you have a wholesale agreement with are allowed.</p></section>
    <section class="card"><h2>Policies and terms</h2><p>${s.policyReturn ? 'Your eBay shipping, payment and return policies are created and match the settings below.' : 'Your eBay policies are created automatically when eBay is connected.'}</p>
      <div class="row"><button type="button" id="setup" ${d.connected ? '' : 'disabled'}>Create or update eBay policies</button>${d.pages.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noreferrer">${esc(p.title)}</a>`).join('')}</div></section>
    <form id="save">
    <section class="card"><h2>What runs by itself</h2><div class="grid">${chk('autoResearch', 'Find what is selling')}${chk('autoSource', 'Match it with suppliers')}${chk('requireApproval', 'Wait for my approval before listing')}${chk('autoList', 'List approved products')}${chk('autoReprice', 'Update prices and stock')}${chk('autoOrder', 'Buy from the supplier when sold')}${chk('autoTracking', 'Send tracking to buyers')}${chk('autoCustomers', 'Answer buyers and handle returns')}${chk('autoCancelUnfillable', 'Cancel and refund when the supplier cannot supply')}</div></section>
    <section class="card"><h2>Finding products</h2><div class="grid">${txt('niches', 'Niches to watch', 'Separate with commas', 'wide')}${txt('referenceStores', 'Other stores to follow', 'Store addresses such as example.com, separated by commas. Works with Shopify stores.', 'wide')}${txt('blockedWords', 'Never list anything mentioning', 'Protected brands and restricted items', 'wide')}
      ${num('minCost', 'Lowest cost ($)')}${num('maxCost', 'Highest cost ($)')}${num('minStock', 'Least stock at supplier')}${num('maxOverMarketPct', 'Most above others (%)', 'Skip products that would cost more than this over the going price')}${num('sourcePerRun', 'Products per automatic search')}${chk('allowOverseas', 'Include products shipped from overseas')}</div></section>
    <section class="card"><h2>Pricing</h2><div class="grid">${num('marginPct', 'Profit margin (%)')}${num('minProfit', 'Least profit per sale ($)')}${num('ebayFeePct', 'eBay fee (%)')}${num('avgSalesTaxPct', 'Average sales tax (%)', 'eBay charges its fee on tax too')}${num('adRatePct', 'Promoted listings rate (%)')}${num('importCostPct', 'Import duty on overseas items (%)', 'Added to the cost when setting prices')}</div></section>
    <section class="card"><h2>Listing</h2><div class="grid">${num('maxListings', 'Most live listings')}${num('listPerDay', 'New listings per day')}${num('maxShownQty', 'Most quantity shown', 'Matches the supplier up to this number. 0 shows the exact stock, which uses up eBay selling limits faster')}${num('stockBuffer', 'Stock kept in reserve', 'eBay shows out of stock when the supplier is down to this')}</div></section>
    <section class="card"><h2>Money limits</h2><p class="soft">Anything over a limit waits for you instead.</p><div class="grid">${num('maxOrderCost', 'Most per supplier order ($)')}${num('maxDailySpend', 'Most spent per day ($)')}${num('minOrderProfit', 'Least profit to buy at ($)')}${num('autoRefundMax', 'Largest automatic refund ($)')}${num('maxDailyRefunds', 'Most refunded per day ($)')}${num('refundLostAfterDays', 'Refund lost parcels after (days)')}</div></section>
    <section class="card"><h2>Store details</h2><div class="grid">${txt('storeName', 'Store name')}${txt('supportEmail', 'Contact email', 'Shown on your policy pages')}${txt('locationPostalCode', 'Ship-from ZIP code', 'For items in US warehouses')}${txt('shipToCountries', 'Countries you ship to', 'Two-letter codes, separated by commas')}${num('handlingDays', 'Handling time (days)')}${num('returnDays', 'Return window (days)', 'eBay accepts 30 or 60')}${txt('feedUrl', 'Wholesaler file address', 'Read again at every stock check', 'wide')}${num('feedMaxAgeHours', 'File expires after (hours)')}</div></section>
    <button class="main">Save settings</button></form>
    ${d.mode === 'live' ? `<section class="card" style="margin-top:1rem"><h2>eBay account-closure notices</h2><p class="soft">eBay requires this address on your developer account before it turns on live keys.</p><p><code>${esc(d.deletionUrl || 'Set PUBLIC_URL and EBAY_VERIFICATION_TOKEN in .env')}</code></p></section>` : ''}`;
  },
};

function bar() {
  const el = $('#bar'); if (!el) return;
  const n = picked?.size ?? 0, canApprove = ['draft', 'error', 'ended'].includes(filter);
  el.innerHTML = n ? `<div class="sticky"><span>${n} product${n === 1 ? '' : 's'} ticked</span><div class="row">${canApprove ? `<button class="main" id="approve">Approve and list ${n}</button>` : ''}${filter === 'listed' ? '<button id="end">End listings</button>' : '<button id="remove">Remove</button>'}</div></div>` : '';
  const skus = [...picked ?? []];
  if ($('#approve')) $('#approve').onclick = (e) => act(e.target, () => api('products/approve', { skus }), (r) => `${r.approved} approved. Listing has started.`);
  if ($('#remove')) $('#remove').onclick = (e) => act(e.target, () => api('products/remove', { skus }), (r) => `${r.removed} removed`);
  if ($('#end')) $('#end').onclick = (e) => act(e.target, async () => { for (const sku of skus) await api('products/end', { sku }); }, 'Listings ended');
}

function wire() {
  const each = (sel, ev, fn) => app.querySelectorAll(sel).forEach((x) => x.addEventListener(ev, (e) => fn(x, e)));
  $('#pilot')?.addEventListener('change', (e) => act(null, () => api('settings', { autopilot: e.target.checked }), e.target.checked ? 'Autopilot on' : 'Autopilot off'));
  each('[data-job]', 'click', (b) => act(b, () => api('jobs/run', { name: b.dataset.job }), 'Done'));
  each('[data-filter]', 'click', (a) => { filter = a.dataset.filter; picked = null; });
  each('[data-tab]', 'click', (b) => { filter = b.dataset.tab; picked = null; shown = 100; draw(); });
  each('[data-pick]', 'change', (c) => { picked[c.checked ? 'add' : 'delete'](c.dataset.pick); unticked[c.checked ? 'delete' : 'add'](c.dataset.pick); bar(); });
  $('#all')?.addEventListener('change', async (e) => { const rows = (await api('products')).filter((p) => p.status === filter); for (const p of rows) unticked[e.target.checked ? 'delete' : 'add'](p.sku); picked = new Set(e.target.checked ? rows.map((p) => p.sku) : []); draw(); });
  $('#more')?.addEventListener('click', () => { shown += 200; draw(); });
  $('#pull')?.addEventListener('submit', (e) => { e.preventDefault(); const f = new FormData(e.target); filter = 'draft'; picked = null; act($('button', e.target), () => api('pull', { phrase: f.get('phrase'), count: Number(f.get('count')), supplier: f.get('supplier') }), 'Search started'); });
  $('#csv')?.addEventListener('change', (e) => { const file = e.target.files[0]; if (file) act(null, async () => api('feed', { csv: await file.text() }), (r) => `${r.loaded} products loaded. Search for them above.`); });
  each('[data-photos]', 'click', (b) => ask(`<div class="photos">${b.dataset.photos.split(' ').map((u) => `<img src="${esc(u)}" alt="Listing photo">`).join('')}</div><button type="button" data-close>Back</button>`, () => {}));
  each('[data-edit]', 'click', async (b) => {
    const p = (await api('products')).find((x) => x.sku === b.dataset.edit);
    ask(`<h2>Edit product</h2><label><span>Title</span><input name="title" maxlength="80" value="${esc(p.title)}" required></label><label><span>Item specifics</span><textarea name="aspects" rows="6">${esc(Object.entries(p.aspects).map(([k, v]) => `${k}: ${v}`).join('\n'))}</textarea><small>One per line, such as Color: Black</small></label>${buttons('Save')}`,
      (f) => api('products/edit', { sku: p.sku, title: f.title, aspects: Object.fromEntries(f.aspects.split('\n').map((l) => l.split(/:(.*)/s)).filter((x) => x[0]?.trim() && x[1]?.trim()).map(([k, v]) => [k.trim(), v.trim()])) }));
  });
  each('[data-buy]', 'click', (b) => ask(`<h2>Buy this order now?</h2><p>${b.dataset.unsure === '1' ? 'The supplier may already have this order. Check your account there first, or you could pay twice.' : 'This buys it from the supplier even though it is outside your limits.'}</p>${buttons('Buy it')}`, () => api('orders/approve', { id: b.dataset.buy })));
  each('[data-cancel]', 'click', (b) => ask(`<h2>Cancel and refund this order?</h2><p>The buyer gets a full refund from eBay. If you already bought it from the supplier, cancel it there too.</p>${buttons('Cancel and refund')}`, () => api('orders/cancel', { id: b.dataset.cancel })));
  each('[data-bought]', 'click', (b) => ask(`<h2>I bought this myself</h2><label><span>What you paid ($)</span><input name="cost" type="number" step="0.01" min="0" required></label><label><span>Carrier</span><input name="carrier" placeholder="USPS" required></label><label><span>Tracking number</span><input name="tracking" required></label>${buttons('Send tracking to buyer')}`, (f) => api('orders/bought', { id: b.dataset.bought, ...f })));
  each('[data-reply]', 'click', (b) => ask(`<h2>Reply to buyer</h2><label><span>Message</span><textarea name="message" rows="6" maxlength="2000" required></textarea></label>${buttons('Send reply')}`, (f) => api('cases/reply', { id: b.dataset.reply, message: f.message })));
  each('[data-refund]', 'click', (b) => ask(`<h2>Refund this buyer?</h2><p>eBay sends the full refund for this case.</p>${buttons('Refund buyer')}`, () => api('cases/refund', { id: b.dataset.refund })));
  each('[data-done]', 'click', (b) => act(b, () => api('cases/close', { id: b.dataset.done }), 'Marked as handled'));
  $('#setup')?.addEventListener('click', (e) => act(e.target, () => api('setup', {}), 'eBay policies are up to date'));
  each('[data-connect]', 'click', async (b) => {
    const target = b.dataset.connect;
    try { const { url } = await api('connect/start', { target }); ask(`<h2>Connect your account</h2><p><a href="${esc(url)}" target="_blank" rel="noreferrer">Open the sign-in page</a> and allow access. If you are not sent back here, copy the address of the page you land on and paste it below.</p><label><span>Page address</span><input name="url" type="url" required></label>${buttons('Finish connecting')}`, (f) => api('connect/finish', { target, url: f.url })); } catch (e) { toast(e.message); }
  });
  $('#save')?.addEventListener('input', () => { dirty = true; });
  $('#save')?.addEventListener('submit', (e) => {
    e.preventDefault(); const out = {};
    for (const i of e.target.querySelectorAll('[name]')) out[i.name] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? Number(i.value) : i.value.trim();
    act($('button.main', e.target), async () => { await api('settings', out); dirty = false; }, 'Settings saved');
  });
  const c = $('.chart');
  if (c) c.addEventListener('pointermove', (e) => {
    const i = e.target.dataset?.i, tip = $('.tip', c); if (i === undefined) { tip.hidden = true; return; }
    const d = overview.days[i]; tip.hidden = false; tip.textContent = `${d.day}: ${money(d.profit)} profit on ${money(d.revenue)} sales`;
    tip.style.left = `${Math.min(Math.max(e.clientX - c.getBoundingClientRect().left, 130), c.clientWidth - 130)}px`;
  });
  c?.addEventListener('pointerleave', () => { $('.tip', c).hidden = true; });
  bar();
}

let drawing = 0;
async function draw() {
  const turn = ++drawing;
  try {
    const o = await api('overview'); if (turn !== drawing) return; overview = o;
    const body = await views[view](); if (turn !== drawing) return;
    const counts = { products: o.drafts + o.errors, orders: o.review, customers: o.cases };
    document.title = `${PAGES[view]} · ${o.storeName}`;
    app.innerHTML = `<div class="shell"><aside class="rail"><div class="brand"><img src="/icon.svg" alt="">${esc(o.storeName)}</div><nav aria-label="Main">${Object.entries(PAGES).map(([k, t]) => `<a href="#${k}" ${k === view ? 'aria-current="page"' : ''}>${t}${counts[k] ? `<span class="count">${counts[k]}</span>` : ''}</a>`).join('')}</nav>
      <div class="pilot"><label><input type="checkbox" id="pilot" ${o.autopilot ? 'checked' : ''}>Autopilot</label><p>${o.autopilot ? 'The store is working by itself.' : 'Everything is paused.'}</p></div></aside><main>${body}</main></div>`;
    wire();
  } catch (e) { if (turn === drawing && !$('.login')) { if (!$('.shell')) app.innerHTML = '<p class="empty">The store is not responding. Reload the page.</p>'; toast(e.message); } }
}
const route = () => { const h = location.hash.slice(1); view = Object.hasOwn(PAGES, h) ? h : 'home'; picked = null; dirty = false; if (view === 'products' && overview && filter !== 'listed') filter = 'draft'; window.scrollTo(0, 0); draw(); };
addEventListener('hashchange', route);
// Refresh on its own, but never under someone's hands.
setInterval(() => { const busy = $('#dialog').open || document.hidden || dirty || /INPUT|SELECT|TEXTAREA|SUMMARY/.test(document.activeElement?.tagName) || $('.login') || $('details[open]') || view === 'settings'; if (!busy) draw(); }, 5000);
route();
