import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function selectDatabaseUrl(env = process.env) {
  const url = (env.MIGRATION_DATABASE_URL || env.DATABASE_URL || '').trim();
  if (!url) {
    throw new Error('MIGRATION_DATABASE_URL or DATABASE_URL must be set');
  }
  return url;
}

export async function applyMigrations(
  client,
  migrationsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../migrations')
) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);

  const appliedRes = await client.query('SELECT version FROM schema_migrations ORDER BY version;');
  const applied = new Set((appliedRes.rows || []).map((r) => r.version));

  const files = (await fs.readdir(migrationsDir))
    .filter((name) => name.endsWith('.sql'))
    .sort();

  const newlyApplied = [];
  for (const file of files) {
    const version = path.basename(file, '.sql');
    if (applied.has(version)) continue;

    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
    await client.query('BEGIN');
    try {
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1);', [version]);
      await client.query('COMMIT');
      newlyApplied.push(version);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    }
  }
  return newlyApplied;
}

async function main() {
  const { Client } = await import('pg');
  const client = new Client({ connectionString: selectDatabaseUrl() });
  await client.connect();
  try {
    const applied = await applyMigrations(client);
    console.log(JSON.stringify({ applied }));
  } finally {
    await client.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
