# GAMMA

Enterprise metadata management and data marketplace. One Next.js app serves both the pages and the server-side code. It currently runs entirely on mock data.

## Structure

Next.js 16 (App Router), React 19, Tailwind 3, shadcn/ui. Plain JavaScript, not TypeScript.

- `src/app/`: routes. Each `page.js` is thin: it reads URL params, gets data from a module, and renders one of that module's views. `layout.js` adds the header and sidebar to every page. The home page and the Admin Panel placeholder also live here.
- `src/modules/`: the app's four areas (see Modules)
- `src/components/`: UI shared by every module. `ui/` holds shadcn/ui components; only the ones in use are kept, add more with `npx shadcn add <name>`.
- `@/` is an alias for `src/`
- `docs/`: documentation. `PRD.md` holds the product requirements, and `ERD.md` the planned database design.
- `design_guidelines.json`: short local copy of the design rules (see Rules)

## Commands

Run from the repo root. Node is only available inside the conda environment `n-metadata-management`. Use npm, not yarn.

```bash
conda run -n n-metadata-management npm install
conda run --no-capture-output -n n-metadata-management npm run dev   # http://localhost:3000
conda run -n n-metadata-management npm run build
conda run -n n-metadata-management npm run lint
```

There are no automated tests yet. Check changes with lint, a build, and by opening the affected pages.

## Modules

GAMMA is a modular monolith: one app, split into modules that stay out of each other's way.

| Module | Owns |
|---|---|
| `business-metadata` | What data means: datasets, data elements, search, Add Metadata. Its page is called Metadata Repository, at `/repository` |
| `catalog` | Where data lives (technical metadata): Data Catalog, table details, Catalog Management |
| `marketplace` | Data Marketplace |
| `approvals` | Approval Management |

Each module folder contains:

- `index.js`: its public functions, all async and server-only. This is the only file that touches the module's data, so replacing mock data with a database should not change any view.
- `mockData.js`: its data, read only by `index.js`
- `views/`: its pages. Views get all their data through props from `page.js`; they never import it.

Modules use each other only through `@/modules/<name>`. ESLint enforces these boundaries; fix the import rather than disabling the rule.

## Next.js

- Views that use hooks or event handlers start with `'use client'`.
- Navigate with `next/link` and `useRouter` from `next/navigation`.
- `useSearchParams` must sit inside `<Suspense>`, as in `src/app/repository/page.js`.
- Docs for the installed version are in `node_modules/next/dist/docs/`.

## Rules

**Use the GAMMA design system for all development in this folder**: pages, components, charts, mockups and prototypes. It is the Claude artifact [GAMMA Metadata Management](https://claude.ai/artifact/P81pM9qCM4X8rCxaWzUY31) (slug `b323c28e-fce4-4930-9385-59ae065c0678`).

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
- **Mock data:** realistic banking and finance terms, such as `Customer_Credit_Score` or `Daily_Transaction_Log`.
