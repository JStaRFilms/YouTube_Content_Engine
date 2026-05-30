# AI Provider Note

User preference captured 2026-05-30:

- Use the Vercel AI SDK for AI features so providers can be swapped cleanly later.
- For now, the runtime AI provider should be OpenRouter.
- Do not hardcode provider-specific logic into page components.
- Put AI calls behind an adapter/service boundary.
- Before implementing Vercel AI SDK code, load the `ai-sdk` skill and verify the current API against installed docs/source.
- Start with mocked AI harness until the build task explicitly wires live AI.

Likely future environment variable:

```env
OPENROUTER_API_KEY="..."
```

Potential future model config should be centralized, e.g. `AI_PROVIDER=openrouter` and `AI_MODEL=...`, but exact names should be decided when live AI wiring begins.
