# Sitemap: YouTube Content Engine App

This document details the complete screen topology, purposes, key components, and user flows of the YouTube Content Engine web application. It acts as the structural blueprint for implementation.

## Screen Topology Flow

```mermaid
graph TD
    A[Onboarding Wizard] --> B[Dashboard]
    B --> C[Channel Profile]
    B --> D[Settings]
    B --> E[Ingestion Job Logs]
    B --> F[Idea Workspace]
    F --> G[Research & Evidence Intake]
    
    subgraph Pipeline Phases
        F --> H1[Phase 1: Strategy]
        H1 --> H2[Phase 2: Packaging]
        H2 --> H3[Phase 3: Scripting]
        H3 --> H35[Phase 3.5: Shorts Planner]
        H35 --> H4[Phase 4: Production checklist]
        H4 --> H5[Phase 5: Repurposing & Export]
    end

    classDef default fill:#18181b,stroke:#27272a,color:#f4f4f5;
    classDef highlight fill:#022c22,stroke:#059669,color:#34d399;
    classDef ai fill:#1e1b4b,stroke:#4f46e5,color:#818cf8;
    
    class H1,H2,H3,H35,H4,H5 ai;
    class B highlight;
```

---

## Page Detail Registry

### 1. Onboarding (`/onboarding`)
- **Purpose**: First-time wizard to capture the channel identity and baseline creator strategies. Grounding source of all future AI logic.
- **Key Components**:
  - Step-by-step wizard progress bar.
  - Channel Metadata form (Niche description, Core focus, Tone constraints).
  - Target Audience Persona builder (pain points, desires, demographics).
  - Competitor Registry (URLs, why they are competitors).
  - High-Value Core Offers (products, newsletter links, services to pitch).
- **Interactions**: Validates input completeness, saves to DB, then redirects to `/dashboard`.

### 2. Channel Profile (`/profile`)
- **Purpose**: View and update the channel bedrock strategy, target audience, and performance snapshots.
- **Key Components**:
  - Strategic Bedrock editor (audience profile, competitors, monetization links).
  - Performance Ingestion Dashboard (views, subscribers, average CTR from connected/provided stats).
  - Document Registry tab (list of guidelines, scripting frameworks, tone instructions currently active).
- **Interactions**: Edit profile properties, refresh stats, upload updated brand guides.

### 3. Dashboard (`/dashboard`)
- **Purpose**: The central Creator Command Center showing active ideas, pipelines, and a bird's-eye view of channel performance.
- **Key Components**:
  - High-level KPIs (Active ideas, completed scripts, projected CTR, channel growth).
  - **Active Pipelines Grid**: Columnar board (similar to a Kanban but optimized for YouTube Pipeline Phases) tracking Ideas:
    - *Column 1*: Strategy (Phase 1)
    - *Column 2*: Packaging (Phase 2)
    - *Column 3*: Scripting (Phase 3)
    - *Column 4*: Production (Phase 4)
    - *Column 5*: Repurposed (Phase 5)
  - Quick action: "Submit New Idea" trigger.
  - Background Job Mini-Monitor (ingestion and trend status).
- **Interactions**: Click idea card to enter Idea Workspace, drag-and-drop or click to change phase status, trigger new idea creation modal.

### 4. Idea Workspace (`/ideas/[id]`)
- **Purpose**: The focal cockpit for a single video project, summarizing stats, attached evidence, generated artifacts, and run histories.
- **Key Components**:
  - Active video concept title and baseline pitch.
  - **Horizontal Pipeline Tracker**: Step indicator tracking step status (`DRAFT`, `RUNNING`, `GAPS_WARN`, `APPROVED`, `SKIPPED`).
  - **Evidence Summary Panel**: Summary of attached research evidence with grounding health scores.
  - **Artifact Drawer**: Download and preview completed artifacts (strategy briefs, title lists, final scripts).
  - Action row: Run next phase, manual skip, archive idea, delete.
- **Interactions**: Attach/delete evidence items, trigger pipeline phase gates, skip phases, download complete ZIP bundle.

### 5. Phase 1 Workspace: Strategy (`/ideas/[id]/phase-1`)
- **Purpose**: Formulate the strategic angle of the topic using the **3-Source Evidence Model**.
- **Key Components**:
  - **3-Source Evidence Checklist**:
    1. *YouTube Demand*: Proving search/recommendation interest.
    2. *Competitor Outlier Proof*: Linking to high-performance videos on similar topics.
    3. *Trend/Search Validation*: Google Trends graph or query data.
  - **Confidence Indicator**: Real-time evaluation of grounding health (Green = fully grounded, Yellow = gaps present, Red = severely lacking).
  - AI Strategy Engine launcher (triggers generation grounded in strategy docs).
  - Interactive Output Editor: Displaying generated strategic angle, hook angle, and stakes.
  - **Brutal Expert Critique panel**: Inline critique module scoring the idea's viability and suggesting corrections.
  - Gate controls: Revision loop input, Approve & proceed, Skip phase (requires skip reason input).
- **Interactions**: paste evidence links/notes, type prompt revisions, input skip justification, approve to advance to Phase 2.

### 6. Phase 2 Workspace: Packaging (`/ideas/[id]/phase-2`)
- **Purpose**: Draft titles and design thumbnail layout instructions to ensure a strong "click promise".
- **Key Components**:
  - Title draft matrix: Generates 5 variations categorized by psychological triggers (Curiosity, Stake-driven, Outlier mimicry).
  - Title comparison panel with simulated YouTube layout (A/B testing preview).
  - Thumbnail Layout Brief builder: Text layout, color guidance, visual hooks, focal point description, and backdrop scene description.
  - Generative thumbnail prompt generator.
  - Stakes evaluation panel: "Why must they watch? What happens if they click away?"
- **Interactions**: Edit titles in place, choose "Winning Title", export brief, copy prompt to clipboard.

### 7. Phase 3 Workspace: Scripting (`/ideas/[id]/phase-3`)
- **Purpose**: Compose a highly engaging, retention-optimized video script using registered frameworks.
- **Key Components**:
  - Two-pane workspace: Left pane = Strategy & Packaging Brief references; Right pane = Markdown Script Editor.
  - **Retention Hook builder**: Captures the first 30 seconds structure (Stakes, Promise, Frame).
  - **Core Loop planner**: Splits script into logical loops, pattern interrupts, and micro-hooks.
  - Scripting assistant pane: Trigger section drafts (Intro, Loop 1, Loop 2, CTA, Outro) grounded in scripting guidelines.
- **Interactions**: Dynamic word-count and estimated run-time calculation, direct inline editing, toggle AI feedback overlay.

### 8. Phase 3.5 Workspace: Shorts Planning (`/ideas/[id]/shorts`)
- **Purpose**: Plan a multi-part shorts package (3 topic-based, 3 extraction-based) derived from the main script.
- **Key Components**:
  - Short form grid: Card for each of the 6 planned shorts.
  - Hook & Outro builder for shorts.
  - Retention preservation checklist (onscreen caption guidelines, audio timing).
- **Interactions**: Map timestamps from long-form script to short clips, edit short scripts, export to production document.

### 9. Phase 4 Workspace: Production (`/ideas/[id]/phase-4`)
- **Purpose**: Transition from writing to shooting with clean, actionable checklists.
- **Key Components**:
  - Gear & setup list (specific camera, lens, lighting presets).
  - B-Roll & Visual Asset Checklist (inserts, screenshots, animations needed).
  - Filming Guide: Stage directions, tone checkpoints, posture cues.
  - File naming template generator.
- **Interactions**: Check off assets as filmed, copy naming templates, download production brief PDF.

### 10. Phase 5 Workspace: Repurposing (`/ideas/[id]/phase-5`)
- **Purpose**: Generate distribution text and assets for secondary platforms once the video is ready.
- **Key Components**:
  - Platform tabs (Twitter/X Thread, LinkedIn Post, YouTube community tab post, email newsletter).
  - Generation console: Transforms long-form script into platform-native writing styles.
  - Core asset checklist: Final video files, SRT subtitles, audio tracks, and description texts.
  - One-click copy/download actions.
- **Interactions**: Generate new formats, edit text, copy all text blocks.

### 11. Ingestion Jobs Console (`/jobs`)
- **Purpose**: Review status and logs of background workers handling YouTube statistics ingestion, competitor scrapers, and AI runs.
- **Key Components**:
  - Active jobs list (Scraping trends, importing channel history, transcribing outline videos).
  - Job logs terminal (simulated raw line logs).
  - Retry/cancel action toggles.
- **Interactions**: Trigger manual scrapes, view error details, cancel hung tasks.

### 12. Research & Evidence Intake (`/intake`)
- **Purpose**: Drop manual research documents, scrape links, or run manual tool commands.
- **Key Components**:
  - Drag-and-drop PDF/txt file uploader.
  - Paste-link field (YouTube video URLs, Google Trends URLs, Web search targets).
  - PASTE raw transcription or notes text area.
  - "Run Adapter" panel: triggers mock/live crawler fetches.
- **Interactions**: Attach ingestion output directly to specific Ideas, categorize evidence type.

### 13. Settings (`/settings`)
- **Purpose**: Manage API keys, third-party credentials, and general workflow presets.
- **Key Components**:
  - Connected Platforms list (Google OAuth, OpenAI, Anthropic, VidIQ, YouTube API).
  - Secret Keys vault: Input fields with toggle view/hide states.
  - Workflow Settings: Toggle optional steps (like Shorts Planning or Repurposing).
- **Interactions**: Connect/disconnect accounts, update API keys, toggle global constraints.
