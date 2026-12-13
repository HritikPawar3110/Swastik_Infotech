# Swastik Infotech

React 19 + JavaScript/JSX frontend and independently deployable Java 21 / Spring Boot 3 microservices.

## Services
- API Gateway
- Auth, Customers, CRM, Projects, Technicians, Inventory, Billing, Expenses, Service/AMC and Notifications

Each business service owns its database schema. Cross-service relationships use IDs and APIs/events, never cross-service foreign keys.

## Local prerequisites
Java 21, Maven, Node.js 20+, Docker.

## Frontend
`cd frontend && npm install && npm run dev` (http://localhost:5173)

## Database
`docker compose up -d mysql`. Configure credentials using `.env`; never commit real secrets.

## Backend
Run `mvn spring-boot:run` inside the required service directory. Gateway runs on 8080; service ports are documented in each application.yml. Health endpoints use `/actuator/health`.

Current commit establishes the platform foundation. Business workflows, JWT authorization, inter-service events, and production deployment are staged for subsequent implementation.
