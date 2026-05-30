import Link from 'next/link';
import { ErrorStateCard, LoadingStateCard } from '@/components/ui-states';
import { phaseLinks } from '@/lib/mock-data';

export default function DashboardPage() {
  return (
    <>
      <header className="h-16 border-b border-zinc-800 px-6 flex items-center justify-between bg-zinc-900/10 backdrop-blur-md sticky top-0 z-40"><div className="flex items-center gap-2"><span className="font-mono text-xs text-zinc-500 tracking-wider uppercase">JStaRFilms Dev</span><span className="text-zinc-700">/</span><span className="font-display font-semibold text-xs text-zinc-200">Creator Control Desk</span></div><Link href={phaseLinks.phase1} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded text-xs transition duration-150">Submit Content Idea</Link></header>
      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar">
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">{[['ACTIVE PROJECTS','4','white'],['COMPLETED SCRIPTS','12','white'],['AVG COGNITIVE CTR','9.42%','emerald'],['Ingestion Job','82% Complete','indigo']].map(([label,value,tone])=><div key={label} className="bg-zinc-900 border border-zinc-800 p-4 rounded-lg space-y-1"><span className={`font-mono text-[10px] uppercase ${tone==='indigo'?'text-indigo-400':'text-zinc-500'}`}>{label}</span><p className={`font-display font-extrabold text-2xl ${tone==='emerald'?'text-emerald-400':'text-white'}`}>{value}</p></div>)}</section>
        <section className="space-y-3"><div className="flex justify-between items-center"><h2 className="font-display font-bold text-sm text-zinc-300">Production Pipeline Board</h2><span className="font-mono text-[10px] bg-zinc-900 text-zinc-500 border border-zinc-800 px-2 py-0.5 rounded">6 PHASES CONFORMANCE</span></div><div className="grid grid-cols-1 md:grid-cols-6 gap-4 overflow-x-auto pb-4 custom-scrollbar">
          {[
            ['01 Strategy','1',phaseLinks.phase1,'Vibe Coding with Agent CLI','EVIDENCE GAP','amber'],
            ['02 Packaging','1',phaseLinks.phase2,'Next.js 16 Security Leaks','GROUNDED','emerald'],
            ['03 Scripting','1',phaseLinks.phase3,'Prisma vs Drizzle Benchmarks','APPROVED','emerald'],
            ['3.5 Shorts','1',phaseLinks.shorts,'The 3-Source Validation Model','AI PLANNING','indigo'],
          ].map(([title,count,href,item,status,tone])=><div key={title} className="bg-zinc-900/40 border border-zinc-800/80 rounded-lg p-3 min-w-[200px] space-y-3"><div className="flex justify-between items-center border-b border-zinc-800 pb-2"><span className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider">{title}</span><span className="font-mono text-[10px] bg-zinc-900 px-1.5 py-0.2 rounded border border-zinc-800">{count}</span></div><Link href={href} className="block bg-zinc-900 border border-zinc-800 rounded p-3 hover:border-zinc-700 transition relative overflow-hidden group"><span className={`absolute top-0 left-0 bottom-0 w-1 ${tone==='amber'?'bg-amber-500':tone==='emerald'?'bg-emerald-500':'bg-indigo-500'}`}></span><div className="flex justify-between items-center text-[9px] font-mono text-zinc-500"><span>ID: #4092</span><span className={tone==='amber'?'text-amber-400':tone==='emerald'?'text-emerald-400':'text-indigo-400'}>{status}</span></div><h4 className="font-display font-bold text-xs text-zinc-200 mt-2 group-hover:text-white transition truncate">{item}</h4></Link></div>)}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-lg p-3 min-w-[200px] space-y-3"><div className="flex justify-between items-center border-b border-zinc-800 pb-2"><span className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider">04 Production</span><span className="font-mono text-[10px] bg-zinc-900 px-1.5 py-0.2 rounded border border-zinc-800">0</span></div><div className="h-24 border border-dashed border-zinc-800 rounded flex items-center justify-center"><span className="font-mono text-[10px] text-zinc-600">No projects here</span></div></div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-lg p-3 min-w-[200px] space-y-3"><div className="flex justify-between items-center border-b border-zinc-800 pb-2"><span className="font-mono text-[10px] text-zinc-400 font-bold uppercase tracking-wider">05 Repurposed</span><span className="font-mono text-[10px] bg-zinc-900 px-1.5 py-0.2 rounded border border-zinc-800">0</span></div><div className="h-24 border border-dashed border-zinc-800 rounded flex items-center justify-center"><span className="font-mono text-[10px] text-zinc-600">No projects here</span></div></div>
        </div></section>
        <section className="grid md:grid-cols-2 gap-6"><LoadingStateCard /><ErrorStateCard /></section>
      </div>
    </>
  );
}
