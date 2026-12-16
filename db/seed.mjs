#!/usr/bin/env node
/**
 * Sets up Mata's PostgreSQL database: creates the tables in db/tables/, if there are none yet, and fills them from the
 * JSON files in db/base/ and db/demo/ (see db/README.md).
 *
 *   node db/seed.mjs                 base data only: what every install needs
 *   node db/seed.mjs --demo          base data and the sample company
 *   node db/seed.mjs --check         checks the files without a database: every table known, every pointer resolved
 *   node db/seed.mjs --reset         a fresh start: drops every table, with demo data and anything people added, then
 *                                    creates them again and loads the base data (with --demo, the demo data too).
 *                                    This is also how a change to db/tables/ is applied. Asks first, unless
 *                                    --yes is given, and can't be undone
 *
 * The database is the one in DATABASE_URL (or .env at the repo root). The base data is loaded once, into an empty
 * database. The demo data is loaded only into a database that holds nothing but the base data, so it never mixes with
 * an organization's own records. Everything is saved in one transaction: all of it or none of it.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  ALL_TABLES, HERE, ROOT, TABLES, DbError,
  allowFixedTables, commit, confirm, connect, databaseUrl, describe, existingTables, quote, run,
} from './connect.mjs';

// How a base row is found again once it is in the database, so demo data can point at it on a later run.
const NATURAL_KEYS = {
  roles: 'key',
  permissions: 'key',
  users: 'email',
  data_domains: 'name',
  data_types: 'name',
  dataset_types: 'name',
  confidentiality_levels: 'name',
  divisions: 'name',
};

// Any number will do, as long as it's always the same: it stops two copies of Mata setting up the database at once.
const LOCK = 7_244_016;

// ---------- Reading and checking the files ----------

const isPointer = (value) => typeof value === 'string' && value.startsWith('@') && !value.startsWith('@@');

/** One set of seed files (base or demo), in loading order. */
function readSet(name) {
  const folder = join(HERE, name);
  const found = new Map();
  for (const moduleName of readdirSync(folder)) {
    if (!statSync(join(folder, moduleName)).isDirectory()) continue;
    if (!TABLES[moduleName]) throw new DbError(`${name}/${moduleName}: not a module. Expected one of: ${Object.keys(TABLES).join(', ')}`);
    for (const file of readdirSync(join(folder, moduleName))) {
      const table = file.replace(/\.json$/, '');
      if (!file.endsWith('.json') || !TABLES[moduleName].includes(table)) {
        throw new DbError(`${name}/${moduleName}/${file}: not a table of the ${moduleName} module. Expected one of: ${TABLES[moduleName].join(', ')}`);
      }
      const path = join(folder, moduleName, file);
      let rows;
      try {
        rows = JSON.parse(readFileSync(path, 'utf8'));
      } catch (error) {
        throw new DbError(`${relative(ROOT, path)}: ${error.message}`);
      }
      if (!Array.isArray(rows) || rows.some((row) => row === null || typeof row !== 'object' || Array.isArray(row))) {
        throw new DbError(`${relative(ROOT, path)}: must be a list of rows, each an object`);
      }
      found.set(table, { table, path: relative(ROOT, path), rows });
    }
  }
  const files = ALL_TABLES.filter((table) => found.has(table)).map((table) => found.get(table));
  return { name, files };
}

/** Throws unless every key is unique and every pointer names a key of this set or an earlier one. */
function check(sets) {
  const known = new Map();
  for (const set of sets) {
    for (const { path, rows } of set.files) {
      rows.forEach((row, i) => {
        if (!('$key' in row)) return;
        if (typeof row.$key !== 'string' || !row.$key) throw new DbError(`${path}, row ${i + 1}: $key must be a non-empty text`);
        if (known.has(row.$key)) throw new DbError(`${path}, row ${i + 1}: $key ${row.$key} is already used in ${known.get(row.$key)}`);
        known.set(row.$key, path);
      });
    }
    for (const { path, rows } of set.files) {
      rows.forEach((row, i) => {
        for (const [column, value] of Object.entries(row)) {
          if (isPointer(value) && !known.has(value.slice(1))) {
            throw new DbError(`${path}, row ${i + 1}: ${column} points at ${value}, which no ${set.name} file${set.name === 'demo' ? ' or base file' : ''} defines`);
          }
        }
      });
    }
  }
}

// ---------- Creating the tables ----------

/** Creates every table from db/tables/, one file per module, inside the open transaction. */
async function createTables(client) {
  for (const moduleName of Object.keys(TABLES)) {
    const path = join(HERE, 'tables', `${moduleName}.sql`);
    try {
      await client.query(readFileSync(path, 'utf8'));
    } catch (error) {
      const where = error.position ? ` (near character ${error.position})` : '';
      throw new DbError(`${relative(ROOT, path)}${where}: ${error.message}.`);
    }
  }
  const missing = await missingTables(client);
  if (missing.length) throw new DbError(`db/tables/ doesn't create ${missing.join(', ')}, which TABLES in db/connect.mjs lists.`);
}

/** The tables of TABLES the database doesn't have. */
async function missingTables(client) {
  const existing = await existingTables(client);
  return ALL_TABLES.filter((table) => !existing.has(table));
}

/** Drops every table of TABLES, inside the open transaction. Returns how many rows they held. */
async function dropTables(client) {
  const existing = await existingTables(client);
  let total = 0;
  for (const table of existing) total += await count(client, table);
  try {
    if (existing.size) await client.query(`DROP TABLE ${[...existing].map(quote).join(', ')}`);
    await client.query('DROP FUNCTION IF EXISTS refuse_fixed_table_change()');
  } catch (error) {
    // Something Mata doesn't list, such as a table that was renamed in db/tables/, still points at one of these.
    if (error.code === '2BP01') throw new DbError(`${error.message}: ${error.detail ?? ''} Drop what isn't Mata's any more by hand first.`);
    throw error;
  }
  return total;
}

// ---------- Loading ----------

/**
 * A JSON value as it is sent to PostgreSQL: lists and objects as JSON text for the jsonb columns. 0 and 1 go as they
 * are, and PostgreSQL reads them as false and true in the boolean columns.
 */
const toSql = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'string' && value.startsWith('@@')) return value.slice(1);
  return value;
};

const count = async (client, table) => Number((await client.query(`SELECT count(*) AS n FROM ${quote(table)}`)).rows[0].n);

/** The tables with an id column: only their rows can be pointed at. */
async function tablesWithIds(client) {
  const { rows } = await client.query(
    "SELECT table_name FROM information_schema.columns WHERE table_schema = 'public' AND column_name = 'id'",
  );
  return new Set(rows.map(({ table_name: name }) => name));
}

/** Inserts a set's rows. `ids` maps each $key to the id its row got, and gains this set's keys. */
async function load(client, set, ids, withIds) {
  const later = [];
  let total = 0;
  for (const { table, path, rows } of set.files) {
    for (const [i, row] of rows.entries()) {
      const columns = Object.keys(row).filter((column) => column !== '$key');
      const pending = [];
      const values = columns.map((column) => {
        const value = row[column];
        if (!isPointer(value)) return toSql(value);
        const key = value.slice(1);
        if (ids.has(key)) return ids.get(key);
        pending.push({ column, key });
        return null;
      });
      if ((row.$key || pending.length) && !withIds.has(table)) {
        throw new DbError(`${path}, row ${i + 1}: ${table} has no id column, so its rows can't have a $key or point at a row loaded after them`);
      }
      const returning = withIds.has(table) ? ' RETURNING id' : '';
      const sql = `INSERT INTO ${quote(table)} (${columns.map(quote).join(', ')}) ` +
        `VALUES (${columns.map((_, n) => `$${n + 1}`).join(', ')})${returning}`;
      let result;
      try {
        result = await client.query(sql, values);
      } catch (error) {
        throw new DbError(`${path}, row ${i + 1}: ${error.message}`);
      }
      const id = result.rows[0]?.id;
      if (row.$key) ids.set(row.$key, id);
      pending.forEach((pointer) => later.push({ ...pointer, table, id, path, row: i + 1 }));
    }
    total += rows.length;
  }
  for (const { table, column, key, id, path, row } of later) {
    try {
      await client.query(`UPDATE ${quote(table)} SET ${quote(column)} = $1 WHERE id = $2`, [ids.get(key), id]);
    } catch (error) {
      throw new DbError(`${path}, row ${row}: ${error.message}`);
    }
  }
  return total;
}

/** Finds the base rows already in the database, so demo data can point at them. */
async function findBase(client, base, ids) {
  for (const { table, path, rows } of base.files) {
    const column = NATURAL_KEYS[table];
    for (const [i, row] of rows.entries()) {
      if (!row.$key) continue;
      const found = column &&
        (await client.query(`SELECT id FROM ${quote(table)} WHERE ${quote(column)} = $1`, [row[column]])).rows[0];
      if (!found) {
        throw new DbError(
          `${path}, row ${i + 1}: ${row.$key} isn't in the database any more (renamed or removed?). ` +
            'Demo data can only be added to a fresh install.',
        );
      }
      ids.set(row.$key, found.id);
    }
  }
}

// ---------- Starting over ----------

/** Asks before a reset, unless --yes was given. Refuses when nobody can be asked, such as in a container. */
async function confirmReset(opts) {
  if (opts.yes) return;
  const ok = await confirm(
    `This deletes every record in ${describe(databaseUrl())}: the demo data and anything people added, including ` +
      `changes to the base lists. Then it creates the tables again and loads the base data${opts.demo ? ' and the demo data' : ''}. ` +
      'No copy is kept, so this can\'t be undone.',
    'reset',
  ).catch((error) => {
    throw new DbError(`--reset deletes every record. ${error.message}`);
  });
  if (!ok) throw new DbError('Nothing was changed.');
}

// ---------- Command line ----------

function options(argv) {
  const result = { demo: false, check: false, reset: false, yes: false };
  for (const arg of argv) {
    if (arg === '--demo') result.demo = true;
    else if (arg === '--check') result.check = true;
    else if (arg === '--reset') result.reset = true;
    else if (arg === '--yes') result.yes = true;
    else if (arg === '--db') throw new DbError('--db is gone: set DATABASE_URL to seed another database.');
    else throw new DbError(`Unknown option ${arg}. Use --demo, --check, --reset or --yes.`);
  }
  return result;
}

const rowsIn = (set) => set.files.reduce((sum, { rows }) => sum + rows.length, 0);

async function main() {
  const opts = options(process.argv.slice(2));
  const base = readSet('base');
  const demo = readSet('demo');
  check([base, demo]);

  if (opts.check) {
    for (const set of [base, demo]) {
      console.log(`${set.name}: ${set.files.length} tables, ${rowsIn(set)} rows`);
      for (const { table, rows } of set.files) console.log(`  ${table.padEnd(34)} ${rows.length}`);
    }
    console.log('Every table is known and every pointer resolves.');
    return;
  }

  const client = await connect();
  try {
    if (opts.reset) await confirmReset(opts);

    const ids = new Map();
    const report = [];
    await client.query('BEGIN');
    try {
      await client.query('SELECT pg_advisory_xact_lock($1)', [LOCK]);
      await allowFixedTables(client);
      if (opts.reset) report.push(`Deleted: ${await dropTables(client)} rows.`);
      const missing = await missingTables(client);
      if (missing.length === ALL_TABLES.length) {
        await createTables(client);
        report.push(`Tables: ${ALL_TABLES.length} created.`);
      } else if (missing.length) {
        throw new DbError(`The database has some of Mata's tables, but not ${missing.join(', ')}. To start over, use --reset.`);
      }
      const withIds = await tablesWithIds(client);
      // Divisions and users point at each other, so every foreign key is checked once, at commit.
      await client.query('SET CONSTRAINTS ALL DEFERRED');

      let installed = false;
      for (const { table } of base.files) if ((await count(client, table)) > 0) installed = true;
      if (installed) {
        await findBase(client, base, ids);
        report.push('Base data: already in the database.');
      } else {
        report.push(`Base data: ${await load(client, base, ids, withIds)} rows.`);
      }

      if (opts.demo) {
        const baseTables = new Set(base.files.map(({ table }) => table));
        const used = [];
        for (const { table } of demo.files) {
          if (!baseTables.has(table) && (await count(client, table)) > 0) used.push(table);
        }
        const baseUsers = base.files.find(({ table }) => table === 'users')?.rows.length ?? 0;
        if (used.length || (await count(client, 'users')) > baseUsers) {
          const where = used.length ? ` (${used.slice(0, 3).join(', ')}${used.length > 3 ? ` and ${used.length - 3} more` : ''})` : '';
          throw new DbError(
            `The database already holds records${where}. ` +
              'Demo data is loaded only into a fresh install, so it never mixes with real data. ' +
              'To start over with it, use --reset --demo.',
          );
        }
        report.push(`Demo data: ${await load(client, demo, ids, withIds)} rows.`);
      }
      await commit(client);
      report.forEach((line) => console.log(line));
    } catch (error) {
      await client.query('ROLLBACK').catch(() => {});
      if (error instanceof DbError) throw new DbError(`${error.message} Nothing was changed.`);
      throw error;
    }
  } finally {
    await client.end();
  }
}

run(main, 'Seeding failed');
