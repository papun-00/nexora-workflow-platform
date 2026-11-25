# NEXORA — 16-Week Final-Year Major Project Development Roadmap

## Academic Project Timeline & Implementation Milestone Report
**Degree**: Bachelor of Technology (B.Tech) in Computer Science & Engineering  
**Project Title**: NEXORA — Smart Workflow & Productivity Management Platform  
**Architecture**: Monorepo Modular Monolith (Next.js 15, NestJS 11, PostgreSQL 16, Prisma ORM, Redis 7, Socket.IO)

---

## 📅 Chronological Development Schedule

```mermaid
flowchart TD
    W1["Week 1: Architecture & Setup<br/>(Monorepo, Next.js, NestJS, Prisma, PostgreSQL, Docker)"] --> W2_3["Weeks 2-3: Authentication & Security<br/>(Argon2id, JWT Rotation, RBAC, Profiles)"]
    W2_3 --> W4_5["Weeks 4-5: Workspaces & Projects<br/>(Multi-tenancy, Member Roles, Milestones)"]
    W4_5 --> W6_7["Weeks 6-7: Task & Kanban Engine<br/>(Subtasks, Drag-and-Drop, Real-time Sync)"]
    W6_7 --> W8_9["Weeks 8-9: Collaboration & Automation<br/>(Socket.IO Rooms, Trigger-Condition-Action)"]
    W8_9 --> W10_11["Weeks 10-11: Documents & Calendar<br/>(Secure Vault, Versioning, Timelines)"]
    W10_11 --> W12_13["Weeks 12-13: Analytics & Administration<br/>(Dynamic DB Metrics, Super Admin, Audit Logs)"]
    W12_13 --> W14_15["Weeks 14-15: Testing & Security Audits<br/>(Unit Tests, Integration Tests, IDOR Tests)"]
    W14_15 --> W16["Week 16: Deployment & Final Defense<br/>(Docker Compose, Documentation, Live Demo)"]
```

---

### **Week 1: Architecture and Setup**
- **Objective**: Establish monorepo structure, core frameworks, database connection, and development tooling.
- **Key Tasks Completed**:
  - Configured pnpm workspace connecting `@nexora/shared`, `@nexora/api`, and `@nexora/web`.
  - Configured PostgreSQL 16 schema with Prisma ORM client generation.
  - Setup multi-stage production `Dockerfile.api` and `Dockerfile.web`.
  - Configured `docker-compose.yml` with health checks for PostgreSQL 16 and Redis 7.
- **Repository Deliverables**:
  - [`pnpm-workspace.yaml`](file:///Users/niharranjanmohapatra/nexora%20/pnpm-workspace.yaml)
  - [`packages/shared/`](file:///Users/niharranjanmohapatra/nexora%20/packages/shared)
  - [`apps/api/prisma/schema.prisma`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/prisma/schema.prisma)
  - [`docker-compose.yml`](file:///Users/niharranjanmohapatra/nexora%20/docker-compose.yml)

---

### **Weeks 2–3: Authentication and Security**
- **Objective**: Implement enterprise-grade user authentication, password hashing, and session management.
- **Key Tasks Completed**:
  - Implemented **Argon2id** password hashing (`memoryCost: 65536 KiB`, `timeCost: 3`, `parallelism: 4`).
  - Built sliding **JWT Refresh Token Rotation** with automatic reuse detection.
  - Created `@CurrentUser()`, `@Roles()`, and `@WorkspaceRoles()` decorators.
  - Implemented `JwtAuthGuard` and `RolesGuard` with system roles (`SUPER_ADMIN`, `USER`).
  - Added user profiles (Full Name, Job Title, Bio, Timezone) and theme preferences.
- **Repository Deliverables**:
  - [`apps/api/src/auth/auth.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/auth/auth.service.ts)
  - [`apps/api/src/auth/strategies/jwt.strategy.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/auth/strategies/jwt.strategy.ts)
  - [`apps/api/src/users/users.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/users/users.service.ts)
  - [`apps/web/src/app/(auth)/login/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(auth)/login/page.tsx)
  - [`apps/web/src/app/(auth)/register/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(auth)/register/page.tsx)

---

### **Weeks 4–5: Workspace and Projects**
- **Objective**: Develop isolated multi-tenant workspaces and comprehensive project lifecycle tracking.
- **Key Tasks Completed**:
  - Implemented strict database-level workspace tenancy and `WorkspaceGuard`.
  - Granular Workspace Roles: `OWNER`, `ADMIN`, `MEMBER`, `VIEWER`.
  - Member invitation engine with role management and revocation.
  - Project management module: Planning, Active, On Hold, Completed, Archived.
  - Project milestone creation, dueDate targets, and completion percentage calculations.
- **Repository Deliverables**:
  - [`apps/api/src/workspaces/workspaces.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/workspaces/workspaces.service.ts)
  - [`apps/api/src/projects/projects.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/projects/projects.service.ts)
  - [`apps/web/src/app/(dashboard)/projects/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/projects/page.tsx)
  - [`apps/web/src/app/(dashboard)/projects/[id]/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/projects/[id]/page.tsx)

---

### **Weeks 6–7: Task Management and Kanban Board**
- **Objective**: Build an interactive, 5-column Kanban pipeline with drag-and-drop state transitions.
- **Key Tasks Completed**:
  - 5-column architecture: `Backlog`, `To Do`, `In Progress`, `In Review`, `Completed`.
  - Subtask checklist engine with completed counter (`2/3 subtasks`).
  - Real-time column movement with optimistic UI updates and server persistence.
  - Task search bar and priority filter (`Urgent`, `High`, `Medium`, `Low`).
  - Fast task creator modal linking to projects and assignees.
- **Repository Deliverables**:
  - [`apps/api/src/tasks/tasks.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/tasks/tasks.service.ts)
  - [`apps/web/src/app/(dashboard)/kanban/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/kanban/page.tsx)

---

### **Weeks 8–9: Collaboration and Automation**
- **Objective**: Implement real-time WebSockets and an autonomous event-driven workflow engine.
- **Key Tasks Completed**:
  - Authenticated **Socket.IO** Gateway with workspace room multiplexing (`workspace:${id}`).
  - Live broadcast of task events: `task:created`, `task:status_changed`, `comment:created`.
  - Online presence indicators (`presence:online`, `presence:offline`).
  - **Automation Engine**: Autonomous **Trigger → Condition → Action** pipeline.
  - Idempotent execution logging with duration telemetry (ms) and error capture.
- **Repository Deliverables**:
  - [`apps/api/src/common/events/events.gateway.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/common/events/events.gateway.ts)
  - [`apps/api/src/automation/automation.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/automation/automation.service.ts)
  - [`apps/web/src/app/(dashboard)/automation/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/automation/page.tsx)

---

### **Weeks 10–11: Documents and Calendar**
- **Objective**: Engineer a secure document vault and milestone timeline calendar.
- **Key Tasks Completed**:
  - Secure file upload pipeline with MIME-type checking and path traversal prevention.
  - Folder creation and file versioning.
  - Protected download streaming requiring active workspace membership.
  - Monthly and weekly visual calendar mapping sprint deadlines and overdue items.
- **Repository Deliverables**:
  - [`apps/api/src/files/files.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/files/files.service.ts)
  - [`apps/web/src/app/(dashboard)/documents/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/documents/page.tsx)
  - [`apps/web/src/app/(dashboard)/calendar/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/calendar/page.tsx)

---

### **Weeks 12–13: Analytics and Administration**
- **Objective**: Develop real-time database calculations, visualizations, and Super Admin oversight.
- **Key Tasks Completed**:
  - PostgreSQL aggregated calculations (total tasks, completion rates, member workloads).
  - Interactive **Recharts** visualizations:
    - Status distribution bar chart.
    - Priority distribution bar chart.
    - Weekly productivity velocity trend (created vs completed).
    - Team member workload allocation.
  - Dynamic CSV report generation streamed directly from database records.
  - Super Admin Dashboard: global metrics, user suspension/activation, and immutable security audit log table.
- **Repository Deliverables**:
  - [`apps/api/src/analytics/analytics.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/analytics/analytics.service.ts)
  - [`apps/api/src/admin/admin.service.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/admin/admin.service.ts)
  - [`apps/web/src/app/(dashboard)/analytics/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/analytics/page.tsx)
  - [`apps/web/src/app/(dashboard)/admin/page.tsx`](file:///Users/niharranjanmohapatra/nexora%20/apps/web/src/app/(dashboard)/admin/page.tsx)

---

### **Weeks 14–15: Testing and Security Hardening**
- **Objective**: Comprehensive test verification, security defense validation, and edge-case testing.
- **Key Tasks Completed**:
  - Automated unit test suites covering Authentication, Tasks, and Automation Engine.
  - Argon2id password hash verification testing.
  - Rate limiting with ThrottlerGuard (120 req / 60s).
  - Cross-tenant IDOR protection validation.
  - All automated test suites running with **100% pass rate**.
- **Repository Deliverables**:
  - [`apps/api/src/auth/auth.service.spec.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/auth/auth.service.spec.ts)
  - [`apps/api/src/tasks/tasks.service.spec.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/tasks/tasks.service.spec.ts)
  - [`apps/api/src/automation/automation.service.spec.ts`](file:///Users/niharranjanmohapatra/nexora%20/apps/api/src/automation/automation.service.spec.ts)

---

### **Week 16: Deployment and Final Presentation**
- **Objective**: Production container orchestration, documentation packaging, and final viva demonstration.
- **Key Tasks Completed**:
  - Multi-container Docker Compose setup (PostgreSQL 16, Redis 7, NestJS API, Next.js Web).
  - Database seed script with pre-configured demonstration accounts.
  - Interactive OpenAPI Swagger documentation at `/api/docs`.
  - Comprehensive documentation suite:
    - User and developer guide (`README.md`).
    - System Architecture (`docs/ARCHITECTURE.md`).
    - Database ERD (`docs/DATABASE_ERD.md`).
    - Deployment & Recovery Guide (`docs/DEPLOYMENT.md`).
    - Project Development Timeline (`docs/PROJECT_TIMELINE.md`).
- **Repository Deliverables**:
  - [`README.md`](file:///Users/niharranjanmohapatra/nexora%20/README.md)
  - [`docs/`](file:///Users/niharranjanmohapatra/nexora%20/docs)
  - [`scripts/start-local.sh`](file:///Users/niharranjanmohapatra/nexora%20/scripts/start-local.sh)

---

## 🎯 Viva & Project Defense Readiness Checklist

| Evaluation Criterion | Implementation Status | Evidence in Codebase |
| :--- | :---: | :--- |
| **Real Database Integration** | ✅ Verified | PostgreSQL 16 with 24 relational Prisma models |
| **Secure Authentication** | ✅ Verified | Argon2id + Sliding JWT Refresh Token Rotation |
| **Multi-Tenant Isolation** | ✅ Verified | Server-side `WorkspaceGuard` prevents IDOR |
| **Real-Time Capabilities** | ✅ Verified | Socket.IO room-multiplexed events & presence |
| **Background Automation** | ✅ Verified | Trigger-Condition-Action engine with audit logs |
| **Dynamic Analytics** | ✅ Verified | Live DB aggregates + Recharts graphs + CSV export |
| **Automated Testing** | ✅ Verified | Jest test suites pass with 100% success rate |
| **Containerized Deployment** | ✅ Verified | `docker-compose.yml` with health checks |
| **Academic Documentation** | ✅ Verified | Full architectural, ERD, and deployment guides |
