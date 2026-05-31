import { z } from 'zod';
import { buildAiRunLog } from './ai-harness';
import { createAiTextService, type AiTextService } from './ai-service';
import { aiRunLogSchema, artifactSchema, evidenceSchema, type Artifact, type AiRunLog, type ToolRun } from './workflow';
import { assertPhaseDocumentsDeclared, documentReferenceSchema, type DocumentReference } from './document-registry';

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

function buildSystemPrompt(phase: SupportedLivePhase) {
  if (phase === 'strategy') {
    return 'You are a grounded YouTube strategist. Use only the supplied docs, channel context, and evidence. Be direct. Surface evidence gaps explicitly. Output clean markdown.';
  }

  return 'You are a grounded YouTube packaging strategist. Use only the supplied docs, approved strategy context, and evidence. Output clean markdown with practical title and thumbnail guidance.';
}

function buildUserPrompt(request: LivePhaseRunRequest) {
  const docs = request.documentReferences.map((doc) => `- ${doc.title} (${doc.uri})`).join('\n');
  const evidence = request.evidence.length > 0
    ? request.evidence.map((item) => `- [${item.kind}] ${item.title}: ${item.summary}`).join('\n')
    : '- No evidence provided.';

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

function buildArtifactTitle(phase: SupportedLivePhase, version: number) {
  return phase === 'strategy' ? `Phase 1 Strategy Brief v${version}` : `Phase 2 Packaging Brief v${version}`;
}

function buildArtifactKind(phase: SupportedLivePhase): Artifact['kind'] {
  return phase === 'strategy' ? 'strategy_brief' : 'packaging_brief';
}

export async function runLivePhase(request: LivePhaseRunRequest, service: AiTextService = createAiTextService()): Promise<LivePhaseRunResponse> {
  const parsed = livePhaseRunRequestSchema.parse(request);
  const documentReferences = assertPhaseDocumentsDeclared(parsed.phase, parsed.documentReferences as DocumentReference[]);
  const generated = await service.generateText({
    system: buildSystemPrompt(parsed.phase),
    prompt: buildUserPrompt(parsed),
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
