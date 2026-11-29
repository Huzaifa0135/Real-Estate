# Module 010: Search & Filtering - Implementation Plan

## Technical Approach
Build on Module 002 (Database full-text search) and Module 009 (Public directory). Implement advanced search with faceted filters, saved searches, and analytics.

## Architecture Components

### 1. Database Search (`prisma/`)
- PostgreSQL tsvector on Project, Plot, Organization
- GIN indexes on search vectors
- Triggers to update tsvector on changes
- Weighted fields: Name (A), Description (B), Location (C)
- Function: `websearch_to_tsquery` for user input

### 2. API Routes (`src/app/api/search/`)
- `GET /api/search`: Unified search (projects, plots, organizations)
- `GET /api/search/suggestions`: Autocomplete (debounced)
- `GET /api/search/facets`: Facet counts for filters
- `POST /api/search/saved`: Save search (auth)
- `GET /api/search/saved`: List saved searches
- `PATCH /api/search/saved/[id]`: Update saved search
- `DELETE /api/search/saved/[id]`: Delete saved search

### 3. Search Service (`src/lib/services/search.ts`)
- `search(query, filters, sort, page)`: Main search function
- `buildTsQuery(input)`: Parse user input to tsquery
- `getFacets(filters)`: Aggregated facet counts
- `highlightResults(results, query)`: Highlight matched terms
- `rankResults(results, userContext)`: Personalization (future)

### 4. UI Components (`src/components/search/`)
- `GlobalSearch.tsx`: Header search bar, suggestions dropdown
- `AdvancedSearchPage.tsx`: `/search` page with faceted sidebar
- `SearchFilters.tsx`: Faceted filters (multi-select, ranges)
- `SearchResults.tsx`: Unified results (tabs: Projects, Plots, Orgs)
- `SavedSearches.tsx`: List, edit, toggle alerts
- `SearchAnalytics.tsx`: Admin dashboard

### 5. Background Jobs (`src/lib/jobs/`)
- `search-analytics.ts`: Daily aggregation of search metrics
- `saved-search-alerts.ts`: Hourly check for new matches, send notifications

## Implementation Sequence

### Phase 1: Database & Search API (Day 1-2)
1. Add tsvector columns, GIN indexes, triggers
2. Implement search API with facets
3. Autocomplete suggestions API
4. Highlighting and ranking

### Phase 2: UI Components (Day 2-3)
1. Global search bar with suggestions
2. Advanced search page with faceted filters
3. Saved searches management
4. URL state for shareable searches

### Phase 3: Alerts & Analytics (Day 3)
1. Saved search alerts (email/push)
2. Search analytics aggregation
3. Admin dashboard

### Phase 4: Testing (Day 4)
1. Unit: Search parsing, highlighting, ranking
2. Integration: Search API, facets, autocomplete
3. E2E: Global search → Advanced search → Save → Alert
4. Performance: Search latency < 200ms, autocomplete < 100ms
5. Accessibility: ARIA live regions, keyboard navigation

## Dependencies
- Module 002: Database (tsvector, indexes)
- Module 003: App Foundation (API patterns)
- Module 009: Public Directory (shared components)

## Risk Mitigation
- **Search relevance**: Weighted fields, boost verified/active
- **Performance**: GIN indexes, materialized facets, caching
- **Multilingual**: English now, Urdu stemmer future

## Output Artifacts
- Database migration for tsvector
- API routes in `src/app/api/search/`
- Service in `src/lib/services/search.ts`
- Components in `src/components/search/`
- Jobs in `src/lib/jobs/`