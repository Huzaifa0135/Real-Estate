# Module 014: Society Dashboard

## Overview
Comprehensive dashboard for Society Managers to manage projects, plots, enquiries, documents, and analytics within their organization.

## Scope
- Executive dashboard (KPIs, charts, alerts)
- Project management (CRUD, status, analytics)
- Plot inventory (availability, reservations, bulk ops)
- Enquiry management (kanban, communication, SLA)
- Document register (upload, verification, compliance)
- Team management (invite, roles, activity)
- Reports & exports

## Functional Requirements

### FR-001: Executive Dashboard
- Route: `/dashboard/society`
- KPI Cards: Total Projects, Active Plots, Available Plots, Enquiries (New/Total), Conversion Rate, Document Compliance %
- Charts: Enquiry trend (30d), Plot status distribution, Project progress, Revenue pipeline
- Alerts: Expiring documents, SLA breaches, Low availability blocks
- Quick Actions: Create Project, Upload Document, Invite Member

### FR-002: Project Management Section
- List: Table with inline actions (Edit, Status, Analytics, Delete)
- Create/Edit: Modal or drawer with all fields
- Project Analytics: Drill-down from dashboard
- Bulk Status Change: Multi-select → Change Status
- Archive/Restore: Soft delete with confirmation

### FR-003: Plot Inventory Section
- Availability Heatmap: Visual grid by block/sector
- Plot Table: Virtualized, filters (block, status, size, price)
- Inline Edit: Price, Status, Attributes
- Bulk Import: CSV/Excel with validation preview
- Reservation Management: View/Extend/Release reservations
- Waitlist: Notify interested buyers

### FR-004: Enquiry Management Section
- Kanban Board: Columns = Statuses
- Draggable cards between columns (status change)
- Card preview: Enquirer info, budget, last contact
- Click → Detail drawer with communication thread
- SLA Indicators: Green/Yellow/Red on cards
- Bulk Assign: Select multiple → Assign to staff

### FR-005: Document Register Section
- Document Table: Project, Type, Status, Expiry, Verified
- Upload Zone: Multi-file, project/plot selector
- Verification Queue: Pending review count badge
- Compliance Report: Generate PDF per project
- Expiry Calendar: Monthly view with alerts

### FR-006: Team Management
- Members Table: Name, Role, Status, Last Active, Actions
- Invite Modal: Email, Role (Manager/Staff), Projects access
- Role Change: Confirmation required
- Remove Member: Transfer owned items first
- Activity Log: Per member audit trail

### FR-007: Reports & Exports
- Project Portfolio Report
- Plot Availability Report
- Enquiry Conversion Report
- Document Compliance Report
- Custom Date Range, Format (PDF/Excel/CSV)
- Scheduled Reports: Email delivery (weekly/monthly)

## Non-Functional Requirements

### NFR-001: Performance
- Dashboard loads < 2s (all widgets parallel)
- Virtualized tables for 10k+ rows
- Charts: Lazy load, memoized data
- Real-time updates via SSE

### NFR-002: Usability
- Responsive: Desktop sidebar, Mobile bottom nav
- Keyboard shortcuts: N=New Project, E=Enquiries, P=Plots
- Command palette (Cmd+K) for quick navigation
- Undo toast for destructive actions

### NFR-003: Security
- All data organization-scoped
- Role-based UI hiding (Staff sees subset)
- Audit log for all mutations

## Acceptance Criteria
- [ ] Executive dashboard shows real-time KPIs
- [ ] All sections functional with CRUD
- [ ] Heatmap renders 5000+ plots
- [ ] Kanban drag-drop works
- [ ] Reports generate < 10s
- [ ] Team management with invitations
- [ ] Mobile responsive
- [ ] Tests pass