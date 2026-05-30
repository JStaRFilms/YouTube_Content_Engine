# Feature Blueprint: Competitor Video Analysis Input (FR-003)

## Status
**Completed** (2026-01-26)

## 1. High-Level Goal
Enable creators to bulk-paste competitor video data (from VidIQ/YouTube) to identify high-performing topics (Outliers) based on Views Per Hour (VPH).

## 2. Component Breakdown
- **CompetitorAnalysisInput (Client Component)**
  - Located in: `src/components/features/analysis/CompetitorInputForm.tsx`
  - Input: Textarea for bulk paste.
  - Output: List of parsed videos with VPH calculation.
  - State: `rawData` (string), `parsedVideos` (array).

## 3. Logic & Data
- **AI Parsing Logic (New):**
  - Uses `src/lib/ai/competitor-analysis.ts` (Server Action)
  - Accepts ANY text format (Markdown tables, lists, messy copies).
  - Extract: Title, Views, Date, Channel.
  - Fallback: Legacy pipe-delimited parser if AI fails or is disabled.
- **Parsing Logic (Legacy):**
  - Support `Title | Views | Publish Date` (Pipe separated) or Tab separated.
  - Helper function `parseCompetitorData(input: string)`
  - VPH Calculation: `views / (hours since publish)`
- **Data Structure (Local State for now, later saved to DB):**
  ```typescript
  interface CompetitorVideo {
    title: string;
    views: number;
    publishDate: string; // or Date
    vph: number;
    isHot: boolean; // VPH > 100
  }
  ```

## 4. Implementation Steps
1. [x] Create/Update `CompetitorInputForm.tsx` in `src/components/features/analysis/`.
2. [x] Implement `parseCompetitorData` utility.
3. [x] Build UI with Textarea (shadcn) and Results Table.
4. [x] Integrate into `src/app/(project)/projects/[id]/strategy/page.tsx`.
5. [x] Sort results by VPH descending.
6. [x] **AI Upgrade:** Added `extractCompetitorData` server action using Vercel AI SDK.
