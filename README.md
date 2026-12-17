# Vanguard HR — Enterprise Workforce & Payroll Platform

A full-stack **Enterprise HR & Workforce Management Platform** built with **React (TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons)** and **Node.js + Express + MongoDB (Mongoose)** with an automatic persistent JSON file fallback.

---

## Architecture

```text
├── package.json                 # Monorepo runner scripts (concurrently)
├── server/                      # Express REST API + Mongoose / Persistent JSON Store
│   ├── .env.example             # Environment configuration template
│   ├── data/employees.json      # Auto-created persistent fallback store when MongoDB is unavailable
│   └── src/
│       ├── config/db.js         # MongoDB connection with automatic JSON fallback
│       ├── constants/           # Departments, employment types, statuses, audit fields
│       ├── controllers/         # HTTP status handling & request orchestration
│       ├── data/seedEmployees.js# 8 realistic Indian enterprise employee profiles
│       ├── models/Employee.js   # Mongoose schema & JSON serializer
│       ├── repositories/        # Unified MongoDB + atomic JSON store data layer
│       ├── routes/employees.js  # RESTful /api/employees routes
│       └── utils/               # INR payroll calculator & strict schema validation
└── client/                      # React + TypeScript + Vite SPA
    └── src/
        ├── components/          # Modular layout, directory, drawer, modals & SVG analytics
        ├── services/api.ts      # Typed API client
        ├── types/employee.ts    # Domain types & constants
        └── utils/               # en-IN currency formatting, CSV export & form validation
```

---

## Key Capabilities

- **Dual-Mode Persistence (MongoDB + Persistent JSON Fallback):**
  - Connects via `process.env.MONGO_URI` (defaults to `mongodb://127.0.0.1:27017/workforce_hr_pro`).
  - If local MongoDB is unreachable at startup, automatically falls back to an atomic persistent JSON store (`server/data/employees.json`) with identical validation, uniqueness checks, and audit trail persistence across restarts.
- **Indian Rupee (`₹`) Compensation & Payroll Modeling:**
  - All figures formatted in `en-IN` (`₹12,50,000`) with `tabular-nums` alignment.
  - Real-time Annual CTC ↔ Monthly Gross toggle, Basic/HRA/Special Allowance split, EPF (`12%` of Basic), Professional Tax, and New Tax Regime TDS estimate.
  - Department payroll share calculation and quick compensation revisions with automatic `%` delta audit entries.
- **Multi-View Enterprise Workspace:**
  - **Directory:** Search across name, email, employee ID, location, or skills; filter by department, status, work mode, and employment type; sort by name, `₹` compensation, rating, or joining date; inline quick status switching; CSV export; duplicate & delete actions.
  - **Slide-Over Profile & Edit Drawer:** Full compensation breakdown, validated edit form, and chronological audit trail.
  - **Payroll & HR Analytics:** Live KPIs, Department Payroll Share (`₹`), Headcount SVG bar chart, Work Mode SVG donut chart, Employment Type mix, and Attrition/Notice watchlist.

---

## Getting Started

### 1. Prerequisites
- **Node.js** `v18+` (tested on `v24.x`)
- **MongoDB** (optional — if not running locally, the server automatically persists to `server/data/employees.json`)

### 2. Install Dependencies
From the repository root:

```bash
npm run install:all
```

*(On Windows PowerShell if script execution policy restricts `npm.ps1`, use `npm.cmd run install:all`.)*

### 3. Configure Environment (Optional)
Create `server/.env` from `server/.env.example` if you want a custom port or remote MongoDB URI:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/workforce_hr_pro
CLIENT_ORIGIN=http://localhost:5173
```

### 4. Run Both Services
Start both the Express API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 — API Server
npm --prefix server run dev

# Terminal 2 — Frontend SPA
npm --prefix client run dev
```

---

## REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, active storage mode (`mongodb` or `json-fallback`), headcount |
| `GET` | `/api/employees` | List employees with `search`, `department`, `status`, `workMode`, `employmentType`, `sortBy`, `sortOrder`, plus live payroll summary & analytics |
| `GET` | `/api/employees/:id` | Fetch single employee profile & compensation breakdown |
| `POST` | `/api/employees` | Validate and onboard new employee (`201`, `400` validation error, `409` duplicate email/code) |
| `PUT` | `/api/employees/:id` | Validate and update profile, automatically appending diffed `auditTrail` entries |
| `DELETE` | `/api/employees/:id` | Permanently remove employee record (`200` / `404`) |
