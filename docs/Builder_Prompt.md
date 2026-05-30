# Builder Prompt: YouTube Content Engine App

You are building a web-first AI workflow app that productizes the existing `youtube-pipeline` skill.

## Build Priority
1. Domain model and workflow engine.
2. Document registry and phase grounding guarantees.
3. Channel onboarding and idea workspace.
4. Manual evidence/tool-result intake.
5. Phase-by-phase AI run UX.
6. Background ingestion/job status.
7. Export bundles.

## Key Constraint
Do not build a generic chat app. Build a structured content-production harness where chat/AI is subordinate to the pipeline state machine.

## Required Phase Flow
- Phase 1: Strategy / 3-source validation
- Phase 2: Packaging
- Phase 3: Scripting
- Phase 3.5: Shorts
- Phase 4: Production
- Phase 5: Repurposing

## Critical Gotchas
- The AI must not rely on memory. Each phase run needs explicit docs loaded from the document registry.
- Tool execution must support both API automation and manual user-provided results.
- Skipping is allowed, but must record why and warn about missing evidence.
- Store raw evidence, normalized evidence, generated artifacts, and approvals separately.
- Keep local script/desktop capabilities behind adapters so web v1 can ship first.

## Recommended First Implementation Slice
Build an end-to-end vertical slice for one idea:
- create channel profile
- create idea
- attach manual research evidence
- run mocked Phase 1 AI generation grounded against registered docs
- approve Phase 1 output
- advance to Phase 2

After this works, expand phases and replace mocked AI/tool adapters with real integrations.

## Mandatory Mockup-Driven Implementation
The `/docs/mockups` folder is the **UNQUESTIONABLE source of truth** for all front-end UI/UX.
You must NOT deviate from the layout, color palette, typography, or component structure defined in the mockups.
Before implementing any page, open the corresponding mockup file and replicate it exactly.

