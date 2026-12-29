import crypto from 'node:crypto';
import { request, ApiError, sleep } from '../http.js';

/** What AliExpress and Alibaba.com share: request signing, sign-in and response quirks. */

export const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : NaN; };
/** Lists sometimes arrive wrapped as {some_name: [...]}; hand back the plain list. */
export const list = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? list(Object.values(v).find((x) => Array.isArray(x)) ?? []) : []);
export const yes = (v) => String(v) === 'true';

export function sign(secret, params, path = '') {
  const base = path + Object.keys(params).filter((k) => params[k] != null).sort().map((k) => k + params[k]).join('');
  return crypto.createHmac('sha256', secret).update(base, 'utf8').digest('hex').toUpperCase();
}

const STATES = Object.fromEntries(`AL Alabama,AK Alaska,AZ Arizona,AR Arkansas,CA California,CO Colorado,CT Connecticut,DE Delaware,DC District of Columbia,FL Florida,GA Georgia,HI Hawaii,ID Idaho,IL Illinois,IN Indiana,IA Iowa,KS Kansas,KY Kentucky,LA Louisiana,ME Maine,MD Maryland,MA Massachusetts,MI Michigan,MN Minnesota,MS Mississippi,MO Missouri,MT Montana,NE Nebraska,NV Nevada,NH New Hampshire,NJ New Jersey,NM New Mexico,NY New York,NC North Carolina,ND North Dakota,OH Ohio,OK Oklahoma,OR Oregon,PA Pennsylvania,RI Rhode Island,SC South Carolina,SD South Dakota,TN Tennessee,TX Texas,UT Utah,VT Vermont,VA Virginia,WA Washington,WV West Virginia,WI Wisconsin,WY Wyoming`.split(',').map((x) => [x.slice(0, 2), x.slice(3)]));
/** eBay gives "TX"; these suppliers want "Texas". */
export const stateName = (to) => (to.country === 'US' && STATES[to.state.toUpperCase()]) || to.state;
export const countryName = (code) => new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
/** National number without the +1 that eBay sometimes includes. */
export const phoneOf = (to) => (to.phone ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');

export function createIop({ name, id, host, authUrl, app, publicUrl, store, fetchFn = fetch, gap = 250 }) {
  const { appKey, appSecret } = app;
  const key = `${id}Token`;
  let queue = Promise.resolve();
  const throttled = (fn) => { const p = queue.then(fn); queue = p.catch(() => {}).then(() => sleep(gap)); return p; };

  async function send(url, system, params, { path = '', method = 'POST' } = {}) {
    const sys = { app_key: appKey, sign_method: 'sha256', timestamp: String(Date.now()), ...system };
    sys.sign = sign(appSecret, { ...sys, ...params }, path);
    // Buyer details only ever go in a POST body, so they never end up in a URL log.
    const get = method === 'GET';
    const data = await throttled(() => request(name, `${url}?${new URLSearchParams(get ? { ...sys, ...params } : sys)}`, {
      method, fetchFn, ...(get ? {} : { headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' }, body: new URLSearchParams(params).toString() }),
    }));
    const err = data?.error_response ?? (data?.code != null && !['0', '200'].includes(String(data.code)) ? data : null);
    if (err) throw new ApiError(`${name}: ${err.sub_msg || err.msg || err.message || err.code}`, { body: err });
    return data;
  }
  const saveToken = (d) => {
    if (!d?.access_token) throw new ApiError(`${name} did not return an access token`);
    store.secret(key, { access: d.access_token, refresh: d.refresh_token, until: Number(d.expire_time) || Date.now() + Number(d.expires_in) * 1000 });
  };
  const tokenCall = async (path, params) => saveToken(await send(`${host}/rest${path}`, {}, params, { path }));

  return {
    send,
    configured: Boolean(appKey && appSecret),
    ready: () => Boolean(appKey && appSecret && store.secret(key)),
    consentUrl: (state) => `${authUrl}?${new URLSearchParams({ response_type: 'code', force_auth: 'true', client_id: appKey, redirect_uri: `${publicUrl}/connect/${id}`, state })}`,
    connect: (code) => tokenCall('/auth/token/create', { code }),
    async session() {
      const t = store.secret(key);
      if (!t) throw new ApiError(`${name} is not connected. Open Settings and connect your account.`);
      if (t.until > Date.now() + 864e5) return t.access;
      try { await tokenCall('/auth/token/refresh', { refresh_token: t.refresh }); } catch (e) { if (t.until < Date.now()) throw e; }
      return store.secret(key).access;
    },
  };
}
