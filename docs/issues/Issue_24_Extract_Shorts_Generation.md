## Issue #24: Extract Shorts Generation

**Title:** [Shorts] Generate 3 clip-based extract shorts

**Labels:** `MUS`, `shorts`, `FR-017`

---

### User Story
As a creator, I want 3 clip-based shorts with sandwich method for Week 2.

### Sandwich Method
```
[New Hook] + [Clip from main video] + [CTA]
```

### Extract Sources
- **Result** - Best outcome/transformation moment
- **Pain** - Relatable problem statement
- **Value** - Most actionable tip

### Schema

```typescript
const ExtractShortSchema = z.object({
  id: z.string(),
  sourceSection: z.enum(['result', 'pain', 'value']),
  originalTimestamp: z.string(),
  sandwichHook: z.string(),
  extractContent: z.string(),
  cta: z.string(),
  fullScript: z.string(),
});
```

### API: `POST /api/projects/[id]/generate/extract-shorts`
- Input: Full script from scripting phase
- Output: 3 extracts with new hooks
- Identifies best moments to clip

### Acceptance Criteria
- [ ] Identifies 3 best clip moments
- [ ] Generates new hooks per extract
- [ ] Shows original timestamp
- [ ] CTA drives to main video
