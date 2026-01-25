import { ProjectStatus } from "@prisma/client";

export interface ProjectSummary {
  id: string;
  title: string;
  phase: string;
  updatedAt: Date;
  status: ProjectStatus;
  statusLabel: string;
}

export async function getRecentProjects(): Promise<ProjectSummary[]> {
  // Mock data for MUS
  return [
    {
      id: "1",
      title: "How to Use AI for Design",
      phase: "Strategy Phase",
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2h ago
      status: "IN_PROGRESS",
      statusLabel: "In Progress"
    },
    {
      id: "2",
      title: "VibeCode vs Standard Code",
      phase: "Production Phase",
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1d ago
      status: "COMPLETED",
      statusLabel: "Ready to Film"
    }
  ];
}

export async function getDashboardStats() {
  return {
    activeProjects: 12,
    activeProjectsChange: 2,
    videosPublished: 48,
    creditsRemaining: 2400,
    creditsTotal: 3000
  };
}
