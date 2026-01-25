## Issue #40: Google Trends CLI Integration

**Title:** [Skill Pack] Integrate Google Trends CLI

**Labels:** `MUS`, `skill-pack`, `FR-206`

---

### User Story
As a dev, I want Google Trends search built-in, so I don't need extra setup.

### Reference
Uses existing `google-trends` skill at `~/.gemini/antigravity/skills/google-trends/`

### CLI Usage
```bash
node trends_search.js "youtube automation" --time 3m --output md
```

### Output
```markdown
# Google Trends: youtube automation

## Breakout 🚀
- Query 1

## Rising 📈
- Query 2 (+400%)
- Query 3 (+250%)
```

### Acceptance Criteria
- [ ] CLI accepts keyword
- [ ] Time range option
- [ ] Markdown output
- [ ] Identifies breakout queries
