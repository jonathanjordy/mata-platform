# Mata

An enterprise metadata management platform, with a Metadata Repository, a Data Catalog and a Data Marketplace. One Next.js app serves both the pages and the server-side code. The business flow is stored in PostgreSQL; the Data Catalog and the Data Marketplace still run on mock data.

## Structure

Next.js 16 (App Router), React 19, Tailwind 3, shadcn/ui. Plain JavaScript, not TypeScript.

- `src/app/`: routes. Each `page.js` is thin: it reads URL params, gets data from a module, and renders one of that module's views. `layout.js` adds the header and sidebar to every page except Help and login. The home page, the login page (`login/`) and the Help pages (`help/`) also live here.
- `src/proxy.js`: runs before every page and server action, and sends anyone who isn't signed in to `/login`, and anyone whose password Mata made to `/login/new-password` to choose their own (AD-10). The session is a cookie signed with `SESSION_SECRET` (`src/lib/session.js`).
- `src/modules/`: the app's five areas (see Modules)
- `src/components/`: UI shared by every module. `ui/` holds shadcn/ui components; only the ones in use are kept, add more with `npx shadcn add <name>`.
- `@/` is an alias for `src/`
- `db/`: Mata's PostgreSQL database (see `db/README.md`). `tables/` creates its tables, one SQL file per module. There are no migrations while nobody uses Mata yet: edit the file, then rebuild the database with `npm run db:reset` (it deletes every record). `base/` is loaded on every install, `demo/` (the sample company) only when asked, both by `seed.mjs`. Admin, Business Metadata and Approvals read the database; the Catalog and the Marketplace still run on their `mockData.js`.
- `deployment/`: how Mata runs in Docker (see `deployment/README.md`). `compose.yaml` runs two services, `db` (PostgreSQL) and `app` (Mata, built by `Dockerfile`, which creates the tables and loads the base data on start, if they aren't there yet). Every setting has a default; to change one, put it in `deployment/.env`. For development run only `db`; the app's own settings, `DATABASE_URL` and `SESSION_SECRET`, go in `.env` at the repo root.
- `docs/`: documentation. `PRD.md` holds the product requirements, `ERD.md` the database design (27 tables built, the rest planned), and `TODO.md` everything agreed but not built yet.
- `design_guidelines.json`: short local copy of the design rules (see Rules)

## Commands

Run from the repo root. Node is only available inside the conda environment `n-metadata-management`. Use npm, not yarn.

```bash
conda run -n n-metadata-management npm install
conda run --no-capture-output -n n-metadata-management npm run dev   # http://localhost:3000
conda run -n n-metadata-management npm run build
conda run -n n-metadata-management npm run lint
docker compose -f deployment/compose.yaml up -d db   # PostgreSQL
conda run -n n-metadata-management npm run db:seed -- --demo   # create the tables, load the base data and the sample company (more in db/README.md)
```

There are no automated tests yet. Check changes with lint, a build, and by opening the affected pages.

## Modules

Mata is a modular monolith: one app, split into five modules that stay out of each other's way.

| Module | Owns |
|---|---|
| `business-metadata` | What data means: datasets, data elements, search, Configure Metadata (add new metadata, or edit what is approved), the Admin Panel's Manual Entry form and its Edit Metadata section (edit a record without approval), which the page passes to the Admin module, and Bulk Upload (`/admin/bulk-upload`), which reads and writes Excel files with `exceljs`. Its page is called Metadata Repository, at `/repository` |
| `catalog` | Where data lives (technical metadata): Data Catalog, table details, Catalog Management |
| `marketplace` | Data Marketplace |
| `approvals` | Approval Management |
| `admin` | The Admin Panel, at `/admin`, and what it sets: divisions with their data steward and data owner, people and their roles, and the lists forms offer (data domains, data types, dataset types, confidentiality levels). Other modules read these from it |

Each module folder contains:

- `index.js`: its public functions, all async and server-only. This is the only file that touches the module's data, so moving a module from mock data to the database should not change any view.
  - Admin, Business Metadata and Approvals read and write PostgreSQL through `src/lib/db.js` (`query`, `transaction`, `lockFor`). A module writes only its own tables (docs/ERD.md). It may read another module's tables, to show names and to know what a record is, but changes them only by calling that module.
  - When one save spans two modules, the caller opens `transaction()` and passes its `db` to the other module's function, which joins it. Add Metadata works this way: Business Metadata opens it and Approvals writes the tickets. Replacing a steward or owner, or taking someone off the council, works the same way: Admin opens it, and calls the Approvals function the server action passes in. Approvals publishes approved tickets through a `publish` function the server action passes in, so it never imports Business Metadata.
  - The Catalog and the Marketplace still read a `mockData.js`, used only by their `index.js`.
  - People are passed around by user id, as text such as `"14"`: `getCurrentUser()` from `src/app/currentUser.js` returns the signed-in person's. Compare people by id, never by name: names can change (AD-7). Module functions give out names for pages to show.
- `views/`: its pages. Views get all their data through props from `page.js`; they never import it.

Modules use each other only through `@/modules/<name>`. ESLint enforces these boundaries; fix the import rather than disabling the rule.

## Next.js

- Views that use hooks or event handlers start with `'use client'`.
- Navigate with `next/link` and `useRouter` from `next/navigation`.
- `useSearchParams` must sit inside `<Suspense>`, as in `src/app/repository/page.js`.
- Docs for the installed version are in `node_modules/next/dist/docs/`.

## Rules

**Use the Mata design system for all development in this folder**: pages, components, charts, mockups and prototypes. It is the Claude artifact [Mata](https://claude.ai/artifact/P81pM9qCM4X8rCxaWzUY31) (slug `b323c28e-fce4-4930-9385-59ae065c0678`).

- Before UI work, read its `project/README.md` (the rules) and `project/tokens.json` (the exact values) with the Claude artifacts `read_file` tool.
- If they disagree with `design_guidelines.json` or the list below, the design system wins. If the artifact can't be reached, use those two and say so.
- Don't invent colors, fonts, spacing or shadows. If the design system lacks something, ask first.

The essentials:

- **Background:** pure white `#FFFFFF`; off-white `#FAFAFA` only for detail and submission pages, the navigation sheet and the lineage canvas. No gradients.
- **Text:** soft black `#1A1A1A`.
- **Lime `#A7D129`:** only for active states, primary buttons, link underlines, focus rings, lime tag borders, and card hover borders. Never as text on white; lime icons and tag text use `#5A7416`.
- **Borders:** light gray, `border-gray-100` or `#E5E5E5`.
- **Fonts:** Manrope, with JetBrains Mono for code.
- **Spacing:** generous padding and whitespace, nothing cramped.
- **Inputs:** at least 48px tall (`h-12`).
- **Focus:** clearly visible, `ring-2 ring-[#A7D129]`.
- **Cards:** subtle transition, `hover:border-[#A7D129]`.
- **Icons:** `lucide-react` only.
- **Test IDs:** every interactive element has a `data-testid`.
- **Mock data:** realistic business terms, such as Customer Credit Score or Daily Transaction Log. Mata is for any enterprise, not only banks: the sample company happens to be a bank, but no product text, help page or default setting may assume one. Datasets and data elements have business names in words, without underscores; only technical names such as tables, columns and aliases use them.

## Product docs

- `docs/PRD.md` is the source of truth for what Mata does: roles, business rules and the roadmap. The approval workflow is its section 7, with rules numbered AP-1, AP-2 and so on; quote those numbers in code comments and commits.
- `docs/ERD.md` shows how the data is stored. When a flow changes, update both.
- The Admin Panel's rules are in the PRD's section 6.8, numbered AD-1, AD-2 and so on.
- The Help pages (`src/app/help/content/`, one file per topic) explain Mata to its users. When a rule, field or page they describe changes, update the topic too.
- `docs/TODO.md` lists everything agreed but not built yet, by phase. Its **Later** topics aren't built until the user picks them up. When something is built, take it off `TODO.md` and mark the PRD section Built.
