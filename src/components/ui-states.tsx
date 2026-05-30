import Link from 'next/link';
import { pageStates } from '@/lib/mock-data';

export function EmptyStateCard() {
  return (
    <div className="bg-zinc-900/40 border border-zinc-800 border-dashed rounded-lg p-10 text-center flex flex-col items-center justify-center max-w-xl mx-auto space-y-4">
      <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">!</div>
      <div className="space-y-1">
        <h4 className="font-display font-bold text-sm text-zinc-200">{pageStates.empty.title}</h4>
        <p className="text-xs text-zinc-500 leading-normal max-w-xs font-light mx-auto">{pageStates.empty.description}</p>
      </div>
      <Link href={pageStates.empty.href} className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded text-xs transition duration-150">
        {pageStates.empty.cta}
      </Link>
    </div>
  );
}

export function LoadingStateCard() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 flex flex-col items-center justify-center text-center space-y-3">
      <div className="w-8 h-8 rounded-full border-2 border-t-indigo-500 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
      <div className="space-y-1">
        <span className="block text-xs font-semibold text-zinc-200">{pageStates.loading.title}</span>
        <span className="block font-mono text-[9px] text-zinc-500">{pageStates.loading.description}</span>
      </div>
    </div>
  );
}

export function ErrorStateCard() {
  return (
    <div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-5 flex items-start gap-4 relative overflow-hidden">
      <div className="space-y-1">
        <h4 className="font-display font-bold text-sm text-white">{pageStates.error.title}</h4>
        <p className="text-xs text-zinc-400 leading-normal font-light">{pageStates.error.description}</p>
        <div className="flex items-center gap-3 pt-3">
          <Link href="/settings" className="bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 font-mono text-[10px] font-bold px-3 py-1 rounded transition">ROTATE SCRAPER PROXY</Link>
          <Link href="/intake" className="text-zinc-500 hover:text-zinc-300 font-mono text-[10px]">Supply trend metrics manually instead</Link>
        </div>
      </div>
    </div>
  );
}
