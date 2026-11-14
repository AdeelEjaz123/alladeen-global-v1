import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { closePool, pool } from './db.js';
import { config } from './env.js';

/**
 * Normalizes migration SQL by standardizing CRLF to LF and stripping trailing newline characters.
 */
export function normalizeMigrationSql(sql: string): string {
  return sql.replace(/\r\n/g, '\n').replace(/[\r\n]+$/, '');
}

/**
 * Computes the deterministic canonical checksum for a migration file.
 * Used when storing checksums for new migrations.
 */
export function computeCanonicalChecksum(sql: string): string {
  return createHash('sha256').update(normalizeMigrationSql(sql)).digest('hex');
}

/**
 * Computes all acceptable checksum variations for an already-applied migration.
 * Equivalent representations allow:
 *  - Exact raw-file checksum (for backwards compatibility).
 *  - Canonical checksum (normalized CRLF->LF and trailing newlines removed).
 *  - Canonical checksum with single standard trailing newline (LF or CRLF).
 * Strict rejection of any substantive change to SQL keywords, identifiers, expressions, or structure.
 */
export function getAcceptableMigrationChecksums(sql: string): Set<string> {
  const raw = createHash('sha256').update(sql).digest('hex');
  const normalizedLf = normalizeMigrationSql(sql);
  const canonicalLf = createHash('sha256').update(normalizedLf).digest('hex');
  const canonicalLfWithNl = createHash('sha256').update(normalizedLf + '\n').digest('hex');

  const normalizedCrlf = normalizedLf.replace(/\n/g, '\r\n');
  const canonicalCrlf = createHash('sha256').update(normalizedCrlf).digest('hex');
  const canonicalCrlfWithNl = createHash('sha256').update(normalizedCrlf + '\r\n').digest('hex');

  return new Set([
    raw,
    canonicalLf,
    canonicalLfWithNl,
    canonicalCrlf,
    canonicalCrlfWithNl,
  ]);
}

/**
 * Validates whether the current migration SQL matches the recorded checksum in the database.
 */
export function isMigrationChecksumValid(recordedChecksum: string, currentFileSql: string): boolean {
  return getAcceptableMigrationChecksums(currentFileSql).has(recordedChecksum);
}

export type MigrationStatus = {
  name: string;
  applied: boolean;
  checksumValid: boolean;
  recordedChecksum?: string;
  currentCanonicalChecksum: string;
};

/**
 * Read-only migration status check. Inspects migrations without executing or altering database records.
 */
export async function checkMigrationStatus(): Promise<MigrationStatus[]> {
  const migrationDirectory = resolve(config.backendDirectory, 'migrations');
  const files = (await readdir(migrationDirectory))
    .filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
    .sort();

  const results: MigrationStatus[] = [];

  for (const file of files) {
    const sql = await readFile(resolve(migrationDirectory, file), 'utf8');
    const canonical = computeCanonicalChecksum(sql);
    const existing = await pool.query<{ checksum: string }>(
      'select checksum from schema_migrations where name = $1',
      [file],
    );

    if (existing.rowCount) {
      const recorded = existing.rows[0].checksum;
      const valid = isMigrationChecksumValid(recorded, sql);
      results.push({
        name: file,
        applied: true,
        checksumValid: valid,
        recordedChecksum: recorded,
        currentCanonicalChecksum: canonical,
      });
    } else {
      results.push({
        name: file,
        applied: false,
        checksumValid: false,
        currentCanonicalChecksum: canonical,
      });
    }
  }

  return results;
}

export async function runMigrations(): Promise<void> {
  const migrationDirectory = resolve(config.backendDirectory, 'migrations');
  const files = (await readdir(migrationDirectory))
    .filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
    .sort();

  await pool.query(`
    create table if not exists schema_migrations (
      name text primary key,
      checksum text not null,
      applied_at timestamptz not null default now()
    )
  `);

  for (const file of files) {
    const sql = await readFile(resolve(migrationDirectory, file), 'utf8');
    const existing = await pool.query<{ checksum: string }>(
      'select checksum from schema_migrations where name = $1',
      [file],
    );
    if (existing.rowCount) {
      const recordedChecksum = existing.rows[0].checksum;
      if (!isMigrationChecksumValid(recordedChecksum, sql)) {
        throw new Error(`Applied migration ${file} has changed. Create a new migration instead.`);
      }
      console.info(`Already applied ${file}`);
      continue;
    }

    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query(sql);
      const canonicalChecksum = computeCanonicalChecksum(sql);
      await client.query(
        'insert into schema_migrations (name, checksum) values ($1, $2)',
        [file, canonicalChecksum],
      );
      await client.query('commit');
      console.info(`Applied ${file}`);
    } catch (error) {
      await client.query('rollback').catch(() => undefined);
      console.error(`Error in migration file ${file}:`, error);
      throw error;
    } finally {
      client.release();
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const isCheckOnly = process.argv.includes('--check') || process.argv.includes('--status');
  try {
    if (isCheckOnly) {
      const statuses = await checkMigrationStatus();
      console.info('--- MIGRATION STATUS AUDIT ---');
      let allValid = true;
      for (const s of statuses) {
        if (!s.applied) {
          console.info(`  [PENDING]  ${s.name}`);
          allValid = false;
        } else if (!s.checksumValid) {
          console.info(`  [MISMATCH] ${s.name} (recorded: ${s.recordedChecksum}, canonical: ${s.currentCanonicalChecksum})`);
          allValid = false;
        } else {
          console.info(`  [APPLIED]  ${s.name} (checksum verified)`);
        }
      }
      if (!allValid) {
        process.exitCode = 1;
      }
    } else {
      await runMigrations();
    }
  } catch (error) {
    console.error('Database migration failed.');
    if (error instanceof Error) console.error(error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}
