# Module 005: Organization Profiles - Implementation Plan

## Technical Approach
Build on Module 002 (Database) and Module 003 (App Foundation). Implement organization-scoped CRUD with verification workflow.

## Architecture Components

### 1. API Routes (`src/app/api/organizations/`)
- `GET /api/organizations`: List (paginated, filtered) - Public/Admin
- `GET /api/organizations/[slug]`: Public profile
- `GET /api/organizations/[id]`: Private detail (members, settings)
- `POST /api/organizations`: Create (Platform Admin)
- `PATCH /api/organizations/[id]`: Update (Manager/Admin)
- `DELETE /api/organizations/[id]`: Soft delete (Platform Admin)
- `POST /api/organizations/[id]/verify`: Submit verification
- `POST /api/organizations/[id]/verify/review`: Approve/Reject (Platform Admin)

### 2. Member Management API (`src/app/api/organizations/[id]/members/`)
- `GET`: List members with roles
- `POST`: Invite member (email, role)
- `PATCH /[userId]`: Update role
- `DELETE /[userId]`: Remove member
- `POST /invitations/[token]/accept`: Accept invitation

### 3. UI Components (`src/components/organizations/`)
- `OrganizationForm.tsx`: Create/Edit form with Zod validation
- `OrganizationProfile.tsx`: Public profile page
- `OrganizationSettings.tsx`: Settings tabs (Branding, Contact, Preferences)
- `VerificationWorkflow.tsx`: Submit/Review UI
- `MemberManagement.tsx`: Table with invite, role change, remove
- `InvitationAccept.tsx`: Accept invitation page

### 4. File Upload (`src/lib/upload/`)
- `document-upload.ts`: Handles verification docs
- Validation: PDF/JPG/PNG, max 10MB
- Storage: S3-compatible with signed URLs
- Virus scan integration

### 5. Verification Service (`src/lib/services/verification.ts`)
- Status machine: PENDING → IN_REVIEW → APPROVED/REJECTED
- Email notifications on status change
- Expiry tracking: Annual renewal cron job

## Implementation Sequence

### Phase 1: API & Database (Day 1-2)
1. Create API routes with Zod validation
2. Implement organization-scoped middleware
3. Member invitation flow with email
4. Verification submission/review endpoints

### Phase 2: UI Components (Day 2-3)
1. Public profile page with SEO
2. Settings forms (Branding, Contact, Preferences)
3. Verification workflow UI
4. Member management table

### Phase 3: File Upload & Verification (Day 3)
1. Document upload with validation
2. Verification status machine
3. Email notifications
4. Expiry tracking cron

### Phase 4: Testing & Polish (Day 4)
1. Unit: Validation, verification logic
2. Integration: API endpoints, member flow
3. E2E: Create org → verify → invite member
4. Accessibility audit

## Dependencies
- Module 002: Database (Organization model)
- Module 003: App Foundation (layouts, auth, API patterns)
- Module 004: Authentication (session, roles)

## Risk Mitigation
- **Verification complexity**: State machine with clear transitions
- **File upload security**: Validation, virus scan, signed URLs
- **Multi-tenancy**: Enforce orgId in all queries

## Output Artifacts
- API routes in `src/app/api/organizations/`
- Components in `src/components/organizations/`
- Services in `src/lib/services/verification.ts`
- Upload utils in `src/lib/upload/`
- Email templates in `src/lib/email/templates/`