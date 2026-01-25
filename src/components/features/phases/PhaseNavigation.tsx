"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  Lightbulb, 
  Package, 
  FileText, 
  Film, 
  Video, 
  Share2 
} from "lucide-react";

interface PhaseNavigationProps {
  projectId: string;
}

export function PhaseNavigation({ projectId }: PhaseNavigationProps) {
  const pathname = usePathname();

  const phases = [
    { name: "Strategy", icon: Lightbulb, path: "strategy" },
    { name: "Packaging", icon: Package, path: "packaging" },
    { name: "Scripting", icon: FileText, path: "scripting" },
    { name: "Shorts", icon: Film, path: "shorts" },
    { name: "Production", icon: Video, path: "production" },
    { name: "Distribution", icon: Share2, path: "distribution" },
  ];

  return (
    <aside className="w-20 bg-card border-r border-border flex flex-col items-center py-6 gap-6 hidden md:flex">
      <div className="w-10 h-10 bg-gradient-to-br from-primary to-purple-500 rounded-lg flex items-center justify-center font-bold text-primary-foreground mb-4">
        S
      </div>

      {phases.map((phase) => {
        const isActive = pathname.includes(`/${phase.path}`);
        const Icon = phase.icon;

        return (
          <Link
            key={phase.name}
            href={`/dashboard/projects/${projectId}/${phase.path}`}
            className="relative group"
          >
            <div
              className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 border",
                isActive
                  ? "bg-primary/10 text-primary border-primary/50"
                  : "bg-transparent text-muted-foreground border-transparent hover:bg-muted"
              )}
            >
              <Icon className="w-5 h-5" />
            </div>
            
            {/* Tooltip */}
            <div className="absolute left-14 top-1/2 -translate-y-1/2 bg-popover text-popover-foreground px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition pointer-events-none shadow-md border border-border z-50">
              {phase.name}
            </div>
          </Link>
        );
      })}
    </aside>
  );
}
