# Feature Specification — 004 Authentication

**Feature ID:** 004
**Name:** Authentication
**Status:** In Progress
**Owner:** Huzaifa

## 1. Problem Statement
EasyProperty needs secure session-based authentication with role-based access control for multiple user types (Visitor, Investor, Society Manager, Organization Staff, Platform Admin).

## 2. Goals
- Implement user registration with email/password.
- Implement login and logout flows.
- Implement session management via Better Auth.
- Protect dashboard and admin routes.
- Enforce role-based access control on the server.

## 3. Functional Requirements
- **FR-1** Users can register with email, password, and name.
- **FR-2** Users can log in with email and password.
- **FR-3** Users can log out and invalidate their session.
- **FR-4** Sessions are persisted via Better Auth with Prisma.
- **FR-5** Unauthenticated users are redirected to `/login` when accessing protected routes.
- **FR-6** Role-based access is enforced server-side for admin and dashboard routes.
- **FR-7** Password validation (min 8 characters).

## 4. Acceptance Criteria
| ID | Criterion | Verification |
|---|---|---|
| AC-1 | Registration creates a user and session. | E2E |
| AC-2 | Login authenticates and sets session cookie. | E2E |
| AC-3 | Logout invalidates session. | E2E |
| AC-4 | Protected routes redirect unauthenticated users. | Playwright |
| AC-5 | Invalid credentials show error message. | Playwright |
| AC-6 | Password validation rejects short passwords. | Unit test |