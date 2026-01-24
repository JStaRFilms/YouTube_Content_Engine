## Issue #36: Skill Pack Installation Script

**Title:** [Skill Pack] Create one-click installation

**Labels:** `MUS`, `skill-pack`, `FR-200`

**User Story:**
As a dev, I want to install via a single command.

**Proposed Solution:**
1. npm package: `youtube-content-engine`
2. Install command copies to skills folder
3. Auto-detect OS (Windows/Mac)

**Acceptance Criteria:**
- [ ] `npx youtube-content-engine install` works
- [ ] Files copied to correct location
- [ ] Works on Windows and Mac
- [ ] Success message displayed
