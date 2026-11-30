import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function loadEnvFiles({ existsSync = fs.existsSync, load = dotenv.config } = {}) {
  const candidates = [
    path.resolve(__dirname, '../../../.env'),
    path.resolve(__dirname, '../../.env'),
  ];

  for (const envPath of candidates) {
    if (existsSync(envPath)) {
      load({ path: envPath });
    }
  }
}

loadEnvFiles();

const DEFAULT_FRONTEND_URLS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://voicedin2.onrender.com',
  'https://voicedin.lat',
  'https://www.voicedin.lat',
].join(',');

const INSECURE_JWT_PLACEHOLDERS = new Set([
  'dev-secret-change-me',
  'your-super-secret-key-change-in-production',
]);

const INSECURE_GODMODE_PLACEHOLDERS = new Set([
  'dev-godmode-key',
  'change-this-admin-key',
]);

export function createConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const isProd = nodeEnv === 'production';

  const databaseUrl = env.DATABASE_URL || (isProd ? '' : 'postgresql://postgres:postgres@localhost:5432/voicedin');
  if (isProd && !databaseUrl) {
    throw new Error('DATABASE_URL is required in production');
  }

  const rawJwtSecret = (env.JWT_SECRET || '').trim();
  if (isProd && (!rawJwtSecret || INSECURE_JWT_PLACEHOLDERS.has(rawJwtSecret))) {
    throw new Error('JWT_SECRET must be set to a strong non-default secret in production');
  }

  const rawGodmodeKey = (env.GODMODE_ADMIN_KEY || '').trim();
  const godmodeAdminKey = isProd
    ? (INSECURE_GODMODE_PLACEHOLDERS.has(rawGodmodeKey) ? '' : rawGodmodeKey)
    : (rawGodmodeKey || 'dev-godmode-key');

  const frontendUrl = env.FRONTEND_URL || DEFAULT_FRONTEND_URLS;
  const frontendUrls = Array.from(new Set(
    `${frontendUrl},${DEFAULT_FRONTEND_URLS}`
      .split(',')
      .map(url => url.trim())
      .filter(Boolean)
  ));

  return {
    port: parseInt(env.PORT || '5000', 10),
    nodeEnv,
    databaseUrl,
    migrationRequiredVersion: env.MIGRATION_REQUIRED_VERSION || '',
    jwt: {
      secret: rawJwtSecret || 'dev-secret-change-me',
      expiresIn: env.JWT_EXPIRES_IN || '7d',
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID || '',
      clientSecret: env.GOOGLE_CLIENT_SECRET || '',
    },
    premiumPayment: {
      amount: Number(env.PREMIUM_PAYMENT_AMOUNT || 49),
      upiId: env.PREMIUM_PAYMENT_UPI_ID || 'shaahir2007@okhdfcbank',
      phone: env.PREMIUM_PAYMENT_PHONE || '7904515049',
      payeeName: env.PREMIUM_PAYMENT_PAYEE_NAME || 'VoicedIn',
      qrUrl: env.PREMIUM_PAYMENT_QR_URL || '/my-payment-qr.jpeg',
      note: env.PREMIUM_PAYMENT_NOTE || 'Send payment screenshot after scanning the QR. Premium is activated after confirmation.',
    },
    godmode: {
      adminKey: godmodeAdminKey,
    },
    frontendUrl,
    frontendUrls,
    apiPublicUrl: (env.API_PUBLIC_URL || env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, ''),
    uploadDir: env.UPLOAD_DIR || 'uploads',
    allowDebugResetTokens: env.ALLOW_DEBUG_RESET_TOKENS === 'true',
    supabase: {
      url: env.SUPABASE_URL || '',
      serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY || '',
      publicBucket: env.SUPABASE_STORAGE_PUBLIC_BUCKET || 'public-assets',
      privateBucket: env.SUPABASE_STORAGE_PRIVATE_BUCKET || 'private-assets',
    },
  };
}

const config = createConfig();
export default config;
