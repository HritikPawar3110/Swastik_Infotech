# Swastik Infotech — Target Architecture

## Product goal
One integrated, responsive business workspace for Swastik Infotech (Malegaon), plus a public customer website. The public site captures enquiries; the internal workspace converts and manages them through customer, quotation, project, installation, inventory, service and finance workflows.

## Recommended architecture (low-cost, modular monolith)
- **Public website:** existing static HTML/CSS/JavaScript in `customer-site/`, deployed on GitHub Pages.
- **Internal workspace:** existing React 19 + Vite application; custom CSS; installable PWA.
- **API:** existing Node.js + Express application under `server/`; REST endpoints under `/api`.
- **Database:** MySQL 8 / compatible MariaDB; SQL migrations are versioned in `database/migrations/`.
- **Authentication:** JWT access token, bcrypt password hashes, role-based authorization (Admin, Partner, Technician).
- **AI assistant:** FAQ-first hybrid chatbot. FAQ and scope checks are local; only eligible unanswered CCTV questions use the server-side OpenAI API. Never expose API keys in browser code.
- **Notifications:** WhatsApp click-to-chat handoff first; later, approved WhatsApp Business Platform integration for automated templates/webhooks. A normal wa.me link is not an automated messaging API.
- **Deployment:** GitHub Actions for static website; API and MySQL hosted separately on HTTPS-capable services. Secrets belong in hosting environment variables / GitHub Actions secrets, never committed files.

## Main business modules
1. **Leads & CRM:** lead capture, source, status pipeline, follow-up, activities, customer conversion.
2. **Customers:** residential/commercial profiles, contact details, address, notes and linked projects.
3. **Quotations:** line items, tax/discount, validity, PDF, sent/accepted/rejected status; acceptance creates a project.
4. **Projects & installation:** schedule, site address, status, assigned technicians, checklist, customer sign-off and completion evidence.
5. **Technicians:** active roster, skills, assignments and workload.
6. **Inventory:** product catalogue, purchase/stock-in, adjustment, reorder alerts and movement ledger.
7. **Project material usage:** consume stock against a project inside a database transaction; reject insufficient stock; create both project-material and stock-movement records atomically.
8. **Service & AMC:** service tickets, priority, technician assignment, visit history, warranty/AMC dates and reminders.
9. **Finance:** customer collections, supplier/operating expenses, project cost and gross margin. Dashboard values must be computed from persisted transactions, never demo constants.
10. **Reports & audit:** lead conversion, project status, technician workload, stock valuation/low stock, receivables and immutable audit events.
11. **Website enquiries:** chatbot callback requests appear in CRM and can be converted to a lead/customer without losing their original source.
12. **Settings:** business profile, team users, permissions, service catalogue and notification preferences.

## Core data relationships
- User -> leads, customers, checklist completion, stock movements, expenses and audit events.
- Customer -> leads (optional conversion link), quotations, projects and service tickets.
- Quotation -> quotation items -> project (on acceptance).
- Project -> assigned technicians, checklist items, consumed materials, service history and payments.
- Product -> stock movements and project material usage.
- Chatbot enquiry -> optional lead/customer conversion.

## Security and operational rules
- All write routes require authentication and explicit role checks; technicians may only access assigned work and permitted checklist updates.
- Validate and normalize every input server-side; use parameterized SQL.
- Use transactions and row locks for stock deductions; never allow negative stock.
- Restrict CORS to exact production origins; enforce HTTPS at the edge, Helmet, request limits and per-route rate limits.
- Keep secrets out of Git; rotate any key accidentally committed.
- Add database backups, restore drills, migration history and audit logs before real customer data.
- Do not expose database ports publicly; use private networking/allowlists and least-privilege DB credentials.
- Collect only necessary customer data and publish a privacy notice / retention policy.

## Delivery sequence / acceptance gates
- **Gate 0 — foundation:** resolve schema dependencies (customers before projects), consistent migration order, environment validation, API health and reproducible setup.
- **Gate 1 — core operations:** technician assignment, installation checklist, transactional material consumption and stock ledger; automated API tests.
- **Gate 2 — revenue workflow:** quotation/PDF/approval, service & AMC, customer payments and expenses.
- **Gate 3 — production readiness:** role/ownership tests, rate limits, backups, monitoring, HTTPS deployment, live smoke tests and documented rollback.
- **Gate 4 — launch:** connect website API URL and verified WhatsApp number; test real enquiry end-to-end; train Admin/Partner/Technicians.

## Current deployment boundary
GitHub Pages serves only the static customer website. It does not run Express or MySQL. A successful Pages workflow is not proof that chatbot persistence, CRM APIs, login or inventory work in production. Those are considered live only after the API and database are deployed and tested together.
