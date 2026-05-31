# Task BUILD-006: PostgreSQL Persistence Foundation

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/db_connection_note.md`
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/model_routing_note.md`
- `docs/Project_Requirements.md`
- `docs/Coding_Guidelines.md`
- `src/lib/domain/workflow.ts`
- `src/components/app-state-provider.tsx`

## Objective
Add a safe PostgreSQL persistence foundation for the existing vertical slice while preserving localStorage behavior as a fallback if needed.

## Completed Scope
- Added Drizzle ORM and `postgres` driver via `pnpm`.
- Added Drizzle config.
- Added safe SQL migration using `CREATE TABLE IF NOT EXISTS`.
- Added persistence schema for channels, ideas, evidences, artifacts, phase runs, and AI run logs.
- Added repository functions for basic read/write operations.
- Added non-destructive DB smoke script.
- Preserved current UI/localStorage behavior.

## Expected Artifacts
- `drizzle.config.ts`
- `drizzle/0000_postgresql_persistence_foundation.sql`
- `scripts/db-smoke.ts`
- `src/lib/persistence/env.ts`
- `src/lib/persistence/client.ts`
- `src/lib/persistence/schema.ts`
- `src/lib/persistence/repositories.ts`

## Verification
Passed:
- `pnpm db:smoke`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

DB setup notes:
- Actual local PostgreSQL port is `54321`, not `5432`.
- Removed unsupported `?schema=public` query parameter from `DATABASE_URL` because `postgres` treated it as an invalid runtime configuration parameter.
- `drizzle-kit push` connected after the URL fix but requires an interactive TTY confirmation in this harness.
- Applied the safe `CREATE TABLE IF NOT EXISTS` SQL migration directly with `psql` instead.
- Fixed nullable `sourceUrl` parsing in `src/lib/persistence/repositories.ts`.

## Constraints Preserved
- Used `pnpm`, not `npm`.
- No authentication added.
- No OAuth or live AI added.
- No destructive DB commands used.
- UI remains localStorage-backed for now.

## Manual Next Steps
No blocker remains. To re-check DB health, run:

```bash
pnpm db:smoke
```

## Status
Completed and DB smoke verified.
