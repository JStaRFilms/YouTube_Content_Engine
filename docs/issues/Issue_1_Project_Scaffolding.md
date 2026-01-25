## Issue #1: Project Scaffolding

**Title:** [Setup] Initialize Next.js 14 project with core dependencies

**Labels:** `MUS`, `setup`, `infrastructure`

**User Story:**
As a developer, I want the project scaffolded with all dependencies, so I can start building features.

**Proposed Solution:**
1. `npx create-next-app@latest youtube-content-engine --typescript --tailwind --app`
2. Install: Prisma, Better Auth, Stripe, Anthropic SDK, Zod, shadcn/ui
3. Configure: ESLint, TypeScript strict, path aliases
4. Setup: Folder structure per Coding Guidelines

**Acceptance Criteria:**
- [x] Next.js 14 app running on localhost:3000
- [x] All dependencies installed
- [x] Folder structure matches Coding Guidelines
- [x] TypeScript strict mode enabled
- [x] shadcn/ui initialized
