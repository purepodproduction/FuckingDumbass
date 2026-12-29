import { ApiError, OutOfStock } from '../http.js';
import { createIop, countryName, list, num, phoneOf, stateName } from './iop.js';

const HOST = 'https://api-sg.aliexpress.com';

export function createAliExpress({ cfg, store, fetchFn, gap }) {
  const iop = createIop({ name: 'AliExpress', id: 'aliexpress', host: HOST, authUrl: `${HOST}/oauth/authorize`, app: cfg.aliexpress, publicUrl: cfg.publicUrl, store, fetchFn, gap });
  async function call(method, params) {
    const data = await iop.send(`${HOST}/sync`, { method, session: await iop.session(), format: 'json', simplify: 'true' }, params);
    return data[`${method.replaceAll('.', '_')}_response`] ?? Object.values(data).find((v) => v && typeof v === 'object') ?? data;
  }

  const splitVid = (vid) => { const i = vid.indexOf('|'); return { skuId: vid.slice(0, i), skuAttr: vid.slice(i + 1) }; };
  const stockOf = (k) => Number(k.sku_available_stock ?? k.s_k_u_available_stock ?? k.ipm_sku_stock ?? 0);
  const priceOf = (k) => num(k.offer_sale_price ?? k.sku_price);
  const idOf = (k) => String(k.sku_id ?? '');
  const attrOf = (k) => String(k.sku_attr ?? k.id ?? '');
  const props = (k) => list(k.ae_sku_property_dtos ?? k.aeop_s_k_u_propertys);
  const fromUS = (k) => props(k).some((p) => /ships? from/i.test(p.sku_property_name ?? '') && /united states|^us$/i.test(p.property_value_definition_name || p.sku_property_value || ''));

  async function product(pid, country = 'US') {
    const r = await call('aliexpress.ds.product.get', { product_id: pid, ship_to_country: country, target_currency: 'USD', target_language: 'EN' });
    if (!r?.result) throw new ApiError(`AliExpress: ${r?.rsp_msg || 'product not found'}`);
    return { p: r.result, skus: list(r.result.ae_item_sku_info_dtos) };
  }
  async function freight(pid, skuId, qty, country = 'US') {
    const r = await call('aliexpress.ds.freight.query', { queryDeliveryReq: JSON.stringify({ productId: String(pid), selectedSkuId: skuId, quantity: String(qty), shipToCountry: country, language: 'en_US', locale: 'en_US', currency: 'USD' }) });
    const opts = list(r?.result?.delivery_options).filter((o) => String(o.tracking) !== 'false') // no tracking, no eBay protection
      .map((o) => ({ method: o.code, price: String(o.free_shipping) === 'true' ? 0 : num(o.shipping_fee_cent), days: Number(o.max_delivery_days) || 99, from: o.ship_from_country }))
      .filter((o) => o.method && o.price >= 0).sort((a, b) => a.price - b.price || a.days - b.days);
    if (!opts.length) throw new ApiError(`AliExpress: no tracked shipping to ${countryName(country)}`);
    return opts[0];
  }

  return {
    name: 'AliExpress', canOrder: true,
    ready: iop.ready, configured: iop.configured, consentUrl: iop.consentUrl, connect: iop.connect,
    async search(keyword, s, { page = 1, size = 50 } = {}) {
      const r = await call('aliexpress.ds.text.search', { keyWord: keyword, local: 'en_US', countryCode: 'US', currency: 'USD', pageSize: size, pageIndex: page, sortBy: 'orders,desc' });
      return list(r?.data?.products ?? r?.products).map((x) => ({
        pid: String(x.itemId ?? x.item_id), title: x.title ?? '', cost: num(x.targetSalePrice ?? x.salePrice), image: String(x.itemMainPic ?? '').replace(/^\/\//, 'https://'), sold: parseInt(String(x.orders ?? 0).replace(/[^\d]/g, ''), 10) || 0,
      }));
    },
    async details(pid, s) {
      const { p, skus } = await product(pid);
      const pool = skus.filter((k) => stockOf(k) > 0 && priceOf(k) > 0 && (s.allowOverseas || fromUS(k)));
      if (!pool.length) throw new OutOfStock('AliExpress: nothing in stock that fits your warehouse rule');
      // US stock first, then the best stocked option
      const k = pool.sort((a, b) => fromUS(b) - fromUS(a) || stockOf(b) - stockOf(a))[0];
      const ship = await freight(pid, idOf(k), 1);
      const aspects = {};
      for (const a of list(p.ae_item_properties)) {
        const name = a.attr_name, v = String(a.attr_value ?? '').trim();
        if (!name || !v || /[^\x20-\x7e]/.test(name + v) || name.length > 65 || v.length > 65 || Object.keys(aspects).length >= 20) continue;
        if (/^brand name$/i.test(name)) { if (!/^(none|no|noenname)/i.test(v)) aspects.Brand = v; } else if (!/origin|certification|chemical|choice/i.test(name)) aspects[name] = v;
      }
      const picked = props(k).filter((x) => !/ships? from/i.test(x.sku_property_name ?? ''));
      for (const x of picked) aspects[x.sku_property_name] = String(x.property_value_definition_name || x.sku_property_value).slice(0, 65);
      const images = [picked.find((x) => x.sku_image)?.sku_image, ...String(p.ae_multimedia_info_dto?.image_urls ?? '').split(';')];
      return {
        pid, vid: `${idOf(k)}|${attrOf(k)}`, title: p.ae_item_base_info_dto?.subject ?? '', description: p.ae_item_base_info_dto?.detail ?? '', category: '',
        images: [...new Set(images.filter(Boolean).map((u) => u.replace(/^http:/, 'https:')))], cost: priceOf(k), shipping: ship.price, shippingMethod: ship.method,
        stock: stockOf(k), shipFrom: fromUS(k) || ship.from === 'US' ? 'US' : 'CN', aspects, variant: picked.map((x) => aspects[x.sku_property_name]).join(' '),
      };
    },
    async refresh(row) {
      const { skuId, skuAttr } = splitVid(row.supplier_vid);
      const { skus } = await product(row.supplier_pid);
      const k = skus.find((x) => idOf(x) === skuId && attrOf(x) === skuAttr);
      if (!k) return { cost: row.cost, stock: 0 };
      if (row.shipping_checked && Date.now() - Date.parse(row.shipping_checked) < 864e5) return { cost: priceOf(k), stock: stockOf(k) };
      const ship = await freight(row.supplier_pid, skuId, 1);
      return { cost: priceOf(k), stock: stockOf(k), shipping: ship.price, shippingMethod: ship.method };
    },
    async quote(line, to) {
      const { skuId, skuAttr } = splitVid(line.vid);
      const { skus } = await product(line.pid, to.country);
      const k = skus.find((x) => idOf(x) === skuId && attrOf(x) === skuAttr);
      if (!k || stockOf(k) < line.qty) throw new OutOfStock(`AliExpress: out of stock: ${line.title}`);
      const ship = await freight(line.pid, skuId, line.qty, to.country);
      return { total: priceOf(k) * line.qty + ship.price, method: ship.method };
    },
    async order(ref, line, to, quote) {
      const r = await call('aliexpress.ds.order.create', {
        ds_extend_request: JSON.stringify({ payment: { pay_currency: 'USD', try_to_pay: 'true' } }),
        param_place_order_request4_open_api_d_t_o: JSON.stringify({
          out_order_id: ref,
          logistics_address: { address: to.line1, address2: to.line2, city: to.city, province: stateName(to), zip: to.zip, country: to.country, contact_person: to.name, full_name: to.name, mobile_no: phoneOf(to), phone_country: '+1', locale: 'en_US' },
          product_items: [{ product_id: Number(line.pid), product_count: line.qty, sku_attr: splitVid(line.vid).skuAttr, logistics_service_name: quote.method, order_memo: 'Dropshipping order. Please do not include invoices or advertising.' }],
        }),
      });
      const res = r?.result ?? r;
      const id = list(res?.order_list)[0];
      if (String(res?.is_success) !== 'true' || !id) throw new ApiError(`AliExpress: ${res?.error_msg || res?.error_code || 'order refused'}`);
      return { id: String(id) };
    },
    async track(id) {
      const o = (await call('aliexpress.trade.ds.order.get', { single_order_query: JSON.stringify({ order_id: Number(id) }) }))?.result;
      const ship = list(o?.logistics_info_list)[0];
      return {
        tracking: ship?.logistics_no || null, carrier: ship?.logistics_service || '', cancelled: /CANCEL|CLOSED/i.test(o?.order_status ?? ''),
        unpaid: o?.order_status === 'PLACE_ORDER_SUCCESS',
      };
    },
  };
}
