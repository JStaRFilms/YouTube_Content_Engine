# Feature Blueprint: Design System & Mockups

## 1. Goal
Establish the comprehensive UI/UX, visual identity, sitemap, interactive design system, and browser-previewable HTML mockups for the YouTube Content Engine. This establishes the unquestionable visual and structural source of truth for the upcoming implementation phases.

## 2. Components & Pages
The interface represents a **"Noir Creator Console"**—a dark-mode first, evidence-based control desk tailored for a solo YouTube operator using an AI-guided pipeline.

### Core Layouts
- **Desktop Navigation**: Persistent sidebar containing channel context, active workspace controls, and links to global sections (Dashboard, Settings, Ingestion Jobs).
- **Mobile Sidebar**: Collapsible drawer with access to all sections for responsive screens.
- **Status Indicators**: Clean dot-based statuses (Grounded/Active = Emerald, AI Running = Indigo, Warning/Missing = Amber, Error = Rose).

### Sitemap Screens
1. **Onboarding**: Step-by-step channel setup.
2. **Channel Profile**: Identity and bedrock performance metrics.
3. **Dashboard**: High-level command center with active ideas and pipelines.
4. **Idea Workspace**: Focus dashboard for a single video concept.
5. **Phase Workspaces (Phases 1, 2, 3, 3.5, 4, 5)**: Work benches for each phase of the production engine.
6. **Evidence Intake**: Ingesting third-party proof, uploads, and search queries.
7. **Settings**: Connection panel for external APIs and tools.
8. **Jobs & Background Status**: Processing logs and scraping progress.
9. **UI States Showcase**: Interactive collection of Empty, Loading, and Error states.

## 3. UI State & Data Flow
The interface state will mirror a strict state machine:
```
[Onboarding] -> [Channel Bedrock] -> [Dashboard]
                                        |
                                 [Create Idea]
                                        |
                            [Idea Workspace Active]
                                        |
                            [Evidence Intake Panel]
                                        |
                     [Phase 1 Strategy: 3-Source Gate]
                                        |
                         [Phase 2 Packaging: A/B Titles]
                                        |
                      [Phase 3 Scripting: Retention Hooks]
                                        |
                          [Phase 3.5: Six-Shorts Planner]
                                        |
                       [Phase 4 Production Checklist]
                                        |
                         [Phase 5 Repurposing assets]
```

## 4. UI-to-Database Schema Mapping (Informational Only)
To ground the UI labels and states, the layouts will reference:
- **Channel**: `id`, `name`, `niche`, `audience_profile`, `goals`, `constraints`, `publishing_cadence`, `stats_snapshot`.
- **Idea**: `id`, `channel_id`, `title_proposal`, `current_phase` (Phase 1-5), `status` (DRAFT, IN_PROGRESS, APPROVED, SKIPPED).
- **Evidence**: `id`, `idea_id`, `source_type` (YT_DEMAND, COMPETITOR_OUTLIER, TREND_SEARCH, MANUAL_UPLOAD), `raw_payload`, `grounding_citation`.
- **Artifact**: `id`, `idea_id`, `phase`, `content` (strategy briefs, script parts, titles, thumbnail descriptions, shorts checklist), `version`.
- **AiRunLog**: `id`, `phase`, `docs_read`, `tools_called`, `evidence_used`, `critique_score`, `model_name`.
