import { z } from 'zod';

export const youtubePipelinePhases = ['strategy', 'packaging', 'scripting', 'shorts', 'production', 'repurposing'] as const;
export type YouTubePipelinePhase = (typeof youtubePipelinePhases)[number];

export const phaseStatusValues = ['draft', 'ready', 'running', 'gaps_warn', 'completed', 'approved', 'skipped', 'blocked'] as const;
export type PhaseStatus = (typeof phaseStatusValues)[number];

export const jobStatusValues = ['queued', 'running', 'succeeded', 'failed', 'cancelled'] as const;
export type JobStatus = (typeof jobStatusValues)[number];

export const evidenceKinds = ['youtube_demand', 'competitor_outlier', 'trend_validation', 'search_result', 'channel_analytics', 'manual_note', 'upload', 'tool_output'] as const;
export type EvidenceKind = (typeof evidenceKinds)[number];

export const artifactKinds = ['strategy_brief', 'packaging_brief', 'script_draft', 'shorts_plan', 'production_brief', 'repurposing_bundle', 'export_bundle'] as const;
export type ArtifactKind = (typeof artifactKinds)[number];

export const skipReasonCodes = ['user_override', 'missing_time', 'insufficient_data', 'tool_unavailable', 'already_completed_externally', 'not_applicable'] as const;
export type SkipReasonCode = (typeof skipReasonCodes)[number];

const idSchema = z.string().min(1);
const isoDateSchema = z.string().datetime();
const stringListSchema = z.array(z.string().min(1));

export const skipReasonSchema = z.object({
  code: z.enum(skipReasonCodes),
  detail: z.string().min(1),
  missingEvidenceKinds: z.array(z.enum(evidenceKinds)).default([]),
  warning: z.string().min(1),
  createdAt: isoDateSchema,
});
export type SkipReason = z.infer<typeof skipReasonSchema>;

export const channelSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  niche: z.string().min(1),
  audience: z.string().min(1),
  goals: stringListSchema,
  constraints: stringListSchema,
  tone: z.string().min(1),
  offer: z.string().min(1).optional(),
  competitors: stringListSchema,
  publishingCadence: z.string().min(1),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type Channel = z.infer<typeof channelSchema>;

export const ideaSchema = z.object({
  id: idSchema,
  channelId: idSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  hypothesis: z.string().min(1),
  currentPhase: z.enum(youtubePipelinePhases),
  jobStatus: z.enum(jobStatusValues),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type Idea = z.infer<typeof ideaSchema>;

export const evidenceSchema = z.object({
  id: idSchema,
  ideaId: idSchema,
  phase: z.enum(youtubePipelinePhases).optional(),
  kind: z.enum(evidenceKinds),
  title: z.string().min(1),
  sourceLabel: z.string().min(1),
  sourceUrl: z.url().optional(),
  summary: z.string().min(1),
  capturedAt: isoDateSchema,
  metadata: z.record(z.string(), z.unknown()).default({}),
});
export type Evidence = z.infer<typeof evidenceSchema>;

export const artifactSchema = z.object({
  id: idSchema,
  ideaId: idSchema,
  phase: z.enum(youtubePipelinePhases),
  kind: z.enum(artifactKinds),
  version: z.number().int().positive(),
  title: z.string().min(1),
  content: z.string().min(1),
  citations: z.array(idSchema).default([]),
  createdAt: isoDateSchema,
});
export type Artifact = z.infer<typeof artifactSchema>;

export const toolRunSchema = z.object({
  id: idSchema,
  phase: z.enum(youtubePipelinePhases),
  toolName: z.string().min(1),
  runMode: z.enum(['manual', 'connected', 'scripted']),
  input: z.unknown(),
  output: z.unknown().optional(),
  status: z.enum(jobStatusValues),
  startedAt: isoDateSchema,
  finishedAt: isoDateSchema.optional(),
  provenanceLabel: z.string().min(1),
});
export type ToolRun = z.infer<typeof toolRunSchema>;

export const aiRunLogSchema = z.object({
  id: idSchema,
  ideaId: idSchema,
  phase: z.enum(youtubePipelinePhases),
  provider: z.string().min(1),
  model: z.string().min(1),
  promptVersion: z.string().min(1),
  docsRead: stringListSchema,
  evidenceIds: z.array(idSchema),
  toolRunIds: z.array(idSchema),
  artifactIds: z.array(idSchema),
  approvalStatus: z.enum(['pending', 'approved', 'rejected']),
  inputSummary: z.string().min(1),
  outputSummary: z.string().min(1),
  startedAt: isoDateSchema,
  finishedAt: isoDateSchema.optional(),
});
export type AiRunLog = z.infer<typeof aiRunLogSchema>;

export const phaseRunSchema = z.object({
  id: idSchema,
  ideaId: idSchema,
  phase: z.enum(youtubePipelinePhases),
  status: z.enum(phaseStatusValues),
  attempt: z.number().int().nonnegative(),
  requiredInputKeys: stringListSchema,
  optionalInputKeys: stringListSchema,
  outputKeys: stringListSchema,
  evidenceIds: z.array(idSchema),
  artifactIds: z.array(idSchema),
  missingEvidenceWarnings: stringListSchema.default([]),
  skipReason: skipReasonSchema.optional(),
  startedAt: isoDateSchema.optional(),
  completedAt: isoDateSchema.optional(),
});
export type PhaseRun = z.infer<typeof phaseRunSchema>;

export type PhaseContract = {
  phase: YouTubePipelinePhase;
  requiredInputs: readonly string[];
  optionalInputs: readonly string[];
  outputs: readonly string[];
  requiredEvidenceKinds: readonly EvidenceKind[];
};

export const phaseContracts: Record<YouTubePipelinePhase, PhaseContract> = {
  strategy: {
    phase: 'strategy',
    requiredInputs: ['channelProfile', 'ideaHypothesis'],
    optionalInputs: ['channelAnalyticsSnapshot', 'manualResearchNotes'],
    outputs: ['strategyBrief', 'hookAngle', 'stakes', 'evidenceAssessment'],
    requiredEvidenceKinds: ['youtube_demand', 'competitor_outlier', 'trend_validation'],
  },
  packaging: {
    phase: 'packaging',
    requiredInputs: ['approvedStrategyBrief'],
    optionalInputs: ['competitorPackagingExamples', 'audienceToneNotes'],
    outputs: ['titleOptions', 'winningTitle', 'thumbnailBrief', 'clickPromise'],
    requiredEvidenceKinds: ['competitor_outlier'],
  },
  scripting: {
    phase: 'scripting',
    requiredInputs: ['approvedStrategyBrief', 'approvedPackagingBrief'],
    optionalInputs: ['referenceScripts', 'manualOutline'],
    outputs: ['scriptDraft', 'hookDraft', 'loopPlan', 'ctaDraft'],
    requiredEvidenceKinds: [],
  },
  shorts: {
    phase: 'shorts',
    requiredInputs: ['approvedScriptDraft'],
    optionalInputs: ['clipTimestamps', 'shortsConstraints'],
    outputs: ['topicShorts', 'extractShorts', 'shortsRetentionChecklist'],
    requiredEvidenceKinds: [],
  },
  production: {
    phase: 'production',
    requiredInputs: ['approvedScriptDraft', 'approvedPackagingBrief'],
    optionalInputs: ['gearNotes', 'editorConstraints'],
    outputs: ['productionChecklist', 'brollChecklist', 'assetPlan'],
    requiredEvidenceKinds: [],
  },
  repurposing: {
    phase: 'repurposing',
    requiredInputs: ['approvedScriptDraft'],
    optionalInputs: ['finalVideoUrl', 'brandDistributionRules'],
    outputs: ['platformPosts', 'descriptionDraft', 'exportBundleManifest'],
    requiredEvidenceKinds: [],
  },
} as const;

export const phaseSequence = youtubePipelinePhases;

export const allowedStatusTransitions: Record<PhaseStatus, readonly PhaseStatus[]> = {
  draft: ['ready', 'blocked', 'skipped'],
  ready: ['running', 'blocked', 'skipped'],
  running: ['gaps_warn', 'completed', 'blocked', 'skipped'],
  gaps_warn: ['running', 'completed', 'skipped', 'blocked'],
  completed: ['approved', 'running'],
  approved: ['running'],
  skipped: ['running'],
  blocked: ['ready', 'running', 'skipped'],
} as const;

export function getNextPhase(phase: YouTubePipelinePhase): YouTubePipelinePhase | null {
  const index = phaseSequence.indexOf(phase);
  return index >= 0 && index < phaseSequence.length - 1 ? phaseSequence[index + 1] : null;
}

export function canTransitionPhaseStatus(from: PhaseStatus, to: PhaseStatus): boolean {
  return allowedStatusTransitions[from].includes(to);
}

export function getMissingEvidenceKinds(phase: YouTubePipelinePhase, evidence: Pick<Evidence, 'kind'>[]): EvidenceKind[] {
  const available = new Set(evidence.map((item) => item.kind));
  return phaseContracts[phase].requiredEvidenceKinds.filter((kind) => !available.has(kind));
}

export function buildMissingEvidenceWarnings(phase: YouTubePipelinePhase, evidence: Pick<Evidence, 'kind' | 'title'>[]): string[] {
  return getMissingEvidenceKinds(phase, evidence).map((kind) => `Missing required evidence for ${phase}: ${kind}`);
}

export function evaluatePhaseReadiness(
  phase: YouTubePipelinePhase,
  providedInputs: Iterable<string>,
  evidence: Pick<Evidence, 'kind' | 'title'>[],
): { isReady: boolean; missingInputs: string[]; missingEvidenceKinds: EvidenceKind[]; warnings: string[] } {
  const provided = new Set(providedInputs);
  const contract = phaseContracts[phase];
  const missingInputs = contract.requiredInputs.filter((key) => !provided.has(key));
  const missingEvidenceKinds = getMissingEvidenceKinds(phase, evidence);
  const warnings = buildMissingEvidenceWarnings(phase, evidence);

  return {
    isReady: missingInputs.length === 0 && missingEvidenceKinds.length === 0,
    missingInputs: [...missingInputs],
    missingEvidenceKinds,
    warnings,
  };
}

export function transitionPhaseRunStatus(phaseRun: PhaseRun, nextStatus: PhaseStatus): PhaseRun {
  if (!canTransitionPhaseStatus(phaseRun.status, nextStatus)) {
    throw new Error(`Invalid phase status transition: ${phaseRun.status} -> ${nextStatus}`);
  }

  return { ...phaseRun, status: nextStatus };
}

export function markPhaseApproved(phaseRun: PhaseRun, completedAt: string): PhaseRun {
  if (phaseRun.status === 'approved') return { ...phaseRun, completedAt };
  const completed = phaseRun.status === 'completed' ? phaseRun : transitionPhaseRunStatus(phaseRun, 'completed');
  return { ...transitionPhaseRunStatus(completed, 'approved'), completedAt };
}

export function skipPhaseRun(
  phaseRun: PhaseRun,
  reason: Omit<SkipReason, 'warning'>,
  evidence: Pick<Evidence, 'kind' | 'title'>[],
): PhaseRun {
  const warnings = buildMissingEvidenceWarnings(phaseRun.phase, evidence);
  const warning = warnings.length > 0 ? warnings.join('; ') : `Phase ${phaseRun.phase} skipped by user.`;

  return {
    ...transitionPhaseRunStatus(phaseRun, 'skipped'),
    skipReason: {
      ...reason,
      warning,
    },
    missingEvidenceWarnings: warnings,
  };
}

export const workflowSchemas = {
  channelSchema,
  ideaSchema,
  evidenceSchema,
  artifactSchema,
  phaseRunSchema,
  aiRunLogSchema,
  toolRunSchema,
  skipReasonSchema,
};
