import { Bell } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 flex items-center justify-between px-8 sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border">
      <h2 className="text-lg font-semibold font-heading">Dashboard</h2>
      <div className="flex items-center gap-4">
        <button className="p-2 text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
