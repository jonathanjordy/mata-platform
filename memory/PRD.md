# GAMMA - Enterprise Metadata Management & Data Marketplace

## Original Problem Statement
Build a web application called "GAMMA," an enterprise metadata management and data marketplace tool. Bold, clean, minimalist design with White #FFFFFF background, Soft Black #1A1A1A text, Lime Green #A7D129 accent.

## Core Requirements
1. **Homepage:** Central search bar with typewriter animation of financial terms
2. **Navigation:** Hamburger menu -> Metadata Repository, Data Marketplace, Approval Management, Admin Panel
3. **Search Results Page:** Card-based search results
4. **Metadata Repository:** Pill toggles for Datasets/Data Elements, searchable/filterable/sortable table
5. **Detail Pages:** Dataset Detail (two-column + governance sidebar), Data Element Detail (comprehensive view)
6. **Add Metadata:** Multi-step wizard (3 stages), modal for adding data elements
7. **Approval Management:** Tabs for Outgoing/Incoming, card-list with status indicators, inline labels per row
8. **Admin Panel:** Placeholder with ChatGPT-like layout
9. **General UI:** Dynamic breadcrumbs, hover-over popups, consistent styling

## Architecture
- Frontend-only React SPA with mock data
- React + React Router + Tailwind CSS + shadcn/ui
- All data mocked in `/app/frontend/src/data/mockData.js`
- No backend or database connected

## What's Been Implemented
- Homepage with typewriter search bar
- Metadata Repository with Datasets/Data Elements toggle, search, filter, items-per-page
- Dataset Detail and Data Element Detail pages with governance sidebars
- Dynamic Breadcrumbs component
- Definition hover popups (DefinitionCell)
- Multi-step Add Metadata wizard with element picker modal
- Approval Management with inline row labels (Dec 2025)
  - Outgoing Submission tab: full approval workflow cards with checker/owner/specialist/head status
  - Incoming Approval tab: informational cards with color-coded status (Waiting/Approved/Rejected), Data Steward, Division, Submission Type (Dec 2025)
- Search Results page
- Admin Panel placeholder
- Black header, Lime Green accent design system

## Backlog
- **P1:** Wire Edit/Archive buttons on Dataset Detail, View button on Approval Management, full pagination for Repository
- **Future:** Backend integration (FastAPI + MongoDB), Authentication, Data Marketplace page build-out
- **Refactoring:** Split mockData.js, consider state management library
