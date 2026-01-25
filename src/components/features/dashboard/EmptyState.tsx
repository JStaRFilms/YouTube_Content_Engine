import Link from "next/link";
import { Plus, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 border border-dashed border-border rounded-xl bg-muted/5">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <FolderOpen className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
      <p className="text-muted-foreground text-center max-w-sm mb-6">
        Get started by creating your first project. You can track your YouTube content production from idea to upload.
      </p>
      <Link href="/dashboard/new">
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          Create Project
        </Button>
      </Link>
    </div>
  );
}
