import test from 'node:test';
import assert from 'node:assert/strict';
import { MockLanguageModelV3 } from 'ai/test';
import { createAiTextService } from './ai-service';
import { loadAiProviderConfig } from './ai-provider';
import { getConfiguredModelName } from './models';

test('ai text service supports provider-swappable generation behind a single boundary', async () => {
  const service = createAiTextService({
    config: loadAiProviderConfig({ AI_PROVIDER: 'openrouter', AI_MODEL: 'test/openrouter-model' }),
    model: new MockLanguageModelV3({
      doGenerate: async () => ({
        content: [{ type: 'text', text: 'Grounded output.' }],
        finishReason: { unified: 'stop', raw: 'stop' },
        usage: {
          inputTokens: { total: 12, noCache: 12, cacheRead: undefined, cacheWrite: undefined },
          outputTokens: { total: 4, text: 4, reasoning: undefined },
        },
        warnings: [],
      }),
    }),
  });

  const result = await service.generateText({
    system: 'Be concise.',
    prompt: 'Summarize the evidence.',
    maxOutputTokens: 64,
  });

  assert.equal(result.provider, 'openrouter');
  assert.equal(result.model, getConfiguredModelName({ AI_MODEL: 'test/openrouter-model' }));
  assert.equal(result.text, 'Grounded output.');
  assert.equal(result.finishReason, 'stop');
  assert.equal(result.usage.totalTokens, 16);
});

test('openrouter smoke safely skips without OPENROUTER_API_KEY', async (t) => {
  if (!process.env.OPENROUTER_API_KEY) {
    t.skip('OPENROUTER_API_KEY not set; skipping live OpenRouter smoke test.');
    return;
  }

  const service = createAiTextService();
  const result = await service.generateText({
    prompt: 'Reply with exactly: OPENROUTER_SMOKE_OK',
    maxOutputTokens: 32,
  });

  assert.match(result.text, /OPENROUTER_SMOKE_OK/);
});
