# Module 003: Application Foundation - Tasks

## Task List

### T-003-01: Route Groups & Layouts
- [ ] Create `(public)` route group with `layout.tsx` (PublicLayout)
- [ ] Create `(dashboard)` route group with `layout.tsx` (DashboardLayout)
- [ ] Create `(society)` route group with `layout.tsx` (DashboardLayout - society nav)
- [ ] Create `(organization)` route group with `layout.tsx` (DashboardLayout - org nav)
- [ ] Create `(admin)` route group with `layout.tsx` (AdminLayout)
- [ ] Create `api` route group structure
- [ ] Update `src/app/layout.tsx` as RootLayout with providers
- [ ] Verify all layouts render without hydration errors

### T-003-02: Layout Components
- [ ] `PublicLayout.tsx`: Header, Footer, main, semantic HTML
- [ ] `DashboardLayout.tsx`: Sidebar, TopBar, main, responsive
- [ ] `AdminLayout.tsx`: Extended sidebar sections
- [ ] `AuthLayout.tsx`: Centered card, max-width
- [ ] `Sidebar.tsx`: Role-based nav items from config
- [ ] `TopBar.tsx`: User avatar/menu, theme toggle, notification bell
- [ ] `MobileDrawer.tsx`: Sheet/Drawer for mobile sidebar

### T-003-03: Navigation Configuration
- [ ] `src/config/navigation.ts`: Nav items per role
  - Visitor: Projects, Search, Login, Register
  - Investor: Dashboard, Comparison, Calculators, Enquiries
  - Society Manager: Projects, Plots, Enquiries, Documents, Settings
  - Org Staff: Projects, Plots, Enquiries, Documents, Settings
  - Platform Admin: Organizations, Users, Audit, Settings
- [ ] `useNavigation()` hook: Returns filtered nav for current user role

### T-003-04: Providers Setup
- [ ] `ThemeProvider.tsx`: next-themes, attribute="class", defaultTheme="system"
- [ ] `AuthProvider.tsx`: Better Auth client, session handling
- [ ] `ToasterProvider.tsx`: Sonner configuration
- [ ] `Providers.tsx`: Compose all providers
- [ ] Integrate in RootLayout

### T-003-05: API Response & Validation Layer
- [ ] `src/lib/api/response.ts`: `success()`, `error()`, `paginated()` helpers
- [ ] `src/lib/api/validation.ts`: `validateBody()`, `validateQuery()`, `validateParams()`
- [ ] `src/lib/api/errors.ts`: `ApiError`, `ValidationError`, `NotFoundError`, `ForbiddenError`
- [ ] `src/lib/api/error-handler.ts`: Global error handler middleware
- [ ] `src/lib/api/rate-limit.ts`: Rate limiter (IP-based, configurable)

### T-003-06: Utility Functions
- [ ] `cn.ts`: clsx + tailwind-merge
- [ ] `currency.ts`: `formatPKR()`, `parsePKR()`, `formatPKRCompact()` (lakhs/crores)
- [ ] `date.ts`: `formatDate()`, `formatDateTime()`, `relativeTime()`, `parsePKRDate()`
- [ ] `number.ts`: `formatNumber()`, `formatCompact()`, `parseNumber()`
- [ ] `permissions.ts`: `canAccess()`, `canManageOrganization()`, `isPlatformAdmin()`
- [ ] `validation.ts`: `emailSchema`, `phoneSchema`, `cnicSchema`, `plotNumberSchema`, `passwordSchema`

### T-003-07: Design System Integration
- [ ] Extend `tailwind.config.ts` with:
  - Colors: navy, blue, semantic (success, warning, error)
  - Font families: inter, plus-jakarta-sans
  - Spacing scale, border radius, shadows
  - Dark mode: class strategy
- [ ] Update `src/app/globals.css`: CSS variables for themes
- [ ] Create `src/lib/utils/tv.ts`: tailwind-variants wrapper

### T-003-08: Shared UI Components
- [ ] `Skeleton.tsx`: ProjectCard, PlotCard, TableRow, DashboardStat
- [ ] `ErrorBoundary.tsx`: Class component with fallback UI
- [ ] `EmptyState.tsx`: Icon, title, description, action button
- [ ] `Pagination.tsx`: Page numbers, prev/next, page size selector
- [ ] `DataTable.tsx`: Wrapper around TanStack Table (sort, filter, pagination)
- [ ] `PageHeader.tsx`: Title, description, breadcrumb, actions

### T-003-09: API Route Examples
- [ ] `GET /api/projects`: Paginated list with filters
- [ ] `GET /api/projects/[id]`: Single project with plots
- [ ] `POST /api/enquiries`: Create enquiry with validation
- [ ] Demonstrate response format, validation, error handling

### T-003-10: Validation Tests
- [ ] Unit: All utility functions (currency, date, number, permissions)
- [ ] Unit: Zod validation schemas
- [ ] Integration: Role-based navigation rendering
- [ ] Integration: API response format consistency
- [ ] Integration: Theme provider toggle
- [ ] E2E: Public routes accessible
- [ ] E2E: Protected routes redirect to login
- [ ] E2E: Dashboard loads per role
- [ ] Accessibility: axe-core on all layouts
- [ ] Code quality: lint, typecheck, test all pass