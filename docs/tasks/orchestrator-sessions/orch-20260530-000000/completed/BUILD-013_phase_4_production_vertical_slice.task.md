# Task BUILD-013: Phase 4 Production Vertical Slice

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/ai_provider_note.md`
- `docs/live_ai_grounding.md`
- `docs/workflows/youtube-pipeline/youtube-phase4-production.md`
- `docs/Project_Requirements.md`
- `src/lib/domain/document-registry.ts`
- `src/lib/domain/live-phase-runner.ts`
- `src/components/app-state-provider.tsx`
- `src/app/(app)/ideas/[id]/phase-4/page.tsx`

## Objective
Extend the deterministic document-grounded vertical slice to Phase 4 Production.

## Scope
- Add Production support to mocked runner if missing.
- Add live AI support for Production using `youtube-phase4-production.md`.
- Feed prior Strategy, Packaging, Script, and Shorts artifacts into Production prompt where available.
- Wire Phase 4 UI controls for Mocked vs Live AI, loading state, duplicate-run protection, artifact display, provenance display, and approve/advance behavior.
- Persist Production artifacts/run logs through existing app state/DB sync.
- Do not add auth/OAuth.

## Definition Of Done
- [x] Production can run mocked generation.
- [x] Production can run live OpenRouter generation using full Production workflow docs.
- [x] Generated production artifact is visible and persisted.
- [x] Prior artifacts are included in live prompt.
- [x] `pnpm ai:smoke`, `pnpm db:smoke`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.

## Completion Notes
- Added Phase 4 Production support to live and mocked runners.
- Production live prompts now deterministically load the registered Phase 4 docs and inject prior Strategy, Packaging, Scripting, and Shorts artifacts.
- Phase 4 UI now supports mocked/live toggles, loading lockout, persisted artifact display, provenance display, and approve/advance to Phase 5.
- Verification completed with all required commands passing.

## Constraints
- Use `pnpm`, not `npm`.
- Keep deterministic phase document loading.
- Do not let the model choose mandatory docs.
- Do not add auth.

## Dependencies
- BUILD-012
