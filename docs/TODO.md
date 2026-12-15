# Mata to-do list

Everything already thought through but not built yet. What each item should do is in [PRD.md](PRD.md); how it is stored is in [ERD.md](ERD.md). When an item is built, take it off this list and mark the PRD section Built.

## Now: business flow

The next pieces of the business flow, built on the database.

| Item | What it is | Where it is described |
|---|---|---|
| **Edit history of a data element** | Every edit is kept and shown on the data element's page: when it was edited, by whom, and what changed, so people can tell it is not the version they knew. A first step towards Change history in the Later list | PRD 6.2 |
| **Archive mechanism** | Take an approved dataset or data element out of use, and bring it back (unarchive). The request goes through Approval Management as an Archival or Unarchival ticket; if it is rejected, the record stays as it was. The Archive buttons were taken off the dataset and data element pages until this is built. Still open: who approves it, whether an archived record still shows in search and the repository, and what happens to the datasets that use an archived data element | PRD 6.2, section 7; open question 4 |
| **Full pagination in the repository** | Page through long lists of datasets and data elements | PRD 6.2 |
| **Permission checks** | One `can(person, permission)` check in the Admin module, with which role has which permission read from `role_permissions`. It replaces today's separate checks such as `isPlatformAdministrator`, `canSubmitMetadata` and `canEditMetadata`. Every server action checks it, menus and buttons hide what a person can't use, and a page they can't open says who to ask. Submitting metadata is already limited to data stewards and above; with this, so is opening Approval Management, and platform users no longer see Configure Metadata. Works with the temporary user switcher. Not to start until the matrix in PRD 4.1 is confirmed for enforcing | PRD 4.1, AC-1 to AC-7 |

## Next: database, in build order

The Catalog stays on sample data (decided 14 Dec 2026): its pages keep reading `mockData.js`. Its tables and demo rows are in the database already, unused until the catalog is picked up again.

1. **Admin:** built (14 Dec 2026). The Admin module reads and writes PostgreSQL through `src/lib/db.js`: divisions, users (a new one gets a `login` from their name), the five pick lists, `role_members` for metadata specialists and platform administrators, and `access_change_log` for every role added or removed and every steward or owner replaced (AC-7). Everything that names a person, division or list value stores its id, so renaming one renames it everywhere (AD-7), and people are passed around by user id (built 15 Dec 2026).
2. **Business Metadata and Approvals:** built together (14 Dec 2026), because Add Metadata writes both in one go. Business Metadata reads and writes the submission tables and the repository tables; Approvals reads and writes tickets, items, steps, decisions and `approval_events`. Both `mockData.js` files, `src/lib/sampleStore.js` and `src/proxy.js` are gone, and `db/demo` is the only copy of the sample company. Records and tickets are addressed by database id (`/repository/dataset/7`); ticket ids such as `DG-DS-13` are worked out from kind and number. Dates are stored as times and formatted on the page. Drafts are in `metadata_drafts`, for the person who saved them (built 15 Dec 2026).

### How the move was built

Kept for whoever moves the next module.

- **Database container, connection, updates, sample data, reset and backups, app container:** see `deployment/README.md` and `db/README.md`. Starting Mata loads only the base data; the demo company is loaded on purpose with `npm run db:seed -- --demo` (decided 14 Dec 2026). Backup schemas are an undo, not a disaster backup: they live in the same database.
- **One module, its own tables:** a module writes only its own tables. It may read another module's tables, to show names and to know what a record is, but changes them only by calling that module.
- **Saving across modules in one go (decided 14 Dec 2026):** the caller opens the transaction with `transaction()` from `src/lib/db.js` and passes its `db` along; a function that gets one joins it instead of opening its own. Add Metadata, resubmitting and edits are opened by Business Metadata, which hands `db` to Approvals. Business Metadata and Approvals share one lock (`lockFor(db, 'mata.metadata')`), so two saves never number tickets or publish at the same time.
- **Copying approved tickets into the repository (AP-28, AP-43):** happens inside the approval itself. Approvals' `decide` takes a `publish` function, which the server action passes in as Business Metadata's `publishApproved`; that keeps Approvals from importing Business Metadata. Data element tickets are published before their dataset ticket, in the same transaction as the decision.
- **Ticket history:** decisions are rows in `approval_decisions`; everything else that happens to a ticket (taken, released, steps handed over, retracted, archived, resubmitted, data elements changed or deleted, cancelled) is a row in `approval_events`. The rows hold ids, not text: the Approvals module builds the sentences when it reads them.
- **Governance panel:** read from a record's published submissions and their tickets, not stored. The submitter comes from the oldest approved submission, the approvers from the newest.

**Staying on sample data after the move**

These have no tables in the first build, so they keep reading `mockData.js`. Expected, not a bug:

- The whole Data Catalog (decided 14 Dec 2026). Its tables (`data_sources`, `scans`, `catalog_assets`, `catalog_columns`) and their demo rows are in the database, but the catalog pages keep reading `mockData.js` until the catalog is picked up again. The sample data differs from `db/demo`: every sample table shows the same nine columns, with typed-in descriptions and glossary names that aren't data elements, while `db/demo` gives each table its own. The Profiling, Data Quality, Lineage and Data Sample tabs have no tables at all yet (ERD, Catalog, later); data samples are never stored.
- The catalog's one link into the repository: sample table `cat-002` points at dataset `7` in the demo data (`tableDatasetLinks` in the catalog's `mockData.js`) and reads it through `getDataset`. Without the demo data the link shows nothing.
- The Data Marketplace (Later list above). Its listings name owners such as `Risk Dept`, which aren't divisions.
- Data element categories: the table is in the ERD, but nothing uses it (see Waiting for a decision).

**Checking it**

There are no automated tests. After each build step, go through the whole flow with the user switcher: submit, approve at every step, reject and resubmit, edit an approved record, change roles in the Admin Panel. Then restart the app and make sure everything is still there.

## Later: agreed, not to be started until picked up

| Topic | What it is |
|---|---|
| **Data elements in review** | A list anyone can see of the data elements currently in an approval ticket, so people see a name is already on its way. Unique names against the repository are built (PRD AP-49); this would also catch names in open tickets before they reach the metadata specialist |
| **Change history** | A timeline for each dataset and data element of what changed, when and by whom, like a list of git commits |
| **Delegation** | A data owner hands their approvals to someone else while away |
| **Reminders and deadlines** | Approvers are reminded of waiting tickets, with a target time to decide |
| **Links between data elements** | Contains, References and Is Derived From links from one data element to another, such as Customer Lifetime Value is derived from Order Amount. They need a way to be entered and approved first, and may belong with lineage. Until then a data element page lists only the datasets that use it |
| **Linking the catalog to the repository** | Linking a table to a dataset and a column to a data element from the catalog. The pages already show a link (one sample table, to dataset 7 of the demo data), and the Glossary column has a Connect button that does nothing yet. Still open: who may link, whether a link needs approval, and whether one table may serve more than one dataset. This is when the catalog's core moves onto the database: data sources, tables and columns, with the links in `catalog_assets.dataset_id` and `catalog_columns.data_element_id` (decided 14 Dec 2026) |
| **Marketplace: listings and access requests** | The Data Marketplace's database tables: `listings`, `access_requests` and `access_request_items` (ERD, Marketplace, later). Until then the marketplace runs on sample data, and approvals cover only dataset and data element submissions |
| **Colour tokens** | Replace the hex colour classes used across `src/` (`text-[#1A1A1A]`, `bg-[#A7D129]`, `ring-[#A7D129]`, `text-[#5A7416]`, `bg-[#FAFAFA]`, the `shadow-[…]` values) with named Tailwind theme tokens from the design system: `mata-ink`, `mata-lime`, `mata-lime-hover`, `mata-lime-ink`, `mata-surface-subtle`, and `shadow-card`, `shadow-hover`, `shadow-raised`, `shadow-canvas`. Define them once in `tailwind.config.js` with CSS variables in `globals.css`, then update `CLAUDE.md` and `design_guidelines.json` to name the tokens. A pure refactor: nothing should look different. Raised by the Hallmark check on the lineage explorer |

## Future

| Topic | What it is |
|---|---|
| **Login and roles** | Real sign-in. It finds the user through `users.login`, and the permission checks then use that user instead of the temporary user switcher in the header, which goes away. A new install's only user is `admin` with the password `admin` (PRD open question 8): signing in checks `users.password_hash`, and while `must_change_password` is set, Mata asks for a new password before anything else |
| **Catalog Management** | Register data sources and run scans (PRD 6.6) |
| **Python scanner** | Reads tables and columns from the organization's databases into the catalog |
| **Marketplace access approval** | Approving the access requests the marketplace cart sends (PRD 6.7) |
| **Disaster backups** | Copy the database somewhere else on a schedule (`pg_dump` from the `db` container), so losing the server doesn't lose the data. The Docker install itself is built (`deployment/README.md`); the backup schemas a reset keeps live in the same database and don't cover this |

## Waiting for a decision

These block or shape items above. The full wording is in the PRD and ERD.

- **PRD open questions** (section 10): how people sign in, which decides what `users.login` holds; whether the current owner also approves an edit that moves a record to another division; who approves archival, deletion and access requests; whether approved datasets appear in the marketplace automatically; what happens to approved data elements when their dataset ticket is archived.
- **ERD questions to settle:** whether marketplace listings are always datasets; what the first part of a catalog path is.
- **Design system gaps:**
  - The Retracted, Archived and Cancelled statuses have no badge colors in the design system. Cancelled and Archived use gray for now, and Retracted uses the red of Rejected.
  - The Dataset badge and the Waiting for approval badge are the same blue.
  - The lime-filled "Waiting for action" tag on tickets isn't in the design system.
  - The design system still describes the old approval chain (Steward → Owner → Specialist → Head) and uses names with underscores in its examples.
- **"Submitted By" once a record can be edited:** the governance panel on a dataset or data element page shows who submitted it. For now an approved edit keeps the original submitter and date, and shows the edit's approvers. Whether it should become the last editor, or show both, is to discuss before building the edit history.
- **Data element categories:** data elements have no category for now. The Admin Panel still has the Data Element Categories list, which nothing uses. Decide whether categories come back or the list goes.
- **Data element aliases:** sample aliases such as `CUST_ID` still use underscores. Decide whether aliases count as business names (no underscores) or may hold technical names.
