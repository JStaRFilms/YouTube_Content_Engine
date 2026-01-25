## Issue #9: YouTube Studio Parser

**Title:** [Strategy] Implement YouTube Studio HTML parser for topic extraction

**Labels:** `MUS`, `strategy`, `FR-002`, `priority-high`

**Depends On:** Issue #7 (Project Detail View)

**Estimated Effort:** M (3-4 hours)

---

### User Story

As a creator, I want to upload my YouTube Studio "Inspiration" export, so the system can analyze demand signals and suggest validated topics.

### Acceptance Criteria

- [ ] File upload accepts .html files
- [ ] Parser extracts all topic cards from YouTube Studio HTML
- [ ] Volume indicators displayed (High/Medium/Low icons)
- [ ] Results sorted by volume (High → Medium → Low)
- [ ] Error handling for invalid/empty files
- [ ] Parsed topics saved to project's strategyData
- [ ] Can re-upload to replace previous results

---

### Technical Specification

#### YouTube Studio HTML Structure

The YouTube Studio "Inspiration" tab exports HTML with this structure:

```html
<!-- YouTube Studio Inspiration Tab Export -->
<div class="topic-card">
  <div class="topic-title">How to start a YouTube channel</div>
  <div class="volume-indicator high">High search volume</div>
</div>
<div class="topic-card">
  <div class="topic-title">YouTube algorithm explained</div>
  <div class="volume-indicator medium">Medium search volume</div>
</div>
```

> [!NOTE]
> The exact HTML structure may vary. The parser should be flexible and handle multiple formats.

#### Parsed Topic Schema

```typescript
// src/types/strategy.ts

import { z } from 'zod';

export const ParsedTopicSchema = z.object({
  topic: z.string(),
  volume: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  sourceUrl: z.string().optional(), // If available in HTML
});

export type ParsedTopic = z.infer<typeof ParsedTopicSchema>;

export const YTStudioParseResultSchema = z.object({
  topics: z.array(ParsedTopicSchema),
  parsedAt: z.string(), // ISO timestamp
  fileName: z.string(),
  topicCount: z.number(),
});

export type YTStudioParseResult = z.infer<typeof YTStudioParseResultSchema>;
```

#### Parser Function

```typescript
// src/lib/parsers/youtube-studio.ts

import * as cheerio from 'cheerio';
import { ParsedTopic } from '@/types/strategy';

interface ParseOptions {
  minTopics?: number;
  maxTopics?: number;
}

export function parseYouTubeStudioHTML(
  html: string, 
  options: ParseOptions = {}
): ParsedTopic[] {
  const { minTopics = 1, maxTopics = 100 } = options;
  const $ = cheerio.load(html);
  const topics: ParsedTopic[] = [];

  // Strategy 1: Look for topic cards (common structure)
  $('[class*="topic"], [class*="inspiration"], [class*="suggestion"]').each((_, el) => {
    const $el = $(el);
    
    // Try to find topic text
    const topicText = $el.find('[class*="title"], [class*="text"], h3, h4, p').first().text().trim();
    if (!topicText) return;

    // Try to find volume indicator
    let volume: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
    const volumeEl = $el.find('[class*="volume"], [class*="demand"], [class*="interest"]');
    const volumeText = volumeEl.text().toLowerCase() + ' ' + volumeEl.attr('class')?.toLowerCase();
    
    if (volumeText.includes('high') || volumeText.includes('hot')) {
      volume = 'HIGH';
    } else if (volumeText.includes('low')) {
      volume = 'LOW';
    }

    topics.push({ topic: topicText, volume });
  });

  // Strategy 2: Look for list items (alternative structure)
  if (topics.length === 0) {
    $('li, [role="listitem"]').each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 5 && text.length < 200) {
        topics.push({ topic: text, volume: 'MEDIUM' });
      }
    });
  }

  // Strategy 3: Plain text lines (fallback)
  if (topics.length === 0) {
    // Split HTML text content by newlines
    const textContent = $.text();
    const lines = textContent.split(/\n+/).map(l => l.trim()).filter(l => l.length > 10 && l.length < 200);
    lines.slice(0, maxTopics).forEach(line => {
      topics.push({ topic: line, volume: 'MEDIUM' });
    });
  }

  // Deduplicate
  const seen = new Set<string>();
  const uniqueTopics = topics.filter(t => {
    const key = t.topic.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Validate count
  if (uniqueTopics.length < minTopics) {
    throw new Error(`Only found ${uniqueTopics.length} topics, minimum required is ${minTopics}`);
  }

  // Sort by volume (HIGH first)
  const volumeOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  uniqueTopics.sort((a, b) => volumeOrder[a.volume] - volumeOrder[b.volume]);

  return uniqueTopics.slice(0, maxTopics);
}
```

#### API Endpoint

```typescript
// src/app/api/projects/[id]/parse-yt-studio/route.ts

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { parseYouTubeStudioHTML } from '@/lib/parsers/youtube-studio';
import { StrategyOutputSchema } from '@/types/phase-outputs';

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Authenticate
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Verify project ownership
    const project = await prisma.project.findUnique({
      where: { 
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // 3. Get uploaded file
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const fileName = formData.get('fileName') as string | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // 4. Validate file type
    if (!file.type.includes('html') && !file.name.endsWith('.html')) {
      return NextResponse.json(
        { error: 'File must be an HTML file' },
        { status: 400 }
      );
    }

    // 5. Parse HTML content
    const htmlContent = await file.text();
    const topics = parseYouTubeStudioHTML(htmlContent);

    // 6. Get existing strategy data or create new
    const existingData = project.strategyData as any ?? {
      ytStudioTopics: [],
      competitorVideos: [],
      googleTrends: [],
      validatedTopic: null,
    };

    // 7. Update with new topics
    const updatedData = {
      ...existingData,
      ytStudioTopics: topics,
      ytStudioParsedAt: new Date().toISOString(),
      ytStudioFileName: fileName ?? file.name,
    };

    // 8. Save to database
    await prisma.project.update({
      where: { id: params.id },
      data: { strategyData: updatedData },
    });

    // 9. Return parsed results
    return NextResponse.json({
      success: true,
      topics,
      count: topics.length,
      parsedAt: updatedData.ytStudioParsedAt,
    });

  } catch (error) {
    console.error('YT Studio parse error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Parse failed' },
      { status: 500 }
    );
  }
}
```

#### Component Architecture

| File | Type | Purpose |
|------|------|---------|
| `src/lib/parsers/youtube-studio.ts` | Server | HTML parsing logic |
| `src/app/api/projects/[id]/parse-yt-studio/route.ts` | Server | File upload endpoint |
| `src/components/features/phases/strategy/YTStudioUploader.tsx` | Client | Drag-drop file upload |
| `src/components/features/phases/strategy/YTStudioResults.tsx` | Server | Display parsed topics |
| `src/components/features/phases/strategy/TopicRow.tsx` | Client | Individual topic with volume badge |

#### File Upload Component

```tsx
// src/components/features/phases/strategy/YTStudioUploader.tsx

'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface YTStudioUploaderProps {
  projectId: string;
  onUploadComplete: (topics: any[]) => void;
}

export function YTStudioUploader({ projectId, onUploadComplete }: YTStudioUploaderProps) {
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setFileName(file.name);
    setStatus('uploading');
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', file.name);

      const response = await fetch(`/api/projects/${projectId}/parse-yt-studio`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setStatus('success');
      onUploadComplete(data.topics);
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Upload failed');
    }
  }, [projectId, onUploadComplete]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/html': ['.html'] },
    maxFiles: 1,
    disabled: status === 'uploading',
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all',
        isDragActive && 'border-primary bg-primary/5',
        status === 'success' && 'border-green-500 bg-green-50',
        status === 'error' && 'border-destructive bg-destructive/5',
        status === 'uploading' && 'cursor-wait opacity-70'
      )}
    >
      <input {...getInputProps()} />

      {status === 'idle' && (
        <>
          <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg font-medium mb-2">
            Upload YouTube Studio Export
          </p>
          <p className="text-sm text-muted-foreground">
            Drag and drop your HTML file, or click to browse
          </p>
        </>
      )}

      {status === 'uploading' && (
        <>
          <Loader2 className="h-12 w-12 mx-auto text-primary mb-4 animate-spin" />
          <p className="text-lg font-medium mb-2">Parsing {fileName}...</p>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle className="h-12 w-12 mx-auto text-green-500 mb-4" />
          <p className="text-lg font-medium mb-2 text-green-700">
            Successfully parsed!
          </p>
          <p className="text-sm text-muted-foreground">
            Drop another file to replace
          </p>
        </>
      )}

      {status === 'error' && (
        <>
          <XCircle className="h-12 w-12 mx-auto text-destructive mb-4" />
          <p className="text-lg font-medium mb-2 text-destructive">
            {error}
          </p>
          <Button variant="outline" size="sm" onClick={() => setStatus('idle')}>
            Try Again
          </Button>
        </>
      )}
    </div>
  );
}
```

#### Results Display Component

```tsx
// src/components/features/phases/strategy/YTStudioResults.tsx

import { Badge } from '@/components/ui/badge';
import { TrendingUp, Minus, TrendingDown } from 'lucide-react';
import { ParsedTopic } from '@/types/strategy';
import { cn } from '@/lib/utils';

interface YTStudioResultsProps {
  topics: ParsedTopic[];
  parsedAt?: string;
}

const VOLUME_CONFIG = {
  HIGH: { 
    icon: TrendingUp, 
    color: 'bg-green-500 text-white',
    label: 'High Demand' 
  },
  MEDIUM: { 
    icon: Minus, 
    color: 'bg-yellow-500 text-white',
    label: 'Medium' 
  },
  LOW: { 
    icon: TrendingDown, 
    color: 'bg-gray-400 text-white',
    label: 'Low' 
  },
};

export function YTStudioResults({ topics, parsedAt }: YTStudioResultsProps) {
  if (topics.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No topics parsed yet. Upload your YouTube Studio export above.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">
          {topics.length} Topics Found
        </h3>
        {parsedAt && (
          <span className="text-xs text-muted-foreground">
            Parsed {new Date(parsedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      <div className="border rounded-lg divide-y">
        {topics.map((topic, index) => {
          const config = VOLUME_CONFIG[topic.volume];
          const Icon = config.icon;

          return (
            <div key={index} className="flex items-center justify-between p-3">
              <span className="flex-1">{topic.topic}</span>
              <Badge className={cn('flex items-center gap-1', config.color)}>
                <Icon className="h-3 w-3" />
                {config.label}
              </Badge>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

---

### How to Export from YouTube Studio

1. Go to [YouTube Studio](https://studio.youtube.com)
2. Click "Content" → "Inspiration" tab
3. Right-click → "Save As..." → Save as HTML
4. Upload the saved .html file

---

### Implementation Pseudocode

```
1. INSTALL: pnpm install cheerio react-dropzone

2. CREATE parser:
   - src/lib/parsers/youtube-studio.ts
   - parseYouTubeStudioHTML() function
   - Multiple parsing strategies for flexibility
   - Deduplication and sorting

3. CREATE types:
   - src/types/strategy.ts
   - ParsedTopicSchema with Zod

4. CREATE API route:
   - src/app/api/projects/[id]/parse-yt-studio/route.ts
   - Accept multipart form data
   - Parse and save to strategyData

5. CREATE components:
   - YTStudioUploader.tsx - Drag-drop zone
   - YTStudioResults.tsx - Display parsed topics

6. INTEGRATE into Strategy phase:
   - Add section to strategy/page.tsx
   - Show uploader if no topics
   - Show results if topics exist
   - Allow re-upload

7. TEST:
   - Upload valid HTML → topics parsed
   - Upload empty HTML → error message
   - Upload non-HTML → rejected
   - Results sorted by volume
   - Data persists after page refresh
```

---

### UI/UX Notes

- **Drag and Drop**: Large drop zone with clear instructions
- **Status Feedback**: Visual states for idle/uploading/success/error
- **Volume Badges**: Color-coded (Green=High, Yellow=Medium, Gray=Low)
- **Re-upload**: Click drop zone again to replace data
- **Loading**: Spinner during parsing
- **Error Recovery**: Clear error message with "Try Again" button

---

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] Drag HTML file → parsing starts
- [ ] Click drop zone → file browser opens
- [ ] Valid file → topics displayed
- [ ] Empty/invalid file → error message
- [ ] Non-HTML file → rejected with message
- [ ] Topics sorted: High → Medium → Low
- [ ] Topics saved to database
- [ ] Refresh page → topics still visible
- [ ] Re-upload → replaces previous topics