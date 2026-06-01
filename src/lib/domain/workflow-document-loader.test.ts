import test from 'node:test';
import assert from 'node:assert/strict';
import { loadWorkflowDocumentsForLivePhase } from '@/lib/server/workflow-document-loader';

test('workflow document loader resolves full phase documents for strategy', async () => {
  const documents = await loadWorkflowDocumentsForLivePhase('strategy');

  assert.equal(documents.length >= 4, true);
  assert.equal(documents[0].documentId, 'workflow-overview');
  assert.match(documents[0].content, /YouTube Pipeline - Master Orchestrator/i);
  assert.equal(documents.every((document) => document.content.length > 0), true);
});

test('workflow document loader resolves copied youtube skill phase documents for packaging', async () => {
  const documents = await loadWorkflowDocumentsForLivePhase('packaging');
  const packagingFramework = documents.find((document) => document.documentId === 'packaging-framework');

  assert.ok(packagingFramework);
  assert.match(packagingFramework.content, /YouTube Phase 2: The Packaging Lab/i);
  assert.equal(packagingFramework.warnings.length, 0);
});
