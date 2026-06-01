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
    priorArtifacts: [],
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

test('live phase runner injects prior artifacts for scripting', async () => {
  const captured: { request?: AiTextRequest } = {};

  const result = await runLivePhase({
    id: 'ai-live-3',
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
    phase: 'scripting',
    promptVersion: 'build-011-live-v1',
    documentReferences: buildPhaseDocumentReferences('scripting'),
    evidence: [
      { id: 'evidence-1', kind: 'manual_note', title: 'Research note', summary: 'Viewers drop when hooks are vague.' },
    ],
    requestedAt: '2026-05-31T00:00:00.000Z',
    artifactId: 'artifact-3',
    artifactVersion: 1,
    toolRun: {
      id: 'tool-3',
      toolName: 'manual-evidence-intake',
      provenanceLabel: 'User-supplied local evidence',
    },
    priorArtifacts: [
      { phase: 'strategy', title: 'Phase 1 Strategy Brief v1', content: 'Strategic Angle\n\nFocus on proof-first AI workflows.' },
      { phase: 'packaging', title: 'Phase 2 Packaging Brief v1', content: 'Winning Title\n\nWhy creators should use AI SDKs' },
    ],
  }, createPromptCapturingService(captured), async () => [
    {
      documentId: 'workflow-overview',
      title: 'Workflow Overview',
      uri: 'docs/workflows/youtube-pipeline/youtube-pipeline.md',
      content: 'Workflow overview excerpt',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'scripting-framework',
      title: 'Scripting Framework',
      uri: 'docs/workflows/youtube-pipeline/youtube-phase3-scripting.md',
      content: 'Phase 3 hook and loop framework excerpt',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'channel-context',
      title: 'Channel Context',
      uri: 'docs/Project_Requirements.md',
      content: 'Channel context excerpt',
      truncated: false,
      warnings: [],
    },
  ]);

  assert.equal(result.artifact.phase, 'scripting');
  assert.equal(result.artifact.kind, 'script_draft');
  assert.equal(result.artifact.title, 'Phase 3 Script Draft v1');
  assert.ok(captured.request);
  assert.match(captured.request!.prompt, /Approved prior phase artifacts/);
  assert.match(captured.request!.prompt, /Phase 1 Strategy Brief v1/);
  assert.match(captured.request!.prompt, /Phase 2 Packaging Brief v1/);
  assert.match(captured.request!.prompt, /Phase 3 hook and loop framework excerpt/);
});

test('live phase runner injects strategy, packaging, and scripting artifacts for shorts', async () => {
  const captured: { request?: AiTextRequest } = {};

  const result = await runLivePhase({
    id: 'ai-live-4',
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
    phase: 'shorts',
    promptVersion: 'build-012-live-v1',
    documentReferences: buildPhaseDocumentReferences('shorts'),
    evidence: [
      { id: 'evidence-1', kind: 'manual_note', title: 'Shorts note', summary: 'Retention drops if extract clips are posted too early.' },
    ],
    requestedAt: '2026-05-31T00:00:00.000Z',
    artifactId: 'artifact-4',
    artifactVersion: 1,
    toolRun: {
      id: 'tool-4',
      toolName: 'manual-evidence-intake',
      provenanceLabel: 'User-supplied local evidence',
    },
    priorArtifacts: [
      { phase: 'strategy', title: 'Phase 1 Strategy Brief v1', content: 'Strategic Angle\n\nFocus on proof-first AI workflows.' },
      { phase: 'packaging', title: 'Phase 2 Packaging Brief v1', content: 'Winning Title\n\nWhy creators should use AI SDKs' },
      { phase: 'scripting', title: 'Phase 3 Script Draft v1', content: 'Main Script\n\nPoint 1 — Why weak process design kills output.' },
    ],
  }, createPromptCapturingService(captured), async () => [
    {
      documentId: 'workflow-overview',
      title: 'Workflow Overview',
      uri: 'docs/workflows/youtube-pipeline/youtube-pipeline.md',
      content: 'Workflow overview excerpt',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'shorts-framework',
      title: 'Shorts Framework',
      uri: 'docs/workflows/youtube-pipeline/youtube-phase3.5-shorts.md',
      content: 'Phase 3.5 shorts framework excerpt with week 1 topic shorts and week 2 extract shorts.',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'channel-context',
      title: 'Channel Context',
      uri: 'docs/Project_Requirements.md',
      content: 'Channel context excerpt',
      truncated: false,
      warnings: [],
    },
  ]);

  assert.equal(result.artifact.phase, 'shorts');
  assert.equal(result.artifact.kind, 'shorts_plan');
  assert.equal(result.artifact.title, 'Phase 3.5 Shorts Plan v1');
  assert.ok(captured.request);
  assert.match(captured.request!.system ?? '', /Shorts strategist/);
  assert.match(captured.request!.prompt, /Phase 1 Strategy Brief v1/);
  assert.match(captured.request!.prompt, /Phase 2 Packaging Brief v1/);
  assert.match(captured.request!.prompt, /Phase 3 Script Draft v1/);
  assert.match(captured.request!.prompt, /Phase 3\.5 shorts framework excerpt/);
});

test('live phase runner injects strategy, packaging, scripting, and shorts artifacts for production', async () => {
  const captured: { request?: AiTextRequest } = {};

  const result = await runLivePhase({
    id: 'ai-live-5',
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
    phase: 'production',
    promptVersion: 'build-013-live-v1',
    documentReferences: buildPhaseDocumentReferences('production'),
    evidence: [
      { id: 'evidence-1', kind: 'manual_note', title: 'Production note', summary: 'Visual changes every 3-5 seconds help retention.' },
    ],
    requestedAt: '2026-05-31T00:00:00.000Z',
    artifactId: 'artifact-5',
    artifactVersion: 1,
    toolRun: {
      id: 'tool-5',
      toolName: 'manual-evidence-intake',
      provenanceLabel: 'User-supplied local evidence',
    },
    priorArtifacts: [
      { phase: 'strategy', title: 'Phase 1 Strategy Brief v1', content: 'Strategic Angle\n\nFocus on proof-first AI workflows.' },
      { phase: 'packaging', title: 'Phase 2 Packaging Brief v1', content: 'Winning Title\n\nWhy creators should use AI SDKs' },
      { phase: 'scripting', title: 'Phase 3 Script Draft v1', content: 'Main Script\n\nPoint 1 — Why weak process design kills output.' },
      { phase: 'shorts', title: 'Phase 3.5 Shorts Plan v1', content: 'Posting Schedule\n\nWeek 1 topic shorts, week 2 extract shorts.' },
    ],
  }, createPromptCapturingService(captured), async () => [
    {
      documentId: 'workflow-overview',
      title: 'Workflow Overview',
      uri: 'docs/workflows/youtube-pipeline/youtube-pipeline.md',
      content: 'Workflow overview excerpt',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'production-checklist-framework',
      title: 'Production Framework',
      uri: 'docs/workflows/youtube-pipeline/youtube-phase4-production.md',
      content: 'Phase 4 production workflow excerpt with pre-filming, edit plan, QC, and metadata guidance.',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'channel-context',
      title: 'Channel Context',
      uri: 'docs/Project_Requirements.md',
      content: 'Channel context excerpt',
      truncated: false,
      warnings: [],
    },
  ]);

  assert.equal(result.artifact.phase, 'production');
  assert.equal(result.artifact.kind, 'production_brief');
  assert.equal(result.artifact.title, 'Phase 4 Production Brief v1');
  assert.ok(captured.request);
  assert.match(captured.request!.system ?? '', /producer and post-production lead/);
  assert.match(captured.request!.prompt, /Phase 1 Strategy Brief v1/);
  assert.match(captured.request!.prompt, /Phase 2 Packaging Brief v1/);
  assert.match(captured.request!.prompt, /Phase 3 Script Draft v1/);
  assert.match(captured.request!.prompt, /Phase 3\.5 Shorts Plan v1/);
  assert.match(captured.request!.prompt, /Phase 4 production workflow excerpt/);
  assert.match(captured.request!.prompt, /Return markdown with these sections exactly:/);
  assert.match(captured.request!.prompt, /Ready To Upload/);
});

test('live phase runner injects strategy, packaging, scripting, shorts, and production artifacts for repurposing', async () => {
  const captured: { request?: AiTextRequest } = {};

  const result = await runLivePhase({
    id: 'ai-live-6',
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
    phase: 'repurposing',
    promptVersion: 'build-014-live-v1',
    documentReferences: buildPhaseDocumentReferences('repurposing'),
    evidence: [
      { id: 'evidence-1', kind: 'manual_note', title: 'Distribution note', summary: 'LinkedIn needs tailored text posts, not only short reposts.' },
    ],
    requestedAt: '2026-05-31T00:00:00.000Z',
    artifactId: 'artifact-6',
    artifactVersion: 1,
    toolRun: {
      id: 'tool-6',
      toolName: 'manual-evidence-intake',
      provenanceLabel: 'User-supplied local evidence',
    },
    priorArtifacts: [
      { phase: 'strategy', title: 'Phase 1 Strategy Brief v1', content: 'Strategic Angle\n\nFocus on proof-first AI workflows.' },
      { phase: 'packaging', title: 'Phase 2 Packaging Brief v1', content: 'Winning Title\n\nWhy creators should use AI SDKs' },
      { phase: 'scripting', title: 'Phase 3 Script Draft v1', content: 'Main Script\n\nPoint 1 — Why weak process design kills output.' },
      { phase: 'shorts', title: 'Phase 3.5 Shorts Plan v1', content: 'Posting Schedule\n\nWeek 1 topic shorts, week 2 extract shorts.' },
      { phase: 'production', title: 'Phase 4 Production Brief v1', content: 'Ready To Upload\n\nMain video exported and metadata drafted.' },
    ],
  }, createPromptCapturingService(captured), async () => [
    {
      documentId: 'workflow-overview',
      title: 'Workflow Overview',
      uri: 'docs/workflows/youtube-pipeline/youtube-pipeline.md',
      content: 'Workflow overview excerpt',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'repurposing-framework',
      title: 'Repurposing Framework',
      uri: 'docs/workflows/youtube-pipeline/youtube-phase5-repurposing.md',
      content: 'Phase 5 repurposing workflow excerpt with 2-week content calendar and LinkedIn text post templates.',
      truncated: false,
      warnings: [],
    },
    {
      documentId: 'channel-context',
      title: 'Channel Context',
      uri: 'docs/Project_Requirements.md',
      content: 'Channel context excerpt',
      truncated: false,
      warnings: [],
    },
  ]);

  assert.equal(result.artifact.phase, 'repurposing');
  assert.equal(result.artifact.kind, 'repurposing_bundle');
  assert.equal(result.artifact.title, 'Phase 5 Repurposing Bundle v1');
  assert.ok(captured.request);
  assert.match(captured.request!.system ?? '', /distribution strategist/);
  assert.match(captured.request!.prompt, /Phase 1 Strategy Brief v1/);
  assert.match(captured.request!.prompt, /Phase 2 Packaging Brief v1/);
  assert.match(captured.request!.prompt, /Phase 3 Script Draft v1/);
  assert.match(captured.request!.prompt, /Phase 3\.5 Shorts Plan v1/);
  assert.match(captured.request!.prompt, /Phase 4 Production Brief v1/);
  assert.match(captured.request!.prompt, /Phase 5 repurposing workflow excerpt/);
  assert.match(captured.request!.prompt, /Two-Week Distribution Calendar/);
  assert.match(captured.request!.prompt, /LinkedIn Text Posts/);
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
      priorArtifacts: [],
    }, createPromptCapturingService({}), async () => {
      throw new Error('Unable to load workflow document "Workflow Overview" from docs/Project_Requirements.md: ENOENT');
    }),
    /Unable to load workflow document "Workflow Overview"/,
  );
});
