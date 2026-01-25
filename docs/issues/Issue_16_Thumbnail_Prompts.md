## Issue #16: Thumbnail Prompts

**Title:** [Packaging] Generate AI image prompts for thumbnails

**Labels:** `MUS`, `packaging`, `FR-008`

**Depends On:** Issue #15 (Concepts)

---

### User Story
As a creator, I want Midjourney/DALL-E prompts, so I can generate actual thumbnail images.

### Prompt Schema

```typescript
const ThumbnailPromptSchema = z.object({
  id: z.string(),
  conceptId: z.string(),
  platform: z.enum(['midjourney', 'dalle', 'ideogram']),
  prompt: z.string(),
  negativePrompt: z.string().optional(),
  styleParams: z.string().optional(), // "--ar 16:9 --v 6"
});
```

### API: `POST /api/projects/[id]/generate/thumbnail-prompts`

Takes selected concept, generates platform-specific prompts:
- **Midjourney**: Include --ar 16:9, --v 6, style keywords
- **DALL-E**: Natural language, specify dimensions
- **Ideogram**: Text-focused prompts

### Output Example
```
Midjourney: "YouTuber with shocked expression, pointing at laptop screen 
showing $10,000, bright studio lighting, clean background --ar 16:9 --v 6"
```

### Acceptance Criteria
- [ ] Generates prompts for selected concepts
- [ ] Platform-specific formatting
- [ ] Copy button for each prompt
- [ ] Includes aspect ratio for YouTube (16:9)
