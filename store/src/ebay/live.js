import crypto from 'node:crypto';
import { request, ApiError } from '../http.js';
import { ebayPolicies } from '../policies.js';

const SCOPES = ['', '/sell.inventory', '/sell.account', '/sell.fulfillment', '/sell.finances', '/commerce.message']
  .map((x) => `https://api.ebay.com/oauth/api_scope${x}`).join(' ');
const MARKET = 'EBAY_US';
const enc = encodeURIComponent;
const text = (content) => ({ content });
const LOCATIONS = {
  US: (s) => ({ postalCode: s.locationPostalCode, country: 'US' }),
  CN: () => ({ city: 'Shenzhen', stateOrProvince: 'Guangdong', country: 'CN' }),
};
export const originOf = (country) => (country === 'US' ? 'US' : 'CN');

export function createEbay({ cfg, store, fetchFn = fetch }) {
  const api = cfg.ebay.sandbox ? 'https://api.sandbox.ebay.com' : 'https://api.ebay.com';
  const auth = cfg.ebay.sandbox ? 'https://auth.sandbox.ebay.com' : 'https://auth.ebay.com';
  let user = null, app = null, treeId = null;
  const keys = new Map(), located = new Set(), categories = new Map();

  const tokenCall = (params) =>
    request('eBay sign-in', `${api}/identity/v1/oauth2/token`, {
      method: 'POST', fetchFn,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: 'Basic ' + Buffer.from(`${cfg.ebay.clientId}:${cfg.ebay.clientSecret}`).toString('base64') },
      body: new URLSearchParams(params).toString(),
    });
  const fresh = (t) => t && t.until > Date.now() + 60000;
  const keep = (r) => ({ token: r.access_token, until: Date.now() + r.expires_in * 1000 });
  async function userToken() {
    if (fresh(user)) return user.token;
    const refresh = store.secret('ebayRefreshToken');
    if (!refresh) throw new ApiError('eBay is not connected. Open Settings and connect your account.');
    user = keep(await tokenCall({ grant_type: 'refresh_token', refresh_token: refresh, scope: SCOPES }));
    return user.token;
  }
  async function appToken() {
    if (!fresh(app)) app = keep(await tokenCall({ grant_type: 'client_credentials', scope: 'https://api.ebay.com/oauth/api_scope' }));
    return app.token;
  }
  async function call(method, path, body) {
    const scheme = path.startsWith('/post-order/') ? 'IAF' : 'Bearer'; // the returns API uses the older header
    return request('eBay', api + path, {
      method, fetchFn, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { Authorization: `${scheme} ${await userToken()}`, 'Content-Type': 'application/json', 'Content-Language': 'en-US', 'Accept-Language': 'en-US', 'X-EBAY-C-MARKETPLACE-ID': MARKET },
    });
  }
  const browse = async (path) => request('eBay', `${api}/buy/browse/v1${path}`, { fetchFn, headers: { Authorization: `Bearer ${await appToken()}`, 'X-EBAY-C-MARKETPLACE-ID': MARKET } });

  /** The listing's item location must be where the goods really are. */
  async function ensureLocation(origin, s) {
    const key = `autopilot-${origin.toLowerCase()}`;
    if (located.has(key)) return key;
    const path = `/sell/inventory/v1/location/${key}`;
    try { await call('GET', path); } catch (e) {
      if (e.status !== 404) throw e;
      if (origin === 'US' && !s.locationPostalCode) throw new ApiError('Enter your ship-from ZIP code in Settings.');
      await call('POST', path, { location: { address: LOCATIONS[origin](s) }, locationTypes: ['WAREHOUSE'], merchantLocationStatus: 'ENABLED', name: key });
    }
    located.add(key);
    return key;
  }

  async function categorise(product) {
    treeId ??= (await call('GET', `/commerce/taxonomy/v1/get_default_category_tree_id?marketplace_id=${MARKET}`)).categoryTreeId;
    const found = await call('GET', `/commerce/taxonomy/v1/category_tree/${treeId}/get_category_suggestions?q=${enc(product.title)}`);
    const cat = found?.categorySuggestions?.[0]?.category;
    if (!cat?.categoryId) throw new ApiError('eBay could not suggest a category. Edit the title and retry.');
    if (!categories.has(cat.categoryId)) {
      const meta = await call('GET', `/commerce/taxonomy/v1/category_tree/${treeId}/get_item_aspects_for_category?category_id=${cat.categoryId}`);
      categories.set(cat.categoryId, (meta?.aspects ?? []).filter((a) => a.aspectConstraint?.aspectRequired));
    }
    const aspects = { Brand: ['Unbranded'], MPN: ['Does Not Apply'] };
    for (const [k, v] of Object.entries(product.aspects)) aspects[k] = [].concat(v).map(String);
    const missing = [];
    const words = ` ${product.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
    for (const a of categories.get(cat.categoryId)) {
      const name = a.localizedAspectName;
      if (aspects[name]) continue;
      const known = (a.aspectValues ?? []).map((v) => v.localizedValue).find((v) => words.includes(` ${v.toLowerCase()} `));
      if (known) aspects[name] = [known];
      else if (a.aspectConstraint.aspectMode === 'FREE_TEXT') aspects[name] = ['Not Specified'];
      else missing.push(name);
    }
    if (missing.length) throw new ApiError(`eBay requires these item specifics: ${missing.join(', ')}. Add them on the product and retry.`);
    return { categoryId: cat.categoryId, aspects };
  }

  const ids = (kind) => `${kind}PolicyId`;
  return {
    consentUrl(state) {
      if (!cfg.ebay.clientId || !cfg.ebay.clientSecret || !cfg.ebay.ruName) throw new ApiError('Add your eBay developer keys to .env first.');
      return `${auth}/oauth2/authorize?client_id=${enc(cfg.ebay.clientId)}&response_type=code&redirect_uri=${enc(cfg.ebay.ruName)}&scope=${enc(SCOPES)}&state=${enc(state)}`;
    },
    async connect(code) {
      const r = await tokenCall({ grant_type: 'authorization_code', code, redirect_uri: cfg.ebay.ruName });
      store.secret('ebayRefreshToken', r.refresh_token);
      user = keep(r);
    },
    disconnect() { store.secret('ebayRefreshToken', null); user = null; },
    connected: () => Boolean(store.secret('ebayRefreshToken')),

    /** Turns on business policies and creates (or updates) the four this store uses. Safe to repeat. */
    async setup(s) {
      const programs = (await call('GET', '/sell/account/v1/program/get_opted_in_programs'))?.programs ?? [];
      if (!programs.some((p) => p.programType === 'SELLING_POLICY_MANAGEMENT')) {
        await call('POST', '/sell/account/v1/program/opt_in', { programType: 'SELLING_POLICY_MANAGEMENT' });
      }
      const out = {}, cache = {};
      for (const [setting, { kind, body }] of Object.entries(ebayPolicies(s, MARKET))) {
        const listKey = kind === 'fulfillment' ? 'fulfillmentPolicies' : `${kind}Policies`;
        try {
          cache[kind] ??= (await call('GET', `/sell/account/v1/${kind}_policy?marketplace_id=${MARKET}`))?.[listKey] ?? [];
          const mine = cache[kind].find((p) => p[ids(kind)] === s[setting]) ?? cache[kind].find((p) => p.name === body.name);
          const r = mine ? await call('PUT', `/sell/account/v1/${kind}_policy/${mine[ids(kind)]}`, body) : await call('POST', `/sell/account/v1/${kind}_policy`, body);
          out[setting] = r?.[ids(kind)] ?? mine[ids(kind)];
        } catch (e) {
          if (/not eligible|20403/i.test(e.message + JSON.stringify(e.body ?? ''))) throw new ApiError('eBay is still switching on business policies for your account. This can take up to 24 hours; it will be tried again.');
          throw e;
        }
      }
      if (s.locationPostalCode) await ensureLocation('US', s);
      return out;
    },

    async publish(product, price, qty, s) {
      const origin = originOf(product.ship_from);
      const locationKey = await ensureLocation(origin, s);
      const { categoryId, aspects } = await categorise(product);
      const sku = enc(product.sku);
      await call('PUT', `/sell/inventory/v1/inventory_item/${sku}`, {
        availability: { shipToLocationAvailability: { quantity: qty } }, condition: 'NEW',
        product: { title: product.title, description: product.description, aspects, imageUrls: product.images.slice(0, 24) },
      });
      const offer = {
        sku: product.sku, marketplaceId: MARKET, format: 'FIXED_PRICE', availableQuantity: qty, categoryId,
        listingDescription: product.description, listingDuration: 'GTC', merchantLocationKey: locationKey,
        listingPolicies: { fulfillmentPolicyId: s[`policyShip${origin}`], paymentPolicyId: s.policyPayment, returnPolicyId: s.policyReturn },
        pricingSummary: { price: { value: price.toFixed(2), currency: 'USD' } },
      };
      // A retry after a half-finished publish must reuse the offer, not create a second one.
      let existing = null;
      try { existing = (await call('GET', `/sell/inventory/v1/offer?sku=${sku}&marketplace_id=${MARKET}`))?.offers?.[0] ?? null; } catch (e) { if (e.status !== 404) throw e; }
      let offerId = existing?.offerId;
      if (offerId) await call('PUT', `/sell/inventory/v1/offer/${enc(offerId)}`, offer);
      else offerId = (await call('POST', '/sell/inventory/v1/offer', offer)).offerId;
      if (existing?.status === 'PUBLISHED' && existing.listing?.listingId) return { offerId, listingId: existing.listing.listingId };
      const { listingId } = await call('POST', `/sell/inventory/v1/offer/${enc(offerId)}/publish`);
      return { offerId, listingId };
    },

    /** rows: [{sku, offerId, price, qty}] -> Map(sku -> error message | null) */
    async update(rows) {
      const out = new Map();
      for (let i = 0; i < rows.length; i += 25) {
        const batch = rows.slice(i, i + 25);
        let res;
        try {
          res = await call('POST', '/sell/inventory/v1/bulk_update_price_quantity', {
            requests: batch.map((r) => ({
              sku: r.sku, shipToLocationAvailability: { quantity: r.qty },
              offers: [{ offerId: r.offerId, availableQuantity: r.qty, price: { value: r.price.toFixed(2), currency: 'USD' } }],
            })),
          });
        } catch (e) { for (const r of batch) out.set(r.sku, e.message); continue; }
        for (const r of batch) {
          const hits = (res?.responses ?? []).filter((x) => x.sku === r.sku || x.offerId === r.offerId);
          const bad = hits.find((x) => x.statusCode >= 300);
          out.set(r.sku, bad ? bad.errors?.[0]?.message || `eBay status ${bad.statusCode}` : hits.length ? null : 'eBay did not confirm the update');
        }
      }
      return out;
    },
    /** Everything live on the account, including listings made by hand. Only the older XML API can see those. */
    async activeListings() {
      const out = [], unxml = (x) => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
      for (let page = 1; ; page++) {
        const xml = await request('eBay', `${api}/ws/api.dll`, {
          method: 'POST', fetchFn,
          headers: { 'Content-Type': 'text/xml', 'X-EBAY-API-CALL-NAME': 'GetMyeBaySelling', 'X-EBAY-API-COMPATIBILITY-LEVEL': '1193', 'X-EBAY-API-SITEID': '0', 'X-EBAY-API-IAF-TOKEN': await userToken() },
          body: `<?xml version="1.0" encoding="utf-8"?><GetMyeBaySellingRequest xmlns="urn:ebay:apis:eBLBaseComponents"><ActiveList><Include>true</Include><Pagination><EntriesPerPage>200</EntriesPerPage><PageNumber>${page}</PageNumber></Pagination></ActiveList></GetMyeBaySellingRequest>`,
        });
        if (typeof xml !== 'string' || !/<Ack>(Success|Warning)<\/Ack>/.test(xml)) throw new ApiError(`eBay: could not read your current listings to check for duplicates (${/<LongMessage>(.*?)<\/LongMessage>/s.exec(xml)?.[1] ?? 'no answer'})`);
        for (const [, item] of xml.matchAll(/<Item>(.*?)<\/Item>/gs)) {
          const id = /<ItemID>(\d+)</.exec(item)?.[1], title = /<Title>(.*?)<\/Title>/s.exec(item)?.[1];
          if (id && title) out.push({ id, title: unxml(title) });
        }
        if (page >= Number(/<TotalNumberOfPages>(\d+)</.exec(xml)?.[1] ?? 1)) return out;
      }
    },
    end: (offerId) => call('POST', `/sell/inventory/v1/offer/${enc(offerId)}/withdraw`),

    /** What is selling for a search, most units sold first. */
    async bestSellers(niche, s) {
      const filter = enc('conditions:{NEW},buyingOptions:{FIXED_PRICE},price:[8..150],priceCurrency:USD');
      const found = (await browse(`/item_summary/search?q=${enc(niche)}&limit=20&filter=${filter}`))?.itemSummaries ?? [];
      const out = [];
      for (const r of found) {
        try {
          const i = await browse(`/item/${enc(r.itemId)}`);
          out.push({ title: i.title, price: Number(i.price?.value) || null, sold: i.estimatedAvailabilities?.[0]?.estimatedSoldQuantity ?? 0, url: String(i.itemWebUrl ?? '').split('?')[0] });
        } catch { /* listing ended meanwhile */ }
      }
      return out.sort((a, b) => b.sold - a.sold);
    },

    async openOrders() {
      const out = [];
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const filter = enc(`creationdate:[${since}..],orderfulfillmentstatus:{NOT_STARTED|IN_PROGRESS}`);
      for (let offset = 0; ; offset += 100) {
        const page = await call('GET', `/sell/fulfillment/v1/order?filter=${filter}&limit=100&offset=${offset}`);
        out.push(...(page?.orders ?? []).map(mapOrder));
        if (!page?.next || !page.orders?.length) return out;
      }
    },
    order: async (id) => mapOrder(await call('GET', `/sell/fulfillment/v1/order/${enc(id)}`)),
    addTracking: (orderId, lines, carrier, tracking) =>
      call('POST', `/sell/fulfillment/v1/order/${enc(orderId)}/shipping_fulfillment`, {
        lineItems: lines.map((l) => ({ lineItemId: l.line_id, quantity: l.qty })), shippedDate: new Date().toISOString(),
        shippingCarrierCode: carrier, trackingNumber: tracking.replace(/[^a-z0-9]/gi, ''),
      }),

    /** Buyer conversations whose latest message is unread and from the buyer. */
    async messages() {
      const r = await call('GET', '/commerce/message/v1/conversation?conversation_type=FROM_MEMBERS&conversation_status=ACTIVE&limit=50');
      return (r?.conversations ?? []).filter((c) => c.unreadCount > 0 && c.latestMessage?.messageBody).map((c) => ({
        ref: c.conversationId, messageId: c.latestMessage.messageId, buyer: c.latestMessage.senderUsername,
        text: c.latestMessage.messageBody, at: c.latestMessage.createdDate, listingId: c.referenceType === 'LISTING' ? c.referenceId : null,
      }));
    },
    reply: async (conversationId, messageText) => {
      await call('POST', '/commerce/message/v1/send_message', { conversationId, messageText: messageText.slice(0, 2000) });
      await call('POST', '/commerce/message/v1/update_conversation', { conversationId, conversationType: 'FROM_MEMBERS', read: true }).catch(() => {});
    },

    async returns() {
      // eBay takes one state per search. Both the ones that need the seller are asked for.
      const found = new Map();
      for (const state of ['RETURN_REQUESTED', 'ITEM_DELIVERED']) {
        for (const m of (await call('GET', `/post-order/v2/return/search?limit=100&states=${state}`))?.members ?? []) found.set(m.returnId, m);
      }
      return [...found.values()].map((m) => ({
        ref: String(m.returnId), orderId: m.orderId ?? null, buyer: m.buyerLoginName ?? '', state: m.state,
        reason: m.creationInfo?.reason ?? 'UNKNOWN', text: m.creationInfo?.comments?.content ?? '', at: m.creationInfo?.creationDate?.value ?? null,
        amount: Number(m.sellerTotalRefund?.estimatedRefundAmount?.value) || null,
      }));
    },
    acceptReturn: (id) => call('POST', `/post-order/v2/return/${enc(id)}/decide`, { decision: 'APPROVE' }),
    async refundReturn(id) {
      const d = await call('GET', `/post-order/v2/return/${enc(id)}?fieldgroups=FULL`);
      const rows = d?.detail?.refundInfo?.estimatedRefundDetail?.itemizedRefundDetails ?? [];
      const currency = rows[0]?.estimatedAmount?.currency ?? 'USD';
      const total = rows.reduce((n, r) => n + Number(r.estimatedAmount.value), 0);
      if (!(total > 0)) throw new ApiError('eBay did not say how much to refund');
      await call('POST', `/post-order/v2/return/${enc(id)}/issue_refund`, {
        refundDetail: { totalAmount: { value: total.toFixed(2), currency }, itemizedRefundDetail: rows.map((r) => ({ refundFeeType: r.refundFeeType, refundAmount: { value: Number(r.estimatedAmount.value).toFixed(2), currency } })) },
        comments: text('We are sorry this was not right. Here is your refund.'),
      });
      return total;
    },
    async missing() {
      const r = await call('GET', '/post-order/v2/inquiry/search?inquiry_status=WAITING_SELLER_RESPONSE&limit=100');
      return (r?.members ?? []).map((m) => ({ ref: String(m.inquiryId), listingId: String(m.itemId ?? ''), saleId: String(m.transactionId ?? ''), buyer: m.buyer ?? '', at: m.creationDate?.value ?? null, amount: Number(m.claimAmount?.value) || null, text: 'Item not received' }));
    },
    sendProof: (id, p) => call('POST', `/post-order/v2/inquiry/${enc(id)}/provide_shipment_info`, {
      shippedWithTracking: true, shippingCarrierName: p.carrier, trackingNumber: p.tracking, shippingDate: { value: p.shipped_at }, sellerComments: text('Your parcel is on its way with tracking.'),
    }),
    refundMissing: (id) => call('POST', `/post-order/v2/inquiry/${enc(id)}/issue_refund`, { comments: text('We are sorry your parcel did not arrive. Here is your refund.') }),

    async cancellations() {
      const r = await call('GET', '/post-order/v2/cancellation/search?role=BUYER&limit=100'); // role = who asked
      return (r?.cancellations ?? []).filter((c) => c.cancelState !== 'CLOSED' && c.requestorType === 'BUYER')
        .map((c) => ({ ref: String(c.cancelId), legacyId: c.legacyOrderId, buyer: '', at: c.cancelRequestDate?.value ?? null, text: String(c.cancelReason ?? '').replaceAll('_', ' ').toLowerCase() }));
    },
    approveCancel: (id) => call('POST', `/post-order/v2/cancellation/${enc(id)}/approve`),
    rejectCancel: (id, p) => call('POST', `/post-order/v2/cancellation/${enc(id)}/reject`, { shipmentDate: { value: p.shipped_at }, trackingNumber: p.tracking }),
    /** Seller-side cancellation; eBay refunds the buyer in full. */
    cancelOrder: (legacyOrderId, cancelReason, paidAt) => call('POST', '/post-order/v2/cancellation', { legacyOrderId, cancelReason, buyerPaid: true, ...(paidAt && { buyerPaidDate: { value: paidAt } }) }),

    /** Checks that an account-deletion notice really came from eBay. */
    async verifyNotice(rawBody, header) {
      try {
        const { kid, signature } = JSON.parse(Buffer.from(header, 'base64').toString());
        if (!/^[\w-]{1,100}$/.test(kid)) return false;
        if (!keys.has(kid)) {
          const r = await request('eBay', `${api}/commerce/notification/v1/public_key/${kid}`, { fetchFn, headers: { Authorization: `Bearer ${await appToken()}` } });
          const body = r.key.replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s/g, '');
          keys.set(kid, `-----BEGIN PUBLIC KEY-----\n${body.match(/.{1,64}/g).join('\n')}\n-----END PUBLIC KEY-----`);
        }
        return crypto.verify('sha1', Buffer.from(rawBody), keys.get(kid), Buffer.from(signature, 'base64'));
      } catch { return false; }
    },
  };
}

export function mapOrder(o) {
  const to = o.fulfillmentStartInstructions?.[0]?.shippingStep?.shipTo ?? {};
  const a = to.contactAddress ?? {};
  return {
    id: o.orderId, legacyId: o.legacyOrderId ?? o.orderId, buyer: o.buyer?.username ?? '', createdAt: o.creationDate,
    shipBy: o.lineItems?.map((l) => l.lineItemFulfillmentInstructions?.shipByDate).filter(Boolean).sort()[0] ?? null,
    paid: o.orderPaymentStatus === 'PAID', paidAt: o.paymentSummary?.payments?.map((x) => x.paymentDate).filter(Boolean).sort().at(-1) ?? o.creationDate,
    cancel: o.cancelStatus?.cancelState === 'CANCELED' ? 'done' : (o.cancelStatus?.cancelState ?? 'NONE_REQUESTED') === 'NONE_REQUESTED' ? null : 'requested',
    shipTo: {
      name: to.fullName ?? '', line1: a.addressLine1 ?? '', line2: a.addressLine2 ?? '', city: a.city ?? '',
      state: a.stateOrProvince ?? '', zip: a.postalCode ?? '', country: a.countryCode ?? '', phone: to.primaryPhone?.phoneNumber ?? '',
    },
    lines: (o.lineItems ?? []).map((l) => ({
      lineId: l.lineItemId, sku: l.sku ?? '', title: l.title ?? '', qty: l.quantity, fulfilled: l.lineItemFulfillmentStatus === 'FULFILLED',
      // lineItemCost already covers the whole quantity
      revenue: Number(l.lineItemCost?.value ?? 0) + Number(l.deliveryCost?.shippingCost?.value ?? 0),
    })),
  };
}
