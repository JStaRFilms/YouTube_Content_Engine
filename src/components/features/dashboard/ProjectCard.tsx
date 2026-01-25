import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight } from "lucide-react";
import { ProjectSummary } from "@/lib/services/project.service";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface ProjectCardProps {
  project: ProjectSummary;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/projects/${project.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer group h-full">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
             <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold font-heading">
                {project.title.substring(0, 2).toUpperCase()}
             </div>
             {/* Status Badge */}
             <span className="text-xs font-semibold px-2 py-1 rounded-full bg-secondary/10 text-secondary">
               {project.statusLabel}
             </span>
          </div>
          <div className="space-y-1 pt-2">
            <CardTitle className="line-clamp-1 group-hover:text-primary transition-colors">{project.title}</CardTitle>
            <CardDescription className="line-clamp-1">{project.niche || "No niche defined"}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
               <span>{project.phaseLabel}</span>
               <span>{project.phaseProgress}%</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
               <div 
                 className="h-full bg-primary transition-all duration-500" 
                 style={{ width: `${project.phaseProgress}%` }} 
               />
            </div>
          </div>
        </CardContent>
        <CardFooter className="pt-0 text-xs text-muted-foreground flex justify-between">
           <span>Updated {formatDistanceToNow(project.updatedAt, { addSuffix: true })}</span>
           <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
        </CardFooter>
      </Card>
    </Link>
  );
}
