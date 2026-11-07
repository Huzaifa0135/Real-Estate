# ADR 003 — Use Better Auth for Authentication

**Status:** Accepted
**Date:** 7 November 2026
**Deciders:** Huzaifa

## Context
EasyProperty needs secure session management for multiple user roles.

## Decision
Use **Better Auth** for login, session management, and role integration.

## Alternatives Considered
| Alternative | Why rejected |
|---|---|
| NextAuth (Auth.js) | Heavier configuration |
| Custom JWT | Security risk |
| Clerk (SaaS) | Cost and dependency |

## Consequences
**Positive:** Session handling out of the box, integrates with Prisma.
**Negative:** Requires careful configuration for Next.js App Router.