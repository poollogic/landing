// Tests and local runs only: a stand-in for a Cloudflare D1 binding over Node's built-in SQLite
// (node:sqlite), so server/giveaway.js runs its real SQL against server/giveaway-schema.sql.
// Covers what giveaway.js uses: prepare().bind().first() / .run() / .all().
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

const SCHEMA = new URL('./giveaway-schema.sql', import.meta.url);

export function sqliteD1(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(readFileSync(SCHEMA, 'utf8'));
  const statement = (sql, params = []) => ({
    bind: (...values) => statement(sql, values),
    async first(column) {
      const row = db.prepare(sql).get(...params);
      if (row === undefined) return null;
      return column ? row[column] : { ...row };
    },
    async all() {
      return { success: true, results: db.prepare(sql).all(...params).map((r) => ({ ...r })) };
    },
    async run() {
      const r = db.prepare(sql).run(...params);
      return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    },
  });
  return { prepare: (sql) => statement(sql), raw: db };
}
