# NEXORA Security, Multi-Tenant RLS & Idempotent Automation Architecture

This document explains the production security, database isolation, authentication, and background execution controls implemented in **NEXORA**.

---

## 1. PostgreSQL Row-Level Security (RLS) & Tenant Isolation

NEXORA enforces tenant boundaries at **two independent layers**: application-level authorization (`WorkspaceGuard` + RBAC) and database-level **PostgreSQL Row-Level Security (RLS)**.

### Least-Privilege Role (`nexora_app`)
Migration [`20261207000000_security_rls_bullmq_families`](../apps/api/prisma/migrations/20261207000000_security_rls_bullmq_families/migration.sql) creates a dedicated application role:
- `NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`
- Tenant-owned tables enable both `ENABLE ROW LEVEL SECURITY` and `FORCE ROW LEVEL SECURITY`:
  - `WorkspaceMember`, `WorkspaceInvitation`, `Project`, `Task`, `TaskLabel`, `Folder`, `File`, `AutomationRule`, `AutomationExecution`, `AutomationActionExecution`, `ActivityLog`, `Notification`, and `AuditLog`.

### Transaction-Scoped Context (Zero Connection Pool Leaks)
`PrismaService.withWorkspaceContext(workspaceId, fn, options?)` (`apps/api/src/common/prisma/prisma.service.ts`) executes all tenant operations inside an ACID PostgreSQL transaction:
1. Validates `workspaceId` as a strict UUID.
2. Switches the transaction role via `SET LOCAL ROLE nexora_app`.
3. Binds transaction-local tenant context using `SELECT set_config('app.current_workspace_id', $1, true)` (and optional `app.current_user_id`).
4. Because `set_config(..., true)` and `SET LOCAL ROLE` are strictly **transaction-local**, tenant context automatically resets when the transaction commits or rolls back—eliminating cross-tenant state leakage across pooled connections.

Every RLS policy checks:
```sql
"workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), '')
```
for both `USING` (reads/updates/deletes) and `WITH CHECK` (inserts/updates). Composite uniqueness constraints (`@@unique([id, workspaceId])`) on `Project`, `Task`, `AutomationRule`, and `AutomationExecution` provide extra relational integrity.

---

## 2. Refresh Token Family Rotation, Replay Detection & Session Management

Implemented in `apps/api/src/auth/auth.service.ts` and `apps/api/src/auth/auth.controller.ts`.

### Design
- **Access Tokens**: Short-lived (`JWT_ACCESS_EXPIRES_IN`, default `15m`) Bearer JWTs signed with `JWT_ACCESS_SECRET`.
- **Refresh Tokens**: Signed JWTs (`7d`) stored exclusively as SHA-256 digests (`tokenHash`) alongside:
  - `familyId`: Stable identifier grouping a login session and all rotated descendants.
  - `parentTokenId`: Pointer to the predecessor token in the rotation chain.
  - `deviceLabel`, `ipAddress`, `userAgent`, `lastUsedAt`, `revokedAt`, `revokeReason`.
- **HttpOnly Cookie + JSON Dual Delivery**: Refresh tokens are written as `HttpOnly; SameSite=Lax; Path=/api/v1/auth` cookies (`nexora_refresh_token`) alongside API token payloads for mobile/API clients.

### Atomic Rotation & Concurrent Replay Protection
During `POST /api/v1/auth/refresh`:
1. Inside `prisma.$transaction`, the service looks up `tokenHash` and verifies expiration and revocation state.
2. It performs an atomic compare-and-swap update:
   ```ts
   tx.refreshToken.updateMany({
     where: { id: storedToken.id, isRevoked: false, expiresAt: { gt: now } },
     data: { isRevoked: true, revokedAt: now, lastUsedAt: now, revokeReason: 'ROTATED' },
   })
   ```
3. If the token was already revoked (`TOKEN_REUSE_DETECTED`) **or** if a concurrent racing request won the CAS update (`consumed.count === 0` → `CONCURRENT_REUSE_DETECTED`):
   - **Outside** the rolled-back path, the server atomically revokes every token sharing `familyId` (`isRevoked = true`), writes an audit entry (`safeWriteAudit`), and returns `401 Unauthorized`.
   - Crucially, committing the family revocation outside the throwing transaction path ensures that rotated child tokens issued moments earlier by a racing caller are also invalidated.

### Session Endpoints
- `GET /api/v1/auth/sessions`: Lists active token families (`familyId`, `deviceLabel`, IP, timestamps) without exposing `tokenHash`.
- `DELETE /api/v1/auth/sessions/:familyId`: Revokes a specific session family.
- `DELETE /api/v1/auth/sessions`: Revokes all active session families for the user.

---

## 3. Idempotent BullMQ Automation Engine

Implemented across `apps/api/src/automation/automation-queue.constants.ts`, `automation.processor.ts`, and `automation.service.ts`.

### Effectively-Once Business Outcomes
Relying solely on queue job IDs is insufficient across worker crashes or retry replays. NEXORA guarantees idempotency in PostgreSQL:
1. **Deterministic BullMQ Job ID**:
   `ws_${workspaceId}_rule_${ruleId}_exec_${executionId}` (uses `_` for BullMQ v5 compatibility).
2. **Trusted Worker Execution Context**:
   `AutomationProcessor` calls `AutomationService.executeDurableRun(executionId)`, which resolves `workspaceId` directly from the trusted PostgreSQL `AutomationExecution` record rather than trusting external queue metadata, then enters `PrismaService.withWorkspaceContext(trustedWorkspaceId, ...)`.
3. **Action-Level SHA-256 Idempotency Keys**:
   For each action index $i$, `buildActionIdempotencyKey` computes SHA-256 over `(workspaceId, ruleId, executionId, actionIndex, actionType)`.
   - Stored in `AutomationActionExecution` with unique constraints on `[idempotencyKey]` and `[executionId, actionIndex]`.
   - Before executing an action, the worker checks `existingAction.status === 'SUCCESS'`; completed actions are skipped deterministically on retries after partial failures or worker restarts.
4. **Retries, Dead-Letter & Graceful Shutdown**:
   - Retries track `attemptCount` vs `maxAttempts`; exhausted attempts transition execution status to `DEAD_LETTER` (`deadLettered: true`).
   - `AutomationProcessor` implements `OnModuleDestroy` to drain active jobs gracefully via `this.worker.close()`.
   - When `REDIS_ENABLED=false` (local environments without Redis), `AutomationService` transparently uses a durable database-backed async dispatch executing the exact same idempotent transaction pipeline.

---

## 4. Additional Hardening Controls
- **SSRF Protection (`apps/api/src/common/security/url-validator.ts`)**: `assertSafeExternalUrl` rejects non-HTTP(S) schemes, `localhost`, loopback (`127.0.0.0/8`, `::1`), RFC1918 private subnets, `.local`/`.internal` hostnames, and link-local metadata endpoints (`169.254.169.254`).
- **Payload & Header Limits (`apps/api/src/main.ts`)**: `helmet`, CORS origin validation, `2mb` JSON/urlencoded body limits, and `enableShutdownHooks()`.
- **Health Endpoint (`GET /api/v1/health`)**: Unthrottled liveness/readiness endpoint reporting live PostgreSQL latency and queue driver status (`bullmq-redis` vs `durable-db-async-fallback`).
