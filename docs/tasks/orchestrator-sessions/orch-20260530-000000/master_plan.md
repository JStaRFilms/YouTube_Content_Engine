# Orchestrator Master Plan

## Overview
- **Session ID:** orch-20260530-000000
- **Product/Project:** YouTube Content Engine App
- **Mission:** Turn the `youtube-pipeline` skill into a structured AI-assisted app for creators, with grounded phase-by-phase guidance from idea discovery through production and repurposing.
- **Current Phase:** Design complete; ready for Build planning/execution.

## Context Intake
### Source of Truth
- `docs/Project_Requirements.md` — product scope and functional requirements.
- `docs/Coding_Guidelines.md` — implementation standards and architecture rules.
- `docs/Builder_Prompt.md` — builder constraints and mandatory mockup-driven implementation rule.
- `docs/design/sitemap.md` — complete UI screen registry.
- `docs/design/design-system.html` — portable visual design system.
- `docs/mockups/*.html` — unquestionable UI/UX source of truth for build.
- `docs/features/DesignSystem.md` — design handoff/feature blueprint.
- `docs/issues/FR-001.md` through `FR-021.md` — functional requirement issue packets.

### Known Constraints
- Build web-first; avoid Electron/Tauri until the workflow/product loop is proven.
- Use `pnpm`, not `npm`; keep `pnpm-lock.yaml` and do not reintroduce `package-lock.json`.
- Do not add authentication for now; auth/login/OAuth will be handled later.
- PostgreSQL is acceptable/preferred if SQLite becomes limiting; ask for `DATABASE_URL` before adding DB persistence.
- This is not a generic chat app. AI is embedded inside controlled pipeline phases.
- UI implementation must replicate `docs/mockups/` exactly unless the user approves a design revision.
- Every phase must be document-grounded; future AI/tool execution should log docs/evidence used.
- User can skip steps, but skip reason and evidence gaps must remain visible.

### Assumptions
- The initial implementation can use mocked AI/tool adapters to prove the vertical slice before integrating live APIs.
- The app can begin as a local/dev Next.js project in this repo.
- The current mockups are approved enough to start build.

### Risks
- Overbuilding integrations before the phase UX/state model is proven.
- Letting implementation drift from the mockups.
- Collapsing structured phase flows into generic chat.
- Missing audit/provenance data for AI outputs.

## Skills Registry
| Overlay | Why It Helps | Status |
| :--- | :--- | :--- |
| `youtube-pipeline` | Defines the content workflow phases and brutal expert persona. | Loaded during Genesis. |
| `frontend-design` | Useful for future UI polish/review if needed. | Optional. |

## Workflows Registry
| Stage | Workflow | Purpose | Status |
| :--- | :--- | :--- | :--- |
| Genesis | `vibe-genesis` | PRD, FR issues, coding guidelines, builder handoff. | Complete |
| Design | `vibe-design` | Sitemap, visual system, mockups, builder UI constraint. | Complete |
| Build | `vibe-build` | Implement app from approved docs/mockups. | Pending |
| Review/Finalize | Review pass | Check UI fidelity, workflow correctness, and handoff quality. | Pending |

## Task Table
| Task | Subtask | Mode/Role | Workflow | Overlays | Dependency | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| GEN-001 | Genesis foundation for YouTube Content Engine App | Architect | vibe-genesis | youtube-pipeline | None | Completed |
| DES-001 | Design system, sitemap, and HTML mockups | Designer | vibe-design | frontend-design optional | GEN-001 | Completed |
| BUILD-001 | Scaffold web app and design token foundation | Code | vibe-build | mockup-driven implementation | DES-001 | Completed |
| BUILD-002 | Implement static routed UI from mockups | Code | vibe-build | mockup-driven implementation | BUILD-001 | Pending |
| BUILD-003 | Implement domain model and workflow state core | Code | vibe-build | youtube-pipeline | BUILD-001 | Pending |
| BUILD-004 | Implement document registry and mocked AI/tool run harness | Code | vibe-build | youtube-pipeline | BUILD-003 | Pending |
| BUILD-005 | Implement vertical slice: channel → idea → evidence → Phase 1 → Phase 2 | Code | vibe-build | youtube-pipeline | BUILD-002, BUILD-003, BUILD-004 | Pending |
| REVIEW-001 | Build review for UI fidelity and workflow correctness | Review | review | frontend-design optional | BUILD-005 | Pending |

## Progress Checklist
- [x] Load relevant `youtube-pipeline` skill context.
- [x] Create project requirements.
- [x] Create coding guidelines.
- [x] Create builder prompt.
- [x] Create FR issue files.
- [x] Complete design sitemap.
- [x] Complete design system HTML.
- [x] Complete page mockups.
- [x] Add mandatory mockup-driven implementation instruction.
- [x] Backfill orchestration task packets for Genesis/Design/Build.
- [x] Scaffold app.
- [ ] Implement mockup-driven UI.
- [ ] Implement workflow state and persistence foundation.
- [ ] Implement document registry and run logs.
- [ ] Complete first vertical slice.
- [ ] Review and revise.

## Notes
- The previous design-phase recommendation was corrected: Design is for UI/UX artifacts, not deep technical architecture.
- Build agents must read the relevant mockup before implementing each page.
- The `docs/features/DesignSystem.md` file includes some informational schema/state mapping; treat it as UI label guidance only, not final technical architecture.
