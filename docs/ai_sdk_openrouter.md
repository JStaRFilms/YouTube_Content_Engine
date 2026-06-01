# AI SDK OpenRouter Foundation

## Installed packages

```bash
pnpm add ai @openrouter/ai-sdk-provider
```

## Environment variables

Add these to `.env.local` when you want to enable live AI:

```env
AI_PROVIDER=openrouter
AI_MODEL=openrouter/owl-alpha
OPENROUTER_API_KEY=your_openrouter_key_here
# Optional attribution headers:
OPENROUTER_APP_NAME="YouTube Content Engine"
OPENROUTER_APP_URL="https://local.youtube-content-engine"
```

## Manual enable-live-AI steps

1. Add the env vars above to `.env.local`.
2. Restart the Next.js dev server or any terminal running tests/builds.
3. Run `pnpm ai:smoke` to load `.env.local` and perform a tiny live generation.
4. `pnpm test` is intentionally keyless-safe and reads only the process environment, not `.env.local`; if you want the live test path through `pnpm test`, set `OPENROUTER_API_KEY` in the shell first.
5. Keep the current mocked UI flow as-is; this foundation is for later phase-runner wiring.

## Commands

```bash
pnpm ai:smoke
```

Expected live response includes:

```text
OPENROUTER_SMOKE_OK
```

## Model configuration

The default model is centralized in:

```text
src/lib/domain/models.ts
```

To change the default app model, update `DEFAULT_OPENROUTER_MODEL` there. To override locally without code changes, set `AI_MODEL` in `.env.local`.

## Current boundary

- `src/lib/domain/ai-provider.ts` centralizes provider/model config.
- `src/lib/domain/ai-service.ts` wraps Vercel AI SDK text generation behind a provider-swappable service.
- The mocked UI phase runner remains unchanged.
