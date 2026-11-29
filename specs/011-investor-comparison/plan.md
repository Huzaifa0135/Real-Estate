# Module 011: Investor Comparison Tool - Implementation Plan

## Technical Approach
Build on Module 003 (App Foundation) and Module 009 (Public directory). Implement comparison collection, table, export, and sharing.

## Architecture Components

### 1. State Management (`src/lib/stores/`)
- `comparison-store.ts`: Zustand store
  - Items: Project[] | Plot[] (max 4, not mixed)
  - Persist: localStorage (visitors), Database (auth users)
  - Actions: add, remove, clear, reorder, hydrate

### 2. API Routes (`src/app/api/comparison/`)
- `GET /api/comparison`: Get comparison data (hydrated items)
- `POST /api/comparison/save`: Save to DB (auth)
- `GET /api/comparison/saved`: List saved comparisons
- `GET /api/comparison/share/[token]`: Shared comparison (public)
- `POST /api/comparison/export`: Generate PDF/Excel

### 3. UI Components (`src/components/comparison/`)
- `ComparisonBar.tsx`: Floating bottom bar (count, view link)
- `AddToCompareButton.tsx`: Card/detail button, disabled if max
- `ComparisonTable.tsx`: Metrics rows, 4 columns, highlight best/worst
- `ComparisonExport.tsx`: PDF/Excel generation
- `ComparisonShare.tsx`: Share modal (link, QR, expiry)
- `ComparisonHistory.tsx`: Dashboard - past comparisons

### 4. Metrics Calculation (`src/lib/services/comparison-metrics.ts`)
- `calculateProjectMetrics(project)`: Price range, location score, features, docs, ROI
- `calculatePlotMetrics(plot)`: Price/unit, block, sector, attributes, availability
- `highlightBestWorst(row, values)`: Green best, red worst (per metric)
- `formatMetricValue(metric, value)`: PKR, size, percentage formatting

### 5. Export Service (`src/lib/services/comparison-export.ts`)
- PDF: `@react-pdf/renderer` or `pdfkit` with branded template
- Excel: `exceljs` with formatted sheets
- Shared link: Signed token, 30-day expiry, read-only view

## Implementation Sequence

### Phase 1: State & Collection (Day 1)
1. Zustand store with persistence
2. Add/Remove buttons on cards/detail
3. Floating comparison bar
4. Max 4 validation, type enforcement

### Phase 2: Comparison Table (Day 2)
1. Table component with metrics rows
2. Best/worst highlighting
3. Expandable detail rows
4. Sticky header, horizontal scroll

### Phase 3: Export & Share (Day 2-3)
1. PDF generation with branding
2. Excel generation
3. Share link with token, QR code
4. Public shared view

### Phase 4: History & Polish (Day 3-4)
1. Saved comparisons for auth users
2. History page in dashboard
3. Mobile responsive (card stack on mobile)
4. Tests

## Dependencies
- Module 003: App Foundation (stores, UI patterns)
- Module 009: Public Directory (project/plot data)

## Risk Mitigation
- **Type mixing**: Enforce Project[] OR Plot[] not both
- **Data freshness**: Re-fetch on table mount, cache 5 min
- **Export performance**: Async generation, notify on ready

## Output Artifacts
- Store in `src/lib/stores/comparison-store.ts`
- API in `src/app/api/comparison/`
- Components in `src/components/comparison/`
- Services in `src/lib/services/comparison-metrics.ts`, `comparison-export.ts`