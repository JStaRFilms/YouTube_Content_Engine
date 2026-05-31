import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { sql } from 'drizzle-orm';

function loadEnvLocal() {
  if (process.env.DATABASE_URL?.trim()) return;
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const match = fs.readFileSync(envPath, 'utf8').match(/^DATABASE_URL=(.*)$/m);
  if (match?.[1]) process.env.DATABASE_URL = match[1].trim().replace(/^['"]|['"]$/g, '');
}

loadEnvLocal();

import type { AiRunLog, Artifact, Channel, Evidence, Idea, PhaseRun } from '@/lib/domain/workflow';

function now() {
  return new Date().toISOString();
}

async function main() {
  const { createDb } = await import('@/lib/persistence/client');
  const {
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
  } = await import('@/lib/persistence/repositories');
  const { phaseContracts } = await import('@/lib/domain/workflow');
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
      content: 'Smoke artifact content',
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

    const aiRun: AiRunLog = {
      id: aiRunId,
      ideaId,
      phase: 'strategy',
      provider: 'mocked-local-runner',
      model: 'mock-phase-runner',
      promptVersion: 'db-smoke-v1',
      docsRead: ['docs/mock-smoke.md'],
      evidenceIds: [evidenceId],
      toolRunIds: [],
      artifactIds: [artifactId],
      approvalStatus: 'pending',
      inputSummary: 'Smoke input',
      outputSummary: 'Smoke output',
      startedAt: stamp,
      finishedAt: stamp,
    };

    await upsertChannel(db, channel);
    await createIdea(db, idea);
    await addEvidence(db, evidence);
    await addArtifact(db, artifact);
    await upsertPhaseRun(db, phaseRun);
    await addAiRunLog(db, aiRun);

    const persistedChannel = await getChannelById(db, channelId);
    const ideas = await listIdeasByChannelId(db, channelId);
    const evidences = await listEvidenceByIdeaId(db, ideaId);
    const artifacts = await listArtifactsByIdeaId(db, ideaId);
    const savedPhaseRun = await getPhaseRunByIdeaAndPhase(db, ideaId, 'strategy');
    const phaseRuns = await listPhaseRunsByIdeaId(db, ideaId);
    const aiRuns = await listAiRunLogsByIdeaId(db, ideaId);

    console.log(JSON.stringify({
      connection: connectionCheck[0],
      channel: persistedChannel,
      ideaCount: ideas.length,
      evidenceCount: evidences.length,
      artifactCount: artifacts.length,
      phaseRunStatus: savedPhaseRun?.status,
      phaseRunCount: phaseRuns.length,
      aiRunCount: aiRuns.length,
      note: 'Smoke script inserts uniquely-prefixed verification rows and does not delete or truncate existing data.',
    }, null, 2));
  } catch (error) {
    console.error('DB smoke test failed. Verify DATABASE_URL credentials in .env.local or the current shell.');
    console.error(error);
    process.exitCode = 1;
  } finally {
    await client.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
