# Module 015: Admin Moderation

## Overview
Platform Admin interface for moderating organizations, users, content, and system-wide settings. Includes approval workflows, audit log viewer, and system health monitoring.

## Scope
- Organization verification queue
- User management (roles, status, impersonation)
- Content moderation (projects, documents, reviews)
- Audit log viewer with filters
- System settings (rates, features, integrations)
- Platform analytics

## Functional Requirements

### FR-001: Organization Verification
- Queue: `/admin/organizations/verification`
- List: Pending, Approved, Rejected tabs
- Detail: Documents, History, Actions
- Actions: Approve (with notes), Reject (with reason), Request Changes
- Bulk Approve/Reject with CSV reason export
- Verification expiry tracking (annual renewal)

### FR-002: User Management
- List: All users, filter by Role, Organization, Status
- Detail: Profile, Sessions, Activity, Permissions
- Actions: Suspend/Activate, Role Change, Force Password Reset
- Impersonation: "Login as User" (audited, time-limited)
- Invite Platform Admin (existing user only)
- Export: User list CSV

### FR-003: Content Moderation
- Project Moderation: Flagged projects, Inappropriate content
- Document Moderation: Unverified, Expired, Flagged
- Review Moderation: User-submitted reviews (future)
- Actions: Hide, Delete, Restore, Ban Organization
- Appeal Process: Organization can appeal (logged)

### FR-004: Audit Log Viewer
- Route: `/admin/audit`
- Filters: Date Range, Organization, User, Action, Entity Type
- Search: Entity ID, IP Address, Description
- Export: CSV (filtered results), PDF (summary)
- Real-time tail: Latest 100 entries auto-refresh
- Retention: 7 years, archive to cold storage

### FR-005: System Settings
- Rate Configuration: Mortgage rates, Stamp duty rates (per province)
- Feature Flags: Enable/disable modules per org type
- Integration Keys: Email (SendGrid), SMS (Twilio), Maps, Storage
- Email Templates: Verification, Enquiry, Notification
- Maintenance Mode: Toggle with message
- API Rate Limits: Global and per-organization

### FR-006: Platform Analytics
- Overview: Organizations, Users, Projects, Plots, Enquiries
- Growth: MoM charts for all entities
- Health: API latency, Error rates, Queue depths
- Revenue: Platform fees (future)
- Export: Executive summary PDF

## Non-Functional Requirements

### NFR-001: Security
- Platform Admin only (server-enforced)
- All actions audited with reason field
- Impersonation: MFA required, max 30 min, full audit
- Settings changes: Two-person approval (future)

### NFR-002: Performance
- Audit log: Indexed queries, cursor pagination
- Analytics: Pre-aggregated materialized views
- Settings: Cached, invalidated on change

### NFR-003: Reliability
- Rate config changes: Versioned, rollback capability
- Feature flags: Instant propagation
- Maintenance mode: Graceful draining

## Acceptance Criteria
- [ ] Verification queue with all actions
- [ ] User management with impersonation
- [ ] Content moderation workflow
- [ ] Audit log filters and export
- [ ] System settings persisted
- [ ] Analytics dashboard loads < 3s
- [ ] All admin actions audited
- [ ] Tests pass