## Issue #17: Title-Thumbnail Synergy Check

**Title:** [Packaging] Validate title and thumbnail work together

**Labels:** `MUS`, `packaging`, `FR-009`

**Depends On:** Issue #14, Issue #15

---

### User Story
As a creator, I want to verify my title and thumbnail work together, so I don't waste visual real estate with redundancy.

### Synergy Rules
1. **No Redundancy**: Title and thumbnail shouldn't say the same thing
2. **Gap Creation**: Together they should create curiosity gap
3. **Context Addition**: Thumbnail adds info title doesn't have
4. **Emotional Match**: Both should evoke same emotion

### Check Schema

```typescript
const SynergyCheckSchema = z.object({
  titleId: z.string(),
  thumbnailId: z.string(),
  redundancy: z.boolean(),
  feedback: z.string(),
  improvements: z.array(z.string()),
  score: z.number().min(1).max(10),
});
```

### API: `POST /api/projects/[id]/synergy-check`
- Input: `{ titleId, thumbnailId }`
- AI analyzes the pair
- Returns score + feedback + improvement suggestions

### Acceptance Criteria
- [ ] Detects redundancy (title repeats thumbnail text)
- [ ] Scores synergy 1-10
- [ ] Provides actionable feedback
- [ ] Suggests improvements
