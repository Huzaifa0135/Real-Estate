# Module 007: Plot Inventory - Implementation Plan

## Technical Approach
Build on Module 006 (Projects). Implement plot lifecycle with status management, bulk import, and availability tracking.

## Architecture Components

### 1. API Routes (`src/app/api/plots/`)
- `GET /api/plots`: List (project-scoped, paginated, filtered)
- `GET /api/plots/[id]`: Detail with attributes, history
- `POST /api/plots`: Create (single)
- `PATCH /api/plots/[id]`: Update price, status, attributes
- `POST /api/plots/[id]/status`: Status transition (validated)
- `POST /api/plots/[id]/reserve`: Create reservation (expiry)
- `POST /api/plots/[id]/release`: Release reservation
- `DELETE /api/plots/[id]`: Soft delete (only if Available)

### 2. Bulk Import API (`src/app/api/plots/import/`)
- `POST /api/plots/import/template`: Download CSV/Excel template
- `POST /api/plots/import/preview`: Validate file, return preview
- `POST /api/plots/import/commit`: Commit validated import
- `GET /api/plots/import/logs`: Import history

### 3. Availability API (`src/app/api/plots/availability/`)
- `GET /api/plots/availability/[projectId]`: Counts by status/block
- `GET /api/plots/availability/heatmap/[projectId]`: Grid data
- `GET /api/plots/waitlist/[plotId]`: Waitlist management

### 4. UI Components (`src/components/plots/`)
- `PlotTable.tsx`: Virtualized table (10k+ rows), inline edit
- `PlotForm.tsx`: Create/Edit modal
- `PlotHeatmap.tsx`: Visual grid by block/sector
- `BulkImportWizard.tsx`: 3-step (Upload → Preview → Commit)
- `ReservationManager.tsx`: View/extend/release reservations
- `AvailabilitySidebar.tsx`: Filters + summary counts

### 5. Plot Service (`src/lib/services/plots.ts`)
- Status transition validation
- Reservation expiry cron job
- Size unit conversion (Marla ↔ Kanal ↔ SqFt ↔ SqYd)
- Price per unit calculations
- Heatmap data generation

### 6. Background Jobs (`src/lib/jobs/`)
- `reservation-expiry.ts`: Cron (every 5 min) release expired reservations
- `availability-cache.ts`: Recompute heatmap cache (hourly)

## Implementation Sequence

### Phase 1: API & Service (Day 1-2)
1. CRUD API with status transitions
2. Reservation create/release/auto-expiry
3. Bulk import: Template, preview, commit
4. Availability queries and heatmap

### Phase 2: UI Components (Day 2-3)
1. Virtualized plot table with inline editing
2. Heatmap visualization
3. Bulk import wizard
4. Reservation manager

### Phase 3: Background Jobs & Polish (Day 3-4)
1. Reservation expiry cron
2. Availability cache refresh
3. Size/price formatting (PKR, Pakistani units)
4. Keyboard shortcuts, undo toast

### Phase 4: Testing (Day 4)
1. Unit: Status transitions, unit conversion, reservation logic
2. Integration: Bulk import 1000 plots, reservation flow
3. E2E: Create plots → reserve → auto-expire → waitlist
4. Performance: Table 10k rows, heatmap render

## Dependencies
- Module 002: Database (Plot model)
- Module 006: Projects (project-scoped)

## Risk Mitigation
- **Bulk import performance**: Chunked processing, streaming parse
- **Reservation race conditions**: Database transactions, row locking
- **Heatmap scale**: Precomputed, cached, lazy load

## Output Artifacts
- API routes in `src/app/api/plots/`
- Components in `src/components/plots/`
- Service in `src/lib/services/plots.ts`
- Jobs in `src/lib/jobs/`