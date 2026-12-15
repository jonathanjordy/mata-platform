#!/usr/bin/env node
/**
 * Brings Mata's database up to date: applies the files in db/migrations/ that haven't run yet, in the order of their
 * numbers (see db/README.md).
 *
 *   node db/migrate.mjs            apply what hasn't run yet
 *   node db/migrate.mjs --status   list every file and whether it ran, without changing anything
 *
 * Each file runs in its own transaction: all of it or none of it. `schema_migrations` records which ran. A file that
 * ran is never run again, so a change to the database is always a new file, never an edit to an old one.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { HERE, DbError, allowFixedTables, commit, connect, describe, databaseUrl, run } from './connect.mjs';

const FOLDER = join(HERE, 'migrations');
// Any number will do, as long as it's always the same: it stops two copies of Mata updating the database at once.
const LOCK = 7_244_016;

function files() {
  const names = readdirSync(FOLDER).filter((name) => name.endsWith('.sql')).sort();
  for (const name of names) {
    if (!/^\d{4}_[a-z0-9_]+\.sql$/.test(name)) {
      throw new DbError(`db/migrations/${name}: name it like 0005_what_it_does.sql`);
    }
  }
  const numbers = names.map((name) => name.slice(0, 4));
  const twice = numbers.find((number, i) => numbers.indexOf(number) !== i);
  if (twice) throw new DbError(`db/migrations: two files start with ${twice}`);
  return names;
}

async function main() {
  const statusOnly = process.argv.slice(2).includes('--status');
  const unknown = process.argv.slice(2).filter((arg) => arg !== '--status');
  if (unknown.length) throw new DbError(`Unknown option ${unknown[0]}. Use --status, or nothing.`);

  const names = files();
  const client = await connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK]);
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )`);
    const { rows } = await client.query('SELECT name, applied_at FROM schema_migrations ORDER BY name');
    const applied = new Map(rows.map(({ name, applied_at: at }) => [name, at]));

    const gone = [...applied.keys()].filter((name) => !names.includes(name));
    if (gone.length) {
      console.warn(`Ran before, but no longer in db/migrations: ${gone.join(', ')}. Was a file renamed or removed?`);
    }

    if (statusOnly) {
      for (const name of names) {
        console.log(`${applied.has(name) ? 'ran    ' : 'waiting'}  ${name}${applied.has(name) ? `  ${applied.get(name).toISOString()}` : ''}`);
      }
      return;
    }

    const waiting = names.filter((name) => !applied.has(name));
    if (!waiting.length) {
      console.log(`${describe(databaseUrl())} is up to date (${names.length} database updates).`);
      return;
    }
    for (const name of waiting) {
      const sql = readFileSync(join(FOLDER, name), 'utf8');
      await client.query('BEGIN');
      try {
        await allowFixedTables(client);
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
        await commit(client);
      } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        const where = error.position ? ` (near character ${error.position})` : '';
        throw new DbError(`db/migrations/${name}${where}: ${error.message}. It was undone; the ones before it stay.`);
      }
      console.log(`Applied ${name}`);
    }
    console.log(`${describe(databaseUrl())} is up to date (${names.length} database updates).`);
  } finally {
    await client.end();
  }
}

run(main, 'Updating the database failed');
