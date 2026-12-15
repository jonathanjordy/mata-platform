import 'server-only';
import { connection } from 'next/server';
import pg from 'pg';

/**
 * Mata's connection to its PostgreSQL database, the one in DATABASE_URL (.env at the repo root, or the container's
 * settings). Only a module's index.js uses it. A module writes only its own tables (docs/ERD.md); it may read another
 * module's tables to show names and what a record is, but changes them only by calling that module.
 *
 * The pool is global because Next.js can load a module more than once in development. Every query first waits for a
 * request (`connection()`), so a page that reads the database is rendered when someone opens it, never ahead of time
 * by `next build`, when there may be no database to read.
 */
function pool() {
  if (!globalThis.mataPool) {
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL is not set. Copy .env.example to .env at the repo root and fill it in.');
    }
    globalThis.mataPool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
  }
  return globalThis.mataPool;
}

/** Runs one statement and returns its rows. */
export async function query(text, params = []) {
  await connection();
  return (await pool().query(text, params)).rows;
}

/**
 * Runs `work(db)` in one transaction: all of it or none of it. `db.query(text, params)` returns rows, like `query`;
 * `db.result(text, params)` returns pg's whole result, with `rowCount`.
 *
 * When one module's change needs another module's, the first opens the transaction and passes its `db` to the other
 * module's function, which passes it on here as `outer`: the work then joins that transaction instead of opening one,
 * so both modules' changes are saved together or not at all.
 */
export async function transaction(work, outer) {
  if (outer) return work(outer);
  await connection();
  const client = await pool().connect();
  const db = {
    query: async (text, params = []) => (await client.query(text, params)).rows,
    result: (text, params = []) => client.query(text, params),
  };
  try {
    await client.query('BEGIN');
    const result = await work(db);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

/** Whether `error` is the database refusing a delete because another row still points at it. */
export const isStillUsed = (error) => error?.code === '23503';

/** Whether `error` is the database refusing a second row with the same value where only one may have it. */
export const isDuplicate = (error) => error?.code === '23505';

/**
 * Makes changes under `key`, such as 'mata.metadata', wait for each other until this transaction ends, so a check
 * such as "no other edit is waiting" still holds when the change is saved.
 */
export const lockFor = (db, key) => db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [key]);
