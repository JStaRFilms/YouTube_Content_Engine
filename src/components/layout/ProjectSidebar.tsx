'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Play, 
  BrainCircuit, 
  Package, 
  FileText, 
  Smartphone, 
  Camera, 
  Share2 
} from 'lucide-react';
import { cn } from '@/lib/utils';

const phases = [
  { name: '1. Strategy', href: 'strategy', icon: BrainCircuit },
  { name: '2. Packaging', href: 'packaging', icon: Package },
  { name: '3. Scripting', href: 'scripting', icon: FileText },
  { name: '3.5 Shorts', href: 'shorts', icon: Smartphone },
  { name: '4. Production', href: 'production', icon: Camera },
  { name: '5. Distribution', href: 'distribution', icon: Share2 },
];

export function ProjectSidebar({ projectId }: { projectId: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-20 lg:w-64 bg-slate-900 text-white fixed h-full flex flex-col transition-all z-20">
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-800">
        <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center text-white shrink-0">
          <Play className="w-4 h-4 fill-current" />
        </div>
        <span className="ml-3 font-bold text-lg hidden lg:block">
          Content<span className="text-red-500">Engine</span>
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 space-y-1">
        {phases.map((phase) => {
          const fullPath = `/projects/${projectId}/${phase.href}`;
          const isActive = pathname.includes(phase.href);
          
          return (
            <Link
              key={phase.name}
              href={fullPath}
              className={cn(
                "flex items-center gap-3 px-3 lg:px-4 py-3 border-l-4 lg:mx-2 rounded-r-xl transition-colors group",
                isActive
                  ? "bg-red-600 text-white border-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800 border-transparent"
              )}
            >
              <phase.icon className="w-5 h-5 shrink-0" />
              <span className="font-medium hidden lg:block">{phase.name}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-800">
          <Link href="/dashboard" className="text-sm text-slate-500 hover:text-white flex items-center gap-2 justify-center lg:justify-start">
             <span className="hidden lg:inline">&larr; Back to Dashboard</span>
             <span className="lg:hidden">&larr;</span>
          </Link>
      </div>
    </aside>
  );
}
