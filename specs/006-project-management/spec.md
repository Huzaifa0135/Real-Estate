# Module 006: Project Management

## Overview
Full lifecycle management of housing projects within organizations. Supports project creation, approval workflow, status transitions, and project-level settings.

## Scope
- Project CRUD (Society Manager, Org Staff, Platform Admin)
- Approval workflow (Draft → Pending Approval → Approved → Active)
- Project settings (pricing, possession, features, documents)
- Project analytics dashboard
- Bulk operations (status change, document assignment)

## Functional Requirements

### FR-001: Project CRUD
- Create: Name, description, location, coordinates, total area, project type
- Read: List (paginated, filtered), Detail (with plots, documents, stats)
- Update: All fields except organizationId, slug
- Status transitions: Enforced workflow with audit trail
- Soft delete: Archive instead of delete

### FR-002: Approval Workflow
- Draft: Internal editing only
- Pending Approval: Submitted to Platform Admin
- Approved: Platform Admin approves, sets approvedAt, approvedBy
- Active: Open for sales/enquiries
- Completed: All plots sold, possession handed over
- Archived: Hidden from public directory

### FR-003: Project Settings
- Pricing: Min/max price, price per sq ft/yard/marla
- Possession: Expected date, possession policy
- Features: JSON array (gated, park, mosque, school, hospital, etc.)
- Documents: Link approval documents (NOC, layout plan)
- Media: Gallery images, video tour URL

### FR-004: Project Analytics
- Total plots, available/reserved/booked/sold counts
- Enquiry count, conversion rate
- Price trend (min/avg/max over time)
- Document compliance status
- Export to CSV/PDF

### FR-005: Bulk Operations
- Multi-select projects for status change
- Bulk document assignment
- Bulk feature updates
- Platform Admin only for cross-org operations

## Non-Functional Requirements

### NFR-001: Data Integrity
- Slug uniqueness per organization
- Coordinate validation (lat/lng bounds for Pakistan)
- Price range validation (min ≤ max)
- Status transition validation (no invalid jumps)

### NFR-002: Performance
- Project list: Server-side pagination, filtering, sorting
- Detail page: Parallel data fetching (plots, documents, stats)
- ISR for public project pages (revalidate 30 min)

### NFR-003: Accessibility
- Form labels, error messages, keyboard navigation
- Status badges with color + text
- Table: sortable, filterable, screen reader friendly

## Acceptance Criteria
- [ ] Project creation with all required fields
- [ ] Status workflow enforced (no Draft → Active directly)
- [ ] Approval workflow with Platform Admin action
- [ ] Project detail shows plots, documents, enquiries
- [ ] Analytics dashboard loads < 2s
- [ ] Bulk operations work for 50+ projects
- [ ] Public project page SEO optimized
- [ ] All mutations audited
- [ ] Tests pass: unit, integration, E2E