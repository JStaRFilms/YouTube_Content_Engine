## Issue #2: Database Schema Setup

**Title:** [Setup] Define Prisma schema and run migrations

**Labels:** `MUS`, `setup`, `database`, `priority-critical`

**Depends On:** Issue #1 (Project Scaffolding)

**Estimated Effort:** M (2-3 hours)

---

### User Story

As a developer, I want the database schema defined with all models, enums, and relations, so I can store users, projects, subscriptions, and phase outputs.

### Acceptance Criteria

- [x] Prisma schema file created at `prisma/schema.prisma`
- [x] All models defined: User, Session, Account, Verification, Subscription, Project
- [x] All enums defined: Plan, ProjectStatus, Phase
- [x] Relations properly configured (User → Projects, User → Subscription)
- [x] Migrations run successfully against Neon PostgreSQL (db push used)
- [x] Prisma client generated and importable
- [x] Seed script creates test user with subscription

---

### Technical Specification

#### Database Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// BETTER AUTH MODELS (Required by the library)
// ============================================

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified Boolean   @default(false)
  name          String?
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  sessions      Session[]
  accounts      Account[]
  subscription  Subscription?
  projects      Project[]
}

model Session {
  id        String   @id @default(cuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  ipAddress String?
  userAgent String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Account {
  id                    String    @id @default(cuid())
  userId                String
  accountId             String
  providerId            String
  accessToken           String?
  refreshToken          String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope                 String?
  idToken               String?
  password              String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([providerId, accountId])
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([identifier, value])
}

// ============================================
// APPLICATION MODELS
// ============================================

model Subscription {
  id                 String    @id @default(cuid())
  userId             String    @unique
  plan               Plan      @default(FREE)
  
  // Paystack fields (NOT Stripe - per PRD tech stack)
  paystackCustomerId String?
  paystackSubCode    String?   // Subscription code from Paystack
  paystackEmailToken String?   // For managing subscription
  
  currentPeriodStart DateTime?
  currentPeriodEnd   DateTime?
  status             SubStatus @default(ACTIVE)
  
  createdAt          DateTime  @default(now())
  updatedAt          DateTime  @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

enum Plan {
  FREE      // 1 project/month
  PRO       // 10 projects/month - $29/mo
  AGENCY    // Unlimited - $99/mo
}

enum SubStatus {
  ACTIVE
  CANCELLED
  PAST_DUE
  TRIALING
}

model Project {
  id           String        @id @default(cuid())
  userId       String
  title        String
  niche        String?
  status       ProjectStatus @default(DRAFT)
  currentPhase Phase         @default(STRATEGY)

  // ============================================
  // PHASE OUTPUTS - Stored as JSON blobs
  // Each phase has a specific schema (see below)
  // ============================================
  strategyData     Json?  // StrategyOutput type
  packagingData    Json?  // PackagingOutput type
  scriptingData    Json?  // ScriptingOutput type
  shortsData       Json?  // ShortsOutput type
  productionData   Json?  // ProductionOutput type
  distributionData Json?  // DistributionOutput type

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([userId, createdAt])
}

enum ProjectStatus {
  DRAFT       // Just created, no content yet
  IN_PROGRESS // User is actively working on phases
  COMPLETED   // All phases done
  ARCHIVED    // User archived it
}

enum Phase {
  STRATEGY     // Phase 1: Topic research & validation
  PACKAGING    // Phase 2: Title & thumbnail
  SCRIPTING    // Phase 3: Full script
  SHORTS       // Phase 3.5: Shorts scripts
  PRODUCTION   // Phase 4: Filming & editing plan
  DISTRIBUTION // Phase 5: SEO & posting schedule
}
```

#### Phase Output Type Definitions

```typescript
// src/types/phase-outputs.ts

import { z } from 'zod';

// ============================================
// STRATEGY PHASE OUTPUT (Issue #9-12)
// ============================================
export const StrategyOutputSchema = z.object({
  ytStudioTopics: z.array(z.object({
    topic: z.string(),
    volume: z.enum(['HIGH', 'MEDIUM', 'LOW']),
    sourceUrl: z.string().optional(),
  })),
  competitorVideos: z.array(z.object({
    title: z.string(),
    channelName: z.string(),
    views: z.number(),
    publishedAt: z.string(), // ISO date
    vph: z.number(), // Views Per Hour
    isOutlier: z.boolean(),
  })),
  googleTrends: z.array(z.object({
    query: z.string(),
    type: z.enum(['rising', 'breakout', 'top']),
    value: z.number(), // Trend score
  })),
  validatedTopic: z.object({
    topic: z.string(),
    sources: z.array(z.enum(['yt_studio', 'competitor', 'trends'])),
    confidence: z.enum(['perfect_storm', 'strong', 'moderate', 'weak']),
  }).nullable(),
});

export type StrategyOutput = z.infer<typeof StrategyOutputSchema>;

// ... (other schemas are in src/types/phase-outputs.ts)
```

#### Prisma Client Singleton

```typescript
// src/lib/db.ts

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

#### Seed Script

```typescript
// prisma/seed.ts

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
```

---

### Implementation Notes / Troubleshooting

**Prisma Version Downgrade:**
Due to instability and configuration complexity with Prisma v7 (specifically `datasources` property not being recognized in `PrismaClient` constructor and `url` not supported in schema files), we have downgraded to stable `prisma@5.22.0` and `@prisma/client@5.22.0`.

**Steps to Reproduce Fix:**
1. Uninstall Prisma v7: `pnpm remove @prisma/client prisma`
2. Install Prisma v5: `pnpm add @prisma/client@5.22.0 && pnpm add -D prisma@5.22.0`
3. Restore `prisma/schema.prisma` to include `url = env("DATABASE_URL")` in datasource block.
4. Remove `prisma.config.ts` if it exists.
5. Use standard `new PrismaClient()` constructor without `datasources` override in `src/lib/db.ts` and `prisma/seed.ts`.
6. Run `pnpm exec prisma generate` and `pnpm exec prisma db push`.

**Seeding:**
We use `tsx` for seeding. Ensure `package.json` has `"prisma": { "seed": "tsx prisma/seed.ts" }` and `tsx` is installed as a dev dependency.
Run seeding with: `pnpm exec prisma db seed`.

---

### Environment Variables Required

```env
# .env.local
DATABASE_URL="postgresql://user:password@host.neon.tech/dbname?sslmode=require"
```

### Testing Checklist

- [x] `npx tsc --noEmit` passes
- [x] `npx prisma validate` shows no errors
- [x] `npx prisma generate` creates client without errors
- [x] `npx prisma db push` syncs to Neon successfully
- [x] `npx prisma db seed` creates test user
- [x] `npx prisma studio` shows all tables with correct columns
- [x] Import `prisma` from `@/lib/db` works in a test route
- [x] All phase output types are importable from `@/types/phase-outputs`
