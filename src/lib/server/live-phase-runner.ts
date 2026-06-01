import { buildAiRunLog } from '@/lib/domain/ai-harness';
import { createAiTextService, type AiTextService } from '@/lib/domain/ai-service';
import {
  buildSystemPrompt,
  buildUserPrompt,
  livePhaseRunRequestSchema,
  livePhaseRunResponseSchema,
  type LivePhaseRunRequest,
  type LivePhaseRunResponse,
  type SupportedLivePhase,
} from '@/lib/domain/live-phase-runner';
import { assertPhaseDocumentsDeclared, type DocumentReference } from '@/lib/domain/document-registry';
import { artifactSchema, evidenceSchema, type Artifact, type ToolRun } from '@/lib/domain/workflow';
import type { LoadedWorkflowDocument } from '@/lib/domain/live-phase-documents';
import { loadWorkflowDocumentsForLivePhase } from './workflow-document-loader';

function buildArtifactTitle(phase: SupportedLivePhase, version: number) {
  if (phase === 'strategy') return `Phase 1 Strategy Brief v${version}`;
  if (phase === 'packaging') return `Phase 2 Packaging Brief v${version}`;
  if (phase === 'scripting') return `Phase 3 Script Draft v${version}`;
  if (phase === 'shorts') return `Phase 3.5 Shorts Plan v${version}`;
  if (phase === 'production') return `Phase 4 Production Brief v${version}`;
  return `Phase 5 Repurposing Bundle v${version}`;
}

function buildArtifactKind(phase: SupportedLivePhase): Artifact['kind'] {
  if (phase === 'strategy') return 'strategy_brief';
  if (phase === 'packaging') return 'packaging_brief';
  if (phase === 'scripting') return 'script_draft';
  if (phase === 'shorts') return 'shorts_plan';
  if (phase === 'production') return 'production_brief';
  return 'repurposing_bundle';
}

export async function runLivePhase(
  request: LivePhaseRunRequest,
  service: AiTextService = createAiTextService(),
  loadDocuments: (phase: SupportedLivePhase) => Promise<LoadedWorkflowDocument[]> = loadWorkflowDocumentsForLivePhase,
): Promise<LivePhaseRunResponse> {
  const parsed = livePhaseRunRequestSchema.parse(request);
  const documentReferences = assertPhaseDocumentsDeclared(parsed.phase, parsed.documentReferences as DocumentReference[]);
  const loadedDocuments = await loadDocuments(parsed.phase);
  const generated = await service.generateText({
    system: buildSystemPrompt(parsed.phase),
    prompt: buildUserPrompt(parsed, loadedDocuments),
    maxOutputTokens: 1200,
    temperature: 0.4,
  });

  const artifact = artifactSchema.parse({
    id: parsed.artifactId,
    ideaId: parsed.idea.id,
    phase: parsed.phase,
    kind: buildArtifactKind(parsed.phase),
    version: parsed.artifactVersion,
    title: buildArtifactTitle(parsed.phase, parsed.artifactVersion),
    content: generated.text.trim(),
    citations: parsed.evidence.map((item) => evidenceSchema.shape.id.parse(item.id)),
    createdAt: parsed.requestedAt,
  });

  const aiRun = buildAiRunLog({
    request: {
      id: parsed.id,
      ideaId: parsed.idea.id,
      phase: parsed.phase,
      promptVersion: parsed.promptVersion,
      provider: generated.provider,
      model: generated.model,
      documentReferences,
      evidence: parsed.evidence,
      toolRuns: [parsed.toolRun],
      approvalStatus: 'pending',
      requestedAt: parsed.requestedAt,
    },
    artifact,
    evidence: parsed.evidence,
    toolRuns: [parsed.toolRun as Pick<ToolRun, 'id'>],
    finishedAt: parsed.requestedAt,
  });

  return livePhaseRunResponseSchema.parse({ artifact, aiRun });
}
