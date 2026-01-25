## Issue #31: Distribution Calendar

**Title:** [Distribution] Generate 2-week cross-platform calendar

**Labels:** `MUS`, `distribution`, `FR-024`

---

### User Story
As a creator, I want a cross-platform posting schedule, so I maximize reach.

### Platforms
- YouTube (main + shorts)
- TikTok (shorts reposts)
- Instagram (reels + stories)
- LinkedIn (text posts)
- Twitter/X (threads)

### Schema

```typescript
const CalendarEntrySchema = z.object({
  date: z.string(),
  platform: z.enum(['youtube', 'tiktok', 'instagram', 'linkedin', 'twitter']),
  contentType: z.string(),
  content: z.string(),
  posted: z.boolean().default(false),
});
```

### API: `POST /api/projects/[id]/generate/distribution-calendar`
- Input: Main video publish date
- Output: 14-day multi-platform calendar

### Acceptance Criteria
- [ ] All platforms covered
- [ ] Checkboxes to mark as posted
- [ ] Export as ICS calendar
