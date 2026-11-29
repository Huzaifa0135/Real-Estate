# Module 002: Architecture & Database Schema

## Overview
Define the complete system architecture, database schema, and data relationships for EasyProperty. This module establishes the foundational data model supporting all user roles, multi-tenancy, and core domain entities.

## Scope
- System architecture documentation (components, data flow, deployment)
- Complete Prisma schema with all models, enums, relations, and indexes
- Multi-tenancy strategy at database level
- Audit logging and soft-delete patterns
- Migration strategy and seed data

## Functional Requirements

### FR-001: Database Models
Implement the following core entities with proper relations:
- **User**: Authentication, profile, role, organization membership
- **Organization**: Multi-tenant container (Society/Developer/Agency/Govt)
- **Project**: Housing scheme within an organization
- **Plot**: Individual property unit within a project
- **Document**: Legal/approval documents linked to projects/plots
- **Enquiry**: Investor interest submissions
- **AuditLog**: Immutable action trail for compliance
- **Session/Account/Verification**: Better Auth integration

### FR-002: Enumerations
Define all domain enums:
- UserRole: VISITOR, INVESTOR, SOCIETY_MANAGER, ORG_STAFF, PLATFORM_ADMIN
- OrganizationType: SOCIETY, DEVELOPER, AGENCY, GOVERNMENT
- ProjectStatus: DRAFT, PENDING_APPROVAL, APPROVED, ACTIVE, COMPLETED, ARCHIVED
- PlotStatus: AVAILABLE, RESERVED, BOOKED, SOLD, UNDER_DISPUTE
- DocumentType: NOC, LAYOUT_PLAN, APPROVAL_LETTER, COMPLETION_CERT, OTHER
- EnquiryStatus: NEW, CONTACTED, QUALIFIED, CONVERTED, CLOSED
- AuditAction: CREATE, READ, UPDATE, DELETE, LOGIN, EXPORT, APPROVE, REJECT

### FR-003: Multi-Tenancy
- Organization-level data isolation enforced via Prisma middleware
- All queries automatically scoped to user's organizationId
- Platform Admin bypasses organization scope

### FR-004: Data Integrity
- Decimal type for all monetary fields (price, area, fees)
- Soft deletes via deletedAt timestamp
- Cascade rules: Organization → Projects → Plots → Documents/Enquiries
- Unique constraints on business keys (plotNumber per project, email per org)

### FR-005: Performance Indexes
- Composite indexes for common query patterns
- Full-text search on project/plot descriptions
- Partial indexes for status filtering

## Non-Functional Requirements

### NFR-001: Scalability
- Schema supports 100k+ plots, 10k+ projects, 1k+ organizations
- Partitioning strategy for AuditLog table

### NFR-002: Compliance
- AuditLog immutable (no UPDATE/DELETE)
- PII encryption at rest for sensitive fields
- GDPR-compliant data retention policies

### NFR-003: Extensibility
- JSON fields for flexible metadata (Project.features, Plot.attributes)
- Enum values extensible without migration

## Acceptance Criteria
- [ ] Prisma schema validates with `prisma validate`
- [ ] All relations resolve correctly
- [ ] Migration generates without errors
- [ ] Seed data creates all enum values and sample org
- [ ] Multi-tenancy middleware blocks cross-org access
- [ ] Decimal precision tests pass for monetary calculations
- [ ] Soft delete excludes records from default queries
- [ ] Full-text search indexes created