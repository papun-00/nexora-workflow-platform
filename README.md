<div align="center">
  <img src="apps/web/public/logo.png" alt="NEXORA Logo" width="128" height="128" />
  <h1>NEXORA</h1>
  <p><strong>Smart Workflow & Productivity Management Platform</strong></p>
  <p><em>One Platform. Every Workflow. Complete Control.</em></p>
  <p>
    <img src="https://img.shields.io/badge/Security-Argon2id%20%7C%20JWT%20Rotation-indigo.svg" alt="Security" />
    <img src="https://img.shields.io/badge/Architecture-Next.js%2015%20%2B%20NestJS%2011-blue.svg" alt="Architecture" />
    <img src="https://img.shields.io/badge/Database-PostgreSQL%2016%20%2B%20Prisma%20ORM-emerald.svg" alt="Database" />
    <img src="https://img.shields.io/badge/Tests-51%2F51%20E2E%20Passed%20(100%25)-success.svg" alt="Tests" />
    <img src="https://img.shields.io/badge/Repo%20Visibility-Public-brightgreen.svg" alt="Visibility" />
  </p>
</div>

---

## 1. Project Introduction

**NEXORA** is a full-stack, enterprise-grade software-as-a-service (SaaS) workflow and productivity platform engineered to centralize task orchestration, multi-tenant collaboration, automated execution pipelines, and high-precision telemetry into an intuitive, high-performance workspace.

---

## 2. Project Overview

Modern organizations operate across fragmented tools—switching continuously between standalone task trackers, external communication hubs, isolated documentation silos, and disjointed reporting dashboards. NEXORA consolidates these fragmented processes into a single cohesive ecosystem, providing:
- Real-time collaborative Kanban boards with live Socket.IO state synchronization.
- Event-driven **Trigger → Condition → Action** automation rules powered by BullMQ.
- Multi-tenant workspace boundaries enforcing strict role-based data isolation.
- Enterprise defense-in-depth security featuring Argon2id password hashing, sliding JWT rotation with replay detection, and immutable audit trails.

---

## 3. Problem Statement

Teams struggle with three pervasive operational bottlenecks:
1. **Context Fragmentation**: Disconnected tools cause context switching, lost assets, and missed deadlines.
2. **Security & Authorization Vulnerabilities**: Naive multi-tenant applications often suffer from Insecure Direct Object Reference (IDOR) vulnerabilities and weak token handling.
3. **Operational Blind Spots**: Engineering leads and product managers lack real-time visibility into workflow velocity, blocker distribution, and member allocation.

---

## 4. Project Objectives

- **Unify Workflow Execution**: Deliver a cohesive monorepo application bridging frontend agility (Next.js 15) and backend reliability (NestJS 11).
- **Enforce Cryptographic Security**: Implement OWASP-standard defenses, Argon2id hashing, token rotation, and strict multi-tenant database scoping.
- **Provide Actionable Telemetry**: Calculate dynamic team performance curves directly from PostgreSQL transactions with instant CSV export capabilities.
- **Maintain High Architectural Quality**: Guarantee 100% type safety across the monorepo using shared TypeScript interfaces and comprehensive automated testing.

---

## 5. Key Features

- **Live Kanban Board**: Five-stage task pipeline (`BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`) with drag-and-drop state manipulation and live event dispatching.
- **Interactive Task Modal**: Rich description editing, priority badges, member assignment, subtask checklists, and discussion comment threads.
- **Workflow Automation Engine**: Autonomous background rule execution based on task creation, completion, status transition, assignment, or deadline approach.
- **Roadmap & Sprint Calendar**: Visual deadline tracking and project milestone forecasting.
- **Document & File Vault**: Secure attachment upload with MIME-type filtering, executable file blocking, and controlled download streams.
- **Global Command Palette (`⌘K` / `Ctrl+K`)**: Rapid keyboard navigation, live task/project search, theme toggling, and fast sign-out.
- **Super Admin Governance**: Dedicated administrative portal for platform-wide user status management, workspace oversight, and immutable audit inspection.
- **Doppelrand Design System**: Polished agency-grade UI featuring nested borders, responsive viewports, and light/dark theme persistence.

---

## 6. Application Modules

| Module | Route / Scope | Core Responsibilities |
| :--- | :--- | :--- |
| **Auth & Identity** | `/login`, `/register`, `/profile` | Argon2id hashing, JWT rotation, session revocation, account deactivation. |
| **Workspaces** | `/dashboard`, `/settings` | Multi-tenant tenant boundaries, workspace roles, invitation workflows. |
| **Projects** | `/projects`, `/projects/[id]` | Milestones, target dates, progress telemetry, budget/status tracking. |
| **Kanban Tasks** | `/kanban` | Task CRUD, status updates, priority filtering, subtasks, task comments. |
| **Roadmap Calendar** | `/calendar` | Deadline distribution, sprint roadmaps, deliverable forecasting. |
| **Automations** | `/automation` | Trigger-Condition-Action rule definition and background execution. |
| **Documents** | `/documents` | Folder tree, secure uploads, extension validation, file streaming. |
| **Analytics** | `/analytics` | Velocity metrics, completion ratios, member distribution, CSV export. |
| **Administration** | `/admin` | System overview, user status toggles, platform workspace inspection, audit logs. |

---

## 7. Technology Stack

### Frontend Application (`apps/web`)
- **Framework**: Next.js 15.1.7 (React 19, App Router)
- **Styling**: Tailwind CSS 3.4, PostCSS, Autoprefixer, `tailwindcss-animate`
- **Component Primitives**: Lucide Icons, Class Variance Authority, Tailwind Merge
- **State & Data Fetching**: TanStack React Query 5.66, React Hook Form, Zod
- **Data Visualization**: Recharts 2.15
- **Animations**: Framer Motion 12.4
- **Real-Time Client**: Socket.IO Client 4.8

### Backend API (`apps/api`)
- **Framework**: NestJS 11.0.9 (Node.js, Express Platform)
- **Database Access**: Prisma ORM 6.4.1 (PostgreSQL 16)
- **Authentication**: Passport.js, Passport JWT, Argon2
- **Validation**: Class-Validator, Class-Transformer
- **Security & Network**: Helmet 8.3, NestJS Throttler 6.4, CORS
- **Queues & Cache**: BullMQ 5.41, ioredis 5.6
- **File Handling**: Multer (MIME-type whitelist enforced)
- **API Documentation**: Swagger / OpenAPI 3.0

### Shared Workspace Package (`packages/shared`)
- Shared TypeScript interfaces, DTO definitions, enums, and utility constants.

---

## 8. System Architecture

```
[ Client Browser: Next.js 15 (React 19) ]
                |
                | HTTPS / REST / Socket.IO
                v
[ Reverse Proxy / API Gateway: NestJS 11 ]
   |-- Global Exception Filter & Logging
   |-- Helmet Security Headers & CORS Guard
   |-- NestJS Throttler (Brute-force & Rate Limiting)
   |-- JWT Passport Auth Guard & Refresh Rotation
   |-- Multi-Tenant Workspace Isolation Guard
   |
   +---> [ Service Layer: Projects, Tasks, Automations, Users ]
           |                           |
           v                           v
   [ PostgreSQL 16 ]            [ Redis 7 / BullMQ ]
   (Prisma Relational Models)   (Background Tasks & Caching)
```

---

## 9. Database Overview

NEXORA utilizes PostgreSQL managed through Prisma ORM with relational integrity and cascade rules:
- **User & Security**: `User`, `UserProfile`, `UserPreference`, `RefreshToken`, `AuditLog`
- **Workspaces & Membership**: `Workspace`, `WorkspaceMember`, `WorkspaceInvite`
- **Project Tracking**: `Project`, `ProjectMilestone`, `ProjectMember`
- **Task Pipeline**: `Task`, `Subtask`, `TaskAssignee`, `TaskTag`, `Comment`, `TaskAttachment`
- **Automations**: `AutomationRule`, `AutomationAction`, `AutomationExecutionLog`
- **Files & Notifications**: `FileDocument`, `Notification`

---

## 10. Installation Instructions

### Prerequisites
- **Node.js**: >= 20.10.0 LTS
- **pnpm**: >= 10.33.0
- **PostgreSQL**: >= 15.0 (Local service or Docker container)
- **Redis**: >= 7.0 (Local service or Docker container)

### Step 1: Clone Repository
```bash
git clone https://github.com/papun-00/nexora-workflow-platform.git
cd nexora-workflow-platform
```

### Step 2: Install Dependencies
```bash
pnpm install --frozen-lockfile
```

---

## 11. Environment Configuration

Copy the template configuration file:
```bash
cp .env.example .env
```
Ensure required environment variables are set:
```ini
NODE_ENV="development"
PORT=4000
FRONTEND_PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/nexora_db?schema=public"
REDIS_HOST="localhost"
REDIS_PORT=6379
JWT_ACCESS_SECRET="your-32-character-or-longer-access-secret"
JWT_REFRESH_SECRET="your-32-character-or-longer-refresh-secret"
```

---

## 12. Database Setup

Ensure your local PostgreSQL instance is running, then create the database:
```bash
createdb nexora_db
```
Or start PostgreSQL via Docker:
```bash
docker compose up -d postgres redis
```

---

## 13. Database Migrations

Apply database schema migrations:
```bash
pnpm prisma:generate
cd apps/api && npx prisma migrate deploy
```

---

## 14. Sample Data Seeding

Seed the database with initial demonstration accounts, workspaces, projects, milestones, tasks, and audit logs:
```bash
pnpm prisma:seed
```

### Pre-configured Demonstration Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@nexora.io` | `Admin@Nexora2026!Secure` |
| **Lead Architect (Owner)** | `alex@nexora.io` | `User@Nexora2026!Secure` |
| **Frontend Engineer (Admin)** | `sarah@nexora.io` | `User@Nexora2026!Secure` |

---

## 15. Development Commands

```bash
# Run both Backend API (port 4000) and Frontend Web (port 3000) in parallel
pnpm dev

# Run only Backend API with auto-reload
pnpm dev:api

# Run only Frontend Web
pnpm dev:web

# Run automated local stack startup script
./scripts/start-local.sh
```

- **Frontend Application**: `http://localhost:3000`
- **Backend API Base**: `http://localhost:4000/api/v1`
- **Interactive Swagger Docs**: `http://localhost:4000/api/docs`

---

## 16. Production Build Commands

```bash
# Build all workspaces (Shared packages -> NestJS API -> Next.js Web)
pnpm build

# Start Backend API in production mode
cd apps/api && pnpm start:prod

# Start Frontend Web in production mode
cd apps/web && pnpm start -p 3000
```

---

## 17. Testing Instructions

NEXORA includes unit, PostgreSQL RLS/concurrency E2E, authorization, and full-stack QA test suites:

```bash
# Run NestJS unit tests (32 tests across 7 suites)
pnpm --filter @nexora/api test

# Run NestJS E2E tests (app lifecycle + PostgreSQL RLS + token family concurrency + idempotent retries)
pnpm --filter @nexora/api test:e2e

# Run the 51-Case Comprehensive API QA Test Harness (requires running API server)
node apps/api/dist/test/qa-e2e-runner.js
```

### Verified Test Scorecard
- **API Unit Tests (`pnpm --filter @nexora/api test`)**: 7 suites, 32/32 passed
- **API E2E Security & RLS Tests (`pnpm --filter @nexora/api test:e2e`)**: 2 suites, 17/17 passed (includes `nexora_app` `NOBYPASSRLS` isolation, concurrent refresh race revocation, and automation crash-retry idempotency)
- **Comprehensive HTTP QA Harness (`qa-e2e-runner.js`)**: 51/51 passed (100%)

---

## 18. Security Architecture

1. **Password Encryption**: Argon2id (64 MB memory cost, 3 iterations, 4 parallelism threads).
2. **Token Family Rotation & HttpOnly Cookies**: Short-lived Access Tokens (`15m`), `HttpOnly; SameSite=Lax` refresh cookies (`nexora_refresh_token`), atomic CAS rotation, and full-family revocation on replay or concurrent token racing (`GET /auth/sessions`, `DELETE /auth/sessions/:familyId`).
3. **PostgreSQL Row-Level Security (RLS)**: Transaction-scoped `set_config('app.current_workspace_id', ..., true)` executed under the non-superuser `NOBYPASSRLS` `nexora_app` role across all tenant-owned tables (`FORCE ROW LEVEL SECURITY`).
4. **Idempotent BullMQ Engine**: Deterministic job IDs (`ws_<wsId>_rule_<ruleId>_exec_<execId>`), per-action SHA-256 `AutomationActionExecution` idempotency keys, retries, dead-letter state (`DEAD_LETTER`), and graceful worker shutdown.
5. **SSRF, Rate Limiting & File Security**: Outbound URL validation (`assertSafeExternalUrl`), 2 MB body size limits, Helmet security headers, NestJS Throttler, and strict MIME/extension upload filtering.

See [docs/SECURITY_AND_RLS.md](docs/SECURITY_AND_RLS.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for deep technical details.

---

## 19. Screenshots, Video & Project Showcase

<div align="center">
  <img src="apps/web/public/app-image.png" alt="NEXORA Platform Preview" width="800" />
  <p><em>NEXORA Brand Banner</em></p>
</div>

| Landing & Hero | Mission Control Dashboard |
| :---: | :---: |
| <img src="docs/showcase/nexora-landing.png" alt="NEXORA Landing" width="420" /> | <img src="docs/showcase/nexora-dashboard.png" alt="NEXORA Dashboard" width="420" /> |

| Real-Time Kanban Board | Productivity Analytics |
| :---: | :---: |
| <img src="docs/showcase/nexora-kanban.png" alt="NEXORA Kanban" width="420" /> | <img src="docs/showcase/nexora-analytics.png" alt="NEXORA Analytics" width="420" /> |

| Workflow Automation Engine | Super Admin Governance |
| :---: | :---: |
| <img src="docs/showcase/nexora-automation.png" alt="NEXORA Automation" width="420" /> | <img src="docs/showcase/nexora-admin.png" alt="NEXORA Admin" width="420" /> |

- **1080p Demo Walkthrough Video**: [docs/showcase/nexora-demo-walkthrough.mp4](docs/showcase/nexora-demo-walkthrough.mp4)
- **6-Slide Carousel PDF**: [docs/showcase/nexora-linkedin-carousel.pdf](docs/showcase/nexora-linkedin-carousel.pdf)
- **Full Project-Wise Metrics & Social Media Kit**: [docs/SHOWCASE_MEDIA_KIT.md](docs/SHOWCASE_MEDIA_KIT.md)

---

## 20. Future Enhancements (Planned)

- [ ] Native GitHub and GitLab webhook integrations for commit-to-task automatic linking.
- [ ] AI-assisted task breakdown and estimation module using local or private LLM endpoints.
- [ ] Video collaboration sidecar for embedded team standups.
- [ ] Granular custom role permissions matrix with dynamic policy editor.

---

## 21. Project Limitations

- Real-time WebSocket broadcasting requires a persistent Node.js runtime (serverless edge environments require external WebSocket gateways).
- Local file upload driver (`STORAGE_DRIVER=local`) stores files on disk; production deployments with horizontal scaling require cloud object storage (S3-compatible).
- SQLite is not supported; PostgreSQL is required due to custom Prisma enum types and relational constraints.

---

## 22. Deployment Preparation

NEXORA is containerized and deployment-ready:
- **Docker Compose**: Pre-configured `docker-compose.yml` orchestrating PostgreSQL, Redis, NestJS API, and Next.js Web.
- **Production Images**: Multi-stage `Dockerfile.api` and `Dockerfile.web` for minimal production footprint.
- **Zero-Downtime Migration**: Run `npx prisma migrate deploy` prior to launching new application container revisions.

---

## 23. Maintainer & Contact Information

- **Platform**: NEXORA Workflow & Productivity Management Platform
- **Developer**: Nihar Ranjan Mohapatra
- **GitHub**: [@papun-00](https://github.com/papun-00)
- **Security Inquiries**: `security@nexora.io`
- **Support**: `support@nexora.io`

---

## 24. Repository & Showcase Notice

This repository is published as a public full-stack software engineering showcase of the **NEXORA** platform by Nihar Ranjan Mohapatra. For production deployments, ensure all environment secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `DATABASE_URL`) are replaced with unique cryptographically generated values rather than local development seed placeholders.
