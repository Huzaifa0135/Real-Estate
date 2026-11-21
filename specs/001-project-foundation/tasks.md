# Tasks — 001 Project Foundation

## Day 1 — Monday, Oct 26
- [x] `node --version` succeeds.
- [x] `npx create-next-app@latest` succeeds.
- [x] `npm run dev` opens the app.

## Day 2 — Tuesday, Oct 27
- [x] Create folder structure (`src/components/ui`, `src/features`, etc.).
- [x] Add `.env.example`.
- [x] Update `.gitignore`.

## Day 3 — Wednesday, Oct 28
- [x] Install `prisma` and `@prisma/client`.
- [x] Create `prisma/schema.prisma`.
- [x] Create `prisma.config.ts`.
- [x] Set `DATABASE_URL` in `.env`.
- [x] Run `npx prisma migrate dev --name init`.

## Day 4 — Thursday, Oct 29
- [x] Initialize Spec Kit for Cline.
- [x] Write `constitution.md`.

## Day 5 — Friday, Oct 30
- [x] Write `spec.md`, `plan.md`, `tasks.md`.
- [x] Write `README.md` and `MASTER_ROADMAP.md`.
- [x] Commit baseline.

## Day 6 — Saturday, Oct 31
- [x] Save `logo.svg` to `public/`.
- [x] Configure `tailwind.config.ts` with Navy and Blue scales.
- [x] Add CSS variables to `globals.css`.
- [x] Install `next-themes` and configure `ThemeProvider`.
- [x] Build `<ThemeToggle />`, Header, Footer.
- [x] No hardcoded hex in components.

## Day 7 — Sunday, Nov 1
- [x] Add `error.tsx`, `not-found.tsx`.
- [x] Setup Vitest and write unit tests.
- [x] Setup Playwright and write E2E smoke tests.
- [x] Verify both themes.
- [x] Run `npm run lint` and `npx tsc --noEmit`.

## Week 3 — Application Foundation (Converge)
- [x] Polish layouts, responsive checks.
- [x] Complete UI primitives: Button, Input, Card, FormField, DataTable, Dialog, Tabs.
- [x] Finalize design system (globals.css with all color tokens for light/dark).
- [x] Write unit and e2e tests.
- [x] Mark `specs/001` complete.