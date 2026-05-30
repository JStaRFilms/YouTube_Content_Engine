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
    path: 'docs/Project_Requirements.md',
    category: 'workflow',
    description: 'Core product requirements and grounding rules.',
  },
  'strategy-3-source-model': {
    id: 'strategy-3-source-model',
    title: 'Strategy 3-Source Validation',
    path: 'docs/issues/FR-005.md',
    category: 'workflow',
    description: 'Strategy grounding and document registry requirements.',
  },
  'packaging-framework': {
    id: 'packaging-framework',
    title: 'Packaging Framework',
    path: 'docs/Builder_Prompt.md#phase-2-packaging',
    category: 'workflow',
    description: 'Packaging phase guidance.',
  },
  'scripting-framework': {
    id: 'scripting-framework',
    title: 'Scripting Framework',
    path: 'docs/Builder_Prompt.md#phase-3-scripting',
    category: 'workflow',
    description: 'Scripting phase guidance.',
  },
  'shorts-framework': {
    id: 'shorts-framework',
    title: 'Shorts Framework',
    path: 'docs/Builder_Prompt.md#phase-35-shorts',
    category: 'workflow',
    description: 'Shorts planning guidance.',
  },
  'production-checklist-framework': {
    id: 'production-checklist-framework',
    title: 'Production Framework',
    path: 'docs/Builder_Prompt.md#phase-4-production',
    category: 'workflow',
    description: 'Production checklist guidance.',
  },
  'repurposing-framework': {
    id: 'repurposing-framework',
    title: 'Repurposing Framework',
    path: 'docs/Builder_Prompt.md#phase-5-repurposing',
    category: 'workflow',
    description: 'Repurposing guidance.',
  },
  'channel-context': {
    id: 'channel-context',
    title: 'Channel Context',
    path: 'docs/issues/FR-014.md',
    category: 'channel',
    description: 'Channel-specific context and approval traceability requirements.',
  },
  'research-intake-guide': {
    id: 'research-intake-guide',
    title: 'Research Intake Guide',
    path: 'docs/issues/FR-006.md',
    category: 'reference',
    description: 'Research intake and evidence provenance requirements.',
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
