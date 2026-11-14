import pg from 'pg';
import type { PoolClient } from 'pg';
import { config } from './env.js';
import { ApiError } from './errors.js';

const { Pool } = pg;

const dbUrl = new URL(config.DATABASE_URL);
const isLocalDb = ['localhost', '127.0.0.1', '::1'].includes(dbUrl.hostname);
const shouldEnableSsl =
  process.env.DATABASE_SSL === 'true'
  || (config.NODE_ENV === 'production' && !isLocalDb);

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 8,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  application_name: 'alladeen-global-api',
  ssl: shouldEnableSsl ? { rejectUnauthorized: false } : undefined,
});

pool.on('error', () => {
  console.error('Unexpected error from an idle PostgreSQL connection.');
});

export async function inUserTransaction<T>(
  userId: string,
  operation: (client: PoolClient) => Promise<T>,
  requireAdmin = false,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    await client.query("select set_config('app.user_id', $1, true)", [userId]);
    await client.query("select set_config('app.is_admin', 'false', true)");

    if (requireAdmin) {
      const { rowCount } = await client.query(
        'select user_id from platform_admins where user_id = $1 for share',
        [userId],
      );
      if (!rowCount) throw new ApiError(403, 'Admin authorization is required.');
      await client.query("select set_config('app.is_admin', 'true', true)");
    }

    const result = await operation(client);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}
