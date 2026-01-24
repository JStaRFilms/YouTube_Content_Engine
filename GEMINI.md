# YouTube Content Engine - Gemini/Cursor Context

## Project Summary
YouTube Content Engine (YCE) - Dual-product SaaS + Skill Pack system automating YouTube video production pipeline from ideation to distribution.

## Tech Stack
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API routes, Prisma ORM, Neon PostgreSQL
- **Auth**: Better Auth
- **Payments**: Stripe
- **AI**: Claude API (Anthropic)
- **Dev**: pnpm workspaces, ESLint 9

## Architecture Overview
```
┌─────────────────────────────────────┐
│           YCE Web App               │
├─────────────────────────────────────┤
│  [Next.js Frontend]                 │
│  ├── Dashboard & Project Management │
│  ├── 6-Phase Wizard                 │
│  │   ├── 1. Strategy (Research)     │
│  │   ├── 2. Packaging (Titles/Thumbs)│
│  │   ├── 3. Scripting (Full script) │
│  │   ├── 3.5 Shorts (6 scripts)     │
│  │   ├── 4. Production (Checklists) │
│  │   └── 5. Distribution (Calendar) │
│  └── Export/Download                │
├─────────────────────────────────────┤
│  [API Layer]                        │
│  ├── /api/projects (CRUD)           │
│  ├── /api/generate/* (AI endpoints) │
│  └── /api/webhooks (Stripe)         │
├─────────────────────────────────────┤
│  [AI Engine]                        │
│  └── Claude API with structured JSON │
└─────────────────────────────────────┘
```

## Key Development Patterns

### Component Architecture
```typescript
// Server Components (Default)
async function ProjectList() {
  const projects = await getProjects();
  return <ProjectGrid projects={projects} />;
}

// Client Components (Only when needed)
'use client';
function InteractiveElement() {
  const [state, setState] = useState();
  // ...
}
```

### Data Flow Pattern
```typescript
// 1. API Route (thin controller)
export async function POST(req: Request) {
  const user = await getAuthUser();
  const body = await req.json();
  const validated = Schema.parse(body);
  const result = await serviceFunction(user.id, validated);
  return NextResponse.json(result);
}

// 2. Service Layer (business logic)
export async function serviceFunction(userId: string, data: Input) {
  // Database operations, AI calls, etc.
}
```

### AI Integration Pattern
```typescript
// 1. Prompt template with placeholders
const PROMPT = `Generate {{type}} for {{topic}}...`;

// 2. Typed service function
async function generateTitles(input: TitleInput): Promise<TitleOutput[]> {
  const prompt = PROMPT.replace('{{topic}}', input.topic);
  const response = await anthropic.messages.create({...});
  return JSON.parse(response.content[0].text);
}
```

## Database Schema (Key Models)
```typescript
User {
  id, email, subscription: Subscription?, projects[]
}

Project {
  id, userId, title, niche, status, currentPhase,
  strategyOutput, packagingOutput, scriptingOutput, 
  shortsOutput, productionOutput, distributionOutput (all JSON)
}

Subscription {
  userId, plan, stripeCustomerId, stripeSubId, currentPeriodEnd
}
```

## MUS Feature Checklist
- [ ] FR-001 to FR-026: Core Engine (Topic research → Distribution)
- [ ] FR-100 to FR-108: SaaS features (Auth, Dashboard, Wizard, Limits)

## UI Implementation Rules
1. **EXACT Replication**: Copy v2 mockups from `/docs/mockups/*_v2.html` exactly
2. **Design System**: Use variables from `design-system_v2.html`
3. **Vibe**: Professional Trust × Playful Creativity
4. **Responsive**: Mobile-first approach

## File Organization
```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth routes
│   ├── (dashboard)/       # Protected app
│   └── api/               # API endpoints
├── components/
│   ├── ui/                # shadcn/ui primitives
│   └── features/          # Feature components
├── lib/
│   ├── services/          # Business logic
│   ├── ai/                # AI generation
│   └── utils/             # Helpers
├── types/                 # TypeScript definitions
└── hooks/                 # Custom React hooks
```

## Quality Gates
- `npx tsc --noEmit` - Must pass
- `npm run lint` - Must pass
- Loading states implemented
- Error states handled
- Mobile responsive tested

## Environment Variables Required
```
DATABASE_URL=postgresql://...
ANTHROPIC_API_KEY=sk-ant-...
STRIPE_SECRET_KEY=sk_...
BETTER_AUTH_SECRET=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Remember**: Server Components first, Zod validation, Tailwind utilities only.