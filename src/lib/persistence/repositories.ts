import { and, desc, eq } from 'drizzle-orm';
import type { AiRunLog, Artifact, Channel, Evidence, Idea, PhaseRun } from '@/lib/domain/workflow';
import {
  aiRunLogSchema,
  artifactSchema,
  channelSchema,
  evidenceSchema,
  ideaSchema,
  phaseRunSchema,
} from '@/lib/domain/workflow';
import type { TakomiDb } from './client';
import { aiRunLogs, artifacts, channels, evidences, ideas, phaseRuns } from './schema';

function toIsoString(value: Date | null | undefined): string | undefined {
  return value ? value.toISOString() : undefined;
}

function parseChannel(row: typeof channels.$inferSelect): Channel {
  return channelSchema.parse({
    ...row,
    goals: row.goals ?? [],
    constraints: row.constraints ?? [],
    competitors: row.competitors ?? [],
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

function parseIdea(row: typeof ideas.$inferSelect): Idea {
  return ideaSchema.parse({
    ...row,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

function parseEvidence(row: typeof evidences.$inferSelect): Evidence {
  return evidenceSchema.parse({
    ...row,
    sourceUrl: row.sourceUrl ?? undefined,
    metadata: row.metadata ?? {},
    capturedAt: row.capturedAt.toISOString(),
  });
}

function parseArtifact(row: typeof artifacts.$inferSelect): Artifact {
  return artifactSchema.parse({
    ...row,
    citations: row.citations ?? [],
    createdAt: row.createdAt.toISOString(),
  });
}

function parsePhaseRun(row: typeof phaseRuns.$inferSelect): PhaseRun {
  return phaseRunSchema.parse({
    ...row,
    requiredInputKeys: row.requiredInputKeys ?? [],
    optionalInputKeys: row.optionalInputKeys ?? [],
    outputKeys: row.outputKeys ?? [],
    evidenceIds: row.evidenceIds ?? [],
    artifactIds: row.artifactIds ?? [],
    missingEvidenceWarnings: row.missingEvidenceWarnings ?? [],
    skipReason: row.skipReason ?? undefined,
    startedAt: toIsoString(row.startedAt),
    completedAt: toIsoString(row.completedAt),
  });
}

function parseAiRunLog(row: typeof aiRunLogs.$inferSelect): AiRunLog {
  return aiRunLogSchema.parse({
    ...row,
    docsRead: row.docsRead ?? [],
    evidenceIds: row.evidenceIds ?? [],
    toolRunIds: row.toolRunIds ?? [],
    artifactIds: row.artifactIds ?? [],
    startedAt: row.startedAt.toISOString(),
    finishedAt: toIsoString(row.finishedAt),
  });
}

export async function upsertChannel(db: TakomiDb, channel: Channel): Promise<Channel> {
  const [row] = await db.insert(channels).values({
    ...channel,
    goals: channel.goals,
    constraints: channel.constraints,
    competitors: channel.competitors,
    createdAt: new Date(channel.createdAt),
    updatedAt: new Date(channel.updatedAt),
  }).onConflictDoUpdate({
    target: channels.id,
    set: {
      name: channel.name,
      niche: channel.niche,
      audience: channel.audience,
      goals: channel.goals,
      constraints: channel.constraints,
      tone: channel.tone,
      offer: channel.offer,
      competitors: channel.competitors,
      publishingCadence: channel.publishingCadence,
      updatedAt: new Date(channel.updatedAt),
    },
  }).returning();

  return parseChannel(row);
}

export async function getChannelById(db: TakomiDb, id: string): Promise<Channel | null> {
  const row = await db.query.channels.findFirst({ where: eq(channels.id, id) });
  return row ? parseChannel(row) : null;
}

export async function createIdea(db: TakomiDb, idea: Idea): Promise<Idea> {
  const [row] = await db.insert(ideas).values({
    ...idea,
    createdAt: new Date(idea.createdAt),
    updatedAt: new Date(idea.updatedAt),
  }).returning();
  return parseIdea(row);
}

export async function upsertIdea(db: TakomiDb, idea: Idea): Promise<Idea> {
  const [row] = await db.insert(ideas).values({
    ...idea,
    createdAt: new Date(idea.createdAt),
    updatedAt: new Date(idea.updatedAt),
  }).onConflictDoUpdate({
    target: ideas.id,
    set: {
      channelId: idea.channelId,
      title: idea.title,
      summary: idea.summary,
      hypothesis: idea.hypothesis,
      currentPhase: idea.currentPhase,
      jobStatus: idea.jobStatus,
      updatedAt: new Date(idea.updatedAt),
    },
  }).returning();
  return parseIdea(row);
}

export async function listIdeasByChannelId(db: TakomiDb, channelId: string): Promise<Idea[]> {
  const rows = await db.query.ideas.findMany({ where: eq(ideas.channelId, channelId), orderBy: [desc(ideas.createdAt)] });
  return rows.map(parseIdea);
}

export async function addEvidence(db: TakomiDb, evidence: Evidence): Promise<Evidence> {
  const [row] = await db.insert(evidences).values({
    ...evidence,
    metadata: evidence.metadata,
    capturedAt: new Date(evidence.capturedAt),
  }).returning();
  return parseEvidence(row);
}

export async function upsertEvidence(db: TakomiDb, evidence: Evidence): Promise<Evidence> {
  const [row] = await db.insert(evidences).values({
    ...evidence,
    metadata: evidence.metadata,
    capturedAt: new Date(evidence.capturedAt),
  }).onConflictDoUpdate({
    target: evidences.id,
    set: {
      ideaId: evidence.ideaId,
      phase: evidence.phase,
      kind: evidence.kind,
      title: evidence.title,
      sourceLabel: evidence.sourceLabel,
      sourceUrl: evidence.sourceUrl,
      summary: evidence.summary,
      capturedAt: new Date(evidence.capturedAt),
      metadata: evidence.metadata,
    },
  }).returning();
  return parseEvidence(row);
}

export async function listEvidenceByIdeaId(db: TakomiDb, ideaId: string): Promise<Evidence[]> {
  const rows = await db.query.evidences.findMany({ where: eq(evidences.ideaId, ideaId), orderBy: [desc(evidences.capturedAt)] });
  return rows.map(parseEvidence);
}

export async function addArtifact(db: TakomiDb, artifact: Artifact): Promise<Artifact> {
  const [row] = await db.insert(artifacts).values({
    ...artifact,
    citations: artifact.citations,
    createdAt: new Date(artifact.createdAt),
  }).onConflictDoUpdate({
    target: artifacts.id,
    set: {
      ideaId: artifact.ideaId,
      phase: artifact.phase,
      kind: artifact.kind,
      version: artifact.version,
      title: artifact.title,
      content: artifact.content,
      citations: artifact.citations,
      createdAt: new Date(artifact.createdAt),
    },
  }).returning();
  return parseArtifact(row);
}

export async function listArtifactsByIdeaId(db: TakomiDb, ideaId: string): Promise<Artifact[]> {
  const rows = await db.query.artifacts.findMany({ where: eq(artifacts.ideaId, ideaId), orderBy: [desc(artifacts.createdAt)] });
  return rows.map(parseArtifact);
}

export async function upsertPhaseRun(db: TakomiDb, phaseRun: PhaseRun): Promise<PhaseRun> {
  const [row] = await db.insert(phaseRuns).values({
    ...phaseRun,
    skipReason: phaseRun.skipReason ?? null,
    startedAt: phaseRun.startedAt ? new Date(phaseRun.startedAt) : null,
    completedAt: phaseRun.completedAt ? new Date(phaseRun.completedAt) : null,
  }).onConflictDoUpdate({
    target: phaseRuns.id,
    set: {
      status: phaseRun.status,
      attempt: phaseRun.attempt,
      requiredInputKeys: phaseRun.requiredInputKeys,
      optionalInputKeys: phaseRun.optionalInputKeys,
      outputKeys: phaseRun.outputKeys,
      evidenceIds: phaseRun.evidenceIds,
      artifactIds: phaseRun.artifactIds,
      missingEvidenceWarnings: phaseRun.missingEvidenceWarnings,
      skipReason: phaseRun.skipReason ?? null,
      startedAt: phaseRun.startedAt ? new Date(phaseRun.startedAt) : null,
      completedAt: phaseRun.completedAt ? new Date(phaseRun.completedAt) : null,
    },
  }).returning();
  return parsePhaseRun(row);
}

export async function getPhaseRunByIdeaAndPhase(db: TakomiDb, ideaId: string, phase: PhaseRun['phase']): Promise<PhaseRun | null> {
  const row = await db.query.phaseRuns.findFirst({ where: and(eq(phaseRuns.ideaId, ideaId), eq(phaseRuns.phase, phase)) });
  return row ? parsePhaseRun(row) : null;
}

export async function listPhaseRunsByIdeaId(db: TakomiDb, ideaId: string): Promise<PhaseRun[]> {
  const rows = await db.query.phaseRuns.findMany({ where: eq(phaseRuns.ideaId, ideaId) });
  return rows.map(parsePhaseRun);
}

export async function addAiRunLog(db: TakomiDb, aiRunLog: AiRunLog): Promise<AiRunLog> {
  const [row] = await db.insert(aiRunLogs).values({
    ...aiRunLog,
    docsRead: aiRunLog.docsRead,
    evidenceIds: aiRunLog.evidenceIds,
    toolRunIds: aiRunLog.toolRunIds,
    artifactIds: aiRunLog.artifactIds,
    startedAt: new Date(aiRunLog.startedAt),
    finishedAt: aiRunLog.finishedAt ? new Date(aiRunLog.finishedAt) : null,
  }).onConflictDoUpdate({
    target: aiRunLogs.id,
    set: {
      ideaId: aiRunLog.ideaId,
      phase: aiRunLog.phase,
      provider: aiRunLog.provider,
      model: aiRunLog.model,
      promptVersion: aiRunLog.promptVersion,
      docsRead: aiRunLog.docsRead,
      evidenceIds: aiRunLog.evidenceIds,
      toolRunIds: aiRunLog.toolRunIds,
      artifactIds: aiRunLog.artifactIds,
      approvalStatus: aiRunLog.approvalStatus,
      inputSummary: aiRunLog.inputSummary,
      outputSummary: aiRunLog.outputSummary,
      startedAt: new Date(aiRunLog.startedAt),
      finishedAt: aiRunLog.finishedAt ? new Date(aiRunLog.finishedAt) : null,
    },
  }).returning();
  return parseAiRunLog(row);
}

export async function listAiRunLogsByIdeaId(db: TakomiDb, ideaId: string): Promise<AiRunLog[]> {
  const rows = await db.query.aiRunLogs.findMany({ where: eq(aiRunLogs.ideaId, ideaId), orderBy: [desc(aiRunLogs.startedAt)] });
  return rows.map(parseAiRunLog);
}
