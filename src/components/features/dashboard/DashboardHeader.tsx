import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  canCreateProject: boolean;
}

export function DashboardHeader({ canCreateProject }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold font-heading tracking-tight">Projects</h1>
        <p className="text-muted-foreground mt-1">
          Manage your YouTube content pipeline
        </p>
      </div>
      
      {canCreateProject ? (
        <Link href="/dashboard/new">
          <Button className="bg-primary hover:bg-primary/90 text-white shadow-sm transition-all hover:-translate-y-0.5">
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </Link>
      ) : (
        <Button disabled variant="outline" className="opacity-50 cursor-not-allowed">
           <Plus className="w-4 h-4 mr-2" />
           Limit Reached
        </Button>
      )}
    </div>
  );
}
