import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  computeCanonicalChecksum,
  isMigrationChecksumValid,
} from './migrate.js';

function sha256(str: string): string {
  return createHash('sha256').update(str).digest('hex');
}

console.log('=== RUNNING MIGRATION CHECKSUM TESTS ===\n');

// 1. CRLF / LF Equivalence Tests
console.log('[Test 1] Testing CRLF and LF line-ending equivalence...');
const sampleSqlLf = 'create table sample (\n  id uuid primary key,\n  name text not null\n);';
const sampleSqlCrlf = 'create table sample (\r\n  id uuid primary key,\r\n  name text not null\r\n);';

const recordedLf = sha256(sampleSqlLf);
const recordedCrlf = sha256(sampleSqlCrlf);

// Check that CRLF file matches recorded LF checksum
assert.equal(
  isMigrationChecksumValid(recordedLf, sampleSqlCrlf),
  true,
  'CRLF file should match recorded LF checksum',
);
// Check that LF file matches recorded CRLF checksum
assert.equal(
  isMigrationChecksumValid(recordedCrlf, sampleSqlLf),
  true,
  'LF file should match recorded CRLF checksum',
);
console.log('  ✓ CRLF to LF line-ending equivalence verified.');

// 2. Trailing Newline Equivalence Tests
console.log('\n[Test 2] Testing trailing-newline variations equivalence...');
const baseSql = 'alter table users add column if not exists phone text;';
const sqlNoNewline = baseSql;
const sqlOneNewline = baseSql + '\n';
const sqlTwoNewlines = baseSql + '\n\n';
const sqlCrlfNewlines = baseSql + '\r\n\r\n';

const recordedHashNoNl = sha256(sqlNoNewline);
const recordedHashOneNl = sha256(sqlOneNewline);

// File with 2 newlines matches recorded with 1 newline (our exact migration 006 case)
assert.equal(
  isMigrationChecksumValid(recordedHashOneNl, sqlTwoNewlines),
  true,
  'File with two trailing newlines should match recorded single-newline checksum',
);

// File with 0 newlines matches recorded with 1 newline
assert.equal(
  isMigrationChecksumValid(recordedHashOneNl, sqlNoNewline),
  true,
  'File with no trailing newline should match recorded single-newline checksum',
);

// File with 1 newline matches recorded with 0 newlines
assert.equal(
  isMigrationChecksumValid(recordedHashNoNl, sqlOneNewline),
  true,
  'File with trailing newline should match recorded no-newline checksum',
);

// File with CRLF trailing newlines matches recorded single LF newline
assert.equal(
  isMigrationChecksumValid(recordedHashOneNl, sqlCrlfNewlines),
  true,
  'File with CRLF trailing newlines should match recorded single LF checksum',
);
console.log('  ✓ Trailing newline variation equivalence verified.');

// 3. Substantive SQL Change Rejection Tests
console.log('\n[Test 3] Verifying rejection of substantive SQL content changes...');
const originalSql = 'create table accounts (\n  id uuid primary key,\n  balance numeric not null\n);';
const originalHash = sha256(originalSql);

// Case A: Table name modified
const modifiedTableSql = 'create table accounts_v2 (\n  id uuid primary key,\n  balance numeric not null\n);';
assert.equal(
  isMigrationChecksumValid(originalHash, modifiedTableSql),
  false,
  'Modified table name must be rejected',
);

// Case B: Column data type modified
const modifiedTypeSql = 'create table accounts (\n  id uuid primary key,\n  balance integer not null\n);';
assert.equal(
  isMigrationChecksumValid(originalHash, modifiedTypeSql),
  false,
  'Modified column data type must be rejected',
);

// Case C: Whitespace inside SQL statements changed
const modifiedWhitespaceSql = 'create table accounts (\n  id  uuid  primary key,\n  balance numeric not null\n);';
assert.equal(
  isMigrationChecksumValid(originalHash, modifiedWhitespaceSql),
  false,
  'Whitespace modifications inside SQL statements must be rejected',
);

// Case D: Added SQL clause
const addedClauseSql = 'create table accounts (\n  id uuid primary key,\n  balance numeric not null\n);\ncreate index on accounts(id);';
assert.equal(
  isMigrationChecksumValid(originalHash, addedClauseSql),
  false,
  'Added SQL clause must be rejected',
);

// Case E: Comment altered
const commentSql = '-- Initial account setup\ncreate table accounts (\n  id uuid primary key,\n  balance numeric not null\n);';
const alteredCommentSql = '-- Changed comment\ncreate table accounts (\n  id uuid primary key,\n  balance numeric not null\n);';
assert.equal(
  isMigrationChecksumValid(sha256(commentSql), alteredCommentSql),
  false,
  'Altered comments must be rejected',
);
console.log('  ✓ All substantive SQL, whitespace, and structural changes correctly rejected.');

// 4. Deterministic Canonical Checksum for New Migrations
console.log('\n[Test 4] Verifying deterministic canonical checksum for new migrations...');
const newMigrationVariants = [
  'insert into settings (key, value) values (\'maintenance\', \'false\');',
  'insert into settings (key, value) values (\'maintenance\', \'false\');\n',
  'insert into settings (key, value) values (\'maintenance\', \'false\');\n\n',
  'insert into settings (key, value) values (\'maintenance\', \'false\');\r\n',
  'insert into settings (key, value) values (\'maintenance\', \'false\');\r\n\r\n',
];

const canonicalHashes = newMigrationVariants.map(computeCanonicalChecksum);
const allIdentical = canonicalHashes.every((h) => h === canonicalHashes[0]);
assert.equal(allIdentical, true, 'All variants must produce the exact same canonical checksum');
console.log('  ✓ Deterministic canonical checksum verified across all formatting variants:', canonicalHashes[0]);

console.log('\n=== ALL MIGRATION CHECKSUM TESTS PASSED ===');
