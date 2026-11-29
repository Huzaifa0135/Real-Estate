# Module 003: Application Foundation - Implementation Plan

## Technical Approach
Build on Module 001 foundation. Implement route groups, layouts, and shared infrastructure before feature modules.

## Architecture Components

### 1. Route Groups (`src/app/`)
```
src/app/
├── (public)/
│   ├── layout.tsx          # PublicLayout
│   ├── page.tsx            # Landing (from 001)
│   ├── projects/
│   │   ├── page.tsx        # Directory
│   │   └── [id]/page.tsx   # Project detail
│   ├── search/page.tsx
│   └── login/page.tsx
├── (dashboard)/
│   ├── layout.tsx          # DashboardLayout
│   ├── page.tsx            # Investor dashboard
│   ├── comparison/page.tsx
│   └── calculators/page.tsx
├── (society)/
│   ├── layout.tsx          # DashboardLayout (society nav)
│   ├── projects/page.tsx
│   ├── plots/page.tsx
│   ├── enquiries/page.tsx
│   └── documents/page.tsx
├── (organization)/
│   ├── layout.tsx          # DashboardLayout (org nav)
│   └── ...similar to society
├── (admin)/
│   ├── layout.tsx          # AdminLayout
│   ├── organizations/page.tsx
│   ├── users/page.tsx
│   ├── audit/page.tsx
│   └── settings/page.tsx
├── api/
│   ├── auth/[...nextauth]/route.ts
│   ├── projects/route.ts
│   ├── plots/route.ts
│   ├── enquiries/route.ts
│   ├── documents/route.ts
│   └── admin/route.ts
└── layout.tsx              # RootLayout
```

### 2. Layout Components (`src/components/layouts/`)
- `RootLayout.tsx`: Providers, fonts, globals
- `PublicLayout.tsx`: Header, Footer, {children}
- `DashboardLayout.tsx`: Sidebar, TopBar, {children}
- `AdminLayout.tsx`: Extended sidebar
- `AuthLayout.tsx`: Centered form container

### 3. Navigation Components (`src/components/navigation/`)
- `Sidebar.tsx`: Role-based nav items
- `TopBar.tsx`: User menu, theme toggle, notifications
- `MobileDrawer.tsx`: Responsive sidebar

### 4. API Layer (`src/lib/api/`)
- `response.ts`: Success/error/pagination helpers
- `validation.ts`: Zod schemas, parse helper
- `errors.ts`: Error classes, handler middleware
- `middleware.ts`: Rate limit, CORS, auth check

### 5. Utilities (`src/lib/utils/`)
- `cn.ts`, `currency.ts`, `date.ts`, `number.ts`
- `permissions.ts`: Role checks, org access
- `validation.ts`: Shared Zod schemas

### 6. Providers (`src/components/providers/`)
- `ThemeProvider.tsx`: next-themes integration
- `AuthProvider.tsx`: Better Auth client
- `ToasterProvider.tsx`: Sonner/React Hot Toast

## Implementation Sequence

### Phase 1: Route Structure & Layouts (Day 1-2)
1. Create route group folders and layout.tsx files
2. Implement layout components with role-based sidebar
3. Configure providers in RootLayout
4. Test navigation between all route groups

### Phase 2: API Foundation (Day 2-3)
1. Create standardized response helpers
2. Implement validation middleware with Zod
3. Create error handling middleware
4. Add rate limiting (upstash/redis or in-memory)

### Phase 3: Utilities & Design System (Day 3)
1. Implement all utility functions with tests
2. Extend Tailwind config with design tokens
3. Verify CSS variables for themes work
4. Create component class utilities (tv from tailwind-variants)

### Phase 4: Shared UI Components (Day 3-4)
1. Loading skeletons for projects, plots, tables
2. Error boundary component
3. Empty state components
4. Pagination component

### Phase 5: Validation & Testing (Day 4)
1. Role-based navigation tests
2. API response format tests
3. Utility function unit tests
4. Theme switching tests
5. Accessibility audit (axe-core)

## Dependencies
- Module 001: Project Foundation (complete)
- Module 002: Database Schema (provides types)
- Module 004: Authentication (provides auth context)

## Risk Mitigation
- **Route complexity**: Start with minimal routes, expand incrementally
- **Role-based UI**: Use permission utilities, not hardcoded checks
- **API consistency**: Enforce via middleware, not convention

## Output Artifacts
- Route group structure in `src/app/`
- Layout components in `src/components/layouts/`
- Navigation components in `src/components/navigation/`
- API layer in `src/lib/api/`
- Utilities in `src/lib/utils/`
- Providers in `src/components/providers/`
- Updated `tailwind.config.ts`
- Updated `src/app/globals.css`