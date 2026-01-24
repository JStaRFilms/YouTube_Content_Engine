import Link from 'next/link';
import { LayoutGrid, Folder, BarChart2 } from 'lucide-react';

export default function Sidebar() {
  return (
    <aside className="w-64 bg-surface border-r border-gray-200 flex flex-col hidden md:flex">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-gray-200">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mr-3 shadow-md shadow-red-500/20">
                <span className="font-heading font-bold text-white">Y</span>
            </div>
            <span className="font-heading font-bold text-lg">Content Engine</span>
        </div>

        {/* Nav */}
        <div className="flex-1 py-6 space-y-1">
            <Link href="/dashboard" className="sidebar-item-active">
                <LayoutGrid className="w-5 h-5" />
                Dashboard
            </Link>
            <Link href="/projects" className="sidebar-item hover:bg-surface-highlight hover:text-text-main">
                <Folder className="w-5 h-5" />
                Projects
            </Link>
            <Link href="/analytics" className="sidebar-item hover:bg-surface-highlight hover:text-text-main">
                <BarChart2 className="w-5 h-5" />
                Analytics
            </Link>

            <div className="px-6 py-4 mt-4">
                <div className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Settings</div>
                <Link href="/templates" className="flex items-center gap-3 py-2 text-sm font-medium text-text-muted hover:text-text-main transition-colors">
                    Templates
                </Link>
                <Link href="/billing" className="flex items-center gap-3 py-2 text-sm font-medium text-text-muted hover:text-text-main transition-colors">
                    Billing
                </Link>
            </div>
        </div>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
            <div className="flex items-center gap-3 cursor-pointer hover:bg-surface-highlight p-2 rounded-lg transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-accent to-primary"></div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">Jay Star</p>
                    <p className="text-xs text-text-muted truncate">Pro Plan</p>
                </div>
            </div>
        </div>
    </aside>
  );
}
