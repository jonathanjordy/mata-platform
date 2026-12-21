# Mata to-do list

Everything already thought through but not built yet. What each item should do is in [PRD.md](PRD.md); how it is stored is in [ERD.md](ERD.md). When an item is built, take it off this list and mark the PRD section Built.

## Now: business flow

The next pieces of the business flow, built on the database.

| Item | What it is | Where it is described |
|---|---|---|
| **Fix Edit Metadata, then switch it back on** | Switched off on 16 Dec 2026 and shown as under development, because the data element form is broken and the edit flow has loopholes. The fixes are listed in [Fixing Edit Metadata](#fixing-edit-metadata) below | PRD 6.2, 7.9 |
| **Edit history of a data element** | Every edit is kept and shown on the data element's page: when it was edited, by whom, and what changed, so people can tell it is not the version they knew. A first step towards Change history in the Later list | PRD 6.2 |
| **Archive requests through approval** | Platform administrators archive, unarchive and delete datasets and data elements in the Admin Panel's Archive Metadata (built 19 Dec 2026, PRD AP-54). Still to build: letting other people ask for it, as an Archival, Unarchival or Deletion ticket in Approval Management; if it is rejected, the record stays as it was. Still open: who approves it | PRD 7.8, 7.12; open question 4 |
| **Permission checks** | One `can(person, permission)` check in the Admin module, with which role has which permission read from `role_permissions`. It replaces today's separate checks such as `isPlatformAdministrator`, `canSubmitMetadata` and `canEditMetadata`. Every server action checks it, menus and buttons hide what a person can't use, and a page they can't open says who to ask. Submitting metadata is already limited to data stewards and above, and platform administrators; with this, so is opening Approval Management, and platform users no longer see Configure Metadata. Not to start until the matrix in PRD 4.1 is confirmed for enforcing | PRD 4.1, AC-1 to AC-7 |

### Fixing Edit Metadata

Found by testing the flow on 16 Dec 2026. Fixes 3 and 5 also matter to new submissions, which are not switched off.

1. **The data element form is broken.** Continue does nothing: `DataElementEdit.js` uses `validateElement` but no longer imports it, since it moved to `submissionFields.js`. Resubmitting a data element Edit ticket uses the same form. Turn on ESLint's `no-undef` too, so lint catches this next time.
2. **An old form undoes a newer edit.** A form opened before someone else's edit was approved puts the old values back when sent. Send the version the form started from, and refuse it if the record has changed since.
3. **A record can stay locked.** Only the submitter can archive a rejected or retracted ticket, so when they are deactivated nobody can edit that record again (AP-32, AP-44). Let someone else archive it, such as a platform administrator.
4. **A lost role still counts.** `resubmitElementEdit` doesn't check whether the person may still edit; `resubmitMetadata` does.
5. **Required fields aren't checked on the server.** A request that skips the form can send a blank name or definition, aliases that aren't text, and a missing Is PII, which is saved as No. Run `validateDataset` and `validateElement` on the server for every way of sending, as Manual Entry does.
6. **Edits that change nothing get through** (AP-45): a trailing space, a data element taken out and added back, or a resubmission changed back to what the repository has.

Once these are fixed, set `EDITING_ENABLED` to true in `src/modules/business-metadata/index.js`, and take the under development notes out of PRD 6.2 and 7.9 and the Help page Roles. Whether the current owner also approves moving a record to another division is a separate decision (PRD open question 9).

## Later: agreed, not to be started until picked up

| Topic | What it is |
|---|---|
| **Data elements in review** | A list anyone can see of the data elements currently in an approval ticket, so people see a name is already on its way. Unique names against the repository are built (PRD AP-49); this would also catch names in open tickets before they reach the metadata specialist |
| **Semantic search** | Search (the search bar on the home page and its results page, `searchMetadata` in Business Metadata) finds datasets and data elements by what their definitions mean, not only by the words typed. Today it matches the typed text in names, aliases, definitions, owner divisions and data domains, so "people who left the company" doesn't find Employee Termination Date. Still open: how definitions are turned into embeddings and where they are kept (such as `pgvector` in Mata's PostgreSQL), whether a new or edited definition is indexed when it is approved, how meaning-based results rank against exact name and alias matches, and how a result says why it came up (added 20 Dec 2026) |
| **Change history** | A timeline for each dataset and data element of what changed, when and by whom, like a list of git commits |
| **Delegation** | A data owner hands their approvals to someone else while away |
| **Reminders and deadlines** | Approvers are reminded of waiting tickets, with a target time to decide |
| **Links between data elements** | Contains, References and Is Derived From links from one data element to another, such as Customer Lifetime Value is derived from Order Amount. They need a way to be entered and approved first, and may belong with lineage. Until then a data element page lists only the datasets that use it |
| **Linking the catalog to the repository** | Linking a table to a dataset and a column to a data element from the catalog. The pages already show a link (one sample table, to dataset 7 of the demo data), and the Glossary column has a Connect button that does nothing yet. Still open: who may link, whether a link needs approval, and whether one table may serve more than one dataset. This is when the catalog's core moves onto the database: data sources, tables and columns, with the links in `catalog_assets.dataset_id` and `catalog_columns.data_element_id` (decided 14 Dec 2026) |
| **Technical metadata notes, once the catalog is real** | Datasets and data elements carry a free-text note on where their data is stored (Technical Metadata, PRD 6.2), as a stand-in for the Data Catalog. Once the catalog reads real systems and links to the repository, decide whether to retire the note, keep it beside the links, or use it to suggest them. Free text can't be turned into links reliably |
| **Marketplace: listings and access requests** | The Data Marketplace's database tables: `listings`, `access_requests` and `access_request_items` (ERD, Marketplace, later). Until then the marketplace runs on sample data, and approvals cover only dataset and data element submissions |
| **Database migrations** | For when Mata is published: a new version must be able to change the tables without deleting anyone's records. Numbered SQL files that each run once, applied on every start. They were built, then replaced by `db/tables/` while nobody uses Mata yet (decided 16 Dec 2026): commit `d9a64f7` has the runner, `db/migrate.mjs`. Bring it back before the first public release, with the tables as they are then as the first file |
| **Undo for a database reset** | For when Mata is published and people keep real records in it. A reset copies every table into a backup schema first, with commands to list, restore and delete those copies. It was built, then removed while nobody uses Mata yet (decided 16 Dec 2026): commit `d9a64f7` has it, in `db/backups.mjs`, `backUp` and `listBackups` in `db/connect.mjs`, and the Backups section of `db/README.md`. A copy from before a column was removed couldn't be restored; settle that when it returns |
| **Colour tokens** | Replace the hex colour classes used across `src/` (`text-[#1A1A1A]`, `bg-[#A7D129]`, `ring-[#A7D129]`, `text-[#5A7416]`, `bg-[#FAFAFA]`, the `shadow-[…]` values) with named Tailwind theme tokens from the design system: `mata-ink`, `mata-lime`, `mata-lime-hover`, `mata-lime-ink`, `mata-surface-subtle`, and `shadow-card`, `shadow-hover`, `shadow-raised`, `shadow-canvas`. Define them once in `tailwind.config.js` with CSS variables in `globals.css`, then update `CLAUDE.md` and `design_guidelines.json` to name the tokens. A pure refactor: nothing should look different. Raised by the Hallmark check on the lineage explorer |

## Future

| Topic | What it is |
|---|---|
| **Passwords** | Generated passwords, Reset Password and choosing one's own at the first sign-in are built (PRD AD-10). Still to build: people change their own password at any other time, from the menu under their name; a limit on wrong passwords in a row; and a way back in for the only platform administrator who forgot theirs, such as a command run on the server |
| **Catalog Management** | Register data sources and run scans (PRD 6.6) |
| **Python scanner** | Reads tables and columns from the organization's databases into the catalog |
| **Marketplace access approval** | Approving the access requests the marketplace cart sends (PRD 6.7) |
| **Disaster backups** | Copy the database somewhere else on a schedule (`pg_dump` from the `db` container), so losing the server doesn't lose the data. The Docker install itself is built (`deployment/README.md`) |

## Waiting for a decision

These block or shape items above. The full wording is in the PRD and ERD.

- **PRD open questions** (section 10): whether people can also sign in through the organization's single sign-on; whether the current owner also approves an edit that moves a record to another division; who approves archival, deletion and access requests; whether approved datasets appear in the marketplace automatically; what happens to approved data elements when their dataset ticket is archived.
- **ERD questions to settle:** whether marketplace listings are always datasets; what the first part of a catalog path is.
- **Design system gaps:**
  - The Retracted, Archived and Cancelled statuses have no badge colors in the design system. Cancelled and Archived use gray for now, and Retracted uses the red of Rejected.
  - The Dataset badge and the Waiting for approval badge are the same blue.
  - The lime-filled "Waiting for action" tag on tickets isn't in the design system.
  - The hover hint on a greyed-out button (`UnavailableButton`, soft black with white text) and the gray bar that marks an archived row in Archive Metadata aren't in the design system.
  - The design system still describes the old approval chain (Steward → Owner → Specialist → Head) and uses names with underscores in its examples.
- **"Submitted By" once a record can be edited:** the governance panel on a dataset or data element page shows who submitted it. A platform administrator's direct edit in the Admin Panel makes them the submitter, with the edit's date, and keeps the approval (decided 19 Dec 2026, PRD AP-53). An approved Edit ticket still keeps the original submitter and date, and shows the edit's approvers. Whether it should become the last editor too, or show both, is to discuss before building the edit history.
- **Data element aliases:** sample aliases such as `CUST_ID` still use underscores. Decide whether aliases count as business names (no underscores) or may hold technical names.
