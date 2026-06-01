import test from 'node:test';
import assert from 'node:assert/strict';
import { runMockPhase } from './mock-phase-runner';
import { buildMockAiRunRequest } from './mock-fixtures';

test('mock phase runner returns schema-valid artifact and provenance log', () => {
  const response = runMockPhase(buildMockAiRunRequest({ phase: 'repurposing', evidence: [] }));

  assert.equal(response.artifact.phase, 'repurposing');
  assert.equal(response.artifact.kind, 'repurposing_bundle');
  assert.equal(response.runLog.provider, 'mock-provider');
  assert.equal(response.runLog.docsRead.length >= 3, true);
  assert.deepEqual(response.runLog.evidenceIds, []);
  assert.equal(response.approvalStatus, 'pending');
});

test('mock phase runner enforces declared document references', () => {
  const request = buildMockAiRunRequest({ documentReferences: [] });
  assert.throws(() => runMockPhase(request), /Too small|cannot execute without required documents/);
});
