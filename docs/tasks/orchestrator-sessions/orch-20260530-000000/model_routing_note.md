# Model Routing Note

User preference captured 2026-05-30:

- When calling Takomi subagents, use provider-qualified model IDs under `oauth-router/***`.
- Prefer project policy-equivalent models via OAuth Router, for example:
  - `oauth-router/gpt-5.4` for default serious coder/designer execution.
  - `oauth-router/gpt-5.5` for senior architecture/review/uncertain work.
  - `oauth-router/gpt-5.4-mini` only for small explicit tasks.

Do not use `openai-codex/***` for future subagent calls unless the user explicitly asks or OAuth Router is unavailable.
