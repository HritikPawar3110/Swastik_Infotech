# Swastik Infotech – Business Operations Platform

A business operations platform for a CCTV installation and service company.

## Technology
- Frontend: React 19, Vite, JavaScript/JSX (no TypeScript)
- Backend: Java 21, Spring Boot 3 microservices
- Gateway: Spring Cloud Gateway with JWT verification
- Data: MySQL 8.4, one database/schema per service, Flyway migrations
- Delivery: Docker Compose and GitHub Actions CI

## Services and API routes

| Service | Route prefix | Database |
|---|---|---|
| API Gateway | `/` | — |
| Authentication | `/api/auth` | `swastik_auth` |
| Customers | `/api/customers` | `swastik_customers` |
| CRM / Leads | `/api/leads` | `swastik_crm` |
| Projects | `/api/projects` | `swastik_projects` |
| Technicians | `/api/technicians` | `swastik_technicians` |
| Inventory | `/api/products`, `/api/stock-movements` | `swastik_inventory` |
| Billing | `/api/invoices` | `swastik_billing` |
| Expenses | `/api/expenses` | `swastik_expenses` |
| Service / AMC | `/api/tickets`, `/api/amc` | `swastik_service` |
| Notifications | `/api/notifications` | `swastik_notifications` |

### Key workflows currently implemented
- JWT login and first-admin registration protected by a one-time bootstrap token.
- Customer create, list, update and soft archive.
- Lead create/update/archive and follow-up history (call, WhatsApp, email, visit).
- Project records, technician assignment records and installation checklist.
- Product records, stock-in / stock-out / adjustment ledger with a transaction lock and insufficient-stock protection.
- Invoice records and payment collection with payment method validation and overpayment protection.
- Technician attendance records.
- Service tickets and AMC contract records, including an expiring-contract query.
- Dashboard summary counts and module workspaces in the React UI.

The generic record screens share common fields (name, status, description, amount, quantity, due date and optional customer/project IDs). Module-specific data is exposed through the relevant operations endpoints.

## Local development

Prerequisites: Java 21, Maven 3.9+, Node.js 20+, Docker Engine and Docker Compose.

1. Copy `.env.example` to `.env`.
2. Replace all example values with unique strong secrets. Use a JWT secret of at least 32 bytes and a separate one-time bootstrap token. Never commit `.env`.
3. Start the database: `docker compose up -d mysql`.
4. Start each Spring Boot service from its folder with `mvn spring-boot:run`. The gateway listens on 8080; services use 8101–8110.
5. Start the frontend: `cd frontend && npm install && npm run dev`. Open `http://localhost:5173`. Vite proxies `/api` to the local gateway.
6. On the sign-in screen choose **First time? Set up administrator**, then enter the bootstrap token from your private `.env`. Only the first account can register. After registration, sign in normally.

### Run the complete Docker stack

After setting `.env`, run:

```bash
docker compose up --build -d
docker compose ps
```

Open `http://localhost`. The frontend's Nginx reverse-proxies `/api` to the gateway. Only the frontend and gateway ports are published; microservices remain on the private Docker network.

Useful commands:

```bash
docker compose logs -f --tail=200
docker compose down
```

Do not run `docker compose down -v` unless you intentionally want to delete the database volume.

## CI checks

GitHub Actions runs:
- Frontend: `npm install` and `npm run build`.
- Backend: Maven tests for the gateway and each microservice on Java 21.
- Database Migration CI: boots MySQL 8.4, applies every Flyway SQL migration to its service database, and validates the Docker Compose configuration.

CI success proves the configured build/test commands passed. It does not deploy the application or prove live third-party integrations.

## Extended operations added
- Staff account administration API: ADMIN-only create/list/disable/activate; roles include ADMIN, MANAGER, TECHNICIAN, ACCOUNTANT and STAFF.
- Quotation API and workspace with line items, GST rate calculations, draft/send states and conversion to invoice.
- Operational financial summary for billed/collected revenue, recorded expenses, cashflow after recorded expenses and inventory cost value. This is not audited profit or statutory GST reporting.
- Daily 09:15 Asia/Kolkata AMC expiry reminder record creation for active contracts expiring within 30 days. External message delivery is not connected.
- Full-stack Docker Compose smoke-test workflow checks gateway auth-info route and frontend HTTP response.

## Production checklist

Before exposing this to real customers:
- Set production-only `MYSQL_ROOT_PASSWORD`, `JWT_SECRET`, `BOOTSTRAP_TOKEN` and `FRONTEND_ORIGIN` in the host's secret manager/environment. Never put secrets in Git.
- Use HTTPS behind a reverse proxy/load balancer; configure domain and TLS renewal.
- Replace the MySQL root account used by the sample Compose file with least-privilege per-service database users.
- Configure encrypted off-host backups and test restore.
- Add production monitoring, log retention, alerting and resource limits.
- Add stricter role/permission policies and audit logging before allowing technician/manager access.
- Configure a real email/WhatsApp/SMS provider and credentials before expecting external messages. The notification module currently stores notification records; it is not yet connected to a provider.
- Complete end-to-end tests with test data, review GST invoice requirements with an accountant, and perform user acceptance testing.
- Set up a production deployment target and CI/CD secrets. GitHub CI currently builds/tests; it does not deploy.

## Important implementation boundaries

This repository contains the application foundation and working module/API slices, not a fully production-certified ERP. Some advanced business policies still need business validation (GST invoice numbering/tax rules, AMC reminder schedules, technician payroll, multi-warehouse stock, cancellation/refund rules, and role-specific permissions). External messaging, production hosting, DNS, TLS and live deployment require provider/account setup.
