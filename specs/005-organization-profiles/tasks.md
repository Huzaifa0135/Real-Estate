# Module 005: Organization Profiles - Tasks

## Task List

### T-005-01: API Routes - Organization CRUD
- [ ] `GET /api/organizations`: List with pagination, filters (type, verified, city)
- [ ] `GET /api/organizations/[slug]`: Public profile with projects
- [ ] `GET /api/organizations/[id]`: Private detail (members, settings, verification)
- [ ] `POST /api/organizations`: Create (Platform Admin only)
- [ ] `PATCH /api/organizations/[id]`: Update (Manager/Admin)
- [ ] `DELETE /api/organizations/[id]`: Soft delete (Platform Admin)
- [ ] All routes: Zod validation, organization-scoped, audited

### T-005-02: API Routes - Verification Workflow
- [ ] `POST /api/organizations/[id]/verify`: Submit documents
- [ ] `GET /api/organizations/[id]/verify`: Get verification status/history
- [ ] `POST /api/organizations/[id]/verify/review`: Approve/Reject (Platform Admin)
- [ ] Email notifications on submit, approve, reject
- [ ] Verification expiry: Annual renewal tracking

### T-005-03: API Routes - Member Management
- [ ] `GET /api/organizations/[id]/members`: List with roles
- [ ] `POST /api/organizations/[id]/members/invite`: Invite by email + role
- [ ] `PATCH /api/organizations/[id]/members/[userId]`: Update role
- [ ] `DELETE /api/organizations/[id]/members/[userId]`: Remove member
- [ ] `POST /api/invitations/[token]/accept`: Accept invitation flow

### T-005-04: Public Profile Page
- [ ] Route: `/organizations/[slug]` (public)
- [ ] `OrganizationProfile.tsx`: Hero, About, Projects grid, Contact, Reviews
- [ ] SEO: Meta tags, OG, JSON-LD Organization schema
- [ ] Verified badge display
- [ ] ISR: Revalidate 1 hour

### T-005-05: Organization Settings UI
- [ ] Route: `/dashboard/society/settings` or `/dashboard/organization/settings`
- [ ] `OrganizationSettings.tsx`: Tabs (Branding, Contact, Preferences, Domain)
- [ ] Branding: Logo upload, primary color picker, favicon
- [ ] Contact: Address, phone, email, website, social links
- [ ] Preferences: Email notifications, public visibility, enquiry routing

### T-005-06: Verification Workflow UI
- [ ] `VerificationSubmit.tsx`: Document upload zone, form
- [ ] `VerificationReview.tsx`: Platform Admin - list, detail, approve/reject
- [ ] Status badges: Pending, In Review, Approved, Rejected, Expired
- [ ] Rejection reason modal (required)

### T-005-07: Member Management UI
- [ ] `MemberManagement.tsx`: Table (Name, Role, Status, Joined, Actions)
- [ ] Invite Modal: Email, Role select, Project access (checkboxes)
- [ ] Role change confirmation
- [ ] Remove member: Transfer ownership check

### T-005-08: File Upload & Storage
- [ ] `src/lib/upload/document-upload.ts`: Validation, signed URLs
- [ ] Accepted types: PDF, JPG, PNG (max 10MB)
- [ ] Virus scan integration (ClamAV or cloud API)
- [ ] Encryption at rest (S3 SSE-KMS)
- [ ] Thumbnail generation for images

### T-005-09: Verification Service & Cron
- [ ] `src/lib/services/verification.ts`: State machine, transitions
- [ ] Email templates: Submitted, Approved, Rejected, Renewal Reminder
- [ ] Cron job: Daily check for expiring verifications (30d, 7d, 1d)
- [ ] Auto-expire: Set status to EXPIRED after date

### T-010: Validation Tests
- [ ] Unit: Zod schemas, verification state machine
- [ ] Integration: API CRUD, member invite/accept
- [ ] Integration: Verification workflow end-to-end
- [ ] E2E: Create org → submit verify → approve → invite member
- [ ] Accessibility: Profile page, settings forms
- [ ] Code quality: lint, typecheck, test all pass