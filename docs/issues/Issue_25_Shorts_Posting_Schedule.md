## Issue #25: Shorts Posting Schedule

**Title:** [Shorts] Generate 2-week posting calendar

**Labels:** `MUS`, `shorts`, `FR-018`

---

### User Story
As a creator, I want a 2-week posting calendar, so I know when to upload each piece.

### Schedule Logic
- **Day 1**: Main video + Topic Short 1
- **Day 3**: Topic Short 2
- **Day 5**: Topic Short 3
- **Day 8**: Extract Short 1
- **Day 10**: Extract Short 2
- **Day 12**: Extract Short 3

### Schema

```typescript
const PostingScheduleSchema = z.object({
  day: z.number(),
  dayName: z.string(),
  content: z.enum(['main_video', 'topic_short_1', 'topic_short_2', 'topic_short_3', 'extract_short_1', 'extract_short_2', 'extract_short_3']),
  platform: z.array(z.enum(['youtube', 'tiktok', 'instagram'])),
  time: z.string(),
});
```

### API: `POST /api/projects/[id]/generate/shorts-schedule`
- Input: Publish date of main video
- Output: 14-day calendar array

### Acceptance Criteria
- [ ] Generated from main video publish date
- [ ] Shows day, content type, platforms
- [ ] User can adjust dates
- [ ] Export as calendar file (ICS)
