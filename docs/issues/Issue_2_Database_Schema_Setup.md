## Issue #2: Database Schema Setup

**Title:** [Setup] Define Prisma schema and run migrations

**Labels:** `MUS`, `setup`, `database`, `priority-critical`

**Depends On:** Issue #1 (Project Scaffolding)

**Estimated Effort:** M (2-3 hours)

---

### User Story

As a developer, I want the database schema defined with all models, enums, and relations, so I can store users, projects, subscriptions, and phase outputs.

### Acceptance Criteria

- [ ] Prisma schema file created at `prisma/schema.prisma`
- [ ] All models defined: User, Session, Account, Verification, Subscription, Project
- [ ] All enums defined: Plan, ProjectStatus, Phase
- [ ] Relations properly configured (User → Projects, User → Subscription)
- [ ] Migrations run successfully against Neon PostgreSQL
- [ ] Prisma client generated and importable
- [ ] Seed script creates test user with subscription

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

// ============================================
// PACKAGING PHASE OUTPUT (Issue #13-17)
// ============================================
export const PackagingOutputSchema = z.object({
  avatar: z.object({
    who: z.string(),        // "Who exactly am I talking to?"
    objection: z.string(),  // "What do they believe that's wrong?"
    stakes: z.string(),     // "What happens if they don't change?"
    transformation: z.string(), // "What will they become?"
  }),
  titles: z.array(z.object({
    id: z.string(),
    archetype: z.string(), // "Open Loop", "Counterintuitive", etc.
    title: z.string(),
    reasoning: z.string(),
    selected: z.boolean().default(false),
  })),
  thumbnailConcepts: z.array(z.object({
    id: z.string(),
    titleId: z.string(), // Links to which title
    type: z.enum(['face', 'object', 'screenshot', 'split', 'before_after']),
    description: z.string(),
    textOverlay: z.string().nullable(),
    scrollStopper: z.string(), // What makes it stop the scroll
    selected: z.boolean().default(false),
  })),
  thumbnailPrompts: z.array(z.object({
    id: z.string(),
    conceptId: z.string(),
    platform: z.enum(['midjourney', 'dalle', 'ideogram']),
    prompt: z.string(),
  })),
  synergyCheck: z.object({
    titleId: z.string(),
    thumbnailId: z.string(),
    redundancy: z.boolean(), // Title and thumbnail say same thing = bad
    feedback: z.string(),
    score: z.number().min(1).max(10),
  }).nullable(),
});

export type PackagingOutput = z.infer<typeof PackagingOutputSchema>;

// ============================================
// SCRIPTING PHASE OUTPUT (Issue #18-22)
// ============================================
export const ScriptingOutputSchema = z.object({
  hook: z.object({
    firstFrame: z.object({
      options: z.array(z.string()),
      selected: z.number().default(0),
    }),
    contextStakes: z.object({
      options: z.array(z.string()),
      selected: z.number().default(0),
    }),
    inputBiasFlex: z.object({
      options: z.array(z.string()),
      selected: z.number().default(0),
    }),
    payoffPromise: z.object({
      options: z.array(z.string()),
      selected: z.number().default(0),
    }),
    compiledHook: z.string(), // All 4 parts combined
  }),
  breakingBeliefs: z.object({
    oldWay: z.string(),
    breakdown: z.string(),
    newMechanism: z.string(),
  }),
  bodyLoops: z.array(z.object({
    pointNumber: z.number(),
    openLoop: z.string(),      // Tease what's coming
    content: z.object({
      demonstrate: z.string(), // D - Show it
      illustrate: z.string(),  // I - Example/story
      simplify: z.string(),    // S - Make it easy
      call: z.string(),        // C - What to do
    }),
    payoff: z.string(),        // Deliver the promised info
    bridge: z.string(),        // Transition to next point
    visualCues: z.array(z.object({
      timestamp: z.string(),   // "1:30"
      type: z.enum(['a_roll', 'punch_in', 'b_roll', 'graphic', 'text']),
      description: z.string(),
    })),
  })),
  outro: z.object({
    problemLink: z.string(),   // Connect to viewer's next problem
    solutionPitch: z.string(), // Tease the next video
    cta: z.string(),           // Subscribe/watch next
  }),
  fullScript: z.string(),      // Complete compiled script
  estimatedLength: z.string(), // "8-10 minutes"
});

export type ScriptingOutput = z.infer<typeof ScriptingOutputSchema>;

// ============================================
// SHORTS PHASE OUTPUT (Issue #23-25)
// ============================================
export const ShortsOutputSchema = z.object({
  topicShorts: z.array(z.object({
    id: z.string(),
    type: z.enum(['hot_take', 'quick_win', 'story_hook']),
    hook: z.string(),
    body: z.string(),
    cta: z.string(),
    fullScript: z.string(),
    estimatedSeconds: z.number(),
  })),
  extractShorts: z.array(z.object({
    id: z.string(),
    sourceSection: z.enum(['result', 'pain', 'value']),
    originalTimestamp: z.string(),
    sandwichHook: z.string(),  // New hook for the extract
    extractContent: z.string(), // The clip content
    cta: z.string(),
    fullScript: z.string(),
  })),
  postingSchedule: z.array(z.object({
    day: z.number(), // 1-14
    dayName: z.string(), // "Monday"
    content: z.enum(['main_video', 'topic_short_1', 'topic_short_2', 'topic_short_3', 'extract_short_1', 'extract_short_2', 'extract_short_3']),
    platform: z.array(z.enum(['youtube', 'tiktok', 'instagram'])),
    time: z.string(), // "12:00 PM"
  })),
});

export type ShortsOutput = z.infer<typeof ShortsOutputSchema>;

// ============================================
// PRODUCTION PHASE OUTPUT (Issue #26-29)
// ============================================
export const ProductionOutputSchema = z.object({
  preFilmingChecklist: z.array(z.object({
    category: z.enum(['lighting', 'audio', 'camera', 'background', 'energy', 'order']),
    item: z.string(),
    checked: z.boolean().default(false),
  })),
  editRotationPlan: z.array(z.object({
    timestamp: z.string(),
    section: z.string(),
    visualType: z.enum(['a_roll', 'punch_in', 'b_roll', 'graphic', 'text_overlay']),
    patternInterrupt: z.boolean(),
    notes: z.string().optional(),
  })),
  soundDesign: z.object({
    intro: z.object({ music: z.string(), sfx: z.array(z.string()) }),
    body: z.object({ music: z.string(), sfx: z.array(z.string()) }),
    payoffs: z.object({ music: z.string(), sfx: z.array(z.string()) }),
    outro: z.object({ music: z.string(), sfx: z.array(z.string()) }),
  }),
  qcChecklist: z.array(z.object({
    test: z.enum(['boredom_test', 'mute_test', 'ten_percent_rule', 'pattern_interrupt_check']),
    description: z.string(),
    passed: z.boolean().nullable(),
    notes: z.string().optional(),
  })),
});

export type ProductionOutput = z.infer<typeof ProductionOutputSchema>;

// ============================================
// DISTRIBUTION PHASE OUTPUT (Issue #30-33)
// ============================================
export const DistributionOutputSchema = z.object({
  seoMetadata: z.object({
    description: z.string(),
    tags: z.array(z.string()),
    timestamps: z.array(z.object({
      time: z.string(),
      label: z.string(),
    })),
    hashtags: z.array(z.string()),
  }),
  distributionCalendar: z.array(z.object({
    date: z.string(), // ISO date
    platform: z.enum(['youtube', 'tiktok', 'instagram', 'linkedin', 'twitter']),
    contentType: z.string(),
    content: z.string(),
    posted: z.boolean().default(false),
  })),
  linkedInPosts: z.array(z.object({
    id: z.string(),
    type: z.enum(['hook_pain', 'insight', 'result_cta']),
    content: z.string(),
    characterCount: z.number(),
  })),
});

export type DistributionOutput = z.infer<typeof DistributionOutputSchema>;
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

### Implementation Pseudocode

```
1. CREATE prisma/schema.prisma with all models
2. CREATE src/types/phase-outputs.ts with Zod schemas
3. CREATE src/lib/db.ts with Prisma singleton
4. CREATE prisma/seed.ts with test data

5. RUN: npx prisma generate
   - This creates the Prisma client in node_modules

6. RUN: npx prisma db push
   - This syncs schema to Neon (dev mode, no migration)
   - OR: npx prisma migrate dev --name init (for migration files)

7. RUN: npx prisma db seed
   - Executes seed.ts to create test data

8. VERIFY: npx prisma studio
   - Opens browser UI to inspect database
   - Confirm User, Subscription, Project tables exist
   - Confirm test user has PRO subscription
```

---

### Environment Variables Required

```env
# .env.local
DATABASE_URL="postgresql://user:password@host.neon.tech/dbname?sslmode=require"
```

### Testing Checklist

- [ ] `npx tsc --noEmit` passes
- [ ] `npx prisma validate` shows no errors
- [ ] `npx prisma generate` creates client without errors
- [ ] `npx prisma db push` syncs to Neon successfully
- [ ] `npx prisma db seed` creates test user
- [ ] `npx prisma studio` shows all tables with correct columns
- [ ] Import `prisma` from `@/lib/db` works in a test route
- [ ] All phase output types are importable from `@/types/phase-outputs`