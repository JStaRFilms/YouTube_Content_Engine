import { z } from 'zod';
import { aiRunLogSchema, artifactSchema, type Artifact, type AiRunLog } from './workflow';
import { documentReferenceSchema } from './document-registry';
import type { LoadedWorkflowDocument } from './live-phase-documents';

const supportedLivePhases = ['strategy', 'packaging', 'scripting', 'shorts', 'production', 'repurposing'] as const;
export type SupportedLivePhase = (typeof supportedLivePhases)[number];

const priorArtifactContextSchema = z.object({
  phase: z.enum(['strategy', 'packaging', 'scripting', 'shorts', 'production'] as const),
  title: z.string().min(1),
  content: z.string().min(1),
});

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
  priorArtifacts: z.array(priorArtifactContextSchema).optional().default([]),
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

  if (phase === 'packaging') {
    return 'You are a grounded YouTube packaging strategist. Use only the supplied docs, approved strategy context, and evidence. Output clean markdown with practical title and thumbnail guidance.';
  }

  if (phase === 'scripting') {
    return 'You are a grounded YouTube scriptwriter. Use only the supplied workflow docs, channel context, approved strategy and packaging artifacts, and evidence. Output clean markdown for a retention-first YouTube script.';
  }

  if (phase === 'shorts') {
    return 'You are a grounded YouTube Shorts strategist. Use only the supplied workflow docs, channel context, approved strategy, packaging, and scripting artifacts, plus evidence. Output clean markdown for a six-shorts bridge plan that protects main-video retention.';
  }

  if (phase === 'production') {
    return 'You are a grounded YouTube producer and post-production lead. Use only the supplied workflow docs, channel context, approved strategy, packaging, scripting, and shorts artifacts, plus evidence. Output clean markdown for a production-ready filming, editing, QC, and metadata brief.';
  }

  return 'You are a grounded content distribution strategist. Use only the supplied workflow docs, channel context, and approved strategy, packaging, scripting, shorts, and production artifacts, plus evidence. Output clean markdown for a repurposing and final export brief.';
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
  const priorArtifacts = request.priorArtifacts.length > 0
    ? request.priorArtifacts.map((artifact) => [`### ${artifact.title}`, `- Phase: ${artifact.phase}`, '', artifact.content].join('\n')).join('\n\n---\n\n')
    : 'No approved prior artifacts supplied.';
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

  if (request.phase === 'packaging') {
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

  if (request.phase === 'scripting') {
    return [
      'Create a Phase 3 scripting brief for this YouTube idea.',
      '',
      'Channel Context',
      `- Name: ${request.channel.name}`,
      `- Niche: ${request.channel.niche}`,
      `- Audience: ${request.channel.audience}`,
      `- Goals: ${request.channel.goals.join('; ') || 'None supplied'}`,
      `- Constraints: ${request.channel.constraints.join('; ') || 'None supplied'}`,
      `- Tone: ${request.channel.tone}`,
      '',
      'Idea Context',
      `- Title: ${request.idea.title}`,
      `- Summary: ${request.idea.summary}`,
      `- Hypothesis: ${request.idea.hypothesis}`,
      '',
      'Approved prior phase artifacts',
      priorArtifacts,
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
      '1. Hook Options',
      '2. Hook Draft (0:00-0:45)',
      '3. Breaking Beliefs',
      '4. Main Script',
      '5. Outro & CTA',
      '6. Provenance',
      '',
      'Follow the supplied Phase 3 scripting workflow closely.',
      'Use the prior Strategy and Packaging artifacts when available.',
      'In Main Script, include clear section labels, loop transitions, and visual cue notes.',
      'In Provenance, include both docs, evidence, and prior artifact bullets.',
    ].join('\n');
  }

  if (request.phase === 'shorts') {
    return [
      'Create a Phase 3.5 Shorts bridge plan for this YouTube idea.',
    '',
    'Channel Context',
    `- Name: ${request.channel.name}`,
    `- Niche: ${request.channel.niche}`,
    `- Audience: ${request.channel.audience}`,
    `- Goals: ${request.channel.goals.join('; ') || 'None supplied'}`,
    `- Constraints: ${request.channel.constraints.join('; ') || 'None supplied'}`,
    `- Tone: ${request.channel.tone}`,
    '',
    'Idea Context',
    `- Title: ${request.idea.title}`,
    `- Summary: ${request.idea.summary}`,
    `- Hypothesis: ${request.idea.hypothesis}`,
    '',
    'Approved prior phase artifacts',
    priorArtifacts,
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
    '1. Topic Shorts',
    '2. Extract Shorts',
    '3. Posting Schedule',
    '4. Recording Checklist',
    '5. Retention Protection Notes',
    '6. Provenance',
    '',
    'Follow the supplied Phase 3.5 Shorts workflow closely.',
    'Generate exactly 3 Topic Shorts and 3 Extract Shorts.',
    'Use the prior Strategy, Packaging, and Script artifacts explicitly when available.',
    'For Extract Shorts, include timestamp suggestions, hook options, CTA options, and the meat segment summary.',
    'Protect retention by scheduling Topic Shorts in week 1 and Extract Shorts in week 2 after the main video has its first watch-through wave.',
      'In Provenance, include docs, evidence, and prior artifact bullets.',
    ].join('\n');
  }

  if (request.phase === 'production') {
    return [
      'Create a Phase 4 production and post-production brief for this YouTube idea.',
    '',
    'Channel Context',
    `- Name: ${request.channel.name}`,
    `- Niche: ${request.channel.niche}`,
    `- Audience: ${request.channel.audience}`,
    `- Goals: ${request.channel.goals.join('; ') || 'None supplied'}`,
    `- Constraints: ${request.channel.constraints.join('; ') || 'None supplied'}`,
    `- Tone: ${request.channel.tone}`,
    '',
    'Idea Context',
    `- Title: ${request.idea.title}`,
    `- Summary: ${request.idea.summary}`,
    `- Hypothesis: ${request.idea.hypothesis}`,
    '',
    'Approved prior phase artifacts',
    priorArtifacts,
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
    '1. Pre-Filming Checklist',
    '2. Filming Protocol',
    '3. Edit Plan',
    '4. Visual & Audio Polish',
    '5. Final QC',
    '6. SEO & Metadata',
    '7. Ready To Upload',
    '8. Provenance',
    '',
    'Follow the supplied Phase 4 production workflow closely.',
    'Use prior Strategy, Packaging, Script, and Shorts artifacts explicitly when available.',
    'In Edit Plan, include timestamped A-roll, punch-in, B-roll, graphics, and pattern interrupt guidance.',
    'In SEO & Metadata, include a final description template and 10-15 tags.',
    'In Ready To Upload, restate the final title, thumbnail direction, metadata readiness, and export status.',
      'In Provenance, include docs, evidence, and prior artifact bullets.',
    ].join('\n');
  }

  return [
    'Create a Phase 5 repurposing and distribution brief for this YouTube idea.',
    '',
    'Channel Context',
    `- Name: ${request.channel.name}`,
    `- Niche: ${request.channel.niche}`,
    `- Audience: ${request.channel.audience}`,
    `- Goals: ${request.channel.goals.join('; ') || 'None supplied'}`,
    `- Constraints: ${request.channel.constraints.join('; ') || 'None supplied'}`,
    `- Tone: ${request.channel.tone}`,
    `- Publishing cadence: ${request.channel.publishingCadence}`,
    '',
    'Idea Context',
    `- Title: ${request.idea.title}`,
    `- Summary: ${request.idea.summary}`,
    `- Hypothesis: ${request.idea.hypothesis}`,
    '',
    'Approved prior phase artifacts',
    priorArtifacts,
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
    '1. Asset Readiness Check',
    '2. Two-Week Distribution Calendar',
    '3. Platform Adaptation Notes',
    '4. LinkedIn Text Posts',
    '5. Export Bundle Manifest',
    '6. Pipeline Completion',
    '7. Provenance',
    '',
    'Follow the supplied Phase 5 repurposing workflow closely.',
    'Use prior Strategy, Packaging, Script, Shorts, and Production artifacts explicitly when available.',
    'In Asset Readiness Check, restate whether the main video, 3 topic shorts, 3 extract shorts, and LinkedIn text posts are ready or still missing.',
    'In Two-Week Distribution Calendar, provide the Monday/Wednesday/Friday schedule across YouTube, TikTok, Instagram, and LinkedIn.',
    'In Platform Adaptation Notes, include YouTube, TikTok, Instagram Reels, and LinkedIn guidance.',
    'In LinkedIn Text Posts, draft Post 1 (Hook/Pain), Post 2 (Insight), and Post 3 (Result/CTA).',
    'In Export Bundle Manifest, list the final handoff assets the creator should export/use.',
    'In Pipeline Completion, state whether the pipeline is ready to mark complete and call out any blockers.',
    'In Provenance, include docs, evidence, and prior artifact bullets.',
  ].join('\n');
}
