# Access Control & Permissions Matrix

Authorization is enforced on the **server** for every private operation. Knowing an ID is not authorization.

EasyProperty uses **one account, one profile, and one dashboard**. Capabilities are additive: a registered user is a Normal User with Investor Tools, and creating a society adds Society Manager capability for that society only. Platform Admin remains separate and restricted to the EasyProperty platform team.

Full design: `docs/profile-capability-system.md`.

## 1. Capabilities

| Capability | Scope | Description |
|---|---|---|
| Visitor | Public | Can browse published projects and verified document status without logging in. |
| Normal User | Own account | Every registered user. Can manage own profile, saved projects, enquiries, and sell listings. |
| Investor Tools | Own account | Included for every registered user. Can save, compare, check verified documents, use calculators/alerts, and submit enquiries. |
| Society Manager | One society/organization | User who creates a society, or is promoted in it. Can manage that society profile, projects, plots, documents, and members. Keeps Normal User and Investor Tools access. |
| Society Staff | One society/organization | Invited or promoted member with limited society work. Cannot delete society, change ownership, or manage billing. |
| Platform Admin | Global | EasyProperty platform team only. Can review documents/publications, handle reports, moderate content, and view audit logs. |

Investor is **not** a separate login, account type, or main dashboard. It is a capability inside the normal profile.

## 2. Permissions Matrix

| Action | Visitor | Normal User / Investor | Society Manager | Society Staff | Platform Admin |
|---|---|---|---|---|---|
| View public projects | ✅ | ✅ | ✅ | ✅ | ✅ |
| Search & filter projects | ✅ | ✅ | ✅ | ✅ | ✅ |
| View verified document status | ✅ | ✅ | ✅ | ✅ | ✅ |
| Save projects | ❌ | ✅ | ✅ | ✅ | ✅ |
| Compare projects | ❌ | ✅ | ✅ | ✅ | ✅ |
| Use installment calculator | ✅ | ✅ | ✅ | ✅ | ✅ |
| Submit enquiry | ❌ | ✅ | ✅ | ✅ | ✅ |
| Manage own profile/photo | ❌ | ✅ | ✅ | ✅ | ✅ |
| Create sell listing for plot/house | ❌ | ✅ | ✅ | ✅ | ✅ |
| Create society | ❌ | ✅ | ✅ | ✅ | ✅ |
| Edit own society profile | ❌ | ❌ | ✅ | ❌ | ❌ |
| Invite/remove society staff | ❌ | ❌ | ✅ | ❌ | ❌ |
| Create/edit society project | ❌ | ❌ | ✅ | ❌ | ❌ |
| Submit society project for review | ❌ | ❌ | ✅ | ❌ | ❌ |
| Manage society plots | ❌ | ❌ | ✅ | ✅ | ❌ |
| Upload society documents | ❌ | ❌ | ✅ | ✅ | ❌ |
| Submit documents for review | ❌ | ❌ | ✅ | ✅ | ❌ |
| Reply to society enquiries | ❌ | ❌ | ✅ | ✅ | ❌ |
| Renew expired society listing | ❌ | ❌ | ✅ | ❌ | ❌ |
| Mark society project as Sold | ❌ | ❌ | ✅ | ❌ | ❌ |
| Review/approve documents | ❌ | ❌ | ❌ | ❌ | ✅ |
| Review/approve projects | ❌ | ❌ | ❌ | ❌ | ✅ |
| Handle reports | ❌ | ❌ | ❌ | ❌ | ✅ |
| View platform audit log | ❌ | ❌ | ❌ | ❌ | ✅ |
| Unpublish project | ❌ | ❌ | ❌ | ❌ | ✅ |

Notes:

- A Society Manager keeps Normal User and Investor Tools access.
- A Society Staff member keeps Normal User and Investor Tools access.
- Platform Admin access does not automatically make the admin a manager of a user society.
- Creating a society is allowed for a registered Normal User. The creator becomes Society Manager through server-created organization membership.

## 3. Profile and Dashboard Access

- Login opens `/dashboard`, or returns to the specific protected page the user requested before login.
- `/profile` shows photo, name, contact information, saved items, listings, and My Society/Create Society.
- `/dashboard` shows Investor Tools, My Listings, My Society, and Admin only when the signed-in user is Platform Admin.
- Header profile menu contains My Profile, My Dashboard, My Society/Create Society, and Logout.
- Browser Back and Refresh must never log out a valid session.
- Logout happens only by explicit Logout click, session expiry, or server revocation.

## 4. Multi-Tenancy Rules

1. **Society Isolation:** A user from Society A must never access, edit, or view private records of Society B.
2. **ID Is Not Authorization:** Knowing a Project ID, Plot ID, Document ID, or Society ID is not sufficient. The server must check membership and role for that exact society.
3. **Manager Requirement:** Only a Society Manager can edit society/project fields, submit for review, manage members, renew listings, or mark a project Sold. Staff can manage only permitted plots, documents, and enquiries.
4. **Own Data Rule:** A Normal User can access only own profile, saved projects, enquiries, and sell listings.
5. **Public Visibility:** Only projects with status `PUBLISHED` are visible to Visitors and Normal Users in the public directory.
6. **Expiry Rule:** If a project is not renewed within the approved expiry period, it hides from the public directory. Only its Society Manager can renew it or mark it Sold.
7. **Admin Separation:** Platform Admin can moderate and review, but must not silently edit a society as its manager. Admin actions must be auditable.

## 5. Server Enforcement Rules

- UI visibility is not security. Every protected page and API must verify session, ownership, membership, and role on the server.
- Client-sent role values must never grant Society Manager or Platform Admin access.
- Creating a society and its manager membership must happen in a server transaction.
- Profile photo upload must validate file type, size, and ownership.
- Private documents and files must not be exposed through public URLs.
- Denied access must return a safe redirect or `401`/`403` response without leaking private data.

## 6. Existing Data Safety

This capability model must preserve existing users, sessions, organizations/societies, memberships, projects, plots, documents, verification status, enquiries, and audit logs. Internal database roles may remain during migration; user-facing language and dashboard flow change first. Any later database role cleanup requires a separate tested migration.