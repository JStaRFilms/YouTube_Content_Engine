# YouTube Content Engine - GitHub Issues

> **Total Issues:** 53 (35 MUS + 18 Future)
> **Organization:** By module/phase

---

# 🏗️ INFRASTRUCTURE & SETUP

## Issue #1: Project Scaffolding

**Title:** [Setup] Initialize Next.js 14 project with core dependencies

**Labels:** `MUS`, `setup`, `infrastructure`

**User Story:**
As a developer, I want the project scaffolded with all dependencies, so I can start building features.

**Proposed Solution:**
1. `npx create-next-app@latest youtube-content-engine --typescript --tailwind --app`
2. Install: Prisma, Better Auth, Stripe, Anthropic SDK, Zod, shadcn/ui
3. Configure: ESLint, TypeScript strict, path aliases
4. Setup: Folder structure per Coding Guidelines

**Acceptance Criteria:**
- [ ] Next.js 14 app running on localhost:3000
- [ ] All dependencies installed
- [ ] Folder structure matches Coding Guidelines
- [ ] TypeScript strict mode enabled
- [ ] shadcn/ui initialized

---

## Issue #2: Database Schema Setup

**Title:** [Setup] Define Prisma schema and run migrations

**Labels:** `MUS`, `setup`, `database`

**User Story:**
As a developer, I want the database schema defined, so I can store users, projects, and subscriptions.

**Proposed Solution:**
Define schema with: User, Subscription, Project models per PRD.

**Acceptance Criteria:**
- [ ] Prisma schema file created
- [ ] Models: User, Subscription, Project
- [ ] Enums: Plan, ProjectStatus, Phase
- [ ] Migrations run successfully
- [ ] Prisma client generated

---

## Issue #3: Authentication Setup

**Title:** [Auth] Implement Better Auth with OAuth

**Labels:** `MUS`, `auth`, `FR-100`

**User Story:**
As a user, I want to sign up/login with Google or email, so my projects are private.

**Proposed Solution:**
1. Configure Better Auth
2. Add Google OAuth provider
3. Add email/password option
4. Create auth routes: /login, /signup, /logout

**Acceptance Criteria:**
- [ ] Google OAuth login works
- [ ] Email/password signup works
- [ ] Session persists across refreshes
- [ ] Logout clears session
- [ ] Protected routes redirect to login

---

## Issue #4: Stripe Subscription Setup

**Title:** [Payments] Implement Stripe subscription billing

**Labels:** `MUS`, `payments`, `FR-107`

**User Story:**
As a user, I want to subscribe to Pro/Agency plans, so I get more project limits.

**Proposed Solution:**
1. Configure Stripe products/prices
2. Create checkout session endpoint
3. Handle webhooks for subscription events
4. Store subscription status in DB

**Acceptance Criteria:**
- [ ] Stripe checkout redirects work
- [ ] Webhook handles subscription.created
- [ ] Webhook handles subscription.deleted
- [ ] User plan stored in database
- [ ] Settings page shows current plan

---

# 📊 DASHBOARD & PROJECTS

## Issue #5: Project Dashboard

**Title:** [Dashboard] Create project list view

**Labels:** `MUS`, `dashboard`, `FR-101`

**User Story:**
As a user, I want to see all my video projects, so I can track progress.

**Proposed Solution:**
1. Create /dashboard route
2. Fetch projects for current user
3. Display: Project name, phase, status, last updated
4. Add "New Project" button

**Acceptance Criteria:**
- [ ] Dashboard shows user's projects
- [ ] Projects sorted by last updated
- [ ] Status badge shows current phase
- [ ] Empty state for no projects
- [ ] New Project button visible

---

## Issue #6: New Project Creation

**Title:** [Projects] Create new project flow

**Labels:** `MUS`, `projects`, `FR-001`

**User Story:**
As a creator, I want to start a new project with title and niche, so I can begin the pipeline.

**Proposed Solution:**
1. Create /new route
2. Form: Project title, niche (optional)
3. POST to /api/projects
4. Redirect to project detail

**Acceptance Criteria:**
- [ ] Form validates title required
- [ ] Project creates in database
- [ ] Redirects to /projects/[id]
- [ ] Project appears in dashboard

---

## Issue #7: Project Detail View

**Title:** [Projects] Create project detail with phase navigation

**Labels:** `MUS`, `projects`, `FR-103`

**User Story:**
As a user, I want to see all phases of my project, so I can navigate between them.

**Proposed Solution:**
1. Create /projects/[id] route
2. Sidebar with 6 phase cards
3. Main content area for active phase
4. Phase status indicators (pending/active/completed)

**Acceptance Criteria:**
- [ ] Project title displayed
- [ ] All 6 phases in sidebar
- [ ] Clicking phase loads that section
- [ ] Current phase highlighted
- [ ] Completed phases show checkmark

---

## Issue #8: Usage Limits Display

**Title:** [Dashboard] Show project usage limits

**Labels:** `MUS`, `dashboard`, `FR-108`

**User Story:**
As a user, I want to see my remaining projects this month, so I don't hit limits unexpectedly.

**Proposed Solution:**
1. Count user's projects this month
2. Get limit from subscription plan
3. Display: "3/10 projects used"
4. Show upgrade prompt if near limit

**Acceptance Criteria:**
- [ ] Usage count displayed on dashboard
- [ ] Correct limit per plan (Free=1, Pro=10, Agency=unlimited)
- [ ] Upgrade prompt shows when near limit
- [ ] Free users see "Upgrade to create more"

---

# 🎯 PHASE 1: STRATEGY

## Issue #9: YouTube Studio Parser

**Title:** [Strategy] Implement YouTube Studio HTML parser

**Labels:** `MUS`, `strategy`, `FR-002`

**User Story:**
As a creator, I want to upload my YouTube Studio export, so the system can analyze demand signals.

**Proposed Solution:**
1. Create file upload component
2. Parse HTML for topic cards
3. Extract: topic name, volume indicator
4. Display parsed results in table

**Acceptance Criteria:**
- [ ] File upload accepts .html
- [ ] Parser extracts all topics
- [ ] Volume indicators displayed (High/Medium/Low)
- [ ] Results sorted by volume
- [ ] Error handling for invalid files

---

## Issue #10: Competitor Analysis Input

**Title:** [Strategy] Create competitor video data input

**Labels:** `MUS`, `strategy`, `FR-003`

**User Story:**
As a creator, I want to input competitor videos, so the system can identify outliers.

**Proposed Solution:**
1. Create text area for pasting VidIQ data
2. Parse: title, views, publish date
3. Calculate VPH (views per hour)
4. Display sorted by VPH

**Acceptance Criteria:**
- [ ] Textarea accepts pasted data
- [ ] Parser handles common formats
- [ ] VPH calculated correctly
- [ ] Results sorted by VPH descending
- [ ] "Hot right now" highlighted (VPH > 100)

---

## Issue #11: Google Trends Integration

**Title:** [Strategy] Integrate Google Trends data

**Labels:** `MUS`, `strategy`, `FR-004`

**User Story:**
As a creator, I want to check Google Trends for my topic, so I validate demand.

**Proposed Solution:**
1. Create topic input field
2. Call Google Trends API/scraper
3. Return related queries with trend status
4. Highlight BREAKOUT queries

**Acceptance Criteria:**
- [ ] Topic input works
- [ ] Related queries returned
- [ ] Rising percentages shown
- [ ] BREAKOUT queries highlighted
- [ ] Error handling for rate limits

---

## Issue #12: 3-Source Validation

**Title:** [Strategy] Implement cross-source validation view

**Labels:** `MUS`, `strategy`, `FR-005`

**User Story:**
As a creator, I want to see topics that appear in all 3 sources, so I pick the best one.

**Proposed Solution:**
1. Aggregate topics from all 3 sources
2. Count occurrences per topic
3. Display matrix: topic × source
4. Highlight "Perfect Storm" (3/3)

**Acceptance Criteria:**
- [ ] All topics aggregated
- [ ] Source match count shown
- [ ] 3/3 matches highlighted
- [ ] 2/3 matches secondary
- [ ] User can select final topic

---

# 🏷️ PHASE 2: PACKAGING

## Issue #13: Avatar Definition UI

**Title:** [Packaging] Create avatar definition form

**Labels:** `MUS`, `packaging`, `FR-010`

**User Story:**
As a creator, I want to define my target viewer, so all content is focused.

**Proposed Solution:**
1. Create 4-question form
2. Fields: Who, Objection, Stakes, Transformation
3. Validate minimum length
4. Store in project

**Acceptance Criteria:**
- [ ] All 4 fields displayed
- [ ] Helper text explains each
- [ ] Validation for minimum 10 chars
- [ ] Saves to project on submit
- [ ] Pre-populates if already set

---

## Issue #14: Title Generation

**Title:** [Packaging] Implement AI title generation

**Labels:** `MUS`, `packaging`, `FR-006`

**User Story:**
As a creator, I want 10 title variants, so I don't brainstorm from scratch.

**Proposed Solution:**
1. Create prompt with 10 archetypes
2. Call Claude API with topic + avatar
3. Parse JSON response
4. Display with archetype labels

**Acceptance Criteria:**
- [ ] 10 titles generated
- [ ] Each labeled with archetype
- [ ] Reasoning shown for each
- [ ] User can select favorites
- [ ] Regenerate button works

---

## Issue #15: Thumbnail Concepts

**Title:** [Packaging] Generate thumbnail concepts

**Labels:** `MUS`, `packaging`, `FR-007`

**User Story:**
As a creator, I want thumbnail concepts for each title, so I know what visual to create.

**Proposed Solution:**
1. For each selected title, generate concept
2. Include: type, contents, composition, contrast, scroll stoppers
3. Display as cards

**Acceptance Criteria:**
- [ ] Concept generated per title
- [ ] All 5 elements included
- [ ] Preview card format
- [ ] User can select favorite combo
- [ ] Text overlay suggestion included

---

## Issue #16: Thumbnail Prompts

**Title:** [Packaging] Export Midjourney/DALL-E prompts

**Labels:** `MUS`, `packaging`, `FR-008`

**User Story:**
As a creator, I want image generation prompts, so I can create the thumbnails.

**Proposed Solution:**
1. Generate detailed prompt from concept
2. Include: style, aspect ratio, lighting
3. Copy-to-clipboard button

**Acceptance Criteria:**
- [ ] Prompt generated for each concept
- [ ] Includes --ar 16:9 for Midjourney
- [ ] Copy button works
- [ ] Multiple prompt variants (MJ, DALL-E)

---

## Issue #17: Title-Thumbnail Synergy Check

**Title:** [Packaging] Implement synergy validation

**Labels:** `MUS`, `packaging`, `FR-009`

**User Story:**
As a creator, I want to verify my title and thumbnail work together.

**Proposed Solution:**
1. AI analyzes title + thumbnail combo
2. Checks for redundancy
3. Suggests improvements
4. Pass/fail indicator

**Acceptance Criteria:**
- [ ] Analysis runs on selected combo
- [ ] Redundancy flagged
- [ ] Improvement suggestions shown
- [ ] Pass/fail badge displayed
- [ ] Regenerate if fail

---

# ✍️ PHASE 3: SCRIPTING

## Issue #18: Hook Generation

**Title:** [Scripting] Generate 4-step hook script

**Labels:** `MUS`, `scripting`, `FR-011`

**User Story:**
As a creator, I want a hook script for 0:00-0:45.

**Proposed Solution:**
1. Generate options for each step
2. Steps: First Frame, Stakes, Input Bias, Promise
3. Multiple options per step
4. User selects favorite for each

**Acceptance Criteria:**
- [ ] 3 options per step generated
- [ ] Radio selection works
- [ ] Full hook preview compiles selections
- [ ] Copy button for full hook
- [ ] Timestamps shown

---

## Issue #19: Breaking Beliefs Section

**Title:** [Scripting] Generate breaking beliefs script

**Labels:** `MUS`, `scripting`, `FR-012`

**User Story:**
As a creator, I want to address misconceptions before teaching.

**Proposed Solution:**
1. User inputs common misconception
2. AI generates: Old Way, Breakdown, New Mechanism
3. Editable output

**Acceptance Criteria:**
- [ ] Misconception input works
- [ ] 3-part structure generated
- [ ] Editable text areas
- [ ] Save button

---

## Issue #20: Body Loop Architecture

**Title:** [Scripting] Generate body structure with loops

**Labels:** `MUS`, `scripting`, `FR-013`

**User Story:**
As a creator, I want my main points structured with open loops.

**Proposed Solution:**
1. User inputs main points (3-5)
2. For each: Open Loop, DISC Content, Payoff, Bridge
3. Visual cues embedded
4. Drag to reorder

**Acceptance Criteria:**
- [ ] Point input (add/remove)
- [ ] Loop structure generated per point
- [ ] DISC layers included
- [ ] Reorder works
- [ ] Full script preview

---

## Issue #21: Visual Cue Markers

**Title:** [Scripting] Add visual cue markers to script

**Labels:** `MUS`, `scripting`, `FR-014`

**User Story:**
As a creator, I want visual change markers every 30-60 seconds.

**Proposed Solution:**
1. AI inserts [A-ROLL], [B-ROLL], [GRAPHIC] tags
2. Displayed inline with script
3. Color-coded by type

**Acceptance Criteria:**
- [ ] Tags inserted automatically
- [ ] Color coding visible
- [ ] Hover shows suggestion
- [ ] Can add custom markers

---

## Issue #22: Outro Generation

**Title:** [Scripting] Generate outro with bridge strategy

**Labels:** `MUS`, `scripting`, `FR-015`

**User Story:**
As a creator, I want an outro that drives to my next video.

**Proposed Solution:**
1. User inputs next video topic
2. Generate: Problem Link, Solution, CTA
3. No "thanks for watching"

**Acceptance Criteria:**
- [ ] Next video input
- [ ] 3-part outro generated
- [ ] CTA script included
- [ ] Editable output

---

# 🎬 PHASE 3.5: SHORTS

## Issue #23: Topic Shorts Generation

**Title:** [Shorts] Generate 3 topic short scripts

**Labels:** `MUS`, `shorts`, `FR-016`

**User Story:**
As a creator, I want 3 fresh short scripts on my topic.

**Proposed Solution:**
1. Generate: Hot Take, Quick Win, Story Hook
2. 60-second scripts each
3. User picks A or B per type

**Acceptance Criteria:**
- [ ] 3 types generated
- [ ] 2 options per type
- [ ] Selection works
- [ ] Full scripts displayed
- [ ] Timer estimate (60 sec)

---

## Issue #24: Extract Shorts Generation

**Title:** [Shorts] Generate 3 extract shorts with sandwich method

**Labels:** `MUS`, `shorts`, `FR-017`

**User Story:**
As a creator, I want 3 clip-based shorts from my main video.

**Proposed Solution:**
1. Identify: Result, Pain, Value sections from script
2. Generate: Hook (5 sec), CTA (5-10 sec)
3. User picks timestamp for meat

**Acceptance Criteria:**
- [ ] Section suggestions from script
- [ ] Hook options generated
- [ ] CTA options generated
- [ ] Timestamp input for clip
- [ ] Full sandwich preview

---

## Issue #25: Shorts Posting Schedule

**Title:** [Shorts] Generate 2-week posting calendar

**Labels:** `MUS`, `shorts`, `FR-018`

**User Story:**
As a creator, I want a posting schedule so I know when to upload.

**Proposed Solution:**
1. Auto-generate: Topic shorts Week 1, Extract shorts Week 2
2. Mon/Wed/Fri format
3. Exportable calendar

**Acceptance Criteria:**
- [ ] Calendar view displayed
- [ ] Correct order (Topic → Extract)
- [ ] Dates calculated from publish date
- [ ] Export to .ics option

---

# 🎥 PHASE 4: PRODUCTION

## Issue #26: Pre-Filming Checklist

**Title:** [Production] Generate pre-filming checklist

**Labels:** `MUS`, `production`, `FR-019`

**User Story:**
As a creator, I want a checklist before filming.

**Proposed Solution:**
1. Generate standard checklist
2. Checkboxes: Lighting, Audio, Camera, Background
3. Energy check prompt
4. Recording order

**Acceptance Criteria:**
- [ ] Checklist displayed
- [ ] Checkable items
- [ ] Energy prompt included
- [ ] Recording order shown
- [ ] Persist checked state

---

## Issue #27: Edit Rotation Plan

**Title:** [Production] Generate second-by-second edit plan

**Labels:** `MUS`, `production`, `FR-020`

**User Story:**
As a creator, I want an edit plan so my editor can cut for retention.

**Proposed Solution:**
1. Parse script sections
2. Generate: timestamp, visual type, suggestion
3. Pattern interrupt markers every 45-60 sec

**Acceptance Criteria:**
- [ ] Timestamp ranges shown
- [ ] Visual type labeled
- [ ] B-roll suggestions included
- [ ] Pattern interrupts marked
- [ ] Export to CSV/PDF

---

## Issue #28: Sound Design Plan

**Title:** [Production] Generate music and SFX guide

**Labels:** `MUS`, `production`, `FR-021`

**User Story:**
As a creator, I want music and SFX guidance.

**Proposed Solution:**
1. Generate music plan per section
2. SFX markers: whoosh, pop, impact
3. Mood descriptors

**Acceptance Criteria:**
- [ ] Music sections defined
- [ ] SFX markers in timeline
- [ ] Mood keywords included
- [ ] Exportable

---

## Issue #29: QC Checklist

**Title:** [Production] Generate quality control checklist

**Labels:** `MUS`, `production`, `FR-022`

**User Story:**
As a creator, I want quality checks before export.

**Proposed Solution:**
1. Boredom Test (mark dull timestamps)
2. Mute Test (visual engagement check)
3. 10% Rule (cut target)
4. Pattern Interrupt Check

**Acceptance Criteria:**
- [ ] All 4 tests listed
- [ ] Instructions clear
- [ ] Checkable items
- [ ] Guidance text

---

# 📤 PHASE 5: DISTRIBUTION

## Issue #30: SEO Metadata Generation

**Title:** [Distribution] Generate description and tags

**Labels:** `MUS`, `distribution`, `FR-023`

**User Story:**
As a creator, I want SEO metadata so my video ranks.

**Proposed Solution:**
1. Generate description with timestamps
2. 15+ relevant tags
3. Copy buttons

**Acceptance Criteria:**
- [ ] Description generated
- [ ] Timestamps included
- [ ] Tags list generated
- [ ] Copy buttons work
- [ ] Character count shown

---

## Issue #31: Distribution Calendar

**Title:** [Distribution] Generate cross-platform schedule

**Labels:** `MUS`, `distribution`, `FR-024`

**User Story:**
As a creator, I want a 2-week posting schedule for all platforms.

**Proposed Solution:**
1. Generate: YouTube, TikTok, Instagram, LinkedIn
2. 2-week calendar view
3. Platform-specific notes

**Acceptance Criteria:**
- [ ] All 4 platforms shown
- [ ] 2-week view
- [ ] Content mapped to days
- [ ] Export option

---

## Issue #32: LinkedIn Text Posts

**Title:** [Distribution] Generate 3 LinkedIn text posts

**Labels:** `MUS`, `distribution`, `FR-025`

**User Story:**
As a creator, I want LinkedIn posts to accompany my shorts.

**Proposed Solution:**
1. Generate: Hook/Pain, Insight, Result/CTA
2. Ready to copy-paste
3. Hashtags included

**Acceptance Criteria:**
- [ ] 3 posts generated
- [ ] Copy buttons work
- [ ] Hashtags included
- [ ] Link placeholder included

---

## Issue #33: Full Project Export

**Title:** [Export] Implement markdown/PDF export

**Labels:** `MUS`, `export`, `FR-026`

**User Story:**
As a creator, I want to download everything as files.

**Proposed Solution:**
1. Compile all phases to markdown
2. Create zip with folder structure
3. PDF option (future)

**Acceptance Criteria:**
- [ ] Download button works
- [ ] All phases included
- [ ] Folder structure maintained
- [ ] Markdown formatted correctly

---

# 🎨 UI/UX

## Issue #34: Loading States

**Title:** [UI] Implement AI generation loading states

**Labels:** `MUS`, `ui`, `FR-104`

**User Story:**
As a user, I want to see progress while AI generates.

**Proposed Solution:**
1. Skeleton loaders for content areas
2. Progress indicators
3. Streaming text (if supported)

**Acceptance Criteria:**
- [ ] Skeleton shows during load
- [ ] No UI jump when content loads
- [ ] Cancel button available
- [ ] Error state displays

---

## Issue #35: Option Selection UI

**Title:** [UI] Create option picker component

**Labels:** `MUS`, `ui`, `FR-105`

**User Story:**
As a user, I want to pick from generated options.

**Proposed Solution:**
1. Radio button groups
2. Card-style options
3. "Regenerate" button
4. "Use custom" text input

**Acceptance Criteria:**
- [ ] Radio selection works
- [ ] Selected state visible
- [ ] Regenerate fetches new
- [ ] Custom input option

---

# 📦 SKILL PACK SPECIFIC

## Issue #36: Skill Pack Installation Script

**Title:** [Skill Pack] Create one-click installation

**Labels:** `MUS`, `skill-pack`, `FR-200`

**User Story:**
As a dev, I want to install via a single command.

**Proposed Solution:**
1. npm package: `youtube-content-engine`
2. Install command copies to skills folder
3. Auto-detect OS (Windows/Mac)

**Acceptance Criteria:**
- [ ] `npx youtube-content-engine install` works
- [ ] Files copied to correct location
- [ ] Works on Windows and Mac
- [ ] Success message displayed

---

## Issue #37: Global Directory Support

**Title:** [Skill Pack] Fork for global installation

**Labels:** `MUS`, `skill-pack`, `FR-201`

**User Story:**
As a dev, I want skills installed globally.

**Proposed Solution:**
1. Modify install to use global path
2. Windows: `%USERPROFILE%\.gemini\antigravity\skills\`
3. Mac: `~/.gemini/antigravity/skills/`

**Acceptance Criteria:**
- [ ] Detects OS correctly
- [ ] Uses correct path
- [ ] Creates folders if missing
- [ ] Skills accessible in any project

---

## Issue #38: Workflow Slash Commands

**Title:** [Skill Pack] Create individual phase commands

**Labels:** `MUS`, `skill-pack`, `FR-202`

**User Story:**
As a dev, I want to run each phase via /command.

**Proposed Solution:**
1. Create .md workflow for each phase
2. Register in .agent/workflows/
3. Commands: /yce-strategy, /yce-packaging, etc.

**Acceptance Criteria:**
- [ ] All 5 phases have workflows
- [ ] Slash commands work
- [ ] Output saves to project folder
- [ ] Proper handoffs between phases

---

## Issue #39: YT Studio Parser Script

**Title:** [Skill Pack] Include YT Studio HTML parser

**Labels:** `MUS`, `skill-pack`, `FR-205`

**User Story:**
As a dev, I want a script to parse YouTube Studio HTML.

**Proposed Solution:**
1. PowerShell script (Windows)
2. Node.js alternative (cross-platform)
3. Usage: `parse_yt_studio.ps1 input.html output.md`

**Acceptance Criteria:**
- [ ] Script parses HTML correctly
- [ ] Outputs markdown format
- [ ] Handles missing data gracefully
- [ ] Documented usage

---

## Issue #40: Google Trends CLI Integration

**Title:** [Skill Pack] Integrate Google Trends search

**Labels:** `MUS`, `skill-pack`, `FR-206`

**User Story:**
As a dev, I want Trends search built-in.

**Proposed Solution:**
1. Include Node.js CLI script
2. Or reference existing google-trends skill
3. Command: `trends-search "topic" --youtube`

**Acceptance Criteria:**
- [ ] Script included in package
- [ ] Works with YouTube filter
- [ ] Returns rising queries
- [ ] BREAKOUT marked

---

# 🚀 FUTURE SCOPE

## Issue #41: Google Docs Export

**Title:** [Export] Add Google Docs integration

**Labels:** `future-scope`, `export`, `FR-109`

**User Story:**
As a user, I want to export directly to Google Docs.

---

## Issue #42: Team Collaboration

**Title:** [Teams] Add team member invites

**Labels:** `future-scope`, `teams`, `FR-110`

**User Story:**
As an agency, I want to invite team members to projects.

---

## Issue #43: Template Library

**Title:** [Templates] Save niche/avatar as templates

**Labels:** `future-scope`, `templates`, `FR-111`

**User Story:**
As a user, I want to save templates for quick starts.

---

## Issue #44: AI Voice Selection

**Title:** [Settings] Choose AI persona

**Labels:** `future-scope`, `settings`, `FR-112`

**User Story:**
As a user, I want to choose brutal/friendly/concise AI tone.

---

## Issue #45: Thumbnail Image Generation

**Title:** [Thumbnails] Generate actual images

**Labels:** `future-scope`, `thumbnails`, `FR-113`

**User Story:**
As a user, I want the app to generate thumbnail images.

---

## Issue #46: YouTube API Upload

**Title:** [YouTube] Upload directly to YouTube

**Labels:** `future-scope`, `youtube`, `FR-114`

**User Story:**
As a user, I want to schedule uploads without leaving the app.

---

## Issue #47: Analytics Dashboard

**Title:** [Analytics] Track video performance

**Labels:** `future-scope`, `analytics`, `FR-115`

**User Story:**
As a user, I want to see which topics/titles performed best.

---

## Issue #48: Offline Mode (Skill Pack)

**Title:** [Skill Pack] Enable offline template usage

**Labels:** `future-scope`, `skill-pack`, `FR-209`

**User Story:**
As a dev, I want templates to work offline.

---

## Issue #49: Project Memory (Skill Pack)

**Title:** [Skill Pack] Remember past projects

**Labels:** `future-scope`, `skill-pack`, `FR-210`

**User Story:**
As a dev, I want the skill to reference past videos.

---

## Issue #50: Content Editor (SaaS)

**Title:** [Editor] Rich text script editor

**Labels:** `MUS`, `editor`, `FR-106`

**User Story:**
As a user, I want to edit generated scripts inline.

**Acceptance Criteria:**
- [ ] Rich text editor works
- [ ] Save button persists changes
- [ ] Formatting preserved
- [ ] Undo/redo works

---

## Issue #51: New Project Wizard

**Title:** [Wizard] Create step-by-step guided flow

**Labels:** `MUS`, `wizard`, `FR-102`

**User Story:**
As a user, I want a guided flow so I'm not overwhelmed.

**Acceptance Criteria:**
- [ ] Steps: Niche → Research → Packaging → Scripting → Shorts → Production → Distribution
- [ ] Progress indicator
- [ ] Back/Next navigation
- [ ] Can skip ahead if phase complete

---

## Issue #52: Multi-Model Support (Skill Pack)

**Title:** [Skill Pack] Support Claude, GPT, Gemini

**Labels:** `MUS`, `skill-pack`, `FR-208`

**User Story:**
As a dev, I want to use any AI model.

**Acceptance Criteria:**
- [ ] Skills work with Antigravity
- [ ] Works with Claude Code
- [ ] Works with Cursor
- [ ] No hardcoded model references

---

## Issue #53: Template Customization (Skill Pack)

**Title:** [Skill Pack] Allow template editing

**Labels:** `MUS`, `skill-pack`, `FR-207`

**User Story:**
As a dev, I want to customize templates to my style.

**Acceptance Criteria:**
- [ ] Templates are editable markdown
- [ ] Changes persist
- [ ] Reset to default option
- [ ] Documented customization points

---

# 📋 SUMMARY

| Category | MUS Issues | Future Issues |
|----------|-----------|---------------|
| Infrastructure | 4 | 0 |
| Dashboard | 4 | 0 |
| Phase 1: Strategy | 4 | 0 |
| Phase 2: Packaging | 5 | 0 |
| Phase 3: Scripting | 5 | 0 |
| Phase 3.5: Shorts | 3 | 0 |
| Phase 4: Production | 4 | 0 |
| Phase 5: Distribution | 4 | 0 |
| UI/UX | 2 | 0 |
| Skill Pack | 5 | 2 |
| Future Features | 0 | 7 |
| **Total** | **40** | **9** |
