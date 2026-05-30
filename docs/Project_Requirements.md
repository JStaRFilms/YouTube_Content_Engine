# Project Requirements: YouTube Content Engine App

Created: 2026-05-30
Stage: Genesis

## 1. Project Overview
Build a structured AI-assisted YouTube content production app that turns the existing `youtube-pipeline` skill into a guided product. The app helps creators connect or describe their channel, imports channel/video performance data, validates ideas with research sources, then walks each content idea through a strict-but-skippable pipeline from strategy to distribution.

## 2. Mission
Create a grounded content-production harness where the AI always reads the correct phase documentation, uses available research tools at the right time, tracks decisions and artifacts, challenges weak ideas, and prevents the current failure mode of relying on memory instead of the documented workflow.

## 3. Recommended Platform Strategy
**Start as a web app, design it as a local-capable desktop app later.**

Recommended v1 stack:
- Next.js + TypeScript
- Tailwind CSS + shadcn/ui
- PostgreSQL via Supabase or local Postgres
- Prisma or Drizzle ORM
- Background jobs via Inngest, Trigger.dev, BullMQ, or a lightweight worker
- Auth via Supabase Auth, Clerk, or NextAuth
- AI provider abstraction layer
- Tool/plugin abstraction for Google Trends, YouTube research, Google search, manual uploads, and future integrations

Electron/Tauri later:
- Add only after the core pipeline, data model, and workflow engine are stable.
- Keep business logic in shared packages so Electron/Tauri can wrap the same app.
- Prefer Tauri over Electron if local filesystem/tool execution and lower resource usage matter.

## 4. Key Product Principles
1. **Document-grounded AI:** every phase requires declared source docs before agent execution.
2. **Structured flow, flexible skips:** users can skip steps, but the system records why and what evidence is missing.
3. **User-owned tool execution:** users may provide search results manually, run scripts, or connect APIs.
4. **Stateful projects:** every idea has phase status, inputs, outputs, decisions, evidence, and artifacts.
5. **Brutal expert mode:** the AI critiques weak ideas, demands proof, and explains reasoning.
6. **Research provenance:** outputs cite which docs, tools, searches, and uploads informed the answer.

## 5. Functional Requirements

| FR ID | Description | User Story | Status |
| :--- | :--- | :--- | :--- |
| FR-001 | Channel onboarding captures niche, audience, goals, constraints, tone, offer, competitors, and publishing cadence. | As a creator, I want to describe my channel once, so that the AI can tailor every phase to my context. | MUS |
| FR-002 | Channel data ingestion imports or accepts YouTube channel/video statistics in the background. | As a creator, I want my existing videos and stats analyzed, so that new ideas are grounded in real performance. | MUS |
| FR-003 | Idea workspace lets the user submit, track, and resume individual video ideas. | As a creator, I want each idea to have its own workflow state, so that I can manage multiple videos without losing context. | MUS |
| FR-004 | Workflow engine implements the full YouTube pipeline: Strategy, Packaging, Scripting, Shorts, Production, and Repurposing. | As a creator, I want the app to guide me phase by phase, so that I finish a complete content package. | MUS |
| FR-005 | Phase document registry ensures the agent reads the correct workflow/source docs before each step. | As a creator, I want AI outputs grounded in the process documents, so that it does not guess or forget required instructions. | MUS |
| FR-006 | Research intake supports Google Trends, YouTube Studio/VidIQ evidence, Google search results, uploaded files, pasted notes, and user-run scripts. | As a creator, I want to use any research tool I have, so that the pipeline can work with APIs, manual data, or scripts. | MUS |
| FR-007 | Phase 1 validates topics with a 3-source evidence model: YouTube demand, competitor/outlier proof, and trend/search validation. | As a creator, I want weak ideas challenged with evidence, so that I pick topics with proven demand. | MUS |
| FR-008 | Phase 2 generates and evaluates titles, thumbnail concepts, avatar, stakes, and packaging decisions. | As a creator, I want packaging engineered before scripting, so that the video has a clear click promise. | MUS |
| FR-009 | Phase 3 produces a retention-optimized script using the documented frameworks. | As a creator, I want a strong script with hooks, loops, and resets, so that the final video holds attention. | MUS |
| FR-010 | Phase 3.5 generates the six-shorts system: 3 topic shorts and 3 extract shorts with retention-protection guidance. | As a creator, I want shorts planned from the main idea, so that one video becomes a distribution package. | MUS |
| FR-011 | Phase 4 creates a production checklist and asset/export plan. | As a creator, I want filming and editing guidance, so that production is executable. | MUS |
| FR-012 | Phase 5 creates repurposing assets for YouTube, TikTok, Instagram, and LinkedIn. | As a creator, I want a distribution plan, so that the content reaches multiple platforms. | MUS |
| FR-013 | Skip controls allow users to bypass steps with explicit reason and missing-evidence warnings. | As a creator, I want flexibility without breaking the process, so that I can move fast while knowing tradeoffs. | MUS |
| FR-014 | AI run logs store source docs read, tool inputs, outputs, model/provider, and user approvals. | As a creator, I want traceability, so that I can audit why the AI made decisions. | MUS |
| FR-015 | Background job dashboard shows ingestion, research, and generation status. | As a creator, I want long-running tasks visible, so that I know what the app is doing. | MUS |
| FR-016 | Export final assets as Markdown/PDF/clipboard bundles. | As a creator, I want outputs I can use outside the app, so that the app fits my existing workflow. | MUS |
| FR-017 | Plugin architecture supports additional tools beyond Google Trends and YouTube research. | As a power user, I want to add scripts/tools later, so that the harness can grow. | Future |
| FR-018 | Desktop wrapper enables local file access and local script execution. | As a power user, I want a desktop app, so that I can run local tools and use vault files directly. | Future |
| FR-019 | Team collaboration supports multiple users, comments, approvals, and handoffs. | As a content team, we want shared workflows, so that producers/editors can collaborate. | Future |
| FR-020 | Automated YouTube API connection fetches analytics, comments, and video metadata on a schedule. | As a creator, I want automatic syncing, so that insights stay fresh. | Future |
| FR-021 | Prompt/doc versioning allows pipeline templates to evolve safely. | As an operator, I want versioned workflow docs, so that old projects remain reproducible. | Future |

## 6. Non-Goals for v1
- Fully autonomous publishing to social platforms.
- Replacing the user’s judgment or research access.
- Building a general-purpose agent IDE.
- Native desktop packaging before the web workflow proves itself.

## 7. Acceptance Summary
The v1 is successful when a creator can onboard a channel, import or provide channel evidence, submit an idea, complete every YouTube pipeline phase with grounded AI assistance, skip steps with warnings, and export a complete production/distribution package.
