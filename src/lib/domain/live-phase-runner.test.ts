import test from 'node:test';
import assert from 'node:assert/strict';
import type { AiTextRequest, AiTextResult, AiTextService } from './ai-service';
import { buildPhaseDocumentReferences } from './mock-fixtures';
import { runLivePhase } from '@/lib/server/live-phase-runner';
import type { LoadedWorkflowDocument } from './live-phase-documents';
import { getConfiguredModelName } from './models';

function createPromptCapturingService(captured: { request?: AiTextRequest }): AiTextService {
  return {
    async generateText(request): Promise<AiTextResult> {
      captured.request = request;
      return {
        provider: 'openrouter',
        model: getConfiguredModelName({ AI_MODEL: 'test/openrouter-model' }),
        text: 'Strategic Angle\n\nGrounded live output.',
        finishReason: 'stop',
        usage: { inputTokens: 10, outputTokens: 8, totalTokens: 18 },
      };
    },
  };
}

function buildLoadedDocuments(): LoadedWorkflowDocument[] {
  return [
    {
      documentId: 'workflow-overview',
      title: 'Workflow Overview',
      uri: 'docs/Project_Requirements.md',
      content: 'Project Requirements excerpt: Document-grounded AI is required.',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'strategy-3-source-model',
      title: 'Strategy 3-Source Validation',
      uri: 'docs/issues/FR-005.md',
      content: 'Three-source validation excerpt: AI cannot run a phase without declared docs loaded/logged.',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'research-intake-guide',
      title: 'Research Intake Guide',
      uri: 'docs/issues/FR-006.md',
      content: 'Research intake excerpt: Evidence can enter through APIs or manual user-provided results.',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'channel-context',
      title: 'Channel Context',
      uri: 'docs/issues/FR-014.md',
      content: 'AI run log excerpt: Store docs read, inputs, outputs, model/provider, approvals.',
      truncated: true,
      warnings: ['Document content exceeded 12000 characters and was truncated before prompt injection.'],
    },
  ];
}

test('live phase runner builds persisted artifact and ai run provenance for strategy', async () => {
  const captured: { request?: AiTextRequest } = {};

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
    promptVersion: 'build-010-live-v1',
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
  }, createPromptCapturingService(captured), async () => buildLoadedDocuments());

  assert.equal(result.artifact.id, 'artifact-1');
  assert.equal(result.artifact.version, 2);
  assert.match(result.artifact.content, /Grounded live output/);
  assert.equal(result.aiRun.provider, 'openrouter');
  assert.equal(result.aiRun.model, 'test/openrouter-model');
  assert.deepEqual(result.aiRun.artifactIds, ['artifact-1']);
  assert.deepEqual(result.aiRun.evidenceIds, ['evidence-1']);
  assert.equal(result.aiRun.docsRead.length, buildPhaseDocumentReferences('strategy').length);
  assert.deepEqual(result.aiRun.docsRead, buildPhaseDocumentReferences('strategy').map((doc) => doc.uri));

  assert.ok(captured.request);
  assert.match(captured.request!.prompt, /Loaded workflow document text/);
  assert.match(captured.request!.prompt, /Project Requirements excerpt: Document-grounded AI is required\./);
  assert.match(captured.request!.prompt, /Three-source validation excerpt: AI cannot run a phase without declared docs loaded\/logged\./);
  assert.match(captured.request!.prompt, /Warning: Document content exceeded 12000 characters and was truncated before prompt injection\./);
});

test('live phase runner surfaces document loading failures clearly', async () => {
  await assert.rejects(
    () => runLivePhase({
      id: 'ai-live-2',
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
      promptVersion: 'build-010-live-v1',
      documentReferences: buildPhaseDocumentReferences('strategy'),
      evidence: [],
      requestedAt: '2026-05-31T00:00:00.000Z',
      artifactId: 'artifact-2',
      artifactVersion: 1,
      toolRun: {
        id: 'tool-2',
        toolName: 'manual-evidence-intake',
        provenanceLabel: 'User-supplied local evidence',
      },
    }, createPromptCapturingService({}), async () => {
      throw new Error('Unable to load workflow document "Workflow Overview" from docs/Project_Requirements.md: ENOENT');
    }),
    /Unable to load workflow document "Workflow Overview"/,
  );
});
