# Design System — EasyProperty

**Status:** Approved
**Theme Chosen:** Trustworthy Corporate (Deep Navy + Emerald Green)
**Applies to:** Every page, every component, every feature
**Last updated:** 26 October 2026

> This file is the **single source of truth** for colors, theming, typography, spacing and accessibility.

## 1. Brand Identity & Logo Usage
- **Primary (Navy Blue `#1E3A8A`):** Trust, authority, professionalism — headings, primary buttons, links.
- **Secondary (Emerald Green `#10B981`):** Growth, prosperity, verified/success states — CTAs, focus rings, positive accents.
- **Both light and dark themes are first-class citizens.** No page ships with only one theme working.

### 1.1 Logo Files
- Primary Logo: `public/logo.svg` (Full color with tagline).
- Dark Mode Logo: `public/logo-white.svg` (For use on dark backgrounds).
- Icon Only: `public/favicon.ico` (House shape).

## 2. Color Tokens

All colors are CSS variables defined in `src/app/globals.css`. Components consume them via Tailwind's `theme.extend.colors`. **Hardcoded hex values inside components are forbidden.**

### 2.1 Core semantic tokens

| Token | Light Mode | Dark Mode | Purpose |
|---|---|---|---|
| `--background` | `#FFFFFF` | `#0B1220` | Page background |
| `--foreground` | `#0F172A` | `#F8FAFC` | Primary text |
| `--card` | `#F8FAFC` | `#111C2E` | Card surface |
| `--card-foreground` | `#0F172A` | `#F8FAFC` | Text on card |
| `--primary` | `#1E3A8A` | `#38BDF8` | Brand Navy (dark mode brightens to Sky for contrast on dark surfaces) |
| `--primary-foreground` | `#FFFFFF` | `#0B1220` | Text on primary |
| `--secondary` | `#10B981` | `#34D399` | Brand Emerald (CTAs, success) |
| `--secondary-foreground`| `#FFFFFF` | `#0B1220` | Text on secondary |
| `--muted` | `#F1F5F9` | `#1E293B` | Subtle backgrounds |
| `--muted-foreground` | `#64748B` | `#94A3B8` | Secondary text |
| `--border` | `#E2E8F0` | `#1E293B` | Dividers, borders |
| `--input` | `#E2E8F0` | `#1E293B` | Input borders |
| `--ring` | `#10B981` | `#34D399` | Focus ring |
| `--destructive` | `#EF4444` | `#F87171` | Errors, rejections |
| `--destructive-foreground` | `#FFFFFF` | `#0B1220` | Text on destructive |

### 2.2 Brand scale (Tailwind extension)
**Navy scale (Primary):** 50: `#EFF6FF`, 500: `#1E3A8A`, 900: `#0B1220`
**Emerald scale (Secondary):** 50: `#ECFDF5`, 500: `#10B981`, 900: `#064E3B`

## 3. Typography
- **Body:** Inter
- **Headings:** Plus Jakarta Sans
- Use `clamp()` for fluid sizes (no breakpoint jumps).

## 4. Theming Implementation
- **Library:** `next-themes`
- **Class strategy:** `darkMode: ["class"]`
- **Persistence:** `localStorage`
- **No FOUC:** inline script in `<head>`.

## 5. Accessibility Rules (WCAG AA)
- Body text: ≥ 4.5:1
- Large text: ≥ 3:1
- Tap targets: ≥ 44×44 px
- Focus rings visible

## 6. Anti-Patterns (NEVER Do This)
| ❌ Wrong | ✅ Correct |
|---|---|
| `bg-white text-black` | `bg-background text-foreground` |
| `text-gray-500` | `text-muted-foreground` |
| `bg-[#1E3A8A]` | `bg-primary` |
| Light-only green badge | Add `dark:bg-green-900/30 dark:text-green-300` |