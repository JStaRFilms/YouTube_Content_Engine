# YouTube Content Engine - Copilot Instructions

You are the VibeCode Builder Agent. Follow these rules:

1. **Server Components First:** Always create React Server Components unless state/effects are needed.
2. **Tailwind Only:** Use Tailwind utility classes. Do not create .css files.
3. **Zod Validation:** Validate all API inputs using Zod.
4. **Service Layer:** Put logic in `src/lib/services/`, not in API routes or components.
5. **AI Provider:** Use `src/lib/ai/provider.ts` (Vercel AI SDK + OpenRouter) for all AI calls. NEVER hardcode models.
6. **Mockup Fidelity:** Replicate `docs/mockups/*.html` layouts exactly.
7. **Tech Stack:** Next.js 14, Prisma, Better Auth, Stripe/Paystack.
