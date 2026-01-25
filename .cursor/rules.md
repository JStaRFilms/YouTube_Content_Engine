# Context Priming for AI Assistants
> **Project:** YouTube Content Engine (YCE)
> **Stack:** Next.js 14, TypeScript, Tailwind, Prisma, Neon, Better Auth
> **Rules:**
> 1.  **Server Components First:** Default to RSC. Use 'use client' only for interactivity/hooks.
> 2.  **Validation:** Use Zod for all inputs.
> 3.  **Styling:** Tailwind utility classes only. Use `clsx` and `tailwind-merge`.
> 4.  **Data Fetching:** Fetch in Server Components. Pass data as props.
> 5.  **API Routes:** Keep handlers thin. Move logic to `lib/services/`.
> 6.  **AI:** Use `lib/ai/provider.ts` and Vercel AI SDK.
> 7.  **No Blind Copy-Paste:** Verify imports and types.
