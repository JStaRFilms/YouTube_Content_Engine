## Issue #8: Usage Limits Display

**Title:** [Dashboard] Show project usage limits with enforcement

**Labels:** `MUS`, `dashboard`, `FR-108`, `priority-medium`

**Depends On:** Issue #2 (Database), Issue #4 (Paystack - for plan info)

**Estimated Effort:** S (1-2 hours)

---

### User Story

As a user, I want to see my remaining projects this month with visual indicators, so I don't hit limits unexpectedly and can plan my upgrades.

### Acceptance Criteria

- [ ] Usage count displayed prominently on dashboard
- [ ] Shows "X/Y projects used" format (Y = limit)
- [ ] Progress bar reflects usage percentage
- [ ] Free users (1/mo): Show upgrade prompt always
- [ ] Pro users (10/mo): Show warning at 80% (8+)
- [ ] Agency users: Show "Unlimited" badge
- [ ] At limit: Disable "New Project" button
- [ ] At limit: Show upgrade CTA
- [ ] Enforced server-side (API rejects if over limit)

---

### Technical Specification

#### Service Layer

```typescript
// src/services/subscription.service.ts

import { prisma } from '@/lib/db';
import { Plan } from '@prisma/client';
import { PLAN_CONFIG } from '@/lib/paystack';

export interface UsageInfo {
  plan: Plan;
  planName: string;
  used: number;
  limit: number;
  isUnlimited: boolean;
  percentage: number;
  isNearLimit: boolean;  // >= 80%
  isAtLimit: boolean;    // >= 100%
  canCreate: boolean;
}

export async function getUserPlan(userId: string): Promise<Plan> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
    select: { plan: true },
  });
  return subscription?.plan ?? 'FREE';
}

export async function getUserPlanLimit(userId: string): Promise<number> {
  const plan = await getUserPlan(userId);
  return PLAN_CONFIG[plan].projectsPerMonth;
}

export async function getUsageInfo(userId: string): Promise<UsageInfo> {
  // Get plan
  const plan = await getUserPlan(userId);
  const config = PLAN_CONFIG[plan];
  const limit = config.projectsPerMonth;
  
  // Count projects this month
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const used = await prisma.project.count({
    where: {
      userId,
      createdAt: { gte: startOfMonth },
    },
  });

  // Calculate status
  const isUnlimited = limit === Infinity;
  const percentage = isUnlimited ? 0 : Math.round((used / limit) * 100);
  const isNearLimit = !isUnlimited && percentage >= 80;
  const isAtLimit = !isUnlimited && used >= limit;

  return {
    plan,
    planName: config.name,
    used,
    limit,
    isUnlimited,
    percentage: Math.min(percentage, 100),
    isNearLimit,
    isAtLimit,
    canCreate: isUnlimited || used < limit,
  };
}
```

#### API Endpoint for Client-Side Checks

```typescript
// src/app/api/usage/route.ts

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getUsageInfo } from '@/services/subscription.service';

export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const usage = await getUsageInfo(session.user.id);
  return NextResponse.json(usage);
}
```

#### Enhanced Usage Meter Component

```tsx
// src/components/features/dashboard/UsageMeter.tsx

import Link from 'next/link';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Infinity, TrendingUp } from 'lucide-react';
import { UsageInfo } from '@/services/subscription.service';
import { cn } from '@/lib/utils';

interface UsageMeterProps {
  usage: UsageInfo;
}

export function UsageMeter({ usage }: UsageMeterProps) {
  const {
    planName,
    used,
    limit,
    isUnlimited,
    percentage,
    isNearLimit,
    isAtLimit,
  } = usage;

  return (
    <div className={cn(
      'mb-8 rounded-lg border bg-card p-4',
      isNearLimit && !isAtLimit && 'border-orange-500/50 bg-orange-50/5',
      isAtLimit && 'border-destructive/50 bg-destructive/5'
    )}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Projects this month
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{used}</span>
              {!isUnlimited && (
                <span className="text-muted-foreground text-lg">/ {limit}</span>
              )}
            </div>
          </div>
          
          {/* Plan Badge */}
          <Badge variant="outline" className="ml-2">
            {planName}
            {isUnlimited && <Infinity className="ml-1 h-3 w-3" />}
          </Badge>
        </div>

        {/* Action Button */}
        {usage.plan !== 'AGENCY' && (
          <Button asChild variant={isAtLimit ? 'default' : 'outline'} size="sm">
            <Link href="/pricing">
              <TrendingUp className="mr-2 h-4 w-4" />
              {isAtLimit ? 'Upgrade Now' : 'Upgrade'}
            </Link>
          </Button>
        )}
      </div>

      {/* Progress Bar */}
      {!isUnlimited && (
        <div className="space-y-2">
          <Progress 
            value={percentage} 
            className={cn(
              'h-2',
              isNearLimit && !isAtLimit && '[&>div]:bg-orange-500',
              isAtLimit && '[&>div]:bg-destructive'
            )}
          />
          
          {/* Status Messages */}
          {isAtLimit && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertTriangle className="h-4 w-4" />
              <span>
                You've reached your monthly limit.{' '}
                <Link href="/pricing" className="underline font-medium">
                  Upgrade to create more projects
                </Link>
              </span>
            </div>
          )}
          
          {isNearLimit && !isAtLimit && (
            <p className="text-sm text-orange-600">
              You're approaching your monthly limit ({limit - used} remaining)
            </p>
          )}
        </div>
      )}

      {/* Unlimited Message */}
      {isUnlimited && (
        <p className="text-sm text-muted-foreground">
          ✨ Unlimited projects with Agency plan
        </p>
      )}
    </div>
  );
}
```

#### Usage Hook for Client Components

```tsx
// src/hooks/useUsage.ts

'use client';

import { useState, useEffect } from 'react';
import { UsageInfo } from '@/services/subscription.service';

export function useUsage() {
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUsage() {
      try {
        const response = await fetch('/api/usage');
        if (!response.ok) throw new Error('Failed to fetch usage');
        const data = await response.json();
        setUsage(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchUsage();
  }, []);

  return { usage, loading, error, refetch: () => setLoading(true) };
}
```

#### Server-Side Limit Enforcement

```typescript
// src/lib/check-usage-limit.ts

import { getUsageInfo } from '@/services/subscription.service';

export class UsageLimitError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UsageLimitError';
  }
}

export async function checkUsageLimit(userId: string): Promise<void> {
  const usage = await getUsageInfo(userId);
  
  if (!usage.canCreate) {
    throw new UsageLimitError(
      `Monthly project limit reached (${usage.used}/${usage.limit}). ` +
      `Upgrade to ${usage.plan === 'FREE' ? 'Pro' : 'Agency'} for more.`
    );
  }
}
```

#### Updated Project Creation API (with enforcement)

```typescript
// In src/app/api/projects/route.ts - Update the POST handler

import { checkUsageLimit, UsageLimitError } from '@/lib/check-usage-limit';

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check usage limit FIRST
    try {
      await checkUsageLimit(session.user.id);
    } catch (error) {
      if (error instanceof UsageLimitError) {
        return NextResponse.json(
          { error: error.message, code: 'LIMIT_REACHED' },
          { status: 403 }
        );
      }
      throw error;
    }

    // ... rest of creation logic
  } catch (error) {
    // ... error handling
  }
}
```

---

### Plan Limits Reference

| Plan | Monthly Limit | Price |
|------|---------------|-------|
| FREE | 1 project | $0 |
| PRO | 10 projects | $29/mo |
| AGENCY | Unlimited | $99/mo |

---

### Implementation Pseudocode

```
1. CREATE subscription service:
   - src/services/subscription.service.ts
   - getUserPlan(userId) - get plan from subscription
   - getUserPlanLimit(userId) - get limit for plan
   - getUsageInfo(userId) - comprehensive usage object

2. CREATE usage API:
   - src/app/api/usage/route.ts
   - Returns UsageInfo for authenticated user

3. CREATE usage hook:
   - src/hooks/useUsage.ts
   - Client-side fetching with loading/error states

4. UPDATE UsageMeter component:
   - Accept UsageInfo as prop
   - Color-coded progress bar
   - Warning/error messages
   - Upgrade button

5. CREATE limit enforcement:
   - src/lib/check-usage-limit.ts
   - UsageLimitError class
   - checkUsageLimit() throws if at limit

6. UPDATE project creation API:
   - Call checkUsageLimit() before creating
   - Return 403 with LIMIT_REACHED code

7. UPDATE dashboard page:
   - Fetch usage info
   - Pass to UsageMeter
   - Disable New Project if at limit

8. TEST:
   - Free user: shows 0/1, warns immediately
   - Pro user at 8/10: shows orange warning
   - Pro user at 10/10: shows red, disabled button
   - Agency user: shows unlimited badge
   - API rejects creation at limit
```

---

### UI/UX Notes

- **Progress Bar Colors**:
  - Normal (< 80%): Primary color
  - Warning (80-99%): Orange
  - At Limit (100%): Red/Destructive
- **Border Glow**: Card gets colored border when near/at limit
- **Badge**: Shows plan name with infinity icon for Agency
- **Messaging**: Clear, non-judgmental language about limits
- **CTA Placement**: Upgrade button always visible for non-Agency

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] Free user sees 0/1 with upgrade prompt
- [ ] Free user at 1/1 sees red warning
- [ ] Pro user at 5/10 sees normal progress
- [ ] Pro user at 8/10 sees orange warning
- [ ] Pro user at 10/10 sees red, button disabled
- [ ] Agency user sees unlimited badge, no progress
- [ ] API returns 403 when Free user at limit tries to create
- [ ] API returns 403 when Pro user at limit tries to create
- [ ] Usage refreshes after creating a project
- [ ] Usage resets at start of new month
