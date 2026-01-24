import { getAuthUser } from "@/lib/auth";
import { getProjects } from "@/lib/services/project.service";
import Link from "next/link";
import { Plus, Folder } from "lucide-react";
import { redirect } from "next/navigation";

export default async function ProjectsPage() {
  const user = await getAuthUser();
  if (!user) {
    redirect("/"); // Or sign-in page
  }

  const projects = await getProjects(user.id);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold font-heading mb-1">Projects</h2>
          <p className="text-text-muted">Manage your content pipeline</p>
        </div>
        <Link 
          href="/projects/new" 
          className="btn-primary px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-20 bg-surface rounded-xl border border-gray-200">
          <div className="w-16 h-16 bg-surface-highlight rounded-full flex items-center justify-center mx-auto mb-4 text-text-muted">
            <Folder className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-text-main mb-2">No projects yet</h3>
          <p className="text-text-muted mb-6 max-w-sm mx-auto">Start your first video project to generate titles, scripts, and more.</p>
          <Link 
            href="/projects/new" 
            className="btn-primary px-6 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2"
          >
            Create Project
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link 
              key={project.id} 
              href={`/projects/${project.id}`}
              className="bg-surface hover:bg-surface-highlight/50 border border-gray-200 p-6 rounded-xl transition-all hover:shadow-md group block"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-heading">
                  {project.title.substring(0, 2).toUpperCase()}
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                  project.status === 'COMPLETED' ? 'bg-success/10 text-success' : 
                  project.status === 'IN_PROGRESS' ? 'bg-warning/10 text-warning' : 
                  'bg-surface-highlight text-text-muted'
                }`}>
                  {project.status.replace('_', ' ')}
                </span>
              </div>
              
              <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors line-clamp-1">
                {project.title}
              </h3>
              <p className="text-sm text-text-muted mb-4 line-clamp-1">
                {project.niche || "No niche defined"}
              </p>
              
              <div className="flex items-center justify-between text-xs text-text-muted pt-4 border-t border-gray-100">
                <span>{project.currentPhase} Phase</span>
                <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
