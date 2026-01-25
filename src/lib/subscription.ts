import { prisma } from '@/lib/db';

export async function checkSubscriptionLimit(userId: string): Promise<{ allowed: boolean; reason?: string }> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });

  const plan = subscription?.status === 'ACTIVE' ? subscription.plan : 'FREE';

  // Define limits
  const LIMITS = {
    FREE: 1,
    PRO: 10,
    AGENCY: Infinity,
  };

  const limit = LIMITS[plan];

  if (limit === Infinity) return { allowed: true };

  // Determine period start
  let periodStart = subscription?.currentPeriodStart;
  if (!periodStart || plan === 'FREE') {
    // Default to start of current month for Free or fallback
    const now = new Date();
    periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // Count projects created since period start
  const projectCount = await prisma.project.count({
    where: {
      userId,
      createdAt: {
        gte: periodStart,
      },
    },
  });

  if (projectCount >= limit) {
    return { 
      allowed: false, 
      reason: `You have reached the limit of ${limit} projects for your ${plan} plan.` 
    };
  }

  return { allowed: true };
}
