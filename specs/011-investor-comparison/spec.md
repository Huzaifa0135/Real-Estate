# Module 011: Investor Comparison Tool

## Overview
Side-by-side comparison of projects/plots for investors. Supports adding to comparison, viewing comparison table, exporting, and sharing.

## Scope
- Add/remove projects/plots to comparison (max 4)
- Comparison table with key metrics
- Export to PDF/Excel
- Shareable comparison link
- Persistent across sessions (localStorage + DB for authenticated)

## Functional Requirements

### FR-001: Comparison Collection
- "Add to Compare" button on project/plot cards
- Floating comparison bar (bottom): Shows count, "View Comparison"
- Max 4 items (projects OR plots, not mixed)
- Persist: localStorage (visitors), Database (authenticated)
- Cross-device sync for authenticated users

### FR-002: Comparison Table
- Route: `/compare`
- Rows: Metrics (Price, Location, Size, Status, Features, Documents, ROI estimate)
- Columns: Selected items (max 4)
- Highlight: Best value per row (green), worst (red)
- Expandable rows for detailed specs
- Sticky header on scroll

### FR-003: Metrics & Calculations
- Price: Min/Max/Avg per sq unit
- Location: Distance to city center, amenities score
- Features: Checklist comparison
- Documents: Verification status count
- ROI Estimate: Based on historical appreciation (future)

### FR-004: Export & Share
- Export: PDF (formatted table), Excel (raw data)
- Share: Generate unique link (valid 30 days)
- Shared view: Read-only, no auth required
- QR code for mobile sharing

### FR-005: Comparison History
- Authenticated users: View past comparisons
- "Compare Again" from history
- Max 50 saved comparisons per user

## Non-Functional Requirements

### NFR-001: Performance
- Comparison table renders < 500ms
- Export generation < 3s
- Shared link loads without auth

### NFR-002: Data Accuracy
- All prices as Decimal
- Real-time data (not cached > 5 min)
- Clear "Data as of" timestamp

### NFR-003: Accessibility
- Table: Proper headers, scope, caption
- Color blind safe highlighting (patterns + color)
- Keyboard navigation between cells

## Acceptance Criteria
- [ ] Add/remove works from cards and detail pages
- [ ] Comparison bar persists across navigation
- [ ] Table shows all metrics correctly
- [ ] Best/worst highlighting accurate
- [ ] PDF/Excel export formatted correctly
- [ ] Share link works without login
- [ ] History saved for authenticated users
- [ ] Tests pass