import pg from 'pg';

export class InMemoryNotesStore {
  constructor() {
    this.nextId = 1;
    this.notes = [];
  }

  async list() {
    return [...this.notes].sort((a, b) => b.id - a.id);
  }

  async create(title, body = '') {
    const note = {
      id: this.nextId++,
      title,
      body,
      created_at: new Date().toISOString(),
    };
    this.notes.push(note);
    return note;
  }
}

export class PostgresNotesStore {
  constructor(databaseUrl) {
    this.pool = new pg.Pool({ connectionString: databaseUrl, max: 5 });
  }

  async list() {
    const res = await this.pool.query(
      'SELECT id::int AS id, title, body, created_at FROM notes ORDER BY id DESC LIMIT 100;'
    );
    return res.rows.map((r) => ({
      ...r,
      created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    }));
  }

  async create(title, body = '') {
    const res = await this.pool.query(
      'INSERT INTO notes (title, body) VALUES ($1, $2) RETURNING id::int AS id, title, body, created_at;',
      [title, body]
    );
    const r = res.rows[0];
    return {
      ...r,
      created_at: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    };
  }
}

let cachedStore = null;

export function getNotesStore() {
  if (cachedStore) return cachedStore;
  const dbUrl = (process.env.DATABASE_URL || '').trim();
  cachedStore = dbUrl ? new PostgresNotesStore(dbUrl) : new InMemoryNotesStore();
  return cachedStore;
}
