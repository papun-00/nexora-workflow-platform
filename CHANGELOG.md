# Changelog

All notable changes to the **NEXORA** platform are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-11-28

### Initial Release

#### Core Platform Architecture
- Unified monorepo structure powered by **pnpm workspaces** (`@nexora/web`, `@nexora/api`, `@nexora/shared`).
- **PostgreSQL 16** database with **Prisma ORM 6.4.1**, baseline migration tracking, and relational models.
- **NestJS 11** enterprise backend architecture with modular service layers, Swagger OpenAPI 3.0 documentation, and global exception filters.
- **Next.js 15.1.7** (React 19) frontend with App Router, Tailwind CSS, Framer Motion, and dual-mode theme provider (Dark / Light).

#### Authentication & Account Management
- Argon2id cryptographic password hashing with OWASP-recommended memory and time cost parameters.
- JWT Access and Refresh token rotation with cryptographic replay detection.
- Complete user registration (`/register`) with interactive password strength meter, visibility toggles, and terms agreement.
- Multi-surface sign-out capabilities: Header User Profile dropdown, Sidebar footer button, and Command Palette (`⌘K`).
- User profile & identity management (`/profile`) with Argon2id password changing, session revocation, and account deactivation.

#### Workspace & Team Collaboration
- Multi-tenant workspace data isolation with role-based access control (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`).
- Workspace switcher with modal creation affordances.
- Member invitation, role updates, and audit logging.

#### Projects, Tasks & Kanban
- Interactive Kanban Board (`/kanban`) with multi-column drag-and-drop state transitions (`BACKLOG`, `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`).
- Task collaboration modal with rich description editing, priority badges, assignee tags, subtasks, and real-time comment threads.
- Milestone tracking and roadmap timelines (`/calendar`).

#### Automations, Storage & Analytics
- Rule-based Event-Trigger-Condition-Action automation engine (`/automation`).
- File storage and document management (`/documents`) with secure MIME validation and executable upload blocking.
- Workspace productivity analytics (`/analytics`) with interactive Recharts velocity curves, completion rates, and CSV reporting export.

#### Defensive Security & Quality Assurance
- Helmet HTTP security headers, CORS origin protection, and NestJS Throttler rate limiting.
- 51-case automated end-to-end QA test harness (`node apps/api/dist/test/qa-e2e-runner.js`) with 100% pass rate.
- Agency-tier Doppelrand design system tokens with responsive mobile and desktop viewports.
