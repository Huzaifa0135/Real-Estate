# Module 006: Project Management - Tasks

## Task List

### T-006-01: Project CRUD API
- [ ] `GET /api/projects`: Paginated list, filters (status, city, date), sorting
- [ ] `GET /api/projects/[id]`: Detail with related counts (plots, documents, enquiries)
- [ ] `POST /api/projects`: Create with Zod validation (all fields)
- [ ] `PATCH /api/projects/[id]`: Update (exclude orgId, slug)
- [ ] `DELETE /api/projects/[id]`: Soft delete (archive)
- [ ] Organization-scoped middleware enforced

### T-006-02: Status Workflow & Approval
- [ ] State machine: DRAFT → PENDING_APPROVAL → APPROVED → ACTIVE → COMPLETED → ARCHIVED
- [ ] `POST /api/projects/[id]/status`: Validate transition, audit
- [ ] `POST /api/projects/[id]/approve`: Platform Admin approve/reject
- [ ] Approval sets: approvedAt, approvedBy, status=APPROVED
- [ ] Invalid transitions return 400 with allowed transitions

### T-006-03: Bulk Operations API
- [ ] `POST /api/projects/bulk/status`: Array of IDs + new status
- [ ] `POST /api/projects/bulk/documents`: Assign document IDs
- [ ] `POST /api/projects/bulk/features`: Update features JSON
- [ ] Platform Admin only for cross-org bulk ops
- [ ] Transaction: All succeed or all fail

### T-006-04: Project List UI
- [ ] `ProjectList.tsx`: TanStack Table with columns, sorting, filtering
- [ ] Filters: Status (multi), City, Date range, Search
- [ ] Bulk actions toolbar: Status change, Export, Delete
- [ ] Row actions: Edit, Status, Analytics, Archive
- [ ] Virtualized for 1000+ rows

### T-006-05: Project Form (Create/Edit)
- [ ] `ProjectForm.tsx`: Multi-step drawer (Basic, Location, Pricing, Features, Documents)
- [ ] Step 1: Name, Description, Type, Status
- [ ] Step 2: Location (city, province, coordinates with map picker), Total area
- [ ] Step 3: Pricing (min/max, per unit), Possession date
- [ ] Step 4: Features (checkbox grid), Gallery images
- [ ] Step 5: Document links (NOC, Layout, Approval)
- [ ] Validation per step, auto-save draft

### T-006-06: Project Detail & Analytics
- [ ] `ProjectDetail.tsx`: Tabs (Overview, Plots, Documents, Analytics, Settings)
- [ ] Overview: Key stats, description, location map, gallery
- [ ] Plots: Summary cards + link to plot inventory
- [ ] Documents: Verified only, download with tracking
- [ ] Analytics: Plot status distribution, Enquiry trend, Price trend charts
- [ ] Settings: Status, Features, Pricing inline edit

### T-006-07: Public Project Page
- [ ] `src/app/projects/[slug]/page.tsx`: Server component, ISR 30 min
- [ ] SEO: Title, Description, OG, Twitter, JSON-LD RealEstateListing
- [ ] Hero: Gallery, Key stats (Price, Area, Plots, Possession)
- [ ] Tabs: Overview, Plots (availability), Documents (verified), Location
- [ ] CTA: "Submit Enquiry" → Auth redirect if needed

### T-006-08: Project Service & Validation
- [ ] `src/lib/services/projects.ts`:
  - `generateSlug(name, orgId)`: Unique slug with suffix
  - `validateTransition(current, next)`: Returns boolean + allowed
  - `validateCoordinates(lat, lng)`: Pakistan bounds
  - `validatePriceRange(min, max)`: Min ≤ max, positive
  - `aggregateAnalytics(projectId)`: Returns stats for dashboard

### T-006-09: Validation Tests
- [ ] Unit: Status transitions, slug generation, coordinate validation
- [ ] Integration: CRUD API, approval workflow, bulk ops
- [ ] E2E: Create → Submit approval → Approve → Activate → Complete
- [ ] Public page: SEO tags, ISR, Enquiry CTA
- [ ] Performance: List 1000 projects < 500ms, Detail < 800ms
- [ ] Code quality: lint, typecheck, test all pass