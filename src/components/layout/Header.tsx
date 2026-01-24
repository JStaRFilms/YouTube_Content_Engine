import Link from 'next/link';
import { Bell, Plus } from 'lucide-react';

export default function Header() {
  return (
    <header className="glass-header h-16 flex items-center justify-between px-8 sticky top-0 z-20">
        <h2 className="text-lg font-semibold font-heading">Dashboard</h2>
        <div className="flex items-center gap-4">
            <button className="p-2 text-text-muted hover:text-text-main transition-colors">
                <Bell className="w-5 h-5" />
            </button>
            <Link href="/projects/new" className="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                <Plus className="w-4 h-4" />
                New Project
            </Link>
        </div>
    </header>
  );
}
