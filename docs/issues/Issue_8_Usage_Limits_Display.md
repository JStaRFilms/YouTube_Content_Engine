## Issue #8: Usage Limits Display

**Title:** [Dashboard] Show project usage limits

**Labels:** `MUS`, `dashboard`, `FR-108`

**User Story:**
As a user, I want to see my remaining projects this month, so I don't hit limits unexpectedly.

**Proposed Solution:**
1. Count user's projects this month
2. Get limit from subscription plan
3. Display: "3/10 projects used"
4. Show upgrade prompt if near limit

**Acceptance Criteria:**
- [ ] Usage count displayed on dashboard
- [ ] Correct limit per plan (Free=1, Pro=10, Agency=unlimited)
- [ ] Upgrade prompt shows when near limit
- [ ] Free users see "Upgrade to create more"
