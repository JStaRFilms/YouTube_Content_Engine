import { z } from 'zod';
import { aiRunLogSchema, artifactSchema, type Artifact, type AiRunLog } from './workflow';
import { documentReferenceSchema } from './document-registry';
import type { LoadedWorkflowDocument } from './live-phase-documents';

const supportedLivePhases = ['strategy', 'packaging'] as const;
export type SupportedLivePhase = (typeof supportedLivePhases)[number];

export const livePhaseRunRequestSchema = z.object({
  id: z.string().min(1),
  idea: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    summary: z.string().min(1),
    hypothesis: z.string().min(1),
  }),
  channel: z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    niche: z.string().min(1),
    audience: z.string().min(1),
    goals: z.array(z.string().min(1)),
    constraints: z.array(z.string().min(1)),
    tone: z.string().min(1),
    offer: z.string().min(1).optional(),
    competitors: z.array(z.string().min(1)),
    publishingCadence: z.string().min(1),
  }),
  phase: z.enum(supportedLivePhases),
  promptVersion: z.string().min(1),
  documentReferences: z.array(documentReferenceSchema).min(1),
  evidence: z.array(z.object({
    id: z.string().min(1),
    kind: z.string().min(1),
    title: z.string().min(1),
    summary: z.string().min(1),
  })),
  requestedAt: z.string().datetime(),
  artifactId: z.string().min(1),
  artifactVersion: z.number().int().positive(),
  toolRun: z.object({
    id: z.string().min(1),
    toolName: z.string().min(1),
    provenanceLabel: z.string().min(1),
  }),
});
export type LivePhaseRunRequest = z.infer<typeof livePhaseRunRequestSchema>;

export const livePhaseRunResponseSchema = z.object({
  artifact: artifactSchema,
  aiRun: aiRunLogSchema,
});
export type LivePhaseRunResponse = { artifact: Artifact; aiRun: AiRunLog };

export function buildSystemPrompt(phase: SupportedLivePhase) {
  if (phase === 'strategy') {
    return 'You are a grounded YouTube strategist. Use only the supplied docs, channel context, and evidence. Be direct. Surface evidence gaps explicitly. Output clean markdown.';
  }

  return 'You are a grounded YouTube packaging strategist. Use only the supplied docs, approved strategy context, and evidence. Output clean markdown with practical title and thumbnail guidance.';
}

function formatLoadedDocuments(loadedDocuments: LoadedWorkflowDocument[]) {
  return loadedDocuments.map((document) => [
    `### ${document.title}`,
    `- Source: ${document.uri}`,
    `- Status: ${document.truncated ? 'truncated' : 'full document loaded'}`,
    ...document.warnings.map((warning) => `- Warning: ${warning}`),
    '',
    document.content,
  ].join('\n')).join('\n\n---\n\n');
}

export function buildUserPrompt(request: LivePhaseRunRequest, loadedDocuments: LoadedWorkflowDocument[]) {
  const docs = request.documentReferences.map((doc) => `- ${doc.title} (${doc.uri})`).join('\n');
  const evidence = request.evidence.length > 0
    ? request.evidence.map((item) => `- [${item.kind}] ${item.title}: ${item.summary}`).join('\n')
    : '- No evidence provided.';
  const loadedDocsText = formatLoadedDocuments(loadedDocuments);

  if (request.phase === 'strategy') {
    return [
      'Create a Phase 1 strategy brief for this YouTube idea.',
      '',
      'Channel Context',
      `- Name: ${request.channel.name}`,
      `- Niche: ${request.channel.niche}`,
      `- Audience: ${request.channel.audience}`,
      `- Goals: ${request.channel.goals.join('; ') || 'None supplied'}`,
      `- Constraints: ${request.channel.constraints.join('; ') || 'None supplied'}`,
      `- Tone: ${request.channel.tone}`,
      `- Offer: ${request.channel.offer ?? 'None supplied'}`,
      `- Competitors: ${request.channel.competitors.join('; ') || 'None supplied'}`,
      `- Publishing cadence: ${request.channel.publishingCadence}`,
      '',
      'Idea Context',
      `- Title: ${request.idea.title}`,
      `- Summary: ${request.idea.summary}`,
      `- Hypothesis: ${request.idea.hypothesis}`,
      '',
      'Declared workflow documents',
      docs,
      '',
      'Loaded workflow document text',
      loadedDocsText,
      '',
      'Evidence',
      evidence,
      '',
      'Return markdown with these sections exactly:',
      '1. Strategic Angle',
      '2. Hook Angle',
      '3. Viewer Stakes',
      '4. Evidence Assessment',
      '5. Provenance',
      '',
      'In Evidence Assessment, say what evidence is strong, weak, or missing.',
      'In Provenance, include both docs and evidence bullets.',
    ].join('\n');
  }

  return [
    'Create a Phase 2 packaging brief for this YouTube idea.',
    '',
    'Channel Context',
    `- Name: ${request.channel.name}`,
    `- Niche: ${request.channel.niche}`,
    `- Audience: ${request.channel.audience}`,
    `- Tone: ${request.channel.tone}`,
    '',
    'Strategy Context',
    `- Idea title: ${request.idea.title}`,
    `- Summary: ${request.idea.summary}`,
    `- Hypothesis: ${request.idea.hypothesis}`,
    '',
    'Declared workflow documents',
    docs,
    '',
    'Loaded workflow document text',
    loadedDocsText,
    '',
    'Evidence',
    evidence,
    '',
    'Return markdown with these sections exactly:',
    '1. Winning Title',
    '2. Alternate Titles',
    '3. Thumbnail Brief',
    '4. Click Promise',
    '5. Provenance',
    '',
    'Keep title options specific, clickable, and aligned to the supplied evidence and channel context.',
    'In Provenance, include both docs and evidence bullets.',
  ].join('\n');
}
