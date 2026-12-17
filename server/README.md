# Kinetic Lab — Microservices Backend Architecture

This directory contains the independently deployable Node.js + TypeScript + Sequelize microservices for the **Kinetic Lab** e-commerce platform.

Each service folder is a self-contained project with its own `package.json`, `tsconfig.json`, `Dockerfile`, `.env.example`, 3-layer architecture (`controllers/`, `services/`, `repositories/`), Sequelize models, Zod validation schemas, structured JSON logger, `/healthz` & `/readyz` probes, and automated unit tests.

## Services Overview

| Service | Folder | Default Port | Responsibility |
| :--- | :--- | :--- | :--- |
| **API Gateway** | `api-gateway/` | `4000` | Single entry point, CORS, security headers, correlation ID injection, reverse proxy routing |
| **Auth Service** | `auth-service/` | `4001` | Registration, login, JWT access & refresh token rotation, RBAC (`ATHLETE`, `ELITE_MEMBER`, `ADMIN`) |
| **Catalog Service** | `catalog-service/` | `4002` | Products, variants, faceted filtering, clinical batch COA metadata, stock reservation |
| **Cart Service** | `cart-service/` | `4003` | Shopping cart persistence, free-shipping/gift threshold calculation, promo code validation |
| **Order Service** | `order-service/` | `4004` | Checkout orders, consignment tracking milestones, automated bio-refill subscriptions |
| **Payment Service** | `payment-service/` | `4005` | Idempotent payment intents, installment/card/wire orchestration, HMAC-SHA256 webhooks |

## Architectural Standards

- **Database-per-Service**: Each microservice connects to its own isolated PostgreSQL database via Sequelize (`sequelize`) with connection pooling and explicit indexes.
- **3-Layer Architecture**:
  - **Transport / Controller Layer** (`src/controllers/`, `src/routes/`, `src/validators/`): Request parsing, Zod runtime validation, RBAC enforcement, HTTP status formatting.
  - **Service / Domain Layer** (`src/services/`): Pure business logic, calculations, and domain rules.
  - **Repository / Data Access Layer** (`src/repositories/`, `src/models/`): Parameterized Sequelize queries and transaction management.
- **Observability**: Single-line structured JSON logs with ISO 8601 timestamps and `x-correlation-id` propagation, plus `/healthz` (liveness) and `/readyz` (readiness).

## Running Locally

### Option 1: Docker Compose (All Services + Isolated Databases)

```bash
docker compose up --build
```

### Option 2: Run an Individual Service

```bash
cd auth-service
cp .env.example .env
npm install
npm run dev
```

### Running Tests

Each service includes isolated unit tests using Node's native test runner + `tsx`:

```bash
cd auth-service
npm test
```
