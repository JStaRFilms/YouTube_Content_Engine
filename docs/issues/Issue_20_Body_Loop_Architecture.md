## Issue #20: Body Loop Architecture

**Title:** [Scripting] Generate body sections with loop architecture

**Labels:** `MUS`, `scripting`, `FR-013`

---

### User Story
As a creator, I want my main points structured with open loops, so retention stays high.

### Loop Structure (per point)

```
Open Loop → Content (DISC) → Payoff → Bridge
```

**DISC Layers:**
- **D**emonstrate: Show it in action
- **I**llustrate: Example or story
- **S**implify: Make it easy to understand
- **C**all: What to do next

### Schema

```typescript
const BodyLoopSchema = z.object({
  pointNumber: z.number(),
  openLoop: z.string(),
  content: z.object({
    demonstrate: z.string(),
    illustrate: z.string(),
    simplify: z.string(),
    call: z.string(),
  }),
  payoff: z.string(),
  bridge: z.string(),
});
```

### API: `POST /api/projects/[id]/generate/body`
- Input: topic, number of points (3-5)
- Output: Array of BodyLoop objects
- Each point ~2-3 mins of content

### Acceptance Criteria
- [ ] Generates 3-5 main points
- [ ] Each has open loop + DISC + payoff + bridge
- [ ] Collapsible sections in UI
- [ ] Reorder drag-and-drop
