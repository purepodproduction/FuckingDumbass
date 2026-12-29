import { request } from './http.js';
import { blockedWord, toText } from './content.js';

/** Best sellers from another online shop (most run on Shopify, which publishes its catalogue as JSON). */
export async function shopBestSellers(domain, fetchFn = fetch) {
  if (!/^(?!\d+(\.\d+){3}$)[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(domain)) throw new Error(`"${domain}" is not a store address. Use a form like example.com`);
  let data = null;
  for (const path of ['/collections/best-sellers/products.json', '/collections/bestsellers/products.json', '/products.json']) {
    try { data = await request(domain, `https://${domain}${path}?limit=50`, { fetchFn }); } catch { continue; }
    if (data?.products?.length) break;
  }
  if (!data?.products?.length) throw new Error(`${domain} does not publish a product list this app can read`);
  return data.products.map((p, i) => ({
    // drop the shop's own brand so the search looks for the kind of product, not the brand
    title: toText(p.title).replace(new RegExp(String(p.vendor || '\u0000').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '').trim(),
    price: Number(p.variants?.[0]?.price) || null,
    sold: 0, rank: i, url: `https://${domain}/products/${p.handle}`,
  })).filter((p) => p.title);
}

export const usable = (rows, s) => rows.filter((r) => !blockedWord(r.title, s.blockedWords));
