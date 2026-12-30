# EasyProperty Profile & Capability System

Status: Approved design direction — 31 December 2026  
Replaces: Separate role-based dashboards as the main user experience

## 1. Purpose

EasyProperty uses **one account, one profile, and one dashboard** for every signed-in user.

A person in Pakistan can be a buyer, seller, and investor at the same time. Later, the same person may create a housing society and become its manager. The product must not force that person into separate accounts or confusing role dashboards.

Security remains strict on the server. Simplicity is in the user experience, not in access control.

## 2. Polished Idea

Every new user starts as a **Normal User**.

From the profile, the user can:

- Add profile photo, name, phone, and city
- Browse and save projects
- Compare projects and check verified documents as an investor
- Send enquiries
- List a plot or house for sale
- Create a society

When a user creates a society, that user becomes **Society Manager** for that society through organization membership. The user keeps all normal-user and investor access.

**Platform Admin** is separate and only for the EasyProperty platform team.

## 3. Capability Model

Capabilities are additive. They are not separate logins.

| Capability | Who gets it | Main actions |
|---|---|---|
| Visitor | Not signed in | Browse public projects and verified document status |
| Normal User | Every registered user | Profile, saved projects, enquiries, sell plot/house |
| Investor Tools | Every registered user | Save, compare, verified-document check, alerts, enquiries |
| Society Manager | User who creates a society or is promoted in it | Manage society profile, projects, plots, documents, members |
| Society Staff | Invited/promoted member | Limited society work assigned by manager |
| Platform Admin | EasyProperty platform team only | Review documents, moderation, platform control |

Investor is a **capability inside the normal profile**, not a separate dashboard or account type.

## 4. User Experience

### Header

Signed-out user sees Login and Register.

Signed-in user sees profile photo/avatar and name. The profile menu contains:

- My Profile
- My Dashboard
- My Society, or Create Society if none exists
- Logout

### Profile Page — `/profile`

The profile page shows:

- Profile photo
- Name, email, phone, city
- Account type summary in simple words, for example: `User • Investor • Society Manager`
- Saved projects and enquiries
- My listings
- My Society section with Create Society or Manage Society action

### Dashboard — `/dashboard`

Login always opens `/dashboard`, unless the user was opening a specific protected page and must return to it after login.

The dashboard shows clear sections:

1. **Investor Tools** — Saved Projects, Compare, Enquiries, Alerts
2. **My Listings** — Sell Plot/House and manage listings
3. **My Society** — Create Society or Manage Society
4. **Admin** — visible only to Platform Admin

The dashboard must ask a clear question, such as **“What do you want to do?”**, and use large, understandable action cards. Placeholder zeros and future-week cards must not be shown as main dashboard content.

### Society Manager Area

Society management remains under organization routes, for example:

- `/organizations/projects`
- `/organizations/settings`
- Project plots and documents pages

These are work areas inside the same account, not a separate login.

### Admin Area

Platform administration remains under `/admin`, including `/admin/documents`.

Only Platform Admin can open it. Normal users and society managers must be redirected safely and must not see admin actions.

## 5. Session and Back Button Rule

- Signing in creates a persistent session until logout or expiry.
- Browser Back must never log the user out.
- Logout happens only when the user clicks Logout, or the session expires/is revoked.
- Opening a protected page while signed out redirects to login with a safe return path.
- After login, the user returns to the requested protected page or `/dashboard`.
- Refreshing a protected page must keep the user signed in if the session is valid.

## 6. Security Rules

UI visibility is not security. Every protected page and API must check access on the server.

- Normal user can access only own profile, saved items, enquiries, and listings.
- Society Manager can manage only societies where the user has manager membership.
- Society Staff can access only permitted society work.
- Platform Admin can review documents and moderate the platform.
- A user must not gain manager or admin access by typing a URL, changing browser data, or sending a role value from the client.
- Creating a society creates organization membership with manager role in a server transaction.
- Profile photo upload must validate file type and size and must not expose private files.

Existing internal roles and memberships may remain in the database during migration. The product language and dashboard experience change first; database role cleanup, if needed, must be a separate tested migration.

## 7. Existing Data Safety

Implementing this design must not delete or reset existing data.

Preserved:

- User accounts and passwords/sessions
- Platform Admin access
- Organizations/societies and memberships
- Projects, plots, documents, and verification status
- Enquiries and audit logs

The existing user record already supports a profile image. Early profile stages should use existing fields where possible and avoid risky database changes.

## 8. Comparison With Existing Products

Professional real-estate products use one profile with saved items, listings, enquiries, and agency/society tools added when needed. EasyProperty follows that model, with its special strength added:

- Verified project documents
- Society/project/plot management
- Investor comparison and due diligence
- Simple Urdu/English-friendly language for Pakistani users

EasyProperty must serve at least the core services users expect from existing products: search, project detail, saved items, enquiries, sell/list property, profile, and society/agency management — while keeping document transparency as the differentiator.

## 9. Implementation Stages

### Stage 1 — Profile and Header
- Add `/profile`
- Show avatar/name menu in header
- Show account summary and My Society/Create Society action
- Protect `/profile` on the server

### Stage 2 — One Dashboard and Session Flow
- Login opens `/dashboard` or safe return path
- Dashboard shows Investor Tools, My Listings, My Society, and Admin only when allowed
- Verify Back, Refresh, Logout, and protected URL behavior

### Stage 3 — Create Society From Profile
- Profile Create Society action opens society creation flow
- Creator becomes Society Manager through membership
- Dashboard/profile immediately show Manage Society

### Stage 4 — Profile Photo and Information
- Edit name, phone, city
- Upload/change profile photo with validation
- Header avatar updates everywhere

### Stage 5 — Normal User Sell Listing
- Sell plot/house flow for normal users
- My Listings management in profile/dashboard
- Moderation/verification rules before public display

## 10. Acceptance Tests

- New user registers and opens My Dashboard.
- Investor Tools are visible without a separate investor login.
- User creates society and becomes manager without losing investor access.
- Manager opens society projects, plots, and documents.
- Normal user cannot open `/admin` or another society’s management pages.
- Platform Admin can open document review queue.
- Back and Refresh do not log out a valid session.
- Logout ends access to protected pages.
- Typecheck, unit tests, and production build pass after each stage.