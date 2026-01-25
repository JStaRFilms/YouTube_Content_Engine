## Issue #32: LinkedIn Text Posts

**Title:** [Distribution] Generate 3 LinkedIn posts

**Labels:** `MUS`, `distribution`, `FR-025`

---

### User Story
As a creator, I want LinkedIn posts to accompany my content, so I engage that audience.

### Post Types
1. **Hook/Pain** - Lead with problem/relatable pain
2. **Insight** - Share a key lesson from video
3. **Result/CTA** - Transformation + call to action

### Schema

```typescript
const LinkedInPostSchema = z.object({
  id: z.string(),
  type: z.enum(['hook_pain', 'insight', 'result_cta']),
  content: z.string(),
  characterCount: z.number(),
});
```

### API: `POST /api/projects/[id]/generate/linkedin-posts`
- Input: Topic, key insights from script
- Output: 3 posts ready to copy-paste

### Acceptance Criteria
- [ ] 3 different post types
- [ ] Character count shown (LinkedIn limit: 3000)
- [ ] Copy button for each
