## Issue #28: Sound Design Plan

**Title:** [Production] Generate music and SFX guidance

**Labels:** `MUS`, `production`, `FR-021`

---

### User Story
As a creator, I want music and SFX guidance, so the audio matches the energy.

### Sound Plan Structure

```typescript
const SoundDesignSchema = z.object({
  intro: z.object({ music: z.string(), sfx: z.array(z.string()) }),
  body: z.object({ music: z.string(), sfx: z.array(z.string()) }),
  payoffs: z.object({ music: z.string(), sfx: z.array(z.string()) }),
  outro: z.object({ music: z.string(), sfx: z.array(z.string()) }),
});
```

### SFX Types
- **Whoosh**: Transitions
- **Pop**: Text appears
- **Impact**: Big reveals
- **Rise**: Building tension
- **Ding**: Checkmarks/success

### API: `POST /api/projects/[id]/generate/sound-design`
- Input: Script sections
- Output: Music mood + SFX markers per section

### Acceptance Criteria
- [ ] Music suggestion per section
- [ ] SFX list with where to use
- [ ] Links to royalty-free sources
