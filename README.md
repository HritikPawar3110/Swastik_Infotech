# Swastik Infotech – UI Preview

This is the first frontend-only milestone for the Swastik Infotech business management system.

## Included
- Responsive React dashboard
- Leads page with search and status filter
- Add lead modal (browser-session state only)
- CSV export of preview leads
- Planned module navigation placeholders
- PWA manifest and install configuration
- Sample revenue chart and dashboard metrics

## Requirements
- Node.js LTS
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite, usually http://localhost:5173.

## Production build
```bash
npm run build
npm run preview
```

## Important
This milestone is a frontend preview using sample data. It does not yet have authentication, API integration, MySQL persistence, or production security. Do not enter real customer or financial information. Those will be implemented in the next milestones.


## UI milestone 2
- Improved mobile CRM lead cards with call and WhatsApp shortcuts.
- Lead capture now includes next follow-up date and enquiry notes.
- Dashboard enquiry count now reflects the current preview-session leads.
- Data is still local preview state only; no backend or database is connected yet.


## Backend milestone 1: API and database foundation
The `server/` directory contains an Express API with:
- MySQL connection pool and health endpoint
- Login using bcrypt password verification and JWT sessions
- Role middleware for Admin, Partner and Technician
- Authenticated lead listing, lead creation and status updates
- Login rate limiting, Helmet headers, CORS and request size limit

The `database/schema.sql` file creates the initial roles, users, leads, lead activities and audit logs tables.
The frontend API helper is in `src/services/api.js`.

### Important
The current React screens still use preview/session data and are not connected to the API yet. Do not enter real customer data until the database, authentication, permissions, backups and frontend login flow have been tested.

### Backend setup
1. Install MySQL 8+ or MariaDB compatible with MySQL.
2. Import `database/schema.sql`.
3. Copy `server/.env.example` to `server/.env` and set secure values.
4. From `server/`, run `npm install`.
5. Create the first admin using `npm run create-admin -- "Admin Name" admin@example.com "Use-A-Unique-Password12!"`.
6. Start with `npm run dev`.
7. Test `http://localhost:5000/api/health`.


## Frontend milestone: Login + live Leads API
- React login page connected to `POST /api/auth/login`.
- Session verification uses `GET /api/auth/me`.
- JWT token is stored in browser localStorage; sign-out clears it.
- Leads are loaded from `GET /api/leads`.
- New leads are saved using `POST /api/leads`.
- Lead status changes are saved using `PATCH /api/leads/:id/status`.
- CSV export now exports database-loaded lead records.
- Dashboard enquiry count uses the database; finance/project cards are marked as not connected.

Keep the API and Vite development server running in separate Termux sessions. On the same Android device, `http://localhost:5000` is used for the API. Do not expose the development API to the public internet.


## Project installation workflow (feature branch)
- Project creation supports active technician assignment.
- Each new project receives an installation checklist.
- Project details API returns assigned technicians, checklist and materials issued.
- Checklist completion is recorded with the acting user and timestamp.
- Material issue is transactional: stock is locked, validated, decremented and logged with the project material record and Stock Out movement. Insufficient stock is rejected.
- Run database migrations in order: `001_phase1_core_modules.sql`, then `002_project_installation_workflow.sql`. The base schema now creates the customers table before migration 001.
- Project photos and customer e-signature are not included in this milestone.
