# Naming Conventions

<!-- Document project naming conventions. -->
# Naming Conventions

Mandatory across the EasyProperty codebase.

## 1. Files and Folders
| Kind | Convention | Example |
|---|---|---|
| React components | `PascalCase.tsx` | `ProjectCard.tsx` |
| Feature folders | `kebab-case` | `src/features/investor-comparison/` |
| Utility files | `kebab-case.ts` | `src/lib/problem-details.ts` |

## 2. TypeScript Identifiers
| Kind | Convention | Example |
|---|---|---|
| Components | `PascalCase` | `ProjectCard` |
| Types / Interfaces | `PascalCase` | `HousingProject` |
| Enums | `PascalCase` / `UPPER_SNAKE_CASE` | `ProjectStatus.PUBLISHED` |
| Variables / Functions | `camelCase` | `calculateInstallment` |
| Zod schemas | `camelCase` + `Schema` suffix | `createProjectSchema` |

## 3. Database (Prisma)
| Kind | Convention | Example |
|---|---|---|
| Model | `PascalCase` singular | `Organization`, `Project` |
| Field | `camelCase` | `organizationId` |
| Enum values | `UPPER_SNAKE_CASE` | `PENDING_REVIEW` |

## 4. Environment Variables
- `UPPER_SNAKE_CASE` (e.g., `DATABASE_URL`).
- Never commit `.env` files.