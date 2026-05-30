import test from 'node:test';
import assert from 'node:assert/strict';
import { googleSearchMockAdapter, googleTrendsMockAdapter, manualPasteMockAdapter, uploadMockAdapter, youtubeVidiqMockAdapter } from './tool-adapters';

test('mocked research adapters produce schema-valid evidence and tool runs', () => {
  const startedAt = '2026-05-30T00:00:00.000Z';
  const finishedAt = '2026-05-30T00:00:01.000Z';

  const trends = googleTrendsMockAdapter.run({ phase: 'strategy', input: { ideaId: 'idea-1', query: 'youtube hooks' }, startedAt, finishedAt });
  const youtube = youtubeVidiqMockAdapter.run({ phase: 'strategy', input: { ideaId: 'idea-1', query: 'youtube hooks' }, startedAt, finishedAt });
  const search = googleSearchMockAdapter.run({ phase: 'strategy', input: { ideaId: 'idea-1', query: 'youtube hooks' }, startedAt, finishedAt });
  const paste = manualPasteMockAdapter.run({ phase: 'strategy', input: { ideaId: 'idea-1', title: 'User notes', notes: 'Manual audience context.' }, startedAt, finishedAt });
  const upload = uploadMockAdapter.run({ phase: 'strategy', input: { ideaId: 'idea-1', fileName: 'research.md', extractedText: 'Uploaded research content.' }, startedAt, finishedAt });

  assert.equal(trends.normalizedEvidence[0]?.kind, 'trend_validation');
  assert.equal(youtube.normalizedEvidence[0]?.kind, 'competitor_outlier');
  assert.equal(search.normalizedEvidence[0]?.kind, 'youtube_demand');
  assert.equal(paste.normalizedEvidence[0]?.kind, 'manual_note');
  assert.equal(upload.normalizedEvidence[0]?.kind, 'upload');
  assert.equal(trends.toolRun.status, 'succeeded');
});
