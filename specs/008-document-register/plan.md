# Module 008: Document Register - Implementation Plan

## Technical Approach
Build on Module 002, 005, 006. Implement document upload, verification workflow, expiry tracking, and compliance reporting.

## Architecture Components

### 1. API Routes (`src/app/api/documents/`)
- `GET /api/documents`: List (org-scoped, filters: type, project, verified, expiry)
- `GET /api/documents/[id]`: Detail with version history, verification log
- `POST /api/documents`: Upload (multipart, creates v1)
- `PATCH /api/documents/[id]`: Update metadata, new version
- `POST /api/documents/[id]/verify/submit`: Submit for verification
- `POST /api/documents/[id]/verify/review`: Approve/Reject (Platform Admin)
- `GET /api/documents/[id]/download`: Signed URL (tracked)
- `DELETE /api/documents/[id]`: Soft delete (with legal hold check)

### 2. Upload Service (`src/lib/upload/documents.ts`)
- Chunked upload for large files (>100MB)
- Virus scan (ClamAV via Lambda/Container)
- Metadata extraction: PDF pages, dimensions, EXIF
- Thumbnail generation (PDF first page, image resize)
- Storage: S3-compatible, encryption at rest

### 3. Verification Service (`src/lib/services/document-verification.ts`)
- State machine: DRAFT → SUBMITTED → IN_REVIEW → VERIFIED/REJECTED
- Watermark on verification: "VERIFIED - EasyProperty - {date} - {verifierId}"
- QR code on verified docs: Links to verification page
- Version history immutable

### 4. Expiry Service (`src/lib/services/document-expiry.ts`)
- Configurable expiry per DocumentType (NOC: 1yr, Layout: 3yr, etc.)
- Notification cron: 30d, 7d, 1d before expiry
- Auto-hide expired from public
- Renewal: Upload new version, link to expired

### 5. UI Components (`src/components/documents/`)
- `DocumentTable.tsx`: List with filters, verification status badges
- `UploadZone.tsx`: Drag-drop, multi-file, progress, project/plot selector
- `VerificationQueue.tsx`: Platform Admin - pending review list
- `VerificationReview.tsx`: Document viewer, approve/reject with notes
- `ComplianceDashboard.tsx`: Project compliance %, expiring soon, missing required
- `DocumentViewer.tsx`: PDF.js viewer, download with tracking

### 6. Background Jobs (`src/lib/jobs/`)
- `document-expiry.ts`: Daily cron, send notifications, auto-expire
- `virus-scan.ts`: Async queue processing
- `thumbnail-generation.ts`: Async queue

## Implementation Sequence

### Phase 1: Upload & Storage (Day 1-2)
1. Multipart upload API with chunking
2. Virus scan integration
3. Metadata extraction, thumbnails
4. S3 storage with encryption

### Phase 2: Verification Workflow (Day 2-3)
1. Submit for verification API
2. Platform Admin review queue
3. Approve/Reject with watermark + QR
4. Version history

### Phase 3: Expiry & Compliance (Day 3)
1. Expiry configuration per type
2. Notification cron (30/7/1 days)
3. Compliance dashboard
4. Renewal workflow

### Phase 4: UI & Testing (Day 4)
1. Document table, upload zone, viewer
2. Verification queue UI
3. Compliance dashboard with export
4. Tests: Upload, verification, expiry, compliance

## Dependencies
- Module 002: Database (Document model)
- Module 005: Organizations (org-scoped)
- Module 006: Projects (project-scoped)

## Risk Mitigation
- **Large files**: Chunked upload, streaming to S3
- **Virus scan latency**: Async, don't block upload confirmation
- **Verification audit**: Immutable log, watermark proves authenticity

## Output Artifacts
- API routes in `src/app/api/documents/`
- Upload service in `src/lib/upload/documents.ts`
- Services in `src/lib/services/document-verification.ts`, `document-expiry.ts`
- Components in `src/components/documents/`
- Jobs in `src/lib/jobs/`