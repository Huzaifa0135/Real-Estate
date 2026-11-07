# Access Control & Permissions Matrix

Authorization is enforced on the **server** for every private operation. Knowing an ID is not authorization.

## 1. User Roles

| Role | Scope | Description |
|---|---|---|
| Visitor | Public | Can browse published projects without logging in. |
| Investor | Authenticated | Can compare projects, use calculators, and submit enquiries. |
| Society Manager | Organization | Can create/edit organization profile, projects, plots, and documents. |
| Organization Staff | Organization | Can manage plots and documents but cannot delete organization or change billing. |
| Platform Admin | Global | Can review publications, handle reports, and manage moderation. |

## 2. Permissions Matrix

| Action | Visitor | Investor | Society Manager | Org Staff | Admin |
|---|---|---|---|---|---|
| View public projects | ✅ | ✅ | ✅ | ✅ | ✅ |
| Search & filter projects | ✅ | ✅ | ✅ | ✅ | ✅ |
| Compare projects | ✅ | ✅ | ✅ | ✅ | ✅ |
| Use installment calculator | ✅ | ✅ | ✅ | ✅ | ✅ |
| Submit enquiry | ❌ | ✅ | ❌ | ❌ | ❌ |
| Create organization | ❌ | ❌ | ✅ | ❌ | ❌ |
| Edit organization profile | ❌ | ❌ | ✅ | ❌ | ❌ |
| Invite/remove staff | ❌ | ❌ | ✅ | ❌ | ❌ |
| Create/edit project | ❌ | ❌ | ✅ | ❌ | ❌ |
| Submit project for review | ❌ | ❌ | ✅ | ❌ | ❌ |
| Manage plots (add/edit) | ❌ | ❌ | ✅ | ✅ | ❌ |
| Upload documents | ❌ | ❌ | ✅ | ✅ | ❌ |
| Reply to enquiries | ❌ | ❌ | ✅ | ✅ | ❌ |
| Renew expired listing | ❌ | ❌ | ✅ | ❌ | ❌ |
| Mark as Sold | ❌ | ❌ | ✅ | ❌ | ❌ |
| Review/approve projects | ❌ | ❌ | ❌ | ❌ | ✅ |
| Handle reports | ❌ | ❌ | ❌ | ❌ | ✅ |
| View audit log | ❌ | ❌ | ❌ | ❌ | ✅ |
| Unpublish project | ❌ | ❌ | ❌ | ❌ | ✅ |

## 3. Multi-Tenancy Rules

1. **Organization Isolation:** A user from Organization A must NEVER access, edit, or view private records of Organization B.
2. **ID is Not Authorization:** Knowing a Project ID or Plot ID is not sufficient. The server must check `organizationId` membership.
3. **Manager Requirement:** Only a `MANAGER` can edit project fields, submit for review, and renew listings. Staff can only manage plots and documents.
4. **Public Visibility:** Only projects with status `PUBLISHED` are visible to Visitors and Investors.
5. **Expiry Rule:** If a project is not renewed within 20 days, it automatically hides from the public directory. Only the Manager can renew it or mark it as Sold.