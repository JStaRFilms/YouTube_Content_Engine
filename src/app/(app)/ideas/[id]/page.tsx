'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAppState } from '@/components/app-state-provider';

function phaseHref(id: string, phase: string) {
  if (phase === 'strategy') return `/ideas/${id}/phase-1`;
  if (phase === 'packaging') return `/ideas/${id}/phase-2`;
  if (phase === 'scripting') return `/ideas/${id}/phase-3`;
  if (phase === 'shorts') return `/ideas/${id}/shorts`;
  if (phase === 'production') return `/ideas/${id}/phase-4`;
  if (phase === 'repurposing') return `/ideas/${id}/phase-5`;
  return `/ideas/${id}`;
}

export default function IdeaWorkspacePage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { state, isHydrated, setSelectedIdeaId, getIdeaArtifacts, getIdeaEvidence, getIdeaAiRuns, getIdeaPhaseRuns } = useAppState();
  const idea = state.ideas.find((item) => item.id === id) ?? null;

  useEffect(() => {
    if (idea) setSelectedIdeaId(idea.id);
  }, [idea?.id, setSelectedIdeaId]);

  if (!isHydrated) {
    return <div className="p-8 text-zinc-300">Loading idea workspace…</div>;
  }

  if (!idea) {
    return <div className="p-8 text-zinc-300">Idea not found. <Link href="/dashboard" className="text-indigo-400">Return to dashboard</Link></div>;
  }

  const evidence = getIdeaEvidence(idea.id);
  const artifacts = getIdeaArtifacts(idea.id);
  const runs = getIdeaAiRuns(idea.id);
  const phaseRuns = getIdeaPhaseRuns(idea.id);
  const strategyRun = phaseRuns.find((run) => run.phase === 'strategy');

  return <><header className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/10 backdrop-blur-md sticky top-0 z-40"><div className="flex items-center gap-4"><Link href="/dashboard" className="p-1.5 rounded-md border border-zinc-800 text-zinc-400 hover:text-zinc-200 bg-zinc-900">←</Link><div className="flex items-center gap-2"><span className="font-mono text-xs text-zinc-500 tracking-wider uppercase">Project ID: #{idea.id.slice(-4)}</span><span className="text-zinc-700">/</span><span className="font-display font-semibold text-xs text-zinc-200">Main Concept Workspace</span></div></div><div className="flex items-center gap-3"><Link href={idea.currentPhase === 'strategy' ? `/ideas/${idea.id}/phase-1` : `/ideas/${idea.id}/phase-2`} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-1.5 rounded text-xs">Resume {idea.currentPhase === 'strategy' ? 'Strategy (P1)' : 'Packaging (P2)'}</Link></div></header><div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar"><section className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-6"><div><div className="flex items-center gap-3"><span className={`font-mono text-[9px] px-2 py-0.5 rounded font-semibold uppercase border ${idea.currentPhase === 'packaging' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>{idea.currentPhase.toUpperCase()} ACTIVE</span><span className="text-zinc-500 font-mono text-[10px]">Updated {new Date(idea.updatedAt).toLocaleString()}</span></div><h1 className="font-display font-extrabold text-2xl md:text-3xl text-white tracking-tight leading-tight mt-2">{idea.title}</h1><p className="text-zinc-400 text-xs font-light max-w-2xl mt-2">{idea.summary}</p></div><div className="border-t border-zinc-800/80 pt-6"><h3 className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest font-semibold pb-3">Structured Pipeline State</h3><div className="flex flex-col md:flex-row items-center gap-4 md:gap-2">{phaseRuns.map((run, index) => <Link key={run.id} href={phaseHref(idea.id, run.phase)} className={`flex-1 w-full p-3 rounded flex items-center gap-3 ${run.status === 'approved' ? 'bg-zinc-950 border border-emerald-500/30' : run.phase === idea.currentPhase ? 'bg-indigo-950/20 border border-indigo-500/40' : run.status === 'blocked' ? 'bg-zinc-950/20 border border-zinc-900 opacity-60' : 'bg-zinc-950/40 border border-zinc-900'}`}><div className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-bold text-xs ${run.status === 'approved' ? 'bg-emerald-500/10 border border-emerald-500 text-emerald-400' : run.phase === idea.currentPhase ? 'bg-indigo-500/20 border border-indigo-400 text-indigo-400' : 'bg-zinc-900 border border-zinc-800 text-zinc-500'}`}>{index === 3 ? '3.5' : `0${index + 1}`}</div><div><h4 className="font-semibold text-xs text-zinc-200 leading-tight">{run.phase}</h4><span className={`font-mono text-[9px] ${run.status === 'approved' ? 'text-emerald-400' : run.phase === idea.currentPhase ? 'text-indigo-400' : 'text-zinc-500'}`}>{run.status.toUpperCase()}</span></div></Link>)}</div></div></section><section className="grid grid-cols-1 md:grid-cols-3 gap-8"><div className="md:col-span-2 space-y-6"><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><div className="flex justify-between items-center pb-3 border-b border-zinc-800/80"><h3 className="font-display font-bold text-sm text-white">Ingested Research Evidence</h3><span className={`font-mono text-[9px] px-2 py-0.5 rounded font-semibold uppercase border ${strategyRun?.missingEvidenceWarnings.length ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>{evidence.length} EVIDENCE ITEMS</span></div>{evidence.length === 0 ? <div className="p-3 bg-zinc-950 border border-zinc-800 rounded text-xs text-zinc-500">No evidence attached yet. Use intake to attach manual evidence.</div> : evidence.map((item) => <div key={item.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded flex items-start justify-between"><div><span className="font-mono text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.2 rounded font-semibold uppercase">{item.kind}</span><h4 className="font-display font-semibold text-xs text-zinc-200 mt-1">{item.title}</h4><p className="font-mono text-[9px] text-zinc-500 mt-0.5">{item.summary}</p></div><Link href="/intake" className="text-zinc-500 font-mono text-[10px]">VIEW</Link></div>)}<Link href="/intake" className="w-full border border-dashed border-zinc-800 hover:border-zinc-700 transition py-2.5 text-center text-xs text-zinc-400 font-mono flex items-center justify-center gap-1.5 rounded bg-zinc-950/20 mt-2">ATTACH ADDITIONAL GROUNDING EVIDENCE</Link></div><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><h3 className="font-display font-bold text-sm text-zinc-300 pb-3 border-b border-zinc-800/80 flex justify-between items-center"><span>Orchestration Run Logs</span><span className="font-mono text-[10px] text-zinc-500">{runs.length} runs stored</span></h3>{runs.length === 0 ? <div className="text-xs text-zinc-500">No AI runs yet.</div> : runs.map((run) => <div key={run.id} className="p-3 bg-zinc-950 border border-zinc-800 rounded space-y-2 font-mono text-[10px]"><div className="flex justify-between items-center"><span className="text-zinc-300 font-semibold">{run.phase.toUpperCase()} run</span><span className="text-emerald-400 font-bold">[{run.approvalStatus.toUpperCase()}]</span></div><p className="text-zinc-500">Model: {run.model} | Docs: {run.docsRead.length} | Evidence: {run.evidenceIds.length}</p><p className="text-zinc-600">Output: {run.outputSummary}</p><div className="text-[9px] text-zinc-600">Timestamp: {run.startedAt}</div></div>)}</div></div><div className="space-y-6"><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><h3 className="font-display font-bold text-sm text-white pb-3 border-b border-zinc-800/80">Completed Artifacts</h3>{artifacts.length === 0 ? <div className="p-4 border border-dashed border-zinc-800 rounded text-center"><p className="font-display font-semibold text-xs text-zinc-500">No generated artifacts yet</p></div> : artifacts.map((artifact) => <div key={artifact.id} className="p-3 bg-zinc-950 border border-emerald-500/30 rounded"><span className="font-mono text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.2 rounded font-semibold uppercase">{artifact.phase} v{artifact.version}</span><h4 className="font-display font-semibold text-xs text-zinc-200 mt-1">{artifact.title}</h4><p className="font-mono text-[9px] text-zinc-500 mt-0.5">{artifact.citations.length} citations</p></div>)}</div></div></section></div></>;
}
