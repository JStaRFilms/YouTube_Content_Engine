'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAppState } from '@/components/app-state-provider';
import type { YouTubePipelinePhase } from '@/lib/domain/workflow';

const boardPhases: { phase: YouTubePipelinePhase; label: string }[] = [
  { phase: 'strategy', label: '01 Strategy' },
  { phase: 'packaging', label: '02 Packaging' },
  { phase: 'scripting', label: '03 Scripting' },
  { phase: 'shorts', label: '3.5 Shorts' },
  { phase: 'production', label: '04 Production' },
  { phase: 'repurposing', label: '05 Repurposed' },
];

export default function DashboardPage() {
  const router = useRouter();
  const { state, createIdea, setSelectedIdeaId, getIdeaEvidence, getIdeaPhaseRuns } = useAppState();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [hypothesis, setHypothesis] = useState('');

  const submit = () => {
    if (!title.trim() || !summary.trim() || !hypothesis.trim()) return;
    const idea = createIdea({ title: title.trim(), summary: summary.trim(), hypothesis: hypothesis.trim() });
    setSelectedIdeaId(idea.id);
    setOpen(false);
    setTitle('');
    setSummary('');
    setHypothesis('');
    router.push(`/ideas/${idea.id}/phase-1`);
  };

  return (
    <>
      <header className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/10 backdrop-blur-md sticky top-0 z-40">
        <div className="flex items-center gap-2"><span className="font-mono text-xs text-zinc-500 tracking-wider uppercase">{state.channel.name}</span><span className="text-zinc-700">/</span><span className="font-display font-semibold text-xs text-zinc-200">Creator Control Desk</span></div>
        <button onClick={() => setOpen(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded text-xs transition duration-150">Submit Content Idea</button>
      </header>
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg space-y-1"><span className="font-mono text-[10px] uppercase text-zinc-500">ACTIVE PROJECTS</span><p className="font-display font-extrabold text-2xl text-white">{state.ideas.length}</p></div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg space-y-1"><span className="font-mono text-[10px] uppercase text-zinc-500">PHASE 1 APPROVED</span><p className="font-display font-extrabold text-2xl text-white">{state.phaseRuns.filter((run) => run.phase === 'strategy' && run.status === 'approved').length}</p></div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg space-y-1"><span className="font-mono text-[10px] uppercase text-zinc-500">EVIDENCE ATTACHED</span><p className="font-display font-extrabold text-2xl text-emerald-400">{state.evidences.length}</p></div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg space-y-1"><span className="font-mono text-[10px] uppercase text-indigo-400">LOCAL STORE</span><p className="font-display font-extrabold text-2xl text-white">READY</p></div>
        </section>

        <section className="space-y-3">
          <div className="flex justify-between items-center"><h2 className="font-display font-bold text-sm text-zinc-300">Production Pipeline Board</h2><span className="font-mono text-[10px] bg-zinc-900 text-zinc-500 border border-zinc-800 px-2 py-0.5 rounded">BUILD-005 VERTICAL SLICE</span></div>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 overflow-x-auto pb-4 custom-scrollbar">
            {boardPhases.map(({ phase, label }) => {
              const ideas = state.ideas.filter((idea) => idea.currentPhase === phase);
              return (
                <div key={phase} className="bg-zinc-900/40 border border-zinc-800/80 rounded-lg p-3 min-w-[200px] space-y-3">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2"><span className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{label}</span><span className="font-mono text-[10px] bg-zinc-900 px-1.5 py-0.2 rounded border border-zinc-800">{ideas.length}</span></div>
                  <div className="space-y-2">
                    {ideas.length === 0 ? <div className="h-24 border border-dashed border-zinc-800 rounded flex items-center justify-center"><span className="font-mono text-[10px] text-zinc-600">No projects here</span></div> : ideas.map((idea) => {
                      const evidence = getIdeaEvidence(idea.id);
                      const strategyRun = getIdeaPhaseRuns(idea.id).find((run) => run.phase === 'strategy');
                      const hasGap = strategyRun?.missingEvidenceWarnings.length;
                      const tone = phase === 'strategy' && hasGap ? 'amber' : phase === 'packaging' ? 'emerald' : 'indigo';
                      return (
                        <Link key={idea.id} href={phase === 'strategy' ? `/ideas/${idea.id}/phase-1` : phase === 'packaging' ? `/ideas/${idea.id}/phase-2` : `/ideas/${idea.id}`} onClick={() => setSelectedIdeaId(idea.id)} className="block bg-zinc-900 border border-zinc-800 rounded p-3 hover:border-zinc-700 transition relative overflow-hidden group">
                          <span className={`absolute top-0 left-0 bottom-0 w-1 ${tone === 'amber' ? 'bg-amber-500' : tone === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-500'}`}></span>
                          <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500"><span>ID: #{idea.id.slice(-4)}</span><span className={tone === 'amber' ? 'text-amber-400' : tone === 'emerald' ? 'text-emerald-400' : 'text-indigo-400'}>{phase === 'strategy' && hasGap ? 'EVIDENCE GAP' : phase.toUpperCase()}</span></div>
                          <h4 className="font-display font-bold text-xs text-zinc-200 mt-2 group-hover:text-white transition truncate">{idea.title}</h4>
                          <p className="text-[10px] text-zinc-400 mt-1 line-clamp-2">{idea.summary}</p>
                          <p className="text-[9px] text-zinc-500 mt-2">{evidence.length} evidence items attached</p>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className={`${open ? 'flex' : 'hidden'} fixed inset-0 bg-black/60 backdrop-blur-sm z-50 items-center justify-center p-4`}>
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-2xl relative">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 to-indigo-700"></div>
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between"><h3 className="font-display font-bold text-sm text-white">Submit New Content Idea</h3><button onClick={() => setOpen(false)} className="text-zinc-500 hover:text-zinc-300">✕</button></div>
          <div className="p-6 space-y-4">
            <div className="space-y-2"><label className="block text-xs font-semibold text-zinc-300">Initial Topic Hypothesis</label><input value={title} onChange={(e) => setTitle(e.target.value)} type="text" className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-100" /></div>
            <div className="space-y-2"><label className="block text-xs font-semibold text-zinc-300">Goal of this video</label><textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-100 resize-none" /></div>
            <div className="space-y-2"><label className="block text-xs font-semibold text-zinc-300">Hypothesis / angle</label><textarea value={hypothesis} onChange={(e) => setHypothesis(e.target.value)} rows={2} className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-100 resize-none" /></div>
          </div>
          <div className="p-4 bg-zinc-950 border-t border-zinc-800 flex justify-end gap-3"><button onClick={() => setOpen(false)} className="px-4 py-2 border border-zinc-800 text-zinc-400 bg-zinc-900 rounded text-xs">Cancel</button><button onClick={submit} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded text-xs transition">Create Project</button></div>
        </div>
      </div>
    </>
  );
}
