# GAMMA to-do list

Everything already thought through but not built yet. What each item should do is in [PRD.md](PRD.md); how it is stored is in [ERD.md](ERD.md). When an item is built, take it off this list and mark the PRD section Built.

## Now: business flow on sample data

Built on sample data first, before any database.

| Item | What it is | Where it is described |
|---|---|---|
| **Edit history of a data element** | Every edit is kept and shown on the data element's page: when it was edited, by whom, and what changed, so people can tell it is not the version they knew. A first step towards Change history in the Later list | PRD 6.2 |
| **Archive mechanism** | Take an approved dataset or data element out of use, and bring it back (unarchive). The request goes through Approval Management as an Archival or Unarchival ticket; if it is rejected, the record stays as it was. The Archive buttons were taken off the dataset and data element pages until this is built. Still open: who approves it, whether an archived record still shows in search and the repository, and what happens to the datasets that use an archived data element | PRD 6.2, section 7; open question 4 |
| **Full pagination in the repository** | Page through long lists of datasets and data elements | PRD 6.2 |
| **Permission checks** | One `can(person, permission)` check in the Admin module, with which role has which permission kept in its sample data in the shape of `role_permissions`. It replaces today's separate checks such as `isPlatformAdministrator`, `canSubmitMetadata` and `canEditMetadata`. Every server action checks it, menus and buttons hide what a person can't use, and a page they can't open says who to ask. Submitting metadata is already limited to data stewards and above; with this, so is opening Approval Management, and platform users no longer see Configure Metadata. The Catalog Administrators group leaves the Admin Panel. Works with the temporary user switcher, and nothing in the pages changes when the database arrives. Not to start until the matrix in PRD 4.1 is confirmed for enforcing | PRD 4.1, AC-1 to AC-7 |

## Next: database, in build order

1. **Catalog:** data sources, scans and catalog tables, plus the shared lists the Admin Panel sets: divisions, people and the five pick lists. With them, records point at a division or list value by id, so renaming one that is in use becomes possible (PRD AD-7). On sample data it is refused, and a person's name is fixed once added. Also the roles and permissions: `roles`, `permissions` and `role_permissions`, filled by the release's database update and refused to the app by triggers; `role_members` in place of the three yes/no role columns; `access_changes` for every change of who holds a role; and `people.login` for sign-in (ERD, Roles and permissions).
2. **Business Metadata:** the submission tables (what waits for approval) and the repository tables (what was approved), each with datasets, data elements and their links. Approving a ticket copies its submissions into the repository.
3. **Approvals:** tickets, items, steps and decisions. Add Metadata saves for real once steps 2 and 3 are done.
4. **Marketplace:** listings and access requests.
5. **Drafts** saved on the server, once login exists.

Until then the sample data resets whenever a page is reloaded (see `src/lib/sampleStore.js`). That goes away with the database.

## Later: agreed, not to be started until picked up

| Topic | What it is |
|---|---|
| **Data elements in review** | A list anyone can see of the data elements currently in an approval ticket, so people see a name is already on its way. Unique names against the repository are built (PRD AP-49); this would also catch names in open tickets before they reach the metadata specialist |
| **Change history** | A timeline for each dataset and data element of what changed, when and by whom, like a list of git commits |
| **Delegation** | A data owner hands their approvals to someone else while away |
| **Reminders and deadlines** | Approvers are reminded of waiting tickets, with a target time to decide |
| **Links between data elements** | Contains, References and Is Derived From links from one data element to another, such as Credit Score is derived from Monthly Income. They need a way to be entered and approved first, and may belong with lineage. Until then a data element page lists only the datasets that use it |
| **Linking the catalog to the repository** | Linking a table to a dataset and a column to a data element from the catalog. The pages already show a link (one sample table, ds-007), and the Glossary column has a Connect button that does nothing yet. Still open: who may link, whether a link needs approval, and whether one table may serve more than one dataset |
| **Colour tokens** | Replace the hex colour classes used across `src/` (`text-[#1A1A1A]`, `bg-[#A7D129]`, `ring-[#A7D129]`, `text-[#5A7416]`, `bg-[#FAFAFA]`, the `shadow-[…]` values) with named Tailwind theme tokens from the design system: `gamma-ink`, `gamma-lime`, `gamma-lime-hover`, `gamma-lime-ink`, `gamma-surface-subtle`, and `shadow-card`, `shadow-hover`, `shadow-raised`, `shadow-canvas`. Define them once in `tailwind.config.js` with CSS variables in `globals.css`, then update `CLAUDE.md` and `design_guidelines.json` to name the tokens. A pure refactor: nothing should look different. Raised by the Hallmark check on the lineage explorer |

## Future

| Topic | What it is |
|---|---|
| **Login and roles** | Real sign-in. It finds the person through `people.login`, and the permission checks then use that person instead of the temporary user switcher in the header, which goes away |
| **Catalog Management** | Register data sources and run scans (PRD 6.6) |
| **Python scanner** | Reads tables and columns from the organization's databases into the catalog |
| **Marketplace access approval** | Approving the access requests the marketplace cart sends (PRD 6.7) |
| **Docker install** | One way to run GAMMA on the organization's own server |

## Waiting for a decision

These block or shape items above. The full wording is in the PRD and ERD.

- **PRD open questions** (section 10): how people sign in, which decides what `people.login` holds; whether the current owner also approves an edit that moves a record to another division; who approves archival, deletion and access requests; whether approved datasets appear in the marketplace automatically; what happens to approved data elements when their dataset ticket is archived.
- **ERD questions to settle:** whether marketplace listings are always datasets; what the first part of a catalog path is.
- **Design system gaps:**
  - The Retracted, Archived and Cancelled statuses have no badge colors in the design system. Cancelled and Archived use gray for now, and Retracted uses the red of Rejected.
  - The Dataset badge and the Waiting for approval badge are the same blue.
  - The lime-filled "Waiting for action" tag on tickets isn't in the design system.
  - The design system still describes the old approval chain (Steward → Owner → Specialist → Head) and uses names with underscores in its examples.
- **"Submitted By" once a record can be edited:** the governance panel on a dataset or data element page shows who submitted it. For now an approved edit keeps the original submitter and date, and shows the edit's approvers. Whether it should become the last editor, or show both, is to discuss before building the edit history.
- **Data element categories:** data elements have no category for now. The Admin Panel still has the Data Element Categories list, which nothing uses. Decide whether categories come back or the list goes.
- **Data element aliases:** sample aliases such as `CUST_ID` still use underscores. Decide whether aliases count as business names (no underscores) or may hold technical names.
