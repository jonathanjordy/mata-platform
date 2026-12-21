# Mata: Product Requirements Document

| | |
|---|---|
| **Product** | Mata, a metadata management platform |
| **Status** | In development: the business flow is stored in PostgreSQL; the Data Catalog and the Data Marketplace still show sample data |
| **Last updated** | 13 December 2026 |
| **Related** | [Database design](ERD.md) · [Developer guide](../CLAUDE.md) · [Design system](https://claude.ai/artifact/P81pM9qCM4X8rCxaWzUY31) |

## 1. Summary

Mata is a metadata management platform: one place where everyone in an organization can find out **what data exists, what it means, where it lives, who is responsible for it, and how to get access to it**.

It brings three things together that usually live apart:

- **A metadata repository** with the business meaning of data: datasets, their data elements, definitions, owners and confidentiality.
- **A data catalog** with the technical side: the databases, tables and columns where the data is stored, collected by scanning the organization's systems.
- **A data marketplace**, where employees browse approved datasets and request access to them.

Nothing enters the repository without approval. Every new dataset and data element is reviewed by the division that owns it and then by a council of metadata specialists, so what people find in Mata can be trusted. The exceptions are what a platform administrator adds, edits, archives or deletes by hand in the Admin Panel, which always names them. (AP-51, AP-53, AP-54)

## 2. The problem

In any large organization, data is spread over many systems and owned by many divisions. Today:

- **People can't find data.** An analyst who needs customer credit scores has to ask around to learn which table holds them, and may still pick the wrong one.
- **Nobody agrees on what data means.** The same term has different definitions in different divisions, and the same thing has different names in different systems.
- **Ownership is unclear.** It isn't recorded who is responsible for a piece of data, who can approve its use, or who to ask when it looks wrong.
- **Documentation goes stale and isn't checked.** Spreadsheets and wiki pages can be written by anyone and are reviewed by no one.
- **Access is requested ad hoc,** through emails and chat, with no record of who asked for what and why.
- **Laws and auditors expect governance.** Data protection laws, industry regulators and auditors require organizations to show they know where their important and personal data is, who owns it and how it is controlled.

## 3. Goals and non-goals

### Goals

1. Give the organization one trusted, searchable inventory of its datasets and data elements.
2. Make every dataset and data element owned by a division, with a named data steward and data owner.
3. Make sure everything in the repository has been approved by its owner and checked by a metadata specialist.
4. Connect business meaning to technical location, so a data element can be traced to the columns that hold it.
5. Let employees discover approved datasets and request access in one place.

### Non-goals

- Mata doesn't store or move the organization's actual data. It stores descriptions of it. Sample rows are shown live and never saved.
- Mata doesn't grant database access itself. It records and approves requests; the systems that hold the data still grant access.
- It isn't a data quality or ETL tool. It shows quality and lineage information collected from elsewhere.

### Measures of success (proposed, to be confirmed)

| Measure | Why it matters |
|---|---|
| Share of the organization's important datasets documented in Mata | Coverage of the inventory |
| Median time from submission to approval | Whether the approval flow is fast enough to be used |
| Share of searches that lead to opening a dataset or data element | Whether people find what they look for |
| Share of access requests made through the marketplace | Whether Mata replaces ad hoc requests |

## 4. Users and roles

| Role | Who | What they do in Mata |
|---|---|---|
| **Platform user** | Every employee without another role, such as analysts, report builders and auditors | Search and browse metadata. Nothing else |
| **Data steward** | One person per division, looking after its data day to day | Adds and edits metadata. First approver for their division's datasets and data elements |
| **Data owner** | The head of the division, accountable for its data | Adds and edits metadata. Second approver for their division |
| **Metadata specialist** | A council of several people who look after the whole repository | Adds and edits metadata. Final approver: checks quality, consistency and duplicates across divisions. Any one of them can decide |
| **Platform administrator** | Mata administrator | Adds and edits metadata, approved like anyone else's (AP-52). Manages divisions, users, roles and the lists people pick from, and can add, edit, archive and delete metadata by hand without approval, in the Admin Panel (6.8) |

Data stewards, data owners and metadata specialists are called **data stewards and above** in this document. Whoever sends a submission or an edit is called its submitter in section 7; that is always one of them or a platform administrator, not a role of its own.

Any division that isn't hidden can be chosen as the owner of a dataset or data element, even without a data steward or data owner: its approvals skip the missing step (AP-48).

### 4.1 Who can do what (Planned, not enforced yet)

The roles above are fixed: none can be added, renamed or removed. What each role may do is stored in the database as permissions (see [ERD.md](ERD.md), Roles and permissions), but nobody changes it from inside Mata. Platform administrators only choose who holds a role (6.8). Rules are numbered AC-1, AC-2 and so on.

The Data Catalog, Catalog Management and the Data Marketplace are mock-ups and are left out: their pages stay open to everyone, and no permission covers them.

✓ means the role can use it; — means it can't.

| Function | Permission | Platform user | Data steward | Data owner | Metadata specialist | Platform administrator |
|---|---|---|---|---|---|---|
| **Seeing metadata** | | | | | | |
| Search, and the quick look on results | `metadata.view` | ✓ | ✓ | ✓ | ✓ | ✓ |
| Browse the Metadata Repository, dataset and data element pages | `metadata.view` | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Configure Metadata** | | | | | | |
| Add Metadata: a new dataset and its data elements, with drafts (6.3) | `metadata.submit` | — | ✓ | ✓ | ✓ | ✓ |
| Edit Metadata: change an approved dataset or data element (6.2, 7.9) | `metadata.edit` | — | ✓ | ✓ | ✓ | ✓ |
| **Approval Management** | | | | | | |
| Open Approval Management (6.4) | `approvals.open` | — | ✓ | ✓ | ✓ | ✓ |
| Follow, retract, edit, resubmit and archive the tickets they sent (AP-30 to AP-40) | `metadata.submit` | — | ✓ | ✓ | ✓ | ✓ |
| Approve or reject the data steward step (AP-5) | None: by assignment (AC-4) | — | Own division only | — | — | — |
| Approve or reject the data owner step (AP-5) | None: by assignment (AC-4) | — | — | Own division only | — | — |
| Approve or reject the metadata specialist step (AP-8 to AP-11) | None: by assignment (AC-4) | — | — | — | ✓, on their own submission only as the council's single member (AP-16) | — |
| **Admin Panel** | | | | | | |
| Open it, and manage divisions, people, roles and the pick lists (6.8) | `admin.open` | — | — | — | — | ✓ |
| Manual Entry and Bulk Upload: add datasets and data elements without approval (6.8, AP-51) | `admin.open` | — | — | — | — | ✓ |
| Edit Metadata in the Admin Panel: change datasets and data elements without approval (6.8, AP-53) | `admin.open` | — | — | — | — | ✓ |
| Archive Metadata: archive, unarchive and delete datasets and data elements without approval (6.8, AP-54) | `admin.open` | — | — | — | — | ✓ |

- **AC-1** The roles and the permissions are fixed lists. Which role has which permission is stored in the database and changes only through a reviewed release of Mata, so every change has a reviewer and a date. Mata has no screen for it, and the app can't write it.
- **AC-2** Every active person is a platform user without being added to anything, and a platform user can only see metadata. A deactivated person has no permissions (AD-6).
- **AC-3** Roles add up: someone who holds two roles can do what either allows. A platform administrator can add and edit metadata, but one who should also approve needs one of the data steward and above roles as well.
- **AC-4** Approving isn't a permission. Who decides on a step follows section 7: the division's data steward and data owner, any metadata specialist. A metadata specialist decides on their own submission only when they are the council's single member (AP-16). Manual Entry needs no decision at all (AP-51).
- **AC-5** Every page and every action checks the permission on the server. People don't see what they can't use: platform users see no Configure Metadata button, and the Approval Management and Admin Panel menu items are hidden from those without them. Opening such a page by its link says so and names who to ask, as the Admin Panel does (AD-1).
- **AC-6** The platform administrator role always has `admin.open`, so administrators can't lock themselves out (AD-1).
- **AC-7** Every change to who holds a role is recorded: who made it, when, and what it was before and after. This includes changing a division's data steward or data owner.

Until this is enforced in full, Mata works like this: `metadata.submit` and `metadata.edit` are checked on the server, and Configure Metadata shows Add Metadata and Edit Metadata locked to platform users instead of hiding the button (6.2); opening Add Metadata by its link says who can add metadata. Anyone can still open Approval Management.

## 5. Key terms

| Term | Meaning |
|---|---|
| **Dataset** | A collection of data that people use as one thing: a dashboard, table, view or report, such as Daily Transaction Log |
| **Data element** | One piece of business information with one meaning, such as Customer Credit Score. A data element can belong to several datasets |
| **Business name** | Datasets and data elements, and their aliases, are named in plain business words, such as Monthly Receivables Report, never with underscores. Technical names such as tables and columns live in the Data Catalog and in a record's technical metadata (6.2) |
| **Business metadata** | What data means: definitions, owners, confidentiality, rules. Lives in the Metadata Repository |
| **Technical metadata** | Where data lives: data sources, databases, schemas, tables and columns. Lives in the Data Catalog. Until the catalog reads real systems, a dataset or data element can carry a note about it (6.2) |
| **Owner division** | The division responsible for a dataset or data element. Its steward and owner approve it |
| **Producer division** | The division that produces the data. A label only; it plays no part in approvals |
| **Domain** | A business subject area, such as Customer, Finance or Product |
| **Confidentiality** | A level from C1 to C4 on every dataset and data element |
| **PII** | Marks a data element as personal information |
| **Glossary link** | The link from a catalog column to the data element it holds |
| **Ticket** | An approval request, such as `DG-DS-12` for a dataset or `DG-DE-31` for data elements |
| **Listing** | A published dataset shown in the Data Marketplace |

## 6. Product scope

Status: **Built** means it works and is stored in the database. **Built on sample data** means it works, but on sample data that isn't stored. **Planned** means it is designed but not built.

### 6.1 Home and search (Built)

- The home page has one large search bar that cycles through example business terms, and shows how many datasets, data elements and domains the repository has.
- Search looks through the names, aliases, definitions, owner divisions and data domains of repository datasets and data elements, and shows one list of result cards, best match first: a name that starts with the search text, then a name that contains it, an alias, the definition, then the owner or domain. Items still waiting for approval don't show.
- Each card shows why it came up: the matching text is bold, and a match on an alias shows that alias. It also shows the type, confidentiality, data owner, and for a dataset its data steward, type and number of data elements; for a data element its domain, data type and how many datasets use it.
- The whole card opens the item's page. An eye button on every card opens a quick look in a pop-up without leaving the results: for a data element its full details, for a dataset its aliases, overview, governance and data elements.
- The results read like a search engine's: the search bar, the type tabs (All, Datasets, Data Elements) under it, then one column of results. A Filters button opens a row of dropdowns for confidentiality levels and owner divisions, each option with how many results it has. Filters stay hidden until asked for, or until a link arrives with some already picked. The search text, tab and filters are kept in the URL, so a filtered search can be shared.
- With no search text, the page suggests example searches. With no results, it points to the Metadata Repository and to Add Metadata.

### 6.2 Metadata Repository (Built)

The business metadata, at `/repository`.

- A toggle switches between datasets and data elements. Each list can be searched, sorted and filtered:
  - **Search** narrows the open list by name, definition or data owner.
  - **Sort** offers name A to Z (the default), name Z to A, and last updated newest or oldest first. Items updated on the same day stay in name order. The sort applies to both lists.
  - **Filters** opens a row of dropdowns, one per column with a fixed set of values: Type, Data Owner and Confidentiality for datasets; Data Type, Data Domain, Data Owner and Confidentiality for data elements. Each is a list of checkboxes with how many items each value would show, as on the search page. Values picked in one filter are alternatives; different filters must all hold. Switching lists clears the filters.
  - The tab, sort and filters are kept in the URL, so a sorted and filtered list can be shared; the search text and page are not. A line above the table says how many items are shown.
  - **Pages:** long lists are split into pages of 8 items, or 16, 24 or 50 if the person picks that.
- A long definition is cut short in the table; clicking it shows all of it without opening the record.
- **Dataset detail:** description, type, aliases, confidentiality, the data elements it contains, technical metadata, and a governance panel with who owns and stewards it and who submitted and approved it.
- **Data element detail:** definition, aliases, example, data type and length, PII, confidentiality, domain, owner and producer division, the datasets that use it (with each one's type, data owner and confidentiality), technical metadata, and operational metadata: business logic, formulation, data retention, backup, restore and logs criteria, and SLA rules.
- **Technical Metadata** is the last block on a dataset's page, and sits before Operational Metadata on a data element's. It holds one optional field, **Technical Metadata Information**: free text on where the data is stored, such as its system, database, schema, table and column, shown with the line breaks people typed. It stands in for the Data Catalog until that reads real systems (decided 21 Dec 2026), and goes through the same forms, approval and Bulk Upload as every other field. Search doesn't look through it.
- **Configure Metadata,** the button at the top of the page, asks whether to add or edit. **Add Metadata** opens the form in 6.3. **Edit Metadata** asks whether to change a dataset or a data element, then which one, searchable by name. One whose changes are already waiting for approval names that ticket and can't be picked (AP-44). For anyone who can't add or edit (4.1), Add Metadata or Edit Metadata is shown but locked, and says who can.
- Records are edited only through Configure Metadata: a record's own page has no edit button.
- Everything a record shows comes from its submission and its approval ticket (AP-28): the fields as the form filled them in, **Last Updated** from the day the ticket was approved, and the governance panel from who submitted and approved it. The repository uses the form's own field names, such as `title` and `ownerDivision` for a dataset.
- **Archived records** (AP-54) aren't in the lists, Search or Configure Metadata, but their own page still opens, with a banner saying who archived it and when. A dataset keeps listing a data element archived after it was added, marked **Archived**, and a data element's page marks the archived datasets that use it. Only platform administrators archive, in the Admin Panel (6.8).

#### Editing approved metadata (Built, switched off)

**Under development since 16 Dec 2026:** Edit Metadata is shown in Configure Metadata but can't be picked, for anyone, and the edit pages and the server refuse new edits, until the fixes in [TODO.md](TODO.md) are done. What follows is how it works once it is back.

An edit changes a dataset or data element already in the repository. It goes for approval like a new submission (7.9), and the repository shows the record unchanged until it is approved.

- **A dataset** is edited in the three Add Metadata steps (6.3), prefilled, with no ticket number: change its fields, add data elements (picked or new) or take them out, then review what changed and who approves. A note above step 1 says the change goes for approval.
- **A data element** is edited on its own: one form with all its fields, then a review showing each changed field next to what the repository has now, the division that approves, and the datasets that use it, since the change reaches all of them.
- The last step's button reads **Send for Approval**. The confirmation names the ticket and opens it.
- Leaving before sending asks whether to discard the changes. Edits have no drafts.

### 6.3 Add Metadata (Built)

A form in three stages that registers a new dataset with its data elements.

1. **Dataset information:** name, definition, type (Dashboard, Table, View, Report), confidentiality level, aliases, the owner division and, if wanted, technical metadata (6.2).
2. **Data element information:** pick existing approved data elements from the repository, or create new ones with all their fields. New ones are tagged "New".
3. **Approval information:** review who will approve, shown from each owner division's steward and owner, then submit.

Rules:

- A dataset must contain at least one data element, new or existing.
- A data element can't be submitted on its own, without a dataset.
- Only approved data elements can be picked.
- Only data stewards, data owners, metadata specialists and platform administrators can add metadata (`metadata.submit`, 4.1). The server refuses anyone else, and the page says who can.
- A new data element's name must not be taken: not by a data element in the repository, nor by another new one in the same form. Case and extra spaces don't count. Data elements waiting in other submissions aren't checked; the metadata specialist catches those (AP-49).
- Leaving an unfinished form offers to save it as a draft, and Load Draft brings it back. Drafts are saved in Mata for the person who saved them, so they find them on any computer.
- A draft keeps no approvers. When it is opened, everything is checked again against what Mata offers now: a choice that is no longer offered, such as a hidden division or list value, goes back to "Select …", so the form asks for it again. A data element picked from the repository that isn't there any more stays in the list, struck through and marked **No longer available**; it can only be removed, and step 2 can't be left until it is. A new data element with a problem is marked **Needs fixing**. Who approves is looked up again on the review step and when the form is sent.
- Submitting creates the approval tickets described in section 7 and shows their IDs.

### 6.4 Approval Management (Built)

- **Outgoing Submission:** the tickets you submitted, with their progress.
- **Incoming Approval:** the tickets waiting for your decision, and the ones you already decided.
- Each ticket in the list shows its ID, whether it is a dataset (DS) or data element (DE) ticket, and one short status. Opening a ticket shows everything else.
- **Ticket page:** the approval chain per division, every item with where it is and why it was rejected, Approve and Reject for the person whose turn it is (inside each item's Review pop-up, AP-29), the items waiting for you marked as such, an Actions menu for the submitter (Retract, Edit, Archive, AP-30 to AP-33), and the dataset's data elements. A data element from the repository opens its page in a new tab; a new one, not in the repository yet, opens in a quick-look pop-up. The full history opens in a pop-up.
- **Edit submission:** Edit in the Actions menu opens the submission in the Add Metadata steps, with each item's approval progress, change tags and a Resubmit button (AP-34 to AP-40).

### 6.5 Data Catalog (Built on sample data)

The technical metadata.

- Browse data assets by type: tables, stored procedures, databases, database schemas and services.
- **Table detail:** schema with columns, data types, PII tags and glossary links; profiling (row count, size, nulls, duplicates, distributions); data quality scores and jobs; lineage between tables, ETL jobs and APIs; recent queries and top users; and a live sample of rows that is never stored.
- **Detail header:** the asset's name and type, then its Location: each level of its path named (data source, database, schema, then the asset itself), kept apart from the page breadcrumbs because it describes the data, not the page. A Copy name button copies `schema.table`. Under it, the Source facts (engine, host, last scan).
- **Lineage explorer:** a canvas laid out in columns by distance from the table (upstream to the left, downstream to the right). Filter to upstream or downstream; select a node to trace its whole path and see what it reads from and feeds into, with a link to that table's own page when it is in the catalog. Pan, zoom, fit, full screen, a minimap, and nodes that can be dragged and tidied back.
- **Column lineage:** a toggle that opens every node and draws column-to-column flow. Selecting a column (or finding it by name) traces where it comes from and what it feeds, with the transformation at each step, such as "Converted to UTC". Columns with no recorded lineage are shown in gray.
- Assets have no description, owner or domain of their own: what data means and who owns it live on datasets and data elements in the Metadata Repository. A table can be linked to one dataset and then shows that dataset's definition under its name, with a link icon and the dataset's name under it, and, in a Business Context panel beside the header, its confidentiality, the dataset's name and its data owner division, with a View Dataset button to the dataset's page. A data owner is always a division: the people who approved the dataset stay on the dataset's own page. A table with no link says so in the same panel. In the catalog list, a linked table's card also shows the definition and the data owner division, and search finds it by them. People can add tags and glossary links; everything else comes from scans. A column has no description of its own: once it has a glossary link, it shows the definition of that data element.

### 6.6 Catalog Management (Planned)

- Register data sources (PostgreSQL, Microsoft SQL Server, Oracle) with a read-only account. Mata stores only the name of the setting that holds the password, never the password.
- Start a scan, which reads the tables and columns from a data source and updates the catalog. Only one scan runs at a time. Scanning again updates tables instead of adding copies.

### 6.7 Data Marketplace (Built on sample data)

- Browse published datasets, with search and sorting by popularity, newest or name.
- Add datasets to a cart and send one access request for all of them.
- A listing takes its title, description, owner and confidentiality from its dataset, so it can't go out of date.
- Planned: approval of access requests (see section 10).

### 6.8 Admin Panel (Built)

Where platform administrators set up who does what and the lists people pick from, at `/admin`. Every change applies at once: Add Metadata offers the new lists and divisions, and approvals follow the new roles. Rules are numbered AD-1, AD-2 and so on.

The Admin Panel's settings are kept in the database, and every change of who holds a role is recorded (AC-7).

#### What can be configured

| Setting | What an administrator changes | Used by |
|---|---|---|
| **Divisions** | Add, rename or hide a division. Set its data steward and data owner | Owner and producer pickers in Add Metadata; who approves (AP-5) |
| **Users** | Add a person with their email, set their division, reset their password, deactivate them | Every role below; the people shown on tickets; the division someone submits from |
| **Data steward** | One per division, set on the division | First approval step (AP-5) |
| **Data owner (head of division)** | One per division, set on the division | Second approval step (AP-5) |
| **Metadata specialist council** | Add or remove members | Final approval step (AP-8 to AP-11) |
| **Platform administrators** | Add or remove members | Opening the admin panel (AD-1) |
| **Data domains** | The organization’s own subject areas, such as Customer, Finance or Product. A new install has none: the administrator adds them | Data element form; repository filters |
| **Data types** | String, Integer, Decimal, DateTime, Boolean | Data element form |
| **Dataset types** | Dashboard, Table, View, Report | Dataset form; repository |
| **Confidentiality levels** | C1 to C4, each with a name and a description of when to use it | Dataset and data element forms; badges everywhere |

**Not configurable,** on purpose:

- **The approval rules** in section 7: step order, automatic steward approval, when a metadata specialist can approve their own submission. They are governance rules; letting an administrator switch them off would weaken the audit trail.
- **Ticket ID prefixes** (DG-DS, DG-DE). Changing them would break references to existing tickets.

**Configured elsewhere:** data source connections and scan schedules in Catalog Management (6.6), with passwords in server settings, never in Mata. Access request approvers wait for open question 4. Delegation and reminders are on the [to-do list](TODO.md).

#### Menu

The admin panel keeps the design system's admin layout: a gray sidebar of sections on the left, the chosen section on the right. On phones the sections become tabs above the content.

| Sidebar group | Section | What it shows |
|---|---|---|
| **Metadata Records** | Manual Entry | A form to add a dataset or a data element straight to the repository, and a Bulk Upload button to add many from an Excel file (below) |
| | Edit Metadata | Every dataset and data element in the repository, each with an Edit button, to change it straight away, without approval (below) |
| | Archive Metadata | Every dataset and data element, archived ones marked, each with a menu to view, archive, unarchive or delete it for good (below) |
| **People and Access** | Divisions | A table of divisions: name, data steward, data owner, and status: **Complete**, **Incomplete** (it lacks a data steward or data owner, so its approvals skip that step, AP-48) or **Hidden**. A Filter dropdown of checkboxes narrows it by status, or to divisions missing a steward or owner. Add, edit and hide. Editing a division is where its steward and owner are set |
| | Users | A table of people: name, division, every role they hold as tags, such as "Data steward of Finance", email and status. Add, edit (email, name and division), reset a password (AD-10) and deactivate. Search by name, email, division or role, and filter with a dropdown of checkboxes by status (Active, Deactivated) and by role |
| | Metadata Specialists | The council's members. Add from the users list, remove |
| | Platform Administrators | Members. Add, remove |
| **Metadata Lists** | Data Domains, Data Types, Dataset Types, Confidentiality Levels | One section per list, all alike: values in order, each with how many records use it. Add, rename, hide or delete (AD-5). Reorder by dragging a value's six-dot handle, or with the arrow keys |

Data steward and data owner have no section of their own: they belong to a division, so they are set on the Divisions section. The Users table shows them, so it is still easy to see everything one person holds.

Account settings and a person's own profile are not admin settings. They will go in the menu under the person's name in the header, which for now holds only Sign out.

Each section shows what its changes do before they happen: editing a division says how many waiting steps will move to the new person (AD-3), and removing a metadata specialist says how many tickets will be released (AD-4). An action that a rule forbids is shown greyed out, with the reason.

#### Manual Entry (Built)

Where a platform administrator adds metadata by hand, without approval (AP-51). It sits at the top of the menu; the Admin Panel still opens on Divisions.

- A toggle switches between **Dataset** and **Data Element**. Each form keeps what was typed while the other one shows.
- **Dataset** asks for the same fields as Add Metadata (6.3), on one page: the dataset's information, then its data elements, picked from the repository or new. It needs at least one.
- **Data Element** adds one data element on its own, without a dataset. Add Metadata can't do this.
- The checks are those of Add Metadata, unique data element names included (AP-49).
- **Add to Repository** asks to confirm first, and says that everyone sees the record at once, that nobody is asked to approve it, and that it names the administrator as submitter and approver. Then the page says what was added, with its ticket IDs, and offers to view it or add another.
- Leaving with something typed asks whether to discard it. There are no drafts.

#### Bulk Upload (Built)

Manual Entry for many records at once, from an Excel file. Its button is at the top of Manual Entry and opens a page of its own, `/admin/bulk-upload`, in two steps: **Upload File**, then **Preview and Add**. Rule AP-51 applies: no approval, and only platform administrators.

- **The template** is an Excel workbook with three sheets. **Read Me** explains how to fill it in, every column with an example, and the values that can be used. **Datasets** has one row per dataset, and **Data Elements** one row per new data element. Either may be left empty. It is made when it is downloaded, so its dropdowns offer the divisions and list values forms offer at that moment.
- **The columns** are the fields of Add Metadata (6.3). A dataset names its data elements in one cell, separated by semicolons or line breaks: each is a row of the Data Elements sheet or is already in the repository. Aliases are written the same way. Capitals and extra spaces don't matter in names and list values.
- **The preview** shows every dataset and data element in the file, each with a quick look at all its fields. Nothing is saved yet.
- **The checks** are those of Add Metadata, unique data element names included (AP-49). Every problem is listed with its sheet, row and column. The file is added as a whole or not at all: with any problem, the page offers to upload a corrected file instead of adding.
- A dataset with the same title as another one is pointed out but allowed, since titles aren't unique. Columns that aren't in the template are named and left out. A file without the Technical Metadata Information column is still read, since templates downloaded before 21 Dec 2026 don't have it.
- **Add to Repository** asks to confirm first, as Manual Entry does. The server reads and checks the file again before saving, because the repository may have changed since the preview.
- **The tickets** are those of Manual Entry: each dataset gets its own, with a linked one for its new data elements. A new data element that several datasets list goes with the first of them. Those that no dataset lists share one ticket.
- **The limits** for one file are 200 datasets, 1,000 data elements and 4 MB.

#### Edit Metadata (Built)

Where a platform administrator changes a dataset or data element already in the repository, without approval (AP-53). It sits under Manual Entry, at `/admin?section=edit-metadata`.

- A toggle switches between **Dataset** and **Data Element**. Each list shows the records by name, with their type, data owner, confidentiality and Last Updated, and can be searched by name or data owner. Each row has an **Edit** button.
- **Edit** opens the record in the Manual Entry form, prefilled, with its own address (`&kind=dataset&id=7`), so it can be linked to. A dataset can change its fields and its data elements: pick more from the repository, create new ones or take some out. A data element is changed on its own.
- The checks are those of Add Metadata, unique data element names included (AP-49).
- **Review**, at the bottom of the form, opens a pop-up listing every change: each changed field as it is now and after saving, and for a dataset the data elements it gains and loses, with new ones tagged. For a data element it names the datasets that use it, since the change shows in all of them. A form with nothing changed says so instead.
- **Confirm and Save Metadata** saves it at once. The page then says it is saved, and offers to view the record or edit another.
- A record whose changes are already waiting for approval in an Edit ticket can't be edited here: its Edit button is greyed out and names the ticket (AP-44).
- Leaving with something changed asks whether to discard it. There are no drafts.

#### Archive Metadata (Built)

Where a platform administrator takes a dataset or data element out of use, brings it back, or deletes it for good, without approval (AP-54). It sits under Edit Metadata, at `/admin?section=archive-metadata`.

- A toggle switches between **Dataset** and **Data Element**. Each list shows every record, archived ones included, by name, with their type, data owner, confidentiality and Last Updated. It can be searched by name or data owner, and a **Status** dropdown shows all, only active or only archived ones. An archived record has an **Archived** tag, and says when and by whom it was archived.
- Each row has an actions menu, behind three dots. An active record offers **View** and **Archive**; an archived one **View**, **Unarchive** and **Delete Permanently**. View opens the record's page in a new tab; an archived record's page says it is archived.
- **Archive** and **Unarchive** ask to confirm first. Archiving says what happens: that the record leaves the repository, Search and forms; for a dataset, that its data elements stay; for a data element, which datasets keep listing it, and that its name stays taken. A record whose changes are waiting for approval in an Edit ticket can't be archived: Archive is greyed out and names the ticket (AP-44).
- **Delete Permanently** says what goes with the record and asks for its full name, typed with the same capitals. A data element is taken out of every dataset that lists it, and a dataset that is left with none is pointed out. A data element that a dataset ticket waiting for approval lists can't be deleted: Delete Permanently is greyed out and names the ticket.
- The page then says what was done, above the list.

#### Rules

- **AD-1** Only platform administrators can open the admin panel; anyone else is told who the administrators are. There is always at least one: the last one can't be removed or deactivated, and nobody can remove or deactivate themselves.
- **AD-2** Each division has at most one data steward and one data owner. One person can hold roles in several divisions, and can be both steward and owner of the same division (AP-17). A division with both is **Complete**; one without both is **Incomplete**, and can still own data: its approvals skip the missing step (AP-48). Once set, a data steward or data owner can be replaced but not removed, so waiting steps always have someone; to stop a division owning data, hide it. The steward and owner pickers are searchable dropdowns, by name or division, and list the division's own people first. Every person and division picker in the Admin Panel can be searched the same way.
- **AD-3** When a division's data steward or data owner changes, every step waiting for the old one moves to the new one, so no ticket gets stuck with someone who left the role. Decisions already made stay with whoever made them. The ticket history records the move. The change of role and the moved steps are saved together, or not at all. If the new person submitted the ticket, their step isn't approved automatically (AP-13 applies only when a ticket is submitted or resubmitted): it waits for them to approve it like any other (decided 14 Dec 2026).
- **AD-4** When someone leaves the metadata specialist council, the tickets they took (AP-11) are released, so any other specialist can take them. Their decisions stay. Leaving and the release are saved together, or not at all. The council always keeps at least one member: a new install starts with the first platform administrator as its only member, so what is submitted always has someone to approve it (decided 20 Dec 2026).
- **AD-5** A list value or division that records already use, archived and deleted ones included (AP-54), can't be deleted, only hidden: hidden values disappear from new picks but still show on the records that have them, including when such a record is edited. The server checks this too: it refuses a hidden list value unless the record already had it, and refuses a hidden division as a data owner. A value nobody uses can be deleted. A list always keeps at least one value people can pick.
- **AD-6** People are deactivated, never deleted, so tickets and history keep their names. Someone who is a division's data steward or data owner can't be deactivated until the division has someone else in that role. Deactivating takes them off the metadata specialist council (AD-4 applies) and the administrator groups; reactivating doesn't give those back.
- **AD-7** Renaming a division, a list value or a person renames them everywhere they appear, ticket histories included, because records point at them rather than copy their name. Names stay unique within their list, ignoring case and spaces around them.
- **AD-8** There are exactly four confidentiality levels, one per badge color in the design system. Their names and descriptions can change, and forms show both, such as "C4 · Restricted". Adding a fifth needs a new badge color first; none can be deleted.
- **AD-9** Everyone has an email of their own, which they sign in with (6.10). The administrator enters it when adding a person, and can change it later. No two people share one, deactivated people included, and capitals don't matter.
- **AD-10** Mata makes a random password when an administrator adds someone, or chooses Reset Password for them, and shows it once for the administrator to pass on. Whoever signs in with it must choose their own password (at least 8 characters, and not the same one) before anything else opens. A new password of either kind ends every session opened with the old one. Administrators can't reset their own: another one does.
- **AD-11** A first dataset needs a division that can own data and a data domain, since every dataset needs a data element and every data element a data domain. A new install has neither. Until both exist, choosing Add Metadata, or opening Add Metadata, Manual Entry or Bulk Upload, shows a pop-up that says which is missing and why. A platform administrator gets a link to the Divisions and Data Domains sections; anyone else is told to ask one. Closing it on Add Metadata goes back to the Metadata Repository (decided 20 Dec 2026).

### 6.9 Help (Built)

User documentation, at `/help`. **Help** at the bottom of the navigation menu opens it in a new tab.

- Help has its own header and a list of topics on the left, grouped as Getting started (What is Mata, Key terms), Metadata (Datasets and data elements, Ownership and stewardship), People and access (Roles and permissions), Workflows (Finding metadata, Adding metadata, How approval works) and Administration (Admin Panel). A search box filters the topics.
- Each topic has a list of its sections beside it on wide screens, links to the previous and next topic, and diagrams where a picture explains more than words.
- The lists a topic names, such as data domains and confidentiality levels, come from the Admin Panel, so they stay true to it.

### 6.10 Sign-in (Built)

- Every page asks for an email and password first, Help included, then opens the page the person came for.
- The email is the one the Admin Panel shows for the person (AD-9); capitals don't matter. The password is kept by Mata, only as a hash.
- A wrong email and a wrong password get the same message, so it doesn't give away who is in Mata. Deactivated people (AD-6) can't sign in, and lose access at once if they were signed in.
- The header shows who is signed in ("Signed in as Ani Wijaya"). Clicking the name opens a menu with Sign out. Signing out from an unfinished form offers to save a draft first (6.3). A sign-in lasts 7 days.
- Someone whose password Mata made, or the first administrator of a new install, chooses their own right after signing in (AD-10).
- Not built yet: changing one's own password at any other time ([TODO.md](TODO.md), Passwords).

## 7. Approval workflow

This is how new datasets and data elements get into the repository. How the tables store it is in the Approvals section of [ERD.md](ERD.md). Each rule has an ID so it can be referred to.

### 7.1 Two linked tickets

Submitting Add Metadata creates up to two tickets, linked to each other:

| | Dataset ticket | Data element ticket |
|---|---|---|
| **ID** | `DG-DS-1`, `DG-DS-2`, … | `DG-DE-1`, `DG-DE-2`, … |
| **Covers** | The dataset | Every data element created in that submission, together |
| **Created** | Always | Only when the dataset has new data elements |
| **Approved by** | The dataset's owner division, then a metadata specialist | Each owner division of the data elements, then a metadata specialist |

- **AP-1** Each kind counts up on its own, so `DG-DS-5` and `DG-DE-5` are unrelated. Each ticket shows the ID of the ticket it is linked to.
- **AP-2** A data element ticket belongs to exactly one dataset ticket.
- **AP-3** The dataset ticket lists every data element in the dataset: the ones picked from the repository, which need no approval, and the new ones, with their approval status.
- **AP-4** The data element ticket shows the dataset its data elements were submitted for.

### 7.2 Approval order

Approvals run in **branches**, one per owner division. Within a branch, approvers act in order:

```mermaid
flowchart LR
    SUB([Submitted])
    subgraph DS["Dataset ticket DG-DS"]
        DSS["Steward of the<br>dataset's division"] --> DSO["Owner"] --> DSM["Metadata specialist"]
    end
    subgraph DE["Data element ticket DG-DE"]
        K1["Finance<br>steward"] --> K2["Finance<br>owner"]
        R1["Risk Management<br>steward"] --> R2["Risk Management<br>owner"]
        K2 & R2 --> DEM["Metadata specialist"]
    end
    SUB --> DSS & K1 & R1
    DEM -- "approved first" --> DSM
    DEM --> ACT1([Data elements active])
    DSM --> ACT2([Dataset active])
```

- **AP-5** Each branch goes **data steward → data owner**. The owner can act only after their steward has approved. A division without a data steward or data owner skips that step (AP-48).
- **AP-6** Branches don't wait for each other. The Finance owner can approve while the Risk Management steward hasn't acted yet.
- **AP-7** In a data element ticket, a steward or owner sees all of their division's data elements together, but approves or rejects each one.
- **AP-8** The metadata specialist step opens once every owner in the ticket has approved.
- **AP-9** The dataset ticket has a single branch: the dataset's owner division. A dataset needs only that one division's approval.

### 7.3 The metadata specialist reviews the submission as a whole

- **AP-10** The dataset ticket's specialist step opens only once its data element ticket has reached the specialist, or if there is no data element ticket. Until then, the dataset ticket can still go through its steward and owner, and shows "Waiting for data elements".
- **AP-11** Several people are metadata specialists. Any one of them can take a ticket, and one approval is enough. Taking one of the two linked tickets takes the other too, so one specialist decides on both.
- **AP-12** The data element ticket must be approved before the dataset ticket can be. A dataset is never published while any of its data elements is still waiting. Until then, the specialist sees the dataset's Approve button greyed out, not hidden, with a hint on hover or focus that all the data elements need to be approved first; Reject still works (decided 20 Dec 2026). Its new data elements are never published without it either: once every one is approved, the data element ticket shows **Waiting for dataset approval** until the dataset ticket is approved, and then both are approved and published together, data elements first. If the dataset is rejected or retracted, they keep their approvals and wait for the resubmission (AP-21); if it is archived, they are archived with it and never reach the repository (AP-32). A data element edit has no dataset, so it doesn't wait (decided 19 Dec 2026).

### 7.4 Automatic approvals and separation of duties

- **AP-13** If the submitter is the data steward of a division, that division's steward step is approved automatically and marked as automatic.
- **AP-14** This applies to each branch on its own. A Finance steward who submits a data element owned by Risk Management doesn't skip the Risk Management steward. On the dataset ticket it applies only if the submitter is the steward of the dataset's owner division.
- **AP-15** The data owner step is never automatic, even when the submitter is that data owner.
- **AP-16** A metadata specialist can't take a ticket they submitted. Another specialist has to. The exception is a council with a single member: they can decide on their own submission, after its data steward and data owner like any other, so a small organization can start with one specialist (decided 16 Dec 2026). Once a second specialist joins, the exception ends, except for tickets the first one had already taken: those stay theirs (AP-11), or nobody could finish them.
- **AP-17** If one person is both the steward and the owner of a division, they approve twice.
- **AP-52** What a platform administrator sends through Add Metadata or Edit Metadata is approved like anyone else's: by the owner division's data steward and data owner, then a metadata specialist. Being an administrator skips no step and approves none. If they also hold one of those roles, AP-13 to AP-17 apply to them as to anyone. Only what they do by hand in the Admin Panel goes without approval: none of its manual mechanisms, such as Manual Entry, Bulk Upload, Edit Metadata and Archive Metadata, goes through any approval (AP-51, AP-53, AP-54).

### 7.5 Rejection and resubmission

- **AP-18** Every decision is on one item. Rejecting one data element doesn't undo the others: Finance's approved data elements stay approved.
- **AP-19** A ticket is concluded only when every item in it is approved. While any item is rejected, the ticket shows **Rejected** and waits for the submitter.
- **AP-20** A rejected approver gives a reason. The submitter can open the ticket and see who rejected what and why.
- **AP-21** The submitter can **edit** a ticket that isn't concluded, and resubmit it. Every change to a ticket happens while editing it; the ticket page itself only lets approvers decide. The ticket keeps its ID and gets a new revision. Edited or rejected items start their branch again from the steward (automatic under AP-13). Unchanged items keep their approvals, whether the ticket was rejected or retracted (AP-30). An item counts as changed when any of its own fields is edited. The metadata specialist who took the tickets keeps them after resubmission (AP-11). Editing the dataset's own fields restarts the dataset ticket.
- **AP-22** While editing, the submitter can **delete a problematic new data element**. It is removed from the ticket and unlinked from the dataset, so the rest can carry on. For example, when a new data element turns out to exist already, the submitter edits the dataset, removes the new one and picks the existing one instead.
- **AP-23** A dataset can't lose its last data element. It has to be replaced first.
- **AP-24** If every new data element is deleted, the data element ticket becomes **Cancelled** and the dataset ticket no longer waits for it.
- **AP-25** Every revision's decisions are kept, so a ticket shows its full history.
- **AP-30** The submitter can **retract** a ticket that is **Waiting for approval**, to take it back. A retraction is treated like a rejection made by the submitter: every item still waiting is retracted at the step it had reached, and from then on the ticket works exactly like a rejected one (AP-19 to AP-22), except that it shows **Retracted**. Approvals stay for whatever the submitter leaves unchanged; what changes starts again from the steward when resubmitted. Treating both the same means a submitter loses nothing by retracting their own mistake instead of waiting for someone to reject it. The confirmation pop-up says this before the submitter retracts. Its linked ticket is retracted with it when that one is waiting too, because they are one submission. A data element ticket that is **Waiting for dataset approval** has nothing left to retract: it can't be retracted itself, and stays as it is when its dataset ticket is retracted (AP-12).
- **AP-31** A ticket that is waiting has to be retracted before it can be edited, so approvers never decide on something that is changing. A **Rejected** or **Retracted** ticket can be edited right away, then resubmitted under AP-21. A decision counts only for the revision the approver had open: if the ticket was resubmitted after they opened it, their Approve or Reject isn't saved, and a pop-up says the ticket has changed and offers to reload it. It doesn't say what changed; the revision tags do that once reloaded (AP-39). Other approvers' decisions don't count as a change (decided 19 Dec 2026).
- **AP-32** The submitter can **archive** a Rejected or Retracted ticket when they don't want to continue it. Archiving is final: an archived ticket can't be edited or resubmitted. Its linked ticket is archived with it, unless that one is already concluded, because a dataset and its new data elements go together (AP-4). An archived ticket shows **Archived**.
- **AP-33** The ticket page gathers what the submitter can do in one **Actions** menu: Retract while waiting; Edit and Archive once rejected or retracted. Retract and Archive ask for confirmation first.

**Editing a submission**

- **AP-34** Edit opens the submission in the same three steps as Add Metadata, prefilled with what was submitted. It edits the whole submission: the dataset ticket and its data element ticket open the same form, whichever one Edit was clicked on. The page names both ticket IDs and the revision the resubmission will become.
- **AP-35** The form shows where each item is in its approval. An item with approvals warns that changing it restarts its approval. A rejected or retracted item shows who stopped it and why, next to it.
- **AP-36** In step 2 the submitter can change a new data element, delete it, or swap it for an existing one from the repository (AP-22, AP-23). A new data element added while editing joins the data element ticket, or opens one if the submission had none. Deleting every new data element cancels the data element ticket (AP-24).
- **AP-37** Step 3 tags every item as **Added**, **Changed**, **Removed** or **Unchanged**, and says what resubmitting does to each: start again from the steward, keep its approvals, or leave the dataset. The button reads **Resubmit**.
- **AP-38** Resubmitting keeps both ticket IDs and raises the revision. Changed, new, rejected and retracted items start again from the steward (automatic under AP-13); unchanged items keep their approvals. Changing the dataset's own fields restarts the dataset ticket; changing only which data elements it has doesn't (open question 2). The metadata specialist who took the tickets keeps them (AP-11).
- **AP-39** After resubmitting, the ticket page tags items **New in revision n** or **Changed in revision n**, so approvers see what to look at again. The history keeps the decisions of every revision (AP-25).
- **AP-40** Cancelling the edit changes nothing: the tickets stay Rejected or Retracted. Approvals other divisions give while the submitter is editing a rejected ticket count normally; on resubmit, anything changed restarts anyway.

### 7.6 What people see

- **AP-26** The ticket list shows the ticket ID, a DS or DE label, the submission date and one short status: **Waiting for approval**, **Waiting for dataset approval** (a data element ticket whose data elements are all approved, AP-12), **Approved**, **Rejected**, **Retracted**, **Archived** or **Cancelled**. In Outgoing Submission, Rejected and Retracted tickets need your action; Waiting for dataset approval counts as in progress; Approved, Archived and Cancelled ones are concluded.
- **AP-27** Inside a ticket: where each branch is (for example "Finance: with owner · Risk Management: with steward"), each item's decision and reason, automatic approvals, the linked ticket, and the revision history.
- **AP-28** When a ticket is approved, its items become active in the repository, with everything the submitter filled in. A data element ticket is approved together with its dataset ticket (AP-12). Last Updated is the day the ticket was approved, and the governance panel names who submitted it and who approved each step. Until then they are pending and can't be picked in Add Metadata.
- **AP-29** A dataset or data element is approved or rejected from its Review pop-up, which shows everything the submitter filled in, so the approver reads it before deciding. A dataset's shows its definition, aliases, type, owner division, confidentiality level and data elements. There is no approve-all. The items waiting for the person viewing are marked **Waiting for action**.

### 7.7 Worked example

The Finance data steward submits the dataset Monthly Receivables Report, owned by Finance. It has seven data elements: two picked from the repository, and five new ones, two owned by Finance and one each by Risk Management, Sales and Operations.

1. Mata creates **DG-DS-12** for the dataset and **DG-DE-31** for the five new data elements, and links them.
2. DG-DS-12: the steward step is approved automatically, because the submitter is the Finance steward (AP-13). It waits for the Finance owner.
3. DG-DE-31 has four branches. The Finance steward step is automatic, so its owner can decide right away. The other three branches start with their own stewards.
4. The Sales owner rejects the Sales data element, Sales Region, because it duplicates Sales Territory, already in the repository. The other branches carry on. DG-DE-31 shows Rejected.
5. The submitter edits the ticket, deletes the duplicate and adds the existing Sales Territory to the dataset instead (AP-22).
6. Once the remaining three owners have approved, DG-DE-31 reaches the metadata specialists, and DG-DS-12's specialist step opens (AP-10).
7. One specialist takes both tickets and approves DG-DE-31, which shows Waiting for dataset approval (AP-12). They then approve DG-DS-12: both tickets are approved, and the data elements and the dataset become active together.

### 7.8 Other request types (to be designed)

Platform administrators already archive, unarchive and delete datasets and data elements directly, in the Admin Panel (AP-54). Requests from anyone else to do so, and access requests from the marketplace, will go through Approval Management. Who approves them is not decided yet (section 10). If such a request is rejected, the record stays as it was.

### 7.9 Edits of approved records (Built, switched off)

New edits can't be started for now (6.2). Edit tickets sent before that still go through approval.

Changes to a dataset or data element already in the repository (6.2) go through the same approval as a submission, in tickets whose Submission Type is **Edit**.

- **AP-41** Only data stewards, data owners, metadata specialists and platform administrators can edit (`metadata.edit`, 4.1). Anyone else can still see what is in the repository.
- **AP-42** A dataset edit opens a dataset ticket, plus a linked data element ticket if it adds new data elements, as in 7.1. A data element edit opens one data element ticket with no dataset. The approval order is 7.2's: the division that owns the record after the change, then any metadata specialist. AP-13 and AP-16 apply.
- **AP-43** The repository keeps the record as it is until the Edit ticket is approved. Then the change replaces it (AP-28), keeping its ID; the governance panel shows the edit's approvers and still names whoever first submitted the record, or the platform administrator who last edited it directly in the Admin Panel (AP-53). A rejected, retracted or archived edit leaves it unchanged.
- **AP-44** A record has at most one edit waiting. Another can start once that ticket is approved, archived or cancelled; until then the edit page names the ticket instead. Until then a platform administrator can't edit or archive the record in the Admin Panel either (AP-53, AP-54).
- **AP-45** An edit that changes nothing can't be sent.
- **AP-46** The ticket page shows what the edit changes: each changed field, as it is now and after approval, and for a dataset the data elements it gains and loses. Once approved, it reads **What Changed** and compares the field **Before** and **After**, since the repository now has the change; archived or cancelled, it says the repository keeps the record as it is. The Review pop-up of an edit shows the whole proposed version.
- **AP-47** A rejected or retracted Edit ticket is edited and resubmitted like any other (7.5): a dataset edit in the three steps, a data element edit in the data element form.

### 7.10 Missing approvers and duplicate names (Built)

- **AP-48** A division can own data without a data steward or data owner (AD-2). Its items skip the missing step: with no steward they start at the owner, with no owner they go from the steward to the metadata specialist, and with neither they go straight to the metadata specialist. The review step of Add Metadata says **No data steward** or **No data owner** in their place and where approval goes instead. The approval chain and governance panels show **N/A**, the chain marks the step **Skipped**, and the history says Mata skipped it. A skipped step is not an approval by anyone. Who approves is decided when the ticket is submitted or resubmitted, never kept from a draft: a steward or owner set later doesn't reopen a step already skipped, but approves what is submitted after.
- **AP-49** Data element names are unique, ignoring case and extra spaces. Add Metadata, dataset edits and data element edits refuse a name the repository already has (6.3), an archived data element's included: since nobody can find that one, the message says it is archived and that a platform administrator can unarchive it (AP-54). Two submissions waiting at once can still use the same name: once one is approved, a metadata specialist can't approve the other, and its Review pop-up says which data element has the name. The specialist rejects it, so the submitter renames it or picks the existing one.
- **AP-50** A ticket keeps the division its submitter was in when they sent it, and so do the governance panels of the records it puts in the repository. Moving someone to another division changes only what they send after that. Resubmitting keeps the original division. If the division is renamed, the new name shows (AD-7).

### 7.11 Manual entries and direct edits (Built)

- **AP-51** What a platform administrator adds in Manual Entry (6.8), Bulk Upload included, goes into the repository at once, without approval. The person who entered it is its submitter and the approver of every step: the governance panel names them as data steward, data owner and metadata specialist, whoever holds those roles in the owner division, and even when it has none. AP-16 doesn't apply. The record still belongs to the division chosen as its data owner. It gets the usual tickets, approved from the start, with **Manual Entry** as their submission type and one line of history saying it was added without approval. They are listed under the administrator's Outgoing Submission, not under their decisions. Only platform administrators can do this, and the server checks it. A later edit goes for approval like any other (7.9), and its approvers then replace the administrator's name as approver (AP-43), unless an administrator makes it in the Admin Panel (AP-53).
- **AP-53** What a platform administrator changes in the Admin Panel's Edit Metadata (6.8) replaces the repository record at once, without approval and without a ticket. The record keeps its ID, and Last Updated becomes the day of the change. Its approval doesn't change: the governance panel keeps the data steward, data owner, metadata specialist and approved date of its last approval. Only its submission info changes: **Submitted By** names the administrator, with the division they were in then (as AP-50), and **Submitted Date** is the day of the change; after several such edits, the latest counts. The change is kept as a version of the record, so a later Edit ticket compares against it (AP-46). New data elements created in a dataset edit are added as Manual Entry adds them (AP-51), with their own ticket approved from the start. A record whose edit is waiting for approval can't be edited this way until that ticket is approved, archived or cancelled (AP-44), since approving it would undo the change. Only platform administrators can do this, and the server checks it.

### 7.12 Archived and deleted records (Built)

- **AP-54** A platform administrator can archive a dataset or a data element in the Admin Panel's Archive Metadata (6.8), at once and without a ticket. An archived record keeps its ID, fields, links and history, but leaves the repository's lists, Search, the home page's counts, Configure Metadata, Edit Metadata and the pickers of Add Metadata, Manual Entry and Bulk Upload. A catalog table linked to an archived dataset doesn't show it. Its own page still opens, with a banner saying who archived it and when, and it can't be edited. Archiving a dataset leaves its data elements as they are. A dataset that lists a data element archived later keeps it, marked Archived, and an edit of that dataset may keep it, but nothing can add an archived data element to a dataset: a submission that picked it before it was archived has to remove it when it is edited and resubmitted. An archived data element keeps its name, so no new or renamed data element can take it (AP-49). Unarchiving brings the record back as it was. A record with an Edit ticket that isn't concluded can't be archived (AP-44), since approving it would change an archived record. Only an archived record can be deleted for good, and only once its full name is typed. Deleting is a soft delete: the record stays in the database, marked deleted, so its tickets still name it, but nothing in Mata shows it again or brings it back, and a value from a list or a division it names stays in use (AD-5). Deleting a dataset leaves its data elements in the repository. Deleting a data element takes it out of every dataset that lists it, even one left with none, and frees its name; one that a waiting dataset ticket lists can't be deleted until that ticket is concluded, since approving it would list the data element. A deleted record's tickets stay in Approval Management and still name it, saying it was deleted; tables and columns linked to it in the Data Catalog lose the link. Only platform administrators can do this, and the server checks it (decided 19 Dec 2026).

## 8. Non-functional requirements

| Area | Requirement |
|---|---|
| **Hosting** | Self-hosted on the organization's own server. Not serverless |
| **Storage** | One PostgreSQL database, started with every deployment. The Data Catalog and the Data Marketplace still show sample data |
| **Data protection** | Mata never stores the organization's actual data. Data samples are read live. Data source passwords are kept in server settings, never in the database |
| **Source access** | Scans use read-only database accounts |
| **Audit** | Every approval decision is kept with who made it, when, why and for which revision |
| **Consistency** | Submitting saves the records and their tickets together, and an approval that concludes a ticket copies its records into the repository in the same step: all of it or none |
| **Accessibility** | Usable by keyboard, with visible focus and labels for screen readers |
| **Look and feel** | Follows the Mata design system |

Technical details for developers are in [CLAUDE.md](../CLAUDE.md).

## 9. Roadmap

Mata is built in four phases. The detailed list of what is still to build in each one is in [TODO.md](TODO.md).

1. **Now: business flow.** Every page and rule working, first on sample data, then on the database. Built so far: the repository with Configure Metadata, Add Metadata, editing approved records through Edit tickets, Approval Management with retract, edit and archive, approved submissions and edits joining the repository, the catalog, the marketplace and the Admin Panel, with archiving and deleting records.
2. **The database:** built module by module (14 Dec 2026): Admin, then Business Metadata and Approvals together. The Data Catalog and the Data Marketplace stay on sample data for now.
3. **Later: agreed topics,** not started until picked up, such as change history, delegation, reminders and the Marketplace's database tables.
4. **Future:** enforcing roles in full, Catalog Management with the Python scanner, and marketplace access approval. The Docker install is built: PostgreSQL and Mata start together (`deployment/README.md`).

## 10. Open questions

1. ~~**Who can submit metadata?**~~ Decided: data stewards and above, and platform administrators (4.1). The automatic steward approval (AP-13) still applies when a steward submits for their own division.
2. **Does changing a dataset's data elements restart its ticket?** Proposed: no. Deleting or swapping a data element keeps the steward's and owner's approval of the dataset, because the specialist sees the final list anyway.
3. ~~**Do edits to approved records need approval?**~~ Decided: yes, through the same flow, in Edit tickets (7.9).
4. **Who approves archival, deletion and access requests?** Platform administrators archive and delete directly (AP-54); still open for requests from anyone else.
5. **Does an approved dataset appear in the marketplace automatically,** or does someone publish it?
6. ~~**Archiving a dataset ticket whose data elements are already approved.**~~ Decided: new data elements are published only together with their dataset, so they stay pending until it is approved, and are archived with it (AP-12).
7. ~~**Who is using Mata?**~~ Decided: the person signed in (6.10).
8. **How do people sign in?** Partly decided: with an email and a password kept by Mata (6.10). A new install has one user, the first platform administrator and the council's first metadata specialist (AD-4), who signs in as `admin@mata.com` with the password `admin` and must change it at the first sign-in (AD-10). Still open: whether an organization can use its single sign-on instead.
9. **Does the current owner approve an edit that moves a record to another division?** For now only the division that owns it after the change approves (AP-42).

Questions about the data itself, such as catalog paths and missing form fields, are listed in [ERD.md](ERD.md).
