import Link from 'next/link';
import { ReactNode } from 'react';
import { primaryNav } from '@/lib/routes';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950 md:flex md:flex-col">
        <div className="flex h-16 items-center justify-between border-b border-zinc-800 px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-600 font-display text-xs font-extrabold text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]">YT</div>
            <span className="bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text font-display text-sm font-bold tracking-wide text-transparent">CONTENT ENGINE</span>
          </div>
          <span className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 font-mono text-[9px] text-zinc-500">v0.1</span>
        </div>

        <div className="border-b border-zinc-800/60 bg-zinc-900/30 p-4">
          <Link href="/profile" className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900 p-2 transition hover:border-zinc-700">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/20 font-display font-bold text-emerald-400">J</div>
            <div className="min-w-0 flex-1">
              <h4 className="truncate text-xs font-medium text-zinc-200">JStaRFilms Dev</h4>
              <p className="truncate font-mono text-[10px] text-zinc-500">12.4k subscribers</p>
            </div>
          </Link>
        </div>

        <nav className="custom-scrollbar flex-1 space-y-1 overflow-y-auto px-4 py-4">
          {primaryNav.map((item) => (
            <Link key={item.href} href={item.href} className="block rounded-md px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900/50 hover:text-zinc-200">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-2.5 border-t border-zinc-800 bg-zinc-950 p-4">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="font-mono text-[10px] text-zinc-400">API Harness Connected</span>
        </div>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-900/10 px-6 backdrop-blur-md">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-400">Build Foundation</p>
            <h1 className="font-display text-sm font-semibold text-zinc-200">Noir Creator Console</h1>
          </div>
          <Link href="/dashboard" className="rounded border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 font-mono text-[10px] text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200">
            Open dashboard
          </Link>
        </header>
        <main className="custom-scrollbar flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
