# Security Policy & Reporting

## Reporting a Vulnerability

We take the security and integrity of **NEXORA** very seriously. If you identify a security vulnerability within the platform, **please do not disclose it publicly or in public issue trackers**.

Please report security vulnerabilities directly to the platform security maintainers:
- **Email**: `security@nexora.io`
- **Subject**: `[SECURITY VULNERABILITY] NEXORA - <Component>`

Please provide the following information:
1. Description of the vulnerability.
2. Steps to reproduce the vulnerability (proof of concept scripts, curl commands, or request payloads).
3. Potential impact and severity assessment.
4. Any potential mitigations or remediations you have identified.

We will acknowledge receipt within 48 hours and work with you to remediate the issue promptly.

---

## Supported Versions

| Version | Supported          | Security Patches |
| ------- | ------------------ | ---------------- |
| 1.0.x   | :white_check_mark: | Active           |

---

## Defensive Security Architecture Overview

NEXORA employs defense-in-depth across the entire application stack:

1. **Authentication & Password Security**:
   - High-entropy password hashing using **Argon2id** (64MB memory cost, 3 iterations, 4 parallelism threads).
   - Short-lived Access Tokens (15 minutes) with Cryptographic Refresh Token Rotation (7 days).
   - **Replay Attack & Token Reuse Detection**: Automatic revocation of entire session chains upon detecting duplicate token presentations.

2. **Multi-Tenant Data Isolation**:
   - Strict workspace-level scoping across all PostgreSQL Prisma queries (`workspaceId` validation).
   - Explicit role-based access control (RBAC) guards (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`).

3. **HTTP & API Security**:
   - **Helmet Security Headers**: XSS filter, frameguard clickjacking protection, DNS prefetch control, and HSTS headers.
   - **CORS Whitelisting**: Explicit origin restriction (`http://localhost:3000` in development / verified domains in production).
   - **Rate Limiting**: NestJS Throttler guarding authentication routes against brute-force attacks (5 attempts/min) and API endpoints (120 req/min).

4. **Input Sanitization & Injection Defense**:
   - **SQL Injection**: Parameterized SQL execution via Prisma ORM.
   - **Class-Validator DTOs**: Whitelist validation with strict rejection of unapproved payload fields.
   - **File Upload Protection**: Extension whitelist verification (blocking `.sh`, `.exe`, `.bat`, `.cmd`, `.bin`) and size limits.
