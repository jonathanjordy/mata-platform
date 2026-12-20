# Mata's database

Mata stores its data in PostgreSQL. This folder holds what creates the tables, what goes into them when Mata is installed, and the script that does both. The tables are the ones in [docs/ERD.md](../docs/ERD.md). Admin, Business Metadata and Approvals read and write them. The Data Catalog and the Data Marketplace still run on their `mockData.js`, and the catalog's demo rows here are unused until it moves.

```
db/
├── tables/       creates the tables: one SQL file per module
├── base/         always loaded: what every install needs, whatever the organization
├── demo/         loaded only when asked: the sample company, to show how Mata works
├── connect.mjs   the connection, and the list of tables
└── seed.mjs      creates the tables, loads base and demo, and resets the database to a fresh start
```

## Getting a database

The database runs in Docker (see `deployment/compose.yaml`). For development, from the repo root:

```bash
cp .env.example .env                            # once: set SESSION_SECRET; DATABASE_URL fits the database's defaults
docker compose -f deployment/compose.yaml up -d db
```

`seed.mjs` connects to the database in `DATABASE_URL`. When it isn't set, it reads it from `.env` at the repo root, as Next.js does.

## Setting it up

```bash
conda run -n n-metadata-management npm run db:seed                    # create the tables and load the base data
conda run -n n-metadata-management npm run db:seed -- --demo          # then, if wanted, the sample company
```

Loading the demo data is its own step, on purpose: an organization chooses whether it wants the sample company. It works only on a fresh install (see Seeding never overwrites anything).

## The tables

`tables/` creates the 27 tables of the ERD, one SQL file per module. `npm run db:seed` runs them when the database has none of the tables yet, and skips them otherwise. The header of `admin.sql` lists the conventions: identity columns for ids, `jsonb` for lists, `boolean` for yes or no, `timestamptz` for times, and foreign keys that a transaction can check at commit.

- **To change a table, edit its file,** then run `npm run db:reset`, or `npm run db:reset -- --demo` to get the sample company back. That drops every table and creates them again, so every record is deleted. A database that already has the tables isn't changed any other way.
- **There are no migrations for now,** because nobody uses Mata yet and there are no records to keep. They come back when Mata is published (docs/TODO.md).
- **Two copies of Mata starting at once** don't both create the tables: the script holds a lock while it works.
- **Roles, permissions and `role_permissions` are fixed (AC-1).** Triggers refuse any change to them, unless the transaction has turned on `mata.release_update`. Only the seed script does; the app never does.

## Base and demo

| | Base | Demo |
|---|---|---|
| When | Every install, once, into an empty database | Only with `--demo`, into a database that holds nothing but the base data |
| What | Roles, permissions and which role has which (PRD 4.1); data types, dataset types, the four confidentiality levels; one user, the platform administrator, who is also the council's first metadata specialist: email `admin@mata.com`, password `admin` | The sample company: 27 divisions, 43 people, data domains, roles held, a catalog of 6 data sources and 20 assets, 14 datasets and 14 data elements in the repository, and 36 approval tickets with their history |
| Rule | Nothing about any one organization. No bank terms, no currency | Anything, as long as it's realistic |

The admin's password is stored only as a scrypt hash (`password_hash`, format in docs/ERD.md), and so are the sample users' passwords. Each sample user signs in with their first and last name joined, in lowercase, then `@mata.com`. The password is their first name with `123` after it: Ani Wijaya is `aniwijaya@mata.com`, `ani123`. `must_change_password` is set for the admin, so Mata asks for a new password at the first sign-in (AD-10). The sample users keep theirs.

Data domains are in demo, not base: every organization names its own. A fresh install without the demo data starts with none, and a platform administrator adds them in the Admin Panel.

The demo data is the sample data the pages showed before they read the database, moved into these tables. Three things differ from it:

- **The repository's history is stored as tickets.** The ERD has the governance panel read who submitted and approved a record from its published submissions and their tickets. So each of the 12 older datasets and 12 older data elements has an approved ticket (DG-DS-1 to 12, DG-DE-1 to 12). The tickets of the old sample data follow them: its DG-DS-1 is DG-DS-13, and its DG-DE-1 is DG-DE-13. The older data element tickets have no linked dataset ticket.
- **Some sample data isn't carried over,** because its tables are planned for later: Marketplace listings, table profiles, data quality, lineage and query logs. The catalog and the marketplace are left for later development.
- **Ticket history is stored as rows, not sentences.** Each event a sample ticket shows besides its decisions, such as "took this ticket and DG-DE-13", is a row in `approval_events`, and the page writes the sentence. The data element Hendra Gunawan deleted from DG-DE-14 keeps its approval item, with `deleted_at` set.

## The files

One folder per module and one file per table: `demo/approvals/approval_tickets.json` fills `approval_tickets`. Each file is a list of rows, and each row's fields are the table's columns.

```json
{
  "$key": "division:credit-division",
  "name": "Credit Division",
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

A new table goes in its module's file in `tables/`, and in `TABLES` in `connect.mjs`, in the order it can be loaded. A table base rows are looked up in, on a database that already has the base data, also needs its unique column in `NATURAL_KEYS` in `seed.mjs`.

## Seeding never overwrites anything

```bash
conda run -n n-metadata-management npm run db:seed -- --check          # check the files, no database needed
```

- The base data is skipped if it is already there.
- The demo data is refused once the database holds records of its own.
- Everything is saved in one transaction: all of it or none of it. Foreign keys are checked once, at the end, so a row may point at one loaded after it.

## Starting over

When the organization has seen enough of the sample company, a reset gives a fresh start: the database ends up exactly as a new install leaves it, with only the base data. **It can't be undone:** no copy of the deleted records is kept.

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
4. **It drops every table in `TABLES`** and creates them again from `tables/`, so new ids start from 1 again.
5. **It loads the base data,** as on a new install. With `--demo`, it loads the demo data too.
6. **It saves.** Foreign keys are checked here: if any row points at one that no longer exists, everything is undone. The output says how many rows were deleted and how many were loaded.

### What it deletes

Every table `TABLES` lists, with everything in it, not only the demo data:

- **What people added:** their records, tickets, people and settings.
- **Changes to the base data:** a renamed data type, or a new admin password, goes back to the default.

That is the only way for now. Once people work in the database, nothing marks which rows came from the demo, so the demo rows can't be removed on their own.

A table that isn't in `TABLES` isn't dropped. If it points at one of the tables that are, the reset is refused and names it. That happens after a table is renamed or removed in `tables/`: drop the old one by hand.

## How the modules use it

Admin, Business Metadata and Approvals moved here from sample data in December 2026. These are the patterns they follow, for whoever moves the next module.

- **One module, its own tables.** A module reads and writes PostgreSQL through `src/lib/db.js`, and writes only its own tables. It may read another module's tables, to show names and to know what a record is, but changes them only by calling that module.
- **Ids, not names.** Everything that names a person, division or list value stores its id, so renaming one renames it everywhere (AD-7).
- **One save across two modules.** The caller opens the transaction with `transaction()` and passes its `db` along; a function that gets one joins it instead of opening its own. Business Metadata opens it for Add Metadata, resubmitting and edits, and hands `db` to Approvals. Admin opens it to replace a data steward or data owner, or to take someone off the metadata specialist council. It gets the Approvals function to call from the server action, because Approvals already imports Admin.
- **One lock.** Business Metadata and Approvals share `lockFor(db, 'mata.metadata')`, so two saves never number tickets or publish at the same time.
- **Approved tickets are copied into the repository inside the approval itself (AP-28, AP-43).** Approvals' `decide` takes a `publish` function, which the server action passes in as Business Metadata's `publishApproved`, so Approvals never imports Business Metadata. A data element ticket linked to a dataset ticket waits for it, and the decision that approves the dataset publishes both, data elements first, in the same transaction (AP-12). A data element edit has no dataset ticket and is published as soon as it is approved.
- **Ticket history is rows, not text.** Decisions are in `approval_decisions`; everything else that happens to a ticket is in `approval_events`. The Approvals module builds the sentences when it reads them.
- **The governance panel isn't stored.** It is read from a record's published submissions and their tickets: the submitter from the newest direct edit by a platform administrator (`edited_by_id` set, AP-53), or else from the oldest submission; the approvers from the newest submission that has a ticket.

After moving a module, go through its whole flow in the app, signing in as each person involved. Then restart Mata and check that everything is still there.

### Still on sample data

These pages read their module's `mockData.js`. That is expected, not a bug. When each one moves is in docs/TODO.md, under Later.

- **The Data Catalog.** Its tables (`data_sources`, `scans`, `catalog_assets`, `catalog_columns`) and their demo rows are here, but unused. The two differ: in `mockData.js` every table shows the same nine columns, with glossary names that aren't data elements, while `demo/` gives each table its own. The Profiling, Data Quality, Lineage and Data Sample tabs have no tables yet, and data samples are never stored.
- **The catalog's one link into the repository.** Sample table `cat-002` points at dataset `7` of the demo data (`tableDatasetLinks` in the catalog's `mockData.js`). Without the demo data the link shows nothing.
- **The Data Marketplace.** It has no tables yet. Its listings name owners such as `Risk Dept`, which aren't divisions.
