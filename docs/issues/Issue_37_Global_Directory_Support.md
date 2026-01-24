## Issue #37: Global Directory Support

**Title:** [Skill Pack] Fork for global installation

**Labels:** `MUS`, `skill-pack`, `FR-201`

**User Story:**
As a dev, I want skills installed globally.

**Proposed Solution:**
1. Modify install to use global path
2. Windows: `%USERPROFILE%\.gemini\antigravity\skills\`
3. Mac: `~/.gemini/antigravity/skills/`

**Acceptance Criteria:**
- [ ] Detects OS correctly
- [ ] Uses correct path
- [ ] Creates folders if missing
- [ ] Skills accessible in any project
