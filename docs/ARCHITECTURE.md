# NEXORA — System Architecture & Design Specification

## 1. High-Level Architecture Overview

NEXORA is engineered following a **Modular Monolithic Architecture** optimized for high cohesion, low coupling, single-tenant workspace isolation, and real-time event distribution.

```mermaid
graph TD
    User["Web Client / Browser (Next.js 15)"]
    API["NEXORA Backend Core (NestJS 11)"]
    WS["Real-Time Gateway (Socket.IO)"]
    DB[("PostgreSQL 16 (Prisma ORM)")]
    Redis[("Redis 7 (Sessions, Cache, BullMQ)")]
    FS["Private Storage Vault (/uploads)"]

    User -->|REST API HTTPS| API
    User <-->|WSS Bi-directional| WS
    API -->|Connection Pool| DB
    API <-->|PubSub & Job Queue| Redis
    API -->|Protected Stream| FS
    WS <-->|Room Multiplexing| API
```

---

## 2. Security Architecture & Threat Model

### Cryptographic Identity & Token Family Rotation
- **Argon2id**: Memory-hard key derivation function configured with 64 MB memory (`65536` KiB), `3` iterations, `4` threads.
- **JWT Refresh Token Family Rotation & Concurrency Safety**:
  - **Access Token**: Short-lived (`15m`), signed JWT.
  - **Refresh Token**: Long-lived (`7d`), stored solely as SHA-256 digests (`tokenHash`) linked by `familyId` and `parentTokenId`, delivered via `HttpOnly; SameSite=Lax` cookies (`nexora_refresh_token`) alongside API JSON payloads.
  - **Atomic CAS & Replay Revocation**: Refresh uses an atomic `updateMany({ where: { id, isRevoked: false, expiresAt: { gt: now } } })` lock. Both revoked-token replay and concurrent race losses revoke the entire token `familyId` in PostgreSQL and record a security audit event.
  - **Session Management**: `GET /auth/sessions` and `DELETE /auth/sessions/:familyId` allow users to inspect devices and revoke sessions cleanly.

### Multi-Tenant Workspace Data Isolation (RBAC + PostgreSQL RLS)
NEXORA combines NestJS `WorkspaceGuard` RBAC enforcement with **PostgreSQL Row-Level Security (RLS)** (`ENABLE` + `FORCE ROW LEVEL SECURITY`) across all tenant tables (`Project`, `Task`, `WorkspaceMember`, `WorkspaceInvitation`, `TaskLabel`, `Folder`, `File`, `AutomationRule`, `AutomationExecution`, `AutomationActionExecution`, `ActivityLog`, `Notification`, `AuditLog`).

Tenant transactions use `PrismaService.withWorkspaceContext(workspaceId, fn)`, switching to the `NOBYPASSRLS` application role (`nexora_app`) and setting `SELECT set_config('app.current_workspace_id', ..., true)` atomically for the duration of the transaction—preventing pooled connection state leaks and SQL-level cross-tenant access. See [docs/SECURITY_AND_RLS.md](SECURITY_AND_RLS.md) for policy and verification details.

---

## 3. Real-Time Collaboration & Socket Gateway

The platform leverages WebSocket room multiplexing scoped by workspace:
- `workspace:join`: Client authenticates with Bearer token, joins `workspace:${id}` room.
- Events Broadcasted:
  - `task:created`
  - `task:updated`
  - `task:status_changed` (Optimistic Kanban updates)
  - `comment:created`
  - `presence:online` / `presence:offline`
  - `notification:new` (Direct user messaging)

---

## 4. Workflow Automation Engine (BullMQ + SHA-256 Idempotency)

An event-driven, effectively-once autonomous execution pipeline:

```mermaid
flowchart LR
    Event["System Event / Manual Trigger"] --> Dispatch["Create AutomationExecution\n+ Deterministic BullMQ Job ID"]
    Dispatch --> Worker["BullMQ Worker / Durable Runner\n(Trusted workspaceId RLS Context)"]
    Worker --> Idem{"AutomationActionExecution\nSHA-256 Key == SUCCESS?"}
    Idem -->|No| Exec["Run Action Atomically\n& Persist SUCCESS + Result"]
    Idem -->|Yes| Skip["Skip Completed Action\n(Crash-Safe Idempotency)"]
    Exec -->|Fail >= maxAttempts| DLQ["Mark DEAD_LETTER\n(deadLettered: true)"]
```

- **Queue Driver Flexibility**: Runs distributed **BullMQ + Redis** (`REDIS_ENABLED=true`) in Docker/CI/production, or durable PostgreSQL async dispatch (`REDIS_ENABLED=false`) locally with identical idempotency guarantees.
- **Health Monitoring**: `GET /api/v1/health` exposes live PostgreSQL latency and queue driver health.
