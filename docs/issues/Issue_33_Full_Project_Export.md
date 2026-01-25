## Issue #33: Full Project Export

**Title:** [Export] Export entire project as markdown/PDF

**Labels:** `MUS`, `export`, `FR-026`

---

### User Story
As a creator, I want to export everything to markdown/PDF, so I can access offline.

### Export Contents
- Project metadata
- All phase outputs
- Script with visual cues
- Shorts scripts
- Checklists
- Distribution calendar

### Export Formats
- **Markdown**: Single .md file or folder structure
- **PDF**: Formatted document
- **JSON**: Raw data for programmatic use

### API: `GET /api/projects/[id]/export?format=md|pdf|json`
- Returns file download
- PDF generated with puppeteer or similar

### Acceptance Criteria
- [ ] Markdown export works
- [ ] PDF export works
- [ ] JSON export works
- [ ] Download triggers instantly
