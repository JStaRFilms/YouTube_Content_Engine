import Link from 'next/link';
import { appRoutes } from '@/lib/routes';

const statusTone = {
  grounded: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  active: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-400',
  warning: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
};

export function FoundationPage({
  eyebrow,
  title,
  description,
  activeLabel,
}: {
  eyebrow: string;
  title: string;
  description: string;
  activeLabel: string;
}) {
  const routeGroups = {
    core: appRoutes.filter((route) => route.group === 'core'),
    phases: appRoutes.filter((route) => route.group === 'phases'),
    system: appRoutes.filter((route) => route.group === 'system'),
  };

  return (
    <div className="space-y-8 p-6 md:p-8">
      <section className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.12),transparent_28%)]" />
        <div className="relative max-w-3xl space-y-4">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-indigo-400">{eyebrow}</span>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">{title}</h2>
          <p className="max-w-2xl text-sm font-light leading-7 text-zinc-400">{description}</p>
          <div className="flex flex-wrap gap-3">
            <span className={`status-badge ${statusTone.active}`}>{activeLabel}</span>
            <span className={`status-badge ${statusTone.grounded}`}>Tailwind token foundation loaded</span>
            <span className={`status-badge ${statusTone.warning}`}>Feature content intentionally deferred</span>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        {[
          ['Core Black', '#09090b', 'bg-zinc-950'],
          ['Console Dark', '#18181b', 'bg-zinc-900'],
          ['AI Assistant', '#6366f1', 'indigo-500'],
          ['Grounded Proof', '#10b981', 'emerald-500'],
        ].map(([label, hex, token]) => (
          <div key={label} className="surface-card p-4">
            <p className="font-mono text-[10px] uppercase tracking-wide text-zinc-500">{label}</p>
            <p className="mt-3 font-display text-lg font-bold text-zinc-100">{token}</p>
            <p className="font-mono text-xs text-zinc-400">{hex}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="surface-card p-6">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="font-display text-sm font-bold text-white">Route scaffold map</h3>
            <span className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-[10px] text-zinc-500">Mockup-aligned paths</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(routeGroups).map(([group, routes]) => (
              <div key={group} className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-500">{group}</p>
                {routes.map((route) => (
                  <Link key={route.href} href={route.href} className="block rounded-lg border border-zinc-800 bg-zinc-950 p-3 transition hover:border-zinc-700">
                    <p className="font-display text-sm font-semibold text-zinc-200">{route.label}</p>
                    <p className="mt-1 text-xs text-zinc-500">{route.description}</p>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-6">
          <div className="mb-4 border-b border-zinc-800 pb-3">
            <h3 className="font-display text-sm font-bold text-white">Foundation notes</h3>
          </div>
          <ul className="space-y-3 text-sm text-zinc-400">
            <li>• Web-first Next.js app shell only.</li>
            <li>• Dark-mode token palette mirrors the approved design system.</li>
            <li>• Reusable sidebar/header shell is shared across pages.</li>
            <li>• Pages exist as placeholders so routed UI can be added incrementally.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
