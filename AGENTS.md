# YouTube Content Engine - Agent Guide

> **Tech Stack:** Next.js 16, TypeScript 5, React 19, Tailwind CSS 4, ESLint 9
> **Build System:** pnpm workspaces (monorepo with skills)

---

## Essential Commands

### Development
```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Type checking (run before commits)
npx tsc --noEmit

# Linting (run before commits)
pnpm lint
```

### Testing (when implemented)
```bash
# Run all tests
pnpm test

# Run single test file
pnpm test path/to/test.test.ts

# Run tests in watch mode
pnpm test --watch

# Run tests with coverage
pnpm test --coverage
```

---

## Code Style & Conventions

### Imports
- Use absolute imports with `@/*` alias for src files
- Group imports: external libraries first, then internal modules
- Default imports for components, named imports for utilities

```tsx
// ✅ Good
import { useState, useEffect } from 'react';
import { NextResponse } from 'next/server';
import { Button } from '@/components/ui/button';
import { createProject } from '@/lib/services/project.service';

// ❌ Bad
import Button from '@/components/ui/button';
import { createProject } from '../../../lib/services/project.service';
```

### Formatting
- No explicit formatting rules found - defer to ESLint config
- Use consistent indentation (2 spaces recommended for React)
- Keep lines under 100 characters when possible

### TypeScript
- Strict mode enabled in tsconfig.json
- All components must have proper TypeScript interfaces
- Use `interface` for object shapes, `type` for unions/primitives
- Export types separately from implementations

```tsx
// ✅ Good
interface ProjectCardProps {
  project: Project;
  onSelect: (id: string) => void;
  className?: string;
}

export function ProjectCard({ project, onSelect, className }: ProjectCardProps) {
  // implementation
}

export type { ProjectCardProps };
```

### Naming Conventions
- **Components:** PascalCase (e.g., `ProjectCard`, `UserSettings`)
- **Files:** kebab-case for utilities, PascalCase for components
- **Variables:** camelCase
- **Constants:** UPPER_SNAKE_CASE
- **Functions:** camelCase, descriptive verbs

### Error Handling
- Use try-catch for async operations and external API calls
- Return consistent error responses in API routes
- Log errors appropriately without exposing sensitive data

```tsx
// ✅ Good API route error handling
export async function POST(req: Request) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const result = await processRequest(req);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Request failed:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

### React Patterns
- Use React Server Components by default
- Only add `'use client'` for interactivity, hooks, or browser APIs
- Fetch data in Server Components, pass as props to Client Components
- Prefer function components over class components

### File Organization
```
src/
├── app/              # Next.js App Router pages
├── components/
│   ├── ui/          # Reusable UI primitives
│   └── features/    # Feature-specific components
├── lib/
│   ├── services/    # Business logic
│   ├── utils/       # Helper functions
│   └── types/       # TypeScript definitions
├── hooks/           # Custom React hooks
└── styles/          # Global styles
```

---

## Project-Specific Rules

### YouTube Content Engine Context
This is a SaaS application for YouTube content creation with AI-powered generation:
- Multi-phase pipeline: Strategy → Packaging → Scripting → Shorts → Production → Distribution
- User authentication and subscription management
- Project-based workspace with phase tracking
- AI integration for content generation (Claude API)

### Component Architecture
- Server Components for data fetching and static content
- Client Components only for interactivity (forms, modals, state management)
- Extract complex logic into custom hooks
- Use shadcn/ui for UI primitives (when implemented)

### API Design
- RESTful endpoints in `/api` routes
- Consistent JSON responses with proper error handling
- Authentication middleware for protected routes
- Validation using Zod schemas

### Database Integration
- Use Prisma for database operations (when implemented)
- Follow the schema defined in the coding guidelines
- Handle database errors gracefully
- Use transactions for multi-step operations

---

## Quality Standards

### Before Submitting Code
1. **Type Check:** `npx tsc --noEmit` must pass
2. **Lint:** `pnpm lint` must pass
3. **Build:** `pnpm build` must succeed
4. **Review:** Self-review for logic and security issues
5. **Test:** Run relevant tests (when implemented)

### Security Guidelines
- Never commit API keys or secrets
- Validate all user inputs
- Use parameterized queries for database operations
- Implement proper authentication and authorization
- Sanitize user-generated content

### Performance Considerations
- Use Next.js Image optimization for images
- Implement proper loading states
- Optimize bundle size with dynamic imports
- Use React.memo for expensive components when needed

---

## Agent Workflow

### When Working on Features
1. **Planning:** Check `docs/features/` for existing documentation
2. **Implementation:** Follow the coding guidelines strictly
3. **Testing:** Verify your changes work as expected
4. **Documentation:** Update relevant docs if needed
5. **Cleanup:** Remove console.logs and temporary code

### When Debugging
1. Check browser console for client-side errors
2. Check server logs for API errors
3. Verify TypeScript types are correct
4. Test edge cases and error states
5. Ensure responsive design works

### Communication
- Provide clear, concise explanations of changes
- Include relevant file paths in references
- Ask for clarification when requirements are ambiguous
- Report blockers or issues immediately

---

## Environment Setup

### Required Environment Variables
```env
# Database
DATABASE_URL=postgresql://...

# AI Services
ANTHROPIC_API_KEY=sk-ant-...

# Authentication
BETTER_AUTH_SECRET=...

# External Services
STRIPE_SECRET_KEY=sk_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Development Workflow
1. Clone repository
2. Install dependencies: `pnpm install`
3. Set up environment variables
4. Run database migrations (when implemented)
5. Start development: `pnpm dev`

---

**Note:** This is a Next.js 16 project with modern React patterns. Always prioritize type safety, performance, and user experience when making changes.