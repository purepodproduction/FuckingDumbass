import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/** Everything the owner can change from the Settings page. */
export const DEFAULTS = {
  storeName: 'Stockhand',
  // master switch, then one switch per job
  autopilot: true,
  autoResearch: true,
  autoSource: true,
  autoList: true,
  autoReprice: true,
  autoOrder: true,
  autoTracking: true,
  autoCustomers: true,
  // finding products
  niches: 'desk organizer, led strip light, pet grooming, phone stand, kitchen gadget, car accessories, garden tools, storage bins',
  referenceStores: '',
  minCost: 2,
  maxCost: 60,
  minStock: 20,
  sourcePerRun: 25,
  maxOverMarketPct: 15,
  allowOverseas: true,
  requireApproval: true,
  blockedWords:
    'nike, adidas, apple, iphone, airpods, disney, marvel, pokemon, lego, gucci, louis vuitton, chanel, rolex, supreme, ' +
    'nintendo, playstation, xbox, samsung, sony, dyson, yeti, stanley, harley, nfl, nba, mlb, hello kitty, barbie, tesla, ' +
    'replica, knife, taser, pepper spray, vape, e-cigarette, cbd, supplement, medicine, contact lens, laser pointer, airsoft',
  // pricing
  marginPct: 18,
  minProfit: 4,
  ebayFeePct: 13.6,
  avgSalesTaxPct: 8,
  adRatePct: 0,
  importCostPct: 0,
  // listing
  maxListings: 1000,
  listPerDay: 250,
  maxShownQty: 10,
  stockBuffer: 0,
  // ordering guard rails
  shipToCountries: 'US',
  minOrderProfit: 0,
  maxOrderCost: 100,
  maxDailySpend: 250,
  // customers
  autoCancelUnfillable: true,
  autoRefundMax: 25,
  maxDailyRefunds: 100,
  refundLostAfterDays: 45,
  // store terms, used to build the eBay policies and the public policy pages
  supportEmail: '',
  handlingDays: 3,
  returnDays: 30,
  // wholesaler price file
  feedUrl: '',
  feedMaxAgeHours: 72,
  // eBay account; the ids are filled in by the automatic setup
  locationPostalCode: '',
  policyShipUS: '',
  policyShipCN: '',
  policyPayment: '',
  policyReturn: '',
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS secrets (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products (
  sku TEXT PRIMARY KEY,
  supplier TEXT NOT NULL,
  supplier_pid TEXT NOT NULL,
  supplier_vid TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  images TEXT NOT NULL DEFAULT '[]',   -- supplier originals
  photos TEXT NOT NULL DEFAULT '[]',   -- our cleaned files
  print TEXT,                          -- fingerprint of the lead photo
  aspects TEXT NOT NULL DEFAULT '{}',
  cost REAL NOT NULL,
  shipping REAL NOT NULL DEFAULT 0,
  shipping_method TEXT NOT NULL DEFAULT '',
  shipping_checked TEXT,
  ship_from TEXT NOT NULL DEFAULT 'US',
  stock INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,          -- draft | ready | listed | error | ended
  note TEXT NOT NULL DEFAULT '',
  offer_id TEXT,
  listing_id TEXT,
  listed_price REAL,
  listed_qty INTEGER,
  listed_at TEXT,
  popularity INTEGER NOT NULL DEFAULT 0,
  ref_price REAL,
  found_by TEXT NOT NULL DEFAULT '',
  sync_failures INTEGER NOT NULL DEFAULT 0,
  synced_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (supplier, supplier_pid)
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  buyer TEXT,
  ship_to TEXT,
  created_at TEXT NOT NULL,
  ship_by TEXT,
  legacy_id TEXT,
  paid_at TEXT,
  refunded REAL NOT NULL DEFAULT 0,
  state TEXT NOT NULL DEFAULT 'open'   -- open | cancelled
);
CREATE TABLE IF NOT EXISTS order_lines (
  line_id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  purchase_id INTEGER NOT NULL UNIQUE REFERENCES purchases(id),
  sku TEXT NOT NULL,
  title TEXT NOT NULL,
  qty INTEGER NOT NULL,
  revenue REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS purchases (
  id INTEGER PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders(id),
  supplier TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | placing | review | placed | shipped | cancelled
  approved INTEGER NOT NULL DEFAULT 0,
  uncertain INTEGER NOT NULL DEFAULT 0,   -- 1 = the supplier may or may not have taken the order
  note TEXT NOT NULL DEFAULT '',
  supplier_order_id TEXT,
  cost REAL,
  fees REAL,
  placed_at TEXT,
  carrier TEXT,
  tracking TEXT,
  shipped_at TEXT
);
CREATE TABLE IF NOT EXISTS trends (
  key TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  price REAL,
  sold INTEGER NOT NULL DEFAULT 0,
  source TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  niche TEXT NOT NULL DEFAULT '',
  seen_at TEXT NOT NULL,
  used_at TEXT
);
CREATE TABLE IF NOT EXISTS cases (
  id TEXT PRIMARY KEY,              -- e.g. message:123, return:55
  kind TEXT NOT NULL,               -- message | return | missing | cancel
  ref TEXT NOT NULL,
  order_id TEXT,
  buyer TEXT,
  text TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,             -- acting | review | done
  outcome TEXT NOT NULL DEFAULT '',
  amount REAL NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  acted_at TEXT
);
CREATE TABLE IF NOT EXISTS feed_items (sku TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, at TEXT NOT NULL, level TEXT NOT NULL, area TEXT NOT NULL, message TEXT NOT NULL);
`;

export const now = () => new Date().toISOString();

export function openStore(file) {
  if (file !== ':memory:') {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    fs.closeSync(fs.openSync(file, 'a', 0o600)); // holds buyer addresses and tokens
  }
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  if (!db.prepare('PRAGMA table_info(orders)').all().some((c) => c.name === 'paid_at')) db.exec('ALTER TABLE orders ADD COLUMN paid_at TEXT');

  const cache = new Map();
  const prep = (sql) => cache.get(sql) ?? cache.set(sql, db.prepare(sql)).get(sql);
  const store = {
    db,
    all: (sql, ...a) => prep(sql).all(...a),
    get: (sql, ...a) => prep(sql).get(...a),
    run: (sql, ...a) => prep(sql).run(...a),
    tx(fn) {
      db.exec('BEGIN IMMEDIATE');
      try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
    },
    settings() {
      const out = { ...DEFAULTS };
      for (const { key, value } of store.all('SELECT * FROM settings')) if (key in DEFAULTS) out[key] = JSON.parse(value);
      return out;
    },
    /** Validates against the type of each default; throws on anything unknown or malformed. */
    saveSettings(patch) {
      const clean = {};
      for (const [k, v] of Object.entries(patch)) {
        if (!Object.hasOwn(DEFAULTS, k)) throw new Error(`Unknown setting "${k}"`);
        const type = typeof DEFAULTS[k];
        if (typeof v !== type) throw new Error(`"${k}" must be a ${type}`);
        if (type === 'number' && (!Number.isFinite(v) || v < 0)) throw new Error(`"${k}" must be zero or more`);
        clean[k] = v;
      }
      const s = { ...store.settings(), ...clean };
      if (s.ebayFeePct * (1 + s.avgSalesTaxPct / 100) + s.adRatePct + s.marginPct >= 95) {
        throw new Error('Fees plus margin leave nothing of the price. Lower the margin.');
      }
      if (s.feedUrl && !/^https:\/\//.test(s.feedUrl)) throw new Error('Feed address must start with https://');
      for (const [k, v] of Object.entries(clean)) {
        store.run('INSERT INTO settings VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', k, JSON.stringify(v));
      }
      return s;
    },
    secret(key, value) {
      if (value === undefined) {
        const row = store.get('SELECT value FROM secrets WHERE key = ?', key);
        return row ? JSON.parse(row.value) : null;
      }
      if (value === null) store.run('DELETE FROM secrets WHERE key = ?', key);
      else store.run('INSERT INTO secrets VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, JSON.stringify(value));
      return value;
    },
    log(level, area, message) {
      store.run('INSERT INTO events (at, level, area, message) VALUES (?, ?, ?, ?)', now(), level, area, String(message).slice(0, 600));
      store.run('DELETE FROM events WHERE id < (SELECT MAX(id) FROM events) - 5000');
    },
  };
  return store;
}
