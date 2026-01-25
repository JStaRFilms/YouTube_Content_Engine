## Issue #10: Competitor Analysis Input

**Title:** [Strategy] Create competitor video data input with VPH calculation

**Labels:** `MUS`, `strategy`, `FR-003`, `priority-high`

**Depends On:** Issue #7 (Project Detail View)

**Estimated Effort:** M (2-3 hours)

---

### User Story

As a creator, I want to input competitor video data (title, views, publish date), so the system can identify outliers and "hot right now" topics.

### Acceptance Criteria

- [ ] Textarea accepts pasted VidIQ/TubeBuddy data
- [ ] Parser handles common export formats
- [ ] VPH (Views Per Hour) calculated for each video
- [ ] Results sorted by VPH (highest first)
- [ ] "Hot Right Now" badge for VPH > 100
- [ ] "Outlier" detection for videos with 10x average performance
- [ ] Parsed data saved to project's strategyData

---

### Technical Specification

#### VPH Calculation

**Views Per Hour (VPH)** = Total Views / Hours Since Published

```typescript
function calculateVPH(views: number, publishedAt: Date): number {
  const now = new Date();
  const hoursAgo = (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60);
  if (hoursAgo < 1) return views; // Less than 1 hour, use raw views
  return Math.round(views / hoursAgo);
}
```

**VPH Thresholds:**
- `VPH > 100` = "Hot Right Now" 🔥
- `VPH > 50` = "Gaining Traction" 📈
- `VPH > 10` = "Normal" 
- `VPH < 10` = "Slow" 

#### Data Schema

```typescript
// src/types/strategy.ts

export const CompetitorVideoSchema = z.object({
  title: z.string(),
  channelName: z.string().optional(),
  views: z.number().min(0),
  publishedAt: z.string(), // ISO date
  vph: z.number(),
  isOutlier: z.boolean(),
  isHot: z.boolean(),
  url: z.string().url().optional(),
});

export type CompetitorVideo = z.infer<typeof CompetitorVideoSchema>;
```

#### Input Format Examples

The parser should handle multiple common formats:

**Format 1: VidIQ Copy-Paste**
```
How to Edit YouTube Videos (Beginner Tutorial) | 145,234 views | 2 days ago
10 YouTube Shorts Tips | 89,456 views | 5 hours ago
```

**Format 2: Tab-Separated**
```
Title	Views	Published	Channel
How to Edit Videos	145234	2024-01-20	Creator Name
10 Shorts Tips	89456	2024-01-22	Another Creator
```

**Format 3: JSON Array**
```json
[
  {"title": "How to Edit", "views": 145234, "publishedAt": "2024-01-20"},
  {"title": "10 Shorts Tips", "views": 89456, "publishedAt": "2024-01-22"}
]
```

#### Parser Function

```typescript
// src/lib/parsers/competitor-videos.ts

import { CompetitorVideo } from '@/types/strategy';

export function parseCompetitorData(input: string): CompetitorVideo[] {
  const trimmed = input.trim();
  
  // Try JSON first
  if (trimmed.startsWith('[')) {
    return parseJSON(trimmed);
  }
  
  // Try tab-separated
  if (trimmed.includes('\t')) {
    return parseTSV(trimmed);
  }
  
  // Default to VidIQ-style format
  return parseVidIQStyle(trimmed);
}

function parseJSON(input: string): CompetitorVideo[] {
  const data = JSON.parse(input);
  return data.map((item: any) => processVideo(item));
}

function parseTSV(input: string): CompetitorVideo[] {
  const lines = input.split('\n').filter(l => l.trim());
  const headers = lines[0].toLowerCase().split('\t');
  
  return lines.slice(1).map(line => {
    const values = line.split('\t');
    const record: any = {};
    headers.forEach((h, i) => record[h.trim()] = values[i]?.trim());
    
    return processVideo({
      title: record.title || record.name,
      views: parseViewCount(record.views),
      publishedAt: parseDate(record.published || record.date),
      channelName: record.channel,
    });
  });
}

function parseVidIQStyle(input: string): CompetitorVideo[] {
  const lines = input.split('\n').filter(l => l.trim());
  
  return lines.map(line => {
    // Pattern: "Title | XXX,XXX views | X days/hours ago"
    const parts = line.split('|').map(p => p.trim());
    
    let title = parts[0] || line;
    let views = 0;
    let publishedAt = new Date();
    
    // Find views
    const viewsMatch = line.match(/([0-9,]+)\s*views/i);
    if (viewsMatch) {
      views = parseInt(viewsMatch[1].replace(/,/g, ''));
    }
    
    // Find time ago
    const timeMatch = line.match(/(\d+)\s*(hour|day|week|month|year)s?\s*ago/i);
    if (timeMatch) {
      publishedAt = calculateDateFromTimeAgo(parseInt(timeMatch[1]), timeMatch[2]);
    }
    
    return processVideo({ title, views, publishedAt: publishedAt.toISOString() });
  });
}

function processVideo(data: any): CompetitorVideo {
  const views = typeof data.views === 'number' ? data.views : parseViewCount(data.views);
  const publishedAt = typeof data.publishedAt === 'string' 
    ? new Date(data.publishedAt) 
    : data.publishedAt;
  
  const vph = calculateVPH(views, publishedAt);
  
  return {
    title: data.title || 'Unknown Title',
    channelName: data.channelName,
    views,
    publishedAt: publishedAt.toISOString(),
    vph,
    isOutlier: false, // Calculated after all videos parsed
    isHot: vph > 100,
    url: data.url,
  };
}

function calculateVPH(views: number, publishedAt: Date): number {
  const now = new Date();
  const hoursAgo = (now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60);
  if (hoursAgo < 1) return views;
  return Math.round(views / hoursAgo);
}

function parseViewCount(str: string): number {
  if (!str) return 0;
  const cleaned = str.replace(/[^0-9.KkMmBb]/g, '');
  
  if (cleaned.match(/[Kk]/)) {
    return Math.round(parseFloat(cleaned) * 1000);
  }
  if (cleaned.match(/[Mm]/)) {
    return Math.round(parseFloat(cleaned) * 1000000);
  }
  if (cleaned.match(/[Bb]/)) {
    return Math.round(parseFloat(cleaned) * 1000000000);
  }
  
  return parseInt(cleaned) || 0;
}

function parseDate(str: string): Date {
  if (!str) return new Date();
  const parsed = new Date(str);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

function calculateDateFromTimeAgo(amount: number, unit: string): Date {
  const now = new Date();
  const msInUnit: Record<string, number> = {
    hour: 60 * 60 * 1000,
    day: 24 * 60 * 60 * 1000,
    week: 7 * 24 * 60 * 60 * 1000,
    month: 30 * 24 * 60 * 60 * 1000,
    year: 365 * 24 * 60 * 60 * 1000,
  };
  
  return new Date(now.getTime() - (amount * (msInUnit[unit.toLowerCase()] || msInUnit.day)));
}

// Mark outliers (videos with 10x average VPH)
export function markOutliers(videos: CompetitorVideo[]): CompetitorVideo[] {
  if (videos.length < 3) return videos;
  
  const avgVPH = videos.reduce((sum, v) => sum + v.vph, 0) / videos.length;
  const outlierThreshold = avgVPH * 10;
  
  return videos.map(v => ({
    ...v,
    isOutlier: v.vph > outlierThreshold,
  }));
}
```

#### API Endpoint

```typescript
// src/app/api/projects/[id]/competitor-analysis/route.ts

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { parseCompetitorData, markOutliers } from '@/lib/parsers/competitor-videos';
import { z } from 'zod';

const RequestSchema = z.object({
  data: z.string().min(1, 'Please paste competitor video data'),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const project = await prisma.project.findUnique({
      where: { id: params.id, userId: session.user.id },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await req.json();
    const { data } = RequestSchema.parse(body);

    // Parse and process
    let videos = parseCompetitorData(data);
    videos = markOutliers(videos);
    
    // Sort by VPH descending
    videos.sort((a, b) => b.vph - a.vph);

    // Update project
    const existingData = project.strategyData as any ?? {
      ytStudioTopics: [],
      competitorVideos: [],
      googleTrends: [],
      validatedTopic: null,
    };

    await prisma.project.update({
      where: { id: params.id },
      data: {
        strategyData: {
          ...existingData,
          competitorVideos: videos,
          competitorAnalyzedAt: new Date().toISOString(),
        },
      },
    });

    return NextResponse.json({
      success: true,
      videos,
      count: videos.length,
      hotCount: videos.filter(v => v.isHot).length,
      outlierCount: videos.filter(v => v.isOutlier).length,
    });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error('Competitor analysis error:', error);
    return NextResponse.json({ error: 'Parse failed' }, { status: 500 });
  }
}
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/lib/parsers/competitor-videos.ts` | Server | Parse and calculate VPH |
| `src/app/api/projects/[id]/competitor-analysis/route.ts` | Server | Process competitor data |
| `src/components/features/phases/strategy/CompetitorInput.tsx` | Client | Textarea + submit |
| `src/components/features/phases/strategy/CompetitorResults.tsx` | Server | Video list with VPH |
| `src/components/features/phases/strategy/VideoRow.tsx` | Server | Individual video card |

#### Competitor Input Component

```tsx
// src/components/features/phases/strategy/CompetitorInput.tsx

'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface CompetitorInputProps {
  projectId: string;
  onAnalysisComplete: (videos: any[]) => void;
}

export function CompetitorInput({ projectId, onAnalysisComplete }: CompetitorInputProps) {
  const [data, setData] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!data.trim()) return;
    
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/competitor-analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Analysis failed');
      }

      onAnalysisComplete(result.videos);
      setData(''); // Clear on success
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm font-medium mb-2 block">
          Paste Competitor Video Data
        </label>
        <Textarea
          placeholder={`Paste from VidIQ, TubeBuddy, or manually enter:

How to Edit YouTube Videos | 145,234 views | 2 days ago
10 YouTube Shorts Tips | 89,456 views | 5 hours ago`}
          value={data}
          onChange={(e) => setData(e.target.value)}
          rows={8}
          className="font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Supports VidIQ format, tab-separated, or JSON
        </p>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <Button onClick={handleSubmit} disabled={loading || !data.trim()}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Analyze {data.split('\n').filter(l => l.trim()).length} Videos
      </Button>
    </div>
  );
}
```

#### Results Display

```tsx
// src/components/features/phases/strategy/CompetitorResults.tsx

import { Badge } from '@/components/ui/badge';
import { Flame, TrendingUp, Star } from 'lucide-react';
import { CompetitorVideo } from '@/types/strategy';
import { cn } from '@/lib/utils';

interface CompetitorResultsProps {
  videos: CompetitorVideo[];
}

export function CompetitorResults({ videos }: CompetitorResultsProps) {
  if (videos.length === 0) return null;

  const hotCount = videos.filter(v => v.isHot).length;
  const outlierCount = videos.filter(v => v.isOutlier).length;

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Badge variant="outline">
          {videos.length} Videos Analyzed
        </Badge>
        {hotCount > 0 && (
          <Badge className="bg-orange-500">
            <Flame className="h-3 w-3 mr-1" />
            {hotCount} Hot Right Now
          </Badge>
        )}
        {outlierCount > 0 && (
          <Badge className="bg-purple-500">
            <Star className="h-3 w-3 mr-1" />
            {outlierCount} Outliers
          </Badge>
        )}
      </div>

      <div className="border rounded-lg divide-y">
        {videos.map((video, index) => (
          <div
            key={index}
            className={cn(
              'p-4',
              video.isOutlier && 'bg-purple-50',
              video.isHot && !video.isOutlier && 'bg-orange-50'
            )}
          >
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{video.title}</p>
                {video.channelName && (
                  <p className="text-sm text-muted-foreground">{video.channelName}</p>
                )}
              </div>
              
              <div className="text-right shrink-0">
                <p className="text-lg font-bold">
                  {video.vph.toLocaleString()} VPH
                </p>
                <p className="text-xs text-muted-foreground">
                  {video.views.toLocaleString()} views
                </p>
              </div>
            </div>

            {(video.isHot || video.isOutlier) && (
              <div className="flex gap-2 mt-2">
                {video.isHot && (
                  <Badge className="bg-orange-500 text-xs">
                    <Flame className="h-3 w-3 mr-1" />
                    Hot Right Now
                  </Badge>
                )}
                {video.isOutlier && (
                  <Badge className="bg-purple-500 text-xs">
                    <Star className="h-3 w-3 mr-1" />
                    10x Outlier
                  </Badge>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

### Implementation Pseudocode

```
1. CREATE parser:
   - src/lib/parsers/competitor-videos.ts
   - parseCompetitorData() - detect format and parse
   - calculateVPH() - views / hours
   - markOutliers() - flag 10x performers

2. CREATE types:
   - Add CompetitorVideoSchema to strategy.ts

3. CREATE API route:
   - POST /api/projects/[id]/competitor-analysis
   - Parse input, calculate VPH, mark outliers
   - Save to strategyData.competitorVideos

4. CREATE components:
   - CompetitorInput.tsx - textarea + analyze button
   - CompetitorResults.tsx - sorted list with badges

5. INTEGRATE into Strategy phase:
   - Add section for competitor analysis
   - Show input if empty, results if populated
   - Allow re-analyze to replace data

6. TEST:
   - Paste VidIQ format → parses correctly
   - Paste TSV → parses correctly
   - Paste JSON → parses correctly
   - VPH calculated correctly
   - Sorted by VPH highest first
   - Hot badges on VPH > 100
   - Outlier badges on 10x average
```

---

### UI/UX Notes

- **Smart Parsing**: Automatically detect input format
- **Clear Examples**: Placeholder shows expected format
- **VPH Prominence**: Large, bold VPH number for quick scanning
- **Color Coding**: Orange for hot, purple for outliers
- **Video Count**: Button shows how many lines will be parsed

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] VidIQ format parses correctly
- [ ] Tab-separated format parses correctly
- [ ] JSON array parses correctly
- [ ] VPH calculation: 1000 views / 10 hours = 100 VPH
- [ ] Videos sorted by VPH (highest first)
- [ ] VPH > 100 shows "Hot Right Now" badge
- [ ] Outliers (10x average) flagged correctly
- [ ] Data saved to database
- [ ] Results persist after page refresh
- [ ] Re-analyze replaces previous results
