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

## Swastik AI customer chatbot
The customer website includes a small chat widget with a hybrid FAQ-first design:
- FAQ matches are answered locally without an OpenAI API call.
- Only relevant CCTV/security questions that are not answered by FAQs are sent to OpenAI.
- Out-of-scope questions are declined without an AI request.
- Chat requests are limited to 15 per IP per 15 minutes; enquiry submissions to 5 per IP per hour.
- Model output is capped at 120 tokens and repeated AI questions are cached in process memory.
- Public callback enquiries are stored in MySQL chatbot_enquiries; Admin/Partner users can review them in CRM under Website Enquiries.

### Required deployment configuration
1. Apply database/migrations/002_chatbot_enquiries.sql to the production database.
2. Deploy the Express server over HTTPS. Configure its hosting environment variables: OPENAI_API_KEY (secret), OPENAI_MODEL=gpt-4o-mini, all existing DB/JWT settings, and CLIENT_ORIGIN=https://hritikpawar3110.github.io (comma-separated if other trusted origins are needed). Never put the OpenAI key in the customer-site files or GitHub Pages.
3. In customer-site/chat-config.js, set API_BASE to the deployed backend origin (for example https://api.example.com) and set WHATSAPP_NUMBER to the business WhatsApp number in international digits-only format. Keep the WhatsApp number blank until verified.
4. Push the customer-site change to trigger the existing GitHub Pages workflow.
5. Test GET /api/health, POST /api/chatbot/chat, POST /api/chatbot/enquiries, then sign into CRM as Admin/Partner and open Website Enquiries.

The public website currently uses GitHub Pages, which cannot host the Express API. The chatbot UI will display a not-connected message until API_BASE points to a deployed HTTPS backend. WhatsApp handoff also remains inactive until the correct business number is configured. The API stores enquiries in the dedicated chatbot table; it does not silently create a standard CRM lead because that table requires a valid internal created_by user. CRM users can review the dedicated enquiry list.
