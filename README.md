# Swastik Infotech — Business Management System

This repository contains the public customer website, internal CRM/PWA, Express API and MySQL schema for Swastik Infotech.

## Architecture
See [ARCHITECTURE.md](./ARCHITECTURE.md) for the target system design, module boundaries, security rules and delivery gates.

## Stack
- Public website: static HTML/CSS/JavaScript in `customer-site/` (GitHub Pages).
- Internal workspace: React 19 + Vite 6, custom CSS, Lucide icons and Recharts.
- API: Node.js + Express 4 in `server/`.
- Database: MySQL 8 / compatible MariaDB; SQL migrations in `database/migrations/`.
- Auth: bcrypt password hashing, JWT sessions, Admin / Partner / Technician roles.
- Chatbot: FAQ-first hybrid assistant; optional OpenAI calls are server-side only.

## Local development
1. Install Node.js LTS.
2. From repository root: `npm ci`, then `npm run dev`.
3. In a second terminal: `cd server && npm ci`.
4. Copy `server/.env.example` to `server/.env`, configure a local MySQL database and a random JWT secret of at least 32 characters.
5. Start API with `npm run dev` from `server/`.
6. Create the first administrator with `npm run create-admin -- "Admin Name" admin@example.com "Use-A-Unique-Password12!"`.
7. The API health check is `GET /api/health`.

## Database setup and migration order
For a fresh database:
1. Import `database/schema.sql`.
2. Run `database/migrations/000_customers.sql` (safe if the table already exists).
3. Run `database/migrations/001_phase1_core_modules.sql`.
4. Run `database/migrations/002_chatbot_enquiries.sql`.
5. Run `database/migrations/003_project_installation_inventory.sql`.

The customers table is a prerequisite for projects. Do not run migration 001 before 000. Migration 003 is a one-time migration; do not re-run its ALTER TABLE statements after they have succeeded. Back up the database before applying migrations to an existing installation.

## Customer website
The static website is in `customer-site/` and is deployed by `.github/workflows/deploy-customer-site.yml`. GitHub Pages does not host the Express API or MySQL database.

## Production configuration
Deploy the Express API to an HTTPS-capable Node hosting provider and MySQL to a managed database or private network. Set the API environment variables from `server/.env.example`, including:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` (random, 32+ characters)
- `CLIENT_ORIGIN` (exact trusted origins, comma-separated)
- `OPENAI_API_KEY` (optional secret; never commit it)
- `OPENAI_MODEL=gpt-4o-mini`

Set `customer-site/chat-config.js` to the public HTTPS API origin and the verified WhatsApp number in international digits-only format. Do not guess the business phone number. The chatbot UI can load without the API, but live AI replies and CRM enquiry persistence require the deployed API and migrated database. A successful GitHub Pages deployment alone does not prove the backend is live.

## Security checklist before real customer data
- Use HTTPS and restrict CORS to exact origins.
- Keep secrets only in hosting environment variables.
- Use a least-privilege database user; do not expose MySQL publicly.
- Configure automated database backups and test restore.
- Apply migrations in order and run end-to-end role/stock tests.
- Review privacy notice, retention and customer consent for callback enquiries.
