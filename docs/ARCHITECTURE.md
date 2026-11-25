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

### Cryptographic Identity & Password Hashing
- **Argon2id**: Memory-hard key derivation function configured with:
  - Memory cost: 65,536 KiB (64 MB)
  - Time cost: 3 iterations
  - Parallelism: 4 threads
- **JWT Refresh Token Rotation**:
  - Access Token: Short-lived (15 minutes), digitally signed with HMAC-SHA256.
  - Refresh Token: Long-lived (7 days), stored only as cryptographic SHA-256 hash in database.
  - Revocation & Reuse Detection: Upon presentation of a valid refresh token, it is immediately marked as revoked and a new pair is issued (sliding window). Any attempt to replay a revoked token revokes the entire user session.

### Multi-Tenant Workspace Data Isolation
Every data model (Projects, Tasks, Documents, Automations, Audit Logs) enforces workspace tenancy directly at the database layer. Cross-tenant identifiers passed in request paths or bodies are intercepted by `WorkspaceGuard` and verified against `WorkspaceMember` relations. Unauthorized attempts trigger HTTP 403 Forbidden and are captured in security audit logs.

```mermaid
sequenceDiagram
    participant Client
    participant Guard as WorkspaceGuard
    participant Prisma as Prisma Service
    participant Audit as Audit Logger

    Client->>Guard: Request /workspaces/:id/tasks
    Guard->>Prisma: Verify User membership & Role in :id
    alt User is Member with sufficient Role
        Prisma-->>Guard: Allowed
        Guard-->>Client: 200 OK + Scoped Data
    else User is NOT Member
        Prisma-->>Guard: Forbidden
        Guard->>Audit: Log unauthorized attempt (IP, User, Target)
        Guard-->>Client: 403 Forbidden
    end
```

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

## 4. Workflow Automation Engine (Trigger → Condition → Action)

An event-driven autonomous execution pipeline:

```mermaid
flowchart LR
    Event["System Event<br/>(Task Created / Status Changed)"] --> Match["Find Active Rules<br/>for Workspace & Trigger"]
    Match --> Cond{"Evaluate Conditions<br/>(Priority, Status, Field)"}
    Cond -->|True| Action["Execute Actions<br/>(Send Notification, Escalation)"]
    Cond -->|False| Skip["Skip Rule Execution"]
    Action --> Log["Persist Audit & Duration (ms)<br/>to AutomationExecution"]
```
