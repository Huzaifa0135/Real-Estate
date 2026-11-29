# Module 017: Notifications

## Overview
Multi-channel notification system for all user roles. Supports real-time in-app notifications, email, SMS, WhatsApp, and push notifications with preferences, templates, and delivery tracking.

## Scope
- Notification Center (in-app, real-time)
- Email notifications (transactional, marketing)
- SMS notifications (critical alerts)
- WhatsApp Business API (template messages)
- Push notifications (web, future mobile)
- Notification preferences per user
- Template management
- Delivery analytics

## Functional Requirements

### FR-001: In-App Notification Center
- Route: `/notifications` (bell icon in TopBar)
- Real-time: WebSocket/SSE for instant updates
- List: Unread badge, Filter (All/Unread/Type), Mark all read
- Types: Enquiry, Document, Project, System, Marketing
- Actions: View, Dismiss, Archive, Link to entity
- Grouping: By date, Collapsible threads
- Infinite scroll pagination

### FR-002: Email Notifications
- Provider: SendGrid / Resend / AWS SES
- Templates: React Email / MJML (responsive)
- Transactional: Enquiry received, Status change, Document verified, Reservation expiry, Password reset
- Digest: Daily/Weekly enquiry summary (optional)
- Unsubscribe: Per category, Global
- Tracking: Open, Click, Bounce, Complaint (webhooks)

### FR-003: SMS Notifications
- Provider: Twilio / Vonage / Local (Telenor, Jazz, Ufone)
- Critical only: OTP, Reservation confirmed, SLA breach, Payment due
- Template: Pre-approved by PTA (Pakistan)
- Opt-out: STOP keyword handling
- Delivery receipts: Webhook tracking

### FR-004: WhatsApp Business API
- Provider: Twilio / Gupshup / Wati
- Templates: Pre-approved by Meta
- Use cases: Enquiry acknowledgment, Document ready, Appointment reminder
- Interactive: Quick reply buttons (View Details, Reply)
- Session management: 24h customer care window

### FR-005: Push Notifications (Web)
- Service Worker: Register, Subscribe, VAPID keys
- Permission prompt: Contextual (after first enquiry)
- Payload: Title, Body, Icon, Actions, Data URL
- Background: Service worker handles click
- VAPID: Rotation schedule

### FR-006: Notification Preferences
- Per User: Channel enable/disable per notification type
- Per Organization: Default preferences for new members
- Quiet Hours: Timezone-aware, configurable
- Frequency: Immediate, Hourly digest, Daily digest
- Granular: Project-level opt-out (future)

### FR-007: Template Management
- Admin UI: `/admin/notifications/templates`
- Variables: {{userName}}, {{projectName}}, {{plotNumber}}, {{actionUrl}}
- Preview: Render with sample data
- Versioning: Active, Draft, Archived
- Localization: English, Urdu (future)

### FR-008: Delivery Analytics
- Dashboard: `/admin/notifications/analytics`
- Metrics: Sent, Delivered, Opened, Clicked, Failed, Unsubscribed
- By: Channel, Template, Organization, Date
- Alerts: Delivery rate drop > 10%, Bounce rate > 5%
- Export: CSV for campaign analysis

## Non-Functional Requirements

### NFR-001: Reliability
- At-least-once delivery (idempotent consumers)
- Retry: Exponential backoff (max 3), Dead letter queue
- Circuit breaker: Provider failures
- Fallback: Email → SMS → Push

### NFR-002: Performance
- In-app: < 100ms latency (WebSocket)
- Email/SMS/WhatsApp: Async (BullMQ/Redis queue)
- Batch: Digest emails batched hourly
- Scale: 1M+ notifications/day

### NFR-003: Compliance
- PTA SMS regulations
- Meta WhatsApp policies
- PECR/GDPR: Consent, Unsubscribe, Data retention
- Audit: Every notification logged (recipient, channel, status)

## Acceptance Criteria
- [ ] In-app center real-time updates
- [ ] Email templates render correctly
- [ ] SMS delivered with tracking
- [ ] WhatsApp templates work
- [ ] Push notifications received
- [ ] Preferences enforced per channel
- [ ] Template management UI functional
- [ ] Analytics dashboard accurate
- [ ] All channels audited
- [ ] Tests pass