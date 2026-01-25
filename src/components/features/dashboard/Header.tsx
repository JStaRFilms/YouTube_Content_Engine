import Link from "next/link";
import { Plus, Bell } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 flex items-center justify-between px-8 sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border">
      <h2 className="text-lg font-semibold font-heading">Dashboard</h2>
      <div className="flex items-center gap-4">
        <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <Link
          href="/dashboard/new"
          className="bg-gradient-to-br from-primary to-primary-dark text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-primary/20 transition-all transform hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div>
    </header>
  );
}
