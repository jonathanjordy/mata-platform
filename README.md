# GAMMA — Enterprise Metadata Management & Data Marketplace

GAMMA is a state-of-the-art enterprise metadata management and data marketplace platform designed to provide data teams, governance officers, and analysts with end-to-end transparency, high-fidelity data quality audits, interactive lineage maps, and collaborative data marketplace features.

Built with a bold, clean, minimalist design language, GAMMA prioritizes clarity, whitespace, and smooth visual feedback, making enterprise data governance and discovery intuitive.

---

## 🔍 Core Capabilities & Purpose

In a modern enterprise, data is distributed across diverse operational databases, cloud warehouses, external APIs, and processing pipelines. Finding, trusting, and governing this data becomes a major bottleneck. GAMMA solves these challenges:

1. **Unified Data Cataloging**: Consolidates metadata from disparate databases (PostgreSQL, MSSQL, Oracle, APIs, and ETLs) into a single searchable index.
2. **Interactive Data Lineage**: Tracks dependencies visually from source APIs through ingestion systems down to warehouse tables and reports, helping engineers trace downstream impacts of schema changes.
3. **Data Quality Management**: Displays operational and compliance-focused data quality scores (Completeness, Accuracy, Validity, Consistency) alongside execution job logs.
4. **Table & Column Profiling**: Outlines statistical diagnostics of tables (null rates, duplicate records, key validation) and column data type distributions to give engineers immediate insights into dataset health.
5. **Data Democratization & Marketplace**: Enables users to search, discover, request access to, and preview transaction or customer master records in a secure, audited fashion.
6. **SLA & Approval Workflows**: Built-in maker-checker approval workflows for schema adjustments, metadata publishing, and resource access.

---

## ✨ Features

*   **Homepage with Smart Search**: Features a centered, minimalist search bar with a typewriter animation representing common financial and metadata keywords.
*   **Metadata Repository**: Tabbed repository view supporting both **Datasets** and **Data Elements** with robust column filtering, text searches, and customizable page counts.
*   **Interactive Lineage Map**:
    *   **Drag-to-Pan Canvas**: Move around freely on an infinite canvas.
    *   **Zoom Controls**: Floating widget with Zoom In, Zoom Out, and Fit to Screen functions.
    *   **Bezier Curve Flows**: Custom SVG connections with arrows representing data flows.
    *   **Embedded Attribute Dropdowns**: Toggle details of table structures inline inside the lineage nodes.
*   **Table Profiling Dashboard**:
    *   Overview metric cards displaying Row Count, Column Count, Data Size, and Scans (30 Days).
    *   Data Type Distribution visual progress indicators.
    *   Health metrics indicating duplicate rows and primary/foreign key status.
    *   Audit Log displaying recent SQL executions, run times, and query latencies.
*   **Data Quality Hub**: Displays quality dimensions summary cards alongside a background execution jobs history log.
*   **Data Sample Viewer**: Pageable list showing the top 50 records of the selected database, equipped with text filters and CSV downloads.
*   **Approval Management**: Separate tabs for outgoing submissions and incoming requests, tracking checker approvals (Steward -> Owner -> Specialist -> Head).
*   **Admin Control Panel**: ChatGPT-style workspace for role-based access controls, configurations, and user audits.

---

## 🎨 Design Philosophy & Guidelines

GAMMA adheres to a strict, premium minimalist design language:
*   **Backgrounds**: Pure White (`#FFFFFF`) — no background gradients.
*   **Text & Headers**: Soft Black (`#1A1A1A`) for elegant, clean reading.
*   **Accents**: Lime Green (`#A7D129`) — used exclusively for primary buttons, active state indicators (tab lines, selected toggles), and focus outlines (`ring-2 ring-[#A7D129]`). Lime is never used as text on white; links and active text stay Soft Black with a lime underline, and lime icons and tag text use the darker `#5A7416`.
*   **Borders**: Subtle light-gray boundaries (`#E5E5E5` / `border-gray-100`).
*   **Interactions**: Inputs have a minimum height of `48px` (`h-12`). Cards support smooth border-color transformations to Lime Green on hover.
*   **Typography**: Manrope (Primary) and JetBrains Mono (Monospace code details).

---

## 🛠️ Technology Stack

### Frontend (React SPA)
*   **Core**: React 18, React Router DOM v6
*   **Styles**: Tailwind CSS, custom configurations (`design_guidelines.json`, `craco.config.js`)
*   **Icons**: Lucide React
*   **Visual Charts**: Recharts

### Backend (FastAPI + MongoDB - Configured/Planned)
*   **Core**: FastAPI (Python 3.x)
*   **Database**: MongoDB (via `MONGO_URL` and `DB_NAME` environment variables)
*   **Server**: Uvicorn

---

## 🚀 Setup & Run Instructions

### Environment Prerequisites
GAMMA uses a dedicated Anaconda environment named `n-metadata-management` to manage Node.js versions and dependencies.

### Frontend Installation & Startup
```bash
# 1. Activate the conda environment
conda activate n-metadata-management

# 2. Navigate to the frontend directory
cd frontend

# 3. Install packages
npm install

# 4. Start the local Webpack development server
npm start
```
The application will launch on [http://localhost:3000](http://localhost:3000) with hot-reloading enabled.

### Build Production Bundle
To compile and optimize the app for production (Vercel, static hosting, etc.):
```bash
conda run -n n-metadata-management --cwd frontend npm run build
```
This builds static resources into the `frontend/build` directory.

### Backend Installation & Startup
```bash
# 1. Navigate to the backend directory
cd backend

# 2. Install requirements
pip install -r requirements.txt

# 3. Configure environment variables in backend/.env
# MONGO_URL=mongodb://localhost:27017
# DB_NAME=gamma_metadata

# 4. Run the API development server
uvicorn server:app --reload
```
The FastAPI application runs on Port 8000 by default, exposing interactive API documentation at `http://localhost:8000/docs`.