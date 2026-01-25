import { getRecentProjects, getDashboardStats } from "@/lib/services/project.service";
import { FolderOpen, Video, Zap, ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const projects = await getRecentProjects();

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Active Projects" 
          value={stats.activeProjects} 
          icon={FolderOpen} 
          iconColor="text-primary"
          iconBg="bg-primary/10"
          change={`+${stats.activeProjectsChange} this week`}
        />
        <StatCard 
          title="Videos Published" 
          value={stats.videosPublished} 
          icon={Video} 
          iconColor="text-secondary"
          iconBg="bg-secondary/10"
          subtext="Lifetime total"
        />
        <StatCard 
          title="Credits Remaining" 
          value={stats.creditsRemaining.toLocaleString()} 
          icon={Zap} 
          iconColor="text-accent"
          iconBg="bg-accent/10"
          progress={(stats.creditsRemaining / stats.creditsTotal) * 100}
        />
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold font-heading">Recent Projects</h3>
          <Link href="/dashboard/projects" className="text-sm text-primary hover:text-foreground transition-colors flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-4">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-card hover:bg-muted/50 border border-border p-4 rounded-xl flex items-center justify-between transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-heading text-lg">
                  {project.title.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">
                    {project.title}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {project.phase} • Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </p>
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
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  iconColor, 
  iconBg, 
  change, 
  subtext,
  progress 
}: { 
  title: string; 
  value: string | number; 
  icon: any; 
  iconColor: string; 
  iconBg: string; 
  change?: string; 
  subtext?: string;
  progress?: number;
}) {
  return (
    <div className="bg-card rounded-xl p-6 border border-border">
      <div className="flex items-center justify-between mb-4">
        <span className="text-muted-foreground text-sm font-medium">{title}</span>
        <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center ${iconColor}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-3xl font-bold font-heading mb-1">{value}</div>
      {change && (
        <div className="text-xs text-green-500 flex items-center gap-1">
          {change}
        </div>
      )}
      {subtext && <div className="text-xs text-muted-foreground">{subtext}</div>}
      {progress !== undefined && (
        <div className="w-full h-1.5 bg-muted rounded-full mt-2">
          <div 
            className="h-full w-3/4 rounded-full bg-gradient-to-r from-accent to-primary"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
    </div>
  );
}
