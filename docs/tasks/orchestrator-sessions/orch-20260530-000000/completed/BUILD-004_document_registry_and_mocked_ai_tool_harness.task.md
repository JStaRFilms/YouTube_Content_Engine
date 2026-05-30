# Task BUILD-004: Document Registry and Mocked AI/Tool Harness

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/Project_Requirements.md`
- `docs/Coding_Guidelines.md`
- `docs/Builder_Prompt.md`
- `docs/issues/FR-005.md`
- `docs/issues/FR-006.md`
- `docs/issues/FR-014.md`

## Objective
Implement the foundation that guarantees each phase knows which docs/evidence/tools are required before AI execution.

## Scope
- Define a document registry mapping each phase to required docs.
- Define AI run request/response types.
- Define tool adapter interface and mocked adapters for Google Trends, YouTube/VidIQ evidence, Google search, uploads/manual paste.
- Log docs read, evidence used, model/provider placeholder, outputs, and approval status.
- Use mocked/local adapters only for now.

## Definition Of Done
- Phase run cannot execute without declared document references.
- Mock AI/tool runs produce schema-valid outputs.
- Run logs can be displayed in the UI later.
- `pnpm typecheck` and `pnpm build` pass.

## Completion Notes
- Added phase document registry and document assertion helpers.
- Added AI run request/response types plus mocked phase runner with provenance logging.
- Added mocked research/manual intake adapters and domain tests/fixtures.

## Constraints
- Use `pnpm`, not `npm`.
- Do not add authentication/OAuth.
- No real secrets/API calls are required.

## Dependencies
- BUILD-003
