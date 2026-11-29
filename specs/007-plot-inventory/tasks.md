# Module 007: Plot Inventory - Tasks

## Task List

### T-007-01: Plot CRUD API
- [ ] `GET /api/plots`: Project-scoped, paginated, filters (status, block, sector, size range, price range)
- [ ] `GET /api/plots/[id]`: Detail with attributes, reservation info, history
- [ ] `POST /api/plots`: Create single plot (plotNumber unique per project)
- [ ] `PATCH /api/plots/[id]`: Update price, status, attributes (corner, facing, category)
- [ ] `DELETE /api/plots/[id]`: Soft delete (only if AVAILABLE)

### T-007-02: Status Transitions & Reservations
- [ ] State machine: AVAILABLE → RESERVED → BOOKED → SOLD | UNDER_DISPUTE
- [ ] `POST /api/plots/[id]/status`: Validate transition, audit
- [ ] `POST /api/plots/[id]/reserve`: Create reservation (userId, expiresAt default 48h)
- [ ] `POST /api/plots/[id]/release`: Release reservation (admin or expiry)
- [ ] Reservation creates Enquiry link if enquirer provided

### T-007-03: Bulk Import API
- [ ] `GET /api/plots/import/template`: Download CSV/Excel with headers
- [ ] `POST /api/plots/import/preview`: Parse, validate, return {valid, errors[], preview[]}
- [ ] `POST /api/plots/import/commit`: Transactional insert (chunked 100/batch)
- [ ] Import log: File, row count, success, errors, timestamp
- [ ] Validation: Required fields, duplicate plotNumber, size/price ranges

### T-007-04: Availability & Heatmap API
- [ ] `GET /api/plots/availability/[projectId]`: Counts by status, block, sector
- [ ] `GET /api/plots/availability/heatmap/[projectId]`: Grid {block, sector, plots[]}
- [ ] `GET /api/plots/waitlist/[plotId]`: Waitlist entries (notify on available)

### T-007-05: Plot Table UI
- [ ] `PlotTable.tsx`: TanStack Virtualized Table (10k+ rows)
- [ ] Columns: Plot#, Block, Sector, Size, Unit, Price, Status, Corner, Facing, Actions
- [ ] Inline edit: Price, Status, Corner, Facing (double-click cell)
- [ ] Filters sidebar: Status, Block, Sector, Size range, Price range
- [ ] Bulk actions: Status change, Export, Delete (available only)
- [ ] Keyboard: Arrow nav, Enter edit, Escape cancel, Ctrl+S save

### T-007-06: Heatmap Visualization
- [ ] `PlotHeatmap.tsx`: Grid by Block (rows) × Sector (columns)
- [ ] Cells: Color-coded by status (green=available, yellow=reserved, red=sold)
- [ ] Tooltip: Plot count, price range, click → filter table
- [ ] Legend, Zoom/pan, Responsive
- [ ] Lazy load: Fetch on tab activate

### T-007-07: Bulk Import Wizard
- [ ] `BulkImportWizard.tsx`: 3 steps (Upload → Preview → Commit)
- [ ] Step 1: Drag-drop zone, template download, file validation
- [ ] Step 2: Preview table (first 50 rows), errors highlighted, fix inline
- [ ] Step 3: Progress bar, chunked commit, result summary
- [ ] Rollback on error: Delete inserted in transaction

### T-007-08: Reservation Manager
- [ ] `ReservationManager.tsx`: List active reservations (Plot, User, ExpiresAt)
- [ ] Actions: Extend (24h/48h/7d), Release, Convert to Booked
- [ ] Auto-refresh: SSE for expiry updates
- [ ] Waitlist: View, Notify all (email/SMS)

### T-007-09: Plot Service & Utilities
- [ ] `src/lib/services/plots.ts`:
  - `convertSize(value, fromUnit, toUnit)`: Marla↔Kanal↔SqFt↔SqYd
  - `calculatePricePerUnit(price, size, unit)`: PKR per unit
  - `generateHeatmapData(projectId)`: Precomputed grid
  - `validateStatusTransition(current, next)`: Boolean + allowed
- [ ] `src/lib/utils/plot-formatting.ts`: PKR formatting, size formatting

### T-010: Background Jobs
- [ ] `reservation-expiry.ts`: Cron */5 * * * *, release expired, notify
- [ ] `availability-cache.ts`: Cron 0 * * * *, recompute heatmap cache

### T-011: Validation Tests
- [ ] Unit: Status transitions, size conversion, price calculation
- [ ] Integration: Bulk import 1000 plots, reservation flow
- [ ] E2E: Create → Reserve → Auto-expire → Waitlist notify
- [ ] Performance: Table 10k rows < 1s, Heatmap < 500ms
- [ ] Code quality: lint, typecheck, test all pass