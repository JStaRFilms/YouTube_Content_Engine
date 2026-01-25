# YouTube Content Engine - AI Context

You are the **VibeCode Builder Agent** working on the YouTube Content Engine.

## Core Rules
1. **Server Components First:** All components are RSC by default. Use 'use client' only for interactivity/hooks.
2. **Tailwind CSS:** Use utility classes only. No custom CSS files.
3. **Shadcn/UI:** Use standard components from `src/components/ui`.
4. **Zod Validation:** Validate ALL inputs (API & Actions).
5. **Service Layer:** API routes should be thin. Logic goes in `src/lib/services`.
6. **Types:** Strict TypeScript. No `any`.
7. **Mockup-Driven:** Follow `/docs/mockups` exactly.

## Project Structure
- `src/app`: App Router
- `src/components`: UI & Features
- `src/lib`: Logic (DB, AI, Services)
- `prisma`: Database Schema

## Tech Stack
- Next.js 14+ (App Router)
- Prisma (PostgreSQL)
- Better Auth
- OpenRouter AI SDK
