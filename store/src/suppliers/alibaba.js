import { ApiError, OutOfStock } from '../http.js';
import { createIop, countryName, list, num, phoneOf, stateName, yes } from './iop.js';

const HOST = 'https://openapi-api.alibaba.com';

/** Alibaba.com wholesale. Only items with a minimum order of one are used, because each eBay sale is bought singly. */
export function createAlibaba({ cfg, store, fetchFn, gap }) {
  const iop = createIop({ name: 'Alibaba', id: 'alibaba', host: HOST, authUrl: 'https://openapi-auth.alibaba.com/oauth/authorize', app: cfg.alibaba, publicUrl: cfg.publicUrl, store, fetchFn, gap });

  async function call(path, params, method = 'POST') {
    const flat = Object.fromEntries(Object.entries(params).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]));
    return iop.send(`${HOST}/rest${path}`, { access_token: await iop.session() }, flat, { path, method });
  }
  /** Product lookups nest their own status inside `result`. */
  async function lookup(what, key, params) {
    const r = (await call(`/eco/buyer/product/${what}`, { [key]: params }, 'GET'))?.result;
    if (String(r?.result_code ?? r?.code) !== '200') throw new ApiError(`Alibaba: ${r?.result_msg || r?.message || 'no answer'}`);
    return r.result_data ?? r.data;
  }

  // The variant id also remembers which warehouse the stock and the shipping price belong to.
  const split = (vid) => { const [skuId, from] = vid.split('|'); return { skuId, from }; };

  async function product(pid, country = 'US') {
    const [p, inv] = await Promise.all([
      lookup('description', 'query_req', { product_id: Number(pid), country, ship_to_country: country, language: 'en-US', currency: 'USD' }),
      lookup('inventory', 'inv_req', { product_id: Number(pid), ship_to: country }),
    ]);
    if (!p) throw new ApiError('Alibaba: product not found');
    const stock = new Map();
    for (const place of list(inv)) for (const i of list(place.inventory_list)) stock.set(`${i.sku_id}|${place.shipping_from}`, Number(i.inventory_count) || 0);
    const live = p.status === 'PRODUCT_ONLINE' && !yes(p.is_country_risk) && !yes(p.is_inquiry) && !(Number(p.min_order_quantity) > 1);
    return { p, stock, live, skus: list(p.skus) };
  }
  /** What one order of `qty` really costs: the quantity price, or the account's own cost price if that is higher. */
  function priceOf(k, qty = 1) {
    const tier = list(k.ladder_price).find((t) => Number(t.min_quantity) <= qty && (Number(t.max_quantity) < 0 || Number(t.max_quantity) >= qty));
    if (!tier || tier.currency !== 'USD') return NaN;
    const own = !k.cost_price_currency || k.cost_price_currency === 'USD' ? num(k.cost_discount_price) : NaN;
    return Math.max(num(tier.price), own || 0);
  }
  const best = (rows, country) => {
    const ok = list(rows).map((o) => ({ method: o.vendor_code, price: o.fee?.currency === 'USD' ? num(o.fee.amount) : NaN, days: Number(String(o.delivery_time).split(/\D+/).filter(Boolean).at(-1)) || 99, kind: o.solution_biz_type }))
      .filter((o) => o.method && o.price >= 0 && o.kind !== 'distributionWaybill') // those need a label you made yourself
      .sort((a, b) => a.price - b.price || a.days - b.days);
    if (!ok.length) throw new ApiError(`Alibaba: no shipping to ${countryName(country)}`);
    return ok[0];
  };
  const estimate = async (pid, from, country = 'US') => best((await call('/shipping/freight/calculate', { destination_country: country, product_id: pid, quantity: 1, dispatch_location: from })).value, country);
  const find = (skus, id) => skus.find((k) => String(k.sku_id) === id);

  return {
    name: 'Alibaba', canOrder: true,
    ready: iop.ready, configured: iop.configured, consentUrl: iop.consentUrl, connect: iop.connect,
    async search(keyword, s, { page = 1, size = 50 } = {}) {
      const r = await lookup('search', 'param0', { keyword, index: page, size, shipToCountry: 'US', language: 'en', currency: 'USD', searchScope: 'dropshipping', ...(s.allowOverseas ? {} : { shipFrom: 'US' }) });
      // Alibaba gives no sales figures, so its own order stands and eBay's numbers decide what is popular.
      return list(r?.products).map((x) => ({ pid: String(x.product_id), title: x.title ?? '', cost: num(x.price), image: x.image?.main_image ?? '', sold: 0 }));
    },
    async details(pid, s) {
      const { p, stock, live, skus } = await product(pid);
      if (Number(p.min_order_quantity) > 1) throw new ApiError('Alibaba: sold in bulk only');
      const pool = live ? [...stock].map(([vid, n]) => ({ vid, n, ...split(vid), k: find(skus, split(vid).skuId) }))
        .filter((o) => o.n > 0 && o.k && priceOf(o.k) > 0 && (o.from === 'US' || s.allowOverseas))
        .sort((a, b) => (b.from === 'US') - (a.from === 'US') || b.n - a.n) : [];
      if (!pool.length) throw new OutOfStock('Alibaba: nothing in stock that fits your warehouse rule');
      const { vid, n, from, k } = pool[0];
      const ship = await estimate(pid, from);
      const aspects = {};
      for (const a of list(k.sku_attr_list)) {
        const name = String(a.attr_name_desc ?? '').trim(), v = String(a.attr_value_desc ?? '').trim();
        if (name && v && name.length <= 65 && v.length <= 65 && !/[^\x20-\x7e]/.test(name + v)) aspects[name] = v;
      }
      return {
        pid, vid, title: p.title ?? '', description: p.description ?? '', category: p.category ?? '',
        images: [...new Set([k.image, p.main_image, ...list(p.images)].filter(Boolean).map((u) => u.replace(/^(http:)?\/\//, 'https://').replace(/\.(jpe?g|png)_\d+x\d+.*$/i, '.$1')))],
        cost: priceOf(k), shipping: ship.price, shippingMethod: ship.method, stock: n, shipFrom: from === 'US' ? 'US' : 'CN', aspects, variant: Object.values(aspects).join(' '),
      };
    },
    async refresh(row) {
      const { skuId, from } = split(row.supplier_vid);
      const { stock, live, skus } = await product(row.supplier_pid);
      const k = find(skus, skuId);
      if (!live || !k) return { cost: row.cost, stock: 0 };
      const out = { cost: priceOf(k), stock: stock.get(row.supplier_vid) ?? 0 };
      if (row.shipping_checked && Date.now() - Date.parse(row.shipping_checked) < 864e5) return out;
      const ship = await estimate(row.supplier_pid, from);
      return { ...out, shipping: ship.price, shippingMethod: ship.method };
    },
    async quote(line, to) {
      const { skuId, from } = split(line.vid);
      const { p, stock, live, skus } = await product(line.pid, to.country);
      const k = find(skus, skuId);
      if (!live || !k || (stock.get(line.vid) ?? 0) < line.qty) throw new OutOfStock(`Alibaba: out of stock: ${line.title}`);
      const ship = best((await call('/order/freight/calculate', {
        e_company_id: p.eCompanyId, destination_country: to.country, dispatch_location: from,
        logistics_product_list: [{ product_id: Number(line.pid), quantity: line.qty, sku_id: Number(skuId) }],
        address: { address: to.line1, zip: to.zip, city: { name: to.city }, province: { code: to.state, name: stateName(to) }, country: { code: to.country, name: countryName(to.country) } },
      })).value, to.country);
      if (!(priceOf(k, line.qty) > 0)) throw new ApiError('Alibaba: no usable price for this quantity');
      return { total: priceOf(k, line.qty) * line.qty + ship.price, method: ship.method };
    },
    /** Alibaba takes the order and the money in two steps. Once the order exists its id is always returned, paid or not. */
    async order(ref, line, to, quote) {
      const { skuId, from } = split(line.vid);
      const made = (await call('/buynow/order/create', {
        channel_refer_id: ref, remark: 'Dropshipping order. Please do not include invoices or advertising.',
        product_list: [{ product_id: Number(line.pid), sku_id: skuId, quantity: String(line.qty) }],
        logistics_detail: {
          carrier_code: quote.method, dispatch_location: from,
          shipment_address: {
            address: to.line1, alternate_address: to.line2, city: to.city, province: stateName(to), province_code: to.state, zip: to.zip,
            country: countryName(to.country), country_code: to.country, contact_person: to.name, telephone: { country: '+1', area: '', number: phoneOf(to) },
          },
        },
      })).value;
      if (!made?.trade_id) throw new ApiError('Alibaba: order refused');
      const id = String(made.trade_id);
      const unpaid = (why) => ({ id, warning: `Alibaba has order ${id}, but it is not confirmed as paid: ${why} Open it on Alibaba to pay or cancel it.` });
      try {
        // Taxes and duties are only known now, so compare before any money moves.
        const { total_amount: total } = (await call('/alibaba/order/get', { e_trade_id: id })).value;
        if (total?.currency !== 'USD' || !(num(total.amount) <= quote.total * 1.02 + 0.01)) return unpaid(`Alibaba asks ${total?.amount} ${total?.currency}, the quote was $${quote.total.toFixed(2)}.`);
        const paid = (await call('/alibaba/dropshipping/order/pay', { param_order_pay_request: { order_id_list: [id], payment_method: cfg.alibaba.payment } })).value;
        return ['PAY_SUCCESS', 'PAYING'].includes(paid?.status) ? { id } : unpaid(`${paid?.reason_message || paid?.status || 'payment was not confirmed'}.`);
      } catch (e) { return unpaid(`${e.message}.`); }
    },
    async track(id) {
      const { trade_status: status } = (await call('/alibaba/order/get', { e_trade_id: id })).value ?? {};
      if (!status) throw new ApiError('Alibaba: order status is missing');
      if (status === 'trade_close') return { tracking: null, carrier: '', cancelled: true };
      if (/^(unpay|to_be_audited|undeliver|paying|paid|captured|relating)$/.test(status)) return { tracking: null, carrier: '', cancelled: false, unpaid: status === 'unpay' };
      const parcel = list((await call('/order/logistics/tracking/get', { trade_id: id })).tracking_list).find((t) => t.tracking_number);
      if (parcel) return { tracking: parcel.tracking_number, carrier: parcel.carrier ?? '', cancelled: false };
      const v = list((await call('/order/logistics/query', { trade_id: id, data_select: 'logistic_order' })).value?.shipping_order_list).find((x) => x.voucher?.tracking_number)?.voucher;
      return { tracking: v?.tracking_number ?? null, carrier: v?.service_provider ?? '', cancelled: false };
    },
  };
}
