# Strategy Phase

## Overview
The Strategy Phase is the first step in the content pipeline (Phase 1). It focuses on validating video topics against three distinct data sources: Google Trends, Competitor Outliers, and YouTube Studio data (parsed from HTML exports).

## Architecture
- **Page:** `src/app/(project)/projects/[id]/strategy/page.tsx`
- **Services:**
    - `src/lib/services/parser.service.ts`: Handles parsing of YouTube Studio HTML files.
- **Server Actions:**
    - `src/app/actions/studio-parser.ts`: Server-side file processing logic.
- **Components:**
    - `src/components/features/analysis/StudioUpload.tsx`: File upload with parsing status.
    - `src/components/features/analysis/CrossValidationView.tsx`: The 3-source matrix.
    - `src/components/features/analysis/CompetitorInputForm.tsx` (Placeholder)
- **Types:** `src/types/analysis.ts`

## Key Components

### Strategy View (`StrategyPage`)
The main container for Phase 1. It features:
- **3-Source Validation View:** A calculated matrix showing "Perfect Storm" (3/3 matches), "Strong" (2/3), or "Weak" signals.
- **Tabbed Interface:** Seamless switching between Overview, Competitors, Google Trends, and YT Studio data.
- **State Management:** Cumulative topic tracking with deduplication and "Clear All" functionality.

### YouTube Studio Integration
Allows users to upload their "Inspiration" or "Deep Dive" HTML exports from YouTube Studio.
- **HTML Parser:** Uses `cheerio` to extract topic names, search volume (High/Medium/Low), and Content Gap indicators.
- **Heuristic Parsing:** Supports multiple DOM structures (Research Tab cards, simple lists).
- **Cumulative Upload:** Users can upload multiple files sequentially; topics are appended and deduplicated.

### Cross-Validation Logic
The core "brain" of the strategy phase. It normalizes and matches topics across:
1.  **Studio Data:** (Parsed from uploads)
2.  **Google Trends:** (Currently mocked "Breakout" queries)
3.  **Competitor Outliers:** (Currently mocked or manual input)

## Data Flow
```mermaid
flowchart TD
    User -->|Uploads HTML| StudioUpload
    StudioUpload -->|Server Action| ParserService
    ParserService -->|Returns Topics| StrategyPage
    StrategyPage -->|Updates State| TopicList
    
    TopicList -->|Feeds into| CrossValidationEngine
    GoogleTrends -->|Feeds into| CrossValidationEngine
    Competitors -->|Feeds into| CrossValidationEngine
    
    CrossValidationEngine -->|Calculates Score| MatrixView
    MatrixView -->|Displays| PerfectStorm[3/3 Match]
```

## Configuration
- **Server Actions Body Limit:** Increased to `10mb` in `next.config.ts` to support large HTML file uploads.
