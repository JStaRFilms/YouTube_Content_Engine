## Issue #10: Competitor Analysis Input

**Title:** [Strategy] Create competitor video data input

**Labels:** `MUS`, `strategy`, `FR-003`

**User Story:**
As a creator, I want to input competitor videos, so the system can identify outliers.

**Proposed Solution:**
1. Create text area for pasting VidIQ data
2. Parse: title, views, publish date
3. Calculate VPH (views per hour)
4. Display sorted by VPH

**Acceptance Criteria:**
- [ ] Textarea accepts pasted data
- [ ] Parser handles common formats
- [ ] VPH calculated correctly
- [ ] Results sorted by VPH descending
- [ ] "Hot right now" highlighted (VPH > 100)
