import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { dirname, isAbsolute, resolve } from 'node:path';
import { z } from 'zod';

const backendDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rootDirectory = resolve(backendDirectory, '..');

// Load environment variables from all locations
dotenv.config({ path: resolve(rootDirectory, '.env') });
dotenv.config({ path: resolve(backendDirectory, '.env') });
dotenv.config();

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_HOST: z.string().default('127.0.0.1'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  APP_ORIGINS: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
  DATABASE_URL: z.string().min(1),
  SUPABASE_URL: z.string().url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  PRIVATE_UPLOAD_DIR: z.string().default('./.private-uploads'),
});

const rawEnvironment = {
  ...process.env,
  API_PORT: process.env.PORT || process.env.API_PORT || '3001',
  API_HOST: process.env.API_HOST || process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1'),
};

const parsed = environmentSchema.safeParse(rawEnvironment);
if (!parsed.success) {
  console.error('[CONFIG ERROR] Missing or invalid backend environment variables:');
  console.error(z.prettifyError(parsed.error));
  throw new Error(`Backend configuration is invalid: ${z.prettifyError(parsed.error)}`);
}

const databaseUrl = new URL(parsed.data.DATABASE_URL);
if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol)) {
  throw new Error('DATABASE_URL must use the PostgreSQL protocol.');
}

if (parsed.data.NODE_ENV !== 'production' && process.env.ALLOW_REMOTE_DB !== 'true') {
  if (!['localhost', '127.0.0.1', '::1'].includes(databaseUrl.hostname)) {
    throw new Error('Development DATABASE_URL must connect to localhost only. Set ALLOW_REMOTE_DB=true to connect to a cloud database.');
  }
  if (databaseUrl.port !== '5432' || databaseUrl.pathname !== '/alladeen_dev') {
    throw new Error('Development DATABASE_URL must target alladeen_dev on port 5432.');
  }
  if (!['127.0.0.1', 'localhost', '::1'].includes(parsed.data.API_HOST)) {
    throw new Error('The development API must bind to a loopback address.');
  }
}

export const config = {
  ...parsed.data,
  backendDirectory,
  uploadDirectory: isAbsolute(parsed.data.PRIVATE_UPLOAD_DIR)
    ? parsed.data.PRIVATE_UPLOAD_DIR
    : resolve(backendDirectory, parsed.data.PRIVATE_UPLOAD_DIR),
  allowedOrigins: parsed.data.APP_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean),
};
