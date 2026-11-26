import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { InMemoryNotesStore } from '../lib/store.mjs';
import { applyMigrations, selectDatabaseUrl } from '../scripts/migrate.mjs';
import { GET as healthzGet } from '../app/healthz/route.js';
import { handleListNotes, handleCreateNote } from '../app/api/notes/route.js';

describe('nextjs-postgres-starter', () => {
  it('serves /healthz and /api/notes CRUD with InMemoryNotesStore', async () => {
    const h = await healthzGet();
    assert.equal(h.status, 200);
    assert.deepEqual(await h.json(), { ok: true });

    const store = new InMemoryNotesStore();
    const badReq = new Request('http://localhost/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '  ' }),
    });
    const badRes = await handleCreateNote(badReq, store);
    assert.equal(badRes.status, 400);

    const goodReq = new Request('http://localhost/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'First Note', body: 'Hello Gregale' }),
    });
    const createdRes = await handleCreateNote(goodReq, store);
    assert.equal(createdRes.status, 201);
    const created = await createdRes.json();
    assert.equal(created.title, 'First Note');

    const listRes = await handleListNotes(store);
    assert.equal(listRes.status, 200);
    const listed = await listRes.json();
    assert.equal(listed.count, 1);
  });

  it('orders migrations, prefers MIGRATION_DATABASE_URL, and rolls back on SQL failure', async () => {
    assert.equal(
      selectDatabaseUrl({
        DATABASE_URL: 'postgres://rw@db/app',
        MIGRATION_DATABASE_URL: 'postgres://mig@db/app',
      }),
      'postgres://mig@db/app'
    );

    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'next-mig-'));
    try {
      await fs.writeFile(path.join(tmp, '002_second.sql'), 'SELECT 2;');
      await fs.writeFile(path.join(tmp, '001_first.sql'), 'SELECT 1;');

      const applied = new Set();
      let rollbacks = 0;
      const fakeClient = {
        async query(sql, params) {
          if (sql.includes('SELECT version FROM schema_migrations')) {
            return { rows: Array.from(applied).sort().map((version) => ({ version })) };
          }
          if (sql.startsWith('INSERT INTO schema_migrations')) {
            applied.add(params[0]);
          }
          if (sql.includes('FAIL_SQL')) throw new Error('boom');
          if (sql === 'ROLLBACK') rollbacks += 1;
          return { rows: [] };
        },
      };

      assert.deepEqual(await applyMigrations(fakeClient, tmp), ['001_first', '002_second']);
      assert.deepEqual(await applyMigrations(fakeClient, tmp), []);

      await fs.writeFile(path.join(tmp, '003_bad.sql'), 'FAIL_SQL;');
      await assert.rejects(() => applyMigrations(fakeClient, tmp), /boom/);
      assert.equal(rollbacks, 1);
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
  });
});
