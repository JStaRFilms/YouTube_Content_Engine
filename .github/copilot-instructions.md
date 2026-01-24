# YouTube Content Engine - GitHub Copilot Instructions

## Project Overview
YouTube Content Engine (YCE) is a Next.js 14 application that automates the complete YouTube video production pipeline from ideation to distribution.

## Core Architecture
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS (utility classes only)
- **Database**: Neon (PostgreSQL) with Prisma ORM
- **Authentication**: Better Auth
- **AI**: Claude API (Anthropic)
- **Payments**: Stripe

## Coding Standards

### 1. Component Patterns
- Default to Server Components
- Only use 'use client' for interactivity or browser APIs
- Fetch data in Server Components, pass down as props
- Use shadcn/ui for all UI primitives

### 2. Data Flow
- Use service layer for database operations
- Validate all inputs with Zod schemas
- API routes should be thin controllers
- Wrap AI calls in try-catch blocks

### 3. Database Schema
```typescript
// Key models: User, Project, Subscription
// Phase outputs stored as JSON fields
// Enums: Plan, ProjectStatus, Phase
```

### 4. AI Generation Pattern
1. Define prompt template with placeholders
2. Create typed service function
3. Expose via API route with auth
4. Return structured JSON response

## Feature Requirements
Implement all MUS (Minimum Usable State) features:
- FR-001 to FR-026: Core Engine
- FR-100 to FR-108: SaaS Specific

## UI/UX Guidelines
- Follow mockup designs exactly from `/docs/mockups/*_v2.html`
- Maintain "Professional Trust x Playful Creativity" aesthetic
- Use variables and classes from design system
- Ensure mobile responsiveness

## File Structure
```
src/
├── app/ (Next.js App Router)
├── components/ (UI and feature components)
├── lib/ (services, auth, ai logic)
├── hooks/ (custom React hooks)
└── types/ (TypeScript definitions)
```

## Important Commands
- `npx tsc --noEmit` - Type checking
- `npm run lint` - Linting
- `pnpm dev` - Development server

## Must-Do Before Committing
1. Run type checking and linting
2. Ensure no console.log statements
3. Verify loading and error states
4. Check mobile responsiveness

Remember: Default to Server Components, Use Zod for validation, Style with Tailwind utility classes only.