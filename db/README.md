# Mata's database

Mata stores its data in PostgreSQL. This folder holds what creates the tables, what goes into them when Mata is installed, and the scripts that do both. The tables are the ones in [docs/ERD.md](../docs/ERD.md). Admin, Business Metadata and Approvals read and write them. The Data Catalog and the Data Marketplace still run on their `mockData.js`, and the catalog's demo rows here are unused until it moves.

```
db/
├── migrations/   the database updates: numbered SQL files that create and change the tables
├── base/         always loaded: what every install needs, whatever the organization
├── demo/         loaded only when asked: the sample company, to show how Mata works
├── connect.mjs   what the scripts share: the connection, the list of tables, backups
├── migrate.mjs   applies the database updates
├── seed.mjs      loads base and demo, and resets the database to a fresh start
└── backups.mjs   lists, restores and deletes the copies a reset keeps
```

## Getting a database

The database runs in Docker (see `deployment/compose.yaml`). For development, from the repo root:

```bash
cp deployment/.env.example deployment/.env      # once: set POSTGRES_PASSWORD
cp .env.example .env                            # once: the same password in DATABASE_URL
docker compose -f deployment/compose.yaml up -d db
```

Every script connects to the database in `DATABASE_URL`. When it isn't set, they read it from `.env` at the repo root, as Next.js does.

## Setting it up

```bash
conda run -n n-metadata-management npm run db:migrate                 # create or update the tables
conda run -n n-metadata-management npm run db:seed                    # load the base data
conda run -n n-metadata-management npm run db:seed -- --demo          # then, if wanted, the sample company
```

Loading the demo data is its own step, on purpose: an organization chooses whether it wants the sample company. It works only on a fresh install (see Seeding never overwrites anything).

## Database updates

Each file in `migrations/` is one change to the tables, such as `0001_admin.sql`. `npm run db:migrate` applies the ones that haven't run yet, in the order of their numbers, each in its own transaction, and records them in `schema_migrations`. `npm run db:migrate -- --status` lists which ran.

- **A file that ran is never run again,** so a change is always a new file with the next number, never an edit to an old one.
- **Two copies of Mata starting at once** don't both update: the runner holds a lock while it works.
- **The first four files** create the 28 tables of the ERD, one file per module. Their header lists the conventions: identity columns for ids, `jsonb` for lists, `boolean` for yes or no, `timestamptz` for times, and foreign keys that a transaction can check at commit.
- **Roles, permissions and `role_permissions` are fixed (AC-1).** Triggers refuse any change to them, unless the transaction has turned on `mata.release_update`. Only database updates and the seed script do; the app never does.

## Base and demo

| | Base | Demo |
|---|---|---|
| When | Every install, once, into an empty database | Only with `--demo`, into a database that holds nothing but the base data |
| What | Roles, permissions and which role has which (PRD 4.1); data types, dataset types, the four confidentiality levels, data element categories; one user, the platform administrator: login `admin`, password `admin`, to be changed at the first sign-in | The sample company: 27 divisions, 43 people, data domains, roles held, a catalog of 6 data sources and 20 assets, 14 datasets and 14 data elements in the repository, and 36 approval tickets with their history |
| Rule | Nothing about any one organization. No bank terms, no currency | Anything, as long as it's realistic |

The admin's password is stored only as a scrypt hash (`password_hash`, format in docs/ERD.md), and `must_change_password` makes the first sign-in ask for a new one. Sign-in isn't built yet, so for now nothing reads either. The sample users have no password.

Data domains are in demo, not base: every organization names its own. A fresh install without the demo data starts with none, and a platform administrator adds them in the Admin Panel.

The demo data is the sample data the pages showed before they read the database, moved into these tables. Three things differ from it:

- **The repository's history is stored as tickets.** The ERD has the governance panel read who submitted and approved a record from its published submissions and their tickets. So each of the 12 older datasets and 12 older data elements has an approved ticket (DG-DS-1 to 12, DG-DE-1 to 12). The tickets of the old sample data follow them: its DG-DS-1 is DG-DS-13, and its DG-DE-1 is DG-DE-13. The older data element tickets have no linked dataset ticket.
- **Some sample data isn't carried over,** because its tables are planned for later: Marketplace listings, table profiles, data quality, lineage and query logs. The catalog and the marketplace are left for later development.
- **Ticket history is stored as rows, not sentences.** Each event a sample ticket shows besides its decisions, such as "took this ticket and DG-DE-13", is a row in `approval_events`, and the page writes the sentence. The data element Hendra Gunawan deleted from DG-DE-14 keeps its approval item, with `deleted_at` set.

## The files

One folder per module and one file per table: `demo/approvals/approval_tickets.json` fills `approval_tickets`. Each file is a list of rows, and each row's fields are the table's columns.

```json
{
  "$key": "division:divisi-kredit",
  "name": "Divisi Kredit",
  "data_steward_id": "@user:hendra.gunawan",
  "data_owner_id": "@user:hana.wijayanti",
  "hidden_at": null
}
```

- **Ids aren't written in the files.** The database gives each row its id.
- **`$key`** names a row so other rows can point at it. It is not saved. Keys are unique across base and demo, and read as `<what>:<which>`, such as `user:budi.santoso` or `ticket:DG-DS-4`. Only rows of a table with an `id` column can have one.
- **`"@<key>"`** in any column is replaced by that row's id. Demo rows can point at base rows, not the other way around. A row may point at one loaded after it, such as a division pointing at its data steward, who belongs to a division. It is saved empty, then filled in once everything is in. To store text that really starts with `@`, write `@@`.
- **Lists and objects**, such as `aliases` and `tags`, are saved as `jsonb`. `true` and `false`, or 1 and 0, are saved as booleans.
- **Times** are ISO 8601 with the time zone, such as `2026-11-03T09:12:00+07:00`, and saved as `timestamptz`.

A new table goes in a database update, and in `TABLES` in `connect.mjs`, in the order it can be loaded. A table base rows are looked up in, on a database that already has the base data, also needs its unique column in `NATURAL_KEYS` in `seed.mjs`.

## Seeding never overwrites anything

```bash
conda run -n n-metadata-management npm run db:seed -- --check          # check the files, no database needed
```

- The base data is skipped if it is already there.
- The demo data is refused once the database holds records of its own.
- Everything is saved in one transaction: all of it or none of it. Foreign keys are checked once, at the end, so a row may point at one loaded after it.

## Starting over

When the organization has seen enough of the sample company, a reset gives a fresh start: the database ends up exactly as a new install leaves it, with only the base data.

```bash
conda run --no-capture-output -n n-metadata-management npm run db:reset                  # remove everything, keep only the base data
conda run --no-capture-output -n n-metadata-management npm run db:reset -- --demo        # the same, then load the demo data again
conda run -n n-metadata-management npm run db:reset -- --yes                             # without asking, such as in a container
```

There is no separate reset script: `npm run db:reset` runs `node db/seed.mjs --reset`. A reset ends by loading the base data again, so it needs the same reading, checking and inserting that seeding does.

### What happens, in order

1. **The files are checked,** as for any seeding: every table known, every pointer resolved. If they are broken, nothing is touched.
2. **It asks.** The prompt says what will be deleted, and only typing `reset` goes on. Any other answer, Ctrl+C or Ctrl+D stops with "Nothing was changed". Where nobody can be asked, such as in a container or a script, it refuses unless `--yes` is given.
3. **It opens one transaction.** Everything from here on is saved together, or not at all.
4. **It copies every table in `TABLES`** into a backup schema named for the time, such as `backup_2026_12_14_093000` (see Backups).
5. **It empties those tables** in one `TRUNCATE`, and new ids start from 1 again.
6. **It loads the base data,** as on a new install. With `--demo`, it loads the demo data too.
7. **It saves.** Foreign keys are checked here: if any row points at one that no longer exists, everything is undone. The output names the backup, how many rows were deleted and how many were loaded.

### What it deletes

Everything in the tables `TABLES` lists, not only the demo data:

- **What people added:** their records, tickets, people and settings.
- **Changes to the base data:** a renamed data type, or a new admin password, goes back to the default.

That is the only way for now. Once people work in the database, nothing marks which rows came from the demo, so the demo rows can't be removed on their own.

A table that isn't in `TABLES` isn't emptied. If it points at one of the tables that are, the reset is refused and names it, so add it to `TABLES`.

## Backups

A reset, and a restore, first copy every table in `TABLES` into a schema of their own, in the same database. A schema is a folder of tables; Mata's own tables are in `public`. The copy is made in the same transaction as the reset, so it is complete and consistent.

```bash
conda run -n n-metadata-management npm run db:backups                              # list them, newest first
conda run --no-capture-output -n n-metadata-management npm run db:restore -- <name>  # put every table back as it was
conda run --no-capture-output -n n-metadata-management npm run db:backups -- --delete <name>
conda run --no-capture-output -n n-metadata-management npm run db:backups -- --keep 3   # delete all but the newest 3
```

- **A restore can be undone too:** it copies the tables as they are into a new backup before putting the old copy back. It asks first, like a reset, unless `--yes` is given. New ids carry on from the highest id restored.
- **A copy from before a database update** can be restored as long as no column it holds was removed since. A table or column added since is left empty.
- **Only Mata's own copies** are listed, restored or deleted: schemas named `backup_…` whose comment marks them as Mata's.
- **They are never deleted for you.** They stay until you delete them.
- **They are an undo, not a backup against disaster.** They live in the same database, so losing the database loses them too. Copying the database somewhere else on a schedule (`pg_dump`) is part of deployment (docs/TODO.md).
