# Module 003: Application Foundation

## Overview
Establish the core application infrastructure including routing structure, layout components, design system integration, API layer foundation, and shared utilities.

## Scope
- Next.js App Router route groups and layout hierarchy
- Root layout with providers (Theme, Auth, Toaster)
- Dashboard layout with sidebar navigation per role
- API route structure and middleware chain
- Shared UI components (loading, error boundaries, skeletons)
- Design system token integration (Tailwind config)
- Utility libraries (date, currency, validation, permissions)

## Functional Requirements

### FR-001: Route Structure
- **Public routes**: `/`, `/projects`, `/projects/[id]`, `/search`, `/login`, `/register`
- **Investor routes**: `/dashboard` (protected), `/dashboard/comparison`, `/dashboard/calculators`
- **Society Manager routes**: `/dashboard/society` (protected), `/dashboard/society/projects`, `/dashboard/society/plots`, `/dashboard/society/enquiries`, `/dashboard/society/documents`
- **Org Staff routes**: `/dashboard/organization` (protected), similar to society
- **Admin routes**: `/admin` (protected), `/admin/organizations`, `/admin/users`, `/admin/audit`, `/admin/settings`
- **API routes**: `/api/auth/*`, `/api/projects/*`, `/api/plots/*`, `/api/enquiries/*`, `/api/documents/*`, `/api/admin/*`

### FR-002: Layout Components
- **RootLayout**: HTML structure, font loading, global styles, providers
- **PublicLayout**: Header, Footer, main content area
- **DashboardLayout**: Sidebar (role-based navigation), top bar (user menu, theme toggle), main content
- **AdminLayout**: Extended sidebar with admin sections
- **AuthLayout**: Centered card for login/register forms

### FR-003: Design System Integration
- Tailwind config with design tokens (colors, spacing, typography, shadows)
- CSS variables for light/dark themes
- Component class utilities (cn, tv)
- Responsive breakpoints matching design spec

### FR-004: API Foundation
- Standardized API response format (success, error, pagination)
- Request validation with Zod schemas
- Error handling middleware (ZodError, Prisma errors, auth errors)
- Rate limiting middleware
- CORS configuration

### FR-005: Shared Utilities
- `cn()`: className merger (clsx + tailwind-merge)
- `formatCurrency()`: PKR formatting with decimals
- `formatDate()`: Pakistani locale (dd/MM/yyyy)
- `formatNumber()`: Pakistani number formatting (lakhs/crores)
- `permissions`: Role-based access helpers
- `validation`: Common Zod schemas (email, phone, CNIC, plot number)

## Non-Functional Requirements

### NFR-001: Performance
- Route-level code splitting
- Static generation for public pages where possible
- Edge runtime for middleware

### NFR-002: Accessibility
- Semantic HTML in layouts
- Skip to main content link
- ARIA landmarks
- Focus management in sidebar

### NFR-003: Developer Experience
- Type-safe route params with Zod
- Auto-generated API client types
- Consistent file/folder naming

## Acceptance Criteria
- [ ] All route groups render without errors
- [ ] Dashboard sidebar shows correct items per role
- [ ] Theme toggle works (light/dark/system)
- [ ] API response format consistent across endpoints
- [ ] Zod validation returns 400 with field errors
- [ ] Error boundary catches render errors
- [ ] Tailwind design tokens applied correctly
- [ ] Utility functions have 100% test coverage