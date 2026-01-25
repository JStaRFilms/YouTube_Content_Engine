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
- [x] File upload accepts .html
- [x] Parser extracts all topics
- [x] Volume indicators displayed (High/Medium/Low)
- [x] Results sorted by volume
- [x] Error handling for invalid files
