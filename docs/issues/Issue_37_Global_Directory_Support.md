## Issue #37: Global Directory Support

**Title:** [Skill Pack] Support global skills directory

**Labels:** `MUS`, `skill-pack`, `FR-201`

---

### User Story
As a dev, I want skills installed globally, so they work in any project.

### Global Paths
- **Windows**: `%USERPROFILE%\.gemini\antigravity\skills\`
- **Mac/Linux**: `~/.gemini/antigravity/skills/`

### Implementation
- Detect OS using `process.platform`
- Resolve home directory with `os.homedir()`
- Create directory if not exists
- Copy skill files to global location

### Acceptance Criteria
- [ ] Detects OS correctly
- [ ] Creates directory if missing
- [ ] Skills accessible from any project
