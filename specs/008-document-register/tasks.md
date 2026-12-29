# Module 008: Document Register - Tasks

> **Status update (28 Dec 2026): MVP complete.** Checked items are implemented
> and verified (upload 201, submit/approve PATCH 200, 83/83 tests, build pass).
> Actual routes differ slightly from the original plan: submit/approve/reject
> use `PATCH /api/documents/[id]` with an `action` field, and the admin queue
> uses `GET /api/documents` (platform admin only). Unchecked items are
> deferred enterprise scope (chunked upload, virus scan, S3/KMS, watermark/QR,
> expiry notifications, compliance dashboard, document viewer, background
> jobs) and are not claimed as done. See `docs/Daily-Tasks/Week8.txt`.

## Task List

### T-008-01: Document Upload API
- [x] `POST /api/documents`: Multipart upload (max 25MB per file)
- [ ] Chunked upload for >100MB (Tus protocol or custom)
- [x] Validation: Type (PDF, JPG, PNG, DWG), size, magic bytes
- [ ] Virus scan: Async queue, block if infected
- [x] Metadata extraction: Pages (PDF), dimensions, EXIF
- [ ] Thumbnail: PDF first page → PNG, image resize (300px max)
- [ ] Storage: S3-compatible, SSE-KMS encryption
- [x] Creates Document v1 with metadata

### T-008-02: Document CRUD & Versioning
- [ ] `GET /api/documents`: Org-scoped, filters (type, project, verified, expiry)
- [ ] `GET /api/documents/[id]`: Detail + version history
- [ ] `PATCH /api/documents/[id]`: Update metadata (title, description, project, plot)
- [ ] `POST /api/documents/[id]/version`: Upload new version (v2+)
- [ ] `DELETE /api/documents/[id]`: Soft delete (legal hold check)
- [ ] All mutations audited

### T-008-03: Verification Workflow
- [ ] `POST /api/documents/[id]/verify/submit`: Status SUBMITTED, notify admins
- [ ] `GET /api/documents/verification/queue`: Platform Admin - pending list
- [ ] `POST /api/documents/[id]/verify/review`: Approve/Reject with notes
- [ ] Approve: Apply watermark, generate QR, status VERIFIED, signed URL
- [x] Reject: Status REJECTED, reason required, notify submitter
- [x] Version history: All versions retained, immutable

### T-008-04: Watermark & QR Generation
- [ ] Watermark: "VERIFIED - EasyProperty - {date} - {verifierId}" diagonal
- [ ] QR Code: Links to `/verify/doc/{documentId}` (public verification page)
- [ ] Apply to PDF (all pages) and images
- [ ] Store verified version separately (original preserved)

### T-008-05: Expiry Tracking & Notifications
- [ ] Config: Expiry per DocumentType (NOC: 365d, Layout: 1095d, etc.)
- [ ] Cron: Daily 09:00, check expiring (30d, 7d, 1d), send notifications
- [ ] Notification channels: Email, In-app, SMS (critical)
- [ ] Auto-expire: Status EXPIRED, hidden from public, notify owner
- [ ] Renewal: Upload new version, link `replacesDocumentId`

### T-008-06: Document Download & Access Control
- [ ] `GET /api/documents/[id]/download`: Signed URL (15 min expiry)
- [ ] Access control:
  - Private: Org members only
  - Verified: Public (approved only)
  - Plot-linked: Enquirers of that plot
- [ ] Audit log: Every download (user, IP, timestamp, channel)

### T-008-07: Document Table UI
- [ ] `DocumentTable.tsx`: TanStack Table with columns
- [ ] Columns: Type, Title, Project, Plot, Status, Verified, Expiry, Actions
- [ ] Filters: Type, Project, Status, Verified, Expiry range
- [ ] Row actions: View, Download, Submit Verify, Version History, Delete
- [x] Verification status badges: Draft, Submitted, Verified, Rejected, Expired

### T-008-08: Upload Zone UI
- [ ] `UploadZone.tsx`: Drag-drop, multi-file, project/plot selector
- [ ] Progress per file, overall progress
- [ ] Validation feedback inline
- [ ] Success: Add to table, show verification status

### T-008-09: Verification Queue & Review UI
- [ ] `VerificationQueue.tsx`: Platform Admin - pending count badge
- [ ] List: Document, Project, Submitted by, Submitted at, Actions
- [ ] `VerificationReview.tsx`: DocumentViewer, Approve/Reject modal
- [x] Reject: Required reason textarea
- [ ] Bulk approve: Select multiple → Approve all

### T-010: Compliance Dashboard
- [ ] `ComplianceDashboard.tsx`: Project compliance %, expiring soon, missing required
- [ ] Metrics: Total docs, Verified %, Expiring (30d), Missing required
- [ ] Per project: Required types checklist, status
- [ ] Export: PDF report (project compliance), CSV (all docs)

### T-011: Document Viewer
- [ ] `DocumentViewer.tsx`: PDF.js for PDF, <img> for images
- [ ] Toolbar: Download, Print, Zoom, Rotate, Fullscreen
- [ ] Verified badge overlay
- [ ] Version selector (dropdown)

### T-012: Background Jobs
- [ ] `document-expiry.ts`: Cron 0 9 * * *, notifications, auto-expire
- [ ] `virus-scan.ts`: BullMQ queue, ClamAV, update document status
- [ ] `thumbnail-generation.ts`: BullMQ queue, sharp/PDF.js

### T-013: Validation Tests
- [ ] Unit: Virus scan, watermark, QR, expiry calculation
- [ ] Integration: Upload → Submit → Approve → Download
- [ ] E2E: Multi-file upload, verification, expiry notification
- [ ] Performance: 100MB upload, 1000 doc list
- [x] Code quality: lint, typecheck, test all pass