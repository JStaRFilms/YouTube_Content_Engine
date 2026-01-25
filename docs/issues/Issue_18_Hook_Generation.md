## Issue #18: Hook Generation

**Title:** [Scripting] Generate 4-step hook script (0:00-0:45)

**Labels:** `MUS`, `scripting`, `FR-011`

**Depends On:** Issue #14 (Title selected)

---

### User Story
As a creator, I want a hook script for the first 45 seconds, so I nail the first impression.

### 4-Step Hook Structure

| Step | Purpose | Timing |
|------|---------|--------|
| 1. First Frame | Visual + text hook | 0:00-0:03 |
| 2. Context/Stakes | Why this matters | 0:03-0:15 |
| 3. Input Bias Flex | Credibility statement | 0:15-0:25 |
| 4. Payoff Promise | What they'll learn | 0:25-0:45 |

### Schema

```typescript
const HookSchema = z.object({
  firstFrame: z.object({
    options: z.array(z.string()).length(3),
    selected: z.number().default(0),
  }),
  contextStakes: z.object({
    options: z.array(z.string()).length(3),
    selected: z.number().default(0),
  }),
  inputBiasFlex: z.object({
    options: z.array(z.string()).length(3),
    selected: z.number().default(0),
  }),
  payoffPromise: z.object({
    options: z.array(z.string()).length(3),
    selected: z.number().default(0),
  }),
  compiledHook: z.string(),
});
```

### API: `POST /api/projects/[id]/generate/hook`
- Generates 3 options per step
- User selects one from each
- Compiles into full hook script

### Acceptance Criteria
- [ ] 3 options per step generated
- [ ] Radio selection for each step
- [ ] Preview shows compiled hook
- [ ] Timestamps included
