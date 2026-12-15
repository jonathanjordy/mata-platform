/**
 * What the db scripts (migrate.mjs, seed.mjs, backups.mjs) share: the connection to Mata's PostgreSQL database, and
 * the list of tables the seed files fill.
 *
 * The database is the one in DATABASE_URL. When it isn't set, the scripts read it from .env at the repo root, as
 * Next.js does.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..');

// Every table a seed file may fill, by module (docs/ERD.md), in loading order: a row should point only at rows loaded
// before it. A pointer to a row loaded later (divisions point at their data steward, who belongs to a division) is
// saved empty and filled in once everything is in. A reset empties these tables and a backup copies them.
export const TABLES = {
  admin: [
    'roles', 'permissions', 'role_permissions',
    'data_domains', 'data_types', 'dataset_types', 'confidentiality_levels', 'element_categories',
    'divisions', 'users', 'role_members', 'access_change_log',
  ],
  'business-metadata': [
    'datasets', 'data_elements', 'dataset_data_elements',
    'dataset_submissions', 'data_element_submissions', 'dataset_submission_data_elements', 'metadata_drafts',
  ],
  approvals: ['approval_tickets', 'approval_items', 'approval_steps', 'approval_decisions', 'approval_events'],
  catalog: ['data_sources', 'scans', 'catalog_assets', 'catalog_columns'],
};
export const ALL_TABLES = Object.values(TABLES).flat();

/** An error the scripts report as a sentence, without a stack trace. */
export class DbError extends Error {}

export const quote = (name) => `"${name.replace(/"/g, '""')}"`;

/** DATABASE_URL, from the environment or the repo's .env. */
export function databaseUrl() {
  if (!process.env.DATABASE_URL && existsSync(join(ROOT, '.env'))) process.loadEnvFile(join(ROOT, '.env'));
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new DbError('DATABASE_URL is not set. Copy .env.example to .env at the repo root and fill it in.');
  }
  return url;
}

/** The database's address without its password, to show in messages. */
export function describe(url) {
  try {
    const { hostname, port, pathname } = new URL(url);
    return `${pathname.slice(1)} on ${hostname}:${port || 5432}`;
  } catch {
    return 'the database in DATABASE_URL';
  }
}

/** Opens one connection. The caller closes it with `client.end()`. */
export async function connect() {
  const url = databaseUrl();
  const client = new pg.Client({ connectionString: url });
  try {
    await client.connect();
  } catch (error) {
    throw new DbError(
      `Can't reach ${describe(url)}: ${error.message}. ` +
        'Is it running? Start it with: docker compose -f deployment/compose.yaml up -d db',
    );
  }
  return client;
}

/** The tables of TABLES that exist in the database. */
export async function existingTables(client) {
  const { rows } = await client.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = ANY($1)",
    [ALL_TABLES],
  );
  return new Set(rows.map(({ table_name: name }) => name));
}

/**
 * Lets this transaction change roles, permissions and role_permissions, which the AC-1 triggers otherwise refuse.
 * Only database updates, the seed script and backups call it; the app never does.
 */
export const allowFixedTables = (client) => client.query("SELECT set_config('mata.release_update', 'on', true)");

/**
 * Commits, turning a foreign key checked at commit into a sentence. Those are checked last, since divisions and
 * users point at each other.
 */
export async function commit(client) {
  try {
    await client.query('COMMIT');
  } catch (error) {
    if (error.code === '23503') {
      throw new DbError(`A row points at a row that doesn't exist, in ${error.table}: ${error.detail}`);
    }
    throw error;
  }
}

// ---------- Backup schemas ----------
//
// Before a reset or a restore, every table in TABLES is copied into a schema of its own, named for the time it was
// taken, such as backup_2026_12_14_093000. The copy is made in the same transaction as what follows, so it is
// complete and consistent. It lives in the same database: an undo for a reset, not protection against losing the
// database. The schema's comment says it is one of Mata's, and why and when it was taken.

const BACKUP_PREFIX = 'backup_';

/** Copies every table of TABLES into a new backup schema, inside the open transaction. Returns its name and rows. */
export async function backUp(client, reason) {
  const now = new Date();
  const stamp = now.toISOString().slice(0, 19).replace(/-/g, '_').replace('T', '_').replace(/:/g, '');
  let name = `${BACKUP_PREFIX}${stamp}`;
  for (let n = 2; (await client.query('SELECT 1 FROM pg_namespace WHERE nspname = $1', [name])).rowCount; n++) {
    name = `${BACKUP_PREFIX}${stamp}_${n}`;
  }
  await client.query(`CREATE SCHEMA ${quote(name)}`);
  const existing = await existingTables(client);
  let rows = 0;
  for (const table of ALL_TABLES.filter((t) => existing.has(t))) {
    const { rowCount } = await client.query(`CREATE TABLE ${quote(name)}.${quote(table)} AS TABLE public.${quote(table)}`);
    rows += rowCount;
  }
  const { rows: [last] } = await client.query('SELECT max(name) AS name FROM schema_migrations');
  const about = { mata_backup: 1, reason, taken_at: now.toISOString(), database_update: last?.name ?? null, rows };
  await client.query(`COMMENT ON SCHEMA ${quote(name)} IS ${literal(JSON.stringify(about))}`);
  return { name, rows };
}

/** Mata's backup schemas, newest first: { name, reason, taken_at, database_update, rows }. */
export async function listBackups(client) {
  const { rows } = await client.query(
    `SELECT nspname AS name, obj_description(oid, 'pg_namespace') AS about
       FROM pg_namespace WHERE nspname LIKE $1 ORDER BY nspname DESC`,
    [`${BACKUP_PREFIX}%`],
  );
  return rows.flatMap(({ name, about }) => {
    try {
      const parsed = JSON.parse(about);
      return parsed?.mata_backup ? [{ name, ...parsed }] : [];
    } catch {
      return [];
    }
  });
}

const literal = (text) => `'${text.replace(/'/g, "''")}'`;

/** Asks a question in the terminal; true only when the answer is `word`. Refuses when nobody can be asked. */
export async function confirm(question, word, flag = '--yes') {
  if (!process.stdin.isTTY) {
    throw new DbError(`Run it in a terminal to be asked first, or add ${flag}.`);
  }
  const { createInterface } = await import('node:readline/promises');
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  let answer = '';
  try {
    answer = await prompt.question(`${question}\nType ${word} to go on: `);
  } catch (error) {
    // Ctrl+C or Ctrl+D: the same as no.
    if (error.code !== 'ABORT_ERR') throw error;
  } finally {
    prompt.close();
  }
  return answer.trim() === word;
}

/** Runs a script's main function and prints a DbError as one line. */
export function run(main, label) {
  main().catch((error) => {
    console.error(error instanceof DbError ? `${label}: ${error.message}` : error);
    process.exitCode = 1;
  });
}
