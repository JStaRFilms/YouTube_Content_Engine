## Issue #26: Pre-Filming Checklist

**Title:** [Production] Generate pre-filming checklist

**Labels:** `MUS`, `production`, `FR-019`

---

### User Story
As a creator, I want a checklist before I film, so I don't forget setup steps.

### Checklist Categories
- **Lighting**: Key light on, fill light, background
- **Audio**: Mic connected, levels checked, room tone
- **Camera**: Focus, exposure, white balance, framing
- **Background**: Clean, on-brand elements
- **Energy**: Hydrated, warm-up, first sentence ready
- **Order**: Recording order planned

### Schema

```typescript
const ChecklistItemSchema = z.object({
  category: z.enum(['lighting', 'audio', 'camera', 'background', 'energy', 'order']),
  item: z.string(),
  checked: z.boolean().default(false),
});
```

### API: `GET /api/projects/[id]/checklist/pre-filming`
- Returns default checklist
- User can mark items as checked
- State persists in productionData

### Acceptance Criteria
- [ ] All categories covered
- [ ] Checkbox interaction
- [ ] Progress percentage shown
