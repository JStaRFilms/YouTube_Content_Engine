import { z } from 'zod';
import { youtubePipelinePhases, type YouTubePipelinePhase } from './workflow';

export const workflowDocumentIds = [
  'workflow-overview',
  'strategy-3-source-model',
  'packaging-framework',
  'scripting-framework',
  'shorts-framework',
  'production-checklist-framework',
  'repurposing-framework',
  'channel-context',
  'research-intake-guide',
] as const;

export type WorkflowDocumentId = (typeof workflowDocumentIds)[number];

export const workflowDocumentSchema = z.object({
  id: z.enum(workflowDocumentIds),
  title: z.string().min(1),
  path: z.string().min(1),
  category: z.enum(['workflow', 'reference', 'channel']),
  description: z.string().min(1),
});
export type WorkflowDocument = z.infer<typeof workflowDocumentSchema>;

export const documentReferenceSchema = z.object({
  documentId: z.enum(workflowDocumentIds),
  uri: z.string().min(1),
  title: z.string().min(1),
});
export type DocumentReference = z.infer<typeof documentReferenceSchema>;

export const workflowDocuments: Record<WorkflowDocumentId, WorkflowDocument> = {
  'workflow-overview': {
    id: 'workflow-overview',
    title: 'Workflow Overview',
    path: 'docs/workflows/youtube-pipeline/youtube-pipeline.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill master orchestrator workflow.'
  },
  'strategy-3-source-model': {
    id: 'strategy-3-source-model',
    title: 'Strategy 3-Source Validation',
    path: 'docs/workflows/youtube-pipeline/youtube-phase1-strategy.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill Phase 1 strategy workflow.'
  },
  'packaging-framework': {
    id: 'packaging-framework',
    title: 'Packaging Framework',
    path: 'docs/workflows/youtube-pipeline/youtube-phase2-packaging.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill Phase 2 packaging workflow.'
  },
  'scripting-framework': {
    id: 'scripting-framework',
    title: 'Scripting Framework',
    path: 'docs/workflows/youtube-pipeline/youtube-phase3-scripting.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill Phase 3 scripting workflow.'
  },
  'shorts-framework': {
    id: 'shorts-framework',
    title: 'Shorts Framework',
    path: 'docs/workflows/youtube-pipeline/youtube-phase3.5-shorts.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill Phase 3.5 shorts workflow.'
  },
  'production-checklist-framework': {
    id: 'production-checklist-framework',
    title: 'Production Framework',
    path: 'docs/workflows/youtube-pipeline/youtube-phase4-production.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill Phase 4 production workflow.'
  },
  'repurposing-framework': {
    id: 'repurposing-framework',
    title: 'Repurposing Framework',
    path: 'docs/workflows/youtube-pipeline/youtube-phase5-repurposing.md',
    category: 'workflow',
    description: 'Copied youtube-pipeline skill Phase 5 repurposing workflow.'
  },
  'channel-context': {
    id: 'channel-context',
    title: 'Channel Context',
    path: 'docs/Project_Requirements.md',
    category: 'channel',
    description: 'App-specific channel context, traceability, and product requirements.'
  },
  'research-intake-guide': {
    id: 'research-intake-guide',
    title: 'Research Intake Guide',
    path: 'docs/workflows/youtube-pipeline/youtube-phase1-strategy.md',
    category: 'reference',
    description: 'Phase 1 research and 3-source evidence workflow from the copied youtube-pipeline skill.'
  },
};

export const phaseDocumentRegistry: Record<YouTubePipelinePhase, readonly WorkflowDocumentId[]> = {
  strategy: ['workflow-overview', 'strategy-3-source-model', 'research-intake-guide', 'channel-context'],
  packaging: ['workflow-overview', 'packaging-framework', 'channel-context'],
  scripting: ['workflow-overview', 'scripting-framework', 'channel-context'],
  shorts: ['workflow-overview', 'shorts-framework', 'channel-context'],
  production: ['workflow-overview', 'production-checklist-framework', 'channel-context'],
  repurposing: ['workflow-overview', 'repurposing-framework', 'channel-context'],
} as const;

export const phaseDocumentRequirementSchema = z.object({
  phase: z.enum(youtubePipelinePhases),
  requiredDocumentIds: z.array(z.enum(workflowDocumentIds)).min(1),
});
export type PhaseDocumentRequirement = z.infer<typeof phaseDocumentRequirementSchema>;

export function getRequiredDocumentsForPhase(phase: YouTubePipelinePhase): WorkflowDocument[] {
  return phaseDocumentRegistry[phase].map((documentId) => workflowDocuments[documentId]);
}

export function getMissingDocumentIds(
  phase: YouTubePipelinePhase,
  documentReferences: readonly Pick<DocumentReference, 'documentId'>[],
): WorkflowDocumentId[] {
  const provided = new Set(documentReferences.map((reference) => reference.documentId));
  return phaseDocumentRegistry[phase].filter((documentId) => !provided.has(documentId));
}

export function assertPhaseDocumentsDeclared(
  phase: YouTubePipelinePhase,
  documentReferences: readonly DocumentReference[],
): DocumentReference[] {
  const parsedReferences = z.array(documentReferenceSchema).parse(documentReferences);
  const missingDocumentIds = getMissingDocumentIds(phase, parsedReferences);

  if (missingDocumentIds.length > 0) {
    throw new Error(`Phase ${phase} cannot execute without required documents: ${missingDocumentIds.join(', ')}`);
  }

  return parsedReferences;
}
