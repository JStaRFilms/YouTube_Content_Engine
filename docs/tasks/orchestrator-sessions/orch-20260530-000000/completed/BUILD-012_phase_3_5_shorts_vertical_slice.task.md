# Task BUILD-012: Phase 3.5 Shorts Vertical Slice

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/ai_provider_note.md`
- `docs/live_ai_grounding.md`
- `docs/workflows/youtube-pipeline/youtube-phase3.5-shorts.md`
- `docs/Project_Requirements.md`
- `src/lib/domain/document-registry.ts`
- `src/lib/domain/live-phase-runner.ts`
- `src/components/app-state-provider.tsx`
- `src/app/(app)/ideas/[id]/shorts/page.tsx`

## Objective
Extend the deterministic document-grounded vertical slice to Phase 3.5 Shorts.

## Scope
- Add Shorts support to mocked runner if missing.
- Add live AI support for Shorts using `youtube-phase3.5-shorts.md`.
- Feed prior Strategy, Packaging, and Script artifacts into Shorts prompt.
- Wire Shorts UI controls for Mocked vs Live AI, loading state, duplicate-run protection, artifact display, provenance display, and approve/advance behavior.
- Persist Shorts artifacts/run logs through existing app state/DB sync.
- Do not add auth/OAuth.

## Definition Of Done
- Shorts can run mocked generation.
- Shorts can run live OpenRouter generation using full Shorts workflow docs.
- Generated shorts artifact is visible and persisted.
- Prior strategy/packaging/script context is included in live prompt.
- `pnpm ai:smoke`, `pnpm db:smoke`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.

## Constraints
- Use `pnpm`, not `npm`.
- Keep deterministic phase document loading.
- Do not let the model choose mandatory docs.
- Do not add auth.

## Dependencies
- BUILD-011
