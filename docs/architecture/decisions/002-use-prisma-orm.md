# ADR 002 — Use Prisma ORM with PostgreSQL

**Status:** Accepted
**Date:** 7 November 2026
**Deciders:** Huzaifa

## Context
EasyProperty requires a type-safe database layer for PostgreSQL that integrates with Next.js and supports reliable migrations, type generation, and multi-tenancy patterns.

## Decision
Use **Prisma ORM** with PostgreSQL as the primary database toolkit.

## Alternatives Considered
| Alternative | Why rejected |
|-------------|--------------|
| Drizzle ORM | Less mature migration tooling; smaller ecosystem |
| TypeORM | Heavier API; decorator-based; slower type inference |
| Raw SQL (pg/Kysely) | No automatic type generation; higher maintenance |

## Consequences
**Positive:**
- End-to-end type safety from schema to application code
- Reliable, reviewable migration history (`prisma migrate`)
- Prisma Client generates types matching the exact schema
- Built-in connection pooling via Prisma Data Proxy (if needed)
- Excellent VS Code integration and IntelliSense

**Negative:**
- Adds a build-time code generation step (`prisma generate`)
- Schema changes require migration workflow (not zero-config)
- Large schemas can slow down `prisma generate` slightly