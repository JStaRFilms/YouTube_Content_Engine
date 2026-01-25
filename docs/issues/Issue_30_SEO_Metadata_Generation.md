## Issue #30: SEO Metadata Generation

**Title:** [Distribution] Generate description, tags, and timestamps

**Labels:** `MUS`, `distribution`, `FR-023`

---

### User Story
As a creator, I want description, tags, and timestamps, so I don't forget SEO.

### Schema

```typescript
const SEOMetadataSchema = z.object({
  description: z.string(), // Full description with links
  tags: z.array(z.string()), // 15+ relevant tags
  timestamps: z.array(z.object({
    time: z.string(),
    label: z.string(),
  })),
  hashtags: z.array(z.string()),
});
```

### Description Template
```
[Hook line from title]

In this video, you'll learn:
00:00 - Intro
01:30 - [Section 1]
...

🔔 Subscribe: [link]
📱 Follow me: [links]

#tag1 #tag2 #tag3
```

### API: `POST /api/projects/[id]/generate/seo`
- Input: Script with sections
- Output: Description, tags, timestamps

### Acceptance Criteria
- [ ] Description with timestamps
- [ ] 15+ relevant tags
- [ ] Copy buttons for each section
