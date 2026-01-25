## Issue #7: Project Detail View

**Title:** [Projects] Create project detail page with phase navigation

**Labels:** `MUS`, `projects`, `FR-103`, `priority-high`

**Depends On:** Issue #2 (Database), Issue #3 (Auth), Issue #6 (Create Project)

**Estimated Effort:** L (4-6 hours)

---

### User Story

As a user, I want to see all phases of my video project and navigate between them, so I can work through the content pipeline non-linearly.

### Acceptance Criteria

- [ ] Project title displayed prominently at top
- [ ] Sidebar shows all 6 phases with status indicators
- [ ] Clicking a phase loads that section's content
- [ ] Current phase highlighted in sidebar
- [ ] Completed phases show checkmark icon
- [ ] Pending phases shown dimmed but clickable
- [ ] Phase content area shows output or generation UI
- [ ] Can save and continue later (auto-persist)
- [ ] 404 page if project doesn't exist or belongs to other user

---

### Technical Specification

#### Route Structure

```
/projects/[id]              → Project detail (default to current phase)
/projects/[id]/strategy     → Phase 1: Strategy
/projects/[id]/packaging    → Phase 2: Packaging
/projects/[id]/scripting    → Phase 3: Scripting
/projects/[id]/shorts       → Phase 3.5: Shorts
/projects/[id]/production   → Phase 4: Production
/projects/[id]/distribution → Phase 5: Distribution
```

#### Data Flow

```
1. User navigates to /projects/[id]
2. Server fetches project by ID
3. Verify project belongs to current user
4. Render layout with sidebar + phase content
5. Phase tabs are dynamic routes under [id]/[phase]
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/app/(dashboard)/projects/[id]/layout.tsx` | Server | Project layout with sidebar |
| `src/app/(dashboard)/projects/[id]/page.tsx` | Server | Redirect to current phase |
| `src/app/(dashboard)/projects/[id]/strategy/page.tsx` | Server | Strategy phase content |
| `src/app/(dashboard)/projects/[id]/packaging/page.tsx` | Server | Packaging phase content |
| `src/app/(dashboard)/projects/[id]/scripting/page.tsx` | Server | Scripting phase content |
| `src/app/(dashboard)/projects/[id]/shorts/page.tsx` | Server | Shorts phase content |
| `src/app/(dashboard)/projects/[id]/production/page.tsx` | Server | Production phase content |
| `src/app/(dashboard)/projects/[id]/distribution/page.tsx` | Server | Distribution phase content |
| `src/components/features/project/ProjectSidebar.tsx` | Client | Phase navigation sidebar |
| `src/components/features/project/PhaseCard.tsx` | Client | Individual phase nav item |
| `src/components/features/project/ProjectHeader.tsx` | Server | Title + meta |

#### Project Layout (Shared Sidebar)

```tsx
// src/app/(dashboard)/projects/[id]/layout.tsx

import { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ProjectSidebar } from '@/components/features/project/ProjectSidebar';
import { ProjectHeader } from '@/components/features/project/ProjectHeader';

interface LayoutProps {
  children: ReactNode;
  params: { id: string };
}

export default async function ProjectLayout({ children, params }: LayoutProps) {
  const session = await auth.api.getSession({ headers: {} });
  if (!session?.user) {
    notFound();
  }

  // Fetch project with ownership check
  const project = await prisma.project.findUnique({
    where: { 
      id: params.id,
      userId: session.user.id, // Ownership check
    },
  });

  if (!project) {
    notFound();
  }

  // Determine phase completion status
  const phaseStatus = getPhaseStatus(project);

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <ProjectSidebar 
        projectId={project.id}
        currentPhase={project.currentPhase}
        phaseStatus={phaseStatus}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <ProjectHeader 
          title={project.title}
          niche={project.niche}
          status={project.status}
        />
        <div className="container py-6">
          {children}
        </div>
      </main>
    </div>
  );
}

// Determine status of each phase based on data presence
function getPhaseStatus(project: any): Record<string, 'pending' | 'active' | 'completed'> {
  const phases = ['strategy', 'packaging', 'scripting', 'shorts', 'production', 'distribution'];
  const dataFields = [
    'strategyData', 'packagingData', 'scriptingData', 
    'shortsData', 'productionData', 'distributionData'
  ];

  const status: Record<string, 'pending' | 'active' | 'completed'> = {};

  phases.forEach((phase, index) => {
    const hasData = project[dataFields[index]] !== null;
    const isCurrent = project.currentPhase.toLowerCase() === phase;

    if (hasData) {
      status[phase] = 'completed';
    } else if (isCurrent) {
      status[phase] = 'active';
    } else {
      status[phase] = 'pending';
    }
  });

  return status;
}
```

#### Project Sidebar Component

```tsx
// src/components/features/project/ProjectSidebar.tsx

'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { 
  BarChart3, Palette, FileText, Smartphone, 
  Video, Share2, Check, Circle, Play 
} from 'lucide-react';

interface ProjectSidebarProps {
  projectId: string;
  currentPhase: string;
  phaseStatus: Record<string, 'pending' | 'active' | 'completed'>;
}

const PHASES = [
  { key: 'strategy', label: 'Strategy', icon: BarChart3, description: 'Topic Research' },
  { key: 'packaging', label: 'Packaging', icon: Palette, description: 'Title & Thumbnail' },
  { key: 'scripting', label: 'Scripting', icon: FileText, description: 'Full Script' },
  { key: 'shorts', label: 'Shorts', icon: Smartphone, description: 'Short-Form Content' },
  { key: 'production', label: 'Production', icon: Video, description: 'Filming & Editing' },
  { key: 'distribution', label: 'Distribution', icon: Share2, description: 'SEO & Posting' },
];

export function ProjectSidebar({ projectId, currentPhase, phaseStatus }: ProjectSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-72 border-r bg-muted/30 p-4 flex flex-col">
      <div className="mb-6">
        <Link 
          href="/dashboard" 
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Dashboard
        </Link>
      </div>

      <nav className="space-y-2 flex-1">
        {PHASES.map((phase, index) => {
          const status = phaseStatus[phase.key];
          const isActive = pathname.includes(`/projects/${projectId}/${phase.key}`);
          const Icon = phase.icon;

          return (
            <Link
              key={phase.key}
              href={`/projects/${projectId}/${phase.key}`}
              className={cn(
                'flex items-center gap-3 rounded-lg p-3 transition-all',
                'hover:bg-accent hover:text-accent-foreground',
                isActive && 'bg-accent text-accent-foreground',
                status === 'pending' && 'opacity-50'
              )}
            >
              {/* Status Indicator */}
              <div className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full',
                status === 'completed' && 'bg-green-500 text-white',
                status === 'active' && 'bg-primary text-primary-foreground',
                status === 'pending' && 'border-2 border-muted-foreground'
              )}>
                {status === 'completed' ? (
                  <Check className="h-4 w-4" />
                ) : status === 'active' ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <span className="text-xs">{index + 1}</span>
                )}
              </div>

              {/* Label */}
              <div className="flex-1">
                <p className="font-medium">{phase.label}</p>
                <p className="text-xs text-muted-foreground">{phase.description}</p>
              </div>

              {/* Icon */}
              <Icon className="h-4 w-4 text-muted-foreground" />
            </Link>
          );
        })}
      </nav>

      {/* Progress Summary */}
      <div className="border-t pt-4 mt-4">
        <p className="text-xs text-muted-foreground mb-2">Progress</p>
        <div className="flex gap-1">
          {PHASES.map(phase => (
            <div
              key={phase.key}
              className={cn(
                'h-2 flex-1 rounded-full',
                phaseStatus[phase.key] === 'completed' && 'bg-green-500',
                phaseStatus[phase.key] === 'active' && 'bg-primary',
                phaseStatus[phase.key] === 'pending' && 'bg-muted'
              )}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
```

#### Default Project Page (Redirect to Current Phase)

```tsx
// src/app/(dashboard)/projects/[id]/page.tsx

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';

interface PageProps {
  params: { id: string };
}

export default async function ProjectPage({ params }: PageProps) {
  const session = await auth.api.getSession({ headers: {} });
  if (!session?.user) {
    redirect('/login');
  }

  const project = await prisma.project.findUnique({
    where: { 
      id: params.id,
      userId: session.user.id,
    },
    select: { currentPhase: true },
  });

  if (!project) {
    redirect('/dashboard');
  }

  // Redirect to current phase
  const phase = project.currentPhase.toLowerCase();
  redirect(`/projects/${params.id}/${phase}`);
}
```

#### Phase Page Template (Example: Strategy)

```tsx
// src/app/(dashboard)/projects/[id]/strategy/page.tsx

import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import { StrategyPhase } from '@/components/features/phases/StrategyPhase';

interface PageProps {
  params: { id: string };
}

export default async function StrategyPage({ params }: PageProps) {
  const session = await auth.api.getSession({ headers: {} });
  if (!session?.user) {
    notFound();
  }

  const project = await prisma.project.findUnique({
    where: { 
      id: params.id,
      userId: session.user.id,
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <StrategyPhase 
      projectId={project.id}
      existingData={project.strategyData}
    />
  );
}
```

---

### Implementation Pseudocode

```
1. CREATE project layout:
   - src/app/(dashboard)/projects/[id]/layout.tsx
   - Fetch project with ownership check
   - Calculate phase status from data fields
   - Render sidebar + children

2. CREATE sidebar component:
   - src/components/features/project/ProjectSidebar.tsx
   - List all 6 phases with status indicators
   - Highlight active phase based on pathname
   - Show progress bar at bottom

3. CREATE default page (redirect):
   - src/app/(dashboard)/projects/[id]/page.tsx
   - Fetch current phase
   - Redirect to /projects/[id]/[phase]

4. CREATE phase pages:
   - strategy/page.tsx
   - packaging/page.tsx
   - scripting/page.tsx
   - shorts/page.tsx
   - production/page.tsx
   - distribution/page.tsx
   - Each fetches project and renders phase component

5. CREATE phase components (stubs for now):
   - src/components/features/phases/StrategyPhase.tsx
   - (Will be implemented in Issues #9-12)

6. STYLE with Tailwind:
   - Sidebar: Fixed width, scrollable content
   - Phase cards: Status-based coloring
   - Progress bar: Visual phase completion

7. TEST:
   - Navigate to /projects/[id]
   - Redirects to current phase
   - Click different phases in sidebar
   - Completed phases show green checkmark
   - Active phase highlighted
   - Non-existent project → 404
   - Other user's project → 404
```

---

### UI/UX Notes

- **Sidebar Width**: 280px fixed, doesn't collapse on desktop
- **Phase Status Colors**:
  - Pending: Gray circle with number
  - Active: Primary color with play icon
  - Completed: Green with checkmark
- **Progress Bar**: 6 segments at bottom of sidebar
- **Breadcrumb**: "← Back to Dashboard" link at top
- **Active State**: Current phase has accent background
- **Mobile**: Sidebar becomes bottom nav or hamburger menu

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] Navigate to `/projects/[id]` → redirects to current phase
- [ ] All 6 phases listed in sidebar
- [ ] Click phase → navigates to that sub-route
- [ ] Current phase highlighted with accent color
- [ ] Completed phases show checkmark
- [ ] Pending phases are dimmed but clickable
- [ ] Progress bar reflects completion status
- [ ] Non-existent project ID → 404 page
- [ ] Other user's project → 404 page
- [ ] Back to Dashboard link works
