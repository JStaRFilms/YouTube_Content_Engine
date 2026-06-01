# Live AI Grounding Map

This explains where live Phase 1/Phase 2 prompts and documents come from.

## Model configuration

Models are centralized in:

```text
src/lib/domain/models.ts
```

Default provider/model:

```ts
DEFAULT_AI_PROVIDER = 'openrouter'
DEFAULT_OPENROUTER_MODEL = 'openrouter/owl-alpha'
```

Local override:

```env
AI_PROVIDER=openrouter
AI_MODEL=openrouter/owl-alpha
OPENROUTER_API_KEY=...
```

## Copied YouTube skill docs

The app now carries local copies of the `youtube-pipeline` skill workflow docs here:

```text
docs/workflows/youtube-pipeline/
```

Copied files:
- `youtube-pipeline.md`
- `youtube-phase1-strategy.md`
- `youtube-phase2-packaging.md`
- `youtube-phase3-scripting.md`
- `youtube-phase3.5-shorts.md`
- `youtube-phase4-production.md`
- `youtube-phase5-repurposing.md`

These files are the app-local grounding source for the YouTube workflow. The original skill remains the upstream source, but live app prompts should use these local copies so behavior is reproducible and reviewable inside the repo.

## Prompt construction

Live generation entry point:

```text
src/app/api/phase-runner/live/route.ts
```

Server runner:

```text
src/lib/server/live-phase-runner.ts
```

Prompt builder:

```text
src/lib/domain/live-phase-runner.ts
```

The prompt is built from:
- phase-specific system prompt
- channel context
- idea context
- attached evidence
- declared workflow document references
- loaded workflow document text from `docs/workflows/youtube-pipeline/`

## Document registry

Registered documents live in:

```text
src/lib/domain/document-registry.ts
```

Current Phase 1 docs:
- `docs/workflows/youtube-pipeline/youtube-pipeline.md`
- `docs/workflows/youtube-pipeline/youtube-phase1-strategy.md`
- `docs/workflows/youtube-pipeline/youtube-phase1-strategy.md` as the research-intake guide
- `docs/Project_Requirements.md` for app/channel traceability rules

Current Phase 2 docs:
- `docs/workflows/youtube-pipeline/youtube-pipeline.md`
- `docs/workflows/youtube-pipeline/youtube-phase2-packaging.md`
- `docs/Project_Requirements.md` for app/channel traceability rules

## Document loading

Server-only loader:

```text
src/lib/server/workflow-document-loader.ts
```

It:
- reads registered files on the server
- extracts Markdown sections when a `#section-anchor` is present
- truncates oversized docs
- reports missing files clearly
- keeps `fs/path` out of client components

## Important note

The test files are not the production prompt source. Tests use mock loaded documents to verify that prompt construction includes document text. Production live AI uses the document registry and server-side loader above.
