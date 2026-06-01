'use client';

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { runMockPhase } from '@/lib/domain/mock-phase-runner';
import { buildPhaseDocumentReferences } from '@/lib/domain/mock-fixtures';
import { livePhaseRunRequestSchema } from '@/lib/domain/live-phase-runner';
import {
  type AiRunLog,
  type Artifact,
  type Channel,
  type Evidence,
  type EvidenceKind,
  type Idea,
  type PhaseRun,
  type SkipReasonCode,
  type YouTubePipelinePhase,
  evaluatePhaseReadiness,
  getNextPhase,
  markPhaseApproved,
  phaseContracts,
  phaseSequence,
} from '@/lib/domain/workflow';
import { appStateSchema, buildSeedState, type AppState } from '@/lib/persistence/app-state';

const STORAGE_KEY = 'takomi-build-005-state';
const GENERATION_MODE_KEY = 'takomi-build-009-generation-mode';

type PriorArtifactPhase = 'strategy' | 'packaging' | 'scripting' | 'shorts' | 'production';

type CreateIdeaInput = {
  title: string;
  summary: string;
  hypothesis: string;
};

type AddEvidenceInput = {
  ideaId: string;
  kind: EvidenceKind;
  title: string;
  sourceLabel: string;
  sourceUrl?: string;
  summary: string;
};

type ChannelInput = Pick<Channel, 'name' | 'niche' | 'audience' | 'tone' | 'offer' | 'publishingCadence'> & {
  goals: string[];
  constraints: string[];
  competitors: string[];
};

type GenerationMode = 'mocked' | 'live';

type AppStateContextValue = {
  state: AppState;
  activeIdea: Idea | null;
  isHydrated: boolean;
  generationMode: GenerationMode;
  lastRunError: string | null;
  runningPhase: { ideaId: string; phase: YouTubePipelinePhase; mode: GenerationMode } | null;
  setGenerationMode: (mode: GenerationMode) => void;
  clearRunError: () => void;
  setSelectedIdeaId: (ideaId: string) => void;
  updateChannel: (input: ChannelInput) => void;
  createIdea: (input: CreateIdeaInput) => Idea;
  updateIdea: (ideaId: string, patch: Partial<Pick<Idea, 'title' | 'summary' | 'hypothesis'>>) => void;
  addEvidence: (input: AddEvidenceInput) => void;
  runPhase: (ideaId: string, phase: YouTubePipelinePhase) => Promise<void>;
  approvePhase: (ideaId: string, phase: YouTubePipelinePhase) => void;
  skipPhase: (ideaId: string, phase: YouTubePipelinePhase, reason: { code: SkipReasonCode; detail: string }) => void;
  getIdeaEvidence: (ideaId: string) => Evidence[];
  getIdeaArtifacts: (ideaId: string) => Artifact[];
  getIdeaPhaseRuns: (ideaId: string) => PhaseRun[];
  getIdeaAiRuns: (ideaId: string) => AiRunLog[];
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

function now() {
  return new Date().toISOString();
}

function slugId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function loadLocalState(): AppState | null {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return normalizeState(appStateSchema.parse(JSON.parse(raw)));
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

async function loadRemoteState(): Promise<AppState | null> {
  const response = await fetch('/api/app-state', { cache: 'no-store' });
  if (!response.ok) return null;
  const payload = await response.json();
  return normalizeState(appStateSchema.parse(payload.state));
}

function sortPhaseRuns(runs: PhaseRun[]) {
  return [...runs].sort((a, b) => {
    const ideaCompare = a.ideaId.localeCompare(b.ideaId);
    if (ideaCompare !== 0) return ideaCompare;
    return phaseSequence.indexOf(a.phase) - phaseSequence.indexOf(b.phase);
  });
}

function normalizeState(input: AppState): AppState {
  return {
    ...input,
    phaseRuns: sortPhaseRuns(input.phaseRuns),
  };
}

async function saveRemoteState(state: AppState): Promise<boolean> {
  const response = await fetch('/api/app-state', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(normalizeState(state)),
  });

  return response.ok;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(buildSeedState);
  const [hydrated, setHydrated] = useState(false);
  const [generationMode, setGenerationModeState] = useState<GenerationMode>('mocked');
  const [lastRunError, setLastRunError] = useState<string | null>(null);
  const [runningPhase, setRunningPhase] = useState<{ ideaId: string; phase: YouTubePipelinePhase; mode: GenerationMode } | null>(null);
  const hasLoadedInitialState = useRef(false);

  useEffect(() => {
    let active = true;

    async function hydrateState() {
      const localState = loadLocalState();

      try {
        const remoteState = await loadRemoteState();
        if (!active) return;
        if (remoteState) {
          setState(normalizeState(remoteState));
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(remoteState));
        } else if (localState) {
          setState(normalizeState(localState));
        }
      } catch {
        if (!active) return;
        if (localState) setState(normalizeState(localState));
      } finally {
        if (!active) return;
        const storedMode = window.localStorage.getItem(GENERATION_MODE_KEY);
        if (storedMode === 'live' || storedMode === 'mocked') {
          setGenerationModeState(storedMode);
        }
        hasLoadedInitialState.current = true;
        setHydrated(true);
      }
    }

    hydrateState();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.localStorage.setItem(GENERATION_MODE_KEY, generationMode);
    if (!hasLoadedInitialState.current) return;
    void saveRemoteState(state);
  }, [hydrated, state, generationMode]);

  const value = useMemo<AppStateContextValue>(() => {
    const activeIdea = state.ideas.find((idea) => idea.id === state.selectedIdeaId) ?? state.ideas[0] ?? null;

    const getIdeaEvidence = (ideaId: string) => state.evidences.filter((item) => item.ideaId === ideaId);
    const getIdeaArtifacts = (ideaId: string) => state.artifacts.filter((item) => item.ideaId === ideaId).sort((a, b) => a.createdAt < b.createdAt ? 1 : -1);
    const getIdeaPhaseRuns = (ideaId: string) => state.phaseRuns.filter((item) => item.ideaId === ideaId);
    const getIdeaAiRuns = (ideaId: string) => state.aiRuns.filter((item) => item.ideaId === ideaId).sort((a, b) => a.startedAt < b.startedAt ? 1 : -1);

    return {
      state,
      activeIdea,
      isHydrated: hydrated,
      generationMode,
      lastRunError,
      runningPhase,
      setGenerationMode: (mode) => {
        setLastRunError(null);
        setGenerationModeState(mode);
      },
      clearRunError: () => setLastRunError(null),
      setSelectedIdeaId: (ideaId) =>
        setState((current) => (current.selectedIdeaId === ideaId ? current : { ...current, selectedIdeaId: ideaId })),
      updateChannel: (input) =>
        setState((current) => ({
          ...current,
          channel: {
            ...current.channel,
            ...input,
            updatedAt: now(),
          },
        })),
      createIdea: (input) => {
        const createdAt = now();
        const idea: Idea = {
          id: slugId('idea'),
          channelId: state.channel.id,
          title: input.title,
          summary: input.summary,
          hypothesis: input.hypothesis,
          currentPhase: 'strategy',
          jobStatus: 'queued',
          createdAt,
          updatedAt: createdAt,
        };
        const phaseRuns: PhaseRun[] = phaseSequence.map((phase, index) => ({
          id: slugId(`phase-${phase}`),
          ideaId: idea.id,
          phase,
          status: index === 0 ? 'draft' : 'blocked',
          attempt: 0,
          requiredInputKeys: [...phaseContracts[phase].requiredInputs],
          optionalInputKeys: [...phaseContracts[phase].optionalInputs],
          outputKeys: [...phaseContracts[phase].outputs],
          evidenceIds: [],
          artifactIds: [],
          missingEvidenceWarnings: [],
        }));
        setState((current) => ({
          ...current,
          ideas: [idea, ...current.ideas],
          phaseRuns: [...current.phaseRuns, ...phaseRuns],
          selectedIdeaId: idea.id,
        }));
        return idea;
      },
      updateIdea: (ideaId, patch) =>
        setState((current) => ({
          ...current,
          ideas: current.ideas.map((idea) => (idea.id === ideaId ? { ...idea, ...patch, updatedAt: now() } : idea)),
        })),
      addEvidence: (input) =>
        setState((current) => {
          const item: Evidence = {
            id: slugId('evidence'),
            ideaId: input.ideaId,
            phase: 'strategy',
            kind: input.kind,
            title: input.title,
            sourceLabel: input.sourceLabel,
            sourceUrl: input.sourceUrl,
            summary: input.summary,
            capturedAt: now(),
            metadata: {},
          };
          return { ...current, evidences: [item, ...current.evidences] };
        }),
      runPhase: async (ideaId, phase) => {
        if (runningPhase) return;
        setLastRunError(null);
        setRunningPhase({ ideaId, phase, mode: generationMode });

        const current = state;
        const idea = current.ideas.find((item) => item.id === ideaId);
        if (!idea) {
          setRunningPhase(null);
          return;
        }
        const ideaEvidence = current.evidences.filter((item) => item.ideaId === ideaId);
        const phaseRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === phase);
        if (!phaseRun) {
          setRunningPhase(null);
          return;
        }
        const requestedAt = now();
        const strategyRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === 'strategy');
        const packagingRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === 'packaging');
        const scriptingRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === 'scripting');
        if (phase === 'packaging' && !['approved', 'skipped'].includes(strategyRun?.status ?? '')) {
          setRunningPhase(null);
          return;
        }
        if (phase === 'scripting' && (!['approved', 'skipped'].includes(strategyRun?.status ?? '') || !['approved', 'skipped'].includes(packagingRun?.status ?? ''))) {
          setRunningPhase(null);
          return;
        }
        if (phase === 'shorts' && !['approved', 'skipped'].includes(scriptingRun?.status ?? '')) {
          setRunningPhase(null);
          return;
        }
        if (phase === 'production' && (!['approved', 'skipped'].includes(packagingRun?.status ?? '') || !['approved', 'skipped'].includes(scriptingRun?.status ?? ''))) {
          setRunningPhase(null);
          return;
        }
        const shortsRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === 'shorts');
        const productionRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === 'production');
        if (phase === 'repurposing' && (!['approved', 'skipped'].includes(scriptingRun?.status ?? '') || !['approved', 'skipped'].includes(shortsRun?.status ?? '') || !['approved', 'skipped'].includes(productionRun?.status ?? ''))) {
          setRunningPhase(null);
          return;
        }
        const readinessInputs = phase === 'strategy'
          ? ['channelProfile', 'ideaHypothesis']
          : phase === 'packaging'
            ? ['channelProfile', 'ideaHypothesis', 'approvedStrategyBrief']
            : phase === 'scripting'
              ? ['approvedStrategyBrief', 'approvedPackagingBrief']
              : phase === 'shorts'
                ? ['approvedScriptDraft']
                : phase === 'production'
                  ? ['approvedScriptDraft', 'approvedPackagingBrief']
                  : phase === 'repurposing'
                    ? ['approvedScriptDraft']
                    : ['channelProfile', 'ideaHypothesis'];
        const readiness = evaluatePhaseReadiness(phase, readinessInputs, ideaEvidence);
        const version = current.artifacts.filter((item) => item.ideaId === ideaId && item.phase === phase).length + 1;
        const toolRun = { id: slugId(`tool-${phase}`), toolName: 'manual-evidence-intake', provenanceLabel: 'User-supplied local evidence' };
        const documentReferences = buildPhaseDocumentReferences(phase);
        const priorArtifacts = current.artifacts
          .filter((item) => item.ideaId === ideaId && (item.phase === 'strategy' || item.phase === 'packaging' || item.phase === 'scripting' || item.phase === 'shorts' || item.phase === 'production'))
          .sort((a, b) => a.createdAt < b.createdAt ? 1 : -1)
          .map((item) => ({ phase: item.phase as PriorArtifactPhase, title: item.title, content: item.content }));

        const applyResult = (artifact: Artifact, aiRun: AiRunLog) => {
          const updatedPhaseRun: PhaseRun = {
            ...phaseRun,
            attempt: phaseRun.attempt + 1,
            status: readiness.missingEvidenceKinds.length > 0 ? 'gaps_warn' : 'completed',
            evidenceIds: ideaEvidence.map((item) => item.id),
            artifactIds: [...phaseRun.artifactIds, artifact.id],
            missingEvidenceWarnings: readiness.warnings,
            startedAt: requestedAt,
            completedAt: requestedAt,
          };

          setState((snapshot) => ({
            ...snapshot,
            ideas: snapshot.ideas.map((item) => (item.id === ideaId ? { ...item, currentPhase: phase, jobStatus: 'succeeded', updatedAt: requestedAt } : item)),
            artifacts: [artifact, ...snapshot.artifacts],
            aiRuns: [aiRun, ...snapshot.aiRuns],
            phaseRuns: snapshot.phaseRuns.map((item) => (item.id === phaseRun.id ? updatedPhaseRun : item)),
          }));
        };

        if (generationMode === 'live' && (phase === 'strategy' || phase === 'packaging' || phase === 'scripting' || phase === 'shorts' || phase === 'production' || phase === 'repurposing')) {
          try {
            const payload = livePhaseRunRequestSchema.parse({
              id: slugId(`ai-${phase}`),
              idea: {
                id: idea.id,
                title: idea.title,
                summary: idea.summary,
                hypothesis: idea.hypothesis,
              },
              channel: current.channel,
              phase,
              promptVersion: 'build-014-live-v1',
              documentReferences,
              evidence: ideaEvidence.map((item) => ({ id: item.id, kind: item.kind, title: item.title, summary: item.summary })),
              requestedAt,
              artifactId: slugId(`artifact-${phase}`),
              artifactVersion: version,
              toolRun,
              priorArtifacts,
            });
            const response = await fetch('/api/phase-runner/live', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(payload),
            });
            const result = await response.json();

            if (!response.ok || !result.ok) {
              throw new Error(result.error || 'Live AI phase run failed.');
            }

            applyResult(result.artifact as Artifact, result.aiRun as AiRunLog);
            setRunningPhase(null);
            return;
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Live AI phase run failed.';
            setLastRunError(`Live AI unavailable: ${message}. Falling back to mocked generation.`);
          }
        }

        const response = runMockPhase({
          id: slugId(`ai-${phase}`),
          ideaId,
          phase,
          promptVersion: 'build-005-mock-v1',
          provider: 'mocked-local-runner',
          model: 'mock-phase-runner',
          documentReferences,
          evidence: ideaEvidence.map((item) => ({ id: item.id, kind: item.kind, title: item.title, summary: item.summary })),
          toolRuns: [toolRun],
          approvalStatus: 'pending',
          requestedAt,
        });
        const artifact: Artifact = {
          ...response.artifact,
          id: slugId(`artifact-${phase}`),
          version,
          title: phase === 'strategy' ? `Phase 1 Strategy Brief v${version}` : phase === 'packaging' ? `Phase 2 Packaging Brief v${version}` : phase === 'scripting' ? `Phase 3 Script Draft v${version}` : phase === 'shorts' ? `Phase 3.5 Shorts Plan v${version}` : phase === 'production' ? `Phase 4 Production Brief v${version}` : phase === 'repurposing' ? `Phase 5 Repurposing Bundle v${version}` : `Phase ${phase} Artifact v${version}`,
          content:
            phase === 'strategy'
              ? [
                  `Strategic Angle`,
                  '',
                  `Build the topic around ${idea.title} with explicit channel fit, clear audience stakes, and proof from attached evidence.`,
                  '',
                  `Hook Angle`,
                  '',
                  `Lead with the cost of ignoring the topic, then show the mechanism and promise a practical fix or framework.`,
                  '',
                  `Viewer Stakes`,
                  '',
                  `Without acting on this insight, viewers risk staying behind faster-moving creators in the niche.`,
                  '',
                  `Provenance`,
                  ...ideaEvidence.map((item) => `- ${item.kind}: ${item.title} (${item.sourceLabel})`),
                ].join('\n')
              : phase === 'packaging'
                ? [
                    `Winning Title`,
                    '',
                    `${idea.title}`,
                    '',
                    `Alternate Titles`,
                    '- Why this topic matters right now',
                    '- The hidden cost of ignoring this shift',
                    '- The practical creator playbook for this topic',
                    '',
                    `Thumbnail Brief`,
                    '',
                    'Dark, high-contrast composition with one sharp promise and one visual tension point.',
                    '',
                    `Provenance`,
                    ...ideaEvidence.map((item) => `- ${item.kind}: ${item.title} (${item.sourceLabel})`),
                  ].join('\n')
                : phase === 'scripting'
                  ? [
                      'Hook Options',
                      '- Most creators script this the wrong way. Here is the retention-first version.',
                      '- I rewrote this video structure so viewers stop dropping at 30 seconds.',
                      '- Stop writing YouTube scripts like blog posts.',
                      '',
                      'Hook Draft (0:00-0:45)',
                      'Open with the cost of weak scripting, prove why this topic matters now, establish earned credibility, and promise three practical fixes.',
                      '',
                      'Breaking Beliefs',
                      'Most creators think more information wins. It does not. Tension, clarity, and pacing win.',
                      '',
                      'Main Script',
                      '## Point 1 — Why viewers leave',
                      '[Visual cue: retention graph + failed hook examples]',
                      '## Point 2 — The new scripting mechanism',
                      '[Visual cue: annotated script beats]',
                      '## Point 3 — Apply it to this video idea',
                      '[Visual cue: before/after script comparison]',
                      '',
                      'Outro & CTA',
                      'Bridge naturally into the next video that solves the follow-up problem created by this topic.',
                      '',
                      'Provenance',
                      ...priorArtifacts.map((item) => `- prior ${item.phase}: ${item.title}`),
                      ...ideaEvidence.map((item) => `- ${item.kind}: ${item.title} (${item.sourceLabel})`),
                    ].join('\n')
                  : phase === 'shorts'
                    ? [
                      'Topic Shorts',
                      '### Topic Short 1 — Hot Take',
                      '- Script: "Most creators are using Shorts backwards. Post topic-led Shorts before your extract clips if you want the long-form video to survive."',
                      '- Post: Monday (with main video)',
                      '### Topic Short 2 — Quick Win',
                      '- Script: "Steal one sharp lesson from your main video, but teach it as a standalone 45-second win with a stronger first line."',
                      '- Post: Wednesday',
                      '### Topic Short 3 — Story Hook',
                      '- Script: "I changed one part of this workflow and the whole content system became easier to ship. Full breakdown in the main upload."',
                      '- Post: Friday',
                      '',
                      'Extract Shorts',
                      '### Extract Short 1 — Result',
                      '- Timestamp: 01:10 - 01:55',
                      '- Hook options: "You think this workflow is overkill, but look at the output." | "I turned one video into seven assets. Watch this."',
                      '- Meat summary: Showcase the main result/payoff moment from the script.',
                      '- CTA options: "Want the full breakdown? Main video is linked below." | "This is only the payoff. The full system is in the long-form video."',
                      '- Post: Next Monday',
                      '### Extract Short 2 — Pain',
                      '- Timestamp: 02:20 - 03:00',
                      '- Hook options: "Stop doing Shorts this way. It hurts your retention." | "If you clip the wrong section first, your main video pays for it."',
                      '- Meat summary: Call out the main mistake or pain point.',
                      '- CTA options: "I break the fix down step by step in the full video." | "There is a better way, and it is in the main upload."',
                      '- Post: Next Wednesday',
                      '### Extract Short 3 — Value',
                      '- Timestamp: 04:10 - 04:55',
                      '- Hook options: "This is the fastest way to turn one video into six Shorts." | "Everyone skips this planning step. That is the mistake."',
                      '- Meat summary: Deliver one standalone actionable lesson.',
                      '- CTA options: "This was step one. Full masterclass is linked below." | "The full workflow is in the long-form breakdown."',
                      '- Post: Next Friday',
                      '',
                      'Posting Schedule',
                      '- Monday (Day 1): Main Video + Topic Short 1',
                      '- Wednesday: Topic Short 2',
                      '- Friday: Topic Short 3',
                      '- Next Monday: Extract Short 1',
                      '- Next Wednesday: Extract Short 2',
                      '- Next Friday: Extract Short 3',
                      '',
                      'Recording Checklist',
                      '- [ ] Record 3 topic shorts after the main video in the same setup',
                      '- [ ] Record 3 short hook intros',
                      '- [ ] Record 3 short CTA outros',
                      '- [ ] Clip 3 meat segments from the main video edit',
                      '',
                      'Retention Protection Notes',
                      '- Post extract Shorts after the main video has had its first watch-through wave.',
                      '- Keep topic Shorts fresh so they build interest without spoiling key long-form moments.',
                      '',
                      'Provenance',
                      ...priorArtifacts.map((item) => `- prior ${item.phase}: ${item.title}`),
                      ...ideaEvidence.map((item) => `- ${item.kind}: ${item.title} (${item.sourceLabel})`),
                    ].join('\n')
                    : phase === 'production'
                      ? [
                        'Pre-Filming Checklist',
                        '- [ ] Lighting: soft, even light on face with no harsh shadows',
                        '- [ ] Audio: mic close to mouth and test recording captured',
                        '- [ ] Camera: lens clean, framing checked, 4K capture enabled',
                        '- [ ] Background: clean, non-distracting, aligned to video tone',
                        '- [ ] Energy: creator is at 8+ before filming',
                        '',
                        'Filming Protocol',
                        '1. Memorize 1-2 sentences at a time, then deliver to lens with 110% energy.',
                        '2. Record hook, body sections, and CTA separately with 2-3 takes each.',
                        '3. Clap before each take for easy syncing and cut points.',
                        '',
                        'Edit Plan',
                        '[0:00-0:05] A-Roll hook with direct viewer pain statement',
                        '[0:05-0:09] Punch-in on key phrase and remove all dead air',
                        '[0:09-0:18] B-Roll or screen capture that visualizes the core problem',
                        '[0:18-0:28] Graphic callout for the mechanism or framework',
                        '[0:45-0:55] Pattern interrupt: meme insert, sound hit, or visual reset',
                        '',
                        'Visual & Audio Polish',
                        '- Highlight keywords only, not full captions',
                        '- Add whoosh/pop/bass-hit SFX to every moving graphic and emphasis beat',
                        '- Keep screen changes every 3-5 seconds to sustain retention',
                        '',
                        'Final QC',
                        '- Boredom test: mark every moment attention drops and tighten it',
                        '- Mute test: confirm the story still works visually',
                        '- 10% rule: cut at least 10% if the edit still feels loose',
                        '',
                        'SEO & Metadata',
                        `- Final title: ${idea.title}`,
                        '- Description: hook line, 3 bullet takeaways, links, business inquiry line, and 3 hashtags',
                        '- Tags: youtube workflow, video production, editing checklist, retention editing, creator systems, content engine, filming setup, post production, metadata optimization, b-roll planning',
                        '',
                        'Ready To Upload',
                        `- Title: ${idea.title}`,
                        '- Thumbnail: use the approved packaging promise and thumbnail direction',
                        '- Metadata: description and tags prepared',
                        '- Export: final video, thumbnail, and upload checklist ready',
                        '',
                        'Provenance',
                        ...priorArtifacts.map((item) => `- prior ${item.phase}: ${item.title}`),
                        ...ideaEvidence.map((item) => `- ${item.kind}: ${item.title} (${item.sourceLabel})`),
                      ].join('\n')
                      : [
                          'Asset Readiness Check',
                          '- Main video uploaded/scheduled: pending confirmation',
                          '- 3 topic shorts exported: planned from prior shorts artifact',
                          '- 3 extract shorts exported: planned from prior shorts artifact',
                          '- 3 LinkedIn text posts drafted: included below',
                          '',
                          'Two-Week Distribution Calendar',
                          '| Day | YouTube | TikTok | Instagram | LinkedIn |',
                          '| --- | --- | --- | --- | --- |',
                          '| Monday (Day 1) | Main Video + Topic Short 1 | Topic Short 1 | Topic Short 1 (Reel) | Topic Short 1 + Text Post 1 |',
                          '| Wednesday | Topic Short 2 | Topic Short 2 | Topic Short 2 (Reel) | Topic Short 2 |',
                          '| Friday | Topic Short 3 | Topic Short 3 | Topic Short 3 (Reel) | Topic Short 3 + Text Post 2 |',
                          '| Next Monday | Extract Short 1 | Extract Short 1 | Extract Short 1 (Reel) | Extract Short 1 |',
                          '| Next Wednesday | Extract Short 2 | Extract Short 2 | Extract Short 2 (Reel) | Extract Short 2 + Text Post 3 |',
                          '| Next Friday | Extract Short 3 | Extract Short 3 | Extract Short 3 (Reel) | Extract Short 3 |',
                          '',
                          'Platform Adaptation Notes',
                          '- YouTube: finalize description, tags, end screens, and schedule Shorts natively.',
                          '- TikTok: remove YouTube-specific CTA language and post with platform-native caption/hashtags.',
                          '- Instagram Reels: reuse Shorts cut, tighten caption, and mirror the weekly schedule.',
                          '- LinkedIn: post all 6 video shorts plus 3 text posts using business-oriented framing.',
                          '',
                          'LinkedIn Text Posts',
                          '### Post 1 — Hook/Pain',
                          `Most creators waste a full filming session by shipping only one asset. ${idea.title} is a better distribution system.`,
                          '',
                          '### Post 2 — Insight',
                          '💡 One strong long-form video should create a full week-plus content calendar when the packaging, scripting, and shorts plan are aligned before production.',
                          '',
                          '### Post 3 — Result/CTA',
                          'If you are struggling to stay consistent, turn one approved video workflow into a repeatable repurposing system and schedule the outputs before you publish.',
                          '',
                          'Export Bundle Manifest',
                          '- Main video upload package',
                          '- 3 topic shorts',
                          '- 3 extract shorts',
                          '- LinkedIn text posts x3',
                          '- Final metadata + distribution checklist',
                          '',
                          'Pipeline Completion',
                          '- Ready to mark complete after final scheduling review.',
                          '- Remaining blocker: confirm exported files and published URLs.',
                          '',
                          'Provenance',
                          ...priorArtifacts.map((item) => `- prior ${item.phase}: ${item.title}`),
                          ...ideaEvidence.map((item) => `- ${item.kind}: ${item.title} (${item.sourceLabel})`),
                        ].join('\n'),
          createdAt: requestedAt,
        };
        const aiRun: AiRunLog = { ...response.runLog, artifactIds: [artifact.id], outputSummary: artifact.title };
        applyResult(artifact, aiRun);
        setRunningPhase(null);
      },
      approvePhase: (ideaId, phase) =>
        setState((current) => {
          const completedAt = now();
          const phaseRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === phase);
          const nextPhase = getNextPhase(phase);
          const isFinalPhase = phase === 'repurposing';
          if (!phaseRun) return current;
          const alreadyApproved = phaseRun.status === 'approved';
          const wasSkipped = phaseRun.status === 'skipped';
          const hasArtifact = current.artifacts.some((item) => item.ideaId === ideaId && item.phase === phase);
          if (!alreadyApproved && !wasSkipped && !hasArtifact) return current;
          return {
            ...current,
            ideas: current.ideas.map((idea) =>
              idea.id === ideaId ? { ...idea, currentPhase: nextPhase ?? phase, jobStatus: isFinalPhase ? 'succeeded' : idea.jobStatus, updatedAt: completedAt } : idea,
            ),
            aiRuns: current.aiRuns.map((run) =>
              run.ideaId === ideaId && run.phase === phase ? { ...run, approvalStatus: 'approved' } : run,
            ),
            phaseRuns: current.phaseRuns.map((item) => {
              if (item.id === phaseRun.id) {
                if (item.status === 'skipped') return item;
                return markPhaseApproved({ ...item, status: item.status === 'gaps_warn' ? 'completed' : item.status }, completedAt);
              }
              if (item.ideaId === ideaId && item.phase === nextPhase) return { ...item, status: 'ready' };
              return item;
            }),
          };
        }),
      skipPhase: (ideaId, phase, reason) =>
        setState((current) => {
          const phaseRun = current.phaseRuns.find((item) => item.ideaId === ideaId && item.phase === phase);
          const nextPhase = getNextPhase(phase);
          const evidence = current.evidences.filter((item) => item.ideaId === ideaId);
          if (!phaseRun) return current;
          return {
            ...current,
            ideas: current.ideas.map((idea) =>
              idea.id === ideaId ? { ...idea, currentPhase: nextPhase ?? phase, updatedAt: now() } : idea,
            ),
            phaseRuns: current.phaseRuns.map((item) => {
              if (item.id === phaseRun.id) {
                return {
                  ...item,
                  status: 'skipped',
                  skipReason: {
                    code: reason.code,
                    detail: reason.detail,
                    missingEvidenceKinds: evaluatePhaseReadiness(phase, [], evidence).missingEvidenceKinds,
                    warning: evaluatePhaseReadiness(phase, [], evidence).warnings.join('; ') || `Phase ${phase} skipped by user.`,
                    createdAt: now(),
                  },
                };
              }
              if (item.ideaId === ideaId && item.phase === nextPhase) return { ...item, status: 'ready' };
              return item;
            }),
          };
        }),
      getIdeaEvidence,
      getIdeaArtifacts,
      getIdeaPhaseRuns,
      getIdeaAiRuns,
    };
  }, [state, hydrated, generationMode, lastRunError, runningPhase]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within AppStateProvider');
  return context;
}

export function splitLines(value: string) {
  return value
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}
