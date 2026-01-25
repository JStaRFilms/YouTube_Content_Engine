import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getProjectsForUser, getUserPlanUsage } from "@/lib/services/project.service";
import { ProjectGrid } from "@/components/features/dashboard/ProjectGrid";
import { EmptyState } from "@/components/features/dashboard/EmptyState";
import { DashboardHeader } from "@/components/features/dashboard/DashboardHeader";
import { UsageMeter } from "@/components/features/dashboard/UsageMeter";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const userId = session.user.id;
  
  const [projects, usage] = await Promise.all([
    getProjectsForUser(userId),
    getUserPlanUsage(userId)
  ]);

  const canCreateProject = usage.limit === Infinity || usage.count < usage.limit;

  return (
    <div className="space-y-8">
      <DashboardHeader canCreateProject={canCreateProject} />
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-6">
          {projects.length > 0 ? (
            <ProjectGrid projects={projects} />
          ) : (
            <EmptyState />
          )}
        </div>
        
        <div className="lg:col-span-1 space-y-6">
           <UsageMeter 
             used={usage.count} 
             limit={usage.limit} 
             label={usage.label} 
           />
        </div>
      </div>
    </div>
  );
}
