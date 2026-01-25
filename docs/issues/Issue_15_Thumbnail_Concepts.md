## Issue #15: Thumbnail Concepts

**Title:** [Packaging] Generate thumbnail concept descriptions

**Labels:** `MUS`, `packaging`, `FR-007`

**Depends On:** Issue #14 (Titles)

---

### User Story
As a creator, I want thumbnail concepts for each title, so I know what visual to create.

### Concept Schema

```typescript
const ThumbnailConceptSchema = z.object({
  id: z.string(),
  titleId: z.string(),
  type: z.enum(['face', 'object', 'screenshot', 'split', 'before_after']),
  description: z.string(),
  textOverlay: z.string().nullable(),
  scrollStopper: z.string(), // What makes it stop the scroll
  selected: z.boolean().default(false),
});
```

### API: `POST /api/projects/[id]/generate/thumbnails`

Generates 1-2 concepts per selected title. Prompt includes:
- Title text
- Thumbnail type options
- Scroll-stopper requirements
- Text overlay rules (max 3 words)

### Acceptance Criteria
- [ ] Generates concepts for each selected title
- [ ] Describes: type, composition, text overlay
- [ ] Explains scroll-stopper element
- [ ] User can select favorites
