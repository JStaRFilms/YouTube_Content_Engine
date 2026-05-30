'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAppState } from '@/components/app-state-provider';
import type { EvidenceKind } from '@/lib/domain/workflow';

const kinds: { label: string; value: EvidenceKind }[] = [
  { label: 'YT_DEMAND', value: 'youtube_demand' },
  { label: 'OUTLIER_PROOF', value: 'competitor_outlier' },
  { label: 'TREND_SEARCH', value: 'trend_validation' },
  { label: 'MANUAL_TXT', value: 'manual_note' },
];

export default function IntakePage() {
  const { state, activeIdea, isHydrated, addEvidence, setSelectedIdeaId } = useAppState();
  const [ideaId, setIdeaId] = useState(activeIdea?.id ?? state.ideas[0]?.id ?? '');
  const [kind, setKind] = useState<EvidenceKind>('youtube_demand');
  const [title, setTitle] = useState('');
  const [sourceLabel, setSourceLabel] = useState('Manual intake');
  const [sourceUrl, setSourceUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isHydrated || ideaId) return;
    const defaultIdeaId = activeIdea?.id ?? state.ideas[0]?.id ?? '';
    if (defaultIdeaId) setIdeaId(defaultIdeaId);
  }, [activeIdea?.id, ideaId, isHydrated, state.ideas]);

  const submit = () => {
    const missing = [
      !ideaId ? 'project idea' : '',
      !title.trim() ? 'evidence title' : '',
      !summary.trim() ? 'summary / raw notes' : '',
    ].filter(Boolean);

    if (missing.length > 0) {
      setFormError(`Complete the required fields before attaching evidence: ${missing.join(', ')}.`);
      return;
    }

    addEvidence({ ideaId, kind, title: title.trim(), sourceLabel: sourceLabel.trim() || 'Manual intake', sourceUrl: sourceUrl.trim() || undefined, summary: summary.trim() });
    setSelectedIdeaId(ideaId);
    setFormError('Evidence attached. Add the next source or return to Phase 1.');
    setTitle('');
    setSourceUrl('');
    setSummary('');
  };

  return <><header className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/10 backdrop-blur-md sticky top-0 z-40"><div className="flex items-center gap-2"><span className="font-mono text-xs text-zinc-500 tracking-wider uppercase">Ingestion Panel</span><span className="text-zinc-700">/</span><span className="font-display font-semibold text-xs text-zinc-200">Unified Grounding Intake</span></div><button onClick={submit} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-1.5 rounded text-xs">Attach Manual Evidence</button></header><div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar"><section className="max-w-3xl space-y-1"><h1 className="font-display font-extrabold text-2xl text-white tracking-tight">Research & Evidence Intake Desk</h1><p className="text-zinc-400 text-xs font-light">Supply the structured grounding inlets required to satisfy the 3-Source Evidence Model.</p></section><section className="grid grid-cols-1 md:grid-cols-3 gap-8"><div className="md:col-span-2 space-y-6"><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4">{formError && <div className={`rounded border px-3 py-2 text-xs ${formError.startsWith('Evidence attached') ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-300'}`}>{formError}</div>}<div className="space-y-2"><label className="block text-xs font-semibold text-zinc-300">Map Ingested Evidence to Project Idea <span className="text-amber-400">*</span></label><select value={ideaId} onChange={(e) => { setIdeaId(e.target.value); if (formError) setFormError(''); }} className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-300">{state.ideas.length === 0 ? <option value="">Create an idea first</option> : state.ideas.map((idea) => <option key={idea.id} value={idea.id}>{idea.title}</option>)}</select></div><div className="space-y-2"><label className="block text-xs font-semibold text-zinc-300">Evidence Category Type</label><div className="grid grid-cols-2 md:grid-cols-4 gap-2 font-mono text-[10px]">{kinds.map((item) => <button key={item.value} type="button" onClick={() => setKind(item.value)} className={`p-2 border rounded flex items-center gap-1.5 justify-center ${kind === item.value ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300' : 'border-zinc-800 bg-zinc-950/40 text-zinc-400'}`}>{item.label}</button>)}</div></div><input value={title} onChange={(e) => { setTitle(e.target.value); if (formError) setFormError(''); }} type="text" placeholder="Evidence title *" aria-invalid={formError.includes('evidence title')} className={`w-full bg-zinc-950 border rounded px-3 py-2 text-xs text-zinc-100 ${formError.includes('evidence title') ? 'border-amber-500/60' : 'border-zinc-800'}`}/><input value={sourceLabel} onChange={(e) => setSourceLabel(e.target.value)} type="text" placeholder="Source label" className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-100"/><input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} type="text" placeholder="e.g. https://www.youtube.com/watch?v=..." className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-100"/><textarea value={summary} onChange={(e) => { setSummary(e.target.value); if (formError) setFormError(''); }} rows={4} placeholder="Paste raw text notes or transcript copy *" aria-invalid={formError.includes('summary')} className={`w-full bg-zinc-950 border rounded px-3 py-2 text-xs text-zinc-100 font-mono resize-none ${formError.includes('summary') ? 'border-amber-500/60' : 'border-zinc-800'}`}/></div><div className="border-2 border-dashed border-zinc-800 bg-zinc-900/10 rounded-lg p-10 text-center text-zinc-400">Drop strategic reference PDFs or raw data logs here<br/><span className="font-mono text-[10px]">Mocked for BUILD-005: use the fields above.</span></div></div><div className="space-y-6"><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-4"><h3 className="font-display font-bold text-sm text-white pb-3 border-b border-zinc-800/80">3-Source Grounding Rules</h3><ol className="list-decimal pl-4 space-y-2 font-mono text-[10px] text-zinc-500"><li>YT_DEMAND</li><li>OUTLIER_PROOF</li><li>TREND_SEARCH</li></ol></div><div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 space-y-3"><h3 className="font-display font-bold text-sm text-white">Current evidence</h3>{activeIdea ? state.evidences.filter((item) => item.ideaId === activeIdea.id).slice(0, 5).map((item) => <Link key={item.id} href={`/ideas/${activeIdea.id}/phase-1`} className="block p-3 bg-zinc-950 border border-zinc-800 rounded"><div className="font-mono text-[9px] text-zinc-500 uppercase">{item.kind}</div><div className="font-display font-semibold text-xs text-zinc-200 mt-1">{item.title}</div></Link>) : <p className="text-xs text-zinc-500">No active idea selected.</p>}</div></div></section></div></>;
}
