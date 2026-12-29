import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function loadConfig(env = process.env) {
  const file = path.join(ROOT, '.env');
  if (env === process.env && fs.existsSync(file)) process.loadEnvFile(file);
  const mode = env.MODE || 'demo';
  if (!['demo', 'live'].includes(mode)) throw new Error(`MODE must be "demo" or "live", not "${mode}"`);
  const cfg = {
    mode,
    port: Number(env.PORT || 8080),
    host: env.HOST || '127.0.0.1',
    adminPassword: env.ADMIN_PASSWORD || '',
    publicUrl: (env.PUBLIC_URL || '').replace(/\/+$/, ''),
    dataDir: env.DATA_DIR || path.join(ROOT, 'data'),
    ebay: {
      sandbox: env.EBAY_ENV === 'sandbox',
      clientId: env.EBAY_CLIENT_ID || '',
      clientSecret: env.EBAY_CLIENT_SECRET || '',
      ruName: env.EBAY_RUNAME || '',
      verificationToken: env.EBAY_VERIFICATION_TOKEN || '',
    },
    aliexpress: { appKey: env.ALIEXPRESS_APP_KEY || '', appSecret: env.ALIEXPRESS_APP_SECRET || '' },
    alibaba: { appKey: env.ALIBABA_APP_KEY || '', appSecret: env.ALIBABA_APP_SECRET || '', payment: env.ALIBABA_PAYMENT || 'CREDIT_CARD' },
  };
  const exposed = !['127.0.0.1', 'localhost', '::1'].includes(cfg.host);
  if ((mode === 'live' || exposed) && cfg.adminPassword.length < 12) {
    throw new Error('Set ADMIN_PASSWORD (12+ characters) before running live or on a public address.');
  }
  return cfg;
}
