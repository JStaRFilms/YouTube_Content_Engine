import test from 'node:test';
import assert from 'node:assert/strict';
import { MockLanguageModelV3 } from 'ai/test';
import { createAiTextService } from './ai-service';
import { loadAiProviderConfig } from './ai-provider';
import { runLivePhase } from './live-phase-runner';
import { buildPhaseDocumentReferences } from './mock-fixtures';

test('live phase runner builds persisted artifact and ai run provenance for strategy', async () => {
  const service = createAiTextService({
    config: loadAiProviderConfig({ AI_PROVIDER: 'openrouter', AI_MODEL: 'openai/gpt-4o-mini' }),
    model: new MockLanguageModelV3({
      doGenerate: async () => ({
        content: [{ type: 'text', text: 'Strategic Angle\n\nGrounded live output.' }],
        finishReason: { unified: 'stop', raw: 'stop' },
        usage: {
          inputTokens: { total: 10, noCache: 10, cacheRead: undefined, cacheWrite: undefined },
          outputTokens: { total: 8, text: 8, reasoning: undefined },
        },
        warnings: [],
      }),
    }),
  });

  const result = await runLivePhase({
    id: 'ai-live-1',
    idea: {
      id: 'idea-1',
      title: 'Why creators should use AI SDKs',
      summary: 'A practical breakdown for builders.',
      hypothesis: 'Grounded AI tooling will improve shipping speed.',
    },
    channel: {
      id: 'channel-1',
      name: 'JStaRFilms Dev',
      niche: 'AI coding',
      audience: 'Builders',
      goals: ['Ship faster'],
      constraints: ['No fluff'],
      tone: 'Direct',
      offer: 'https://example.com',
      competitors: ['Theo'],
      publishingCadence: 'Weekly',
    },
    phase: 'strategy',
    promptVersion: 'build-009-live-v1',
    documentReferences: buildPhaseDocumentReferences('strategy'),
    evidence: [
      { id: 'evidence-1', kind: 'youtube_demand', title: 'Demand proof', summary: 'Search demand is present.' },
    ],
    requestedAt: '2026-05-31T00:00:00.000Z',
    artifactId: 'artifact-1',
    artifactVersion: 2,
    toolRun: {
      id: 'tool-1',
      toolName: 'manual-evidence-intake',
      provenanceLabel: 'User-supplied local evidence',
    },
  }, service);

  assert.equal(result.artifact.id, 'artifact-1');
  assert.equal(result.artifact.version, 2);
  assert.match(result.artifact.content, /Grounded live output/);
  assert.equal(result.aiRun.provider, 'openrouter');
  assert.equal(result.aiRun.model, 'openai/gpt-4o-mini');
  assert.deepEqual(result.aiRun.artifactIds, ['artifact-1']);
  assert.deepEqual(result.aiRun.evidenceIds, ['evidence-1']);
  assert.equal(result.aiRun.docsRead.length, buildPhaseDocumentReferences('strategy').length);
});
