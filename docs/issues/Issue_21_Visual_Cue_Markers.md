## Issue #21: Visual Cue Markers

**Title:** [Scripting] Add visual cue markers to script

**Labels:** `MUS`, `scripting`, `FR-014`

---

### User Story
As a creator, I want the script to mark where visuals change, so my editor can follow.

### Visual Types
- `a_roll` - Talking head
- `punch_in` - Zoom/emphasis
- `b_roll` - Supplementary footage
- `graphic` - On-screen graphic/text
- `text` - Text overlay

### Schema

```typescript
const VisualCueSchema = z.object({
  timestamp: z.string(), // "1:30"
  type: z.enum(['a_roll', 'punch_in', 'b_roll', 'graphic', 'text']),
  description: z.string(),
});
```

### Implementation
- AI adds cue markers every 30-60 seconds
- Displayed as colored badges inline with script
- Editor can see at-a-glance what's needed

### API: `POST /api/projects/[id]/generate/visual-cues`
- Input: Compiled script text
- Output: Array of cues with timestamps

### Acceptance Criteria
- [ ] Cues added every 30-60 seconds
- [ ] Color-coded badges by type
- [ ] Hover shows description
- [ ] Exportable as shot list
