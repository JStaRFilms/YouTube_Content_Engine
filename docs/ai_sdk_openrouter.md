# AI SDK OpenRouter Foundation

## Installed packages

```bash
pnpm add ai @openrouter/ai-sdk-provider
```

## Environment variables

Add these to `.env.local` when you want to enable live AI:

```env
AI_PROVIDER=openrouter
AI_MODEL=openai/gpt-4o-mini
OPENROUTER_API_KEY=your_openrouter_key_here
# Optional attribution headers:
OPENROUTER_APP_NAME="YouTube Content Engine"
OPENROUTER_APP_URL="https://local.youtube-content-engine"
```

## Manual enable-live-AI steps

1. Add the env vars above to `.env.local`.
2. Restart the Next.js dev server or any terminal running tests/builds.
3. Run `pnpm test` to execute the keyless-safe OpenRouter smoke test.
4. If `OPENROUTER_API_KEY` is present, the smoke test performs a tiny live generation.
5. Keep the current mocked UI flow as-is; this foundation is for later phase-runner wiring.

## Current boundary

- `src/lib/domain/ai-provider.ts` centralizes provider/model config.
- `src/lib/domain/ai-service.ts` wraps Vercel AI SDK text generation behind a provider-swappable service.
- The mocked UI phase runner remains unchanged.
