# NEXORA — Smart Workflow & Productivity Management Platform

> *"One Platform. Every Workflow. Complete Control."*

**NEXORA** is an advanced, industry-standard, full-stack productivity and workflow management SaaS platform engineered as an individual B.Tech Computer Science and Engineering final-year major project.

---

## 🌟 Key Highlights & Core Capabilities

- **Unified Project & Workflow Intelligence**: End-to-end project lifecycle tracking, milestones, team progress telemetry, and delivery deadlines.
- **Real-Time Kanban Collaboration**: Multi-column task manipulation with instantaneous drag-and-drop state sync broadcasted across connected team peers via **Socket.IO**.
- **Autonomous Workflow Automation Engine**: Event-driven **Trigger → Condition → Action** pipeline powered by **BullMQ** and **Redis** for automated task routing, priority escalations, and notifications.
- **Enterprise Defense-in-Depth Security**:
  - Memory-hard **Argon2id** password encryption.
  - Sliding **JWT Refresh Token Rotation** with reuse detection and instant session revocation.
  - Strict **Multi-Tenant Workspace Isolation** on all database queries (preventing IDOR attacks).
  - Immutable **Security Audit Trail Logging** capturing IP address, user agent, timestamp, and mutating operations.
- **Dynamic Productivity Analytics**: Live aggregation charts (Task status distribution, priority ratios, weekly velocity trends, team member workload, and CSV report export) calculated straight from **PostgreSQL** records.
- **Secure Document Repository**: MIME-type validated, version-tracked document vault with protected stream endpoints.
- **Super Admin Control Center**: Separate global administration dashboard for platform health monitoring, user account suspension/activation, and audit trail inspection.
- **Design System Excellence**: High-end SaaS interface inspired by Linear and Stripe, featuring complete Dark Mode and Light Mode with persistence.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui principles, Lucide Icons, Framer Motion, TanStack Query, Recharts, React Hook Form, Zod |
| **Backend** | Node.js, NestJS 11, TypeScript, REST API, Socket.IO, Passport JWT, BullMQ, ioredis, Class-Validator, Swagger OpenAPI |
| **Database & Cache** | PostgreSQL 16, Prisma ORM (24 Relational Models), Redis 7 |
| **Security & Auth** | Argon2id Hashing, JWT Rotation, Role-Based Access Control (RBAC), Rate Limiting (Throttler), CORS, Audit Interceptors |
| **DevOps & Infra** | Docker, Docker Compose, Multi-stage Dockerfiles, Automated Health Checks |
| **Testing** | Jest, Supertest, automated unit and service integration tests |

---

## 📂 Project Architecture & Monorepo Structure

```
nexora/
├── apps/
│   ├── api/                     # NestJS 11 Modular Monolith Backend
│   │   ├── prisma/              # 24 Models Schema & Seed Database Script
│   │   ├── src/
│   │   │   ├── admin/           # Super Admin Governance & Audit Logs
│   │   │   ├── analytics/       # Dynamic PostgreSQL Metrics & CSV Export
│   │   │   ├── auth/            # Argon2id Auth, JWT Strategy & Rotation
│   │   │   ├── automation/      # Trigger → Condition → Action Engine
│   │   │   ├── comments/        # Task Discussion & Live Comments
│   │   │   ├── common/          # Guards, Interceptors, Filters, Socket Gateway
│   │   │   ├── files/           # Secure Document Upload & Versioning
│   │   │   ├── notifications/   # Multi-channel Notification Center
│   │   │   ├── projects/        # Project Management & Milestones
│   │   │   ├── tasks/           # Tasks, Subtasks & Kanban Pipeline
│   │   │   ├── users/           # User Profiles & Timezone Preferences
│   │   │   └── workspaces/      # Multi-tenant Workspace Isolation & RBAC
│   │   └── test/                # Automated Test Suites
│   │
│   └── web/                     # Next.js 15 App Router Frontend
│       ├── src/
│       │   ├── app/             # Public & Authenticated SaaS Routes
│       │   ├── components/      # Design System Components (Sidebar, Header, etc.)
│       │   └── lib/             # API Client, Auth Context, Theme Provider
│
├── packages/
│   └── shared/                  # Shared TypeScript DTOs, Enums & Constants
│
├── infrastructure/
│   └── docker/                  # Multi-Stage Production Dockerfiles
│
├── docs/                        # Architecture, ERD, and Deployment Guides
├── docker-compose.yml           # Production Orchestration
├── .env.example                 # Environment Configuration Blueprint
└── package.json                 # Monorepo Root Manifest
```

---

## 🚀 Quick Start Guide

### 1. Installation
```bash
git clone https://github.com/your-org/nexora.git
cd nexora
pnpm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
```

### 3. Database Generation & Seed
```bash
pnpm prisma:generate
pnpm --filter @nexora/api prisma:push
pnpm prisma:seed
```

### 4. Run Development Servers
```bash
# Starts API at http://localhost:4000 and Web at http://localhost:3000
pnpm dev
```

- **Web Dashboard**: `http://localhost:3000`
- **Interactive OpenAPI Documentation**: `http://localhost:4000/api/docs`

---

## 🔑 Demonstration Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Super Admin** | `admin@nexora.io` | `Admin@Nexora2026!Secure` |
| **Lead Architect (Owner)** | `alex@nexora.io` | `User@Nexora2026!Secure` |
| **Frontend Engineer (Admin)** | `sarah@nexora.io` | `User@Nexora2026!Secure` |

---

## 🗓️ 16-Week Academic Project Development Timeline

This major project was engineered following an industry-grade 16-week lifecycle:

| Week | Phase | Key Implementation Deliverables |
| :--- | :--- | :--- |
| **Week 1** | **Architecture & Setup** | Monorepo layout, Next.js 15, NestJS 11, Prisma ORM, PostgreSQL 16, Docker configuration. |
| **Weeks 2–3** | **Authentication & Security** | Argon2id hashing, JWT refresh token rotation, RBAC, user profiles, session revocation. |
| **Weeks 4–5** | **Workspace & Projects** | Multi-tenant isolation, workspace roles (Owner/Admin/Member/Viewer), projects & milestones. |
| **Weeks 6–7** | **Task & Kanban Board** | 5-column Kanban pipeline, subtask checklists, drag-and-drop state transitions, priority filters. |
| **Weeks 8–9** | **Collaboration & Automation** | Socket.IO room multiplexing, live presence, Trigger → Condition → Action automation engine. |
| **Weeks 10–11** | **Documents & Calendar** | Secure file upload vault, MIME validation, document versioning, sprint deadline calendar. |
| **Weeks 12–13** | **Analytics & Administration** | Dynamic database aggregations, Recharts graphs, CSV report export, Super Admin control center. |
| **Weeks 14–15** | **Testing & Security Audits** | Unit, integration, and authorization test suites; IDOR defense validation (100% test pass rate). |
| **Week 16** | **Deployment & Final Defense** | Multi-stage Docker Compose orchestration, OpenAPI Swagger docs, comprehensive academic report. |

*Detailed breakdown with file mappings available in [docs/PROJECT_TIMELINE.md](file:///Users/niharranjanmohapatra/nexora%20/docs/PROJECT_TIMELINE.md).*

---

## 🧪 Automated Testing

Run the automated test suites:
```bash
# Execute Jest unit and service integration tests
pnpm --filter @nexora/api test
```

---

## 📄 License

Developed for academic and engineering excellence. MIT License.
