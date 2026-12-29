export class ApiError extends Error {
  constructor(message, { status = 0, body = null } = {}) { super(message); this.status = status; this.body = body; }
}

/** fetch + JSON with a timeout. Only GETs are retried: repeating a write could buy or list twice. */
export async function request(name, url, { method = 'GET', headers = {}, body, fetchFn = fetch, timeout = 30000 } = {}) {
  const tries = method === 'GET' ? 3 : 1;
  for (let i = 1; ; i++) {
    let res, text;
    try {
      res = await fetchFn(url, { method, headers, body, signal: AbortSignal.timeout(timeout) });
      text = await res.text();
    } catch (e) {
      if (i < tries) { await sleep(500 * i); continue; }
      throw new ApiError(`${name} could not be reached (${e.cause?.code || e.name})`);
    }
    if (i < tries && (res.status === 429 || res.status >= 500)) { await sleep(1500 * i); continue; }
    let data = null;
    if (text) try { data = JSON.parse(text); } catch { data = text; }
    if (!res.ok) {
      const err = data?.errors?.[0];
      const why = err?.longMessage || err?.message || data?.error_description || data?.message || `HTTP ${res.status}`;
      throw new ApiError(`${name}: ${why}`, { status: res.status, body: data });
    }
    return data;
  }
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/** Raised only when the supplier has clearly said it cannot supply the item. */
export class OutOfStock extends ApiError {}
