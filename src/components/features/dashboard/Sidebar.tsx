import Link from "next/link";
import { LayoutDashboard, FolderOpen, BarChart3, Settings, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col hidden md:flex">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mr-3 shadow-md shadow-primary/20">
          <span className="font-heading font-bold text-gray-900">Y</span>
        </div>
        <span className="font-heading font-bold text-lg">Content Engine</span>
      </div>

      {/* Nav */}
      <div className="flex-1 py-6 space-y-1">
        <NavItem href="/dashboard" icon={LayoutDashboard} label="Dashboard" active />
        <NavItem href="/dashboard/projects" icon={FolderOpen} label="Projects" />
        <NavItem href="/dashboard/analytics" icon={BarChart3} label="Analytics" />

        <div className="px-6 py-4 mt-4">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Settings</div>
          <Link
            href="/dashboard/templates"
            className="flex items-center gap-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Templates
          </Link>
          <Link
            href="/dashboard/billing"
            className="flex items-center gap-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Billing
          </Link>
        </div>
      </div>

      {/* User Profile */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 cursor-pointer hover:bg-sidebar-accent p-2 rounded-lg transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-accent to-primary"></div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Jay Star</p>
            <p className="text-xs text-muted-foreground truncate">Pro Plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function NavItem({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors border-l-3",
        active
          ? "bg-gradient-to-r from-secondary/10 to-transparent border-primary text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
      )}
    >
      <Icon className={cn("w-5 h-5", active ? "text-primary" : "text-muted-foreground")} />
      {label}
    </Link>
  );
}
