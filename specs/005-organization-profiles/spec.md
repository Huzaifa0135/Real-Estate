# Module 005: Organization Profiles

## Overview
Manage organization profiles for all types (Society, Developer, Agency, Government). Includes profile CRUD, verification workflow, public profile pages, and organization settings.

## Scope
- Organization profile management (create, read, update)
- Verification workflow with document upload
- Public organization profile pages
- Organization settings (branding, contact, preferences)
- Member management (invite, remove, role assignment)

## Functional Requirements

### FR-001: Organization CRUD
- Create organization (Platform Admin only)
- Read: Public profile (slug-based), Private detail (members)
- Update: Basic info, branding, contact, settings
- Soft delete: Platform Admin only

### FR-002: Verification Workflow
- Submit verification documents (NOC, registration certificate)
- Platform Admin reviews: Approve/Reject with notes
- Verified badge on public profile
- Verification expiry tracking (annual renewal)

### FR-003: Public Profile Page
- Route: `/organizations/[slug]`
- Sections: Hero (logo, name, type, verified badge), About, Projects, Contact, Reviews
- SEO meta tags, Open Graph, JSON-LD Organization schema
- Responsive design matching design system

### FR-004: Organization Settings
- Branding: Logo, primary color, favicon
- Contact: Address, phone, email, website, social links
- Preferences: Email notifications, public visibility, enquiry routing
- Domain: Custom subdomain (future)

### FR-005: Member Management
- Invite members by email with role (Manager, Staff)
- Accept invitation flow (email link → register/join)
- Role assignment: Manager (full), Staff (limited)
- Remove member (Manager/Admin only)
- Audit log for all member actions

## Non-Functional Requirements

### NFR-001: Security
- Organization-scoped API endpoints
- File upload validation (type, size, virus scan)
- Rate limiting on invitation emails

### NFR-002: Performance
- Public profile static generation (ISR 1 hour)
- Image optimization for logos
- Cached verification status

### NFR-003: Compliance
- Verification documents encrypted at rest
- Audit trail for all profile changes
- GDPR: Member data export/delete

## Acceptance Criteria
- [ ] Platform Admin can create organization
- [ ] Organization Manager can update profile
- [ ] Verification workflow: submit → review → approve/reject
- [ ] Public profile renders with SEO tags
- [ ] Member invitation email sent and accepted
- [ ] Role-based access enforced on all endpoints
- [ ] File uploads validated and stored securely
- [ ] All forms validated with Zod
- [ ] Tests: unit, integration, E2E pass