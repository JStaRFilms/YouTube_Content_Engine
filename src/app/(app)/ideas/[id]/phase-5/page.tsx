'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAppState } from '@/components/app-state-provider';

function extractSection(content: string, heading: string, fallback: string) {
  const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escapedHeading}\\n([\\s\\S]*?)(?=\\n[A-Z][^\\n]*\\n|$)`).exec(content);
  return match?.[1]?.trim() || fallback;
}

export default function Phase5Page() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { state, isHydrated, generationMode, lastRunError, runningPhase, setGenerationMode, clearRunError, setSelectedIdeaId, getIdeaArtifacts, getIdeaAiRuns, getIdeaPhaseRuns, runPhase, approvePhase } = useAppState();
  const idea = state.ideas.find((item) => item.id === id) ?? null;

  useEffect(() => {
    if (idea) setSelectedIdeaId(idea.id);
  }, [idea?.id, setSelectedIdeaId]);

  if (!isHydrated) return <div className="p-8 text-zinc-300">Loading repurposing workspace…</div>;
  if (!idea) return <div className="p-8 text-zinc-300">Idea not found. <Link href="/dashboard" className="text-indigo-400">Return to dashboard</Link></div>;

  const artifacts = getIdeaArtifacts(idea.id);
  const strategyArtifact = artifacts.find((item) => item.phase === 'strategy');
  const packagingArtifact = artifacts.find((item) => item.phase === 'packaging');
  const scriptingArtifact = artifacts.find((item) => item.phase === 'scripting');
  const shortsArtifact = artifacts.find((item) => item.phase === 'shorts');
  const productionArtifact = artifacts.find((item) => item.phase === 'production');
  const repurposingArtifacts = artifacts.filter((item) => item.phase === 'repurposing');
  const repurposingArtifact = repurposingArtifacts[0];
  const phaseRuns = getIdeaPhaseRuns(idea.id);
  const scriptingRun = phaseRuns.find((item) => item.phase === 'scripting');
  const shortsRun = phaseRuns.find((item) => item.phase === 'shorts');
  const productionRun = phaseRuns.find((item) => item.phase === 'production');
  const repurposingRun = phaseRuns.find((item) => item.phase === 'repurposing');
  const repurposingAiRun = getIdeaAiRuns(idea.id).find((item) => item.phase === 'repurposing');
  const canRunRepurposing = ['approved', 'skipped'].includes(scriptingRun?.status ?? '') && ['approved', 'skipped'].includes(shortsRun?.status ?? '') && ['approved', 'skipped'].includes(productionRun?.status ?? '');
  const isRunning = runningPhase?.ideaId === idea.id && runningPhase.phase === 'repurposing';
  const isComplete = repurposingRun?.status === 'approved';

  const assetReadiness = repurposingArtifact ? extractSection(repurposingArtifact.content, 'Asset Readiness Check', 'Run Repurposing to generate the asset readiness checklist.') : 'Run Repurposing to generate the asset readiness checklist.';
  const calendar = repurposingArtifact ? extractSection(repurposingArtifact.content, 'Two-Week Distribution Calendar', 'The 2-week schedule will appear here.') : 'The 2-week schedule will appear here.';
  const linkedinPosts = repurposingArtifact ? extractSection(repurposingArtifact.content, 'LinkedIn Text Posts', 'LinkedIn drafts will appear here.') : 'LinkedIn drafts will appear here.';
  const exportManifest = repurposingArtifact ? extractSection(repurposingArtifact.content, 'Export Bundle Manifest', 'The export manifest will appear here.') : 'The export manifest will appear here.';

  const markComplete = () => {
    approvePhase(idea.id, 'repurposing');
    router.push(`/ideas/${idea.id}`);
  };

  return (
    <>
      <header className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/10 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <Link href={`/ideas/${idea.id}/phase-4`} className="p-1.5 rounded-md border border-zinc-800 text-zinc-400 bg-zinc-900">←</Link>
          <div className="flex items-center gap-2"><span className="font-mono text-xs text-zinc-500 tracking-wider uppercase">Stage 05 Repurposing</span><span className="text-zinc-700">/</span><span className="font-display font-semibold text-xs text-zinc-200">Export & Distribution Desk</span></div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded border border-zinc-800 bg-zinc-950 p-1 text-[10px] font-mono">
            <button disabled={isRunning} onClick={() => setGenerationMode('mocked')} className={`px-2 py-1 rounded disabled:opacity-50 ${generationMode === 'mocked' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}>Mocked</button>
            <button disabled={isRunning} onClick={() => setGenerationMode('live')} className={`px-2 py-1 rounded disabled:opacity-50 ${generationMode === 'live' ? 'bg-indigo-600 text-white' : 'text-zinc-500'}`}>Live AI</button>
          </div>
          <button onClick={() => canRunRepurposing && void runPhase(idea.id, 'repurposing')} disabled={!canRunRepurposing || isRunning} className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-medium px-4 py-1.5 rounded text-xs transition duration-150">{isRunning ? `Generating ${runningPhase?.mode === 'live' ? 'Live AI' : 'Mocked'}…` : repurposingArtifact ? `Regenerate ${generationMode === 'live' ? 'Live' : 'Mocked'} Repurposing` : `Run ${generationMode === 'live' ? 'Live AI' : 'Mocked'} Repurposing`}</button>
          <button onClick={markComplete} disabled={!repurposingArtifact || isComplete} className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-4 py-1.5 rounded text-xs transition duration-150">{isComplete ? 'Pipeline Complete' : 'Mark Pipeline Complete'}</button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar">
        {isRunning && <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-lg p-4 text-xs text-indigo-200 space-y-2"><div className="flex items-center justify-between"><span className="font-display font-semibold">{runningPhase?.mode === 'live' ? 'Live AI is generating the Phase 5 repurposing bundle…' : 'Mocked generation is running…'}</span><span className="font-mono text-[10px] text-indigo-300">PLEASE WAIT</span></div><div className="h-1.5 bg-zinc-950 rounded overflow-hidden"><div className="h-full w-1/3 bg-indigo-500 rounded animate-pulse"></div></div><p className="text-zinc-400">Buttons are locked to prevent duplicate runs.</p></div>}
        {lastRunError && <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-4 text-xs text-rose-200 flex items-start justify-between gap-3"><span>{lastRunError}</span><button onClick={clearRunError} className="font-mono text-[10px] text-rose-300 underline">Dismiss</button></div>}
        {!canRunRepurposing && <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-xs text-amber-200">Repurposing is locked until Scripting, Shorts, and Production are approved or explicitly skipped.</div>}
        {isComplete && <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 text-xs text-emerald-200 flex items-center justify-between gap-3"><span>Pipeline marked complete. Repurposing artifact and provenance are persisted.</span><Link href={`/ideas/${idea.id}`} className="font-mono text-[10px] text-emerald-300 underline">View workspace</Link></div>}

        <section className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3"><h3 className="font-display font-bold text-sm text-white">Prior Context</h3><div className="text-xs text-zinc-300 space-y-2"><div><span className="text-zinc-500">Strategy:</span> {strategyArtifact?.title ?? 'Not available'}</div><div><span className="text-zinc-500">Packaging:</span> {packagingArtifact?.title ?? 'Not available'}</div><div><span className="text-zinc-500">Script:</span> {scriptingArtifact?.title ?? 'Not available'}</div><div><span className="text-zinc-500">Shorts:</span> {shortsArtifact?.title ?? 'Not available'}</div><div><span className="text-zinc-500">Production:</span> {productionArtifact?.title ?? 'Not available'}</div></div></div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3"><h3 className="font-display font-bold text-sm text-white">Run Status</h3><div className="text-xs text-zinc-300 space-y-2"><div><span className="text-zinc-500">Phase status:</span> {repurposingRun?.status ?? 'draft'}</div><div><span className="text-zinc-500">Attempts:</span> {repurposingRun?.attempt ?? 0}</div><div><span className="text-zinc-500">Versions:</span> {repurposingArtifacts.length}</div><div><span className="text-zinc-500">Mode:</span> {generationMode}</div></div></div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3"><h3 className="font-display font-bold text-sm text-white">Export Readiness</h3><div className="text-xs text-zinc-300 space-y-2"><div>Main video + six Shorts handoff.</div><div>LinkedIn text post drafts included.</div><div><span className="text-zinc-500">Artifact:</span> {repurposingArtifact ? `v${repurposingArtifact.version}` : 'No run yet'}</div></div></div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-3"><h3 className="font-display font-bold text-sm text-white">Provenance Snapshot</h3><div className="text-xs text-zinc-300 space-y-2"><div><span className="text-zinc-500">Provider:</span> {repurposingAiRun?.provider ?? 'n/a'}</div><div><span className="text-zinc-500">Model:</span> {repurposingAiRun?.model ?? 'n/a'}</div><div><span className="text-zinc-500">Docs:</span> {repurposingAiRun?.docsRead.length ?? 0}</div><div><span className="text-zinc-500">Evidence:</span> {repurposingAiRun?.evidenceIds.length ?? 0}</div></div></div>
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><div className="flex items-center justify-between border-b border-zinc-800/80 pb-3"><h3 className="font-display font-bold text-sm text-white">Latest Repurposing Artifact</h3><span className="font-mono text-[9px] bg-zinc-950 text-zinc-500 border border-zinc-800 px-2 py-0.5 rounded">{repurposingArtifact ? `v${repurposingArtifact.version}` : 'NO RUN YET'}</span></div>{repurposingArtifact ? <pre className="whitespace-pre-wrap text-xs text-zinc-200 font-sans leading-relaxed bg-zinc-950 border border-zinc-800 rounded p-4 min-h-[420px] overflow-y-auto custom-scrollbar">{repurposingArtifact.content}</pre> : <div className="p-4 border border-dashed border-zinc-800 rounded text-center text-zinc-500 text-xs">Run Phase 5 to generate a persisted repurposing artifact.</div>}</div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><h3 className="font-display font-bold text-sm text-white pb-3 border-b border-zinc-800/80">Provenance</h3>{repurposingAiRun ? <div className="space-y-3 text-xs text-zinc-300"><div>Provider: <span className="text-indigo-300">{repurposingAiRun.provider}</span></div><div>Model: <span className="text-indigo-300">{repurposingAiRun.model}</span></div><div>Docs read: <span className="text-emerald-300">{repurposingAiRun.docsRead.length}</span></div><div>Evidence used: <span className="text-emerald-300">{repurposingAiRun.evidenceIds.length}</span></div><div>Approval status: <span className="text-emerald-300">{repurposingAiRun.approvalStatus}</span></div><div className="pt-2 border-t border-zinc-800"><div className="font-mono text-[10px] text-zinc-500 uppercase mb-2">Document URIs</div><ul className="space-y-1">{repurposingAiRun.docsRead.map((doc) => <li key={doc} className="break-all text-zinc-400">{doc}</li>)}</ul></div></div> : <div className="text-xs text-zinc-500">No AI run logged yet.</div>}</div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5"><h3 className="font-display font-bold text-sm text-white mb-3">Asset Readiness</h3><pre className="whitespace-pre-wrap text-[11px] text-zinc-300 leading-relaxed">{assetReadiness}</pre></div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5"><h3 className="font-display font-bold text-sm text-white mb-3">2-Week Calendar</h3><pre className="whitespace-pre-wrap text-[11px] text-zinc-300 leading-relaxed">{calendar}</pre></div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5"><h3 className="font-display font-bold text-sm text-white mb-3">LinkedIn Posts</h3><pre className="whitespace-pre-wrap text-[11px] text-zinc-300 leading-relaxed">{linkedinPosts}</pre></div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5"><h3 className="font-display font-bold text-sm text-white mb-3">Export Manifest</h3><pre className="whitespace-pre-wrap text-[11px] text-zinc-300 leading-relaxed">{exportManifest}</pre></div>
        </section>
      </div>
    </>
  );
}
