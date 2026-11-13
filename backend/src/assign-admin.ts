import { pool, closePool } from './db.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function assignAdmin(): Promise<void> {
  const args = process.argv.slice(2);
  const command = args[0]?.toLowerCase();

  if (!command || command === 'help' || command === '--help') {
    console.info(`
AllahDeen Global — Platform Admin Provisioning Tool
===================================================

Usage:
  npx tsx backend/src/assign-admin.ts list
      List all current platform admins.

  npx tsx backend/src/assign-admin.ts add <USER_UUID>
      Grant platform admin authorization to the specified user UUID.

  npx tsx backend/src/assign-admin.ts remove <USER_UUID>
      Revoke platform admin authorization from the specified user UUID.
`);
    return;
  }

  if (command === 'list') {
    const { rows } = await pool.query<{ user_id: string; created_at: string }>(
      'select user_id, created_at from platform_admins order by created_at',
    );
    if (!rows.length) {
      console.info('No platform admins are currently provisioned.');
      return;
    }
    console.info(`Found ${rows.length} platform admin(s):`);
    for (const admin of rows) {
      console.info(`- User ID: ${admin.user_id} (Granted at: ${new Date(admin.created_at).toISOString()})`);
    }
    return;
  }

  const userId = args[1]?.trim();
  if (!userId || !UUID_REGEX.test(userId)) {
    console.error(`Error: A valid UUID must be provided. Received: "${userId ?? ''}"`);
    process.exitCode = 1;
    return;
  }

  if (command === 'add') {
    const existing = await pool.query(
      'select user_id from platform_admins where user_id = $1',
      [userId],
    );
    if (existing.rowCount) {
      console.info(`User ${userId} is already a platform admin.`);
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query("select set_config('app.is_admin', 'true', true)");
      await client.query(
        'insert into platform_admins (user_id) values ($1) on conflict (user_id) do nothing',
        [userId],
      );
      await client.query(
        `insert into admin_audit_log
          (target_user_id, entity_type, entity_id, action, new_state, actor_id)
         values ($1::uuid, 'platform_admin', $1::text, 'admin_role_granted', $2::jsonb, $1::uuid)`,
        [userId, JSON.stringify({ role: 'platform_admin', granted_via: 'cli' })],
      );
      await client.query('commit');
      console.info(`Successfully granted platform admin role to user: ${userId}`);
    } catch (error) {
      await client.query('rollback').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
    return;
  }

  if (command === 'remove') {
    const existing = await pool.query(
      'select user_id from platform_admins where user_id = $1',
      [userId],
    );
    if (!existing.rowCount) {
      console.info(`User ${userId} is not a platform admin.`);
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('begin');
      await client.query("select set_config('app.is_admin', 'true', true)");
      await client.query('delete from platform_admins where user_id = $1', [userId]);
      await client.query(
        `insert into admin_audit_log
          (target_user_id, entity_type, entity_id, action, previous_state, actor_id)
         values ($1::uuid, 'platform_admin', $1::text, 'admin_role_revoked', $2::jsonb, $1::uuid)`,
        [userId, JSON.stringify({ role: 'platform_admin', revoked_via: 'cli' })],
      );
      await client.query('commit');
      console.info(`Successfully revoked platform admin role from user: ${userId}`);
    } catch (error) {
      await client.query('rollback').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
    return;
  }

  console.error(`Unknown command: "${command}". Use "list", "add", or "remove".`);
  process.exitCode = 1;
}

assignAdmin()
  .catch((error) => {
    console.error('Admin assignment failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });
