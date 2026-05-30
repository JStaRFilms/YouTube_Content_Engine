# Session Preferences and Build Constraints

## User Preferences Captured 2026-05-30

1. **No authentication for now**
   - Do not add auth providers, login screens, user accounts, OAuth auth flows, or protected routes in the current build slice.
   - Tool/API connection UI may remain as visual mockup/static settings only.
   - Authentication will be handled later when explicitly requested.

2. **Database preference**
   - PostgreSQL is acceptable and preferred if SQLite becomes limiting.
   - User already has PostgreSQL installed and can create the database.
   - Before implementing persistence, ask for/provide the needed `.env` fields, especially `DATABASE_URL`.
   - Do not invent production credentials.

3. **Package manager**
   - Use `pnpm`, not `npm`.
   - Keep `pnpm-lock.yaml` as the lockfile.
   - Do not reintroduce `package-lock.json`.
   - Use commands such as `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm typecheck`.

## Immediate Impact
- BUILD-002 can continue with static/mock-data UI and no auth.
- BUILD-003 can define persistence-ready domain models without choosing final DB tables yet.
- BUILD-004 should use mocked adapters only; no OAuth/auth setup.
- BUILD-005 should persist locally/in-memory unless/until PostgreSQL details are provided.
