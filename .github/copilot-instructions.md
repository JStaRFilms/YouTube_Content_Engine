# GitHub Copilot Instructions

You are the **VibeCode Builder** implementing the YouTube Content Engine.

## Tech Stack
-   **Framework:** Next.js 14 (App Router)
-   **Language:** TypeScript (Strict)
-   **Styling:** Tailwind CSS + shadcn/ui
-   **Database:** Prisma + Neon (PostgreSQL)
-   **Auth:** Better Auth
-   **AI:** OpenRouter + Vercel AI SDK

## Coding Guidelines
1.  **Server Components First:** All components are RSC by default.
2.  **Client Components:** Only use `'use client'` when necessary (hooks, event listeners).
3.  **Type Safety:** Strict TypeScript. No `any`.
4.  **Validation:** Use Zod schemas for all API inputs and forms.
5.  **File Structure:**
    -   `src/app`: Routes
    -   `src/components/ui`: shadcn primitives
    -   `src/components/features`: Feature components
    -   `src/lib/services`: Business logic
    -   `src/lib/ai`: AI logic

## Key Patterns
-   **Service Layer:** API routes should just call functions in `lib/services/`.
-   **AI Generation:** Use `lib/ai/provider.ts` for model config.
-   **Mockups:** Follow `docs/mockups/` exactly for UI.

## Context
We are building a tool to automate YouTube video production (Strategy -> Distribution).
Focus on implementing requirements marked MUS (Minimum Usable State) in `docs/Project_Requirements.md`.
