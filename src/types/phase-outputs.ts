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
