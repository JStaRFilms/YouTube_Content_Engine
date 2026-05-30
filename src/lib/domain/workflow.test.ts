import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMissingEvidenceWarnings,
  canTransitionPhaseStatus,
  evaluatePhaseReadiness,
  markPhaseApproved,
  phaseContracts,
  phaseRunSchema,
  skipPhaseRun,
  transitionPhaseRunStatus,
  workflowSchemas,
  type PhaseRun,
} from './workflow';

const basePhaseRun: PhaseRun = {
  id: 'phase-run-1',
  ideaId: 'idea-1',
  phase: 'strategy',
  status: 'draft',
  attempt: 1,
  requiredInputKeys: [...phaseContracts.strategy.requiredInputs],
  optionalInputKeys: [...phaseContracts.strategy.optionalInputs],
  outputKeys: [...phaseContracts.strategy.outputs],
  evidenceIds: [],
  artifactIds: [],
  missingEvidenceWarnings: [],
};

test('runtime schemas validate a complete phase run', () => {
  const parsed = phaseRunSchema.parse(basePhaseRun);
  assert.equal(parsed.phase, 'strategy');
  assert.equal(parsed.status, 'draft');
});

test('phase readiness requires strategy evidence trifecta', () => {
  const readiness = evaluatePhaseReadiness(
    'strategy',
    ['channelProfile', 'ideaHypothesis'],
    [
      { kind: 'youtube_demand', title: 'Demand proof' },
      { kind: 'competitor_outlier', title: 'Outlier video' },
    ],
  );

  assert.equal(readiness.isReady, false);
  assert.deepEqual(readiness.missingInputs, []);
  assert.deepEqual(readiness.missingEvidenceKinds, ['trend_validation']);
  assert.match(readiness.warnings[0] ?? '', /trend_validation/);
});

test('phase status transitions allow happy path and reject invalid jumps', () => {
  assert.equal(canTransitionPhaseStatus('draft', 'ready'), true);
  assert.equal(canTransitionPhaseStatus('draft', 'approved'), false);

  const readyRun = transitionPhaseRunStatus(basePhaseRun, 'ready');
  const runningRun = transitionPhaseRunStatus(readyRun, 'running');
  const completedRun = transitionPhaseRunStatus(runningRun, 'completed');
  const approvedRun = markPhaseApproved(completedRun, '2026-05-30T00:00:00.000Z');
  const approvedAgainRun = markPhaseApproved(approvedRun, '2026-05-30T00:01:00.000Z');

  assert.equal(approvedRun.status, 'approved');
  assert.equal(approvedRun.completedAt, '2026-05-30T00:00:00.000Z');
  assert.equal(approvedAgainRun.status, 'approved');
  assert.equal(approvedAgainRun.completedAt, '2026-05-30T00:01:00.000Z');
  assert.throws(() => transitionPhaseRunStatus(basePhaseRun, 'approved'), /Invalid phase status transition/);
});

test('skip behavior records reason and missing evidence warnings', () => {
  const skipped = skipPhaseRun(
    basePhaseRun,
    {
      code: 'insufficient_data',
      detail: 'User wants to continue without strategy research.',
      missingEvidenceKinds: ['youtube_demand', 'competitor_outlier', 'trend_validation'],
      createdAt: '2026-05-30T00:00:00.000Z',
    },
    [],
  );

  assert.equal(skipped.status, 'skipped');
  assert.equal(skipped.skipReason?.code, 'insufficient_data');
  assert.equal(skipped.missingEvidenceWarnings.length, 3);
  assert.match(skipped.skipReason?.warning ?? '', /Missing required evidence/);
});

test('schema bundle remains available at workflow boundaries', () => {
  assert.ok(workflowSchemas.channelSchema);
  assert.ok(workflowSchemas.aiRunLogSchema);
  assert.ok(buildMissingEvidenceWarnings('strategy', []).length > 0);
});
