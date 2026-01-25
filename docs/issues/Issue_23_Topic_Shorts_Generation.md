## Issue #23: Topic Shorts Generation

**Title:** [Shorts] Generate 3 fresh topic shorts

**Labels:** `MUS`, `shorts`, `FR-016`

---

### User Story
As a creator, I want 3 fresh short scripts on my topic for Week 1 posting.

### Short Types
1. **Hot Take** - Controversial opinion, hook-heavy
2. **Quick Win** - Actionable tip in 60 seconds
3. **Story Hook** - Mini story that leads to main video

### Schema

```typescript
const TopicShortSchema = z.object({
  id: z.string(),
  type: z.enum(['hot_take', 'quick_win', 'story_hook']),
  hook: z.string(),
  body: z.string(),
  cta: z.string(),
  fullScript: z.string(),
  estimatedSeconds: z.number(),
});
```

### API: `POST /api/projects/[id]/generate/topic-shorts`
- Input: topic, avatar
- Output: 3 shorts (one of each type)
- Each ~45-60 seconds

### Acceptance Criteria
- [ ] 3 different short types
- [ ] Each has hook + body + CTA
- [ ] Shows estimated duration
- [ ] Editable scripts
