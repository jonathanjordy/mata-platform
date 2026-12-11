# GAMMA

Enterprise metadata management and data marketplace. The app is a Next.js site running entirely on mock data; the backend is not connected to it.

## Structure

- `frontend/`: Next.js 16 (App Router), React 19, Tailwind 3, shadcn/ui. Plain JavaScript, not TypeScript.
  - `src/app/`: routes. Each `page.js` is thin: it reads URL params, sets the page title, and renders a view. `layout.js` adds the header and sidebar to every page.
  - `src/views/`: one file per page, with the actual UI. Never name this folder `src/pages`; Next.js reserves it.
  - `src/components/ui/`: shadcn/ui components. Only the ones in use are kept; add more with `npx shadcn add <name>`.
  - `src/data/`: all mock data shown in the app
  - `@/` is an alias for `src/`
- `backend/`: FastAPI + MongoDB starter. The frontend does not call it.
- `memory/PRD.md`: product requirements
- `design_guidelines.json`: design system

## Commands

Run from the repo root. Node is only available inside the conda environment `n-metadata-management`. Use npm, not yarn.

```bash
conda run -n n-metadata-management --cwd frontend npm install
conda run -n n-metadata-management --cwd frontend npm run dev      # http://localhost:3000
conda run -n n-metadata-management --cwd frontend npm run build
conda run -n n-metadata-management --cwd frontend npm run lint
```

There are no automated tests yet. Check changes with lint, a build, and by opening the affected pages.

Backend, only if working on it (needs `MONGO_URL` and `DB_NAME` in `backend/.env`):

```bash
cd backend && pip install -r requirements.txt && uvicorn server:app --reload   # http://localhost:8000/api
```

## Next.js

- Views that use hooks or event handlers start with `'use client'`. A `'use client'` file can't share plain data with a `page.js`, so data both need goes in `src/data/`.
- Navigate with `next/link` and `useRouter` from `next/navigation`.
- `useSearchParams` must sit inside `<Suspense>`, as in `src/app/repository/page.js`.
- Docs for the installed version are in `frontend/node_modules/next/dist/docs/`.

## Rules

**Follow `design_guidelines.json` for every design or UI change.** The essentials:

- **Background:** pure white `#FFFFFF`, no gradients.
- **Text:** soft black `#1A1A1A`.
- **Lime `#A7D129`:** only for active states, primary buttons, focus rings, and card hover borders. Never as text on white; lime icons and tag text use `#5A7416`.
- **Borders:** light gray, `border-gray-100` or `#E5E5E5`.
- **Fonts:** Manrope, with JetBrains Mono for code.
- **Spacing:** generous padding and whitespace, nothing cramped.
- **Inputs:** at least 48px tall (`h-12`).
- **Focus:** clearly visible, `ring-2 ring-[#A7D129]`.
- **Cards:** subtle transition, `hover:border-[#A7D129]`.
- **Icons:** `lucide-react` only.
- **Test IDs:** every interactive element has a `data-testid`.
- **Mock data:** realistic banking and finance terms, such as `Customer_Credit_Score` or `Daily_Transaction_Log`.
