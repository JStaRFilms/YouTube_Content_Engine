# Task BUILD-005: Vertical Slice — Channel → Idea → Evidence → Phase 1 → Phase 2

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/Project_Requirements.md`
- `docs/Coding_Guidelines.md`
- `docs/Builder_Prompt.md`
- `docs/design/sitemap.md`
- `docs/mockups/onboarding.html`
- `docs/mockups/dashboard.html`
- `docs/mockups/idea-workspace.html`
- `docs/mockups/evidence-intake.html`
- `docs/mockups/phase-1-strategy.html`
- `docs/mockups/phase-2-packaging.html`

## Objective
Deliver the first working end-to-end product slice using mock data and mocked AI/tool execution.

## Scope
- Create/edit channel profile.
- Create an idea.
- Attach manual evidence.
- Run mocked Phase 1 strategy generation with provenance.
- Approve Phase 1 and advance to Phase 2.
- Run mocked Phase 2 packaging generation.
- Persist locally/in-memory unless PostgreSQL credentials are explicitly provided.

## Definition Of Done
- User can complete the vertical slice in the UI.
- State persists at least in local storage or a simple app store if no DB is installed/configured yet.
- Evidence gaps and skip controls are visible.
- Generated artifacts are versioned or at least separable from user input.
- `pnpm typecheck` and `pnpm build` pass.

## Constraints
- Use `pnpm`, not `npm`.
- Do not add authentication.
- Do not add OAuth or real API integrations yet.

## Dependencies
- BUILD-002
- BUILD-003
- BUILD-004

## Completion Notes
- BUILD-005 implemented with localStorage-backed app state for channel, ideas, evidence, phase runs, artifacts, and AI logs.
- UI now supports channel editing, idea creation, manual evidence attachment, mocked Phase 1 run + provenance + approval/advance, mocked Phase 2 run, and visible evidence gap/skip controls.
- Verification completed with `pnpm typecheck`, `pnpm test`, and `pnpm build`.
