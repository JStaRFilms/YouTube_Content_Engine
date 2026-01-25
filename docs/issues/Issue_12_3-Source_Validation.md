## Issue #12: 3-Source Cross-Validation

**Title:** [Strategy] Implement 3-source topic validation algorithm

**Labels:** `MUS`, `strategy`, `FR-005`, `priority-high`

**Depends On:** Issue #9 (YT Studio), Issue #10 (Competitor), Issue #11 (Trends)

**Estimated Effort:** M (2-3 hours)

---

### User Story

As a creator, I want to see which topics appear in all 3 sources (YT Studio, Competitors, Google Trends), so I can pick "Perfect Storm" topics with validated demand.

### Acceptance Criteria

- [ ] System cross-references all 3 data sources
- [ ] Topics matched by fuzzy string similarity
- [ ] Confidence levels: Perfect Storm (3), Strong (2), Moderate (1)
- [ ] Visual indicator shows which sources matched
- [ ] User can select validated topic as project focus
- [ ] Selected topic saved to strategyData.validatedTopic

---

### Technical Specification

#### Validation Algorithm

```typescript
// src/lib/services/topic-validation.ts

import Fuse from 'fuse.js';

interface TopicMatch {
  topic: string;
  sources: ('yt_studio' | 'competitor' | 'trends')[];
  confidence: 'perfect_storm' | 'strong' | 'moderate' | 'weak';
  score: number;
  matches: {
    ytStudio?: { topic: string; volume: string };
    competitor?: { title: string; vph: number };
    trends?: { query: string; type: string };
  };
}

export function validateTopics(
  ytStudioTopics: any[],
  competitorVideos: any[],
  googleTrends: any[]
): TopicMatch[] {
  const allTopics: TopicMatch[] = [];
  
  // Extract searchable strings
  const ytTerms = ytStudioTopics.map(t => t.topic);
  const compTerms = competitorVideos.map(v => v.title);
  const trendTerms = googleTrends.map(t => t.query);
  
  // Fuzzy search config
  const fuseOptions = { threshold: 0.4, keys: ['text'] };
  
  // Start with YT Studio topics as base
  for (const yt of ytStudioTopics) {
    const match: TopicMatch = {
      topic: yt.topic,
      sources: ['yt_studio'],
      confidence: 'weak',
      score: 1,
      matches: { ytStudio: yt },
    };
    
    // Check competitor videos
    const compFuse = new Fuse(competitorVideos.map(v => ({ text: v.title, data: v })), fuseOptions);
    const compMatch = compFuse.search(yt.topic)[0];
    if (compMatch) {
      match.sources.push('competitor');
      match.matches.competitor = compMatch.item.data;
      match.score++;
    }
    
    // Check Google Trends
    const trendFuse = new Fuse(googleTrends.map(t => ({ text: t.query, data: t })), fuseOptions);
    const trendMatch = trendFuse.search(yt.topic)[0];
    if (trendMatch) {
      match.sources.push('trends');
      match.matches.trends = trendMatch.item.data;
      match.score++;
    }
    
    // Set confidence
    match.confidence = getConfidence(match.score);
    allTopics.push(match);
  }
  
  // Sort by score, then by YT volume
  allTopics.sort((a, b) => b.score - a.score);
  
  return allTopics;
}

function getConfidence(score: number): TopicMatch['confidence'] {
  if (score >= 3) return 'perfect_storm';
  if (score >= 2) return 'strong';
  if (score >= 1) return 'moderate';
  return 'weak';
}
```

#### Confidence Levels

| Score | Confidence | Badge | Description |
|-------|------------|-------|-------------|
| 3 | Perfect Storm | 🎯 Gold | All 3 sources confirm demand |
| 2 | Strong | 🟢 Green | 2 sources confirm |
| 1 | Moderate | 🟡 Yellow | 1 source only |
| 0 | Weak | ⚪ Gray | No validation |

#### API Endpoint

```typescript
// src/app/api/projects/[id]/validate-topics/route.ts

export async function POST(req: Request, { params }) {
  const project = await prisma.project.findUnique({ where: { id: params.id } });
  const data = project.strategyData as any;
  
  const validatedTopics = validateTopics(
    data.ytStudioTopics || [],
    data.competitorVideos || [],
    data.googleTrends || []
  );
  
  await prisma.project.update({
    where: { id: params.id },
    data: { 
      strategyData: { ...data, validatedTopics },
    },
  });
  
  return NextResponse.json({ topics: validatedTopics });
}

// Select a topic as the project focus
export async function PATCH(req: Request, { params }) {
  const { topic, sources, confidence } = await req.json();
  
  await prisma.project.update({
    where: { id: params.id },
    data: {
      strategyData: {
        ...existingData,
        validatedTopic: { topic, sources, confidence },
      },
      currentPhase: 'PACKAGING', // Auto-advance
    },
  });
  
  return NextResponse.json({ success: true });
}
```

#### Component: ValidationResults

```tsx
// src/components/features/phases/strategy/ValidationResults.tsx

const CONFIDENCE_CONFIG = {
  perfect_storm: { label: 'Perfect Storm', color: 'bg-yellow-500', icon: '🎯' },
  strong: { label: 'Strong Match', color: 'bg-green-500', icon: '🟢' },
  moderate: { label: 'Moderate', color: 'bg-yellow-400', icon: '🟡' },
  weak: { label: 'Weak', color: 'bg-gray-400', icon: '⚪' },
};

export function ValidationResults({ topics, onSelect }) {
  return (
    <div className="space-y-3">
      {topics.map((match, i) => (
        <div key={i} className="border rounded-lg p-4">
          <div className="flex justify-between items-start">
            <div>
              <Badge className={CONFIDENCE_CONFIG[match.confidence].color}>
                {CONFIDENCE_CONFIG[match.confidence].icon} {CONFIDENCE_CONFIG[match.confidence].label}
              </Badge>
              <p className="font-medium mt-2">{match.topic}</p>
              <div className="flex gap-2 mt-1">
                {match.sources.includes('yt_studio') && <Badge variant="outline">YT Studio</Badge>}
                {match.sources.includes('competitor') && <Badge variant="outline">Competitor</Badge>}
                {match.sources.includes('trends') && <Badge variant="outline">Trends</Badge>}
              </div>
            </div>
            <Button size="sm" onClick={() => onSelect(match)}>
              Select Topic
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

---

### Implementation

1. `pnpm install fuse.js` (fuzzy search)
2. Create validation service
3. Create API endpoints (POST to validate, PATCH to select)
4. Create ValidationResults component
5. Wire up "Run Validation" button in Strategy phase

### Testing Checklist

- [ ] Topics with 3 sources show "Perfect Storm"
- [ ] Fuzzy matching works (e.g., "youtube tips" matches "YouTube Tips for Beginners")
- [ ] Selecting topic saves to validatedTopic
- [ ] Phase advances to PACKAGING after selection
