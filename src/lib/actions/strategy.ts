'use server';

import { prisma } from '@/lib/db';
import { StrategyData } from '@/types/strategy';

export async function saveStrategy(projectId: string, data: Omit<StrategyData, 'lastUpdated'>) {
  try {
    const payload: StrategyData = {
      ...data,
      lastUpdated: new Date().toISOString(),
    };

    await prisma.project.update({
      where: { id: projectId },
      data: {
        strategyOutput: JSON.stringify(payload),
      },
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to save strategy:', error);
    return { success: false, error: 'Failed to save strategy' };
  }
}

export async function getStrategy(projectId: string): Promise<StrategyData | null> {
  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { strategyOutput: true },
    });

    if (!project?.strategyOutput) return null;

    // Handle case where it might be double stringified or just string
    let parsed: any = JSON.parse(project.strategyOutput);
    
    // Simple validation check (optional but good practice)
    if (typeof parsed === 'string') {
        parsed = JSON.parse(parsed);
    }

    return parsed as StrategyData;
  } catch (error) {
    console.error('Failed to load strategy:', error);
    return null;
  }
}
