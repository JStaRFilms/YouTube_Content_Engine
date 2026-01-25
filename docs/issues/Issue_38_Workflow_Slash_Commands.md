## Issue #38: Workflow Slash Commands

**Title:** [Skill Pack] Create phase-specific slash commands

**Labels:** `MUS`, `skill-pack`, `FR-202`

---

### User Story
As a dev, I want to invoke each phase via `/command`, so I can run them individually.

### Commands
| Command | Phase | Description |
|---------|-------|-------------|
| `/yce-strategy` | 1 | Topic research & validation |
| `/yce-packaging` | 2 | Title & thumbnail |
| `/yce-scripting` | 3 | Full script |
| `/yce-shorts` | 3.5 | Shorts generation |
| `/yce-production` | 4 | Filming & editing |
| `/yce-distribution` | 5 | SEO & posting |
| `/yce-full` | All | Complete pipeline |

### Workflow File Structure
```
.agent/workflows/
├── yce-strategy.md
├── yce-packaging.md
├── yce-scripting.md
├── yce-shorts.md
├── yce-production.md
├── yce-distribution.md
└── yce-full.md
```

### Acceptance Criteria
- [ ] All 7 commands defined
- [ ] Each workflow follows standard format
- [ ] `/yce-full` chains all phases
