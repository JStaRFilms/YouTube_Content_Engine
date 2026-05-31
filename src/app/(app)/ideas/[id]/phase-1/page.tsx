'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useAppState } from '@/components/app-state-provider';
import { evaluatePhaseReadiness } from '@/lib/domain/workflow';

const evidenceChecklist = [
  { label: 'YouTube Demand proof', kind: 'youtube_demand' },
  { label: 'Competitor Outlier Proof', kind: 'competitor_outlier' },
  { label: 'Trend & Search Validation', kind: 'trend_validation' },
] as const;

export default function Phase1Page() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;
  const { state, isHydrated, setSelectedIdeaId, getIdeaEvidence, getIdeaArtifacts, getIdeaAiRuns, getIdeaPhaseRuns, runPhase, approvePhase, skipPhase } = useAppState();
  const idea = state.ideas.find((item) => item.id === id) ?? null;
  const [skipReason, setSkipReason] = useState('');
  const evidence = idea ? getIdeaEvidence(idea.id) : [];
  const artifacts = idea ? getIdeaArtifacts(idea.id).filter((item) => item.phase === 'strategy') : [];
  const run = idea ? getIdeaPhaseRuns(idea.id).find((item) => item.phase === 'strategy') : null;
  const aiRun = idea ? getIdeaAiRuns(idea.id).find((item) => item.phase === 'strategy') : null;
  const readiness = useMemo(() => evaluatePhaseReadiness('strategy', ['channelProfile', 'ideaHypothesis'], evidence), [evidence]);

  useEffect(() => {
    if (idea) setSelectedIdeaId(idea.id);
  }, [idea?.id, setSelectedIdeaId]);

  if (!isHydrated) return <div className="p-8 text-zinc-300">Loading strategy workspace…</div>;

  if (!idea) return <div className="p-8 text-zinc-300">Idea not found. <Link href="/dashboard" className="text-indigo-400">Return to dashboard</Link></div>;

  const confidence = Math.max(3, Math.min(10, Number((10 - readiness.missingEvidenceKinds.length * 1.6).toFixed(1))));
  const latestArtifact = artifacts[0];
  const canApproveOrAdvance = Boolean(latestArtifact) || run?.status === 'approved' || run?.status === 'skipped';
  const advanceToPhase2 = () => {
    approvePhase(idea.id, 'strategy');
    router.push(`/ideas/${idea.id}/phase-2`);
  };

  const skipWithReason = () => {
    skipPhase(idea.id, 'strategy', {
      code: 'user_override',
      detail: skipReason.trim() || 'User chose to skip Phase 1 strategy validation from the UI.',
    });
    router.push(`/ideas/${idea.id}/phase-2`);
  };

  return <><header className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/10 backdrop-blur-md sticky top-0 z-40"><div className="flex items-center gap-4"><Link href={`/ideas/${idea.id}`} className="p-1.5 rounded-md border border-zinc-800 text-zinc-400 hover:text-zinc-200 bg-zinc-900">←</Link><div className="flex items-center gap-2"><span className="font-mono text-xs text-zinc-500 tracking-wider uppercase">Stage 01 Strategy</span><span className="text-zinc-700">/</span><span className="font-display font-semibold text-xs text-zinc-200">Grounded Angle Builder</span></div></div><div className="flex items-center gap-2"><button onClick={skipWithReason} className="border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 bg-zinc-900 px-3.5 py-1.5 rounded text-xs transition duration-150 font-semibold font-mono">Skip Phase</button><button onClick={advanceToPhase2} disabled={!canApproveOrAdvance} className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium px-4 py-1.5 rounded text-xs transition duration-150">Approve & Advance</button></div></header><div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar">{readiness.missingEvidenceKinds.length > 0 && <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 flex items-start gap-3 relative overflow-hidden"><div className="space-y-1"><h4 className="font-display font-bold text-xs text-white">Strategy Stage: Incomplete Evidence Inlets</h4><p className="text-[11px] text-zinc-400 leading-normal font-light max-w-2xl">You are running the Strategist Engine with visible evidence gaps. Missing: <strong>{readiness.missingEvidenceKinds.join(', ')}</strong>.</p><div className="flex items-center gap-3 pt-2"><Link href="/intake" className="text-amber-400 hover:text-amber-300 font-mono text-[10px] font-semibold underline">Attach missing evidence</Link><span className="text-zinc-700">|</span><span className="text-zinc-500 font-mono text-[10px]">Skip controls remain available below</span></div></div></div>}<section className="grid grid-cols-1 md:grid-cols-3 gap-6"><div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><div className="flex justify-between items-center pb-3 border-b border-zinc-800/80"><h3 className="font-display font-bold text-sm text-white">3-Source Evidence Validation Checklist</h3><span className="font-mono text-[9px] bg-zinc-950 text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded">{3 - readiness.missingEvidenceKinds.length} / 3 COMPLETED</span></div>{evidenceChecklist.map((item) => { const complete = evidence.some((e) => e.kind === item.kind); return <div key={item.kind} className={`flex items-start gap-3 p-3 bg-zinc-950 border border-zinc-800 rounded ${complete ? '' : 'opacity-60'}`}><input type="checkbox" checked={complete} readOnly className="mt-0.5 accent-emerald-500"/><div className="min-w-0 flex-1"><h4 className="font-display font-semibold text-xs text-zinc-200">{item.label}</h4><p className="font-mono text-[9px] text-zinc-500">{complete ? evidence.find((e) => e.kind === item.kind)?.title : 'Missing evidence for this required inlet.'}</p></div><span className={`font-mono text-[8px] px-1.5 py-0.2 rounded font-semibold ${complete ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>{complete ? 'VALIDATED' : 'MISSING'}</span></div>; })}</div><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col justify-between"><span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">GROUNDING RATING</span><div className="my-6 space-y-2"><div className="flex justify-between items-baseline font-mono"><span className="text-3xl font-display font-extrabold text-amber-400">{confidence} <span className="text-xs text-zinc-600">/ 10</span></span><span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.2 rounded">{readiness.missingEvidenceKinds.length ? 'MEDIUM CONFIDENCE' : 'HIGH CONFIDENCE'}</span></div><div className="w-full bg-zinc-950 rounded-full h-2 overflow-hidden border border-zinc-800"><div className="bg-amber-400 h-2 rounded-full" style={{ width: `${confidence * 10}%` }}></div></div></div><p className="text-[10px] text-zinc-500 leading-normal font-sans font-light">Add the missing evidence or override with skip controls if you knowingly want to proceed with lower confidence.</p></div></section><section className="grid grid-cols-1 md:grid-cols-3 gap-8"><div className="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-5"><div className="flex justify-between items-center pb-3 border-b border-zinc-800/80"><h3 className="font-display font-bold text-sm text-white">AI Strategist Angle Brief</h3><button onClick={() => runPhase(idea.id, 'strategy')} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3.5 py-1.5 rounded text-xs transition duration-150">{latestArtifact ? 'Regenerate Angle' : 'Run Mocked Phase 1'}</button></div>{latestArtifact ? <div className="space-y-4"><div className="p-3 bg-zinc-950 border border-zinc-800 rounded"><div className="font-mono text-[9px] text-zinc-500">Artifact version v{latestArtifact.version}</div><pre className="whitespace-pre-wrap text-xs text-zinc-200 mt-2 font-sans leading-relaxed">{latestArtifact.content}</pre></div>{aiRun && <div className="p-3 bg-zinc-950 border border-zinc-800 rounded text-xs text-zinc-300"><div className="font-mono text-[9px] text-indigo-400 uppercase">Provenance</div><div className="mt-2">Docs read: {aiRun.docsRead.length}</div><div>Evidence used: {aiRun.evidenceIds.length}</div><div>Approval status: {aiRun.approvalStatus}</div></div>}</div> : <div className="p-4 border border-dashed border-zinc-800 rounded text-center text-zinc-500 text-xs">Run the mocked strategist to generate a phase artifact with provenance and versioning.</div>}</div><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4 flex flex-col justify-between"><div><div className="flex justify-between items-center pb-3 border-b border-zinc-800/80"><h3 className="font-display font-bold text-sm text-rose-400">Skip Controls</h3><span className="font-mono text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded font-semibold">VISIBLE</span></div><div className="space-y-4 pt-4 text-xs font-sans leading-normal font-light text-zinc-300"><p>Skipping this phase records missing evidence and allows Phase 2 to proceed with explicit warnings. A reason is helpful but no longer required.</p>{run?.status && <p className="text-zinc-500">Current Phase 1 status: <span className="text-zinc-300 font-mono">{run.status}</span></p>}{run?.skipReason && <p className="text-amber-400">Skipped reason recorded: {run.skipReason.detail}</p>}{latestArtifact && <p className="text-emerald-400">Strategy artifact exists. You can approve and advance even if evidence gaps remain.</p>}</div></div><div className="space-y-2 border-t border-zinc-800 pt-4 mt-6"><label className="block text-xs font-semibold text-zinc-400">Reason for skipping or overriding</label><textarea value={skipReason} onChange={(e) => setSkipReason(e.target.value)} rows={3} placeholder="Explain why you are bypassing strategic validation for this idea..." className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-500 transition resize-none"></textarea></div></div></section></div></>;
}
