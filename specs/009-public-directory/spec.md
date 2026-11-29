# Module 009: Public Project Directory

## Overview
Public-facing project discovery and browsing experience. Includes project listing, filtering, project detail pages, and SEO optimization for search engines.

## Scope
- Project listing page with filters
- Project detail page with gallery, plots, documents
- Map-based project discovery
- SEO: Meta tags, sitemap, structured data
- Performance: ISR, image optimization, caching

## Functional Requirements

### FR-001: Project Listing
- Route: `/projects`
- Grid/List view toggle
- Filters: City, Province, Status, Price Range, Project Type, Features
- Sort: Newest, Price (Low/High), Possession Date, Popularity
- Pagination: Infinite scroll or page numbers
- URL state: Shareable filter URLs

### FR-002: Project Detail
- Route: `/projects/[slug]`
- Hero: Gallery (images, video), key stats (price, area, plots)
- Tabs: Overview, Plots, Documents, Location, Reviews
- Plots: Availability summary, filter by block/status
- Documents: Verified documents only (download with tracking)
- Location: Embedded map, nearby amenities
- CTA: "Submit Enquiry" (auth required)

### FR-003: Map Discovery
- Interactive map (Leaflet/MapLibre)
- Markers: Project locations, clustered
- Filter overlay on map
- Click marker → project card → navigate to detail
- Bounds-based loading

### FR-004: SEO & Structured Data
- Meta: Title, Description, OG, Twitter Card
- JSON-LD: RealEstateListing, Project, Organization
- Sitemap.xml: Dynamic generation (projects, organizations)
- Robots.txt: Allow all public routes
- Canonical URLs

### FR-005: Performance & Accessibility
- ISR: Revalidate 30 minutes
- Images: Next.js Image, WebP/AVIF, responsive sizes
- Fonts: Self-hosted, preload critical
- Core Web Vitals: LCP < 2.5s, CLS < 0.1, FID < 100ms
- WCAG 2.1 AA: Semantic HTML, contrast, keyboard, ARIA

## Non-Functional Requirements

### NFR-001: Scalability
- Handle 10k+ projects
- CDN caching for static assets
- Edge middleware for geo-routing (future)

### NFR-002: Analytics
- Page views, filter usage, CTA clicks
- Search console integration
- Anonymous tracking (GDPR compliant)

## Acceptance Criteria
- [ ] Project listing loads < 1s (cached)
- [ ] All filters work with URL state
- [ ] Project detail shows all tabs correctly
- [ ] Map loads and clusters 1000+ markers
- [ ] SEO tags present and valid
- [ ] Sitemap.xml generates correctly
- [ ] Lighthouse score > 90
- [ ] Accessibility audit passes
- [ ] Tests pass