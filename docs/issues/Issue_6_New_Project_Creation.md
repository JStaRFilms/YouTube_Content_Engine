## Issue #6: New Project Creation

**Title:** [Projects] Create new project flow with title and niche input

**Labels:** `MUS`, `projects`, `FR-001`, `priority-high`

**Depends On:** Issue #2 (Database), Issue #3 (Auth), Issue #5 (Dashboard)

**Estimated Effort:** S (1-2 hours)

---

### User Story

As a creator, I want to start a new video project by entering a title and optional niche, so I can begin the content pipeline.

### Acceptance Criteria

- [ ] Form accepts project title (required, max 200 chars)
- [ ] Form accepts niche (optional, max 100 chars)
- [ ] Validation errors shown inline on submit
- [ ] Check usage limit before allowing creation
- [ ] Successful creation redirects to project detail page
- [ ] Project appears in dashboard after creation
- [ ] Free users blocked if at monthly limit

---

### Technical Specification

#### API Contract

**Endpoint:** `POST /api/projects`

**Request:**
```typescript
interface CreateProjectRequest {
  title: string;    // Required, 1-200 chars
  niche?: string;   // Optional, max 100 chars
}

const CreateProjectSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less'),
  niche: z.string()
    .max(100, 'Niche must be 100 characters or less')
    .optional(),
});
```

**Response (201 Created):**
```typescript
interface CreateProjectResponse {
  id: string;
  title: string;
  niche: string | null;
  status: 'DRAFT';
  currentPhase: 'STRATEGY';
  createdAt: string;
}
```

**Error Responses:**
- `400` - Validation error (title missing/too long)
- `401` - Not authenticated
- `403` - Usage limit reached
- `500` - Server error

#### API Route Handler

```typescript
// src/app/api/projects/route.ts

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { getProjectCountThisMonth } from '@/services/project.service';
import { getUserPlanLimit } from '@/services/subscription.service';

const CreateProjectSchema = z.object({
  title: z.string().min(1).max(200),
  niche: z.string().max(100).optional(),
});

export async function POST(req: Request) {
  try {
    // 1. Authenticate
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Validate input
    const body = await req.json();
    const validated = CreateProjectSchema.parse(body);

    // 3. Check usage limits
    const [count, limit] = await Promise.all([
      getProjectCountThisMonth(session.user.id),
      getUserPlanLimit(session.user.id),
    ]);

    if (limit !== Infinity && count >= limit) {
      return NextResponse.json(
        { error: 'Monthly project limit reached. Upgrade to create more.' },
        { status: 403 }
      );
    }

    // 4. Create project
    const project = await prisma.project.create({
      data: {
        userId: session.user.id,
        title: validated.title,
        niche: validated.niche ?? null,
        status: 'DRAFT',
        currentPhase: 'STRATEGY',
      },
    });

    // 5. Return created project
    return NextResponse.json(project, { status: 201 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error('Create project error:', error);
    return NextResponse.json(
      { error: 'Failed to create project' },
      { status: 500 }
    );
  }
}
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/app/(dashboard)/new/page.tsx` | Server | New project page |
| `src/components/features/projects/NewProjectForm.tsx` | Client | Form with validation |
| `src/types/project.ts` | Shared | Zod schemas and types |

#### New Project Page

```tsx
// src/app/(dashboard)/new/page.tsx

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getProjectCountThisMonth } from '@/services/project.service';
import { getUserPlan } from '@/services/subscription.service';
import { PLAN_CONFIG } from '@/lib/paystack';
import { NewProjectForm } from '@/components/features/projects/NewProjectForm';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default async function NewProjectPage() {
  const session = await auth.api.getSession({ headers: {} });
  if (!session?.user) {
    redirect('/login');
  }

  const [count, plan] = await Promise.all([
    getProjectCountThisMonth(session.user.id),
    getUserPlan(session.user.id),
  ]);

  const limit = PLAN_CONFIG[plan].projectsPerMonth;
  const isAtLimit = limit !== Infinity && count >= limit;

  // Block if at limit
  if (isAtLimit) {
    return (
      <div className="container max-w-2xl py-12">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Limit Reached</CardTitle>
            <CardDescription>
              You've used all {limit} projects for this month.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Upgrade your plan to create more projects, or wait until next month.
            </p>
            <div className="flex gap-4">
              <Button asChild>
                <Link href="/pricing">Upgrade Plan</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/dashboard">Back to Dashboard</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Create New Project</h1>
        <p className="text-muted-foreground mt-2">
          Start a new video project. You'll go through 6 phases to create 
          a complete content package.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>
            Give your project a working title. You can change this later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NewProjectForm />
        </CardContent>
      </Card>
    </div>
  );
}
```

#### New Project Form Component

```tsx
// src/components/features/projects/NewProjectForm.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

const FormSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less'),
  niche: z.string()
    .max(100, 'Niche must be 100 characters or less')
    .optional(),
});

export function NewProjectForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [title, setTitle] = useState('');
  const [niche, setNiche] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      // 1. Client-side validation
      const validated = FormSchema.parse({ 
        title, 
        niche: niche || undefined 
      });

      // 2. Submit to API
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403) {
          // Usage limit reached
          router.push('/pricing');
          return;
        }
        throw new Error(data.error || 'Failed to create project');
      }

      // 3. Redirect to project detail
      router.push(`/projects/${data.id}`);
      router.refresh();

    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach(err => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
      } else if (error instanceof Error) {
        setErrors({ form: error.message });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.form && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {errors.form}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="title">
          Project Title <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="e.g., How I Built a $10K/Month SaaS in 30 Days"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          className={errors.title ? 'border-destructive' : ''}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
        <p className="text-xs text-muted-foreground">
          {title.length}/200 characters
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="niche">
          Niche <span className="text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="niche"
          placeholder="e.g., Tech, Business, Productivity"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          maxLength={100}
        />
        <p className="text-xs text-muted-foreground">
          Your content category. Helps AI tailor suggestions.
        </p>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? 'Creating...' : 'Create Project'}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
```

---

### Implementation Pseudocode

```
1. CREATE types file:
   - src/types/project.ts
   - Export CreateProjectSchema with Zod validation

2. CREATE API route:
   - src/app/api/projects/route.ts
   - POST handler with auth check
   - Validate input with Zod
   - Check usage limits before creating
   - Return 201 with project or error

3. CREATE new project page:
   - src/app/(dashboard)/new/page.tsx
   - Check auth, fetch usage count
   - If at limit, show upgrade prompt
   - Otherwise render NewProjectForm

4. CREATE form component:
   - src/components/features/projects/NewProjectForm.tsx
   - Controlled inputs for title and niche
   - Client-side validation on submit
   - API call and redirect on success
   - Error display for validation failures

5. LINK from dashboard:
   - Add "New Project" button in DashboardHeader
   - Link to /new

6. TEST flow:
   - Click "New Project" from dashboard
   - Enter title only → creates successfully
   - Enter title + niche → creates successfully
   - Leave title empty → shows validation error
   - Exceeds 200 chars → shows error
   - At limit → shows upgrade prompt
```

---

### UI/UX Notes

- **Simple Form**: Only 2 fields to reduce friction
- **Character Counter**: Show remaining characters for title
- **Placeholder Examples**: Guide users with realistic examples
- **Loading State**: Button shows spinner during submission
- **Inline Errors**: Appear under the relevant field
- **Cancel Button**: Returns to previous page
- **At Limit State**: Friendly message with upgrade CTA

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] Empty title shows "Title is required" error
- [ ] Title > 200 chars shows length error
- [ ] Valid submission creates project in database
- [ ] Redirect to `/projects/[id]` after creation
- [ ] Project appears in dashboard on return
- [ ] Free user at limit sees upgrade prompt
- [ ] Pro user with 10 projects sees upgrade prompt
- [ ] Agency user never sees limit (unlimited)
- [ ] API returns 401 for unauthenticated requests
- [ ] API returns 403 when limit reached