# Module 009: Public Project Directory - Tasks

## Task List

### T-009-01: Project Listing Page
- [ ] `src/app/projects/page.tsx`: Server Component, ISR 30 min
- [ ] `ProjectCard.tsx`: Grid/List views, image, price, location, status badge
- [ ] `ProjectFilters.tsx`: Sidebar (city, province, status, price, type, features)
- [ ] Filters: Server-side, URL state (nuqs or searchParams)
- [ ] Sort: Newest, Price Low/High, Possession Date, Popularity
- [ ] Pagination: Infinite scroll (IntersectionObserver) or page numbers
- [ ] Empty state, loading skeletons
- [ ] Responsive: Grid 1/2/3/4 columns, mobile drawer for filters

### T-009-02: Project Detail Page
- [ ] `src/app/projects/[slug]/page.tsx`: Server Component, ISR 30 min
- [ ] `generateStaticParams`: Pre-render top 100 projects
- [ ] Hero: `ProjectGallery.tsx` (images, video, thumbnails, fullscreen)
- [ ] Key stats: Price range, Total area, Total plots, Possession date
- [ ] `ProjectTabs.tsx`: Overview, Plots, Documents, Location, Reviews
- [ ] Overview: Description, Features (icons), Location map (static)
- [ ] Plots: `PlotAvailability.tsx` - summary by status, filter by block
- [ ] Documents: Verified only, `DocumentViewer.tsx` embed
- [ ] Location: `MapContainer.tsx` centered on project, nearby amenities
- [ ] CTA: "Submit Enquiry" → `/login?redirect=...` if not auth

### T-009-03: SEO & Structured Data
- [ ] `src/lib/seo/project-schema.ts`: JSON-LD RealEstateListing
- [ ] `src/lib/seo/organization-schema.ts`: JSON-LD Organization
- [ ] `src/lib/seo/breadcrumb-schema.ts`: JSON-LD BreadcrumbList
- [ ] Meta tags: Title, Description, OG, Twitter Card (per page)
- [ ] `src/app/sitemap.ts`: Dynamic sitemap (projects, organizations, static)
- [ ] `src/app/robots.ts`: Allow all public, disallow admin/dashboard
- [ ] Canonical URLs, hreflang (future)

### T-009-04: Map Discovery
- [ ] `src/app/map/page.tsx`: Client Component
- [ ] `MapContainer.tsx`: Leaflet/MapLibre GL, Pakistan bounds
- [ ] `GET /api/public/projects/map`: GeoJSON FeatureCollection
- [ ] Clustering: Supercluster, max zoom 18
- [ ] Marker: Custom SVG, popup with project card link
- [ ] Filter overlay: Sync with filter state
- [ ] Bounds-based loading: Fetch only visible markers

### T-009-05: Search Page
- [ ] `src/app/search/page.tsx`: Client Component
- [ ] Unified search: Projects, Organizations, Locations
- [ ] Faceted filters (same as listing + organization type)
- [ ] Results: Tabs for each type, unified cards
- [ ] URL state shareable
- [ ] Debounced API calls (300ms)

### T-009-06: Image Optimization
- [ ] Next.js Image with Cloudinary/ImageKit/CloudFront
- [ ] Loader: Custom for external CDN
- [ ] Sizes: 400, 800, 1200, 1600w
- [ ] Formats: AVIF, WebP, JPEG
- [ ] Blur placeholder: Base64 10px preview
- [ ] Priority: Hero images, above-fold

### T-009-07: Performance Optimization
- [ ] ISR: `export const revalidate = 1800` (30 min)
- [ ] `generateStaticParams` for top projects
- [ ] Edge caching: `Cache-Control: public, max-age=60, stale-while-revalidate=1800`
- [ ] Fonts: Self-hosted Inter + Plus Jakarta Sans, preload
- [ ] Scripts: Third-party deferred (maps, analytics)
- [ ] Bundle: Analyze, remove unused

### T-009-08: Public API Routes
- [ ] `GET /api/public/projects`: Cached listing (Redis/Next.js cache)
- [ ] `GET /api/public/projects/[slug]`: Cached detail
- [ ] `GET /api/public/projects/map`: GeoJSON (cached 5 min)
- [ ] `GET /api/public/search`: Unified search

### T-009-09: Validation Tests
- [ ] Unit: SEO schema generation, filter logic, URL state
- [ ] Integration: Listing, detail, map, search pages
- [ ] E2E: Browse → Filter → Detail → Enquiry CTA
- [ ] Performance: Lighthouse > 90, LCP < 2.5s, CLS < 0.1
- [ ] Accessibility: axe-core, WCAG 2.1 AA
- [ ] SEO: Structured data validator, sitemap.xml valid
- [ ] Code quality: lint, typecheck, test all pass