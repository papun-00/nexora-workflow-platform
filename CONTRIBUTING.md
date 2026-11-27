# Contributing to NEXORA

Thank you for your interest in contributing to **NEXORA — Smart Workflow & Productivity Management Platform**.

As a private organization platform, all contributors are expected to adhere to high standards of software quality, type safety, and security.

---

## Monorepo Architecture

NEXORA is organized as a unified monorepo managed with **pnpm workspaces**:

- `apps/web`: Next.js 15 (React 19) frontend application with Tailwind CSS and Framer Motion.
- `apps/api`: NestJS 11 backend REST and WebSocket API with Prisma ORM.
- `packages/shared`: Shared TypeScript types, interfaces, and validation schemas.
- `docs/`: Architecture diagrams, database ERD, and API specifications.

---

## Development Setup

1. **Prerequisites**:
   - Node.js >= 20.x
   - pnpm >= 10.x
   - PostgreSQL >= 15.x
   - Redis >= 7.x

2. **Clone & Install**:
   ```bash
   git clone https://github.com/papun-00/nexora-workflow-platform.git
   cd nexora-workflow-platform
   pnpm install
   ```

3. **Environment Setup**:
   ```bash
   cp .env.example .env
   # Edit .env with your local PostgreSQL and Redis credentials
   ```

4. **Database Initialization**:
   ```bash
   pnpm prisma:generate
   pnpm prisma:migrate
   pnpm prisma:seed
   ```

5. **Start Development Stack**:
   ```bash
   pnpm dev
   ```

---

## Git Workflow & Branching Strategy

- **Default Branch**: `main` (stable production branch).
- **Feature Branches**: `feat/<short-description>` (e.g., `feat/kanban-filter`).
- **Bug Fix Branches**: `fix/<short-description>` (e.g., `fix/auth-token-refresh`).
- **Commit Messages**: Follow Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `security:`).

---

## Pull Request Guidelines

1. Ensure all TypeScript checks pass: `pnpm build`.
2. Run test suites: `pnpm test` and `node apps/api/dist/test/qa-e2e-runner.js`.
3. Submit a Pull Request using the provided PR template.
4. Obtain code review approval before merging into `main`.
