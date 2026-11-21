# Implementation Plan — 004 Authentication

**Feature:** 004 Authentication
**Week:** 4 (Nov 16 – Nov 22, 2026)

## Overview
Configure Better Auth with Prisma adapter for PostgreSQL. Implement email/password authentication, session management, and route protection.

## Architecture
- Better Auth handles session tokens, password hashing, and cookie management.
- Prisma adapter persists User, Session, Account, Verification models.
- Next.js middleware protects `/dashboard` and `/admin` routes.
- Auth API handler at `/api/auth/[...all]`.

## Daily Work Plan
### Day 1 — Specify & Plan
- Write spec.md, plan.md, tasks.md
- Review acceptance criteria

### Day 2 — Configure Better Auth
- Install better-auth, @prisma/client
- Configure src/lib/auth.ts with Prisma adapter
- Update src/lib/prisma.ts with PrismaClient singleton

### Day 3 — Implement Registration & Login
- Create API route handler
- Create login and register pages using UI primitives

### Day 4 — Protect Routes
- Create middleware.ts
- Redirect unauthenticated users

### Day 5 — Test Authentication
- Write unit tests for validation
- Write E2E test for register → login → logout

### Day 6 — Security Review
- Test invalid credentials, expired sessions, unauthorized access

### Day 7 — Commit
- Review and commit Week 4 changes