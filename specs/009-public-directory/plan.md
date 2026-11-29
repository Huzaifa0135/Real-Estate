# Module 009: Public Project Directory - Implementation Plan

## Technical Approach
Build on Module 006 (Projects). Implement public-facing project discovery with SEO, map, and performance optimization.

## Architecture Components

### 1. Public Pages (`src/app/`)
- `src/app/projects/page.tsx`: Project listing (Server Component, ISR 30min)
- `src/app/projects/[slug]/page.tsx`: Project detail (Server Component, ISR 30min)
- `src/app/search/page.tsx`: Search results (Client Component for filters)
- `src/app/map/page.tsx`: Map discovery (Client Component)

### 2. API Routes (`src/app/api/public/`)
- `GET /api/public/projects`: Listing with filters, pagination (cached)
- `GET /api/public/projects/[slug]`: Detail with plots, documents, location
- `GET /api/public/projects/map`: GeoJSON for map markers
- `GET /api/public/search`: Unified search (projects, organizations, locations)

### 3. UI Components (`src/components/public/`)
- `ProjectCard.tsx`: Grid/List item (image, price, location, status badge)
- `ProjectFilters.tsx`: Sidebar (desktop) / Bottom sheet (mobile)
- `ProjectGallery.tsx`: Hero gallery with thumbnails, video support
- `ProjectTabs.tsx`: Overview, Plots, Documents, Location, Reviews
- `PlotAvailability.tsx`: Summary cards + filter by block/status
- `MapContainer.tsx`: Leaflet/MapLibre map with clustering
- `ProjectMapMarker.tsx`: Custom marker, cluster support

### 4. SEO & Structured Data (`src/lib/seo/`)
- `generateProjectSchema(project)`: JSON-LD RealEstateListing
- `generateOrganizationSchema(org)`: JSON-LD Organization
- `generateBreadcrumbSchema(path)`: JSON-LD BreadcrumbList
- `sitemap.ts`: Dynamic sitemap generation (projects, organizations)
- `robots.ts`: Robots.txt generation

### 5. Image Optimization
- Next.js Image with Cloudinary/ImageKit/AWS CloudFront
- Responsive sizes: 400w, 800w, 1200w, 1600w
- Formats: AVIF, WebP, JPEG fallback
- Blur placeholder (base64)
- Priority loading for hero images

### 6. Performance
- ISR: Revalidate 30 minutes (projects), 1 hour (organizations)
- Static params for popular projects (generateStaticParams)
- Edge caching for API responses
- Font optimization: Self-hosted, preload critical

## Implementation Sequence

### Phase 1: Listing & Detail Pages (Day 1-2)
1. Project listing with server-side filters, pagination
2. Project detail with tabs, gallery, plots, documents
3. SEO meta tags and structured data
4. ISR configuration

### Phase 2: Map & Search (Day 2-3)
1. Map container with Leaflet, clustering
2. GeoJSON API for markers
3. Search page with faceted filters
4. URL state management

### Phase 3: Performance & SEO (Day 3)
1. Image optimization setup
2. Sitemap.xml, robots.txt generation
3. Core Web Vitals optimization
4. Lighthouse audit

### Phase 4: Testing (Day 4)
1. Unit: SEO schema generation, filter logic
2. Integration: Listing, detail, map, search
3. E2E: Browse projects, filter, view detail, submit enquiry
4. Performance: Lighthouse > 90, CWV targets
5. Accessibility: WCAG 2.1 AA audit

## Dependencies
- Module 002: Database (Project, Plot, Document, Organization)
- Module 003: App Foundation (layouts, API patterns)
- Module 006: Projects (data source)
- Module 010: Search (shared search API)

## Risk Mitigation
- **SEO**: Server components for initial render, structured data
- **Map performance**: Clustering, viewport-based loading
- **Image optimization**: CDN, responsive images, blur placeholders

## Output Artifacts
- Pages in `src/app/projects/`, `src/app/search/`, `src/app/map/`
- API in `src/app/api/public/`
- Components in `src/components/public/`
- SEO utils in `src/lib/seo/`