#!/usr/bin/env node
/**
 * The copies a reset keeps, in backup schemas such as backup_2026_12_14_093000 (see db/README.md, Starting over).
 *
 *   node db/backups.mjs                    lists them, newest first
 *   node db/backups.mjs --restore <name>   puts every table back as it was in that copy. The tables as they are now
 *                                          are copied into a new backup first, so a restore can be undone too
 *   node db/backups.mjs --delete <name>    deletes one copy for good
 *   node db/backups.mjs --keep <n>         deletes all but the newest n copies
 *
 * --restore and --delete ask first, unless --yes is given.
 */
import {
  ALL_TABLES, DbError,
  allowFixedTables, backUp, commit, confirm, connect, databaseUrl, describe, existingTables, listBackups, quote, run,
} from './connect.mjs';

function options(argv) {
  const result = { action: 'list', name: null, keep: null, yes: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--yes') result.yes = true;
    else if ((arg === '--restore' || arg === '--delete') && argv[i + 1]) {
      result.action = arg.slice(2);
      result.name = argv[++i];
    } else if (arg === '--keep' && /^\d+$/.test(argv[i + 1] ?? '')) {
      result.action = 'keep';
      result.keep = Number(argv[++i]);
    } else {
      throw new DbError(`Unknown option ${arg}. Use --restore <name>, --delete <name>, --keep <n> or --yes.`);
    }
  }
  return result;
}

async function ask(opts, question, word) {
  if (opts.yes) return;
  const ok = await confirm(question, word).catch((error) => {
    throw new DbError(error.message);
  });
  if (!ok) throw new DbError('Nothing was changed.');
}

/** The backup called `name`, or an error listing the ones there are. Only Mata's own backup schemas are found. */
function find(backups, name) {
  const backup = backups.find((b) => b.name === name);
  if (!backup) {
    const names = backups.map((b) => b.name);
    throw new DbError(`No backup called ${name}.${names.length ? ` There are: ${names.join(', ')}` : ' There are none.'}`);
  }
  return backup;
}

const columnsOf = async (client, schema, table) =>
  (await client.query(
    'SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = $2 ORDER BY ordinal_position',
    [schema, table],
  )).rows.map(({ column_name: name }) => name);

async function restore(client, opts, backups) {
  const backup = find(backups, opts.name);
  await ask(
    opts,
    `This replaces every record in ${describe(databaseUrl())} with the copy ${backup.name}, taken ` +
      `${backup.taken_at} before a ${backup.reason}. Anything added since is replaced too, but the tables as they ` +
      'are now are copied into a new backup first.',
    'restore',
  );

  const existing = await existingTables(client);
  const tables = ALL_TABLES.filter((table) => existing.has(table));
  const report = [];
  await client.query('BEGIN');
  try {
    await allowFixedTables(client);
    await client.query('SET CONSTRAINTS ALL DEFERRED');
    const copy = await backUp(client, 'restore');
    report.push(`Copy of every table before the restore: backup schema ${copy.name} (${copy.rows} rows).`);

    await client.query(`TRUNCATE ${tables.map(quote).join(', ')} RESTART IDENTITY`);
    let total = 0;
    for (const table of tables) {
      const saved = await columnsOf(client, backup.name, table);
      if (!saved.length) continue; // the table came with a later database update: it stays empty
      const now = new Set(await columnsOf(client, 'public', table));
      const gone = saved.filter((column) => !now.has(column));
      if (gone.length) {
        throw new DbError(
          `${table} no longer has the column ${gone.join(', ')}, which ${backup.name} holds. ` +
            `That copy was taken at database update ${backup.database_update}, before the tables changed.`,
        );
      }
      const columns = saved.map(quote).join(', ');
      const { rowCount } = await client.query(
        `INSERT INTO public.${quote(table)} (${columns}) OVERRIDING SYSTEM VALUE ` +
          `SELECT ${columns} FROM ${quote(backup.name)}.${quote(table)}`,
      );
      total += rowCount;
      // New ids carry on from the highest one restored.
      if (saved.includes('id')) {
        await client.query(
          `SELECT setval(pg_get_serial_sequence($1, 'id'), coalesce((SELECT max(id) FROM public.${quote(table)}), 0) + 1, false)`,
          [`public.${table}`],
        );
      }
    }
    report.push(`Restored ${total} rows from ${backup.name}.`);
    await commit(client);
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    if (error instanceof DbError) throw new DbError(`${error.message} Nothing was changed.`);
    throw error;
  }
  report.forEach((line) => console.log(line));
}

async function drop(client, opts, names) {
  if (!names.length) {
    console.log('Nothing to delete.');
    return;
  }
  await ask(opts, `This deletes ${names.length === 1 ? 'the backup' : `${names.length} backups`} ${names.join(', ')} for good.`, 'delete');
  await client.query('BEGIN');
  try {
    for (const name of names) await client.query(`DROP SCHEMA ${quote(name)} CASCADE`);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  }
  console.log(`Deleted ${names.join(', ')}.`);
}

async function main() {
  const opts = options(process.argv.slice(2));
  const client = await connect();
  try {
    const backups = await listBackups(client);
    if (opts.action === 'list') {
      if (!backups.length) {
        console.log(`${describe(databaseUrl())} has no backups. A reset or a restore makes one.`);
        return;
      }
      for (const b of backups) {
        console.log(`${b.name.padEnd(30)} before a ${b.reason.padEnd(8)} ${b.taken_at}  ${b.rows} rows`);
      }
      console.log('Restore one with: npm run db:restore -- <name>');
    } else if (opts.action === 'restore') {
      await restore(client, opts, backups);
    } else if (opts.action === 'delete') {
      await drop(client, opts, [find(backups, opts.name).name]);
    } else {
      await drop(client, opts, backups.slice(opts.keep).map((b) => b.name));
    }
  } finally {
    await client.end();
  }
}

run(main, 'Backups');
