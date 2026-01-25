## Issue #39: YT Studio Parser Script

**Title:** [Skill Pack] Create PowerShell/Node parser script

**Labels:** `MUS`, `skill-pack`, `FR-205`

---

### User Story
As a dev, I want a script to parse YouTube Studio HTML, so I don't do it manually.

### Usage
```bash
# PowerShell
.\parse_yt_studio.ps1 -InputFile studio.html -OutputFile topics.md

# Node.js
node parse_yt_studio.js studio.html > topics.md
```

### Output Format
```markdown
# YouTube Studio Topics

## High Volume
- Topic 1
- Topic 2

## Medium Volume
- Topic 3

## Low Volume
- Topic 4
```

### Implementation
- Reuse parser logic from Issue #9
- CLI wrapper for standalone use
- Output as markdown

### Acceptance Criteria
- [ ] Accepts HTML file as input
- [ ] Outputs markdown
- [ ] Works standalone (no server)
