# NEXORA — Deployment and Operations Guide

This guide details local orchestration, containerized deployment, database migrations, and production readiness for the **NEXORA Smart Workflow & Productivity Management Platform**.

---

## 1. Prerequisites

- **Node.js**: `v20+` or `v22+`
- **Package Manager**: `pnpm` (10.x recommended)
- **Docker & Docker Compose**: Installed for containerized deployment
- **PostgreSQL**: `v15+` or `v16+` (if running locally without Docker)
- **Redis**: `v7+` (if running locally without Docker)

---

## 2. Local Development Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-org/nexora.git
cd nexora

# Install monorepo dependencies
export PATH="$HOME/.local/share/pnpm:$PATH"
pnpm install
```

### 2. Environment Variables Configuration
Copy the sample environment file:
```bash
cp .env.example .env
```
Ensure your `DATABASE_URL`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` are configured.

### 3. Database Initialization & Seeding
```bash
# Generate Prisma Client
pnpm prisma:generate

# Push schema or run migrations
pnpm --filter @nexora/api prisma:push

# Seed initial demonstration data (Super Admin, Projects, Kanban Tasks)
pnpm prisma:seed
```

### 4. Run Both Frontend and Backend in Parallel
```bash
# Starts NestJS API on http://localhost:4000 and Next.js Web on http://localhost:3000
pnpm dev
```

Interactive OpenAPI Swagger Documentation will be available at:
👉 **`http://localhost:4000/api/docs`**

---

## 3. Production Docker Compose Orchestration

NEXORA provides a complete, multi-container `docker-compose.yml` including:
- `postgres` (PostgreSQL 16 Alpine with automatic health checks)
- `redis` (Redis 7 Alpine for session cache & BullMQ queues)
- `api` (NestJS backend API with multi-stage build)
- `web` (Next.js 15 production server)

### Spin Up Full Stack
```bash
docker compose up --build -d
```

### Check Container Status & Health
```bash
docker compose ps
docker compose logs -f api
```

### Stop Containers
```bash
docker compose down
```

---

## 4. Default Seed Credentials

For evaluation and demonstration purposes:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@nexora.io` | `Admin@Nexora2026!Secure` |
| **Lead Architect** | `alex@nexora.io` | `User@Nexora2026!Secure` |
| **Frontend Engineer** | `sarah@nexora.io` | `User@Nexora2026!Secure` |
