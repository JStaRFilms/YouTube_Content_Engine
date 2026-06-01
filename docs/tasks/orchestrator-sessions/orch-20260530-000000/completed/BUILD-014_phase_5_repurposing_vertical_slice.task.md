# Task BUILD-014: Phase 5 Repurposing Vertical Slice

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/ai_provider_note.md`
- `docs/live_ai_grounding.md`
- `docs/workflows/youtube-pipeline/youtube-phase5-repurposing.md`
- `docs/Project_Requirements.md`
- `src/lib/domain/document-registry.ts`
- `src/lib/domain/live-phase-runner.ts`
- `src/components/app-state-provider.tsx`
- `src/app/(app)/ideas/[id]/phase-5/page.tsx`

## Objective
Extend the deterministic document-grounded vertical slice to Phase 5 Repurposing and final export handoff.

## Scope
- Add Repurposing support to mocked runner if missing.
- Add live AI support for Repurposing using `youtube-phase5-repurposing.md`.
- Feed prior Strategy, Packaging, Script, Shorts, and Production artifacts into Repurposing prompt where available.
- Wire Phase 5 UI controls for Mocked vs Live AI, loading state, duplicate-run protection, artifact display, provenance display, and final completion behavior.
- Persist Repurposing artifacts/run logs through existing app state/DB sync.
- Do not add auth/OAuth.

## Definition Of Done
- [x] Repurposing can run mocked generation.
- [x] Repurposing can run live OpenRouter generation using full Repurposing workflow docs.
- [x] Generated repurposing/export artifact is visible and persisted.
- [x] Prior artifacts are included in live prompt.
- [x] User can mark the pipeline complete.
- [x] `pnpm ai:smoke`, `pnpm db:smoke`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.

## Completion Notes
- Implemented deterministic Phase 5 repurposing support in live prompt construction and server artifact creation.
- Extended app state phase execution and mocked fallback to support repurposing with prior production context.
- Replaced the placeholder Phase 5 UI with a wired workspace for run controls, loading lock, artifact/provenance display, and final completion.
- Verified via smoke, typecheck, test, and production build commands.

## Constraints
- Use `pnpm`, not `npm`.
- Keep deterministic phase document loading.
- Do not let the model choose mandatory docs.
- Do not add auth.

## Dependencies
- BUILD-013
