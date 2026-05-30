# Coding Guidelines: YouTube Content Engine App

## Architecture Rules
- Build web-first with Next.js + TypeScript; keep business logic framework-independent where possible.
- Separate concerns into: UI, workflow engine, AI orchestration, tool adapters, persistence, and background jobs.
- Treat workflow documents as data, not hidden prompt text. Agents must receive explicit document references per phase.
- Persist every important workflow decision, skip, artifact, evidence item, and AI run log.
- Design for future desktop wrapping by isolating local filesystem/script execution behind adapters.

## TypeScript Standards
- Use strict TypeScript.
- Prefer explicit domain types for Channel, Idea, PhaseRun, Evidence, Artifact, ToolRun, and AiRun.
- Avoid `any`; use validated schemas for external/tool/AI output.
- Use Zod or equivalent for runtime validation at boundaries.

## Data and Workflow Standards
- Every phase has: status, required inputs, optional inputs, source documents, tool requirements, outputs, acceptance criteria, and skip policy.
- Every AI response must be associated with: phase, prompt version, docs read, evidence used, generated artifacts, and user approval status.
- Never overwrite generated artifacts silently; version them.
- Skips must capture reason and missing evidence.

## AI Grounding Rules
- Before an agent performs a phase, load the phase's declared workflow docs and relevant source docs.
- The AI must cite its inputs at the artifact level: docs, search results, uploaded files, and tool outputs.
- If evidence is missing, the AI should ask for it, offer a manual-input path, or mark confidence low.
- Use a provider abstraction so models can change without changing workflow code.

## Tool Adapter Rules
- Tools are adapters with a common interface: name, input schema, output schema, run mode, auth requirements, and provenance metadata.
- Support both connected APIs and manual/user-supplied results.
- Store raw tool output separately from normalized evidence.
- Google Trends and YouTube research are first-class adapters in v1.

## UI/UX Rules
- The UI should show where the user is in the pipeline at all times.
- Provide clear phase gates: required inputs, run AI, review output, approve, revise, skip.
- Make evidence gaps visible before generation.
- Keep advanced controls available but not required for normal creators.

## Verification Expectations
- Unit test workflow state transitions and skip rules.
- Unit test document registry resolution.
- Integration test one full idea from Phase 1 through Phase 5 with mocked AI/tool outputs.
- Integration test background ingestion status updates.
- Validate AI/tool outputs with schemas before persistence.
- Add regression fixtures for each pipeline phase.

## Security and Privacy
- Treat channel analytics as private user data.
- Store API tokens encrypted or in provider-managed auth.
- Never expose raw credentials to AI prompts.
- Log AI/tool provenance without leaking secrets.
