## Issue #13: Avatar Definition UI

**Title:** [Packaging] Create 4-question avatar definition form

**Labels:** `MUS`, `packaging`, `FR-010`

**Depends On:** Issue #7 (Project Detail)

---

### User Story
As a creator, I want to define my exact target viewer with 4 questions, so all content is laser-focused on their needs.

### Avatar Schema

```typescript
const AvatarSchema = z.object({
  who: z.string().min(10),        // "Who exactly am I talking to?"
  objection: z.string().min(10),  // "What do they believe that's wrong?"
  stakes: z.string().min(10),     // "What happens if they don't change?"
  transformation: z.string().min(10), // "What will they become?"
});
```

### Implementation

1. Create form at `/projects/[id]/packaging` with 4 textarea fields
2. Each question has helper text/examples
3. Save to `packagingData.avatar` on submit
4. Required before title generation can proceed

### API: `PATCH /api/projects/[id]/avatar`
- Request: `{ who, objection, stakes, transformation }`
- Validates with Zod, saves to packagingData

### Acceptance Criteria
- [ ] 4 textarea fields with guiding questions
- [ ] Min 10 chars per field
- [ ] Saves to database
- [ ] Shows filled data if already exists
