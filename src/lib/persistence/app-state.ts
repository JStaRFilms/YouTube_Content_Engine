import { z } from 'zod';
import type { TakomiDb } from '@/lib/persistence/client';
import { type AiRunLog, aiRunLogSchema, type Artifact, artifactSchema, type Channel, channelSchema, type Evidence, evidenceSchema, type Idea, ideaSchema, phaseRunSchema, type PhaseRun, phaseContracts, phaseSequence } from '@/lib/domain/workflow';
import { addAiRunLog, addArtifact, getChannelById, listAiRunLogsByIdeaId, listArtifactsByIdeaId, listEvidenceByIdeaId, listIdeasByChannelId, listPhaseRunsByIdeaId, upsertChannel, upsertEvidence, upsertIdea, upsertPhaseRun } from './repositories';

export const DEFAULT_CHANNEL_ID = 'channel-1';

export const appStateSchema = z.object({
  channel: channelSchema,
  ideas: z.array(ideaSchema),
  evidences: z.array(evidenceSchema),
  artifacts: z.array(artifactSchema),
  phaseRuns: z.array(phaseRunSchema),
  aiRuns: z.array(aiRunLogSchema),
  selectedIdeaId: z.string().min(1).nullable(),
});

export type AppState = z.infer<typeof appStateSchema>;

export function buildSeedState(): AppState {
  const timestamp = '2026-05-30T12:00:00.000Z';
  const channel: Channel = {
    id: DEFAULT_CHANNEL_ID,
    name: 'JStaRFilms Dev',
    niche: 'Technical software breakdowns, AI coding workflows, and architecture critiques.',
    audience: 'Solo product builders and TypeScript developers who want high-density practical guidance.',
    goals: ['Grow channel authority', 'Convert viewers to newsletter and templates'],
    constraints: ['No filler', 'Proof-first explanations'],
    tone: 'Structured, blunt, high density, evidence-first.',
    offer: 'https://jstar.films/blueprint -> Free VibeCode CLI template setup',
    competitors: ['Theo - t3.gg', 'ByteByteGo'],
    publishingCadence: '1 Deep Dive / week',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  return {
    channel,
    ideas: [],
    evidences: [],
    artifacts: [],
    phaseRuns: [],
    aiRuns: [],
    selectedIdeaId: null,
  };
}

export function buildPhaseRunsForIdea(ideaId: string): PhaseRun[] {
  return phaseSequence.map((phase, index) => ({
    id: `phase-${phase}-${ideaId}`,
    ideaId,
    phase,
    status: index === 0 ? 'draft' : 'blocked',
    attempt: 0,
    requiredInputKeys: [...phaseContracts[phase].requiredInputs],
    optionalInputKeys: [...phaseContracts[phase].optionalInputs],
    outputKeys: [...phaseContracts[phase].outputs],
    evidenceIds: [],
    artifactIds: [],
    missingEvidenceWarnings: [],
  }));
}

function sortPhaseRuns(runs: PhaseRun[]): PhaseRun[] {
  return [...runs].sort((a, b) => phaseSequence.indexOf(a.phase) - phaseSequence.indexOf(b.phase));
}

function normalizePhaseRunsForIdeas(ideas: Idea[], runs: PhaseRun[]): PhaseRun[] {
  const byKey = new Map(runs.map((run) => [`${run.ideaId}:${run.phase}`, run]));
  return ideas.flatMap((idea) =>
    phaseSequence.map((phase, index) =>
      byKey.get(`${idea.id}:${phase}`) ?? {
        id: `phase-${phase}-${idea.id}`,
        ideaId: idea.id,
        phase,
        status: index === 0 ? 'draft' : 'blocked',
        attempt: 0,
        requiredInputKeys: [...phaseContracts[phase].requiredInputs],
        optionalInputKeys: [...phaseContracts[phase].optionalInputs],
        outputKeys: [...phaseContracts[phase].outputs],
        evidenceIds: [],
        artifactIds: [],
        missingEvidenceWarnings: [],
      },
    ),
  );
}

export async function loadPersistedAppState(db: TakomiDb, channelId = DEFAULT_CHANNEL_ID): Promise<AppState> {
  const seed = buildSeedState();
  const existingChannel = await getChannelById(db, channelId);
  const channel = existingChannel ?? (await upsertChannel(db, seed.channel));
  const ideas = await listIdeasByChannelId(db, channel.id);

  const evidences: Evidence[] = [];
  const artifacts: Artifact[] = [];
  const phaseRuns: PhaseRun[] = [];
  const aiRuns: AiRunLog[] = [];

  for (const idea of ideas) {
    evidences.push(...(await listEvidenceByIdeaId(db, idea.id)));
    artifacts.push(...(await listArtifactsByIdeaId(db, idea.id)));
    const persistedPhaseRuns = await listPhaseRunsByIdeaId(db, idea.id);
    phaseRuns.push(...(persistedPhaseRuns.length > 0 ? sortPhaseRuns(persistedPhaseRuns) : buildPhaseRunsForIdea(idea.id)));
    aiRuns.push(...(await listAiRunLogsByIdeaId(db, idea.id)));
  }

  return appStateSchema.parse({
    channel,
    ideas,
    evidences,
    artifacts,
    phaseRuns,
    aiRuns,
    selectedIdeaId: ideas[0]?.id ?? null,
  });
}

export async function saveAppState(db: TakomiDb, input: AppState): Promise<AppState> {
  const state = appStateSchema.parse({
    ...input,
    phaseRuns: normalizePhaseRunsForIdeas(input.ideas, input.phaseRuns),
  });

  await upsertChannel(db, state.channel);

  for (const idea of state.ideas) {
    await upsertIdea(db, idea);
  }

  for (const evidence of state.evidences) {
    await upsertEvidence(db, evidence);
  }

  for (const artifact of state.artifacts) {
    await addArtifact(db, artifact);
  }

  for (const phaseRun of state.phaseRuns) {
    await upsertPhaseRun(db, phaseRun);
  }

  for (const aiRun of state.aiRuns) {
    await addAiRunLog(db, aiRun);
  }

  return loadPersistedAppState(db, state.channel.id);
}
