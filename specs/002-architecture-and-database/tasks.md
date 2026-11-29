# Module 002: Architecture & Database Schema - Tasks

## Task List

### T-002-01: Define Prisma Enums
- [ ] Add UserRole enum (VISITOR, INVESTOR, SOCIETY_MANAGER, ORG_STAFF, PLATFORM_ADMIN)
- [ ] Add OrganizationType enum (SOCIETY, DEVELOPER, AGENCY, GOVERNMENT)
- [ ] Add ProjectStatus enum (DRAFT, PENDING_APPROVAL, APPROVED, ACTIVE, COMPLETED, ARCHIVED)
- [ ] Add PlotStatus enum (AVAILABLE, RESERVED, BOOKED, SOLD, UNDER_DISPUTE)
- [ ] Add DocumentType enum (NOC, LAYOUT_PLAN, APPROVAL_LETTER, COMPLETION_CERT, OTHER)
- [ ] Add EnquiryStatus enum (NEW, CONTACTED, QUALIFIED, CONVERTED, CLOSED)
- [ ] Add AuditAction enum (CREATE, READ, UPDATE, DELETE, LOGIN, EXPORT, APPROVE, REJECT)
- [ ] Verify: `npx prisma validate` passes

### T-002-02: Define Core Models
- [ ] User model: id, email, name, passwordHash, role, organizationId, avatarUrl, phone, cnic, isActive, emailVerified, createdAt, updatedAt, deletedAt
- [ ] Organization model: id, name, slug, type, logoUrl, description, address, city, province, phone, email, website, verified, verificationDocUrl, createdAt, updatedAt, deletedAt
- [ ] Project model: id, organizationId, name, slug, description, status, location, city, province, coordinates, totalArea, totalPlots, priceMin, priceMax, possessionDate, features (JSON), approvedAt, approvedBy, createdAt, updatedAt, deletedAt
- [ ] Plot model: id, projectId, plotNumber, block, sector, size, sizeUnit, price, status, category, corner, facing, attributes (JSON), reservedAt, reservedBy, bookedAt, bookedBy, createdAt, updatedAt, deletedAt
- [ ] Document model: id, organizationId, projectId, plotId, type, title, description, fileUrl, fileSize, mimeType, verified, verifiedAt, verifiedBy, expiryDate, metadata (JSON), createdAt, updatedAt, deletedAt
- [ ] Enquiry model: id, projectId, plotId, userId, organizationId, name, email, phone, message, budgetMin, budgetMax, preferredSize, status, assignedTo, respondedAt, createdAt, updatedAt, deletedAt
- [ ] AuditLog model: id, organizationId, userId, action, entityType, entityId, oldData (JSON), newData (JSON), ipAddress, userAgent, createdAt

### T-002-03: Configure Relations & Indexes
- [ ] User ↔ Organization (many-to-one)
- [ ] Organization → Project (one-to-many)
- [ ] Project → Plot (one-to-many)
- [ ] Project → Document (one-to-many)
- [ ] Plot → Document (one-to-many)
- [ ] Project → Enquiry (one-to-many)
- [ ] Plot → Enquiry (one-to-many)
- [ ] User → Enquiry (one-to-many, assignedTo)
- [ ] Organization → AuditLog (one-to-many)
- [ ] User → AuditLog (one-to-many)
- [ ] Composite indexes:
  - Project: (organizationId, status)
  - Plot: (projectId, status, block)
  - Document: (organizationId, type, verified)
  - Enquiry: (organizationId, status, createdAt)
  - AuditLog: (organizationId, createdAt), (entityType, entityId)
- [ ] Unique constraints:
  - Plot: (projectId, plotNumber)
  - User: (organizationId, email) - partial where deletedAt IS NULL
  - Organization: (slug)

### T-002-04: Implement Multi-Tenancy Middleware
- [ ] Create `prisma/extensions/multi-tenancy.ts`
- [ ] Middleware adds `organizationId` filter to all queries
- [ ] Bypass for PLATFORM_ADMIN role
- [ ] Apply to: findMany, findFirst, findUnique, count, aggregate, groupBy
- [ ] Test: cross-org query returns empty

### T-002-05: Implement Soft Delete Middleware
- [ ] Create `prisma/extensions/soft-delete.ts`
- [ ] Add `deletedAt: null` filter to all read operations
- [ ] Override delete to update `deletedAt` instead
- [ ] Add `includeDeleted` option for admin queries
- [ ] Test: soft-deleted records excluded from default queries

### T-002-06: Decimal Precision Handling
- [ ] Define Decimal fields using Prisma Decimal type
- [ ] Create `src/lib/utils/decimal.ts` with:
  - `toDecimal(value: number | string): Decimal`
  - `add(a, b)`, `sub(a, b)`, `mul(a, b)`, `div(a, b)`
  - `formatPKR(value: Decimal): string` (PKR formatting)
- [ ] Unit tests for precision (no floating point errors)

### T-002-07: Create Migration & Seed
- [ ] Run `npx prisma migrate dev --name init_schema`
- [ ] Create `prisma/seed.ts` with:
  - Enum value verification
  - Demo organization (Society: "Bahria Town", Developer: "DHA")
  - Platform admin user
  - Sample projects, plots, documents
- [ ] Run `npx prisma db seed`

### T-002-08: Architecture Documentation
- [ ] Write `docs/architecture/overview.md` (system context, components, data flow)
- [ ] Write `docs/architecture/database.md` (ERD, tables, indexes)
- [ ] Write `docs/architecture/multi-tenancy.md` (isolation strategy)

### T-002-09: Validation Tests
- [ ] Unit: Decimal precision calculations
- [ ] Integration: Multi-tenancy isolation (cross-org returns empty)
- [ ] Integration: Soft delete behavior
- [ ] Integration: Full-text search on Project/Plot
- [ ] Integration: Cascade delete (org → projects → plots)
- [ ] E2E: Seed data creates valid records

### T-002-10: Code Quality Gates
- [ ] `npx prisma validate` passes
- [ ] `npx prisma generate` succeeds
- [ ] `npm run lint` passes
- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes (all new tests)