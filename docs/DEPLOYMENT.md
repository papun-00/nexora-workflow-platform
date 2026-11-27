# NEXORA — Deployment and Operations Guide

This guide details architecture hosting models, containerized orchestration, production environment variables, database migrations, backup strategies, and deployment checklists for the **NEXORA Smart Workflow & Productivity Management Platform**.

> [!IMPORTANT]
> **DEPLOYMENT APPROVAL NOTICE**: This platform source code and database remain in a **PRIVATE & PROPRIETARY** state. Public deployment to open internet domains is restricted until explicit stakeholder approval is provided.

---

## 1. Prerequisites & Runtime Stack

- **Node.js**: `v20.x` or `v22.x` LTS
- **Package Manager**: `pnpm` (>= 10.33.0)
- **Container Engine**: Docker & Docker Compose v2+
- **Database Engine**: PostgreSQL 15+ or 16+
- **Caching & Queue Worker**: Redis 7+

---

## 2. Recommended Production Hosting Topology

NEXORA’s decoupled monorepo architecture enables flexible, scalable deployment across leading cloud infrastructure providers:

| Layer | Recommended Cloud Services | Architecture Notes |
| :--- | :--- | :--- |
| **Frontend Application** | **Vercel** / AWS Amplify / Cloudflare Pages | Server-Side Rendered (SSR) Next.js 15 App Router with Edge Caching and Image Optimization. |
| **Backend API Gateway** | **Railway** / **Render** / AWS ECS (Fargate) | Long-running containerized Node.js runtime supporting HTTP REST endpoints and persistent **Socket.IO** WebSocket connections. |
| **Relational Database** | **AWS RDS PostgreSQL** / Neon / Supabase | Managed PostgreSQL 16 with automated backups, connection pooling, and SSL encryption. |
| **In-Memory Cache & Queue** | **Upstash Redis** / Redis Cloud / AWS ElastiCache | Low-latency Redis 7 instance powering BullMQ background automation task execution. |
| **Object File Storage** | **AWS S3** / Cloudflare R2 / Google Cloud Storage | S3-compatible bucket with signed URLs for workspace documents, avatar assets, and attachments. |

---

## 3. Production Environment Configuration

Prior to initiating any production deployment, establish the following cryptographic and networking environment variables:

```ini
# Core Environment
NODE_ENV="production"
PORT=4000
APP_NAME="NEXORA"
APP_URL="https://app.nexora.io"
API_URL="https://api.nexora.io/api/v1"
CORS_ORIGIN="https://app.nexora.io"

# Database Configuration (PostgreSQL with SSL)
DATABASE_URL="postgresql://[USER]:[PASSWORD]@[HOST]:5432/[DATABASE]?schema=public&sslmode=require"

# Redis Cache & Queues (with TLS)
REDIS_HOST="[REDIS_HOST]"
REDIS_PORT=6379
REDIS_PASSWORD="[REDIS_SECURE_PASSWORD]"
REDIS_TLS="true"

# Cryptographic Token Keys (Generate via openssl rand -base64 48)
JWT_ACCESS_SECRET="[CRYPTOGRAPHIC_HIGH_ENTROPY_ACCESS_SECRET_MIN_32_CHARS]"
JWT_REFRESH_SECRET="[CRYPTOGRAPHIC_HIGH_ENTROPY_REFRESH_SECRET_MIN_32_CHARS]"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Argon2 Password Hashing
ARGON2_MEMORY_COST=65536
ARGON2_TIME_COST=3
ARGON2_PARALLELISM=4

# Rate Limiting & DoS Protection
THROTTLE_TTL=60
THROTTLE_LIMIT=120

# Storage Driver
STORAGE_DRIVER="s3" # or "local" in standalone VM environments
STORAGE_BUCKET="nexora-production-documents"
STORAGE_REGION="us-east-1"
```

---

## 4. Database Migration & Deployment Lifecycle

### Zero-Downtime Migration Execution
Never run `prisma db push` or `prisma migrate dev` against production databases. Always use `prisma migrate deploy`, which applies all unapplied SQL migrations sequentially inside atomic transactions:

```bash
# Apply pending migrations
cd apps/api
npx prisma migrate deploy

# Verify migration status
npx prisma migrate status
```

### Seeding Production Demonstration Data (Optional)
If provisioning a dedicated staging or evaluation environment:
```bash
pnpm prisma:seed
```

---

## 5. Containerized Orchestration (Docker Compose)

NEXORA provides a multi-stage production container setup via `docker-compose.yml`:

```bash
# Build optimized production images and start in background
docker compose up --build -d

# Check service health and running containers
docker compose ps

# Tail backend service logs
docker compose logs -f api
docker compose logs -f web

# Safely teardown stack
docker compose down
```

---

## 6. Backup & Disaster Recovery Strategy

1. **Automated Database Snapshots**:
   - Enable Daily Automated Snapshots on AWS RDS or managed database provider with a minimum 30-day retention window.
   - Point-In-Time-Recovery (PITR) enabled with 5-minute transaction log archiving.

2. **Manual Cold Backup via pg_dump**:
   ```bash
   pg_dump -h [HOST] -U [USER] -d nexora_db -F c -b -v -f "nexora_backup_$(date +%Y%m%d_%H%M%S).dump"
   ```

3. **Backup Restoration Verification**:
   ```bash
   pg_restore -h [TARGET_HOST] -U [USER] -d nexora_db_restore -v "nexora_backup_YYYYMMDD_HHMMSS.dump"
   ```

---

## 7. Pre-Deployment & Post-Deployment Checklist

### Pre-Deployment Verification
- [x] All 51 E2E automated QA tests pass (`node apps/api/dist/test/qa-e2e-runner.js`).
- [x] Production build passes with 0 errors across `@nexora/shared`, `@nexora/api`, and `@nexora/web`.
- [x] Private repository status confirmed (`https://github.com/papun-00/nexora-workflow-platform`).
- [x] Sensitive files (`.env`, `uploads/`, credentials) excluded in `.gitignore`.
- [x] Helmet security headers and CORS whitelisting configured.
- [x] Throttler rate limiting verified on authentication routes.

### Post-Deployment Verification
- [ ] Verify `GET /api/v1/health` responds with HTTP 200.
- [ ] Verify SSL certificate termination (HTTPS A+ rating).
- [ ] Verify user registration and login token issuance.
- [ ] Verify WebSocket handshake on `/socket.io`.
- [ ] Verify file upload with MIME type enforcement.
- [ ] Verify Super Admin portal access restriction (`/admin`).
