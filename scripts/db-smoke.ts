import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { createDb } from '@/lib/persistence/client';
import {
  addAiRunLog,
  addArtifact,
  addEvidence,
  createIdea,
  getChannelById,
  getPhaseRunByIdeaAndPhase,
  listAiRunLogsByIdeaId,
  listArtifactsByIdeaId,
  listEvidenceByIdeaId,
  listIdeasByChannelId,
  listPhaseRunsByIdeaId,
  upsertChannel,
  upsertPhaseRun,
} from '@/lib/persistence/repositories';
import { phaseContracts, type AiRunLog, type Artifact, type Channel, type Evidence, type Idea, type PhaseRun } from '@/lib/domain/workflow';

function now() {
  return new Date().toISOString();
}

async function main() {
  const { db, client } = createDb();
  const suffix = randomUUID().slice(0, 8);
  const stamp = now();
  const channelId = `smoke-channel-${suffix}`;
  const ideaId = `smoke-idea-${suffix}`;
  const evidenceId = `smoke-evidence-${suffix}`;
  const artifactId = `smoke-artifact-${suffix}`;
  const phaseRunId = `smoke-phase-run-${suffix}`;
  const aiRunId = `smoke-ai-run-${suffix}`;

  try {
    const connectionCheck = await db.execute(sql`select current_database() as db_name, current_schema() as schema_name, now() as checked_at`);

    const channel: Channel = {
      id: channelId,
      name: 'Smoke Test Channel',
      niche: 'Verification',
      audience: 'Developers',
      goals: ['Verify persistence foundation'],
      constraints: ['Non-destructive only'],
      tone: 'Concise',
      offer: 'None',
      competitors: ['Local state'],
      publishingCadence: 'Ad hoc',
      createdAt: stamp,
      updatedAt: stamp,
    };

    const idea: Idea = {
      id: ideaId,
      channelId,
      title: 'Smoke test idea',
      summary: 'Basic CRUD verification only',
      hypothesis: 'Persistence layer can create and read records',
      currentPhase: 'strategy',
      jobStatus: 'queued',
      createdAt: stamp,
      updatedAt: stamp,
    };

    const evidence: Evidence = {
      id: evidenceId,
      ideaId,
      phase: 'strategy',
      kind: 'manual_note',
      title: 'Smoke test note',
      sourceLabel: 'db-smoke',
      summary: 'Inserted by non-destructive smoke script',
      capturedAt: stamp,
      metadata: { smoke: true },
    };

    const artifact: Artifact = {
      id: artifactId,
      ideaId,
      phase: 'strategy',
      kind: 'strategy_brief',
      version: 1,
      title: 'Smoke strategy brief',
      content: 'Non-destructive persistence smoke artifact',
      citations: [evidenceId],
      createdAt: stamp,
    };

    const phaseRun: PhaseRun = {
      id: phaseRunId,
      ideaId,
      phase: 'strategy',
      status: 'completed',
      attempt: 1,
      requiredInputKeys: [...phaseContracts.strategy.requiredInputs],
      optionalInputKeys: [...phaseContracts.strategy.optionalInputs],
      outputKeys: [...phaseContracts.strategy.outputs],
      evidenceIds: [evidenceId],
      artifactIds: [artifactId],
      missingEvidenceWarnings: [],
      startedAt: stamp,
      completedAt: stamp,
    };

    const aiRunLog: AiRunLog = {
      id: aiRunId,
      ideaId,
      phase: 'strategy',
      provider: 'smoke-script',
      model: 'none',
      promptVersion: 'smoke-v1',
      docsRead: ['docs/Project_Requirements.md'],
      evidenceIds: [evidenceId],
      toolRunIds: [],
      artifactIds: [artifactId],
      approvalStatus: 'pending',
      inputSummary: 'Smoke test only',
      outputSummary: 'Created verification records',
      startedAt: stamp,
      finishedAt: stamp,
    };

    await upsertChannel(db, channel);
    await createIdea(db, idea);
    await addEvidence(db, evidence);
    await addArtifact(db, artifact);
    await upsertPhaseRun(db, phaseRun);
    await addAiRunLog(db, aiRunLog);

    const summary = {
      connection: connectionCheck[0],
      channel: await getChannelById(db, channelId),
      ideaCount: (await listIdeasByChannelId(db, channelId)).length,
      evidenceCount: (await listEvidenceByIdeaId(db, ideaId)).length,
      artifactCount: (await listArtifactsByIdeaId(db, ideaId)).length,
      phaseRunStatus: (await getPhaseRunByIdeaAndPhase(db, ideaId, 'strategy'))?.status ?? null,
      phaseRunCount: (await listPhaseRunsByIdeaId(db, ideaId)).length,
      aiRunCount: (await listAiRunLogsByIdeaId(db, ideaId)).length,
      note: 'Smoke script inserts uniquely-prefixed verification rows and does not delete or truncate existing data.',
    };

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await client.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error('DB smoke test failed. Verify DATABASE_URL credentials in .env.local or the current shell.');
  console.error(error);
  process.exitCode = 1;
});
