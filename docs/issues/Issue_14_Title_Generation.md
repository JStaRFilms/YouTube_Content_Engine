## Issue #14: Title Generation

**Title:** [Packaging] Implement AI title generation with 10 archetypes

**Labels:** `MUS`, `packaging`, `FR-006`

**Depends On:** Issue #13 (Avatar)

---

### User Story
As a creator, I want 10 title variants using proven archetypes, so I don't brainstorm from scratch.

### Title Archetypes
1. **Open Loop** - "I Tried X for 30 Days..."
2. **Counterintuitive** - "Why X is Actually Bad"
3. **The Secret** - "The Hidden Truth About X"
4. **Extreme** - "The ONLY Way to X"
5. **Specific Number** - "7 Ways to X"
6. **Question** - "Is X Really Worth It?"
7. **Challenge** - "I Challenged Myself to X"
8. **Comparison** - "X vs Y: Which is Better?"
9. **Mistake** - "Stop Making This X Mistake"
10. **Transformation** - "How I Went From X to Y"

### Output Schema

```typescript
const TitleOptionSchema = z.object({
  id: z.string(),
  archetype: z.string(),
  title: z.string(),
  reasoning: z.string(),
  selected: z.boolean().default(false),
});
```

### API: `POST /api/projects/[id]/generate/titles`

```typescript
// Pseudocode
1. Fetch project (topic, niche, avatar)
2. Build prompt with archetypes + context
3. Call AI with generateObject(TitlesSchema)
4. Save 10 titles to packagingData.titles
5. Return titles array
```

### Prompt Template
```
Generate 10 YouTube titles for: "{{topic}}"
Niche: {{niche}}
Target Avatar: {{avatar}}

Use these archetypes: [list]
For each, provide: archetype, title, reasoning (why it works)
Output as JSON array.
```

### Acceptance Criteria
- [ ] Generates 10 titles with different archetypes
- [ ] Each has reasoning explanation
- [ ] User can select favorite(s)
- [ ] Regenerate button for new batch
