import { prisma } from '@/lib/db'
import { ProjectCreateInput } from '@/types/project'

export async function createProject(userId: string, data: ProjectCreateInput) {
  // Store audience and goal in niche for now as a composite string
  // or simple string if niche is provided
  const context = `${data.niche || ''} [Audience: ${data.targetAudience}, Goal: ${data.contentGoal}]`;
  
  return prisma.project.create({
    data: {
      userId,
      title: data.title, // Target Topic is the title
      niche: context,
      status: 'DRAFT',
      currentPhase: 'STRATEGY',
    },
  })
}

export async function getProjects(userId: string) {
  return prisma.project.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  })
}

export async function getProject(userId: string, projectId: string) {
  return prisma.project.findFirst({
    where: { 
      id: projectId,
      userId,
    },
  })
}

export async function updateProject(
  userId: string, 
  projectId: string, 
  data: Partial<{
    title: string
    niche: string
    status: 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED' | 'ARCHIVED'
    currentPhase: 'STRATEGY' | 'PACKAGING' | 'SCRIPTING' | 'SHORTS' | 'PRODUCTION' | 'DISTRIBUTION'
    strategyOutput: any
    packagingOutput: any
    scriptingOutput: any
    shortsOutput: any
    productionOutput: any
    distributionOutput: any
  }>
) {
  return prisma.project.update({
    where: { 
      id: projectId,
      userId,
    },
    data,
  })
}

export async function deleteProject(userId: string, projectId: string) {
  return prisma.project.delete({
    where: { 
      id: projectId,
      userId,
    },
  })
}
