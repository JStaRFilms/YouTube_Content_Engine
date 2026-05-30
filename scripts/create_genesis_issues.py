from pathlib import Path

issues = [
('FR-001','Channel Onboarding','Capture niche, audience, goals, constraints, tone, offer, competitors, cadence.','A saved channel profile informs all later AI runs.'),
('FR-002','Channel Data Ingestion','Import or accept YouTube channel/video statistics in background.','Videos and stats are available as evidence for idea validation.'),
('FR-003','Idea Workspace','Create, track, and resume individual video ideas.','Each idea has independent phase state and artifacts.'),
('FR-004','Workflow Engine','Implement Strategy, Packaging, Scripting, Shorts, Production, Repurposing.','The app enforces ordered phase progression with resumability.'),
('FR-005','Phase Document Registry','Map every phase to required workflow/source docs.','AI cannot run a phase without declared docs loaded/logged.'),
('FR-006','Research Intake','Accept Google Trends, YouTube/VidIQ, Google search, uploads, pasted notes, scripts.','Evidence can enter through APIs or manual user-provided results.'),
('FR-007','Phase 1 Validation','Validate topics with YouTube demand, competitor proof, trend/search evidence.','Weak ideas are flagged and strong ideas have proof.'),
('FR-008','Phase 2 Packaging','Generate/evaluate titles, thumbnails, avatar, stakes, click promise.','A locked package exists before scripting.'),
('FR-009','Phase 3 Scripting','Generate retention-optimized script using documented frameworks.','Script includes hook, loops, resets, main points, CTA.'),
('FR-010','Phase 3.5 Shorts','Generate 3 topic shorts and 3 extract shorts.','Shorts package follows retention-protection rules.'),
('FR-011','Phase 4 Production','Create filming/editing/export checklist.','Creator has an executable production plan.'),
('FR-012','Phase 5 Repurposing','Create distribution assets for YouTube, TikTok, Instagram, LinkedIn.','Final bundle includes platform-specific outputs.'),
('FR-013','Skip Controls','Allow skips with explicit reason and warnings.','Skips preserve flow without hiding missing evidence.'),
('FR-014','AI Run Logs','Store docs read, inputs, outputs, model/provider, approvals.','Every AI decision is auditable.'),
('FR-015','Background Job Dashboard','Show ingestion, research, generation job status.','Long-running work is visible and recoverable.'),
('FR-016','Export Bundles','Export final assets as Markdown/PDF/clipboard bundles.','User can use outputs outside the app.'),
('FR-017','Plugin Architecture','Support additional tools beyond v1 adapters.','New tools can be added through a stable adapter interface.'),
('FR-018','Desktop Wrapper','Enable local file access and script execution later.','A desktop shell can reuse web app logic.'),
('FR-019','Team Collaboration','Support comments, approvals, and handoffs.','Teams can collaborate on content workflows.'),
('FR-020','Scheduled YouTube API Sync','Fetch analytics/comments/metadata on a schedule.','Channel insights refresh automatically.'),
('FR-021','Prompt and Doc Versioning','Version workflow docs and prompt templates.','Old projects remain reproducible after docs change.'),
]

base = Path('docs/issues')
base.mkdir(parents=True, exist_ok=True)
for fr, title, desc, done in issues:
    status = 'Future' if fr in {'FR-017','FR-018','FR-019','FR-020','FR-021'} else 'MUS'
    content = f'''# {fr}: {title}

Labels: `{status}`, `youtube-pipeline`, `workflow-app`

## User Story
As a creator, I want {desc[0].lower() + desc[1:]}, so that the content workflow is structured, grounded, and usable.

## Proposed Solution
Build this as part of the structured workflow app, not as freeform chat. The feature should connect to the project domain model and preserve provenance for any AI/tool-generated result.

## Implementation Flow
1. Define domain types and validation schema.
2. Add persistence model/migration.
3. Build service/API layer.
4. Build UI workflow controls.
5. Add tests for happy path and failure/empty states.
6. Record provenance where relevant.

## Technical Approach
- Use strict TypeScript and runtime validation.
- Keep feature logic outside UI components.
- Store user inputs, generated outputs, and approvals separately.
- Ensure compatibility with future desktop/local-tool adapters.

## Key Considerations
- Avoid generic chat behavior.
- Preserve auditability.
- Make missing evidence or skipped work visible.
- Keep the phase flow understandable to non-technical creators.

## Acceptance Criteria
- {done}
- Data is persisted and reloadable.
- User can see current status and next action.
- Errors and missing inputs are shown clearly.
- Tests or fixtures verify the core behavior.
'''
    (base / f'{fr}.md').write_text(content, encoding='utf-8')
print(f'Wrote {len(issues)} issues')
