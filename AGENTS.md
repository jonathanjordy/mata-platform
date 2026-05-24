# GAMMA - Enterprise Metadata Management & Data Marketplace

This document provides context, design constraints, and environment setup guidelines for AI development agents working on the GAMMA project.

## Project Overview
GAMMA is an enterprise metadata management and data marketplace tool. It features a bold, clean, minimalist design with a White (`#FFFFFF`) background, Soft Black (`#1A1A1A`) text, and Lime Green (`#A7D129`) accent.

---

## Directory Structure
- `/frontend`: React SPA configured with TailwindCSS and Craco.
- `/backend`: FastAPI backend configured with MongoDB connectivity.
- `/memory`: Contains project specifications (e.g., [PRD.md](file:///Users/jonathanjordy/Documents/codes/github-repos/GAMMA-Metadata-Management/memory/PRD.md)).
- `/tests`: Integration/unit tests.
- `design_guidelines.json`: Contains typography, palette, styles, layout, and instructions for components and pages.
- `test_result.md`: Testing protocol tracking implementation/working state and facilitating communication between the main agent and testing agents.

---

## Build & Run Commands

### Frontend (React SPA)
- **Directory**: `frontend/`
- **Package Manager**: `npm` (inside conda environment `n-metadata-management`)
- **Installation**: `conda run -n n-metadata-management --cwd frontend npm install`
- **Start Development Server**: `conda run -n n-metadata-management --cwd frontend npm start`
- **Build Production Bundle**: `conda run -n n-metadata-management --cwd frontend npm run build`
- **Test**: `conda run -n n-metadata-management --cwd frontend npm test`

### Backend (FastAPI + MongoDB)
- **Directory**: `backend/`
- **Python Version**: Python 3.x
- **Installation**: `pip install -r backend/requirements.txt`
- **Environment Variables**: Managed via `backend/.env` (requires `MONGO_URL` and `DB_NAME`).
- **Start API Server**: `uvicorn server:app --reload` (runs on Port 8000 by default, exposing routes under `/api`)

---

## Critical Rules & Guidelines

### UI & Styling
- **Color Palette**: 
  - Background: Pure White (`#FFFFFF`) — do not use background gradients.
  - Text: Soft Black (`#1A1A1A`).
  - Accents: Lime Green (`#A7D129`) — use *only* for active states, primary buttons, and focus indicators. Do not overuse.
  - Borders: Light gray (`border-gray-100` / `#E5E5E5`).
- **Typography**: Manrope (Primary, imported via Google Fonts in index.css), Inter (Secondary), JetBrains Mono (Mono).
- **Whitespace**: Ensure generous padding and spacing; avoid cramped elements.
- **Interactions**:
  - Focus states must be highly visible: `ring-2 ring-[#A7D129]`.
  - Input heights should be at least `48px` (`h-12`).
  - Cards should have subtle transitions and highlight borders with Lime Green on hover (`hover:border-[#A7D129]`).
  - All interactive elements must have `data-testid` attributes.

### Technical Implementation
- **Design Guidelines**: You must strictly use and follow [design_guidelines.json](file:///Users/jonathanjordy/Documents/codes/github-repos/GAMMA-Metadata-Management/design_guidelines.json) for every single design or UI implementation made to this project.
- **Mock Data**: Use realistic financial/banking mock data (e.g., `Customer_Credit_Score`, `Daily_Transaction_Log`).
- **Icons**: Use `lucide-react` for all iconography.
- **Testing**: Follow the testing protocol in `test_result.md`. Update it before calling any testing agent.
