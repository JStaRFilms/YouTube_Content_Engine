## Issue #29: QC Checklist

**Title:** [Production] Quality control checklist before export

**Labels:** `MUS`, `production`, `FR-022`

---

### User Story
As a creator, I want quality checks before export, so I catch issues early.

### QC Tests

| Test | Description |
|------|-------------|
| **Boredom Test** | Watch at 2x speed - still engaging? |
| **Mute Test** | Watch muted - visuals tell story? |
| **10% Rule** | Something changes every 10% of runtime |
| **Pattern Interrupt Check** | Interrupt every 30-45 sec? |

### Schema

```typescript
const QCCheckSchema = z.object({
  test: z.enum(['boredom_test', 'mute_test', 'ten_percent_rule', 'pattern_interrupt_check']),
  description: z.string(),
  passed: z.boolean().nullable(),
  notes: z.string().optional(),
});
```

### API: `GET /api/projects/[id]/checklist/qc`
- Returns QC checklist with descriptions
- User marks pass/fail
- Notes field for issues found

### Acceptance Criteria
- [ ] All 4 tests displayed
- [ ] Pass/Fail/Pending states
- [ ] Notes for issues
- [ ] Summary of pass rate
