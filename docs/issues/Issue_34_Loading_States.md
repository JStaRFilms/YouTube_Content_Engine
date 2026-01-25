## Issue #34: Loading States

**Title:** [UX] Implement AI generation loading states

**Labels:** `MUS`, `ux`, `FR-104`

---

### User Story
As a user, I want to see progress while AI generates, so I know it's working.

### Loading Patterns
- **Skeleton loaders**: For text content
- **Streaming text**: For long-form output
- **Progress bar**: For multi-step generation
- **Spinners**: For short operations

### Implementation
- Wrap AI generation calls in loading state
- Use `useTransition` or state management
- Stream long responses with `streamText`
- Show partial results as they arrive

### Acceptance Criteria
- [ ] No blank/frozen screens during generation
- [ ] Skeleton matches expected output shape
- [ ] Streaming for scripts (30+ seconds)
- [ ] Cancel button for long operations
