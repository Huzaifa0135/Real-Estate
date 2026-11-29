# Module 010: Search & Filtering - Tasks

## Task List

### T-010-01: Database Full-Text Search Setup
- [ ] Migration: Add `search_vector` tsvector column to Project, Plot, Organization
- [ ] Migration: Create GIN indexes on search_vector
- [ ] Migration: Create triggers to update search_vector on INSERT/UPDATE
- [ ] Weights: Name (A), Description (B), Location/Address (C)
- [ ] Function: `websearch_to_tsquery` for user input parsing
- [ ] Test: Search accuracy, performance

### T-010-02: Search API
- [ ] `GET /api/search`: Query, filters, sort, pagination
- [ ] Filters: Location (province, city), Project (status, type, features), Plot (status, size, price, category), Org (type, verified)
- [ ] Sort: Relevance, Price, Date, Popularity
- [ ] Pagination: Cursor-based, 20 per page
- [ ] Response: Results + Facet counts + Total
- [ ] Caching: Redis, 5 min TTL for common queries

### T-010-03: Autocomplete Suggestions
- [ ] `GET /api/search/suggestions?q=`: Prefix search on names
- [ ] Limit: 10 suggestions, grouped by type
- [ ] Debounce: 300ms client-side
- [ ] Response: {type, id, name, subtitle, url}

### T-010-04: Faceted Search
- [ ] `GET /api/search/facets`: Aggregated counts per filter value
- [ ] Facets: Province, City, Project Status, Project Type, Features, Plot Status, Size Range, Price Range, Org Type
- [ ] Only return facets with count > 0
- [ ] Used for filter sidebar badge counts

### T-010-05: Search Service
- [ ] `src/lib/services/search.ts`:
  - `buildTsQuery(input)`: Parse to tsquery (phrases, negation, prefix)
  - `search(params)`: Execute query, apply filters, sort, paginate
  - `getFacets(filters)`: Separate facet queries
  - `highlightResults(results, query)`: ts_headline for snippets
  - `rankResults(results, user)`: Boost verified, active, user's city

### T-010-06: Global Search Bar
- [ ] `GlobalSearch.tsx`: Header component
- [ ] Input with debounced suggestions dropdown
- [ ] Keyboard: Arrow up/down, Enter select, Escape close
- [ ] Results grouped: Projects, Plots, Organizations, "View All"
- [ ] Recent searches (localStorage, 5 items)
- [ ] Clear button, loading spinner

### T-010-07: Advanced Search Page
- [ ] `src/app/search/page.tsx`: Client Component
- [ ] `AdvancedSearchPage.tsx`: Layout with sidebar filters
- [ ] `SearchFilters.tsx`: Faceted sidebar (accordion sections)
- [ ] Multi-select: Checkboxes with counts
- [ ] Range sliders: Price, Size (dual handle)
- [ ] Active filters chips (removable)
- [ ] URL state: nuqs or searchParams sync
- [ ] `SearchResults.tsx`: Tabs (Projects, Plots, Organizations)

### T-010-08: Saved Searches & Alerts
- [ ] `POST /api/search/saved`: Save current filter state + name
- [ ] `GET /api/search/saved`: List user's saved searches
- [ ] `PATCH /api/search/saved/[id]`: Update name, filters, alert frequency
- [ ] `DELETE /api/search/saved/[id]`: Delete
- [ ] Alert frequencies: Immediate, Hourly, Daily, Weekly
- [ ] `SavedSearches.tsx`: Management UI in dashboard

### T-010-09: Alert Processing Job
- [ ] `saved-search-alerts.ts`: Cron 0 * * * * (hourly)
- [ ] For each saved search with alerts enabled:
  - Execute search
  - Compare with last sent results (hash)
  - New matches → Send notification (email/push)
  - Update last sent hash
- [ ] Batch emails: Digest per user

### T-010-10: Search Analytics
- [ ] `search-analytics.ts`: Cron 0 2 * * * (daily 02:00)
- [ ] Aggregate: Query volume, Top queries, Zero-result queries, Filter usage, Conversion rate
- [ ] Store in Analytics table (date, metric, value)
- [ ] `SearchAnalytics.tsx`: Admin dashboard charts

### T-010-11: Validation Tests
- [ ] Unit: tsquery building, highlighting, ranking
- [ ] Integration: Search API, facets, autocomplete
- [ ] E2E: Global search → Advanced → Save → Alert received
- [ ] Performance: Search < 200ms, Autocomplete < 100ms
- [ ] Accessibility: ARIA live, keyboard, screen reader
- [ ] Code quality: lint, typecheck, test all pass