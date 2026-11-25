# NEXORA — Database Entity Relationship Diagram (ERD)

## 1. Relational Schema Overview

The database is built on **PostgreSQL 16** and mapped through **Prisma ORM**. It features 24 core models with referential integrity, foreign key cascading, and database indexes for high-throughput queries.

```mermaid
erDiagram
    User ||--o| UserProfile : "has"
    User ||--o| UserPreference : "has"
    User ||--o{ RefreshToken : "owns"
    User ||--o{ Workspace : "creates (owner)"
    User ||--o{ WorkspaceMember : "joins"
    User ||--o{ ProjectMember : "assigned to"
    User ||--o{ Task : "creates"
    User ||--o{ TaskAssignee : "assigned to"
    User ||--o{ TaskComment : "authors"
    User ||--o{ File : "uploads"
    User ||--o{ Notification : "receives"
    User ||--o{ AuditLog : "triggers"

    Workspace ||--o{ WorkspaceMember : "has"
    Workspace ||--o{ WorkspaceInvitation : "issues"
    Workspace ||--o{ Project : "contains"
    Workspace ||--o{ Task : "contains"
    Workspace ||--o{ TaskLabel : "defines"
    Workspace ||--o{ Folder : "contains"
    Workspace ||--o{ File : "contains"
    Workspace ||--o{ AutomationRule : "configures"
    Workspace ||--o{ ActivityLog : "logs"

    Project ||--o{ ProjectMember : "has"
    Project ||--o{ ProjectMilestone : "tracks"
    Project ||--o{ Task : "groups"

    Task ||--o{ Subtask : "contains"
    Task ||--o{ TaskAssignee : "assigned"
    Task ||--o{ TaskComment : "has"
    Task ||--o{ TaskAttachment : "links"
    Task ||--o{ TaskLabelOnTask : "tagged"

    AutomationRule ||--o{ AutomationExecution : "logs"
    File ||--o{ FileVersion : "tracks"
    File ||--o{ TaskAttachment : "attached to"
```

---

## 2. Models Summary & Indexing Strategy

| Model | Primary Key | Key Indexes | Description |
| :--- | :--- | :--- | :--- |
| `User` | UUID | `email`, `systemRole` | Root platform identity, Argon2id credentials |
| `UserProfile` | UUID | `userId (unique)` | Full name, job title, bio, timezone |
| `UserPreference` | UUID | `userId (unique)` | Dark/Light mode theme, notifications toggle |
| `RefreshToken` | UUID | `userId`, `tokenHash (unique)` | Cryptographic session tokens with rotation |
| `Workspace` | UUID | `slug (unique)`, `ownerId` | Multi-tenant isolated workspace domain |
| `WorkspaceMember` | UUID | `[workspaceId, userId] (unique)` | Role: OWNER, ADMIN, MEMBER, VIEWER |
| `Project` | UUID | `workspaceId`, `status` | Project lifecycle, progress, and managers |
| `ProjectMilestone` | UUID | `projectId` | Sprint delivery targets & deadlines |
| `Task` | UUID | `workspaceId`, `projectId`, `status`, `dueDate` | Core tasks with Kanban order & priorities |
| `Subtask` | UUID | `taskId` | Granular task checklists with completion state |
| `AutomationRule` | UUID | `workspaceId`, `trigger`, `isActive` | Trigger → Condition → Action automation bots |
| `AutomationExecution` | UUID | `ruleId`, `createdAt` | Idempotent execution log with runtime latency |
| `File` | UUID | `workspaceId`, `folderId` | MIME-checked document metadata & vault storage |
| `Notification` | UUID | `userId`, `isRead` | Multi-channel user notifications |
| `AuditLog` | UUID | `userId`, `workspaceId`, `action` | Immutable security audit trail |
