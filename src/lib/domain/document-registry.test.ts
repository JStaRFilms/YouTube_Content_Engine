import test from 'node:test';
import assert from 'node:assert/strict';
import { assertPhaseDocumentsDeclared, getRequiredDocumentsForPhase, phaseDocumentRegistry } from './document-registry';
import { buildPhaseDocumentReferences } from './mock-fixtures';

test('every phase has required document registry entries', () => {
  assert.ok(phaseDocumentRegistry.strategy.length > 0);
  assert.ok(getRequiredDocumentsForPhase('packaging').some((doc) => doc.id === 'packaging-framework'));
  assert.ok(getRequiredDocumentsForPhase('scripting').some((doc) => doc.id === 'scripting-framework'));
  assert.ok(getRequiredDocumentsForPhase('shorts').some((doc) => doc.id === 'shorts-framework'));
  assert.ok(getRequiredDocumentsForPhase('production').some((doc) => doc.id === 'production-checklist-framework'));
  assert.ok(getRequiredDocumentsForPhase('repurposing').some((doc) => doc.id === 'repurposing-framework'));
});

test('phase execution fails when required docs are missing', () => {
  const references = buildPhaseDocumentReferences('strategy').slice(0, 2);
  assert.throws(() => assertPhaseDocumentsDeclared('strategy', references), /cannot execute without required documents/);
});
