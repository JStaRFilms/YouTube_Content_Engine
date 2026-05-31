Add a provider-swappable Vercel AI SDK foundation using OpenRouter as first live provider, without replacing mocked UI phase runner yet. Fix Turbopack env tracing warning first if present.

## Completion Notes — 2026-05-31
- Confirmed the Turbopack env tracing warning is gone in `pnpm build`.
- Installed minimal packages: `ai` and `@openrouter/ai-sdk-provider`.
- Inspected installed AI SDK and OpenRouter provider docs/source under `node_modules` before implementation.
- Added centralized AI provider config and AI SDK text-generation service boundary.
- Added OpenRouter as the first live provider behind that boundary.
- Left the mocked UI phase runner unchanged.
- Added deterministic mock-backed unit coverage plus a keyless-safe OpenRouter smoke test that skips when `OPENROUTER_API_KEY` is absent.
- Documented env vars and manual live-AI enable/test steps in `docs/ai_sdk_openrouter.md`.
