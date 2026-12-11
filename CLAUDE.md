# GAMMA

Enterprise metadata management and data marketplace. The app is a client-side React SPA running entirely on mock data; the backend is not connected to it.

## Structure

- `frontend/`: React 18, React Router 6, Tailwind, shadcn/ui. Create React App, run through Craco. Plain JavaScript, not TypeScript.
  - `src/App.js`: all routes
  - `src/pages/`: one file per page
  - `src/components/ui/`: shadcn/ui components
  - `src/data/mockData.js`: all data shown in the app
  - `@/` is an alias for `src/`
- `backend/`: FastAPI + MongoDB starter. The frontend does not call it.
- `memory/PRD.md`: product requirements
- `design_guidelines.json`: design system

## Commands

Run from the repo root. Node is only available inside the conda environment `n-metadata-management`. Use npm, not yarn.

```bash
conda run -n n-metadata-management --cwd frontend npm install
conda run -n n-metadata-management --cwd frontend npm start        # http://localhost:3000
conda run -n n-metadata-management --cwd frontend npm run build
```

There are no automated tests yet. Check changes with a build and by opening the affected pages.

Backend, only if working on it (needs `MONGO_URL` and `DB_NAME` in `backend/.env`):

```bash
cd backend && pip install -r requirements.txt && uvicorn server:app --reload   # http://localhost:8000/api
```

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
