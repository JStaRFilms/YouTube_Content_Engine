## Issue #19: Breaking Beliefs Section

**Title:** [Scripting] Generate "Breaking Beliefs" script section

**Labels:** `MUS`, `scripting`, `FR-012`

---

### User Story
As a creator, I want to address misconceptions before teaching, so viewers trust my method.

### 3-Part Structure

1. **Old Way**: What they currently believe/do (that's wrong)
2. **Breakdown**: Why it doesn't work with evidence
3. **New Mechanism**: Your better approach

### Schema

```typescript
const BreakingBeliefsSchema = z.object({
  oldWay: z.string(),
  breakdown: z.string(),
  newMechanism: z.string(),
});
```

### Prompt Context
Uses avatar's `objection` field to identify what belief to break.

### API: `POST /api/projects/[id]/generate/breaking-beliefs`
- Input: topic, avatar.objection
- Output: 3-part script section

### Acceptance Criteria
- [ ] Generates old way description
- [ ] Breaks down why it fails
- [ ] Introduces new mechanism
- [ ] Editable text fields
