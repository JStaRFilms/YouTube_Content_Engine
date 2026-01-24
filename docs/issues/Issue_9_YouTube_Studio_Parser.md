## Issue #9: YouTube Studio Parser

**Title:** [Strategy] Implement YouTube Studio HTML parser

**Labels:** `MUS`, `strategy`, `FR-002`

**User Story:**
As a creator, I want to upload my YouTube Studio export, so the system can analyze demand signals.

**Proposed Solution:**
1. Create file upload component
2. Parse HTML for topic cards
3. Extract: topic name, volume indicator
4. Display parsed results in table

**Acceptance Criteria:**
- [ ] File upload accepts .html
- [ ] Parser extracts all topics
- [ ] Volume indicators displayed (High/Medium/Low)
- [ ] Results sorted by volume
- [ ] Error handling for invalid files
