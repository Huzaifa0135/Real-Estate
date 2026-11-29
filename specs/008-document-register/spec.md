# Module 008: Document Register

## Overview
Centralized document management for projects and plots. Supports document upload, verification, versioning, expiry tracking, and compliance reporting.

## Scope
- Document upload (multi-file, drag-drop)
- Document types: NOC, Layout Plan, Approval Letter, Completion Cert, Other
- Verification workflow (Org Staff → Platform Admin)
- Expiry tracking with notifications
- Version control and audit trail
- Public document access (approved only)

## Functional Requirements

### FR-001: Document Upload
- Multi-file drag-drop zone
- File types: PDF, JPG, PNG, DWG (max 25MB)
- Metadata: Type, title, description, related project/plot
- Auto-extract: File size, MIME type, page count (PDF)
- Virus scan integration (ClamAV or cloud)

### FR-002: Document Verification
- Org Staff submits for verification
- Platform Admin reviews: Approve/Reject/Request Changes
- Verified documents: Signed URL, watermark, QR code
- Rejection requires reason (visible to submitter)
- Version history: All versions retained

### FR-003: Expiry Tracking
- Expiry date per document (configurable per type)
- Automated notifications: 30d, 7d, 1d before expiry
- Expired documents: Flagged, hidden from public
- Renewal workflow: Upload new version, link to old

### FR-004: Document Access Control
- Private: Organization members only
- Verified: Public access (approved documents only)
- Plot-specific: Linked plot enquirers can view
- Download tracking: Audit log every access

### FR-005: Compliance Dashboard
- Document compliance % per project
- Expiring soon (30 days) list
- Missing required documents per project
- Export compliance report (PDF/Excel)

## Non-Functional Requirements

### NFR-001: Security
- Signed URLs with expiry (15 min)
- Encryption at rest (S3 SSE-KMS or equivalent)
- Watermark on verified docs: "VERIFIED - EasyProperty - [date]"
- Access logged with user, IP, timestamp

### NFR-002: Performance
- Chunked upload for large files
- Thumbnail generation (PDF first page)
- CDN for verified document delivery
- Background processing for virus scan

### NFR-003: Compliance
- Immutable audit trail
- Retention policy: 7 years post-expiry
- GDPR: Document deletion on request (with legal hold check)

## Acceptance Criteria
- [ ] Multi-file upload with progress
- [ ] Verification workflow end-to-end
- [ ] Expiry notifications sent on schedule
- [ ] Public access only for verified docs
- [ ] Compliance dashboard accurate
- [ ] Virus scan blocks infected files
- [ ] Watermark applied on verification
- [ ] All actions audited
- [ ] Tests pass