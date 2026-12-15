# Mata: Enterprise Metadata Management Platform

> **A note before you start.** This is my first open-source project, so please be kind. I've spent about seven years working in AI and data management, but only a little in software development, so you will probably find places where I don't follow software engineering best practices. If you spot one, an issue or a pull request that shows me a better way would mean a lot.

Mata is an enterprise metadata management platform: one place where everyone in an organization can find out **what data exists, what it means, where it lives, who is responsible for it, and how to get access to it**.

It brings together three things that usually live apart:

- **A Metadata Repository** with the business meaning of data: datasets, their data elements, definitions, owners and confidentiality.
- **A Data Catalog** with the technical side: the databases, tables and columns where the data is stored, with lineage, profiling and data quality.
- **A Data Marketplace,** where employees browse approved datasets and request access to them.

Nothing enters the repository without approval. Every new dataset and data element is reviewed by the division that owns it and then by a council of metadata specialists, so what people find in Mata can be trusted.

---

## Why another metadata platform?

There are already excellent metadata platforms out there: OpenMetadata, DataHub, Informatica Axon, Collibra, Alation and more. They are powerful, but adopting them at an early stage of data management is a real challenge. They tend to assume an organization already has a governance operating model, clear roles, a business glossary and a team to configure and run the platform. Most organizations don't have those yet, and that is exactly when they need help the most.

Mata starts from the other end. It is built on the **[DAMA-DMBOK](https://www.dama.org/cpages/body-of-knowledge)** data management framework, simplified so that any enterprise, at any scale, can adopt it easily:

- **Framework first, tool second.** The roles, rules and approval flow come from DAMA-DMBOK's practices for data governance and stewardship, not from how a database or a vendor works.
- **Only the essentials.** Five fixed roles, one approval flow, and a handful of lists (data domains, data types, confidentiality levels) that an administrator sets up in the Admin Panel. You can start with a few divisions and a few datasets and grow from there.
- **Business people first.** Everything is written for the people who own and use the data, not only for engineers. Datasets and data elements have business names, such as *Customer Credit Score* or *Daily Transaction Log*, and an in-app Help section explains every page and rule.
- **For any enterprise.** Mata doesn't assume an industry. The sample company that ships with it happens to be a bank, but nothing in the product depends on that.

### How Mata maps to DAMA-DMBOK

| DAMA-DMBOK knowledge area | Where it shows up in Mata |
|---|---|
| **Data Governance** | Every dataset and data element is owned by a division with a named data steward and data owner. Nothing is published without their approval |
| **Metadata Management** | Business metadata in the Metadata Repository and technical metadata in the Data Catalog, linked so a data element can be traced to the columns that hold it |
| **Data Security** | Confidentiality levels and PII flags on every dataset and data element; access requested and recorded through the Data Marketplace |
| **Data Quality** | Quality scores, profiling and quality job history on catalog tables |
| **Data Integration & Interoperability** | Lineage between tables, ETL jobs and APIs, down to the column level |

---

## Who uses it

| Role | Who | What they do in Mata |
|---|---|---|
| **Platform user** | Every employee, such as analysts, report builders and auditors | Search and browse metadata |
| **Data steward** | One person per division, looking after its data day to day | Adds and edits metadata; first approver for their division |
| **Data owner** | The head of the division, accountable for its data | Adds and edits metadata; second approver for their division |
| **Metadata specialist** | A small council that looks after the whole repository | Final approver: checks quality, consistency and duplicates across divisions |
| **Platform administrator** | Whoever runs Mata | Manages divisions, people, roles and the lists people pick from |

### How a dataset gets approved

```mermaid
flowchart LR
    S([Submitted]) --> DS[Data steward] --> DO[Data owner] --> MS[Metadata specialist] --> A([In the repository])
```

Each owner division approves its own items (steward, then owner), and a metadata specialist gives the final approval. Edits to approved records go through the same flow. The full set of rules, numbered AP-1, AP-2 and so on, is in section 7 of the [product requirements](docs/PRD.md).

---

## What's built so far

Mata is at an early stage. The business flow (the repository, Add Metadata, approvals and the Admin Panel) is stored in PostgreSQL. The Data Catalog and the Data Marketplace are still mock-ups on sample data, and there is no login and no connection to real data sources yet.

| Area | Status |
|---|---|
| Home and search across datasets and data elements | Built |
| Metadata Repository, with dataset and data element pages | Built |
| Add Metadata and Edit Metadata | Built |
| Approval Management: tickets, approve, reject, retract, edit and resubmit | Built |
| Admin Panel: divisions, people, roles and lists | Built |
| Data Catalog: table details, profiling, data quality, table and column lineage | Mock-up only |
| Data Marketplace: browse datasets and request access | Mock-up only |
| In-app Help | Built |
| PostgreSQL database: tables, sample company, reset and backups ([db/](db/README.md)) | Built; every page but the Data Catalog and the Data Marketplace runs on it |
| Docker install: PostgreSQL and Mata together ([deployment/](deployment/README.md)) | Built |
| Login, Catalog Management with a scanner, marketplace access approval | Planned |

The roadmap is in section 9 of the [PRD](docs/PRD.md), and the detailed to-do list is in [docs/TODO.md](docs/TODO.md).

---

## Getting started

You need **Node.js 20.9 or later**, npm, and Docker for the database.

```bash
git clone https://github.com/jonathanjordy/mata-platform.git
cd mata-platform
npm install
cp deployment/.env.example deployment/.env   # set POSTGRES_PASSWORD
cp .env.example .env                         # DATABASE_URL, with the same password
docker compose -f deployment/compose.yaml up -d db
npm run db:migrate                           # create the tables
npm run db:seed -- --demo                    # the base data, and the sample company to try Mata with
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

There is no login yet. A temporary switcher in the header lets you act as different people, so you can submit metadata as a data steward and then approve it as the data owner and a metadata specialist. Everything you change is saved in the database; `npm run db:reset` starts over, and keeps a backup first ([db/](db/README.md)).

Other commands:

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # check the code
```

---

## Technology

- **Next.js 16** (App Router) and **React 19**, in plain JavaScript
- **Tailwind CSS** and **shadcn/ui**, with icons from **lucide-react**
- A **modular monolith**: one app split into five modules (`business-metadata`, `catalog`, `marketplace`, `approvals`, `admin`) that talk to each other only through their public functions
- **PostgreSQL 18** for storage, with plain SQL through `pg`, and **Docker Compose** for self-hosting (`deployment/`)
- Planned: a **Python** scanner for the Data Catalog

```
src/
├── app/        routes and the in-app Help pages
├── modules/    the five modules, each with its data access (index.js) and views
├── components/ shared UI
db/             the database: its tables, base data and sample company
docs/           product requirements, database design and to-do list
```

---

## Documentation

- [docs/PRD.md](docs/PRD.md): what Mata does, its roles, business rules and roadmap
- [docs/ERD.md](docs/ERD.md): the planned database design
- [docs/TODO.md](docs/TODO.md): everything agreed but not built yet
- [CLAUDE.md](CLAUDE.md): the developer guide, covering structure, conventions and design rules
- The **Help** pages inside the app, at `/help`, explain Mata to its users

---

## Contributing

Feedback of every kind is welcome, especially from people who know software engineering better than I do. Feel free to:

- open an issue for bugs, questions or ideas,
- suggest how the code, structure or tooling could follow better practices,
- share how data management works in your organization and whether Mata would fit it.

If you open a pull request, please keep it small and explain the reasoning, so I can learn from it.

---

## License

Mata is licensed under the [Apache License 2.0](LICENSE). You may use, change and share it, including commercially, as long as you keep the copyright and license notices. The license doesn't give any rights to the project's name.

---

## Acknowledgements

Mata's approach is based on the *DAMA Guide to the Data Management Body of Knowledge* (DAMA-DMBOK) by DAMA International. Mata is an independent project and isn't affiliated with or endorsed by DAMA International or any of the products named above.
