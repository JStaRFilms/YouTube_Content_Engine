import { prisma } from "@/lib/db";
import { Phase, ProjectStatus, Plan } from "@prisma/client";

export const PLAN_LIMITS = {
  [Plan.FREE]: 1,
  [Plan.PRO]: 10,
  [Plan.AGENCY]: Infinity,
};

export interface ProjectSummary {
  id: string;
  title: string;
  niche: string | null;
  phase: Phase;
  phaseLabel: string;
  phaseProgress: number;
  updatedAt: Date;
  status: ProjectStatus;
  statusLabel: string;
}

export function calculatePhaseProgress(phase: Phase): number {
  switch (phase) {
    case Phase.STRATEGY: return 10;
    case Phase.PACKAGING: return 30;
    case Phase.SCRIPTING: return 50;
    case Phase.SHORTS: return 60;
    case Phase.PRODUCTION: return 80;
    case Phase.DISTRIBUTION: return 95; // Almost done
    default: return 0;
  }
}

export function getPhaseLabel(phase: Phase): string {
  const labels: Record<Phase, string> = {
    [Phase.STRATEGY]: "Strategy",
    [Phase.PACKAGING]: "Packaging",
    [Phase.SCRIPTING]: "Scripting",
    [Phase.SHORTS]: "Shorts",
    [Phase.PRODUCTION]: "Production",
    [Phase.DISTRIBUTION]: "Distribution",
  };
  return labels[phase] || phase;
}

export function getStatusLabel(status: ProjectStatus): string {
    const labels: Record<ProjectStatus, string> = {
        [ProjectStatus.DRAFT]: "Draft",
        [ProjectStatus.IN_PROGRESS]: "In Progress",
        [ProjectStatus.COMPLETED]: "Completed",
        [ProjectStatus.ARCHIVED]: "Archived"
    };
    return labels[status] || status;
}

export async function getProjectsForUser(userId: string): Promise<ProjectSummary[]> {
  const projects = await prisma.project.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      niche: true,
      status: true,
      currentPhase: true,
      updatedAt: true,
    }
  });

  return projects.map(p => ({
    id: p.id,
    title: p.title,
    niche: p.niche,
    phase: p.currentPhase,
    phaseLabel: getPhaseLabel(p.currentPhase),
    phaseProgress: p.status === 'COMPLETED' ? 100 : calculatePhaseProgress(p.currentPhase),
    updatedAt: p.updatedAt,
    status: p.status,
    statusLabel: getStatusLabel(p.status)
  }));
}

export async function getProjectCountThisMonth(userId: string): Promise<number> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const count = await prisma.project.count({
    where: {
      userId,
      createdAt: {
        gte: startOfMonth
      }
    }
  });
  
  return count;
}

export async function getUserPlanUsage(userId: string): Promise<{ limit: number; plan: Plan; count: number; label: string }> {
    const subscription = await prisma.subscription.findUnique({
        where: { userId },
        select: { plan: true }
    });
    
    const plan = subscription?.plan || Plan.FREE;
    const limit = PLAN_LIMITS[plan];
    const count = await getProjectCountThisMonth(userId);
    
    const label = limit === Infinity ? "Unlimited" : `${count}/${limit}`;

    return { limit, plan, count, label };
}
