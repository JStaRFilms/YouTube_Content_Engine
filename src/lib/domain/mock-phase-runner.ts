import { aiRunRequestSchema, aiRunResponseSchema, buildAiRunLog, buildMockArtifact, type AiRunRequest, type AiRunResponse } from './ai-harness';
import { assertPhaseDocumentsDeclared } from './document-registry';
import { evidenceSchema, toolRunSchema } from './workflow';

export function runMockPhase(request: AiRunRequest): AiRunResponse {
  const parsedRequest = aiRunRequestSchema.parse(request);
  assertPhaseDocumentsDeclared(parsedRequest.phase, parsedRequest.documentReferences);

  const evidence = parsedRequest.evidence.map((item) =>
    evidenceSchema.parse({
      id: item.id,
      ideaId: parsedRequest.ideaId,
      phase: parsedRequest.phase,
      kind: item.kind,
      title: item.title,
      sourceLabel: 'Mock evidence input',
      summary: item.summary,
      capturedAt: parsedRequest.requestedAt,
      metadata: {},
    }),
  );

  const toolRuns = parsedRequest.toolRuns.map((item) =>
    toolRunSchema.parse({
      id: item.id,
      phase: parsedRequest.phase,
      toolName: item.toolName,
      runMode: 'manual',
      input: {},
      output: {},
      status: 'succeeded',
      startedAt: parsedRequest.requestedAt,
      finishedAt: parsedRequest.requestedAt,
      provenanceLabel: item.provenanceLabel,
    }),
  );

  const artifact = buildMockArtifact({
    ideaId: parsedRequest.ideaId,
    phase: parsedRequest.phase,
    evidence,
    createdAt: parsedRequest.requestedAt,
  });

  const runLog = buildAiRunLog({
    request: parsedRequest,
    artifact,
    evidence,
    toolRuns,
    finishedAt: parsedRequest.requestedAt,
  });

  return aiRunResponseSchema.parse({
    runLog,
    artifact,
    approvalStatus: parsedRequest.approvalStatus,
  });
}
