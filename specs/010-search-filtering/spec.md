# Module 010: Search & Filtering

## Overview
Advanced search and filtering capabilities across projects, plots, and organizations. Includes full-text search, faceted filters, saved searches, and search analytics.

## Scope
- Global search (header search bar)
- Advanced search page with faceted filters
- Search suggestions/autocomplete
- Saved searches with alerts
- Search analytics dashboard

## Functional Requirements

### FR-001: Global Search
- Header search bar: Projects, Organizations, Locations
- Debounced suggestions (300ms)
- Keyboard navigation (arrows, enter)
- Recent searches (localStorage)
- Results grouped by type with "View All"

### FR-002: Advanced Search
- Route: `/search`
- Faceted filters sidebar:
  - Location: Province, City, Area (multi-select)
  - Project: Status, Type, Features (checkboxes)
  - Plot: Status, Size Range, Price Range, Category, Facing
  - Organization: Type, Verified only
- Sort options: Relevance, Price, Date, Popularity
- Results: Unified project/plot cards
- URL state for shareable searches

### FR-003: Full-Text Search
- PostgreSQL tsvector on Project/Plot/Organization
- Weighted fields: Name (A), Description (B), Location (C)
- Fuzzy matching for typos
- Highlight matched terms in results
- Language: English + Urdu (future)

### FR-004: Saved Searches & Alerts
- Authenticated users only
- Save current filter state with name
- Email/Push alerts: New matches (daily/weekly)
- Manage saved searches: Edit, Delete, Toggle alerts
- Max 10 saved searches per user

### FR-005: Search Analytics
- Popular queries (anonymized)
- Zero-result queries
- Filter usage heatmap
- Conversion: Search → Enquiry
- Admin dashboard: `/admin/search-analytics`

## Non-Functional Requirements

### NFR-001: Performance
- Search latency < 200ms (p95)
- Autocomplete < 100ms
- Result pagination: 20 per page
- Index-only scans where possible

### NFR-002: Relevance
- Boost: Verified organizations, Active projects
- Decay: Older projects lower relevance
- Personalization: User's city, budget (future)

### NFR-003: Accessibility
- ARIA live regions for results
- Keyboard accessible filters
- Screen reader announcements for count changes

## Acceptance Criteria
- [ ] Global search returns results < 200ms
- [ ] Faceted filters update results in real-time
- [ ] Full-text search handles typos
- [ ] Saved searches trigger alerts
- [ ] Analytics dashboard shows metrics
- [ ] URL state shareable
- [ ] Accessibility audit passes
- [ ] Tests pass