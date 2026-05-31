# BUILD-009 — Live AI Phase Runner Toggle

Status: completed

## Objective
Add opt-in live AI generation for Phase 1/2 via Vercel AI SDK/OpenRouter, while keeping mocked generation as the default and fallback path.

## Completed
- Inspected current installed AI SDK/OpenRouter usage before wiring live generation.
- Added a server live phase runner boundary at `src/app/api/phase-runner/live/route.ts`.
- Implemented Phase 1/2 live generation orchestration in `src/lib/domain/live-phase-runner.ts`.
- Kept mocked generation as the default path and live failure fallback.
- Added Mocked / Live AI UI controls on Phase 1 and Phase 2 pages.
- Persisted live artifacts and AI run logs through existing app state + DB sync.
- Added clear live AI error surfacing with automatic mocked fallback.
- Added live phase runner test coverage.

## Verification
- `pnpm ai:smoke`
- `pnpm db:smoke`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
