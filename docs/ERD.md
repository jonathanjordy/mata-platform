# GAMMA database design

Proposed, not built yet. One SQLite file, 18 tables now and 7 later, designed from what every page shows or collects.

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
    catalog_assets ||--o{ asset_owners : ""
    catalog_assets ||--o{ asset_domains : ""
    datasets ||--o{ dataset_elements : ""
    data_elements ||--o{ dataset_elements : ""
    data_elements ||--o{ element_relationships : ""
    approval_requests ||--o{ approval_steps : ""
    datasets ||--o| listings : ""
    access_requests ||--o{ access_request_items : ""
    listings ||--o{ access_request_items : ""
    datasets |o..o{ approval_requests : ""
    data_elements |o..o{ approval_requests : ""
    access_requests |o..o{ approval_requests : ""
```

Links to the shared lists (`divisions`, `people` and `domains`) are left out to keep this readable. Dotted lines show what an approval request can be about: a dataset, a data element or an access request.

| Module | Tables |
|---|---|
| Shared lists | `divisions`, `people`, `domains` |
| Catalog | `data_sources`, `scans`, `catalog_assets`, `catalog_columns`, `asset_owners`, `asset_domains` |
| Business Metadata | `datasets`, `data_elements`, `dataset_elements`, `element_relationships` |
| Approvals | `approval_requests`, `approval_steps` |
| Marketplace | `listings`, `access_requests`, `access_request_items` |
| Catalog, later | `table_profiles`, `column_profiles`, `query_log`, `quality_scores`, `quality_jobs`, `lineage_nodes`, `lineage_edges` |

Each module reads and writes only its own tables, and asks another module for data through `@/modules/<name>`. The shared lists are the exception: every module can read them.

## Shared lists

The pages write the same division or domain in different ways, such as `Divisi Risk Management` and `Risk Dept`. Keeping each list in one place gives everyone the same spelling. Login can later build on `people`.

Choosing a division in Add Metadata fills in its data steward and data owner.

```mermaid
erDiagram
    people |o--o{ divisions : "data steward"
    people |o--o{ divisions : "data owner"
    divisions ||--o{ people : "division"
    divisions {
        integer id PK
        text name UK "Divisi Kredit, Risk Dept"
        integer data_steward_id FK
        integer data_owner_id FK "approves for the division"
    }
    people {
        integer id PK
        text name
        integer division_id FK
    }
    domains {
        integer id PK
        text name UK "Customer, Risk, Credit"
    }
```

## Catalog

Filled by the scanner, except for the descriptions, owners, domains, tags and glossary links that people add.

```mermaid
erDiagram
    data_sources ||--o{ scans : "data source"
    data_sources |o--o{ catalog_assets : "data source"
    scans |o--o{ catalog_assets : "last scan"
    catalog_assets ||--o{ catalog_columns : "asset"
    data_elements |o--o{ catalog_columns : "data element"
    catalog_assets ||--o{ asset_owners : "asset"
    divisions ||--o{ asset_owners : "division"
    catalog_assets ||--o{ asset_domains : "asset"
    domains ||--o{ asset_domains : "domain"
    data_sources {
        integer id PK
        text name UK "core-banking-db"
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
        text started_at
        text finished_at "empty while running"
        text error "why it failed"
    }
    catalog_assets {
        integer id PK
        integer data_source_id FK "empty for services"
        text type "Table, Stored Procedure, Database, Database Schema, Service"
        text database_name
        text schema_name
        text name
        text description "written by people"
        integer last_scan_id FK "last scan that saw it"
    }
    catalog_columns {
        integer id PK
        integer asset_id FK
        integer position "column order"
        text name
        text data_type
        text description "written by people"
        json tags "PII"
        integer data_element_id FK "Glossary link"
    }
    asset_owners {
        integer asset_id PK, FK
        integer division_id PK, FK
    }
    asset_domains {
        integer asset_id PK, FK
        integer domain_id PK, FK
    }
```

- A table is identified by its data source, type, database, schema and name, so scanning again updates it instead of adding a copy.
- `data_element_id` is the page's Glossary column. It connects where data lives (Catalog) to what it means (Business Metadata).
- `password_env` holds the name of a setting, never the password itself.

### What happens during a scan

1. GAMMA adds a `scans` row with the status `running`. The database allows only one, so a second scan is refused.
2. GAMMA runs the Python scanner and waits. Python never opens GAMMA's database.
3. The scanner prints the tables and columns it found, then closes.
4. GAMMA saves everything in one transaction: all of it or none of it. Anything written by people is left alone.
5. The `scans` row becomes `succeeded`, or `failed` with the reason.

A table whose `last_scan_id` is older than its data source's latest successful scan no longer exists there. If GAMMA restarts during a scan, it marks the unfinished one as failed.

## Business Metadata

```mermaid
erDiagram
    divisions ||--o{ datasets : "owner division"
    people ||--o{ datasets : "owner"
    people ||--o{ datasets : "steward"
    domains ||--o{ data_elements : "domain"
    divisions ||--o{ data_elements : "owner division"
    divisions |o--o{ data_elements : "producer division"
    people ||--o{ data_elements : "owner"
    people ||--o{ data_elements : "steward"
    datasets ||--o{ dataset_elements : "dataset"
    data_elements ||--o{ dataset_elements : "data element"
    data_elements ||--o{ element_relationships : "from element"
    data_elements ||--o{ element_relationships : "to element"
    datasets {
        integer id PK
        text name
        text definition
        text type "Dashboard, Table, View, Report"
        json aliases
        text confidentiality "C1 to C4"
        text status "pending, active, archived"
        integer owner_division_id FK "shown on the dataset"
        integer owner_id FK "shown in Approval Info"
        integer steward_id FK
        text created_at
        text updated_at
    }
    data_elements {
        integer id PK
        text name
        text definition
        json aliases
        text example
        text category
        text data_type
        text length
        integer is_pii "0 or 1"
        text confidentiality "C1 to C4"
        text status "pending, active, archived"
        integer domain_id FK
        integer owner_division_id FK "shown in the main panel"
        integer producer_division_id FK "shown in the main panel"
        integer owner_id FK "shown in Approval Info"
        integer steward_id FK
        text business_logic
        text formulation
        text data_retention
        text backup_criteria
        text restore_criteria
        text logs_criteria
        text sla_rules
        text created_at
        text updated_at
    }
    dataset_elements {
        integer dataset_id PK, FK
        integer data_element_id PK, FK
    }
    element_relationships {
        integer from_element_id PK, FK
        integer to_element_id PK, FK
        text type PK "Contains, References, Is Derived From"
    }
```

A dataset or data element stays `pending` until its approval request is approved.

## Approvals

```mermaid
erDiagram
    people ||--o{ approval_requests : "submitted by"
    approval_requests ||--o{ approval_steps : "request"
    people |o--o{ approval_steps : "person"
    divisions |o--o{ approval_steps : "division"
    approval_requests {
        integer id PK
        text type "Submission, Deletion, Archival, Unarchival, Access"
        text subject_type "dataset, data_element, access_request"
        integer subject_id "id of that record"
        integer submitted_by_id FK
        text status "waiting, approved, rejected"
        text submitted_at
        text decided_at
    }
    approval_steps {
        integer id PK
        integer request_id FK
        text role "checker, data_owner, metadata_specialist"
        integer person_id FK "when a person approves"
        integer division_id FK "when a division approves"
        text status "pending, approved, rejected"
        text decided_at
    }
```

Outgoing Submission and Incoming Approval are the same requests seen by two people: the one who submitted it and the one who has to approve it. `subject_type` and `subject_id` say what is being approved, so this module works for any other one.

## Marketplace

```mermaid
erDiagram
    datasets ||--o| listings : "dataset"
    people ||--o{ access_requests : "requested by"
    access_requests ||--o{ access_request_items : "access request"
    listings ||--o{ access_request_items : "listing"
    listings {
        integer id PK
        integer dataset_id FK, UK
        text published_at
    }
    access_requests {
        integer id PK
        integer requested_by_id FK
        text requested_at
    }
    access_request_items {
        integer access_request_id PK, FK
        integer listing_id PK, FK
    }
```

A listing is a dataset that has been published. Its title, description, owner and confidentiality come from the dataset, so they can't go out of date. The cart stays in the browser until the request is sent.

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
    table_profiles {
        integer asset_id PK, FK
        integer row_count
        integer size_bytes
        integer duplicate_rows
        integer null_cells
        text primary_key_status
        text foreign_key_status
        text table_created_at
        text profiled_at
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
        text run_at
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
        text last_run_at
    }
    lineage_nodes {
        integer id PK
        integer asset_id FK "empty for APIs and ETL jobs"
        text label
        text type "table, etl, api"
        text system
        json columns
    }
    lineage_edges {
        integer from_node_id PK, FK
        integer to_node_id PK, FK
    }
```

## Calculated or not stored

| Shown on the page | Where it comes from |
|---|---|
| Home page totals | Counts of datasets, data elements and the domains they use |
| "Is Part Of" relationships | `dataset_elements` |
| Submitted by and their division, submitted date, approved date and metadata specialist | The latest approved request |
| Data owners in the Add Metadata form | The owners of the data elements that were added |
| Marketplace "requests this month" | Count of `access_request_items` |
| Column count and data type distribution | `catalog_columns` |
| Top users, scans in 30 days, read/write ratio, latency | `query_log` |
| Column profile's Tests and Status | `quality_jobs` for that column |
| Admin Panel | Nothing yet. It's a placeholder until login is built |
| Data Sample rows | Not stored, because they would copy real customer data into GAMMA |

## Questions to settle

1. **Who is using GAMMA?** Without login, Approval Management can't tell outgoing requests from incoming ones.
2. **Are Marketplace listings always datasets?** This design says yes, but none of the 14 sample listings matches a dataset.
3. **Add Metadata doesn't ask for everything the pages show.** A dataset's confidentiality level is missing, and so are a data element's category and relationships. A data element's steward, owner and producer are typed by hand, and should become lists to pick from, the way a dataset's owner already is.
4. **Do edits need approval?** There are Edit buttons, but no approval type for an edit.
5. **Who approves a submission?** Add Metadata no longer asks for a checker, but Approval Management still shows one. The metadata specialist is required but can't be chosen, so GAMMA needs a rule for assigning one.
6. **What is the first part of a catalog path?** In `core-banking-db / production / public`, this design reads it as data source / database / schema. The sample data calls `production` a schema in one place.
7. **Which dataset links are right?** In 12 cases, the sample data says a data element belongs to a dataset on one page but not on the other.

## Build order

1. **Catalog:** its 6 tables plus `divisions` and `domains`. This is enough to scan and save. The Glossary link is added in step 2.
2. **Business Metadata**
3. **Approvals**
4. **Marketplace**
