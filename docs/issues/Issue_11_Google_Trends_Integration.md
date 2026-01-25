## Issue #11: Google Trends Integration

**Title:** [Strategy] Integrate Google Trends for topic validation

**Labels:** `MUS`, `strategy`, `FR-004`, `priority-high`

**Depends On:** Issue #7 (Project Detail View)

**Estimated Effort:** M (3-4 hours)

---

### User Story

As a creator, I want the system to check Google Trends for my topic, so I can validate demand with rising keywords and breakout signals.

### Acceptance Criteria

- [ ] User can enter a topic to search
- [ ] System queries Google Trends for related queries
- [ ] Rising queries displayed with trend value
- [ ] Breakout queries highlighted prominently
- [ ] Results saved to project's strategyData

---

### Technical Specification

#### Trends Data Schema

```typescript
// src/types/strategy.ts
export const TrendQuerySchema = z.object({
  query: z.string(),
  type: z.enum(['rising', 'breakout', 'top']),
  value: z.number(),
  formattedValue: z.string(),
});
export type TrendQuery = z.infer<typeof TrendQuerySchema>;
```

#### Trends Service

```typescript
// src/lib/services/google-trends.ts
import googleTrends from 'google-trends-api';

export async function searchGoogleTrends(keyword: string, timeRange = 'today 3-m') {
  const response = await googleTrends.relatedQueries({
    keyword,
    startTime: getStartTime(timeRange),
    endTime: new Date(),
  });
  
  const data = JSON.parse(response);
  const queries = [];
  
  // Rising queries (breakout = >5000%)
  const rising = data.default?.rankedList?.[1]?.rankedKeyword || [];
  for (const item of rising.slice(0, 10)) {
    queries.push({
      query: item.query,
      type: item.formattedValue === 'Breakout' ? 'breakout' : 'rising',
      value: item.value,
      formattedValue: item.formattedValue,
    });
  }
  
  // Sort: breakouts first
  queries.sort((a, b) => (a.type === 'breakout' ? -1 : 1));
  return { queries, searchTerm: keyword, fetchedAt: new Date().toISOString() };
}
```

#### API Endpoint

```typescript
// src/app/api/projects/[id]/google-trends/route.ts
export async function POST(req: Request, { params }) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  
  const { keyword, timeRange } = await req.json();
  const result = await searchGoogleTrends(keyword, timeRange);
  
  await prisma.project.update({
    where: { id: params.id },
    data: { strategyData: { ...existingData, googleTrends: result.queries } },
  });
  
  return NextResponse.json(result);
}
```

#### Components

| File | Purpose |
|------|---------|
| `TrendsSearch.tsx` | Input + time range selector |
| `TrendsResults.tsx` | Display queries with breakout badges |

---

### Implementation

1. `pnpm install google-trends-api`
2. Create service at `src/lib/services/google-trends.ts`
3. Create API route at `src/app/api/projects/[id]/google-trends/route.ts`
4. Create UI components for search and results

### Testing Checklist

- [ ] Search returns results
- [ ] Breakout queries highlighted
- [ ] Results saved to database
