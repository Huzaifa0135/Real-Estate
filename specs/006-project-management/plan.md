# Module 006: Project Management - Implementation Plan

## Technical Approach
Build on Module 002 (Database) and Module 005 (Organizations). Implement project lifecycle with approval workflow.

## Architecture Components

### 1. API Routes (`src/app/api/projects/`)
- `GET /api/projects`: List (paginated, filtered, sorted) - Org scoped
- `GET /api/projects/[id]`: Detail with plots, documents, stats
- `POST /api/projects`: Create (Manager/Staff)
- `PATCH /api/projects/[id]`: Update (Manager/Staff)
- `POST /api/projects/[id]/status`: Status transition (validated)
- `POST /api/projects/[id]/approve`: Approve/Reject (Platform Admin)
- `DELETE /api/projects/[id]`: Archive (soft delete)

### 2. Bulk Operations API (`src/app/api/projects/bulk/`)
- `POST /api/projects/bulk/status`: Multi-status change
- `POST /api/projects/bulk/documents`: Assign documents
- `POST /api/projects/bulk/features`: Update features

### 3. UI Components (`src/components/projects/`)
- `ProjectList.tsx`: Table with filters, inline actions
- `ProjectForm.tsx`: Create/Edit drawer (multi-step)
- `ProjectDetail.tsx`: Tabs (Overview, Plots, Documents, Analytics, Settings)
- `ProjectAnalytics.tsx`: Charts (plots, enquiries, price trend)
- `StatusTransition.tsx`: Workflow visualization, validation
- `BulkActionsToolbar.tsx`: Multi-select actions

### 4. Project Service (`src/lib/services/projects.ts`)
- Status transition validation (state machine)
- Slug generation/uniqueness
- Coordinate validation (Pakistan bounds)
- Price range validation
- Analytics aggregation queries

### 5. Public Project Page (`src/app/projects/[slug]/`)
- Server component with ISR (30 min)
- SEO: JSON-LD RealEstateListing
- Tabs: Overview, Plots, Documents, Location
- CTA: Submit Enquiry (auth redirect)

## Implementation Sequence

### Phase 1: API & Service (Day 1-2)
1. CRUD API routes with validation
2. Status transition state machine
3. Approval workflow endpoints
4. Bulk operations endpoints
5. Analytics aggregation queries

### Phase 2: Management UI (Day 2-3)
1. Project list with table, filters, bulk actions
2. Create/Edit form (multi-step: Basic, Location, Pricing, Features, Documents)
3. Project detail with tabs
4. Status transition component

### Phase 3: Public Page & Analytics (Day 3)
1. Public project page with ISR
2. SEO structured data
3. Analytics dashboard with charts
4. Export functionality

### Phase 4: Testing (Day 4)
1. Unit: Status transitions, validation, slug generation
2. Integration: API, approval workflow
3. E2E: Create project → submit approval → approve → activate
4. Performance: List 1000 projects, detail page load

## Dependencies
- Module 002: Database (Project, Plot, Document models)
- Module 003: App Foundation (layouts, API patterns)
- Module 005: Organizations (org-scoped queries)

## Risk Mitigation
- **Status workflow**: Explicit state machine, no invalid transitions
- **Slug conflicts**: Auto-generate with suffix, check uniqueness
- **Large project lists**: Server-side pagination, virtualized table

## Output Artifacts
- API routes in `src/app/api/projects/`
- Components in `src/components/projects/`
- Service in `src/lib/services/projects.ts`
- Public page in `src/app/projects/[slug]/`
- Charts using Recharts/Chart.js