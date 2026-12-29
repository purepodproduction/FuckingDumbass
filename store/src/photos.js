import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

/** Turns supplier pictures into plain product photos: square, centred, on pure white. */
const SIDE = 1600, INNER = 1440, MIN_SIDE = 500, MAX_BYTES = 15e6, MAX_LOOK = 10, MAX_KEEP = 6;
const LIGHT = 225;

async function load(url, fetchFn) {
  if (url.startsWith('data:image/svg+xml,')) return Buffer.from(decodeURIComponent(url.slice(19))); // demo pictures
  if (!url.startsWith('https://')) throw new Error('not https');
  const res = await fetchFn(url, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (Number(res.headers.get('content-length')) > MAX_BYTES) throw new Error('too large');
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_BYTES) throw new Error('too large');
  return buf;
}

/** How much of the outer frame is one light, neutral colour. 1 = studio shot, low = clutter, borders or a collage. */
async function backdrop(img) {
  const N = 100;
  const { data } = await img.clone().resize(N, N, { fit: 'fill' }).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  let light = 0, total = 0;
  const seen = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3) continue;
    const i = (y * N + x) * 3, hi = Math.max(data[i], data[i + 1], data[i + 2]), lo = Math.min(data[i], data[i + 1], data[i + 2]);
    total++;
    if (lo >= LIGHT && hi - lo <= 14) { light++; seen.push(lo); }
  }
  seen.sort((a, b) => a - b);
  return { clean: light / total, level: seen[Math.floor(seen.length / 4)] ?? 255 };
}

/** 64-bit fingerprint that survives resizing and recompression. */
async function fingerprint(img) {
  const { data } = await img.clone().greyscale().resize(9, 8, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  let bits = '';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += data[y * 9 + x] > data[y * 9 + x + 1] + 2 ? '1' : '0';
  return BigInt(`0b${bits}`).toString(16).padStart(16, '0');
}
export function distance(a, b) {
  if (!a || !b) return 64;
  let n = 0;
  for (let x = BigInt(`0x${a}`) ^ BigInt(`0x${b}`); x; x &= x - 1n) n++;
  return n;
}

export function createPhotos({ dir, fetchFn = fetch }) {
  return {
    dir,
    /** Returns {files, print}. Throws when no picture is good enough to lead a listing. */
    async prepare(sku, urls) {
      const good = [];
      for (const [order, url] of urls.slice(0, MAX_LOOK).entries()) {
        if (good.length >= MAX_KEEP) break;
        try {
          const img = sharp(await load(url, fetchFn), { limitInputPixels: 60e6 }).rotate().flatten({ background: '#fff' });
          const meta = await img.metadata();
          if (Math.min(meta.width, meta.height) < MIN_SIDE && meta.format !== 'svg') continue;
          const { clean, level } = await backdrop(img);
          if (clean < 0.9) continue; // busy background, printed border or text at the edges
          // Lift the off-white backdrop to pure white; products keep their own colours apart from that small lift.
          const lifted = level < 254 ? img.linear(255 / level, 0) : img;
          const flat = await lifted.png().toBuffer();
          const cut = await sharp(flat).trim({ background: '#fff', threshold: 12 }).toBuffer({ resolveWithObject: true });
          if (cut.info.width < 60 || cut.info.height < 60) continue; // an empty picture
          const print = await fingerprint(sharp(cut.data));
          if (good.some((g) => distance(g.print, print) <= 3)) continue; // same picture twice
          good.push({ order, clean, print, data: cut.data });
        } catch { /* unreadable picture: try the next one */ }
      }
      if (!good.length) throw new Error('no clean product photo');
      // The supplier's own first choice leads unless a later one is clearly cleaner.
      good.sort((a, b) => b.clean - b.order * 0.01 - (a.clean - a.order * 0.01));
      await fs.mkdir(dir, { recursive: true });
      const files = [];
      for (const g of good) {
        const fitted = await sharp(g.data).resize(INNER, INNER, { fit: 'inside', withoutEnlargement: false }).toBuffer();
        const jpg = await sharp({ create: { width: SIDE, height: SIDE, channels: 3, background: '#fff' } }).composite([{ input: fitted, gravity: 'centre' }]).sharpen({ sigma: 0.6 }).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
        const name = `${sku}-${crypto.createHash('sha256').update(jpg).digest('hex').slice(0, 12)}.jpg`;
        await fs.writeFile(path.join(dir, name), jpg);
        files.push(name);
      }
      return { files, print: good[0].print };
    },
    async remove(files) { for (const f of files) await fs.rm(path.join(dir, path.basename(f)), { force: true }); },
  };
}
