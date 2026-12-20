# Mata: Metadata Management Platform

> **A note before you start.** This is my first open-source project, so please be kind. I've spent about seven years working in AI and data consulting, handling various big data technical project and data management, but only a little in software development, so you will probably find places where I don't follow software engineering best practices. If you spot one, an issue or a pull request that shows me a better way would mean a lot.

Mata is a metadata management platform: one place where everyone in an organization can find out **what data exists, what it means, where it lives, who is responsible for it, and how to get access to it**.

It brings together three things that usually live apart:

- **A Metadata Repository** with the business meaning of data: datasets, their data elements, definitions, owners and confidentiality.
- **A Data Catalog** with the technical side: the databases, tables and columns where the data is stored, with lineage, profiling and data quality.
- **A Data Marketplace,** where employees browse approved datasets and request access to them.

Nothing enters the repository without approval. Every new dataset and data element is reviewed by the division that owns it and then by a council of metadata specialists, so what people find in Mata can be trusted. The one exception is what a platform administrator adds by hand, which always names them as the one who submitted and approved it.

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
| **Data Governance** | Every dataset and data element is owned by a division. Its data steward and data owner, once named, approve what it publishes, then a metadata specialist gives the final approval |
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
| **Platform administrator** | Whoever runs Mata | Manages divisions, people, roles and the lists people pick from. Adds, edits, archives and deletes metadata directly in the Admin Panel, without approval |

### How a dataset gets approved

```mermaid
flowchart LR
    S([Submitted]) --> DS[Data steward] --> DO[Data owner] --> MS[Metadata specialist] --> A([In the repository])
```

Each owner division approves its own items (steward, then owner), and a metadata specialist gives the final approval. Edits to approved records go through the same flow. The full set of rules, numbered AP-1, AP-2 and so on, is in section 7 of the [product requirements](docs/PRD.md).

---

## What's built so far

Mata is at an early stage. The business flow (the repository, Add Metadata, approvals and the Admin Panel) is stored in PostgreSQL. The Data Catalog and the Data Marketplace are still mock-ups on sample data, and there is no connection to real data sources yet.

| Area | Status |
|---|---|
| Home and search across datasets and data elements | Built |
| Metadata Repository, with dataset and data element pages | Built |
| Add Metadata | Built |
| Edit Metadata, through approval | Built, switched off for now: editing and archiving can currently only be done by a platform administrator, by hand in the Admin Panel |
| Approval Management: tickets, approve, reject, retract, edit and resubmit | Built |
| Admin Panel: divisions, people, roles and lists; adding (one by one or from an Excel file), editing, archiving and deleting metadata by hand | Built |
| Data Catalog: table details, profiling, data quality, table and column lineage | Mock-up only |
| Data Marketplace: browse datasets and request access | Mock-up only |
| Login with an email and password | Built |
| In-app Help | Built |
| PostgreSQL database: tables, sample company and reset ([db/](db/README.md)) | Built; every page but the Data Catalog and the Data Marketplace runs on it |
| Docker install: PostgreSQL and Mata together ([deployment/](deployment/README.md)) | Built |
| Catalog Management with a scanner, marketplace access approval | Planned |

The roadmap is in section 9 of the [PRD](docs/PRD.md), and the detailed to-do list is in [docs/TODO.md](docs/TODO.md).

---

## Getting started

You only need [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/jonathanjordy/mata-platform.git
cd mata-platform
docker compose -f deployment/compose.yaml up -d --build
```

Open [http://localhost:3000](http://localhost:3000) and sign in as `admin@mata.com`, password `admin`. Mata then asks you to choose your own password.

Mata starts empty. To try it with a sample company, load it before you add anything:

```bash
docker compose -f deployment/compose.yaml exec app npm run db:seed -- --demo
```

Then sign in as different people to follow a dataset from start to finish:

| Email | Password | Role | Try |
|---|---|---|---|
| `admin@mata.com` | the one you chose | Platform administrator and metadata specialist | Open the Admin Panel: divisions, people, roles and lists, and adding, editing, archiving and deleting metadata by hand. Or submit a dataset for approval, like a data steward |
| `hendragunawan@mata.com` | `hendra123` | Data steward | Submit a dataset for the Credit Division |
| `hanawijayanti@mata.com` | `hana123` | Data owner | Approve it for the division |
| `sitirahayu@mata.com` | `siti123` | Metadata specialist | Give the final approval |

`admin@mata.com` is there on every install; the others come with the sample company. Everyone else in it signs in the same way: first and last name joined, then `@mata.com`, with their first name and `123` as the password. The Admin Panel lists everyone's email, under Users.

For a real server, set your own database password first: see [deployment/](deployment/README.md).

### The smallest setup that works

No data stewards or data owners in your organization yet? You can start without them: one division for the whole enterprise, and one metadata specialist to approve. A division without a data steward and a data owner skips their steps, so what it owns goes straight to the metadata specialist. On a new install, that is the administrator: they start as the council's only member.

On an empty Mata (without the sample company), sign in as the administrator and open **Configure → Admin Panel**:

1. **Divisions:** add one general division, such as *Enterprise Data*. Leave its data steward and data owner empty.
2. **Metadata Specialists:** the administrator is already on the council, so you don't need a second person. To have someone else approve, add them in **Users** first, then here. Once they are on the council, the administrator can leave it.
3. **Data Domains:** add at least one, such as *Customer* or *Finance*. Every new data element needs one, and the list starts empty.

Then submit a dataset from **Configure Metadata** in the Metadata Repository, with your division as the data owner. In **Approval Management**, the metadata specialist approves each new data element once, then the dataset once.

With only one metadata specialist, they can also approve what they submitted themselves. As soon as there are two, each one's submissions need the other's approval.

When people take on these roles, set the division's data steward and data owner, or add real divisions with their own. Their steps then apply to everything submitted from that point on.

### Developing

To change Mata's code, run only the database in Docker and Mata itself with Node.js 20.9 or later:

```bash
npm install
cp .env.example .env                         # then set SESSION_SECRET to any long random text
docker compose -f deployment/compose.yaml up -d db
npm run db:seed -- --demo
npm run dev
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
- [docs/ERD.md](docs/ERD.md): the database design, with the tables built so far and those planned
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
