import { prisma } from '@/lib/db';
import { ProjectCreateInput } from '@/types/project';

export async function createProject(userId: string, data: ProjectCreateInput) {
  return prisma.project.create({
    data: {
      userId,
      title: data.title,
      niche: data.niche,
      // strategyOutput: { keywords: data.keywords } // Store keywords in strategy output if needed
      status: 'DRAFT',
    },
  });
}

export async function getProjects(userId: string) {
  return prisma.project.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
}
