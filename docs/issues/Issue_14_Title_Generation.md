## Issue #14: Title Generation

**Title:** [Packaging] Implement AI title generation

**Labels:** `MUS`, `packaging`, `FR-006`

**User Story:**
As a creator, I want 10 title variants, so I don't brainstorm from scratch.

**Proposed Solution:**
1. Create prompt with 10 archetypes
2. Call Claude API with topic + avatar
3. Parse JSON response
4. Display with archetype labels

**Acceptance Criteria:**
- [ ] 10 titles generated
- [ ] Each labeled with archetype
- [ ] Reasoning shown for each
- [ ] User can select favorites
- [ ] Regenerate button works
