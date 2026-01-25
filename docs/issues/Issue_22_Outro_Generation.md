## Issue #22: Outro Generation

**Title:** [Scripting] Generate bridge-style outro

**Labels:** `MUS`, `scripting`, `FR-015`

---

### User Story
As a creator, I want an outro that drives to my next video, so viewers stay in my ecosystem.

### Outro Structure
1. **Problem Link**: Connect to viewer's next problem
2. **Solution Pitch**: Tease your next video as the answer
3. **CTA**: Subscribe/watch next (NO "thanks for watching")

### Schema

```typescript
const OutroSchema = z.object({
  problemLink: z.string(),
  solutionPitch: z.string(),
  cta: z.string(),
});
```

### Bad vs Good Outro
❌ "Thanks for watching! Like and subscribe!"
✅ "But here's the thing - knowing HOW to edit is useless if you don't know WHAT to edit. In my next video, I show you the exact footage that gets views..."

### API: `POST /api/projects/[id]/generate/outro`
- Input: topic, avatar, next video topic (optional)
- Output: 3-part outro script

### Acceptance Criteria
- [ ] Links to next problem
- [ ] Pitches next video
- [ ] CTA without cliches
