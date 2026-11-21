# Tasks — 004 Authentication

## Day 1 — Monday, Nov 16
- [x] Write spec.md with user stories (register, login, logout, session, role-based access)
- [x] Write plan.md (Better Auth integration, Prisma session handling)
- [x] Write tasks.md

## Day 2 — Tuesday, Nov 17
- [x] Install `better-auth` and `@prisma/client`
- [x] Configure `src/lib/auth.ts` with Prisma adapter
- [x] Configure `src/lib/prisma.ts` with PrismaClient singleton
- [x] Run `npx prisma generate`

## Day 3 — Wednesday, Nov 18
- [x] Create API route: `src/app/api/auth/[...all]/route.ts`
- [x] Create login page: `src/app/(public)/login/page.tsx`
- [x] Create register page: `src/app/(public)/register/page.tsx`
- [x] Create auth client: `src/lib/auth-client.ts`

## Day 4 — Thursday, Nov 19
- [x] Create `src/middleware.ts` to protect `/dashboard` and `/admin`
- [x] Redirect unauthenticated users to `/login`

## Day 5 — Friday, Nov 20
- [ ] Write unit tests for validation (Zod schemas)
- [ ] Write E2E test for register → login → logout flow
- [ ] Run `npm test` and `npx playwright test`

## Day 6 — Saturday, Nov 21
- [ ] Test invalid credentials, expired sessions, unauthorized access
- [ ] Security review

## Day 7 — Sunday, Nov 22
- [ ] Review and commit Week 4 changes