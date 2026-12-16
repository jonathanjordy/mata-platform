/**
 * What seed.mjs uses to reach Mata's PostgreSQL database, and the list of its tables.
 *
 * The database is the one in DATABASE_URL. When it isn't set, it is read from .env at the repo root, as Next.js does.
 */
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..');

// Every table, by module (docs/ERD.md): each module's are created by db/tables/<module>.sql. In loading order: a row should point only at rows loaded
// before it. A pointer to a row loaded later (divisions point at their data steward, who belongs to a division) is
// saved empty and filled in once everything is in. A reset drops these tables and creates them again.
export const TABLES = {
  admin: [
    'roles', 'permissions', 'role_permissions',
    'data_domains', 'data_types', 'dataset_types', 'confidentiality_levels',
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
 * Only the seed script calls it; the app never does.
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
