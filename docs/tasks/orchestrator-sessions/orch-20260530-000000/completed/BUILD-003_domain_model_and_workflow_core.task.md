# Task BUILD-003: Domain Model and Workflow Core

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/Project_Requirements.md`
- `docs/Coding_Guidelines.md`
- `docs/issues/FR-001.md` through `FR-016.md`
- `docs/design/sitemap.md`

## Objective
Create the typed domain model and workflow phase core that the UI and future persistence layer will use.

## Scope
- Define types/schemas for Channel, Idea, Evidence, Artifact, PhaseRun, AiRunLog, ToolRun, SkipReason, and JobStatus.
- Define phase statuses and transitions.
- Define required/optional inputs and outputs per YouTube pipeline phase.
- Keep implementation simple and testable.
- Persistence may be PostgreSQL later, but this task should not require a live DB unless explicitly approved.

## Definition Of Done
- [x] Strict TypeScript domain types exist.
- [x] Runtime validation schemas exist at boundaries.
- [x] Workflow transition helpers are covered by tests or fixtures.
- [x] Skip behavior records reason and missing evidence warnings.
- [x] `pnpm typecheck` and `pnpm build` pass.

## Completion Notes
- Implemented workflow/domain core in `src/lib/domain/workflow.ts` using strict TypeScript plus Zod runtime schemas.
- Added per-phase contracts for Strategy, Packaging, Scripting, Shorts, Production, and Repurposing.
- Added status transition helpers, readiness evaluation, and skip handling with missing-evidence warnings.
- Added transition/skip tests in `src/lib/domain/workflow.test.ts` and verified them with `pnpm tsx --test`.

## Constraints
- Use `pnpm`, not `npm`.
- Do not add authentication.
- Do not make this a generic chat flow.
- Preserve phase structure from `youtube-pipeline`.

## Dependencies
- BUILD-001
