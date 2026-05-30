import { getRequiredDocumentsForPhase, type DocumentReference } from './document-registry';
import type { AiRunRequest } from './ai-harness';

export function buildPhaseDocumentReferences(phase: AiRunRequest['phase']): DocumentReference[] {
  return getRequiredDocumentsForPhase(phase).map((document) => ({
    documentId: document.id,
    uri: document.path,
    title: document.title,
  }));
}

export function buildMockAiRunRequest(overrides: Partial<AiRunRequest> = {}): AiRunRequest {
  const phase = overrides.phase ?? 'strategy';
  return {
    id: overrides.id ?? 'ai-run-1',
    ideaId: overrides.ideaId ?? 'idea-1',
    phase,
    promptVersion: overrides.promptVersion ?? 'mock-v1',
    provider: overrides.provider ?? 'mock-provider',
    model: overrides.model ?? 'mock-model',
    documentReferences: overrides.documentReferences ?? buildPhaseDocumentReferences(phase),
    evidence: overrides.evidence ?? [
      { id: 'evidence-1', kind: 'youtube_demand', title: 'Demand proof', summary: 'Audience is actively searching for this topic.' },
      { id: 'evidence-2', kind: 'competitor_outlier', title: 'Outlier proof', summary: 'Competitor video strongly outperformed baseline.' },
      { id: 'evidence-3', kind: 'trend_validation', title: 'Trend proof', summary: 'Trend curve is stable and rising.' },
    ],
    toolRuns: overrides.toolRuns ?? [
      { id: 'tool-1', toolName: 'google-trends-mock', provenanceLabel: 'Mock Google Trends dataset' },
      { id: 'tool-2', toolName: 'youtube-vidiq-mock', provenanceLabel: 'Mock YouTube/VidIQ evidence' },
    ],
    approvalStatus: overrides.approvalStatus ?? 'pending',
    requestedAt: overrides.requestedAt ?? '2026-05-30T00:00:00.000Z',
  };
}
