## Issue #5: Project Dashboard

**Title:** [Dashboard] Create project list view with filtering and sorting

**Labels:** `MUS`, `dashboard`, `FR-101`, `priority-high`

**Depends On:** Issue #2 (Database), Issue #3 (Auth)

**Estimated Effort:** M (3-4 hours)

---

### User Story

As a user, I want to see all my video projects in a dashboard, so I can track progress, continue working, or start new projects.

### Acceptance Criteria

- [ ] Dashboard shows only current user's projects
- [ ] Projects sorted by last updated (most recent first)
- [ ] Each project card shows: title, current phase, status badge, last updated
- [ ] Empty state for users with no projects ("Create your first project")
- [ ] "New Project" button prominently displayed
- [ ] Usage counter shows "X/Y projects used this month"
- [ ] Clicking a project card navigates to project detail

---

### Technical Specification

#### Data Flow

```
1. User navigates to /dashboard
2. Middleware checks auth → redirect if not logged in
3. Server Component fetches projects for current user
4. Render ProjectGrid with ProjectCard components
5. Click on card → navigate to /projects/[id]
```

#### API Contract

**No separate API needed** - data fetched directly in Server Component.

```typescript
// src/services/project.service.ts

import { prisma } from '@/lib/db';
import { Project, Phase, ProjectStatus } from '@prisma/client';

export interface ProjectWithMeta extends Project {
  phaseProgress: number; // 0-100 percentage
}

export async function getProjectsForUser(userId: string): Promise<ProjectWithMeta[]> {
  const projects = await prisma.project.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });

  return projects.map(project => ({
    ...project,
    phaseProgress: calculatePhaseProgress(project.currentPhase),
  }));
}

export async function getProjectCountThisMonth(userId: string): Promise<number> {
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  return prisma.project.count({
    where: {
      userId,
      createdAt: { gte: startOfMonth },
    },
  });
}

function calculatePhaseProgress(phase: Phase): number {
  const phaseOrder: Phase[] = [
    'STRATEGY', 'PACKAGING', 'SCRIPTING', 'SHORTS', 'PRODUCTION', 'DISTRIBUTION'
  ];
  const index = phaseOrder.indexOf(phase);
  return Math.round((index / (phaseOrder.length - 1)) * 100);
}
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/app/(dashboard)/dashboard/page.tsx` | Server | Main dashboard page |
| `src/app/(dashboard)/layout.tsx` | Server | Dashboard layout with sidebar |
| `src/components/features/dashboard/ProjectGrid.tsx` | Server | Grid of project cards |
| `src/components/features/dashboard/ProjectCard.tsx` | Client | Individual project card (clickable) |
| `src/components/features/dashboard/EmptyState.tsx` | Server | No projects message |
| `src/components/features/dashboard/UsageMeter.tsx` | Server | X/Y projects counter |
| `src/components/features/dashboard/DashboardHeader.tsx` | Server | Title + New Project button |

#### Dashboard Page

```tsx
// src/app/(dashboard)/dashboard/page.tsx

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { getProjectsForUser, getProjectCountThisMonth } from '@/services/project.service';
import { getUserPlan } from '@/services/subscription.service';
import { PLAN_CONFIG } from '@/lib/paystack';
import { DashboardHeader } from '@/components/features/dashboard/DashboardHeader';
import { ProjectGrid } from '@/components/features/dashboard/ProjectGrid';
import { EmptyState } from '@/components/features/dashboard/EmptyState';
import { UsageMeter } from '@/components/features/dashboard/UsageMeter';

export default async function DashboardPage() {
  // 1. Get authenticated user
  const session = await auth.api.getSession({ headers: {} });
  if (!session?.user) {
    redirect('/login');
  }

  // 2. Fetch data in parallel
  const [projects, projectCount, plan] = await Promise.all([
    getProjectsForUser(session.user.id),
    getProjectCountThisMonth(session.user.id),
    getUserPlan(session.user.id),
  ]);

  // 3. Get plan limits
  const planConfig = PLAN_CONFIG[plan];
  const limit = planConfig.projectsPerMonth;
  const isAtLimit = limit !== Infinity && projectCount >= limit;

  return (
    <div className="container py-8">
      <DashboardHeader 
        projectCount={projects.length}
        canCreateNew={!isAtLimit}
      />

      <UsageMeter 
        used={projectCount}
        limit={limit}
        plan={plan}
      />

      {projects.length === 0 ? (
        <EmptyState />
      ) : (
        <ProjectGrid projects={projects} />
      )}
    </div>
  );
}
```

#### Project Card Component

```tsx
// src/components/features/dashboard/ProjectCard.tsx

'use client';

import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { formatDistanceToNow } from 'date-fns';
import { Phase, ProjectStatus } from '@prisma/client';

interface ProjectCardProps {
  id: string;
  title: string;
  niche: string | null;
  currentPhase: Phase;
  status: ProjectStatus;
  phaseProgress: number;
  updatedAt: Date;
}

const PHASE_LABELS: Record<Phase, string> = {
  STRATEGY: '📊 Strategy',
  PACKAGING: '🎨 Packaging',
  SCRIPTING: '✍️ Scripting',
  SHORTS: '📱 Shorts',
  PRODUCTION: '🎬 Production',
  DISTRIBUTION: '📢 Distribution',
};

const STATUS_COLORS: Record<ProjectStatus, string> = {
  DRAFT: 'bg-gray-500',
  IN_PROGRESS: 'bg-blue-500',
  COMPLETED: 'bg-green-500',
  ARCHIVED: 'bg-gray-400',
};

export function ProjectCard({
  id,
  title,
  niche,
  currentPhase,
  status,
  phaseProgress,
  updatedAt,
}: ProjectCardProps) {
  const router = useRouter();

  return (
    <Card 
      className="cursor-pointer transition-all hover:ring-2 hover:ring-primary hover:shadow-lg"
      onClick={() => router.push(`/projects/${id}`)}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg line-clamp-2">{title}</CardTitle>
            {niche && (
              <CardDescription className="mt-1">{niche}</CardDescription>
            )}
          </div>
          <Badge className={STATUS_COLORS[status]}>
            {status.replace('_', ' ')}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {/* Current Phase */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Current Phase</span>
            <span className="font-medium">{PHASE_LABELS[currentPhase]}</span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <Progress value={phaseProgress} className="h-2" />
            <p className="text-xs text-muted-foreground text-right">
              {phaseProgress}% complete
            </p>
          </div>

          {/* Last Updated */}
          <p className="text-xs text-muted-foreground">
            Updated {formatDistanceToNow(updatedAt, { addSuffix: true })}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### Empty State Component

```tsx
// src/components/features/dashboard/EmptyState.tsx

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FileVideo, Sparkles } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-full bg-primary/10 p-6 mb-6">
        <FileVideo className="h-12 w-12 text-primary" />
      </div>
      
      <h2 className="text-2xl font-bold mb-2">No projects yet</h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        Create your first video project and let AI help you with research, 
        titles, scripts, and more.
      </p>
      
      <Button asChild size="lg">
        <Link href="/new">
          <Sparkles className="mr-2 h-4 w-4" />
          Create Your First Project
        </Link>
      </Button>
    </div>
  );
}
```

#### Usage Meter Component

```tsx
// src/components/features/dashboard/UsageMeter.tsx

import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Plan } from '@prisma/client';

interface UsageMeterProps {
  used: number;
  limit: number;
  plan: Plan;
}

export function UsageMeter({ used, limit, plan }: UsageMeterProps) {
  const isUnlimited = limit === Infinity;
  const percentage = isUnlimited ? 0 : Math.round((used / limit) * 100);
  const isNearLimit = percentage >= 80;
  const isAtLimit = percentage >= 100;

  return (
    <div className="mb-8 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-sm font-medium">
            Projects this month
          </p>
          <p className="text-2xl font-bold">
            {used}
            {!isUnlimited && (
              <span className="text-muted-foreground font-normal">
                {' '}/ {limit}
              </span>
            )}
            {isUnlimited && (
              <span className="text-muted-foreground text-sm font-normal ml-2">
                Unlimited
              </span>
            )}
          </p>
        </div>

        {plan === 'FREE' && (
          <Button asChild variant="outline" size="sm">
            <Link href="/pricing">Upgrade</Link>
          </Button>
        )}
      </div>

      {!isUnlimited && (
        <Progress 
          value={percentage} 
          className={`h-2 ${isNearLimit ? 'bg-orange-100' : ''} ${isAtLimit ? 'bg-red-100' : ''}`}
        />
      )}

      {isAtLimit && (
        <p className="text-sm text-destructive mt-2">
          You've reached your monthly limit.{' '}
          <Link href="/pricing" className="underline">
            Upgrade to create more projects
          </Link>
        </p>
      )}
    </div>
  );
}
```

---

### Implementation Pseudocode

```
1. CREATE service file:
   - src/services/project.service.ts
   - getProjectsForUser(userId) - fetch with ordering
   - getProjectCountThisMonth(userId) - count for usage meter
   - calculatePhaseProgress(phase) - convert phase to percentage

2. CREATE dashboard layout:
   - src/app/(dashboard)/layout.tsx - sidebar + main area
   - Include navigation: Dashboard, Projects, Settings

3. CREATE dashboard page:
   - src/app/(dashboard)/dashboard/page.tsx
   - Fetch session, projects, usage count in parallel
   - Render header, usage meter, grid

4. CREATE components:
   - DashboardHeader.tsx - Title + New Project button
   - ProjectGrid.tsx - CSS grid of cards
   - ProjectCard.tsx - Clickable card with phase/status
   - EmptyState.tsx - CTA for first project
   - UsageMeter.tsx - X/Y progress bar

5. STYLE with Tailwind:
   - Grid: 1 col mobile, 2 cols tablet, 3 cols desktop
   - Cards: hover effect with ring
   - Progress bar: color changes near limit

6. TEST:
   - Login as test user
   - See empty state (no projects)
   - Create a project (Issue #6)
   - See project appear in grid
   - Check usage meter shows 1/10 (Pro)
```

---

### UI/UX Notes

- **Grid Layout**: Responsive grid with 1 column on mobile, 2 on tablet, 3 on desktop
- **Card Hover**: Subtle scale + ring effect to indicate clickability
- **Status Badges**: Color-coded (Draft=gray, In Progress=blue, Completed=green)
- **Phase Emoji**: Each phase has an emoji shortcut for quick recognition
- **Progress Bar**: Visual indicator of how far through the pipeline
- **Usage Meter**: Prominent at top, turns orange at 80%, red at 100%

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] Visit `/dashboard` logged in → see dashboard
- [ ] Visit `/dashboard` logged out → redirect to `/login`
- [ ] Empty state shows when no projects exist
- [ ] Create project → appears in grid immediately after refresh
- [ ] Click project card → navigates to `/projects/[id]`
- [ ] Projects sorted by most recently updated
- [ ] Usage meter shows correct count
- [ ] Free user sees "Upgrade" button
- [ ] At limit, "New Project" button disabled or shows upgrade CTA
