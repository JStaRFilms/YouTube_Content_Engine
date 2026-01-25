# YouTube Content Engine - AI Assistant Context

## Project Overview
- **Name:** YouTube Content Engine (YCE)
- **Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Prisma, Neon (PostgreSQL), Better Auth, Vercel AI SDK + OpenRouter.
- **Goal:** Automate YouTube video production pipeline.

## Coding Guidelines

### 1. Next.js App Router
- **Default to Server Components (RSC).** Only use `'use client'` when necessary (interactivity, hooks).
- **Data Fetching:** Fetch data in Server Components and pass as props. Avoid `useEffect` for data fetching.

### 2. API Routes
- **Thin Controllers:** API routes (`app/api/...`) should only handle request/response.
- **Service Layer:** Business logic MUST live in `lib/services/*.service.ts`.
- **Validation:** Use Zod schemas for all inputs (`types/*.ts`).

### 3. AI Generation (Vercel AI SDK)
- **Single Source:** All AI model configuration lives in `src/lib/ai/provider.ts`.
- **Imports:** Import `model` from `@/lib/ai/provider`. NEVER hardcode model names.
- **Patterns:**
  - `generateText` for single responses.
  - `streamText` for long content.
  - `generateObject` with Zod for structured data.

### 4. Database (Prisma)
- Use `prisma` client from `@/lib/db`.
- Schema defined in `prisma/schema.prisma`.

### 5. UI Components
- **Library:** Use `shadcn/ui` components from `@/components/ui`.
- **Styling:** Tailwind CSS utility classes. No custom CSS files.
- **Icons:** Lucide React.

### 6. Project Structure
- `src/app`: Routes
- `src/components/ui`: shadcn primitives
- `src/components/features`: Feature-specific components
- `src/lib/services`: Business logic
- `src/lib/ai`: AI logic and prompts

## Key Files
- `docs/Project_Requirements.md`: PRD
- `docs/Coding_Guidelines.md`: Full coding standards
- `docs/mockups/*.html`: UI Source of Truth
