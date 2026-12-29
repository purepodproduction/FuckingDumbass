/** Turns raw supplier text into something eBay accepts. */

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const toText = (html) =>
  String(html ?? '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<(br|\/p|\/div|\/li|\/tr|\/h\d)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => { try { return String.fromCodePoint(+n); } catch { return ' '; } })
    .replace(/&(\w+);/g, (m, n) => ENTITIES[n] ?? ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n\s*/g, '\n')
    .trim();

export const escapeHtml = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const FILLER = /\b(hot sale|best seller|free shipping|drop ?ship(ping)?|wholesale|amazon|aliexpress|cross-?border|new arrival|high quality|20\d\d new|factory direct)\b/gi;

/** eBay titles are capped at 80 characters; cut on a word boundary. */
export function makeTitle(raw) {
  let t = toText(raw).replace(FILLER, ' ').replace(/[!*~^<>|\u{1F000}-\u{1FFFF}]/gu, ' ').replace(/\s+/g, ' ').trim();
  const seen = new Set();
  t = t.split(' ').filter((w) => {
    const k = w.toLowerCase();
    if (k.length > 3 && seen.has(k)) return false;
    seen.add(k);
    return true;
  }).join(' ');
  if (t.length > 80) t = t.slice(0, 81).replace(/\s+\S*$/, '').slice(0, 80);
  return t.replace(/[\s,\-/&]+$/, '');
}

/** eBay bans links, emails and phone numbers that take buyers off site. */
export function makeDescription(title, raw, s) {
  const lines = toText(raw)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 2 && !/https?:|www\.|@\w+\.|whats ?app|\+?\d[\d\s().-]{9,}\d/i.test(l))
    .slice(0, 40);
  const items = lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('');
  return `<h2>${escapeHtml(title)}</h2>${items ? `<ul>${items}</ul>` : ''}` +
    `<h3>Shipping</h3><p>Brand new. Ships within ${s.handlingDays} business days with tracking. See the delivery estimate above.</p>` +
    `<h3>Returns</h3><p>${s.returnDays}-day returns. Start a return from your eBay purchases. Faulty or wrong items are refunded in full.</p>` +
    '<h3>Questions</h3><p>Message us through eBay and we will help.</p>';
}

/** First blocked word found as a whole word, or null. */
export function blockedWord(text, list) {
  const hay = ` ${toText(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `;
  for (const w of list.split(',')) {
    const needle = w.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (needle && (hay.includes(` ${needle} `) || hay.includes(` ${needle}s `))) return needle;
  }
  return null;
}

const NOISE = new Set('the and for with from new set pack pcs pc piece pieces inch inches cm mm ft oz lb black white blue red green pink gray grey purple gold silver small large medium mini free shipping hot sale 2024 2025 2026 2027 us usa'.split(' '));
export const keyWords = (title) =>
  toText(title).toLowerCase().replace(/[^a-z ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !NOISE.has(w));
/** "NEW 2-Pack Bamboo Desk Organizer w/ Drawers, Black" -> "bamboo desk organizer drawers" */
export const searchPhrase = (title) => [...new Set(keyWords(title))].slice(0, 5).join(' ');
/** Share of the reference's words that also appear in the candidate, 0..1 */
export function similarity(reference, candidate) {
  const want = searchPhrase(reference).split(' ').filter(Boolean);
  const stem = (w) => w.replace(/s$/, '');
  const have = new Set(keyWords(candidate).map(stem));
  return want.length ? want.filter((w) => have.has(stem(w))).length / want.length : 0;
}

/** Same product under a different wording? Colours, sizes and pack counts are ignored on purpose: eBay counts those as duplicates too. */
export function sameProduct(a, b) {
  const stem = (t) => new Set(keyWords(t).map((w) => w.replace(/s$/, '')));
  const x = stem(a), y = stem(b);
  if (!x.size || !y.size) return makeTitle(a).toLowerCase() === makeTitle(b).toLowerCase();
  const both = [...x].filter((w) => y.has(w)).length;
  return both / (x.size + y.size - both) >= 0.8 || (Math.min(x.size, y.size) >= 4 && both === Math.min(x.size, y.size));
}
