## Issue #27: Edit Rotation Plan

**Title:** [Production] Generate second-by-second edit plan

**Labels:** `MUS`, `production`, `FR-020`

---

### User Story
As a creator, I want an edit plan, so my editor can cut for maximum retention.

### Plan Structure
For each section: timestamp, visual type, pattern interrupt marker

### Schema

```typescript
const EditRotationSchema = z.object({
  timestamp: z.string(),
  section: z.string(),
  visualType: z.enum(['a_roll', 'punch_in', 'b_roll', 'graphic', 'text_overlay']),
  patternInterrupt: z.boolean(),
  notes: z.string().optional(),
});
```

### Pattern Interrupts
Every 30-45 seconds, mark a forced pattern interrupt:
- Zoom change
- B-roll cut
- Graphic pop
- Sound effect

### API: `POST /api/projects/[id]/generate/edit-plan`
- Input: Script with visual cues
- Output: Second-by-second edit rotation

### Acceptance Criteria
- [ ] Timestamp for each cut
- [ ] Visual type labeled
- [ ] Pattern interrupts marked
- [ ] Exportable as CSV/PDF
