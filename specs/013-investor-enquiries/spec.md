# Module 013: Investor Enquiries

## Overview
End-to-end enquiry management for investors and society/organization staff. Includes enquiry submission, assignment, communication thread, status tracking, and conversion analytics.

## Scope
- Public enquiry submission (project/plot specific)
- Enquiry dashboard for staff (kanban/list)
- Communication thread (internal notes, email, SMS, WhatsApp)
- Status workflow (New → Contacted → Qualified → Converted/Closed)
- Enquiry assignment and SLA tracking
- Conversion analytics and reporting

## Functional Requirements

### FR-001: Enquiry Submission
- From project detail: "Submit Enquiry" modal
- From plot detail: Pre-filled plot context
- Fields: Name, Email, Phone, Message, Budget Range, Preferred Size, Timeline
- reCAPTCHA v3 (invisible)
- Auto-create lead in CRM (webhook)
- Confirmation email + SMS to enquirer
- Notification to assigned staff

### FR-002: Staff Enquiry Dashboard
- Route: `/dashboard/society/enquiries` or `/dashboard/organization/enquiries`
- Views: Kanban (by status), List (table), Calendar (follow-ups)
- Filters: Status, Assigned To, Date Range, Project, Source
- Bulk actions: Assign, Status Change, Export, Add Note
- Real-time updates (WebSocket/SSE)

### FR-003: Enquiry Detail & Communication
- Thread view: Enquirer messages, Staff replies, Internal notes
- Communication channels:
  - Email: Template-based, tracked opens/clicks
  - SMS: Twilio/Vonage integration
  - WhatsApp: Business API (template messages)
  - Call: Log call notes, recording link
- Internal notes: @mention staff, markdown support
- Attachments: Drag-drop, preview

### FR-004: Status Workflow & SLA
- Statuses: NEW → CONTACTED → QUALIFIED → CONVERTED / CLOSED
- SLA: First response < 2h (business hours), Follow-up < 24h
- SLA breach alerts: Email + Dashboard badge
- Auto-escalation: Unassigned > 1h → Manager
- Status change requires note (mandatory field)

### FR-005: Conversion Analytics
- Funnel: Submitted → Contacted → Qualified → Converted
- Metrics: Conversion rate, Avg response time, Source performance
- Cohort analysis: Monthly cohorts
- Export: CSV, PDF report
- Dashboard: `/dashboard/society/analytics/enquiries`

## Non-Functional Requirements

### NFR-001: Security
- Enquiry data: PII encrypted at rest
- Communication logs: Immutable
- Access: Organization-scoped only
- GDPR: Enquirer data export/delete

### NFR-002: Performance
- Dashboard loads < 1s (10k enquiries)
- Real-time updates < 500ms latency
- Email/SMS async (background jobs)

### NFR-003: Reliability
- Email delivery: Retry with exponential backoff
- SMS/WhatsApp: Fallback providers
- Idempotent webhook handlers

## Acceptance Criteria
- [ ] Public enquiry submission works
- [ ] Staff dashboard shows real-time updates
- [ ] Communication thread complete
- [ ] SLA tracking with alerts
- [ ] Conversion funnel accurate
- [ ] Email/SMS/WhatsApp integration works
- [ ] All actions audited
- [ ] Tests pass