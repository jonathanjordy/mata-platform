# Mata database design

One PostgreSQL database, 27 tables now and 12 later, designed from what every page shows or collects. The 27 are built (`db/tables/`, see `db/README.md`). Admin, Business Metadata and Approvals read and write theirs; the Catalog and the Marketplace still run on sample data.

**How to read the diagrams:** `||--o{` means one row on the left has many rows on the right. `|o` means the link is optional. A table without columns listed belongs to another section.

## Overview

```mermaid
erDiagram
    direction LR
    data_sources ||--o{ scans : ""
    data_sources |o--o{ catalog_assets : ""
    scans |o--o{ catalog_assets : ""
    catalog_assets ||--o{ catalog_columns : ""
    data_elements |o--o{ catalog_columns : ""
    datasets ||--o{ dataset_data_elements : ""
    data_elements ||--o{ dataset_data_elements : ""
    datasets |o--o{ dataset_submissions : ""
    data_elements |o--o{ data_element_submissions : ""
    dataset_submissions ||--|{ dataset_submission_data_elements : ""
    approval_tickets |o--o| approval_tickets : ""
    approval_tickets ||--|{ approval_steps : ""
    approval_tickets ||--|{ approval_items : ""
    approval_steps ||--o{ approval_decisions : ""
    approval_items ||--o{ approval_decisions : ""
    approval_tickets ||--o{ approval_events : ""
    dataset_submissions |o..o{ approval_items : ""
    data_element_submissions |o..o{ approval_items : ""
```

Links to the shared lists (`divisions`, `users` and the lists people pick from) are left out to keep this readable. Dotted lines show what an approval ticket can cover: for now, only dataset and data element submissions.

| Module | Tables |
|---|---|
| Shared lists (Admin) | `divisions`, `users`, `data_domains`, `data_types`, `dataset_types`, `confidentiality_levels` |
| Roles and permissions (Admin) | `roles`, `permissions`, `role_permissions`, `role_members`, `access_change_log` |
| Catalog | `data_sources`, `scans`, `catalog_assets`, `catalog_columns` |
| Business Metadata: submissions | `dataset_submissions`, `data_element_submissions`, `dataset_submission_data_elements`, `metadata_drafts` |
| Business Metadata: repository | `datasets`, `data_elements`, `dataset_data_elements` |
| Approvals | `approval_tickets`, `approval_items`, `approval_steps`, `approval_decisions`, `approval_events` |
| Catalog, later | `table_profiles`, `column_profiles`, `query_log`, `quality_scores`, `quality_jobs`, `lineage_nodes`, `lineage_edges`, `lineage_column_edges` |
| Business Metadata, later | `element_relationships` |
| Marketplace, later | `listings`, `access_requests`, `access_request_items` |

Each module reads and writes only its own tables, and asks another module for data through `@/modules/<name>`. The shared lists are the exception: every module can read them.

## Shared lists

Set in the Admin Panel (PRD 6.8, rules AD-1 to AD-10) and owned by the Admin module. The pages write the same division or domain in different ways, such as `Risk Management` and `Risk Dept`. Keeping each list in one place gives everyone the same spelling. Sign-in finds a user through `users.email`.

In Add Metadata, people choose a division as the data owner of the dataset and of each new data element. Mata then fills in that division's data steward and data owner, the person who approves. Any division that isn't hidden can be chosen as a data owner or producer. One without a data steward or data owner skips that approval step (PRD AP-48).

Records point at a division or a list value by id, so renaming it renames it everywhere (AD-7). Nothing that records use is deleted: `hidden_at` takes it out of new picks and keeps it on the records that have it (AD-5). Users are deactivated, never deleted (AD-6). `position` is the order forms offer a list in.

```mermaid
erDiagram
    users |o--o{ divisions : "data steward"
    users |o--o{ divisions : "data owner"
    divisions ||--o{ users : "division"
    divisions {
        integer id PK
        text name UK "Finance, Risk Management"
        integer data_steward_id FK "replaced, never cleared (AD-2)"
        integer data_owner_id FK "person who approves for the division"
        timestamptz hidden_at "optional"
    }
    users {
        integer id PK
        text name
        integer division_id FK "the division they submit from"
        text email UK "in lowercase: what people sign in with (AD-9)"
        text password_hash "optional: scrypt hash, for those who sign in with a password Mata keeps"
        boolean must_change_password "true asks for a new password at the next sign-in (AD-10)"
        timestamptz deactivated_at "optional"
    }
    data_domains {
        integer id PK
        text name UK "Customer, Finance, Product"
        text description
        integer position
        timestamptz hidden_at "optional"
    }
    data_types {
        integer id PK
        text name UK "String, Decimal, DateTime"
        text description
        integer position
        timestamptz hidden_at "optional"
    }
    dataset_types {
        integer id PK
        text name UK "Dashboard, Table, View, Report"
        text description
        integer position
        timestamptz hidden_at "optional"
    }
    confidentiality_levels {
        integer id PK
        text name UK "C1 to C4, exactly four (AD-8)"
        text label "Public, Internal, Confidential, Restricted"
        text description
        timestamptz hidden_at "optional"
    }
```

A new install has one user: the first platform administrator, also the only member of the metadata specialist council (AD-4), email `admin@mata.com` and password `admin`, with `must_change_password` set so the first sign-in asks for a new password (`db/base`). `password_hash` holds `scrypt$N$r$p$salt$hash`, with the salt and hash in base64, never the password itself. It is empty for anyone without a password, and they can't sign in until an administrator resets it. Someone added in the Admin Panel gets a generated one, with `must_change_password` set (AD-10). Who is signed in isn't stored: it is in a signed cookie, which also holds a stamp of the password hash, so it ends when the password changes.

Moving a division's data steward or data owner to someone else also moves the approval steps still waiting for them (AD-3), and leaving the metadata specialist council releases the tickets that person took (AD-4). Both are written in the ticket's history, `approval_events`.

### Roles and permissions

What each role may do (PRD 4.1, rules AC-1 to AC-7). Owned by the Admin module.

`roles`, `permissions` and `role_permissions` are fixed. They are filled by the seed script from files that ship with each release of Mata, and the app never changes them (AC-1): the Admin module has no function that writes them, and triggers refuse any insert, update or delete outside that script. The code checks permission keys such as `metadata.edit`, never role names, so this is the one place that says which role may do what.

`role_members` is what platform administrators change in the Admin Panel: who is a metadata specialist or a platform administrator, the two roles whose `role_category` is `platform_role`. The other three roles take their members from elsewhere and have no rows in it, as `role_category` says:

- **Platform user** (`public_role`): every active user (AC-2).
- **Data steward** and **data owner** (`division_role`): the users a division names in `data_steward_id` and `data_owner_id`.

A deactivated user has no permissions. An active user has the permissions of the platform user role, of each of their roles in `role_members`, and of data steward or data owner if any division names them.

```mermaid
erDiagram
    roles ||--o{ role_permissions : ""
    permissions ||--o{ role_permissions : ""
    roles ||--o{ role_members : ""
    users ||--o{ role_members : "member"
    users ||--o{ access_change_log : "changed by"
    roles {
        integer id PK
        text key UK "platform_user, data_steward, data_owner, metadata_specialist, platform_administrator"
        text name "Platform user, Data steward"
        text description
        text role_category "public_role, division_role or platform_role"
    }
    permissions {
        integer id PK
        text key UK "metadata.view, metadata.submit, metadata.edit, approvals.open, admin.open"
        text name
        text description
    }
    role_permissions {
        integer role_id PK, FK
        integer permission_id PK, FK
    }
    role_members {
        integer user_id PK, FK
        integer role_id PK, FK "only roles whose role_category is platform_role"
        integer granted_by FK "users"
        timestamptz granted_at
    }
    access_change_log {
        integer id PK
        integer changed_by FK "users"
        timestamptz changed_at
        text change "role added, role removed, steward replaced, owner replaced"
        integer user_id FK "whose access changed"
        integer role_id FK
        integer division_id FK "optional, for a steward or owner"
        integer before_user_id FK "optional, the steward or owner replaced"
    }
```

Removing someone from a role deletes their `role_members` row; `access_change_log` keeps the record of it (AC-7). The platform administrator role always keeps `admin.open`, and always has at least one member (AC-6, AD-1).

Approving isn't a permission (AC-4). An approval step points at the user who decides, through `approval_steps.user_id`, or at any metadata specialist, as Approvals describes.

## Catalog

Filled by the scanner, except for the tags and glossary links that people add. A column's description is the definition of the data element its glossary link points to, so it isn't stored here. Assets themselves have no description, owner or domain for now: a dataset or data element carries those, and links to the columns that hold it.

```mermaid
erDiagram
    data_sources ||--o{ scans : "data source"
    data_sources |o--o{ catalog_assets : "data source"
    scans |o--o{ catalog_assets : "last scan"
    catalog_assets ||--o{ catalog_columns : "asset"
    data_elements |o--o{ catalog_columns : "data element"
    datasets |o--o{ catalog_assets : "linked dataset"
    data_sources {
        integer id PK
        text name UK "erp-db"
        text db_type "postgresql, mssql, oracle"
        text host
        integer port
        text database_name "database to connect to"
        text username "read-only account"
        text password_env "name of the setting that holds the password"
    }
    scans {
        integer id PK
        integer data_source_id FK
        text status "running, succeeded, failed"
        text started_by
        timestamptz started_at
        timestamptz finished_at "empty while running"
        text error "why it failed"
    }
    catalog_assets {
        integer id PK
        integer data_source_id FK "empty for services"
        text type "Table, Stored Procedure, Database, Database Schema, Service"
        text database_name
        text schema_name
        text name
        integer dataset_id FK "linked dataset, tables only; gives it a definition and owner"
        integer last_scan_id FK "last scan that saw it"
    }
    catalog_columns {
        integer id PK
        integer asset_id FK
        integer position "column order"
        text name
        text data_type
        jsonb tags "PII"
        integer data_element_id FK "Glossary link"
    }
```

- A table is identified by its data source, type, database, schema and name, so scanning again updates it instead of adding a copy.
- `data_element_id` is the page's Glossary column. It connects where data lives (Catalog) to what it means (Business Metadata).
- `password_env` holds the name of a setting, never the password itself.

### What happens during a scan

1. Mata adds a `scans` row with the status `running`. The database allows only one, so a second scan is refused.
2. Mata runs the Python scanner and waits. Python never opens Mata's database.
3. The scanner prints the tables and columns it found, then closes.
4. Mata saves everything in one transaction: all of it or none of it. Anything written by people is left alone.
5. The `scans` row becomes `succeeded`, or `failed` with the reason.

A table whose `last_scan_id` is older than its data source's latest successful scan no longer exists there. If Mata restarts during a scan, it marks the unfinished one as failed.

## Business Metadata

The module keeps two sets of tables. **Submissions** hold what people send through Add Metadata and Edit Metadata, while it waits for approval. **The repository** holds what has been approved: it is all that search, the Metadata Repository, the record pages and Add Metadata's Pick Existing read. Approving a ticket copies its submissions into the repository (see What happens when a ticket is approved, under Approvals).

Both sets use the field names of the Add Metadata form, so a copy moves each field to the column of the same name.

### Submissions

```mermaid
erDiagram
    divisions ||--o{ dataset_submissions : "owner division"
    dataset_types ||--o{ dataset_submissions : "type"
    confidentiality_levels ||--o{ dataset_submissions : "confidentiality"
    data_domains ||--o{ data_element_submissions : "domain"
    data_types ||--o{ data_element_submissions : "data type"
    confidentiality_levels ||--o{ data_element_submissions : "confidentiality"
    divisions ||--o{ data_element_submissions : "owner and producer division"
    datasets |o--o{ dataset_submissions : "changes or became"
    data_elements |o--o{ data_element_submissions : "changes or became"
    dataset_submissions ||--|{ dataset_submission_data_elements : "dataset"
    data_elements |o--o{ dataset_submission_data_elements : "picked from the repository"
    data_element_submissions |o--o{ dataset_submission_data_elements : "new in this submission"
    dataset_submissions {
        integer id PK
        integer dataset_id FK "optional: the repository dataset an edit changes, or the one a new dataset became once approved"
        text title
        text definition
        integer dataset_type_id FK
        jsonb aliases "optional"
        integer confidentiality_level_id FK
        integer owner_division_id FK
        integer owner_id FK "from the division, when submitted; empty when it has none (AP-48)"
        integer steward_id FK "from the division, when submitted; empty when it has none (AP-48)"
        text technical_metadata "optional: free text on where the data is stored"
        integer edited_by_id FK "optional: the platform administrator who edited the record directly (AP-53)"
        integer edited_by_division_id FK "optional: their division then"
        timestamptz created_at
        timestamptz updated_at "changes when the submitter edits it before resubmitting"
        timestamptz published_at "when it was copied into the repository; empty until then"
    }
    data_element_submissions {
        integer id PK
        integer data_element_id FK "optional: the repository data element an edit changes, or the one a new data element became once approved"
        text name
        text definition
        jsonb aliases "optional"
        text example
        integer data_type_id FK
        text length
        boolean is_pii
        integer confidentiality_level_id FK
        integer data_domain_id FK
        integer owner_division_id FK
        integer producer_division_id FK "information only"
        integer owner_id FK "from the division, when submitted; empty when it has none (AP-48)"
        integer steward_id FK "from the division, when submitted; empty when it has none (AP-48)"
        text business_logic "optional"
        text formulation "optional"
        text data_retention "optional"
        text backup_criteria "optional"
        text restore_criteria "optional"
        text logs_criteria "optional"
        text sla_rules "optional"
        text technical_metadata "optional: free text on where the data is stored"
        integer edited_by_id FK "optional: the platform administrator who edited the record directly (AP-53)"
        integer edited_by_division_id FK "optional: their division then"
        timestamptz created_at
        timestamptz updated_at
        timestamptz published_at "when it was copied into the repository; empty until then"
    }
    dataset_submission_data_elements {
        integer id PK
        integer dataset_submission_id FK
        integer data_element_id FK "set when picked from the repository"
        integer data_element_submission_id FK "set when new in this submission"
        integer position "the order the form lists them in"
    }
```

- A submission row is one record as it was sent. Add Metadata saves one `dataset_submissions` row, one `data_element_submissions` row per new data element, and one `dataset_submission_data_elements` row per data element in the dataset, new or picked. Exactly one of `data_element_id` and `data_element_submission_id` is set on each.
- A record deleted for good (PRD AP-54) keeps its row, with status `deleted`, so the pointers at repository records (`dataset_id`, `data_element_id`) always find it and its tickets still show what was sent.
- An edit (PRD 6.2, 7.9) is saved the same way, with `dataset_id` or `data_element_id` pointing at the repository record it changes. A dataset edit's `dataset_submission_data_elements` are its data elements after the change. At most one edit per record waits at a time (AP-44): a record has at most one unpublished submission whose ticket is still open.
- A platform administrator's direct edit in the Admin Panel (PRD AP-53) is saved the same way, with `edited_by_id` and `edited_by_division_id` set, and published at once, in the same transaction: it has no ticket and no approval item. New data elements created in it get their own submissions and a Manual Entry ticket (AP-51). The other submissions never set these two columns.
- When the submitter edits a rejected or retracted ticket (AP-34 to AP-40), its submission rows are changed in place. Approvals keeps every revision's decisions, so nothing is lost. Deleting a new data element (AP-22) removes its `dataset_submission_data_elements` row and sets `deleted_at` on its approval item; the `data_element_submissions` row stays for the ticket's history.
- `owner_id` and `steward_id` are copied from the owner division when the form is submitted, so a later change of staff doesn't rewrite who was asked to approve. Either is empty when the division has nobody in that role; that step is then skipped (PRD AP-48). Drafts never hold them.
- A new data element's `name` must not match a repository `data_elements.name`, ignoring case and extra spaces (PRD AP-49), an archived one's included and a deleted one's not. Waiting submissions aren't checked against each other; approval checks again.
- `producer_division_id` is only a label. It plays no part in approvals.
- Add Metadata requires every field except the ones marked optional, including a dataset's confidentiality level.
- A rejected, retracted, archived or cancelled submission is never copied. Its rows stay, so the ticket can still show what was sent.

#### Drafts

The drafts of Add Metadata. Drafts are saved in the database. A draft's owner is the person who was signed in.

```mermaid
erDiagram
    users ||--o{ metadata_drafts : "saved by"
    metadata_drafts {
        integer id PK
        integer saved_by_id FK "users"
        integer step "step it opens on"
        integer furthest_step "last step reached"
        jsonb form "everything entered so far, without approvers"
        timestamptz saved_at
    }
```

- The form is stored as it is, because a draft can be half filled in. Nothing is added to the submission tables until it is submitted.
- A draft keeps no approvers. Opening it checks it again (PRD 6.3): a choice no longer offered is cleared, and a picked data element no longer in `data_elements` is marked unavailable until it is removed.
- Submitting a draft deletes it.

### Repository

```mermaid
erDiagram
    divisions ||--o{ datasets : "owner division"
    dataset_types ||--o{ datasets : "type"
    confidentiality_levels ||--o{ datasets : "confidentiality"
    data_domains ||--o{ data_elements : "domain"
    data_types ||--o{ data_elements : "data type"
    confidentiality_levels ||--o{ data_elements : "confidentiality"
    divisions ||--o{ data_elements : "owner and producer division"
    datasets ||--o{ dataset_data_elements : "dataset"
    data_elements ||--o{ dataset_data_elements : "data element"
    datasets {
        integer id PK
        text title
        text definition
        integer dataset_type_id FK
        jsonb aliases "optional"
        integer confidentiality_level_id FK
        integer owner_division_id FK
        integer owner_id FK
        integer steward_id FK
        text technical_metadata "optional: free text on where the data is stored"
        text status "active, archived, deleted (PRD AP-54)"
        timestamptz archived_at "optional: when it was archived; set exactly when status isn't active"
        integer archived_by_id FK "optional: users, the platform administrator who archived it"
        timestamptz deleted_at "optional: when it was deleted; set exactly when status is deleted"
        integer deleted_by_id FK "optional: users, the platform administrator who deleted it"
        timestamptz created_at "when its first submission was approved"
        timestamptz updated_at "when its latest submission was approved: Last Updated"
    }
    data_elements {
        integer id PK
        text name UK "unique among those not deleted, ignoring case and extra spaces (PRD AP-49)"
        text definition
        jsonb aliases "optional"
        text example
        integer data_type_id FK
        text length
        boolean is_pii
        integer confidentiality_level_id FK
        integer data_domain_id FK
        integer owner_division_id FK
        integer producer_division_id FK "information only"
        integer owner_id FK
        integer steward_id FK
        text business_logic "optional"
        text formulation "optional"
        text data_retention "optional"
        text backup_criteria "optional"
        text restore_criteria "optional"
        text logs_criteria "optional"
        text sla_rules "optional"
        text technical_metadata "optional: free text on where the data is stored"
        text status "active, archived, deleted (PRD AP-54)"
        timestamptz archived_at "optional: as on datasets"
        integer archived_by_id FK "optional: as on datasets"
        timestamptz deleted_at "optional: as on datasets"
        integer deleted_by_id FK "optional: as on datasets"
        timestamptz created_at "when its first submission was approved"
        timestamptz updated_at "when its latest submission was approved: Last Updated"
    }
    dataset_data_elements {
        integer dataset_id PK, FK
        integer data_element_id PK, FK
        integer position
    }
```

- Every row here has been approved. An archived row (PRD AP-54) stays, with its links, but every list, search, form and picker reads only `active` rows; a record's own page reads both, and marks an archived one. A dataset keeps its `dataset_data_elements` rows to archived data elements.
- Deleting a record for good (AP-54) is a soft delete: its row stays, with status `deleted`, `deleted_at` and `deleted_by_id`, so its tickets and submissions still name it. Nothing else reads it: lists, search, forms, pickers, counts and its own page all leave it out, and a deleted data element's name is free for a new one (AP-49). Only archived records are deleted. Deleting a data element removes its `dataset_data_elements` rows, so no dataset lists it; a deleted dataset keeps its own, which nothing shows. Either way, the catalog's links to it are dropped. A deleted record still names its list values, so a value used only by deleted records can still only be hidden (AD-5).
- The columns are the submission's, minus what only a submission has, plus `status`. A record's id never changes: an approved edit overwrites the row, so links from the catalog, the marketplace and dataset pages stay.
- `technical_metadata` is a note in people's own words, line breaks included, for as long as the Data Catalog runs on sample data (PRD 6.2). Nothing reads it to find a table or column: the links to the catalog are `catalog_assets.dataset_id` and `catalog_columns.data_element_id`.
- The governance panel isn't stored here. It reads the record's published submissions: who first submitted it and when from the oldest, and who approved each step and when from the newest that has a ticket. A direct edit (AP-53) changes only the submitter (see Calculated or not stored).
- The published submissions of a record are its change history, newest first, for the edit history on the to-do list.

## Approvals

```mermaid
erDiagram
    users ||--o{ approval_tickets : "submitted by"
    divisions |o--o{ approval_tickets : "submitted from"
    approval_tickets |o--o| approval_tickets : "linked ticket"
    approval_tickets ||--|{ approval_items : "ticket"
    approval_tickets ||--|{ approval_steps : "ticket"
    approval_steps ||--o{ approval_decisions : "step"
    approval_items ||--o{ approval_decisions : "item"
    users |o--o{ approval_steps : "approver"
    divisions |o--o{ approval_steps : "division"
    approval_tickets ||--o{ approval_events : "ticket"
    approval_items |o--o{ approval_events : "item"
    users |o--o{ approval_events : "done by"
    approval_tickets {
        integer id PK
        text kind "dataset, data_element"
        integer number "counts up per kind: DG-DS-1, DG-DE-1"
        text type "Submission, Edit, Deletion, Archival, Unarchival"
        integer submitted_by_id FK
        integer submitted_by_division_id FK "the division they were in when they sent it (PRD AP-50)"
        integer linked_ticket_id FK "the other ticket of the same submission"
        integer revision "1, then +1 each time it is resubmitted"
        text status "waiting, approved, rejected, retracted, archived, cancelled"
        timestamptz archived_at "PRD AP-32, final"
        timestamptz submitted_at
        timestamptz decided_at
    }
    approval_items {
        integer id PK
        integer ticket_id FK
        text subject_type "dataset_submission, data_element_submission"
        integer subject_submission_id "id of that submission row"
        integer division_id FK "owner division: the branch it goes through"
        text status "pending, approved, rejected, retracted"
        integer changed_in_revision "PRD AP-39: the revision that added or changed it"
        boolean is_added "when it joined in that revision"
        timestamptz deleted_at "optional: the submitter deleted it while editing (PRD AP-22)"
        integer deleted_by_id FK "optional: users"
    }
    approval_steps {
        integer id PK
        integer ticket_id FK
        text role "data_steward, data_owner, metadata_specialist"
        integer division_id FK "empty for the metadata specialist"
        integer user_id FK "who approves, empty until a specialist takes it"
        text status "pending, approved, rejected"
    }
    approval_decisions {
        integer step_id PK, FK
        integer item_id PK, FK
        integer revision PK "which version of the ticket it was"
        text decision "approved, rejected, retracted (by the submitter, PRD AP-30)"
        boolean is_automatic "when the submitter is that division's steward"
        boolean is_skipped "when the division has nobody in that role (PRD AP-48)"
        text reason "why it was rejected"
        integer decided_by_id FK "empty for a skipped step"
        timestamptz decided_at
    }
    approval_events {
        integer id PK
        integer ticket_id FK
        integer revision "the ticket's revision when it happened"
        text event "taken, released, steps_handed_over, retracted, archived, resubmitted, opened_on_resubmit, item_deleted, item_removed_from_dataset, cancelled"
        integer actor_id FK "users; empty when Mata did it itself"
        timestamptz happened_at
        integer other_ticket_id FK "optional: the linked ticket it happened to as well, or the one being resubmitted"
        integer item_id FK "optional: the item deleted or removed"
        integer step_id FK "optional: the step handed over"
        integer from_user_id FK "optional: the steward or owner replaced, or the specialist who left"
        integer to_user_id FK "optional: the new steward or owner"
        jsonb changes "optional, resubmitted: what changed, by id"
    }
```

The business rules (who approves, in which order, what happens on rejection) are in section 7 of [PRD.md](PRD.md). This section shows how the tables carry them.

Outgoing Submission and Incoming Approval are the same tickets seen by two people: the one who submitted it and the one who has to approve it. `subject_type` and `subject_submission_id` say what is being approved. For now approvals cover only dataset and data element submissions; access requests come with the Marketplace, later.

### Two tickets per submission

Add Metadata creates two tickets, linked to each other:

| Ticket | ID | Covers | Approvers |
|---|---|---|---|
| Dataset | `DG-DS-<number>` | The dataset | The dataset's owner division: data steward, then data owner, then a metadata specialist |
| Data element | `DG-DE-<number>` | Every data element created in that submission | One branch per owner division (data steward, then data owner), then a metadata specialist for all of them |

- Each kind counts up on its own, so DG-DS-5 and DG-DE-5 are unrelated. Each ticket shows the ID of the ticket it is linked to.
- A data element ticket belongs to exactly one dataset ticket. A dataset with no new data elements has no data element ticket.
- A dataset must have at least one data element, new or picked from the repository. A data element can't be submitted without a dataset.
- Data elements picked from the repository don't need approval again. The dataset ticket lists them next to the new ones, which it shows with their status.

### Who approves, and in which order

Approval runs in branches, one per owner division, and each branch goes in order:

1. **Data steward** of the division. In a data element ticket, the steward decides on all of their division's data elements on one screen, but approves or rejects each one.
2. **Data owner** (head of the division), once their steward has approved. Branches don't wait for each other: the Finance owner can act while the Risk Management steward hasn't yet.
3. **Metadata specialist**, once every owner has approved. Several people are metadata specialists, and any one of them can take the ticket, so `user_id` stays empty until one does. One specialist's approval is enough.

The metadata specialist reviews a submission as a whole:

- The dataset ticket's specialist step opens only once its data element ticket has reached the specialist (or there is none). Until then, the dataset ticket can still go through its steward and owner.
- Taking one of the two tickets takes the other one too, so one specialist decides on both.
- The data element ticket must be approved before the dataset ticket can be. A dataset is never published with data elements still waiting, and its new data elements are never published without it: once they are all approved, their ticket waits for the dataset ticket (AP-12).

A step opens only when the one before it in its branch is approved; this is worked out from the steps, not stored.

### Automatic approvals and who can't approve

- A division without a data steward or data owner skips that step: its decision is written as approved with `is_skipped` set and nobody in `decided_by_id`, and the chain shows N/A (PRD AP-48). With neither, the item goes straight to the metadata specialist.
- A metadata specialist can't approve a new data element whose name a repository data element already has (PRD AP-49): another submission with that name was approved first.
- If the submitter is the data steward of a division, that division's steward step is approved automatically, with `is_automatic` set. This works for each branch on its own: a Finance steward submitting a Risk Management data element doesn't skip the Risk Management steward. On the dataset ticket it counts only if they are the steward of the dataset's owner division.
- The data owner step is never automatic, even if the submitter is that data owner.
- A metadata specialist can't take a ticket they submitted. Another specialist must, unless they are the council's only active member (PRD AP-16). This is worked out from `role_members` when someone decides, not stored. A ticket they took while alone stays theirs when someone joins.
- If the same person is both the steward and the owner of a division, they approve twice.

### What happens when Add Metadata is submitted

1. Mata saves the dataset in `dataset_submissions` and its new data elements in `data_element_submissions`, and lists all of its data elements, new and picked, in `dataset_submission_data_elements`. Nothing is added to the repository yet.
2. It adds the dataset ticket, with one item (the dataset) and three steps (steward, owner, specialist).
3. If there are new data elements, it adds the data element ticket, with an item for each and a steward and owner step for each owner division, plus one specialist step. It links the two tickets.
4. It records the automatic steward approvals.

These steps are saved together: all of them or none.

For example, a dataset owned by Finance has five new data elements: two owned by Finance, and one each by Risk Management, Sales and Operations. That makes a dataset ticket such as DG-DS-12 with three steps, and a data element ticket such as DG-DE-31 with five items and nine steps: four branches of two, and the specialist.

### What happens when an edit is sent

The same as a submission, with `type` set to `Edit`. The submission rows are the proposed version, and point at the repository record they change:

- **A dataset edit** saves a `dataset_submissions` row with `dataset_id` set, any new data elements, and the dataset's data elements after the change. It adds a dataset ticket and, if there are new data elements, a linked data element ticket.
- **A data element edit** saves a `data_element_submissions` row with `data_element_id` set, and adds one data element ticket with no linked ticket.

The ticket page compares each proposed version with the repository record it points at to show what changes (AP-46). Once the edit is approved, the record holds the change, so the page compares with the published submission before it instead.

### What happens when a ticket is approved

The decision that approves the last item of a ticket also copies the ticket's submissions into the repository (AP-28, AP-43), in the same transaction:

1. **A data element ticket:** for each of its submissions, a new data element is inserted into `data_elements`, and its id written back to `data_element_submissions.data_element_id`; an edit overwrites the row it points at instead. A data element ticket linked to a dataset ticket is approved only when the dataset ticket is (AP-12): until then its status stays `waiting`, and the page shows it as Waiting for dataset approval. So the decision that approves the dataset approves both, and step 1 runs first. A data element edit has no dataset ticket and is published as soon as it is approved.
2. **A dataset ticket**, always approved after its data elements (AP-12): the dataset is inserted into `datasets`, or an edit overwrites its row, and its `dataset_data_elements` are replaced by the submission's list. New data elements are found through their `data_element_id`, which step 1 set.
3. Both set `updated_at` on the repository row (and `created_at` on a new one) to the time of the approval, and `published_at` on the submission. For a data element ticket linked to a dataset, the time of the approval, and its `decided_at`, is the dataset's.

### When something is rejected

- Each decision is on one item. A rejected data element doesn't undo the others: Finance's approved data elements stay approved.
- The ticket shows **Rejected** while any item is rejected and waits for the submitter. It isn't concluded until every item is approved.
- The submitter can open it, see who rejected what and why, then either:
  - **Edit and resubmit.** Same ID, `revision` goes up by one. An edited or rejected item starts its branch again from the steward (automatic if the submitter is that steward). Items left unchanged keep their approvals.
  - **Delete the data element** while editing. This takes it out of the ticket and unlinks it from the dataset, so the rest can continue. Its approval item stays, with `deleted_at` and `deleted_by_id` set, so the ticket can still show it and its decisions. For example, if a new data element turns out to exist already, the submitter edits the dataset, takes the new one out and picks the existing one instead. A dataset can't lose its last data element.
- If every new data element is deleted, the data element ticket becomes `cancelled` and the dataset ticket no longer waits for it.
- A rejected dataset ticket is edited and resubmitted the same way, and starts again from the steward.
- Decisions are kept for every revision, so the ticket shows its full history.
- A decision is saved only for the revision the approver had open (PRD AP-31). The page sends that revision with the decision, and it is compared with `approval_tickets.revision` under the lock: if the ticket was resubmitted since, nothing is saved and the approver reloads. Other approvers' decisions don't change the revision, so they don't count.
- A retraction by the submitter (AP-30) is written as a `retracted` decision on each waiting item, at the step it was waiting at, and the item's status becomes `retracted`.

This is for submissions only. If another type of ticket is rejected, such as a deletion, the dataset or data element stays as it was.

### Ticket history

A ticket's page shows everything that happened to it, newest first (AP-25, AP-27). Most of it is read from the other tables: the submission from `approval_tickets.submitted_at`, and every decision, automatic approval and skipped step from `approval_decisions`. `approval_events` keeps the rest, one row per ticket it happened to:

| `event` | When | Also set |
|---|---|---|
| `taken` | A metadata specialist makes the first specialist decision, which takes the ticket and its linked one (AP-11) | `other_ticket_id` when the linked ticket was taken too |
| `released` | The specialist who took it left the council (AD-4) | `from_user_id`: who left |
| `steps_handed_over` | A division's data steward or data owner was replaced, so its waiting step moved (AD-3) | `step_id`, `from_user_id`, `to_user_id` |
| `retracted` | The submitter took it back (AP-30) | `other_ticket_id` when the linked ticket was retracted too |
| `archived` | The submitter archived it (AP-32) | `other_ticket_id` when the linked ticket was archived too |
| `resubmitted` | The submitter sent an edited version (AP-38) | `changes` |
| `opened_on_resubmit` | A data element ticket was opened because new data elements were added while resubmitting its dataset ticket | `other_ticket_id`: the dataset ticket |
| `item_deleted` | The submitter deleted a new data element (AP-22) | `item_id` |
| `item_removed_from_dataset` | The same deletion, written on the dataset ticket | `item_id`: the item in the data element ticket |
| `cancelled` | Mata cancelled a data element ticket with no data elements left (AP-24) | |

- `actor_id` is who did it. It is empty when Mata did it itself, such as a cancellation; the page then shows Mata.
- `changes` lists what a resubmission changed, by id, so a later rename shows the new name: `{"changed": [item ids], "added": [item ids], "deleted": [item ids], "added_from_repository": [data element ids], "taken_out": [data element ids]}`. Each list is left out when empty, and the whole column is empty for a resubmission without changes.
- The page writes the sentences, such as "took this ticket and DG-DE-4", from these columns. The table holds no text, so the wording can change without touching the data.

### Status

The ticket list shows one short status (PRD AP-26), and whether it is a dataset (DS) or data element (DE) ticket. **Waiting for dataset approval** isn't stored: it is a data element ticket with the status `waiting` whose items are all approved, while its dataset ticket isn't (AP-12). The details are inside the ticket: where each branch is, which items were rejected and why, and "Waiting for data elements" on a dataset ticket whose specialist step hasn't opened yet.

## Catalog, later

These fill the Profiling, Data Quality and Lineage tabs. A basic scan can't collect them: they need heavier queries, database audit logs or quality rules.

```mermaid
erDiagram
    catalog_assets ||--o| table_profiles : "asset"
    catalog_columns ||--o| column_profiles : "column"
    catalog_assets ||--o{ query_log : "asset"
    catalog_assets ||--o{ quality_scores : "asset"
    catalog_assets ||--o{ quality_jobs : "asset"
    catalog_columns |o--o{ quality_jobs : "column"
    catalog_assets |o--o{ lineage_nodes : "asset"
    lineage_nodes ||--o{ lineage_edges : "from node"
    lineage_nodes ||--o{ lineage_edges : "to node"
    lineage_nodes ||--o{ lineage_column_edges : "from node"
    lineage_nodes ||--o{ lineage_column_edges : "to node"
    table_profiles {
        integer asset_id PK, FK
        integer row_count
        integer size_bytes
        integer duplicate_rows
        integer null_cells
        text primary_key_status
        text foreign_key_status
        timestamptz table_created_at
        timestamptz profiled_at
    }
    column_profiles {
        integer column_id PK, FK
        real null_pct
        real unique_pct
        real distinct_pct
        integer value_count
    }
    query_log {
        integer id PK
        integer asset_id FK
        text sql_text
        text run_by
        timestamptz run_at
        integer latency_ms
    }
    quality_scores {
        integer asset_id PK, FK
        text dimension PK "Completeness, Accuracy, Validity"
        real score
        text status "Passed, Warning"
    }
    quality_jobs {
        integer id PK
        integer asset_id FK
        integer column_id FK "target field"
        text name
        text rule
        text status
        text result
        timestamptz last_run_at
    }
    lineage_nodes {
        integer id PK
        integer asset_id FK "empty for APIs and ETL jobs"
        text label
        text type "table, etl, api"
        text system
        jsonb columns
    }
    lineage_edges {
        integer from_node_id PK, FK
        integer to_node_id PK, FK
    }
    lineage_column_edges {
        integer from_node_id PK, FK
        text from_column PK
        integer to_node_id PK, FK
        text to_column PK
        text transform "Direct when copied as is"
    }
```

## Business Metadata, later

Links from one data element to another, such as Customer Lifetime Value *is derived from* Order Amount. Nothing can enter or approve them yet, so a data element page shows only the datasets that use it (see the Later list in [TODO.md](TODO.md)).

```mermaid
erDiagram
    data_elements ||--o{ element_relationships : "from element"
    data_elements ||--o{ element_relationships : "to element"
    element_relationships {
        integer from_element_id PK, FK
        integer to_element_id PK, FK
        text type PK "Contains, References, Is Derived From"
    }
```

## Marketplace, later

The Data Marketplace runs on sample data for now. These tables are kept for when it gets a database; until then, approvals cover only dataset and data element submissions.

```mermaid
erDiagram
    datasets ||--o| listings : "dataset"
    users ||--o{ access_requests : "requested by"
    access_requests ||--o{ access_request_items : "access request"
    listings ||--o{ access_request_items : "listing"
    listings {
        integer id PK
        integer dataset_id FK, UK
        timestamptz published_at
    }
    access_requests {
        integer id PK
        integer requested_by_id FK
        timestamptz requested_at
    }
    access_request_items {
        integer access_request_id PK, FK
        integer listing_id PK, FK
    }
```

A listing is a dataset that has been published. Its title, description, owner and confidentiality come from the dataset, so they can't go out of date. The cart stays in the browser until the request is sent.

An access request isn't a submission. When this is built, `approval_items.subject_submission_id` must be revisited so an item can point at an access request, and the `access_request` item type and the `Access` ticket type added back.

## Calculated or not stored

| Shown on the page | Where it comes from |
|---|---|
| Home page totals | Counts of datasets, data elements and the data domains they use |
| Used in Datasets, on a data element page | `dataset_data_elements`, counting only `active` datasets |
| Last Updated, in the repository and on record pages | `datasets.updated_at` or `data_elements.updated_at`: when the latest submission was approved |
| Ticket ID, such as DG-DS-12 or DG-DE-31 | `DG-`, then `DS` or `DE` from `approval_tickets.kind`, then `approval_tickets.number` |
| A ticket's history | `approval_tickets.submitted_at`, `approval_decisions` and `approval_events`, newest first (see Ticket history) |
| Governance panel: submitted by and their division, submitted date | The record's newest direct edit (`edited_by_id` set, PRD AP-53): its editor, `edited_by_division_id` and `published_at`. Without one, its oldest published submission and its approval ticket, which keeps the division the submitter was in then |
| Governance panel: data steward, data owner, metadata specialist, approved date | The record's newest published submission that has a ticket (direct edits have none): who approved each step of its ticket, and when |
| Whether a ticket is a manual entry, Bulk Upload included (PRD AP-51) | Its submitter is also the metadata specialist who approved it, at the same moment: `decided_at` equals `submitted_at`. A council's only member can approve their own submission too (AP-16), but always later. Its `type` is `Submission`, and every step and decision names the person who entered it |
| Approvers and data stewards in Add Metadata | `divisions`, through the owner division of the dataset and of each new data element |
| "New" tag in Add Metadata | Data elements created in that form |
| Number on the Load Draft button | Count of that user's `metadata_drafts` |
| Marketplace "requests this month" | Later: count of `access_request_items` (Marketplace, later). Sample data until then |
| Column count and data type distribution | `catalog_columns` |
| Top users, scans in 30 days, read/write ratio, latency | `query_log` |
| Column profile's Tests and Status | `quality_jobs` for that column |
| How many records use a division or list value, in the Admin Panel | Counts of `datasets` and `data_elements` that point at it, plus submissions not yet published |
| Every role a user holds, in the Admin Panel's Users table, and what they may do | Their `role_members` rows, plus data steward or data owner of each division that names them, then `role_permissions` |
| Data Sample rows | Not stored, because they would copy real customer data into Mata |

## Questions to settle

1. ~~**Who is using Mata?**~~ Settled: the person signed in, with an email (`users.email`) and a password kept by Mata (PRD 6.10).
2. **Are Marketplace listings always datasets?** This design (Marketplace, later) says yes, but none of the 14 sample listings matches a dataset.
3. **Does changing a dataset's data elements restart its ticket?** Deleting a rejected data element, or swapping it for an existing one, changes the dataset. This design says no: the steward and owner keep their approval, and the metadata specialist sees the final list anyway. Editing any of the dataset's own fields does restart it.
4. **Does the current owner approve an edit that moves a record to another division?** This design asks only the division that owns it after the change (PRD open question 9).
5. **What is the first part of a catalog path?** In `core-banking-db / production / public`, this design reads it as data source / database / schema. The sample data calls `production` a schema in one place.

## Build order

All 27 tables are built (`db/tables/`). The app moved onto them in this order (14 Dec 2026):

1. **Admin:** the shared lists (`divisions`, `users` and the five pick lists) and the roles and permissions, filled with the fixed roles, permissions and which role has which.
2. **Business Metadata and Approvals, together:** the submission tables and the repository tables, and the tickets with their items, steps, decisions and events. Add Metadata saves both in one transaction, which Business Metadata opens and passes to Approvals; approving a ticket copies it into the repository in the same transaction. A module writes only its own tables; it may read another's, to show names and what a record is. Drafts are kept in `metadata_drafts` too.

The Catalog's 4 tables are built but stay unused for now: the catalog pages keep their sample data until the catalog is picked up again.
