import { z } from 'zod';
import { artifactKinds, artifactSchema, aiRunLogSchema, type AiRunLog, type Artifact, type Evidence, type ToolRun, youtubePipelinePhases, type YouTubePipelinePhase } from './workflow';
import { assertPhaseDocumentsDeclared, documentReferenceSchema, type DocumentReference } from './document-registry';

export const approvalStatusValues = ['pending', 'approved', 'rejected'] as const;
export type ApprovalStatus = (typeof approvalStatusValues)[number];

export const aiRunRequestSchema = z.object({
  id: z.string().min(1),
  ideaId: z.string().min(1),
  phase: z.enum(youtubePipelinePhases),
  promptVersion: z.string().min(1),
  provider: z.string().min(1),
  model: z.string().min(1),
  documentReferences: z.array(documentReferenceSchema).min(1),
  evidence: z.array(z.object({
    id: z.string().min(1),
    kind: z.string().min(1),
    title: z.string().min(1),
    summary: z.string().min(1),
  })),
  toolRuns: z.array(z.object({
    id: z.string().min(1),
    toolName: z.string().min(1),
    provenanceLabel: z.string().min(1),
  })),
  approvalStatus: z.enum(approvalStatusValues).default('pending'),
  requestedAt: z.string().datetime(),
});
export type AiRunRequest = z.infer<typeof aiRunRequestSchema>;

export const aiRunResponseSchema = z.object({
  runLog: aiRunLogSchema,
  artifact: artifactSchema,
  approvalStatus: z.enum(approvalStatusValues),
});
export type AiRunResponse = z.infer<typeof aiRunResponseSchema>;

const phaseArtifactKindMap: Record<YouTubePipelinePhase, (typeof artifactKinds)[number]> = {
  strategy: 'strategy_brief',
  packaging: 'packaging_brief',
  scripting: 'script_draft',
  shorts: 'shorts_plan',
  production: 'production_brief',
  repurposing: 'repurposing_bundle',
};

export function buildAiRunLog(params: {
  request: AiRunRequest;
  artifact: Artifact;
  evidence: Pick<Evidence, 'id'>[];
  toolRuns: Pick<ToolRun, 'id'>[];
  approvalStatus?: ApprovalStatus;
  finishedAt: string;
}): AiRunLog {
  const { request, artifact, evidence, toolRuns, approvalStatus = request.approvalStatus, finishedAt } = params;
  assertPhaseDocumentsDeclared(request.phase, request.documentReferences as DocumentReference[]);

  return aiRunLogSchema.parse({
    id: request.id,
    ideaId: request.ideaId,
    phase: request.phase,
    provider: request.provider,
    model: request.model,
    promptVersion: request.promptVersion,
    docsRead: request.documentReferences.map((reference) => reference.uri),
    evidenceIds: evidence.map((item) => item.id),
    toolRunIds: toolRuns.map((item) => item.id),
    artifactIds: [artifact.id],
    approvalStatus,
    inputSummary: `Docs: ${request.documentReferences.length}; evidence: ${request.evidence.length}; tools: ${request.toolRuns.length}`,
    outputSummary: artifact.title,
    startedAt: request.requestedAt,
    finishedAt,
  });
}

export function buildMockArtifact(params: {
  ideaId: string;
  phase: YouTubePipelinePhase;
  evidence: readonly Pick<Evidence, 'id' | 'title' | 'summary'>[];
  createdAt: string;
}): Artifact {
  const { ideaId, phase, evidence, createdAt } = params;
  const title = `${phase[0].toUpperCase()}${phase.slice(1)} output`;

  return artifactSchema.parse({
    id: `artifact-${phase}-${ideaId}`,
    ideaId,
    phase,
    kind: phaseArtifactKindMap[phase],
    version: 1,
    title,
    content: `${title}\n\nEvidence used:\n${evidence.map((item) => `- ${item.title}: ${item.summary}`).join('\n') || '- none provided'}`,
    citations: evidence.map((item) => item.id),
    createdAt,
  });
}
