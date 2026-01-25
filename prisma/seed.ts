import { PrismaClient, Plan, ProjectStatus, Phase } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      emailVerified: true,
      subscription: {
        create: {
          plan: Plan.PRO,
          status: 'ACTIVE',
        },
      },
    },
  });

  console.log('✅ Created test user:', testUser.email);

  // Create sample project
  const sampleProject = await prisma.project.upsert({
    where: { id: 'sample-project-1' },
    update: {},
    create: {
      id: 'sample-project-1',
      userId: testUser.id,
      title: 'How I Built a $10K/Month SaaS in 30 Days',
      niche: 'Tech/Business',
      status: ProjectStatus.IN_PROGRESS,
      currentPhase: Phase.PACKAGING,
      strategyData: {
        validatedTopic: {
          topic: 'Building a profitable SaaS quickly',
          sources: ['yt_studio', 'competitor', 'trends'],
          confidence: 'strong',
        },
      },
    },
  });

  console.log('✅ Created sample project:', sampleProject.title);
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
