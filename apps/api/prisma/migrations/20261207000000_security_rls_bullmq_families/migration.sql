-- ==============================================================================
-- NEXORA SECURITY MIGRATION:
-- 1. Refresh Token Family Tracking & Audit Fields
-- 2. Durable BullMQ Automation Execution & Action Idempotency Records
-- 3. Least-Privilege Non-Superuser Application Role (nexora_app, NOBYPASSRLS)
-- 4. PostgreSQL Row-Level Security (RLS) Policies for Tenant Isolation
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. RefreshToken Enhancements
ALTER TABLE "RefreshToken"
  ADD COLUMN IF NOT EXISTS "familyId" TEXT,
  ADD COLUMN IF NOT EXISTS "parentTokenId" TEXT,
  ADD COLUMN IF NOT EXISTS "revokedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "revokeReason" TEXT,
  ADD COLUMN IF NOT EXISTS "lastUsedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "deviceLabel" TEXT;

UPDATE "RefreshToken"
SET "familyId" = gen_random_uuid()::text
WHERE "familyId" IS NULL;

ALTER TABLE "RefreshToken"
  ALTER COLUMN "familyId" SET NOT NULL;

CREATE INDEX IF NOT EXISTS "RefreshToken_familyId_idx" ON "RefreshToken"("familyId");
CREATE INDEX IF NOT EXISTS "RefreshToken_userId_familyId_isRevoked_idx" ON "RefreshToken"("userId", "familyId", "isRevoked");

-- 2. Composite Unique Constraints for Tenant Ownership
CREATE UNIQUE INDEX IF NOT EXISTS "Project_id_workspaceId_key" ON "Project"("id", "workspaceId");
CREATE UNIQUE INDEX IF NOT EXISTS "Task_id_workspaceId_key" ON "Task"("id", "workspaceId");
CREATE UNIQUE INDEX IF NOT EXISTS "AutomationRule_id_workspaceId_key" ON "AutomationRule"("id", "workspaceId");

-- 3. AutomationExecution Enhancements (Safe Backfill from AutomationRule)
ALTER TABLE "AutomationExecution"
  ADD COLUMN IF NOT EXISTS "workspaceId" TEXT,
  ADD COLUMN IF NOT EXISTS "correlationId" TEXT,
  ADD COLUMN IF NOT EXISTS "bullJobId" TEXT,
  ADD COLUMN IF NOT EXISTS "attemptCount" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS "maxAttempts" INTEGER NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS "deadLettered" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "payload" JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS "scheduledFor" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "startedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP(3);

UPDATE "AutomationExecution" ae
SET "workspaceId" = ar."workspaceId"
FROM "AutomationRule" ar
WHERE ae."ruleId" = ar."id" AND ae."workspaceId" IS NULL;

ALTER TABLE "AutomationExecution"
  ALTER COLUMN "workspaceId" SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'AutomationExecution_workspaceId_fkey'
  ) THEN
    ALTER TABLE "AutomationExecution"
      ADD CONSTRAINT "AutomationExecution_workspaceId_fkey"
      FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "AutomationExecution_bullJobId_key" ON "AutomationExecution"("bullJobId");
CREATE UNIQUE INDEX IF NOT EXISTS "AutomationExecution_id_workspaceId_key" ON "AutomationExecution"("id", "workspaceId");
CREATE INDEX IF NOT EXISTS "AutomationExecution_workspaceId_idx" ON "AutomationExecution"("workspaceId");
CREATE INDEX IF NOT EXISTS "AutomationExecution_status_idx" ON "AutomationExecution"("status");

-- 4. AutomationActionExecution (Durable Idempotency Records)
CREATE TABLE IF NOT EXISTS "AutomationActionExecution" (
  "id" TEXT NOT NULL,
  "executionId" TEXT NOT NULL,
  "workspaceId" TEXT NOT NULL,
  "ruleId" TEXT NOT NULL,
  "actionIndex" INTEGER NOT NULL,
  "actionType" TEXT NOT NULL,
  "idempotencyKey" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 1,
  "result" JSONB,
  "error" TEXT,
  "processedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AutomationActionExecution_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AutomationActionExecution_executionId_fkey"
    FOREIGN KEY ("executionId") REFERENCES "AutomationExecution"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "AutomationActionExecution_workspaceId_fkey"
    FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "AutomationActionExecution_idempotencyKey_key"
  ON "AutomationActionExecution"("idempotencyKey");
CREATE UNIQUE INDEX IF NOT EXISTS "AutomationActionExecution_executionId_actionIndex_key"
  ON "AutomationActionExecution"("executionId", "actionIndex");
CREATE INDEX IF NOT EXISTS "AutomationActionExecution_workspaceId_idx"
  ON "AutomationActionExecution"("workspaceId");
CREATE INDEX IF NOT EXISTS "AutomationActionExecution_executionId_idx"
  ON "AutomationActionExecution"("executionId");
CREATE INDEX IF NOT EXISTS "AutomationActionExecution_status_idx"
  ON "AutomationActionExecution"("status");

-- 5. Least-Privilege Application Role (NOSUPERUSER NOBYPASSRLS)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'nexora_app') THEN
    CREATE ROLE nexora_app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS PASSWORD 'NexoraApp_RlsSecure_2026!';
  ELSE
    ALTER ROLE nexora_app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO nexora_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO nexora_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO nexora_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO nexora_app;

-- 6. PostgreSQL Row-Level Security (RLS) Tenant Isolation Policies
-- Enforces workspace isolation using transaction-scoped `app.current_workspace_id`
DO $$
DECLARE
  tbl TEXT;
  tenant_tables TEXT[] := ARRAY[
    'WorkspaceMember',
    'WorkspaceInvitation',
    'Project',
    'Task',
    'TaskLabel',
    'Folder',
    'File',
    'AutomationRule',
    'AutomationExecution',
    'AutomationActionExecution',
    'ActivityLog'
  ];
BEGIN
  FOREACH tbl IN ARRAY tenant_tables
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I;', tbl);
    EXECUTE format(
      'CREATE POLICY tenant_isolation_policy ON %I FOR ALL USING ("workspaceId" = NULLIF(current_setting(''app.current_workspace_id'', true), '''')) WITH CHECK ("workspaceId" = NULLIF(current_setting(''app.current_workspace_id'', true), ''''));',
      tbl
    );
  END LOOP;
END $$;

-- Notification & AuditLog allow scoped tenant isolation when workspaceId matches
ALTER TABLE "Notification" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Notification" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "Notification";
CREATE POLICY tenant_isolation_policy ON "Notification"
  FOR ALL
  USING (
    "workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), '')
    OR ("workspaceId" IS NULL AND "userId" = NULLIF(current_setting('app.current_user_id', true), ''))
  )
  WITH CHECK (
    "workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), '')
    OR ("workspaceId" IS NULL AND "userId" = NULLIF(current_setting('app.current_user_id', true), ''))
  );

ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON "AuditLog";
CREATE POLICY tenant_isolation_policy ON "AuditLog"
  FOR ALL
  USING (
    "workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), '')
    OR current_setting('app.rls_mode', true) = 'SYSTEM_ADMIN'
  )
  WITH CHECK (
    "workspaceId" = NULLIF(current_setting('app.current_workspace_id', true), '')
    OR current_setting('app.rls_mode', true) = 'SYSTEM_ADMIN'
  );
