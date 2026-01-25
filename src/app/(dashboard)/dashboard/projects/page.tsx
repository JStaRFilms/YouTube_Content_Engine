import { getRecentProjects } from "@/lib/services/project.service";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function ProjectsPage() {
  const projects = await getRecentProjects();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading">Projects</h1>
          <p className="text-muted-foreground">Manage your content pipeline.</p>
        </div>
        <Link href="/dashboard/new">
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="mr-2 h-4 w-4" /> New Project
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}/strategy`}
            className="bg-card hover:bg-muted/50 border border-border p-6 rounded-xl flex items-center justify-between transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-heading text-lg">
                {project.title.substring(0, 2).toUpperCase()}
              </div>
              <div>
                <h4 className="font-bold text-foreground group-hover:text-primary transition-colors text-lg">
                  {project.title}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-muted-foreground">
                    {project.phase}
                  </span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground">
                    Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="text-xs font-semibold px-2 py-1 rounded-full bg-secondary/10 text-secondary">
                  {project.statusLabel}
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
