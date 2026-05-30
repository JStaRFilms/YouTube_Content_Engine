# Task BUILD-002: Implement Static Routed UI From Mockups

## 🔧 Agent Setup (DO THIS FIRST)
### Workflow to Follow
- `vibe-build`

### Prime Agent Context
Read first:
- `docs/tasks/orchestrator-sessions/orch-20260530-000000/session_preferences.md`
- `docs/Builder_Prompt.md`
- `docs/design/sitemap.md`
- `docs/design/design-system.html`
- Every relevant file in `docs/mockups/` before implementing its matching route.

## Objective
Convert the approved HTML mockups into app routes/components with 1:1 visual fidelity.

## Scope
- Implement all sitemap screens as static or mock-data-backed routes.
- Preserve layout, color, typography, spacing, and component structure from mockups.
- Include empty/loading/error states from `states-showcase.html`.
- No live API integrations required.

## Definition Of Done
- Each mockup has a corresponding app route/page.
- UI visually matches mockups.
- Navigation between core screens works.
- Mock data is centralized and easy to replace.
- `pnpm typecheck` and `pnpm build` pass.

## Constraints
- Use `pnpm`, not `npm`.
- Do not add authentication.
- `/docs/mockups` is the unquestionable UI/UX source of truth.

## Dependencies
- BUILD-001
