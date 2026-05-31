'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { useAppState } from '@/components/app-state-provider';
import { appCopy, primaryNav } from '@/lib/mock-data';

function navActive(pathname: string, href: string) {
  if (href === '/dashboard') return pathname === '/dashboard';
  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { activeIdea, state } = useAppState();
  const channelName = state.channel.name || appCopy.channelName;
  const channelInitial = channelName.slice(0, 1).toUpperCase() || appCopy.channelInitial;
  const navItems = primaryNav.map((item) =>
    item.label === 'Idea Workspace'
      ? { ...item, href: activeIdea ? `/ideas/${activeIdea.id}` : '/dashboard', disabled: !activeIdea }
      : { ...item, disabled: false },
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-950 text-zinc-100">
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-zinc-800 bg-zinc-950 flex-shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-zinc-800 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center text-white font-display font-extrabold text-xs tracking-wider shadow-[0_0_10px_rgba(99,102,241,0.5)]">YT</div>
            <span className="font-display font-bold text-sm tracking-wide bg-gradient-to-r from-zinc-100 to-zinc-400 bg-clip-text text-transparent">{appCopy.brand}</span>
          </div>
          <span className="font-mono text-[9px] bg-zinc-900 text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded">{appCopy.version}</span>
        </div>

        <div className="p-4 border-b border-zinc-800/60 bg-zinc-900/30">
          <Link href="/profile" className="flex items-center gap-3 p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center font-display font-bold text-emerald-400">{channelInitial}</div>
            <div className="min-w-0 flex-1">
              <h4 className="font-medium text-xs text-zinc-200 truncate">{channelName}</h4>
              <p className="font-mono text-[10px] text-zinc-500 truncate">{appCopy.subscribers}</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const active = !item.disabled && navActive(pathname, item.href);
            return (
              <Link
                key={`${item.label}-${item.href}`}
                href={item.href}
                className={active ? 'flex items-center gap-3 px-3 py-2 rounded-md bg-zinc-900 text-zinc-100 font-medium text-xs transition border border-zinc-800' : 'flex items-center gap-3 px-3 py-2 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 font-medium text-xs transition'}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800 mt-auto bg-zinc-950 flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-mono text-[10px] text-zinc-400">Local Grounding Store Active</span>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-zinc-950">{children}</main>
    </div>
  );
}
